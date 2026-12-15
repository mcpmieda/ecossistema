import {
  lockResetWriterV1,
  recordResetWriteV1,
} from '../../../student-portal/integration/year-reset/writer-v1';
import { RELATIONAL_COUNCIL_LIMITS_V3 } from '../../../../shared/gradebook-contracts/council/relational-council-v3';
import {
  previousCouncilRequestSchemaV1,
  previousCouncilResponseMatchesV1,
  previousCouncilResponseSchemaV1,
  type PreviousCouncilFailureV1,
  type PreviousCouncilRequestV1,
  type PreviousCouncilResponseV1,
} from '../../../../shared/gradebook-contracts/registrations/previous-council-v1';
import {
  transactionalDatabaseV1,
  type GradebookPostgresTransactionV1,
  type GradebookPostgresWritePortV1,
} from '../../persistence/postgres/postgres-database-v1';

type Row = Record<string, unknown>;

/*
 * Cadastros (BN-DEC-070): who the previous year's Conselho approved, marked on the student of the
 * current year (gradebook.aluno.conselho_anterior; the trigger fills in when). An active student
 * is the one the Desempenho indicator counts (relational-performance-v2.ts `indicatorEligible`:
 * no status, or ESTAVA NO).
 */
const ACTIVE_SQL_V1 = '(v.situacao IS NULL OR v.situacao = 7)';

const fail = (state: PreviousCouncilFailureV1): PreviousCouncilResponseV1 => ({
  contractVersion: 1,
  state,
});
function integer(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value))
    throw new Error('invalid-registration-row');
  return value;
}
function text(value: unknown): string {
  if (typeof value !== 'string' || value.trim().length === 0)
    throw new Error('invalid-registration-row');
  return value;
}
/** The BN database answers booleans as 1/0. */
function mark(value: unknown): boolean | null {
  if (value === null || value === undefined) return null;
  return value === true || value === 1;
}
function serializationFailure(cause: unknown): boolean {
  return cause !== null && typeof cause === 'object' && 'code' in cause && cause.code === '40001';
}

async function readClassesV1(
  db: GradebookPostgresTransactionV1,
  year: number,
): Promise<PreviousCouncilResponseV1> {
  const limit = RELATIONAL_COUNCIL_LIMITS_V3.classes;
  // From the class, so a class without active students is listed too (with no colour).
  const rows = await db.query<Row>(
    `SELECT t.id,t.codigo,t.nome,count(a.id)::integer AS total,
    count(a.id) FILTER (WHERE a.conselho_anterior IS NOT NULL)::integer AS registered
    FROM gradebook.turma t
    LEFT JOIN gradebook.vinculo v ON v.turma_id=t.id AND v.ano=t.ano AND ${ACTIVE_SQL_V1}
    LEFT JOIN gradebook.aluno a ON a.id=v.aluno_id AND a.ano=v.ano
    WHERE t.ano=$1 GROUP BY t.id,t.codigo,t.nome
    ORDER BY t.codigo COLLATE "C",t.id LIMIT $2`,
    [year, limit + 1],
  );
  if (rows.length > limit) return fail('scope-too-large');
  return {
    contractVersion: 1,
    state: 'ready',
    operation: 'classes',
    year,
    classes: rows.map((row) => ({
      id: integer(row.id),
      label: text(row.codigo),
      name: text(row.nome),
      total: integer(row.total),
      registered: integer(row.registered),
    })),
  };
}

async function readStudentsV1(
  db: GradebookPostgresTransactionV1,
  year: number,
  classId: number,
): Promise<PreviousCouncilResponseV1> {
  const [found] = await db.query<Row>('SELECT 1 FROM gradebook.turma WHERE ano=$1 AND id=$2', [
    year,
    classId,
  ]);
  if (!found) return fail('not-found');
  const limit = RELATIONAL_COUNCIL_LIMITS_V3.students;
  // The same joins as the Desempenho, so the name reads the same.
  const rows = await db.query<Row>(
    `SELECT a.id,COALESCE(p.name,a.nome) AS nome,a.conselho_anterior
    FROM gradebook.vinculo v
    JOIN gradebook.aluno a ON a.id=v.aluno_id AND a.ano=v.ano
    LEFT JOIN gradebook.student_presentation_v1 p ON p.student_id=a.id AND p.academic_year=a.ano
    WHERE v.ano=$1 AND v.turma_id=$2 AND ${ACTIVE_SQL_V1}
    ORDER BY v.numero,a.id LIMIT $3`,
    [year, classId, limit + 1],
  );
  if (rows.length > limit) return fail('scope-too-large');
  return {
    contractVersion: 1,
    state: 'ready',
    operation: 'students',
    year,
    classId,
    students: rows.map((row) => ({
      id: integer(row.id),
      name: text(row.nome),
      value: mark(row.conselho_anterior),
    })),
  };
}

async function saveV1(
  db: GradebookPostgresTransactionV1,
  request: Extract<PreviousCouncilRequestV1, { operation: 'save' }>,
  actorId: string,
  onChanged: () => void,
): Promise<PreviousCouncilResponseV1> {
  const value = request.value === null ? null : Number(request.value);
  const changed = await db.executeNative<{ id: number }>(
    `UPDATE gradebook.aluno
    SET conselho_anterior=$1::integer::boolean,
      conselho_anterior_por=CASE WHEN $1::integer IS NULL THEN NULL ELSE $2::uuid END
    WHERE id=$3 AND ano=$4 AND conselho_anterior IS DISTINCT FROM $1::integer::boolean
      AND EXISTS (SELECT 1 FROM gradebook.vinculo v
        WHERE v.aluno_id=gradebook.aluno.id AND v.ano=$4 AND ${ACTIVE_SQL_V1})
    RETURNING id`,
    [value, actorId, request.studentId, request.year],
  );
  const saved = {
    contractVersion: 1,
    state: 'ready',
    operation: 'save',
    year: request.year,
    studentId: request.studentId,
    value: request.value,
  } as const;
  if (changed.rows.length === 0) {
    // Nothing written: the same value for an active student, or no such active student.
    const [active] = await db.query<Row>(
      `SELECT 1 FROM gradebook.aluno a JOIN gradebook.vinculo v ON v.aluno_id=a.id AND v.ano=a.ano
      WHERE a.id=$1 AND a.ano=$2 AND ${ACTIVE_SQL_V1}`,
      [request.studentId, request.year],
    );
    return active ? saved : fail('not-found');
  }
  // The Portal publishes again only this student.
  await recordResetWriteV1(db, request.year, 'council', {
    changed: true,
    studentIds: [request.studentId],
  });
  onChanged();
  return saved;
}

/** Every active student of the class at once: the mark, or none with null. */
async function saveClassV1(
  db: GradebookPostgresTransactionV1,
  request: Extract<PreviousCouncilRequestV1, { operation: 'save-class' }>,
  actorId: string,
  onChanged: () => void,
): Promise<PreviousCouncilResponseV1> {
  // Before writing: the class exists and is within the limit the answer can carry.
  const before = await readStudentsV1(db, request.year, request.classId);
  if (before.state !== 'ready') return before;
  const value = request.value === null ? null : Number(request.value);
  const changed = await db.executeNative<{ id: number }>(
    `UPDATE gradebook.aluno
    SET conselho_anterior=$1::integer::boolean,
      conselho_anterior_por=CASE WHEN $1::integer IS NULL THEN NULL ELSE $2::uuid END
    WHERE ano=$4 AND conselho_anterior IS DISTINCT FROM $1::integer::boolean
      AND EXISTS (SELECT 1 FROM gradebook.vinculo v
        WHERE v.aluno_id=gradebook.aluno.id AND v.ano=$4 AND v.turma_id=$3 AND ${ACTIVE_SQL_V1})
    RETURNING id`,
    [value, actorId, request.classId, request.year],
  );
  if (changed.rows.length > 0) {
    // The Portal publishes again only the students whose mark changed.
    await recordResetWriteV1(db, request.year, 'council', {
      changed: true,
      studentIds: changed.rows.map((row) => integer(row.id)),
    });
    onChanged();
  }
  const after = await readStudentsV1(db, request.year, request.classId);
  if (after.state !== 'ready' || after.operation !== 'students') return after;
  return { ...after, operation: 'save-class' };
}

export function createPreviousCouncilServiceV1(
  database: GradebookPostgresWritePortV1,
  actorId: string,
) {
  return {
    /** `onChanged` runs once a save wrote something (a different value), after the commit. */
    async execute(input: unknown, onChanged?: () => void): Promise<PreviousCouncilResponseV1> {
      const parsed = previousCouncilRequestSchemaV1.safeParse(input);
      if (!parsed.success) return fail('invalid-request');
      const transactional = transactionalDatabaseV1(database);
      if (!transactional) return fail('unavailable');
      const request = parsed.data;
      let changed = false;
      const executeTransaction = () =>
        transactional.transaction(async (db) => {
          changed = false;
          if (request.operation === 'save' || request.operation === 'save-class') {
            // As the Conselho's writes: the year's lock already orders them, and a serializable
            // snapshot taken before waiting for it aborts whoever waited.
            await db.executeNative('SET TRANSACTION ISOLATION LEVEL READ COMMITTED', []);
            await lockResetWriterV1(db, request.year);
            const wrote = () => {
              changed = true;
            };
            return request.operation === 'save'
              ? saveV1(db, request, actorId, wrote)
              : saveClassV1(db, request, actorId, wrote);
          }
          await db.executeNative('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY', []);
          return request.operation === 'classes'
            ? readClassesV1(db, request.year)
            : readStudentsV1(db, request.year, request.classId);
        });
      let response: unknown;
      try {
        try {
          response = await executeTransaction();
        } catch (cause) {
          if (!serializationFailure(cause)) throw cause;
          response = await executeTransaction();
        }
      } catch {
        return fail('unavailable');
      }
      const checked = previousCouncilResponseSchemaV1.parse(response);
      if (!previousCouncilResponseMatchesV1(request, checked))
        throw new Error('inconsistent-registration-response');
      if (changed) onChanged?.();
      return checked;
    },
  };
}
