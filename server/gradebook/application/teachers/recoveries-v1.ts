import type { PerformanceResponseV2 } from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import type {
  ClassRecoveriesV1,
  FinalV1,
  RecoveryChangeV1,
  RecoveryMarkV1,
  RecoveryStudentV1,
  TeachersFinalsV1,
  TeachersPortalAnswerV1,
} from '../../../../shared/teachers/portal-v1';
import type { SimplifiedRecoveryValueV1 } from '../../../../src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1';
import { recordResetWriteV1 } from '../../../student-portal/integration/year-reset/writer-v1';
import type {
  GradebookPostgresTransactionalPortV1,
  GradebookPostgresTransactionV1,
} from '../../persistence/postgres/postgres-database-v1';
import {
  readRelationalPerformanceV2,
  readRelationalPerformanceYearV2,
} from '../read-models/performance/relational-performance-v2';
import type { PerformanceProjectionV2 } from '../results/relational-performance-facts-v2';
import { MINE_SQL_V1, releasesV1 } from './agenda-v1';
import { refuse, subjectV1, withAuthorsV1, type ScopeV1 } from './portal-scope-v1';
import { enterPortalV1, portalYearV1, type PortalPersonV1 } from './portal-v1';

type TxV1 = GradebookPostgresTransactionV1;
const TERMS = [1, 2, 3] as const;
const RESULTS = {
  'approved-direct': 'direct',
  'recovery-pending': 'to-come',
  'approved-after-recovery': 'passed',
  'not-approved': 'failed',
  'failed-no-show': 'missed',
  'failed-repeat': 'regiment',
} as const satisfies Record<string, FinalV1['result']>;
/** Of a class, whoever has the year decided by the grades, and who is "Não reprova", who passes with any. */
const matrixOf = (year: number, classId: number) => ({
  transportVersion: 2 as const,
  operation: 'matrix' as const,
  year,
  classId,
  period: 'annual' as const,
  mode: 'regular' as const,
  statuses: [null, 1 as const, 7 as const],
});
type CollectV1 = NonNullable<Parameters<typeof readRelationalPerformanceV2>[2]>;
/** Each of them, with what the calculation of the Centro has of a subject, over every subject of the class. */
async function calculatedV1(read: (options: CollectV1) => Promise<PerformanceResponseV2>) {
  let projections: ReadonlyMap<number, readonly PerformanceProjectionV2[]> = new Map();
  const matrix = await read({ collect: (values) => (projections = values) });
  if (matrix.state !== 'ready' || matrix.operation !== 'matrix')
    throw new Error(`teachers-recoveries-${matrix.state}`);
  return matrix.rows.map(({ student }) => ({
    student,
    inOffer: (id: number) => projections.get(student.id)?.find(({ offerId }) => offerId === id),
  }));
}
const typedOf = (value: SimplifiedRecoveryValueV1): RecoveryMarkV1 => {
  if (value === null || value === 'RR') return null;
  return value === 'NC' ? 'NC' : value / 1000;
};

/** The final recoveries a student takes in a subject, each with its grade: whom the regimento failed takes
 * none. */
const takenOf = ({ recovery, closing }: PerformanceProjectionV2) =>
  TERMS.filter(
    (term) =>
      recovery?.recoveryTerms[term].applicable && recovery.classification !== 'failed-repeat',
  ).map((term) => ({ term, mark: typedOf(closing.rec[term - 1]!) }));
/** How the year ended in a subject; nothing while it is under way. */
function finalOf(projection: PerformanceProjectionV2 | undefined): FinalV1 | null {
  const recovery = projection?.recovery;
  if (!recovery || recovery.classification === 'in-progress') return null;
  const taken = takenOf(projection);
  return {
    result: RESULTS[recovery.classification],
    total: (recovery.postRecoveryTotalMilli ?? recovery.originalTotalMilli) / 1000,
    ...(taken.length > 0 && { taken }),
  };
}

/** Who takes a final recovery of the subject, in which trimesters, and how each year ends. */
async function classRecoveriesV1(
  tx: TxV1,
  { entry, of }: Pick<ScopeV1, 'entry' | 'of'>,
): Promise<ClassRecoveriesV1> {
  const everyone = await calculatedV1((options) =>
    readRelationalPerformanceV2(tx, matrixOf(entry.year, of.classId), options),
  );
  return everyone.flatMap(({ student, inOffer }): RecoveryStudentV1[] => {
    const own = inOffer(of.offerId);
    const recovery = own?.recovery;
    if (!recovery?.recoveryRequired) return [];
    const taken = new Map(takenOf(own!).map(({ term, mark }) => [term, mark]));
    const result =
      RESULTS[recovery.classification as Exclude<keyof typeof RESULTS, 'approved-direct'>];
    return [
      {
        id: String(student.id),
        number: student.number,
        name: student.name,
        terms: TERMS.map((term) => ({
          grade: own!.terms[term - 1]!.roundedMilli / 1000,
          ...(taken.has(term) && { recovery: taken.get(term)! }),
        })),
        total: recovery.originalTotalMilli / 1000,
        after:
          recovery.postRecoveryTotalMilli === null ? null : recovery.postRecoveryTotalMilli / 1000,
        result,
      },
    ];
  });
}

/** The final recoveries of a class of the teacher. */
export async function readRecoveriesV1(
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
  id: string,
): Promise<ClassRecoveriesV1> {
  return database.transaction(async (tx) => {
    await tx.executeNative('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY', []);
    const entry = await enterPortalV1(tx, person, Number(id));
    const { recovery } = await portalYearV1(tx, entry.year);
    if (recovery.state === 'ahead') return [];
    return classRecoveriesV1(tx, { entry, of: await subjectV1(tx, entry, id) });
  });
}

/** How the year ended for each student of the teacher, by the same calculation: the whole school in one
 * reading, and nothing before the final recovery begins. */
export async function readFinalsV1(
  database: GradebookPostgresTransactionalPortV1,
  person: PortalPersonV1,
): Promise<TeachersFinalsV1> {
  return database.transaction(async (tx) => {
    await tx.executeNative('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY', []);
    const entry = await enterPortalV1(tx, person);
    if ((await portalYearV1(tx, entry.year)).recovery.state === 'ahead') return {};
    const mine = await tx.query<Record<string, unknown>>(
      `SELECT id,turma_id FROM (${MINE_SQL_V1}) m ORDER BY id`,
      [entry.year, entry.offers],
    );
    const school = await readRelationalPerformanceYearV2(tx, entry.year);
    if (typeof school === 'string') throw new Error(`teachers-recoveries-${school}`);
    const found: Record<string, Record<string, FinalV1>> = {};
    for (const classId of new Set(mine.map((row) => Number(row.turma_id)))) {
      const everyone = await calculatedV1((options) =>
        school.matrix(matrixOf(entry.year, classId), options),
      );
      for (const { id } of mine.filter((row) => Number(row.turma_id) === classId))
        found[String(id)] = Object.fromEntries(
          everyone.flatMap(({ student, inOffer }) => {
            const final = finalOf(inOffer(Number(id)));
            return final ? [[String(student.id), final] as const] : [];
          }),
        );
    }
    return found;
  });
}

/** They are typed from the day the 3º trimestre closes until their own last day, or while the school has
 * them open again for the class. */
async function mustBeOpenV1(tx: TxV1, { entry, about, of }: ScopeV1): Promise<void> {
  if (about.recovery.state === 'open') return;
  if (about.recovery.state === 'ahead') refuse('not-started');
  const released = (await releasesV1(tx, entry.year)).some(
    ({ classId, subject, term }) =>
      term === 4 && classId === String(of.classId) && subject === of.subject,
  );
  if (!released) refuse('closed');
}
/** As the history writes it. */
const writtenOf = (mark: RecoveryMarkV1) =>
  typeof mark === 'number' ? String(Math.round(mark * 1000)) : mark;

/** Keeps one of them, and that it changed. */
async function writeRecoveryV1(
  tx: TxV1,
  { person, of }: ScopeV1,
  { student, term, before, to }: RecoveryChangeV1 & { before: RecoveryMarkV1 },
): Promise<void> {
  const bit = 1 << (term - 1);
  const missed = to === 'NC' ? bit : 0;
  await tx.executeNative(
    `INSERT INTO gradebook.fechamento(oferta_id,aluno_id,rec${term},rec_nc_mask) VALUES($1,$2,$3::integer,$4::smallint)
    ON CONFLICT(oferta_id,aluno_id) DO UPDATE SET rec${term}=EXCLUDED.rec${term},
      rec_nc_mask=(gradebook.fechamento.rec_nc_mask & ~${bit}) | EXCLUDED.rec_nc_mask`,
    [of.offerId, Number(student), typeof to === 'number' ? Number(writtenOf(to)) : null, missed],
  );
  await tx.executeNative(
    `INSERT INTO gradebook.nota_mudanca(oferta_id,aluno_id,trimestre,slot,antes,depois,por,nome)
    VALUES($1,$2,$3::smallint,0,$4,$5,$6::uuid,$7)`,
    [of.offerId, Number(student), term, writtenOf(before), writtenOf(to), person.oid, person.name],
  );
}

/**
 * Saves the final recoveries typed, each only over the one the teacher saw, for who takes one in that
 * trimester. It takes the trimester's place, so it is worth as much. One missed ("N/C") fails the year.
 */
export async function saveRecoveriesV1(
  tx: TxV1,
  scope: ScopeV1,
  marks: readonly RecoveryChangeV1[],
): Promise<TeachersPortalAnswerV1> {
  const { entry, about } = scope;
  await mustBeOpenV1(tx, scope);
  const students = new Map((await classRecoveriesV1(tx, scope)).map((item) => [item.id, item]));
  const changes: (RecoveryChangeV1 & { before: RecoveryMarkV1 })[] = [];
  const conflicts: { part: string; student: string; now: RecoveryMarkV1 }[] = [];
  for (const mark of marks) {
    const before = students.get(mark.student)?.terms[mark.term - 1]!.recovery;
    if (before === undefined) return refuse('no-recovery');
    if (Number(writtenOf(mark.to)) > about.points.terms[mark.term - 1]!.maximumMilli)
      refuse('over-maximum');
    if (before === mark.to) continue;
    if (before === mark.from) changes.push({ ...mark, before });
    else conflicts.push({ part: String(mark.term), student: mark.student, now: before });
  }
  for (const change of changes) await writeRecoveryV1(tx, scope, change);
  if (changes.length)
    await recordResetWriteV1(tx, entry.year, 'marks', {
      changed: true,
      studentIds: changes.map(({ student }) => Number(student)),
    });
  const places = new Map(TERMS.map((term) => [String(term), { trimestre: term, slot: 0 }]));
  return {
    state: 'saved',
    recoveries: {
      students: await classRecoveriesV1(tx, scope),
      conflicts: conflicts.length ? await withAuthorsV1(tx, scope, places, conflicts) : [],
    },
  };
}
