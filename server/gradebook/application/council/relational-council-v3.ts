import {
  lockResetWriterV1,
  recordResetWriteV1,
} from '../../../student-portal/integration/year-reset/writer-v1';
import {
  RELATIONAL_COUNCIL_LIMITS_V3,
  relationalCouncilBlankRecoveryV3,
  relationalCouncilRequestSchemaV3,
  relationalCouncilResponseMatchesV3,
  relationalCouncilInformedV3,
  relationalCouncilRecordedV3,
  relationalCouncilTallyV3,
  relationalCouncilVotableV3,
  relationalCouncilResponseSchemaV3,
  type RelationalCouncilFailureV3,
  type RelationalCouncilRequestV3,
  type RelationalCouncilResponseV3,
  type RelationalCouncilStudentV3,
  type RelationalCouncilWorkspaceV3,
} from '../../../../shared/gradebook-contracts/council/relational-council-v3';
import {
  performanceCellV2,
  type PerformanceProjectionV2,
} from '../results/relational-performance-facts-v2';
import {
  readRelationalPerformanceV2,
  readRelationalPerformanceYearV2,
} from '../read-models/performance/relational-performance-v2';
import type { PerformanceResponseV2 } from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { resolveSimplifiedRegimentV1 } from '../../../../src/gradebook-domain/calculations/simplified/resolve-simplified-academic-engine-v1';
import {
  type GradebookPostgresWritePortV1,
  type GradebookPostgresScalarV1,
  type GradebookPostgresTransactionV1,
  transactionalDatabaseV1,
} from '../../persistence/postgres/postgres-database-v1';

type Row = Record<string, unknown>;
type SessionRequestV3 = Extract<RelationalCouncilRequestV3, { operation: 'open' }>;
type StudentRequestV3 = Extract<RelationalCouncilRequestV3, { operation: 'vote' | 'reason' }>;
const REASON_CODE_V3 = { absence: 3, 'no-show': 4 } as const;
const REASON_CODES_V3: ReadonlySet<number> = new Set(Object.values(REASON_CODE_V3));

/** The live room's word on what the Conselho records and clears (BN-DEC-118); none where there is
 * no live room. */
export type CouncilLiveLedgerV3 = {
  /** Whether the room still holds this result; null when it could not say. */
  holds(
    code: string,
    at: { classId: number; studentId: number; approve: number; reject: number },
  ): Promise<boolean | null>;
  /** The school's rooms forget these students first (`except` one of them); false when they could
   * not be told. */
  forget(classIds: readonly number[], studentId?: number, except?: string): Promise<boolean>;
};
const SESSION_OPEN_V3 = 1;
/** Written only by the meeting's former closing; a class left so opens again. */
const SESSION_CLOSED_V3 = 2;
const ALL_STATUSES = [null, 1, 2, 3, 4, 5, 7] as const;

const fail = (state: RelationalCouncilFailureV3): RelationalCouncilResponseV3 => ({
  contractVersion: 3,
  state,
});
function integer(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value))
    throw new Error('invalid-council-row');
  return value;
}
function text(value: unknown): string {
  if (typeof value !== 'string' || value.trim().length === 0)
    throw new Error('invalid-council-row');
  return value;
}
function serializationFailure(cause: unknown): boolean {
  return cause !== null && typeof cause === 'object' && 'code' in cause && cause.code === '40001';
}
async function all(
  db: GradebookPostgresTransactionV1,
  sql: string,
  values: readonly GradebookPostgresScalarV1[] = [],
): Promise<readonly Row[]> {
  return db.query<Row>(sql, values);
}
async function first(
  db: GradebookPostgresTransactionV1,
  sql: string,
  values: readonly GradebookPostgresScalarV1[] = [],
): Promise<Row | null> {
  return (await db.query<Row>(sql, values))[0] ?? null;
}
function cell(
  projection: PerformanceProjectionV2,
  period: 1 | 2 | 3 | 'annual',
  mode: 'regular' | 'recovery',
) {
  const value = performanceCellV2(projection, period, mode);
  return { valueMilli: value.valueMilli, state: value.state, level: value.level };
}

/** A student's year, component by component: each term and its REC, the year's total before
 * recovery and after it, and the component's result. The Ficha reads the same. */
export function councilComponentsV3(
  offers: readonly { readonly id: number; readonly subject: { readonly label: string } }[],
  projections: readonly PerformanceProjectionV2[],
): RelationalCouncilStudentV3['components'] {
  return offers.map((offering, index) => {
    const projection = projections[index];
    if (projection?.offerId !== offering.id) throw new Error('inconsistent-council-projection');
    return {
      offerId: offering.id,
      subject: offering.subject.label,
      terms: [
        cell(projection, 1, 'regular'),
        cell(projection, 2, 'regular'),
        cell(projection, 3, 'regular'),
      ],
      termRecoveries: [
        cell(projection, 1, 'recovery'),
        cell(projection, 2, 'recovery'),
        cell(projection, 3, 'recovery'),
      ],
      annual: cell(projection, 'annual', 'regular'),
      recovery: cell(projection, 'annual', 'recovery'),
      result: projection.recovery?.classification ?? 'unavailable',
    };
  });
}

/** Why a student is, or is not, a student of the Conselho. The annual outcome comes from the one
 * calculation; this only names its case, R/R before N/C as the calculation itself does. */
type CouncilCaseV3 = {
  readonly eligible: boolean;
  readonly code:
    | RelationalCouncilStudentV3['eligibility']['code']
    | 'status'
    | 'definitions-unavailable'
    | 'in-progress'
    | 'approved';
  readonly failedComponentCount: number;
  readonly regiment?: { readonly count: number; readonly limit: number };
  readonly aboveLimit?: { readonly count: number; readonly limit: number };
  readonly previousCouncil?: true;
};
function eligibility(
  annual: {
    readonly state: string;
    readonly councilEligibility: string;
    readonly councilBlock: 'above-limit' | 'previous-council' | null;
  } | null,
  projections: readonly PerformanceProjectionV2[],
  indicatorEligible: boolean,
  limits: { readonly council: number; readonly regiment: number },
): CouncilCaseV3 {
  const failedComponentCount = projections.filter(
    (item) =>
      item.recovery?.classification === 'not-approved' ||
      item.recovery?.classification === 'failed-repeat',
  ).length;
  const classified = (item: PerformanceProjectionV2, classification: string) =>
    item.recovery?.classification === classification;
  let code: CouncilCaseV3['code'] = 'approved';
  if (!indicatorEligible) code = 'status';
  else if (annual === null || projections.some((item) => item.recovery === null))
    code = 'definitions-unavailable';
  else if (annual.councilEligibility === 'eligible') code = 'eligible';
  else if (annual.state === 'in-progress') code = 'in-progress';
  else if (annual.state === 'recovery') code = 'recovery-pending';
  else if (projections.some((item) => classified(item, 'failed-repeat'))) code = 'failed-repeat';
  else if (projections.some((item) => classified(item, 'failed-no-show'))) code = 'failed-no-show';
  else if (annual.councilBlock === 'above-limit') code = 'above-limit';
  else if (annual.councilBlock === 'previous-council') code = 'previous-council';
  if (code === 'above-limit')
    return {
      eligible: false,
      code,
      failedComponentCount,
      aboveLimit: { count: failedComponentCount, limit: limits.council },
    };
  if (code === 'recovery-pending' && annual?.councilBlock === 'previous-council')
    return { eligible: false, code, failedComponentCount, previousCouncil: true };
  if (code !== 'failed-repeat')
    return { eligible: code === 'eligible', code, failedComponentCount };
  const { count } = resolveSimplifiedRegimentV1(
    projections.map((item) => item.recovery),
    { limit: limits.regiment, ready: true },
  );
  return {
    eligible: false,
    code,
    failedComponentCount,
    regiment: { count, limit: limits.regiment },
  };
}

/** Whether only a failure for absence in force keeps the student before the Conselho, whatever
 * the grades say: only the Conselho takes it back (BN-DEC-108). */
const heldForAbsenceV3 = (calculated: CouncilCaseV3, decision: number | null): boolean =>
  decision === 3 && !relationalCouncilVotableV3({ eligibility: calculated });

/** What the Conselho recorded that is in force for a student: for one it deliberates on, the
 * decision the calculation honours (a decision recorded before a grade changed the student's case
 * no longer counts, so Desempenho and the Conselho never disagree); for one it takes notice of, a
 * blank recovery it recorded as missed or failed by the rules. */
function decisionInForceV3(
  deliberated: boolean,
  honoured: 1 | 2 | 3 | null,
  recorded: number | null,
): RelationalCouncilStudentV3['decision'] {
  if (deliberated) return honoured === null ? null : { code: honoured };
  return recorded === 4 ? { code: recorded } : null;
}

/** Whether the Conselho sees the student at all, with the case narrowed to the ones it sends. */
function beforeCouncilV3(
  studentCase: CouncilCaseV3,
): studentCase is CouncilCaseV3 & RelationalCouncilStudentV3['eligibility'] {
  const eligibility = { eligibility: studentCase };
  return relationalCouncilVotableV3(eligibility) || relationalCouncilInformedV3(eligibility);
}

/** The meeting as the class stands: never opened, open, or closed until it opens again. */
function sessionStateV3(estado: unknown): 'not-opened' | 'open' | 'closed' {
  if (estado === null) return 'not-opened';
  return integer(estado) === SESSION_CLOSED_V3 ? 'closed' : 'open';
}

/** The classes of the year as the Conselho opens them (or the one asked for), in list order, with
 * the year's limits and the state of each meeting. */
function readCouncilClassesV3(
  db: GradebookPostgresTransactionV1,
  year: number,
  classId: number | null,
  limit = 1,
) {
  return all(
    db,
    `SELECT t.id,t.codigo,t.nome,y.max_componentes_conselho,s.estado,
    COALESCE((to_jsonb(y)->>'max_recuperacoes_regimento')::integer,0) AS regiment_limit
    FROM gradebook.turma t JOIN gradebook.ano_letivo y ON y.ano=t.ano
    LEFT JOIN gradebook.conselho_sessao s ON s.ano=t.ano AND s.turma_id=t.id
    WHERE t.ano=$1 AND ($2::integer IS NULL OR t.id=$2::integer)
    ORDER BY t.codigo COLLATE "C",t.id LIMIT $3`,
    [year, classId, limit],
  );
}

/** What the Conselho recorded for the students of a class, or of the whole year: a decision or
 * reason, and votes, by class and student. */
async function readCouncilRecordsV3(
  db: GradebookPostgresTransactionV1,
  year: number,
  classId: number | null,
  studentId: number | null,
) {
  const rows = await all(
    db,
    `SELECT v.turma_id,v.aluno_id,cd.decisao,cv.favoraveis,cv.contrarios
    FROM gradebook.vinculo v
    LEFT JOIN gradebook.conselho_decisao cd ON cd.aluno_id=v.aluno_id
    LEFT JOIN gradebook.conselho_votacao cv
      ON cv.ano=v.ano AND cv.turma_id=v.turma_id AND cv.aluno_id=v.aluno_id
    WHERE v.ano=$1 AND ($2::integer IS NULL OR v.turma_id=$2::integer)
      AND (cd.aluno_id IS NOT NULL OR cv.aluno_id IS NOT NULL)
      AND ($3::integer IS NULL OR v.aluno_id=$3::integer)`,
    [year, classId, studentId],
  );
  return new Map(
    rows.map((row) => [recordKeyV3(integer(row.turma_id), integer(row.aluno_id)), row]),
  );
}
const recordKeyV3 = (classId: number, studentId: number) => `${classId}:${studentId}`;

const councilPerformanceScopeV3 = (year: number, classId: number) =>
  ({ transportVersion: 2, year, classId, period: 'annual', mode: 'regular' }) as const;

/** The projections a performance reading hands over, by student. */
function projectionCollectorV3() {
  const projections = new Map<number, readonly PerformanceProjectionV2[]>();
  return {
    projections,
    collect: (value: ReadonlyMap<number, readonly PerformanceProjectionV2[]>) => {
      for (const [id, item] of value) projections.set(id, item);
    },
  };
}

/** The students of the class the Conselho sees, from the class's reading or from one student's:
 * the same calculation either way, so a vote is checked exactly as its class shows the student.
 * `studentId` reads only that student's marks. */
async function readCouncilStudentsV3(
  db: GradebookPostgresTransactionV1,
  year: number,
  classId: number,
  studentId?: number,
) {
  const [base] = await readCouncilClassesV3(db, year, classId);
  if (!base) return 'not-found';
  const collector = projectionCollectorV3();
  const scope = councilPerformanceScopeV3(year, classId);
  const performance = await readRelationalPerformanceV2(
    db,
    studentId === undefined
      ? { ...scope, operation: 'matrix', statuses: [...ALL_STATUSES] }
      : { ...scope, operation: 'student-detail', studentId },
    collector,
  );
  if (performance.state === 'not-found' && studentId !== undefined) return 'not-found';
  const records =
    performance.state === 'ready'
      ? await readCouncilRecordsV3(db, year, classId, studentId ?? null)
      : new Map<string, Row>();
  return councilStudentsOfV3(base, performance, collector.projections, records);
}

/** The students of a class the Conselho sees, from its base row, its performance reading and what
 * the Conselho recorded: the one calculation for a class read alone and for the whole year. */
function councilStudentsOfV3(
  base: Row,
  performance: PerformanceResponseV2,
  projectionMap: ReadonlyMap<number, readonly PerformanceProjectionV2[]>,
  records: ReadonlyMap<string, Row>,
) {
  if (performance.state !== 'ready')
    return performance.state === 'scope-too-large' ? 'scope-too-large' : 'unavailable';
  if (performance.operation !== 'matrix' && performance.operation !== 'student-detail')
    return 'unavailable';
  const rows = performance.operation === 'matrix' ? performance.rows : [performance.row];
  const classId = integer(base.id);
  const limits = {
    council: integer(base.max_componentes_conselho),
    regiment: integer(base.regiment_limit),
  };
  // Only who is before the Conselho is sent: the ones it deliberates on and the ones it takes
  // notice of. The marks of the rest of the class would be most of the answer, unread.
  const held = new Set<number>();
  const students: RelationalCouncilStudentV3[] = rows.flatMap((row) => {
    const projections = projectionMap.get(row.student.id) ?? [];
    const calculated = eligibility(
      row.calculatedAnnual,
      projections,
      row.student.indicatorEligible,
      limits,
    );
    // Held for absence: shown as one the Conselho deliberates on, so that it can take it back.
    const absent = heldForAbsenceV3(calculated, row.formalCouncilDecision?.code ?? null);
    if (absent) held.add(row.student.id);
    const studentCase: CouncilCaseV3 = absent
      ? { eligible: true, code: 'eligible', failedComponentCount: calculated.failedComponentCount }
      : calculated;
    if (!beforeCouncilV3(studentCase)) return [];
    const record = records.get(recordKeyV3(classId, row.student.id));
    return {
      id: row.student.id,
      name: row.student.name,
      eligibility: studentCase,
      decision: decisionInForceV3(
        relationalCouncilVotableV3({ eligibility: studentCase }),
        row.formalCouncilDecision?.code ?? null,
        record?.decisao == null ? null : integer(record.decisao),
      ),
      votes:
        record?.favoraveis == null
          ? null
          : { approve: integer(record.favoraveis), reject: integer(record.contrarios) },
      components: councilComponentsV3(performance.offers, projections),
    };
  });
  return { base, total: rows.length, students, held };
}

async function readWorkspace(
  db: GradebookPostgresTransactionV1,
  year: number,
  classId: number,
): Promise<RelationalCouncilWorkspaceV3 | RelationalCouncilFailureV3> {
  return workspaceOfV3(year, await readCouncilStudentsV3(db, year, classId));
}

/** A class's workspace from the students the Conselho sees in it. */
function workspaceOfV3(
  year: number,
  read: Awaited<ReturnType<typeof readCouncilStudentsV3>>,
): RelationalCouncilWorkspaceV3 | RelationalCouncilFailureV3 {
  if (typeof read === 'string') return read;
  const { base, students } = read;
  // The counts follow who the Conselho deliberates on, which includes a recovery still to be
  // recorded.
  const votable = students.filter(relationalCouncilVotableV3);
  return {
    context: { year },
    classGroup: { id: integer(base.id), label: text(base.codigo), name: text(base.nome) },
    session: { state: sessionStateV3(base.estado) },
    summary: {
      total: read.total,
      decided: votable.filter((student) => student.decision).length,
      pending: votable.filter((student) => !student.decision).length,
      approved: votable.filter((student) => student.decision?.code === 1).length,
      rejected: votable.filter((student) => student.decision?.code === 2).length,
      absence: votable.filter((student) => student.decision?.code === 3).length,
      forInformation: students.filter(relationalCouncilInformedV3).length,
    },
    students,
  };
}

async function ready(
  db: GradebookPostgresTransactionV1,
  request: Exclude<RelationalCouncilRequestV3, { operation: 'classes' | 'reset-school' }>,
): Promise<RelationalCouncilResponseV3> {
  const workspace = await readWorkspace(db, request.year, request.classId);
  return typeof workspace === 'string'
    ? fail(workspace)
    : { contractVersion: 3, state: 'ready', operation: request.operation, workspace };
}

/** Opening the meeting of a class: the Centro opens each class its vote shows (BN-DEC-066), a
 * class left closed included. Asking for the state it is in answers with it. The class is read
 * first, so a class that cannot be read is never left changed behind a failure. */
async function setSessionV3(
  db: GradebookPostgresTransactionV1,
  request: SessionRequestV3,
  actorId: string,
): Promise<RelationalCouncilResponseV3> {
  const classRow = await first(
    db,
    `SELECT s.estado FROM gradebook.turma t
    LEFT JOIN gradebook.conselho_sessao s ON s.ano=t.ano AND s.turma_id=t.id
    WHERE t.ano=$1 AND t.id=$2 FOR UPDATE OF t`,
    [request.year, request.classId],
  );
  if (!classRow) return fail('not-found');
  const workspace = await readWorkspace(db, request.year, request.classId);
  if (typeof workspace === 'string') return fail(workspace);
  const changed = await db.executeNative(
    `INSERT INTO gradebook.conselho_sessao (ano,turma_id,estado,atualizado_por) VALUES ($1, $2, $3, $4)
    ON CONFLICT (ano,turma_id) DO UPDATE SET estado=EXCLUDED.estado,
    atualizado_por=EXCLUDED.atualizado_por,atualizado_em=transaction_timestamp()
    WHERE conselho_sessao.estado <> EXCLUDED.estado RETURNING turma_id`,
    [request.year, request.classId, SESSION_OPEN_V3, actorId],
  );
  // The year reset must know of the write; nothing the Portal publishes changed.
  if (changed.rows.length) await recordResetWriteV1(db, request.year, 'council');
  return {
    contractVersion: 3,
    state: 'ready',
    operation: request.operation,
    workspace: { ...workspace, session: { state: 'open' } },
  };
}

/** The Conselho of a class from nothing (BN-DEC-061): the votes, decisions and reasons of its
 * students go, and its meeting with them, so the class shows as never started. A student who went
 * to another class keeps what that class's Conselho recorded. */
async function resetClassV3(
  db: GradebookPostgresTransactionV1,
  request: Extract<RelationalCouncilRequestV3, { operation: 'reset' }>,
  live?: CouncilLiveLedgerV3,
): Promise<RelationalCouncilResponseV3> {
  const classRow = await first(
    db,
    'SELECT id FROM gradebook.turma WHERE ano=$1 AND id=$2 FOR UPDATE',
    [request.year, request.classId],
  );
  if (!classRow) return fail('not-found');
  // The live room forgets the class first: a result of it on its way is refused from now on.
  if (live && !(await live.forget([request.classId]))) return fail('unavailable');
  await db.executeNative('DELETE FROM gradebook.conselho_votacao WHERE ano=$1 AND turma_id=$2', [
    request.year,
    request.classId,
  ]);
  const decisions = await db.executeNative(
    `DELETE FROM gradebook.conselho_decisao d USING gradebook.vinculo v
    WHERE v.ano=$1 AND v.turma_id=$2 AND v.aluno_id=d.aluno_id AND v.situacao IS DISTINCT FROM 6
    RETURNING d.aluno_id`,
    [request.year, request.classId],
  );
  await db.executeNative('DELETE FROM gradebook.conselho_sessao WHERE ano=$1 AND turma_id=$2', [
    request.year,
    request.classId,
  ]);
  // The Portal publishes again the students whose year changed.
  const studentIds = decisions.rows.map((row) => integer(row.aluno_id));
  await recordResetWriteV1(db, request.year, 'council', {
    changed: studentIds.length > 0,
    studentIds,
  });
  return ready(db, request);
}

/** The Conselho of the whole school from nothing: as `resetClassV3`, for every class of the year in
 * one go. Who the previous year's Conselho approved is of Cadastros, and stays. */
async function resetSchoolV3(
  db: GradebookPostgresTransactionV1,
  year: number,
  live?: CouncilLiveLedgerV3,
): Promise<RelationalCouncilResponseV3> {
  if (!(await first(db, 'SELECT ano FROM gradebook.ano_letivo WHERE ano=$1', [year])))
    return fail('not-found');
  if (live) {
    const classes = await db.executeNative('SELECT id FROM gradebook.turma WHERE ano=$1', [year]);
    const classIds = classes.rows.map((row) => integer(row.id));
    for (let from = 0; from < classIds.length; from += 200)
      if (!(await live.forget(classIds.slice(from, from + 200)))) return fail('unavailable');
  }
  await db.executeNative('DELETE FROM gradebook.conselho_votacao WHERE ano=$1', [year]);
  const decisions = await db.executeNative(
    `DELETE FROM gradebook.conselho_decisao d USING gradebook.aluno a
    WHERE a.id=d.aluno_id AND a.ano=$1 RETURNING d.aluno_id`,
    [year],
  );
  await db.executeNative('DELETE FROM gradebook.conselho_sessao WHERE ano=$1', [year]);
  // The Portal publishes again the students whose year changed.
  const studentIds = decisions.rows.map((row) => integer(row.aluno_id));
  await recordResetWriteV1(db, year, 'council', { changed: studentIds.length > 0, studentIds });
  return { contractVersion: 3, state: 'ready', operation: 'reset-school', year };
}

/** Votes decide by majority: more for than against approves, more against rejects; a tie, or no
 * vote at all, decides nothing and the student stays to be deliberated on. */
function voteOutcomeV3(approve: number, reject: number): 1 | 2 | null {
  if (approve > reject) return 1;
  if (reject > approve) return 2;
  return null;
}

/** The code the request records for the student, or none. */
function requestedCodeV3(request: StudentRequestV3): number | null {
  if (request.operation === 'vote') return voteOutcomeV3(request.approve, request.reject);
  return request.reason === null ? null : REASON_CODE_V3[request.reason];
}

/** Whether the request fits the student as the class stands now. Votes and absence are for a
 * student the Conselho deliberates on; a missed or rules-failed recovery for one whose recovery
 * is blank, or to change what the Conselho itself recorded; clearing, for anyone before it. One
 * held only by its absence keeps it or has it taken back, nothing else: a vote would not count. */
function acceptsV3(
  request: StudentRequestV3,
  student: RelationalCouncilStudentV3,
  heldForAbsence: boolean,
): boolean {
  if (heldForAbsence)
    return (
      request.operation !== 'vote' && (request.reason === 'absence' || request.reason === null)
    );
  if (request.operation === 'vote' || request.reason === 'absence')
    return relationalCouncilVotableV3(student);
  if (request.reason === null) return true;
  return relationalCouncilBlankRecoveryV3(student);
}

/**
 * Why a write cannot go now because of the live room (BN-DEC-118); null when it can. A result of
 * the room: never over a reason chosen since, and only while the room still holds it. Asked holding
 * the year's turn, which a clearing takes too after telling the room: a result cleared meanwhile is
 * refused, whatever screen sent it and however late. A reason taken away clears the student: the
 * room forgets it first.
 */
async function liveRefusalV3(
  request: StudentRequestV3,
  decision: number | null,
  live: CouncilLiveLedgerV3 | undefined,
): Promise<RelationalCouncilFailureV3 | null> {
  if (request.operation === 'reason')
    return request.reason === null &&
      live &&
      !(await live.forget([request.classId], request.studentId))
      ? 'unavailable'
      : null;
  if (!request.live) return null;
  if (decision !== null && REASON_CODES_V3.has(decision)) return 'superseded';
  if (!live) return null;
  const holds = await live.holds(request.live.code, {
    classId: request.classId,
    studentId: request.studentId,
    approve: request.approve,
    reject: request.reject,
  });
  if (holds === null) return 'unavailable';
  if (!holds) return 'superseded';
  // Recorded now: an ended room's older result of the student is never recorded over it.
  return (await live.forget([request.classId], request.studentId, request.live.code))
    ? null
    : 'unavailable';
}

/** The year's turn for a write of the Conselho. */
async function lockYearWriterV3(db: GradebookPostgresTransactionV1, year: number): Promise<void> {
  // Every writer of the year waits for its lock, so writes already run one at a time. A
  // serializable snapshot is taken by the lock's own query, before the wait: whoever waited saw
  // none of the write ahead of it and was aborted (with 4 people voting at once, half the votes
  // came back "unavailable"). Read committed sees each write once the lock is held.
  await db.executeNative('SET TRANSACTION ISOLATION LEVEL READ COMMITTED', []);
  // A queue of people voting at once can wait longer than the connection's 5 s lock_timeout.
  await db.executeNative("SELECT set_config('lock_timeout','15s',true)", []);
  await lockResetWriterV1(db, year);
}

/** A student's votes or reason, with the meeting open. What is recorded replaces what was: votes
 * or a reason, never both, and nothing of the one before is kept (BN-DEC-049).
 * The production database works on about one core, and reading the marks of the whole class is
 * most of a vote: it was read twice, once to check the request and once for the answer. The check
 * reads only the student, with the same calculation; the answer still reads the class. */
async function recordStudentV3(
  db: GradebookPostgresTransactionV1,
  request: StudentRequestV3,
  actorId: string,
  live?: CouncilLiveLedgerV3,
): Promise<RelationalCouncilResponseV3> {
  const classRow = await first(
    db,
    `SELECT s.estado FROM gradebook.turma t
    LEFT JOIN gradebook.conselho_sessao s ON s.ano=t.ano AND s.turma_id=t.id
    WHERE t.ano=$1 AND t.id=$2 FOR UPDATE OF t`,
    [request.year, request.classId],
  );
  if (!classRow) return fail('not-found');
  // Nothing is recorded before the meeting opens (BN-DEC-049) nor while it is closed.
  if (sessionStateV3(classRow.estado) !== 'open') return fail('invalid-request');
  const read = await readCouncilStudentsV3(db, request.year, request.classId, request.studentId);
  if (typeof read === 'string') return fail(read);
  const student = read.students[0];
  if (!student) return fail('not-found');
  if (!acceptsV3(request, student, read.held.has(student.id))) return fail('invalid-request');
  const before = await first(
    db,
    'SELECT decisao FROM gradebook.conselho_decisao WHERE aluno_id=$1',
    [request.studentId],
  );
  const refused = await liveRefusalV3(
    request,
    before === null ? null : integer(before.decisao),
    live,
  );
  if (refused) return fail(refused);
  const code = requestedCodeV3(request);
  if (request.operation === 'vote' && request.approve + request.reject > 0)
    await db.executeNative(
      `INSERT INTO gradebook.conselho_votacao (ano,turma_id,aluno_id,favoraveis,contrarios,registrado_por,registrado_em)
      VALUES ($1, $2, $3, $4, $5, $6, transaction_timestamp())
      ON CONFLICT (ano,turma_id,aluno_id) DO UPDATE SET favoraveis=EXCLUDED.favoraveis,
      contrarios=EXCLUDED.contrarios,registrado_por=EXCLUDED.registrado_por,registrado_em=EXCLUDED.registrado_em`,
      [request.year, request.classId, request.studentId, request.approve, request.reject, actorId],
    );
  else
    await db.executeNative(
      'DELETE FROM gradebook.conselho_votacao WHERE ano=$1 AND turma_id=$2 AND aluno_id=$3',
      [request.year, request.classId, request.studentId],
    );
  if (code === null)
    await db.executeNative('DELETE FROM gradebook.conselho_decisao WHERE aluno_id=$1', [
      request.studentId,
    ]);
  else
    await db.executeNative(
      `INSERT INTO gradebook.conselho_decisao (aluno_id,decisao,registrado_por,registrado_em)
      VALUES ($1, $2, $3, transaction_timestamp())
      ON CONFLICT (aluno_id) DO UPDATE SET decisao=EXCLUDED.decisao,
      registrado_por=EXCLUDED.registrado_por,registrado_em=EXCLUDED.registrado_em`,
      [request.studentId, code, actorId],
    );
  // The Portal publishes the student again when what counts for the year changed.
  const changed = (before === null ? null : integer(before.decisao)) !== code;
  await recordResetWriteV1(db, request.year, 'council', {
    changed,
    studentIds: changed ? [request.studentId] : [],
  });
  return ready(db, request);
}

/** A class of the list: its count when it could be read, its reading when it goes whole, and
 * whether the Conselho recorded something in it when that was asked for. */
function listedClassV3(
  id: number,
  label: string,
  read: RelationalCouncilWorkspaceV3 | null,
  options: { readonly whole: boolean; readonly recorded: boolean },
) {
  if (!read) return { id, label };
  return {
    id,
    label,
    tally: relationalCouncilTallyV3(read.summary),
    ...(options.whole ? { workspace: read } : {}),
    ...(options.recorded ? { recorded: relationalCouncilRecordedV3(read) } : {}),
  };
}

/** The whole year in one reading: every class's marks and what the Conselho recorded. */
async function readCouncilYearV3(db: GradebookPostgresTransactionV1, year: number) {
  const performance = await readRelationalPerformanceYearV2(db, year);
  if (typeof performance === 'string') return null;
  return { performance, records: await readCouncilRecordsV3(db, year, null, null) };
}

/** A class's workspace from the year read at once. */
async function schoolWorkspaceV3(
  school: NonNullable<Awaited<ReturnType<typeof readCouncilYearV3>>>,
  year: number,
  base: Row,
) {
  const collector = projectionCollectorV3();
  const performance = await school.performance.matrix(
    {
      ...councilPerformanceScopeV3(year, integer(base.id)),
      operation: 'matrix',
      statuses: [...ALL_STATUSES],
    },
    collector,
  );
  return workspaceOfV3(
    year,
    councilStudentsOfV3(base, performance, collector.projections, school.records),
  );
}

/** Every class of the year with where it stands, each one whole too when asked for (`whole`),
 * while the answer has room for it (`listedChars`). */
async function readClassesV3(
  db: GradebookPostgresTransactionV1,
  request: Extract<RelationalCouncilRequestV3, { operation: 'classes' }>,
  listedChars: number,
): Promise<RelationalCouncilResponseV3> {
  const limit = RELATIONAL_COUNCIL_LIMITS_V3.classes;
  const rows = await readCouncilClassesV3(db, request.year, null, limit + 1);
  // A year with more classes than one reading covers is refused whole, never cut short.
  if (rows.length > limit) return fail('scope-too-large');
  // The whole year is read at once and each class answered from it exactly as its own reading
  // answers it, so a tally never disagrees with its workspace. A reading that breaks leaves every
  // class without a tally (a database error ends the transaction); a class whose answer fails, in
  // whatever way, goes without one. Either is shown as unreadable and neither takes the list.
  const school = rows.length ? await readCouncilYearV3(db, request.year).catch(() => null) : null;
  const classes = [];
  // The room left for classes sent whole; none unless they were asked for.
  let room = request.whole === true ? listedChars : -1;
  for (const row of rows) {
    const workspace = school
      ? await schoolWorkspaceV3(school, request.year, row).catch(() => 'unavailable' as const)
      : 'unavailable';
    const read = typeof workspace === 'string' ? null : workspace;
    // Asked for, the reading goes with its count, for the class to open at once, while the
    // answer stays within its size.
    let whole = false;
    if (read && room >= 0) {
      room -= JSON.stringify(read).length;
      whole = room >= 0;
    }
    classes.push(
      listedClassV3(integer(row.id), text(row.codigo), read, {
        whole,
        recorded: request.recorded === true,
      }),
    );
  }
  return { contractVersion: 3, state: 'ready', operation: 'classes', year: request.year, classes };
}

export function createRelationalCouncilV3(
  database: GradebookPostgresWritePortV1,
  actorId: string,
  /** The characters the classes of a year may bring whole in one answer. */
  listedChars: number = RELATIONAL_COUNCIL_LIMITS_V3.listedChars,
  live?: CouncilLiveLedgerV3,
) {
  return {
    async execute(input: unknown): Promise<RelationalCouncilResponseV3> {
      const parsed = relationalCouncilRequestSchemaV3.safeParse(input);
      if (!parsed.success) return fail('invalid-request');
      const transactional = transactionalDatabaseV1(database);
      if (!transactional) return fail('unavailable');
      const request = parsed.data;
      const executeTransaction = () =>
        transactional.transaction(async (db) => {
          if (request.operation !== 'classes' && request.operation !== 'workspace') {
            await lockYearWriterV3(db, request.year);
            if (request.operation === 'reset') return resetClassV3(db, request, live);
            if (request.operation === 'reset-school') return resetSchoolV3(db, request.year, live);
            return request.operation === 'open'
              ? setSessionV3(db, request, actorId)
              : recordStudentV3(db, request, actorId, live);
          }
          await db.executeNative('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY', []);
          if (request.operation === 'workspace') return ready(db, request);
          return readClassesV3(db, request, listedChars);
        });
      let response: unknown;
      try {
        response = await executeTransaction();
      } catch (cause) {
        if (!serializationFailure(cause)) throw cause;
        response = await executeTransaction();
      }
      const checked = relationalCouncilResponseSchemaV3.parse(response);
      if (!relationalCouncilResponseMatchesV3(request, checked))
        throw new Error('inconsistent-council-response');
      return checked;
    },
  };
}
