import { sha256HexV1 } from '../../../shared/sha256-hex-v1';
import { SCHOOL_TODAY_SQL_V1 } from '../../gradebook/application/school-year-v1';
import type { GradebookPostgresTransactionV1 } from '../../gradebook/persistence/postgres/postgres-database-v1';
import { lockResetWriterV1 } from '../../student-portal/integration/year-reset/writer-v1';
import { normalizeStudentNameV1 } from '../../../shared/student-identity/reconciliation-normalization-v1';
import { isReportYearV1, yearToOpenV1 } from '../../../shared/student-identity/report-year-v1';
import type {
  ReconciliationContextV1,
  ReconciliationMutationV1,
} from '../../../shared/student-identity/reconciliation-v1';
import type {
  NormalizedReportRowV1,
  ReconciliationReportRowV1,
  ReconciliationSourceV1,
  ReconciliationStudentV1,
} from './domain-v1';

export type TxV1 = GradebookPostgresTransactionV1;
export type DbRowV1 = Record<string, unknown>;
export class ReconciliationConflictV1 extends Error {
  constructor(
    public readonly state: 'conflict' | 'expired' | 'invalid-request' = 'conflict',
    /** What the screen says instead of the general "Dados alterados" (a conflict only). */
    public readonly reason?: string,
  ) {
    super('reconciliation-conflict');
  }
}
function stableV1(input: unknown): string {
  if (Array.isArray(input)) return `[${input.map(stableV1).join(',')}]`;
  if (input !== null && typeof input === 'object')
    return `{${Object.entries(input)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${JSON.stringify(k)}:${stableV1(v)}`)
      .join(',')}}`;
  return JSON.stringify(input);
}
export const digestV1 = (input: unknown) => sha256HexV1(stableV1(input));
/** Text of a database scalar. A driver object never reaches a comparison as "[object Object]". */
export function scalarTextV1(v: unknown): string {
  if (typeof v === 'string') return v;
  if (v instanceof Date) return v.toISOString();
  if (typeof v === 'number' || typeof v === 'bigint' || typeof v === 'boolean') return `${v}`;
  return JSON.stringify(v) ?? '';
}
export function nullableTextV1(v: unknown): string | null {
  return v === null || v === undefined ? null : scalarTextV1(v);
}
export function boolV1(v: unknown): boolean {
  return v === true || v === 1;
}
export async function clockV1(tx: TxV1) {
  const [r] = await tx.query(
    `SELECT clock_timestamp()::text AS now, ${SCHOOL_TODAY_SQL_V1}::text AS today`,
    [],
  );
  if (!r) throw new Error('reconciliation-clock-unavailable');
  return { now: new Date(String(r.now)), today: String(r.today) };
}
function contextOfV1(year: number, row: DbRowV1): ReconciliationContextV1 {
  const relationAvailable = boolV1(row.relation_available);
  // Up to 2026 a report waits for the Relação, which opens the year. The report that is itself the
  // roster opens none: it is refused, and with it whatever this transaction wrote.
  if (isReportYearV1(year) && !relationAvailable)
    throw new ReconciliationConflictV1('conflict', yearToOpenV1(year));
  return {
    generation: String(row.generation),
    revision: Number(row.revision),
    nameSource: row.name_source as 'relation' | 'report',
    relationAvailable,
  };
}
export async function contextV1(
  tx: TxV1,
  year: number,
  lock = false,
): Promise<ReconciliationContextV1> {
  if (lock) {
    await lockResetWriterV1(tx, year);
    await tx.executeNative(
      `INSERT INTO gradebook.student_reconciliation_scope_v1(academic_year) VALUES($1) ON CONFLICT DO NOTHING`,
      [year],
    );
    const revision = await academicRevisionV1(tx, year);
    // A Relação or account write (not a Frequência/diagnostics one) also invalidates list cursors and
    // decisions prepared from an old screen.
    await tx.executeNative(
      `UPDATE gradebook.student_reconciliation_scope_v1 SET
      revision=revision+CASE WHEN academic_revision IS NOT NULL AND academic_revision<>$2 THEN 1 ELSE 0 END,
      academic_revision=$2 WHERE academic_year=$1 AND academic_revision IS DISTINCT FROM $2`,
      [year, revision],
    );
  }
  const [r] = await tx.query(
    `SELECT generation::text,revision::text,name_source,
    EXISTS(SELECT 1 FROM gradebook.ano_letivo WHERE ano=$1) AS relation_available
    FROM gradebook.student_reconciliation_scope_v1 WHERE academic_year=$1 ${lock ? 'FOR UPDATE' : ''}`,
    [year],
  );
  if (!r) throw new ReconciliationConflictV1();
  return contextOfV1(year, r);
}
/**
 * The context for a read: no lock and no write. The revision is the one the next
 * write will store (one more when the academic revision moved since), so a cursor or a prepared
 * decision read here still matches it. Null before the year's first write created the row.
 */
export async function readContextV1(
  tx: TxV1,
  year: number,
): Promise<ReconciliationContextV1 | null> {
  const current = await academicRevisionV1(tx, year);
  const [r] = await tx.query(
    `SELECT generation::text,
    (revision+CASE WHEN academic_revision IS NOT NULL AND academic_revision<>$2 THEN 1 ELSE 0 END)::text AS revision,
    name_source,EXISTS(SELECT 1 FROM gradebook.ano_letivo WHERE ano=$1) AS relation_available
    FROM gradebook.student_reconciliation_scope_v1 WHERE academic_year=$1`,
    [year, current],
  );
  return r ? contextOfV1(year, r) : null;
}
export function assertContextV1(
  context: ReconciliationContextV1,
  request: Pick<ReconciliationMutationV1, 'generation' | 'expectedRevision'>,
) {
  if (context.generation !== request.generation || context.revision !== request.expectedRevision)
    throw new ReconciliationConflictV1();
}
/** What a plan was made on. From 2027 on it also reads who was linked in the years before. */
export async function academicRevisionV1(tx: TxV1, year: number): Promise<string> {
  const [r] = await tx.query(
    `SELECT concat_ws(':',student_portal.reconciliation_revision_v1($1::smallint),
      (SELECT sum(revision) FROM gradebook.student_reconciliation_scope_v1 WHERE academic_year<$1)) AS revision`,
    [year],
  );
  return r ? String(r.revision) : 'absent';
}
/** What a write changes in the Portal: nothing, every student of the year, or these students
 * (academic ids). */
export type PublishScopeV1 = false | 'all' | readonly number[];
export async function advanceV1(
  tx: TxV1,
  year: number,
  publish: PublishScopeV1 = false,
): Promise<void> {
  // An empty list would read as an unknown scope (every student prepared again): no student changed.
  const scope = typeof publish === 'object' && !publish.length ? false : publish;
  await tx.executeNative(
    `UPDATE gradebook.student_reconciliation_scope_v1 SET revision=revision+1 WHERE academic_year=$1`,
    [year],
  );
  // The deferred trigger prepares the publication again at commit. Preparing a batch only invalidates
  // reset previews; it cannot publish proposed personal data.
  await tx.query(
    `SELECT student_portal.record_gradebook_change_v1($1::uuid,$2::smallint,$3,$4::integer::boolean,
      CASE WHEN $4::integer=0 THEN ARRAY[]::integer[] WHEN $5::text IS NULL THEN ARRAY(SELECT id FROM gradebook.aluno WHERE ano=$2)
        ELSE ARRAY(SELECT DISTINCT value::integer FROM jsonb_array_elements_text($5::text::jsonb)) END,statement_timestamp())`,
    [
      crypto.randomUUID(),
      year,
      scope ? 'relation' : 'audit-treatment',
      scope ? 1 : 0,
      typeof scope === 'object' ? JSON.stringify(scope) : null,
    ],
  );
  await tx.executeNative(
    `UPDATE gradebook.student_reconciliation_scope_v1 SET academic_revision=$2 WHERE academic_year=$1`,
    [year, await academicRevisionV1(tx, year)],
  );
}
/** The academic ids of these students in the year: what a decision about them publishes. */
export async function studentIdsV1(
  tx: TxV1,
  year: number,
  uids: readonly string[],
): Promise<number[]> {
  if (!uids.length) return [];
  const rows = await tx.query(
    `SELECT id FROM gradebook.aluno WHERE ano=$1 AND student_uid IN (SELECT value::uuid FROM jsonb_array_elements_text($2::text::jsonb))`,
    [year, JSON.stringify(uids)],
  );
  return rows.map((r) => Number(r.id));
}
function normalizedDbRowV1(r: DbRowV1): NormalizedReportRowV1 {
  return {
    sourceRow: Number(r.source_row ?? 2),
    name: String(r.name),
    nameKey: String(r.name_key),
    birthDate: String(r.birth_date).slice(0, 10),
    filiation1: nullableTextV1(r.filiation1),
    filiation1Key: nullableTextV1(r.filiation1_key),
    inep: nullableTextV1(r.inep),
    inepKey: nullableTextV1(r.inep_key),
    enrollmentHash: String(r.enrollment_hash),
    classLabel: String(r.class_label),
    classKey: String(r.class_key),
    shift: String(r.shift),
    shiftKey: String(r.shift_key),
    stage: Number(r.stage),
    status: String(r.status),
    statusKey: String(r.status_key),
    enrolledAt: nullableTextV1(r.enrolled_at)?.slice(0, 10) ?? null,
    transferredAt: nullableTextV1(r.transferred_at)?.slice(0, 10) ?? null,
  };
}
async function relationStudentsV1(tx: TxV1, year: number): Promise<ReconciliationStudentV1[]> {
  const rows = await tx.query(
    `SELECT a.student_uid::text,a.nome,v.turma_id
    FROM gradebook.aluno a JOIN gradebook.vinculo v ON v.aluno_id=a.id AND v.ano=a.ano AND v.situacao IS DISTINCT FROM 6
    WHERE a.ano=$1 ORDER BY a.id,v.turma_id`,
    [year],
  );
  return rows.map((r) => ({
    studentUid: String(r.student_uid),
    classId: Number(r.turma_id),
    nameKey: normalizeStudentNameV1(String(r.nome)),
  }));
}
const OBSERVATIONS_SQL_V1 = `SELECT o.*,o.birth_date::text,o.enrolled_at::text,o.transferred_at::text,
    c.label AS class_label,c.class_key,c.stage,c.gradebook_class_id,r.current_observation_id::text,r.last_batch_id::text,r.review_required AS source_review,r.smecel_only,
    l.student_uid::text,l.review_required AS link_review,(p.observation_id=o.id AND NOT p.review_required) AS profile_selected FROM gradebook.student_source_observation_v1 o
    JOIN gradebook.student_report_class_v1 c ON c.id=o.report_class_id
    JOIN gradebook.student_source_record_v1 r ON r.id=o.source_id
    LEFT JOIN gradebook.student_source_link_v1 l ON l.source_id=o.source_id AND l.academic_year=o.academic_year
    LEFT JOIN gradebook.student_report_profile_v1 p ON p.academic_year=o.academic_year AND p.student_uid=l.student_uid`;
function sourcesOfV1(observations: readonly DbRowV1[]): ReconciliationSourceV1[] {
  const grouped = new Map<string, DbRowV1[]>();
  for (const r of observations) {
    const id = String(r.source_id);
    grouped.set(id, [...(grouped.get(id) ?? []), r]);
  }
  return [...grouped].map(([sourceId, rows]) => {
    const current = rows.find((r) => r.id === r.current_observation_id);
    if (!current) throw new Error('reconciliation-source-invalid');
    return {
      sourceId,
      current: normalizedDbRowV1(current),
      studentUid: nullableTextV1(current.student_uid),
      profileSelected: boolV1(current.profile_selected),
      reviewRequired: boolV1(current.source_review) || boolV1(current.link_review),
      smecelOnly: boolV1(current.smecel_only) && nullableTextV1(current.student_uid) === null,
      history: rows.filter((r) => r !== current).map(normalizedDbRowV1),
    };
  });
}
/** Who already studied here and has no report of the year yet, by the last year they had one; and
 * the registrations the last Relação left "Somente no Smecel", with no student of ours. */
async function earlierSourcesV1(tx: TxV1, year: number): Promise<ReconciliationSourceV1[]> {
  const people = await tx.query(
    `${OBSERVATIONS_SQL_V1} JOIN (SELECT student_uid,max(academic_year) AS academic_year FROM gradebook.student_source_link_v1
        WHERE academic_year<=$1 GROUP BY student_uid) last ON last.student_uid=l.student_uid AND last.academic_year=l.academic_year
      WHERE o.id=r.current_observation_id AND l.academic_year<$1 ORDER BY o.source_id`,
    [year],
  );
  // "Não estuda aqui" ends with its year: whoever is in the next report came back.
  if (isReportYearV1(year - 1)) return sourcesOfV1(people);
  const keptOut = await tx.query(
    `${OBSERVATIONS_SQL_V1}
      WHERE o.id=r.current_observation_id AND o.academic_year=$1 AND r.smecel_only AND l.source_id IS NULL ORDER BY o.source_id`,
    [year - 1],
  );
  return sourcesOfV1([...people, ...keptOut]);
}
export async function loadDomainV1(tx: TxV1, year: number) {
  const reportIsRoster = isReportYearV1(year);
  const observations = await tx.query(
    `${OBSERVATIONS_SQL_V1} JOIN gradebook.student_report_batch_v1 b ON b.id=r.last_batch_id
      WHERE o.academic_year=$1 ORDER BY b.applied_revision,o.source_id,o.version`,
    [year],
  );
  // The last decision about each pair: linking it again ends the separation.
  const rejected = await tx.query(
    `SELECT source_id::text,student_uid::text FROM (
    SELECT DISTINCT ON(source_id,student_uid) source_id,student_uid,action
    FROM gradebook.student_reconciliation_decision_v1 WHERE academic_year=$1 AND source_id IS NOT NULL AND student_uid IS NOT NULL
      AND action IN ('reject','separate','release','associate') ORDER BY source_id,student_uid,sequence DESC,recorded_at DESC,id DESC
    ) d WHERE action IN ('reject','separate')`,
    [year],
  );
  return {
    observations,
    students: reportIsRoster ? null : await relationStudentsV1(tx, year),
    sources: sourcesOfV1(observations),
    earlierSources: reportIsRoster ? await earlierSourcesV1(tx, year) : [],
    rejectedPairs: rejected.map((r) => ({
      sourceId: String(r.source_id),
      studentUid: String(r.student_uid),
    })),
  };
}
export type PreparedRowV1 = ReconciliationReportRowV1 & {
  stageLabel: string;
  targetSourceId: string;
  targetObservationId: string;
  targetUid: string | null;
  targetRule: string | null;
  pendingReason: string | null;
  selectedProfile: boolean;
};
export async function savePendingV1(
  tx: TxV1,
  batchId: string,
  year: number,
  rows: readonly PreparedRowV1[],
) {
  // One set-based write; all columns are a closed allowlist, never a raw report blob.
  await tx.executeNative(
    `INSERT INTO gradebook.student_report_pending_row_v1
    (batch_id,academic_year,source_row,name,name_key,birth_date,filiation1,filiation1_key,inep,inep_key,enrollment_hash,
     class_label,class_key,stage_label,stage,shift,shift_key,status,status_key,enrolled_at,transferred_at,gradebook_class_id,
     target_uid,target_source_id,target_observation_id,target_rule,pending_reason,selected_profile)
    SELECT $1::uuid,$2::smallint,x."sourceRow",x.name,x."nameKey",x."birthDate"::date,x.filiation1,x."filiation1Key",x.inep,x."inepKey",x."enrollmentHash",
     x."classLabel",x."classKey",x."stageLabel",x.stage,x.shift,x."shiftKey",x.status,x."statusKey",x."enrolledAt"::date,x."transferredAt"::date,x."classId",
     x."targetUid"::uuid,x."targetSourceId"::uuid,x."targetObservationId"::uuid,x."targetRule",x."pendingReason",x."selectedProfile"
    FROM jsonb_to_recordset($3::text::jsonb) AS x("sourceRow" integer,name text,"nameKey" text,"birthDate" text,filiation1 text,"filiation1Key" text,inep text,"inepKey" text,
     "enrollmentHash" text,"classLabel" text,"classKey" text,"stageLabel" text,stage smallint,shift text,"shiftKey" text,status text,"statusKey" text,
     "enrolledAt" text,"transferredAt" text,"classId" integer,"targetUid" text,"targetSourceId" text,"targetObservationId" text,"targetRule" text,"pendingReason" text,"selectedProfile" boolean)`,
    [batchId, year, JSON.stringify(rows)],
  );
}
