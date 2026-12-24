import {
  lockResetWriterV1,
  recordResetWriteV1,
} from '../../../student-portal/integration/year-reset/writer-v1';
import { RELATIONAL_COUNCIL_LIMITS_V3 } from '../../../../shared/gradebook-contracts/council/relational-council-v3';
import {
  REGISTRATIONS_READ_OPERATIONS_V1,
  registrationsRequestSchemaV1,
  registrationsResponseMatchesV1,
  registrationsResponseSchemaV1,
  type RegistrationsFailureV1,
  type RegistrationsRequestV1,
  type RegistrationsResponseV1,
} from '../../../../shared/gradebook-contracts/registrations/registrations-v1';
import {
  transactionalDatabaseV1,
  type GradebookPostgresTransactionV1,
  type GradebookPostgresWritePortV1,
} from '../../persistence/postgres/postgres-database-v1';
import { isReportYearV1 } from '../../../../shared/student-identity/report-year-v1';
import { inClassroomV1, rollCallV1 } from '../../../student-identity/reconciliation/roll-call-v1';
import { rollLinesV1, writeRollV1 } from '../../../student-identity/reconciliation/roster-v1';
import { previewReorganizationV1, readRollV1, reorganizableV1, reorganizeV1 } from './roll-call-v1';

type Row = Record<string, unknown>;

/*
 * Cadastros: the roll call of a class (roll-call-v1.ts); who is "Não reprova" or Assistido
 * (BN-DEC-139, gradebook.aluno.marca_escola); and who the previous year's Conselho approved
 * (BN-DEC-070), marked on the student of the current year (gradebook.aluno.conselho_anterior; the
 * trigger fills in when). From 2027 on a student without a mark has the one the year before gives
 * (gradebook.previous_council_v1): the mark made here corrects it. An active student is the one the
 * Desempenho indicator counts (relational-performance-v2.ts `indicatorEligible`: no status, or
 * ESTAVA NO). Who is "Não reprova" or Assistido is not one of them: neither goes to the Conselho.
 */
const ACTIVE_SQL_V1 = '(v.situacao IS NULL OR v.situacao = 7)';
const ACTIVE_OR_MARKED_SQL_V1 = '(v.situacao IS NULL OR v.situacao IN (1,2,7))';
/** SQL: the mark of a student (`a`) as it reads (`pc`), and whether the year before gives it. */
const MARK_SQL_V1 =
  'pc.approved,(a.conselho_anterior IS NULL AND pc.approved IS NOT NULL) AS inherited';

const fail = (state: RegistrationsFailureV1): RegistrationsResponseV1 => ({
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
function boolean(value: unknown): boolean | null {
  if (value === null || value === undefined) return null;
  return value === true || value === 1;
}
const markOf = (row: Row) => ({
  value: boolean(row.approved),
  inherited: boolean(row.inherited) === true,
});
function serializationFailure(cause: unknown): boolean {
  return cause !== null && typeof cause === 'object' && 'code' in cause && cause.code === '40001';
}

async function readClassesV1(
  db: GradebookPostgresTransactionV1,
  year: number,
): Promise<RegistrationsResponseV1> {
  const limit = RELATIONAL_COUNCIL_LIMITS_V3.classes;
  // From the class, so a class without active students is listed too (with no colour).
  const rows = await db.query<Row>(
    `SELECT t.id,t.codigo,t.nome,count(a.id)::integer AS total,
    count(a.id) FILTER (WHERE pc.approved IS NOT NULL)::integer AS registered
    FROM gradebook.turma t
    LEFT JOIN gradebook.vinculo v ON v.turma_id=t.id AND v.ano=t.ano AND ${ACTIVE_SQL_V1}
    LEFT JOIN gradebook.aluno a ON a.id=v.aluno_id AND a.ano=v.ano
    LEFT JOIN gradebook.previous_council_v1 pc ON pc.student_id=a.id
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
    reorganizable: await reorganizableV1(db, year),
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
  marked: boolean,
): Promise<RegistrationsResponseV1> {
  const [found] = await db.query<Row>('SELECT 1 FROM gradebook.turma WHERE ano=$1 AND id=$2', [
    year,
    classId,
  ]);
  if (!found) return fail('not-found');
  const limit = RELATIONAL_COUNCIL_LIMITS_V3.students;
  // The same joins as the Desempenho, so the name reads the same.
  const rows = await db.query<Row>(
    `SELECT a.id,v.numero,v.situacao,COALESCE(p.name,a.nome) AS nome,${MARK_SQL_V1}
    FROM gradebook.vinculo v
    JOIN gradebook.aluno a ON a.id=v.aluno_id AND a.ano=v.ano
    LEFT JOIN gradebook.student_presentation_v1 p ON p.student_id=a.id AND p.academic_year=a.ano
    LEFT JOIN gradebook.previous_council_v1 pc ON pc.student_id=a.id
    WHERE v.ano=$1 AND v.turma_id=$2 AND ${marked ? ACTIVE_OR_MARKED_SQL_V1 : ACTIVE_SQL_V1}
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
      number: integer(row.numero),
      name: text(row.nome),
      ...markOf(row),
      ...(row.situacao === 1 || row.situacao === 2 ? { mark: row.situacao } : {}),
    })),
  };
}

/**
 * Makes the mark by hand on the active students of a class, or on one of them, or takes it back
 * (null), and has the Portal publish again who changed. Who already reads so is left alone, to go on
 * following the year before.
 */
async function markV1(
  db: GradebookPostgresTransactionV1,
  request: Extract<RegistrationsRequestV1, { operation: 'save' | 'save-class' }>,
  actorId: string,
  onChanged: () => void,
): Promise<void> {
  const [scope, id] =
    request.operation === 'save'
      ? ['v.aluno_id', request.studentId]
      : ['v.turma_id', request.classId];
  const changed = await db.executeNative<{ id: number }>(
    `UPDATE gradebook.aluno a
    SET conselho_anterior=$1::integer::boolean,
      conselho_anterior_por=CASE WHEN $1::integer IS NULL THEN NULL ELSE $2::uuid END
    FROM gradebook.vinculo v JOIN gradebook.previous_council_v1 pc ON pc.student_id=v.aluno_id
    WHERE a.id=v.aluno_id AND ${scope}=$3 AND v.ano=$4 AND ${ACTIVE_SQL_V1}
      AND CASE WHEN $1::integer IS NULL THEN a.conselho_anterior IS NOT NULL
        ELSE pc.approved IS DISTINCT FROM $1::integer::boolean END
    RETURNING a.id`,
    [request.value === null ? null : Number(request.value), actorId, id, request.year],
  );
  if (changed.rows.length === 0) return;
  await recordResetWriteV1(db, request.year, 'council', {
    changed: true,
    studentIds: changed.rows.map((row) => integer(row.id)),
  });
  onChanged();
}

async function saveV1(
  db: GradebookPostgresTransactionV1,
  request: Extract<RegistrationsRequestV1, { operation: 'save' }>,
  actorId: string,
  onChanged: () => void,
): Promise<RegistrationsResponseV1> {
  await markV1(db, request, actorId, onChanged);
  // As it reads now, the same value included; nothing for who is not an active student of the year.
  const [student] = await db.query<Row>(
    `SELECT ${MARK_SQL_V1} FROM gradebook.vinculo v
    JOIN gradebook.aluno a ON a.id=v.aluno_id AND a.ano=v.ano
    JOIN gradebook.previous_council_v1 pc ON pc.student_id=a.id
    WHERE v.aluno_id=$1 AND v.ano=$2 AND ${ACTIVE_SQL_V1}`,
    [request.studentId, request.year],
  );
  if (!student) return fail('not-found');
  return {
    contractVersion: 1,
    state: 'ready',
    operation: 'save',
    year: request.year,
    studentId: request.studentId,
    ...markOf(student),
  };
}

/** Every active student of the class at once. */
async function saveClassV1(
  db: GradebookPostgresTransactionV1,
  request: Extract<RegistrationsRequestV1, { operation: 'save-class' }>,
  actorId: string,
  onChanged: () => void,
): Promise<RegistrationsResponseV1> {
  // Before writing: the class exists and is within the limit the answer can carry.
  const marked = request.marked === true;
  const before = await readStudentsV1(db, request.year, request.classId, marked);
  if (before.state !== 'ready') return before;
  await markV1(db, request, actorId, onChanged);
  const after = await readStudentsV1(db, request.year, request.classId, marked);
  if (after.state !== 'ready' || after.operation !== 'students') return after;
  return { ...after, operation: 'save-class' };
}

/**
 * "Não reprova" (1), Assistido (2) or neither, on a student who is in the classroom: kept on the
 * student and written on the line of the roll, which every reader follows. The Portal publishes the
 * student again.
 */
async function markStudentV1(
  db: GradebookPostgresTransactionV1,
  { year, studentId, mark }: Extract<RegistrationsRequestV1, { operation: 'mark' }>,
  actorId: string,
  onChanged: () => void,
): Promise<RegistrationsResponseV1> {
  if (!isReportYearV1(year)) return fail('invalid-request');
  const own = (await rollLinesV1(db, year)).filter((line) => line.studentId === studentId);
  const here = own.find(inClassroomV1);
  if (!here) return fail('not-found');
  const changed = await db.executeNative(
    `UPDATE gradebook.aluno SET marca_escola=$1::integer::smallint,
      marca_escola_por=CASE WHEN $1::integer IS NOT NULL THEN $2::uuid END,
      marca_escola_em=CASE WHEN $1::integer IS NOT NULL THEN now() END
    WHERE id=$3 AND marca_escola IS DISTINCT FROM $1::integer RETURNING id`,
    [mark, actorId, studentId],
  );
  if (changed.rows.length > 0) {
    const place = { studentId, name: here.name, classId: here.classId, left: null, mark };
    // The number is the student's already, so it stays, before the classes start too.
    await writeRollV1(db, year, own, rollCallV1(own, [place], true));
    await recordResetWriteV1(db, year, 'relation', { changed: true, studentIds: [studentId] });
    onChanged();
  }
  const read = await readStudentsV1(db, year, here.classId, true);
  if (read.state !== 'ready' || read.operation !== 'students') return read;
  return { ...read, operation: 'mark', studentId };
}

type ReadRequestV1 = Extract<
  RegistrationsRequestV1,
  { operation: (typeof REGISTRATIONS_READ_OPERATIONS_V1)[number] }
>;
const isReadV1 = (request: RegistrationsRequestV1): request is ReadRequestV1 =>
  (REGISTRATIONS_READ_OPERATIONS_V1 as readonly string[]).includes(request.operation);

function readV1(
  db: GradebookPostgresTransactionV1,
  request: ReadRequestV1,
): Promise<RegistrationsResponseV1> {
  switch (request.operation) {
    case 'classes':
      return readClassesV1(db, request.year);
    case 'students':
      return readStudentsV1(db, request.year, request.classId, request.marked === true);
    case 'roll':
      return readRollV1(db, request);
    case 'reorganize-preview':
      return previewReorganizationV1(db, request);
  }
}

function writeV1(
  db: GradebookPostgresTransactionV1,
  request: Exclude<RegistrationsRequestV1, ReadRequestV1>,
  actorId: string,
  onChanged: () => void,
): Promise<RegistrationsResponseV1> {
  switch (request.operation) {
    case 'save':
      return saveV1(db, request, actorId, onChanged);
    case 'save-class':
      return saveClassV1(db, request, actorId, onChanged);
    case 'mark':
      return markStudentV1(db, request, actorId, onChanged);
    case 'reorganize':
      return reorganizeV1(db, request);
  }
}

export function createRegistrationsServiceV1(
  database: GradebookPostgresWritePortV1,
  actorId: string,
) {
  return {
    /** `onChanged` runs once a mark was written (a different value), after the commit. */
    async execute(input: unknown, onChanged?: () => void): Promise<RegistrationsResponseV1> {
      const parsed = registrationsRequestSchemaV1.safeParse(input);
      if (!parsed.success) return fail('invalid-request');
      const transactional = transactionalDatabaseV1(database);
      if (!transactional) return fail('unavailable');
      const request = parsed.data;
      let changed = false;
      const executeTransaction = () =>
        transactional.transaction(async (db) => {
          changed = false;
          if (isReadV1(request)) {
            await db.executeNative(
              'SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY',
              [],
            );
            return readV1(db, request);
          }
          // As the Conselho's writes: the year's lock already orders them, and a serializable
          // snapshot taken before waiting for it aborts whoever waited.
          await db.executeNative('SET TRANSACTION ISOLATION LEVEL READ COMMITTED', []);
          await lockResetWriterV1(db, request.year);
          return writeV1(db, request, actorId, () => {
            changed = true;
          });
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
      const checked = registrationsResponseSchemaV1.parse(response);
      if (!registrationsResponseMatchesV1(request, checked))
        throw new Error('inconsistent-registration-response');
      if (changed) onChanged?.();
      return checked;
    },
  };
}
