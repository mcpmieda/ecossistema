import { SCHOOL_TIME_ZONE_V1 } from '../../shared/school-time-zone-v1';
import { PT_BR_COLLATOR_V1 } from '../../shared/locale-format-v1';
import {
  canonicalFrequencyJsonV2,
  frequencyClassKeyV2,
  frequencyContentHashV2,
  frequencyRequestV2,
  frequencyCountV2,
  frequencyPercentageV2,
  frequencyPayloadHashV2,
  frequencyScheduleHashV2,
  frequencyIncidentHashV2,
  type FrequencyRequestV2,
  type FrequencyActorV2,
  type FrequencyCollectionV2,
  type FrequencyDayV2,
  type FrequencyScheduleCollectionV2,
  type FrequencyClassesUnchangedV2,
  type FrequencyCollectionRequestsV2,
  type FrequencyIncidentCollectionV2,
  type FrequencyReportScheduleV2,
  type FrequencyStudentReportV2,
  type FrequencyStudentReportUnchangedV2,
  type FrequencyStudentReportNotesV2,
  type FrequencyStudentReportStateV2,
  type FrequencyUnchangedV2,
  type FrequencyDeviceV2,
  type FrequencyFailureEntryV2,
  type FrequencyStatusV2,
  type FrequencySummaryV2,
  type FrequencyYearSummaryV2,
  type FrequencyScheduleV2,
  type FrequencyUnresolvedV2,
} from '../../shared/attendance-contracts/frequency-v2';
import { studentUidV1 } from '../../shared/student-identity/student-identity-v1';
import { frequencyCommentV2 } from '../../shared/attendance-contracts/frequency-comment-v2';
import {
  frequencyReadingV1,
  SCHOOL_DAYS_REQUIRED_V1,
  schoolCalendarDaysV1,
  schoolDaysOfV1,
  schoolYearSpanOfV1,
  studentListReadV1,
} from '../../shared/student-portal-contracts/school-calendar-v1';
import { normalizeStudentNameV1 } from '../../shared/student-identity/reconciliation-normalization-v1';
import { FIRST_RECONCILIATION_YEAR_V1 } from '../../shared/student-identity/reconciliation-v1';
import { resolveReconciledSourcesV2 } from '../student-identity/reconciliation/resolve-source-batch-v2';
import { lockYearResetSharedV1 } from '../student-portal/integration/year-reset/proof-v1';
import { lockResetWriterV1 } from '../student-portal/integration/year-reset/writer-v1';
import { recordFrequencyResetWriteV2 } from '../student-portal/integration/year-reset/frequency-writer-v2';
import { collectionLateV2, onlineSecondsV2, ONLINE_QUIET_SECONDS_V2 } from './agenda-quiet-v2';
import { contentCopyV2 } from './content-copy-v2';
import { FREQUENCY_FAILURE_RETENTION_DAYS_V2, insertFrequencyFailureV2 } from './failure-log-v2';
import {
  SCHOOL_YEAR_SQL_V1,
  schoolYearStartedSqlV1,
} from '../gradebook/application/school-year-v1';
import type {
  GradebookPostgresDatabaseV1,
  GradebookPostgresTransactionV1,
} from '../gradebook/persistence/postgres/postgres-database-v1';

type Tx = GradebookPostgresTransactionV1;
type Row = Record<string, unknown>;
type Mark = 'X' | 'J' | null;
type Source = { recordKey: string; originalName: string; originalClass: string };
type Eligibility = {
  sourceId: string;
  observationId: string;
  startsOn: string | null;
  endsOn: string | null;
};
type Resolution = Awaited<ReturnType<typeof centralMany>>[number];
type StoredSource = {
  record_key: string;
  original_name: string;
  original_class: string;
  resolution: string;
  /** Kept "Somente no Smecel" in the Conciliação: not counted nor listed as unrecognized. */
  smecel_only?: boolean;
  student_uid: string | null;
  decision_version: number;
  source_ids_json: string[];
  observation_ids_json: string[];
  eligibility_json: Eligibility[];
};
type IncomingOccurrence = {
  uid: string;
  date: string;
  slot: number;
  mark: Mark;
  recordKey: string;
  changed: boolean;
};
type StatusRequest = Extract<FrequencyRequestV2, { operation: 'status' }>;
type Mutation = Exclude<
  FrequencyRequestV2,
  { operation: 'status' | 'receipt' | 'collection-requests' }
>;
/** `years`: the ones the operation writes in (yearsWrittenV2). */
type Context = { tx: Tx; row: Row; actor: FrequencyActorV2; years: readonly number[] };

const truth = (v: unknown) => v === true || v === 1;
const json = <T>(v: unknown): T => (typeof v === 'string' ? JSON.parse(v) : v) as T;
/** Database values arrive as primitives: the adapter already normalizes dates, numbers and JSON. */
function text(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'bigint' || typeof value === 'boolean')
    return `${value}`;
  if (value === null || value === undefined) return `${value}`;
  throw new FrequencyErrorV2('unavailable', 503, 'unexpected-database-value');
}
const iso = (v: unknown) => new Date(text(v)).toISOString();
/** Only an authorized computer sends these; the ADM's route refuses them before the database. */
export const DEVICE_ONLY_OPERATIONS_V2: ReadonlySet<string> = new Set([
  'lease',
  'collect',
  'collect-unchanged',
  'classes-unchanged',
  'schedule-collect',
  'incident-collect',
  'student-report-collect',
  'student-report-unchanged',
  'heartbeat',
  'release',
  'take-collection',
  'finish-collection',
]);
/** The diary and the occurrences: read only once the year's classes began. The timetable comes as soon
 * as the year exists (BN-DEC-145). */
const LESSONS = new Set(['collect', 'collect-unchanged', 'classes-unchanged', 'incident-collect']);
/** Operations that write evidence under the live lease, as `collect` does. */
const COLLECTING = new Set([
  ...LESSONS,
  'schedule-collect',
  'student-report-collect',
  'student-report-unchanged',
]);
const ADMIN_ONLY = new Set([
  'revoke-device',
  'resolve-conflict',
  'set-preferred-device',
  'request-collection',
  'collection-requests',
]);
/** What holds from the year asked on: one already opened, still to begin, would start with the old. */
const FROM_YEAR_ON = new Set([
  'save-settings',
  'save-report-settings',
  'set-preferred-device',
  'rename-device',
]);
/**
 * How long a reserve waits for the preferred computer (migrations/attendance/0019): past it, a
 * preferred computer that took no lease since the reserve began waiting no longer holds the slot.
 */
const PREFERRED_GRACE_SECONDS_V2 = 180;
/** A wait older than this belongs to an earlier slot and starts over. */
const PREFERRED_WAIT_RESET_SECONDS_V2 = 1800;
const PREFERRED_WAIT_DETAIL_V2 = 'preferred-device';
/** They write nothing a reset must see. */
const UNLEASED = new Set([
  'heartbeat',
  'lease',
  'release',
  'request-collection',
  'take-collection',
  'finish-collection',
]);
/** "Coletar agora": how long a request waits for a computer, and a computer for its reading's end. */
export const COLLECTION_WAIT_MINUTES_V2 = 15;
const COLLECTION_RUN_MINUTES_V2 = 20;
const COLLECTION_WAITING_SQL_V2 = `(r.taken_at IS NULL AND r.requested_at>clock_timestamp()-interval '${COLLECTION_WAIT_MINUTES_V2} minutes')`;
const COLLECTION_RUNNING_SQL_V2 = `(r.taken_at>clock_timestamp()-interval '${COLLECTION_RUN_MINUTES_V2} minutes' AND r.finished_at IS NULL)`;

export class FrequencyErrorV2 extends Error {
  /** `detail` is diagnostic only: it goes to the failure trail, never to the client. */
  constructor(
    public readonly code: string,
    public readonly status = 409,
    public readonly detail = '',
  ) {
    super(code);
  }
}
function fail(code: string, status = 409, detail = ''): never {
  throw new FrequencyErrorV2(code, status, detail);
}
function rejectSource(condition: boolean, detail: string): void {
  if (condition) fail('source-invalid', 400, detail);
}
/** The Windows collector diagnoses skew beyond five seconds using serverTime: a capture whose clock
 * is slightly ahead is accepted; one further ahead is refused. */
const CLOCK_SKEW_MS_V2 = 5000;
async function rejectFutureObservation(tx: Tx, observedAt: string, now?: unknown): Promise<void> {
  const current = now ?? (await tx.query<Row>('SELECT clock_timestamp()::text AS now', []))[0]!.now;
  rejectSource(
    Date.parse(observedAt) > Date.parse(text(current)) + CLOCK_SKEW_MS_V2,
    'observed-in-future',
  );
}
/** A capture older than the last one kept never replaces it. */
function rejectOlderObservation(last: unknown, observedAt: string): void {
  if (last !== null && last !== undefined && new Date(text(last)) > new Date(observedAt))
    fail('source-invalid', 409, 'older-than-last-collection');
}
function admin(actor: FrequencyActorV2) {
  if (actor.mode !== 'admin') fail('not-authorized', 403);
}
function device(actor: FrequencyActorV2): string {
  if (actor.mode !== 'device' || !actor.deviceId || !actor.deviceGeneration || !actor.keyThumbprint)
    fail('not-authorized', 403);
  return studentUidV1.parse(actor.deviceId);
}
async function lockDevice(tx: Tx, actor: FrequencyActorV2) {
  if (actor.mode !== 'device') return;
  const id = device(actor);
  const [row] = await tx.query<Row>(
    `SELECT collector_auth.lock_active_device_v2($1::uuid,$2::uuid,$3::uuid,$4::bigint,$5::text) AS allowed`,
    [id, actor.tenantId, actor.actorId, actor.deviceGeneration!, actor.keyThumbprint!],
  );
  if (!truth(row?.allowed)) fail('not-authorized', 403);
}
/** The school's row of a year, with whether its classes began. Its agendas come by the hash of their
 * content (agendasOf), and every status brings the requests of "Coletar agora" still waiting. */
const SCHOOL_SQL_V2 = `SELECT academic_year,tenant_id,generation,revision,paused,fencing_token,lease_device,lease_actor,lease_until,preferred_device,
  md5(schedule_json::text) AS schedule_hash,md5(report_schedule_json::text) AS report_schedule_hash,
  (SELECT COALESCE(jsonb_agg(jsonb_build_object('collectionId',r.id,'kind',r.kind) ORDER BY r.requested_at),'[]'::jsonb)
    FROM attendance.collection_request_v2 r WHERE ${COLLECTION_WAITING_SQL_V2}) AS requests_json,
  clock_timestamp()::text AS server_time,lease_until>clock_timestamp() AS live,
  ${schoolYearStartedSqlV1('$1')} AS started FROM attendance.school_state_v2 WHERE academic_year=$1`;
/** The two agendas of the school's row. */
async function agendasOf(tx: Tx, row: Row) {
  const agenda = async (hash: unknown, column: 'schedule_json' | 'report_schedule_json') =>
    json<unknown>(
      await contentCopyV2(textOrNull(hash), () =>
        tx.query<Row>(
          `SELECT ${column} AS content_json,md5(${column}::text) AS hash FROM attendance.school_state_v2 WHERE academic_year=$1`,
          [Number(row.academic_year)],
        ),
      ),
    );
  return {
    schedule: (await agenda(row.schedule_hash, 'schedule_json')) as FrequencyScheduleV2 | null,
    reportSchedule: (await agenda(
      row.report_schedule_hash,
      'report_schedule_json',
    )) as FrequencyReportScheduleV2 | null,
  };
}
/** That row, when the year exists and is of this school. */
function schoolOf(row: Row | undefined, tenant: string): Row {
  if (!row) fail('year-closed', 409, 'year-missing');
  if (row.tenant_id !== tenant) fail('not-authorized', 403);
  return row;
}
/**
 * The school's row, locked. A year asked for the first time gets its row here, with what the year
 * before had: the agendas, the preferred computer and the computers' names. Not its pause: a reading
 * stopped in the holidays would leave the new year unread. A year nobody created gets none.
 */
async function school(tx: Tx, year: number, tenant: string): Promise<Row> {
  await tx.executeNative(
    `WITH born AS (
      INSERT INTO attendance.school_state_v2(academic_year,tenant_id,schedule_json,report_schedule_json,preferred_device)
      SELECT y.ano,$2::uuid,prior.schedule_json,prior.report_schedule_json,prior.preferred_device
      FROM gradebook.ano_letivo y LEFT JOIN attendance.school_state_v2 prior ON prior.academic_year=y.ano-1
      WHERE y.ano=$1 ON CONFLICT DO NOTHING RETURNING academic_year)
    INSERT INTO attendance.device_status_v2(academic_year,device_id,label)
    SELECT born.academic_year,d.device_id,d.label
    FROM born JOIN attendance.device_status_v2 d ON d.academic_year=born.academic_year-1`,
    [year, tenant],
  );
  const [row] = await tx.query<Row>(`${SCHOOL_SQL_V2} FOR UPDATE`, [year]);
  return schoolOf(row, tenant);
}
async function liveLease(
  tx: Tx,
  input: { academicYear: number; fencingToken: number },
  actor: FrequencyActorV2,
  allowPaused = false,
) {
  const [row] = await tx.query<Row>(
    `SELECT lease_device::text,lease_actor::text,fencing_token,lease_until::text,paused,lease_until>clock_timestamp() AS live FROM attendance.school_state_v2 WHERE academic_year=$1`,
    [input.academicYear],
  );
  if (
    !row ||
    !truth(row.live) ||
    row.lease_device !== device(actor) ||
    row.lease_actor !== actor.actorId ||
    Number(row.fencing_token) !== input.fencingToken
  )
    fail('lease-fenced');
  if (!allowPaused && truth(row.paused)) fail('paused');
  return row;
}
async function centralMany(
  tx: Tx,
  year: number,
  sources: Source[],
  snapshotRef: string,
  classId: number,
  classLabel: string,
) {
  const results = await resolveReconciledSourcesV2(
    tx,
    year,
    sources.map((source) => ({
      name: source.originalName,
      classLabel,
      sourceSnapshotRef: snapshotRef,
      sourceRecordRef: source.recordKey,
    })),
  );
  const observationIds = [
    ...new Set(
      results.flatMap((result) => (result.state === 'resolved' ? result.observationIds : [])),
    ),
  ];
  const rows = await tx.query<Row>(
    `SELECT o.source_id::text,o.id::text,o.enrolled_at::text,o.transferred_at::text,c.gradebook_class_id,c.review_required
    FROM gradebook.student_source_observation_v1 o JOIN gradebook.student_report_class_v1 c ON c.id=o.report_class_id AND c.academic_year=o.academic_year
    WHERE o.academic_year=$1 AND o.id IN(SELECT value::uuid FROM jsonb_array_elements_text($2::text::jsonb))`,
    [year, JSON.stringify(observationIds)],
  );
  const byId = new Map(rows.map((r) => [text(r.id), r]));
  return results.map((result) => {
    if (result.state !== 'resolved') return { ...result, eligibility: [] as Eligibility[] };
    const found = result.observationIds
      .map((id) => byId.get(id))
      .filter((r): r is Row => r !== undefined);
    if (
      found.length !== result.observationIds.length ||
      !found.length ||
      found.some((r) => Number(r.gradebook_class_id) !== classId || truth(r.review_required))
    )
      return {
        state: 'ambiguous' as const,
        decisionVersion: result.decisionVersion,
        eligibility: [] as Eligibility[],
      };
    return {
      ...result,
      eligibility: found.map((r) => ({
        sourceId: text(r.source_id),
        observationId: text(r.id),
        startsOn: r.enrolled_at === null ? null : text(r.enrolled_at),
        endsOn: r.transferred_at === null ? null : text(r.transferred_at),
      })),
    };
  });
}
async function sourcesValid(tx: Tx, rows: readonly Row[]) {
  if (!rows.length) return [];
  const evidence = rows.map((r, index) => ({
    ordinal: index,
    year: Number(r.academic_year),
    uid: text(r.student_uid),
    class_id: Number(r.class_id),
    source_ids: json<string[]>(r.source_ids_json),
    observation_ids: json<string[]>(r.observation_ids_json),
  }));
  const results = await tx.query<Row>(
    `SELECT x.ordinal,
    gradebook.reconciliation_evidence_valid_v2(x.year::smallint,x.uid,x.class_id,x.source_ids,x.observation_ids) AS valid
    FROM jsonb_to_recordset($1::text::jsonb) AS x(ordinal integer,year smallint,uid uuid,class_id integer,source_ids jsonb,observation_ids jsonb) ORDER BY ordinal`,
    [JSON.stringify(evidence)],
  );
  return results.map((r) => truth(r.valid));
}
/**
 * Adds the Smecel lesson days to a month's summary. The counts follow the Smecel: lessons are the
 * positions of the days, absences are X, justified are J (the yellow icon and the blue X) and do
 * not lower the attendance: 100 × (lessons − absences) / lessons. TODAY never counts (its roll
 * call may still be under way), so neither its lessons nor its marks enter the totals, and its
 * unfinished reading never makes the month incomplete (frequencyCountV2). The totals are given
 * only when every day already
 * over was read completely and nothing is in review; the marks and days are always given.
 */
export function withLessonDaysV2(
  summary: FrequencySummaryV2,
  rows: readonly Row[],
  today: string,
): FrequencySummaryV2 {
  const byDay = new Map<
    string,
    { date: string; shift: string; slots: Set<number>; complete: boolean }
  >();
  for (const row of rows) {
    // A tombstone (no slots) only says the record has no lesson that day.
    if (!json<number[]>(row.slots_json).length) continue;
    const date = text(row.date);
    const shift = text(row.shift);
    const day = byDay.get(`${date}:${shift}`) ?? {
      date,
      shift,
      slots: new Set<number>(),
      complete: true,
    };
    for (const slot of json<number[]>(row.slots_json)) day.slots.add(Number(slot));
    day.complete &&= truth(row.complete);
    byDay.set(`${date}:${shift}`, day);
  }
  const days = [...byDay.values()]
    .filter((day) => day.slots.size > 0)
    .sort((a, b) => a.date.localeCompare(b.date) || a.shift.localeCompare(b.shift))
    .map((day): FrequencyDayV2 => ({
      date: day.date,
      shift: day.shift,
      slots: [...day.slots].sort((a, b) => a - b),
      complete: day.complete,
    }));
  if (!days.length) return summary;
  const count = frequencyCountV2(
    { marks: summary.marks, conflicts: summary.conflicts, days },
    today,
  );
  return {
    ...summary,
    days,
    absences: count.reliable ? count.absences : null,
    justified: count.reliable ? count.justified : null,
    denominator: count.reliable ? count.lessons : null,
    percentage: frequencyPercentageV2(count),
    coverage: count.reliable ? 'reliable' : 'incomplete',
  };
}
/** One read of the student's year (attendance 0012, read_portal_frequency_v4). */
export type PortalFrequencyYearReadV2 = {
  origins: readonly Row[];
  days: readonly Row[];
  today: string;
  lastReadAt: string | null;
  /** The database's clock at the read (0012), for the countdown. */
  now?: string;
};
/** One month of the year's read (frequencyCountV2 says when today counts). */
function monthOfReadV2(read: PortalFrequencyYearReadV2, key: string): FrequencySummaryV2 {
  const origins = read.origins.filter((row) => text(row.date).startsWith(`${key}-`));
  // A mark under an open conflict is not shown: its day is "leitura incompleta", never "sem falta".
  const disputed = new Set(origins.filter((row) => row.conflict_id).map((row) => text(row.date)));
  return withLessonDaysV2(
    summarizeFrequencyPublicOriginsV2(origins, key),
    read.days
      .filter((row) => text(row.date).startsWith(`${key}-`))
      .map((row) => (disputed.has(text(row.date)) ? { ...row, complete: false } : row)),
    read.today,
  );
}
/** The year's months up to the school's current one (all of them once it is over; none before it). */
function monthsSoFarV2(year: number, today: string): string[] {
  return Array.from(
    { length: 12 },
    (_, index) => `${year}-${String(index + 1).padStart(2, '0')}`,
  ).filter((key) => key <= today.slice(0, 7));
}
/**
 * The year so far: every month from January to the current one by the same rule
 * (frequencyCountV2); a month with nothing adds nothing, one month not known in full leaves the year
 * unknown (null), as does a year with no lesson yet.
 */
function yearOfMonthsV2(months: readonly FrequencySummaryV2[], today: string) {
  let lessons = 0;
  let absences = 0;
  for (const month of months) {
    const count = frequencyCountV2(month, today);
    if (!count.reliable) return null;
    lessons += count.lessons;
    absences += count.absences;
  }
  return lessons > 0 ? { lessons, absences } : null;
}
const lastReadOfV2 = (read: PortalFrequencyYearReadV2) =>
  read.lastReadAt === null ? null : iso(read.lastReadAt);
/**
 * Only the school days of the calendar marked in the ADM count: a day the diary has lessons on but
 * the official calendar does not (the six compensation Saturdays of 2026 the Secretaria did not
 * list) neither adds lessons nor shows. Without a calendar, the diary.
 */
function onSchoolDaysV2(
  read: PortalFrequencyYearReadV2,
  schoolDays?: ReadonlySet<string>,
): PortalFrequencyYearReadV2 {
  if (!schoolDays) return read;
  const kept = (row: Row) => schoolDays.has(text(row.date));
  return { ...read, origins: read.origins.filter(kept), days: read.days.filter(kept) };
}
/**
 * The whole year so far in one answer (GET ?year=2026): the Portal reads it with the
 * sign-in, so changing months is instant and never asks the server again.
 */
export function portalFrequencyYearV2(
  academicYear: number,
  whole: PortalFrequencyYearReadV2,
  schoolDays?: ReadonlySet<string>,
  remainingSchoolDays = 0,
): FrequencyYearSummaryV2 {
  const read = onSchoolDaysV2(whole, schoolDays);
  const months = monthsSoFarV2(academicYear, read.today).map((key) => monthOfReadV2(read, key));
  return {
    // The absence limit from the calendar's school days; the rule's 200 without a calendar.
    comment: frequencyCommentV2({
      months,
      today: read.today,
      schoolDays: schoolDays?.size || SCHOOL_DAYS_REQUIRED_V1,
      remainingSchoolDays,
    }),
    contractVersion: 2,
    state: 'ready',
    academicYear,
    today: read.today,
    year: yearOfMonthsV2(months, read.today),
    lastReadAt: lastReadOfV2(read),
    months,
    ...(read.now ? { serverNow: iso(read.now) } : {}),
  };
}
export function summarizeFrequencyPublicOriginsV2(
  origins: readonly Row[],
  month: string,
): FrequencySummaryV2 {
  const events = new Map<string, { row: Row; labels: Set<string>; valid: boolean }>();
  let observedAt: string | null = null;
  let receivedAt: string | null = null;
  const conflicts = new Set<string>();
  for (const origin of origins) {
    const id = text(origin.occurrence_id);
    const current = events.get(id) ?? { row: origin, labels: new Set<string>(), valid: true };
    current.valid &&= truth(origin.mapping_valid);
    current.labels.add(text(origin.source_class_label));
    events.set(id, current);
    if (origin.conflict_id) conflicts.add(text(origin.conflict_id));
    const observed = iso(origin.observed_at),
      received = iso(origin.received_at);
    if (observedAt === null || observed > observedAt) observedAt = observed;
    if (receivedAt === null || received > receivedAt) receivedAt = received;
  }
  const marks = [...events.values()]
    .filter((v) => v.valid && !v.row.conflict_id && v.row.mark !== null)
    .map((v) => ({
      date: text(v.row.date),
      slot: Number(v.row.slot),
      shift: text(v.row.shift),
      mark: text(v.row.mark) as 'X' | 'J',
      classLabels: [...v.labels].sort((left, right) => PT_BR_COLLATOR_V1.compare(left, right)),
    }));
  // Calendar/slot counts are not approved productive sources. Known sparse marks never imply attendance.
  return {
    contractVersion: 2,
    state: 'ready',
    month,
    absences: null,
    justified: null,
    denominator: null,
    percentage: null,
    coverage: origins.length ? 'incomplete' : 'unavailable',
    observedAt,
    receivedAt,
    marks,
    conflicts: conflicts.size,
  };
}

function shiftName(turno: string): string {
  if (turno === 'M' || turno === 'MATUTINO') return 'matutino';
  if (turno === 'V' || turno === 'VESPERTINO') return 'vespertino';
  return 'unknown';
}
function deviceState(d: Row, paused: boolean, leaseDevice: unknown, live: boolean) {
  if (d.revoked_at !== null) return 'revoked';
  if (d.grant_state !== 'active') return 'login-required';
  if (!truth(d.online)) return 'offline';
  if (paused) return 'paused';
  if (d.state === 'login-required' || d.state === 'error') return d.state;
  if (leaseDevice === d.device_id && live) return text(d.state) as 'ready' | 'collecting';
  return 'reserve';
}
const isoOrNull = (v: unknown) => (v === null ? null : iso(v));
const numberOrNull = (v: unknown) => (v === null ? null : Number(v));
const textOrNull = (v: unknown) => (v === null ? null : text(v));
function deviceView(d: Row, state: string): FrequencyDeviceV2 {
  return {
    deviceId: text(d.device_id),
    label: d.label ? text(d.label) : 'Computador',
    state: state as FrequencyDeviceV2['state'],
    lastSeenAt: isoOrNull(d.last_seen_at),
    classId: numberOrNull(d.class_id),
    code: textOrNull(d.code),
    lastCollectionAt: isoOrNull(d.last_collection_at),
  };
}
function failureView(f: Row): FrequencyFailureEntryV2 {
  return {
    firstAt: iso(f.first_at),
    lastAt: iso(f.last_at),
    occurrences: Number(f.occurrences),
    origin: text(f.origin) as FrequencyFailureEntryV2['origin'],
    operation: text(f.operation),
    code: text(f.code),
    detail: text(f.detail),
    deviceId: textOrNull(f.device_id),
    classId: numberOrNull(f.class_id),
  };
}
function unresolvedView(u: Row): FrequencyUnresolvedV2 {
  const entry = json<{ name: string; classLabel: string; reason: string; marks: number }>(
    u.entry_json,
  );
  return {
    classId: Number(u.class_id),
    classLabel: entry.classLabel,
    name: entry.name,
    reason: entry.reason === 'ambiguous' ? 'ambiguous' : 'not_found',
    marks: Number(entry.marks),
    observedAt: iso(u.observed_at),
  };
}
/** When a computer last spoke, whatever the year: it works in one and reads the list of two. */
const lastSeenSqlV2 = (device: string) =>
  `(SELECT max(seen.last_seen_at) FROM attendance.device_status_v2 seen WHERE seen.device_id=${device})`;
async function adminDiagnostics(tx: Tx, year: number) {
  const conflicts = await tx.query<Row>(
    `SELECT c.id::text,c.revision,c.marks_json,o.student_uid::text,COALESCE(sp.name,a.nome,'Aluno') AS student_name,
    o.date::text,o.slot,o.shift,MIN(b.source_class_label) AS class_label
    FROM attendance.conflict_v2 c JOIN attendance.occurrence_v2 o ON o.id=c.occurrence_id
    JOIN attendance.origin_v2 p ON p.occurrence_id=o.id JOIN attendance.batch_v2 b ON b.id=p.batch_id
    LEFT JOIN gradebook.aluno a ON a.student_uid=o.student_uid AND a.ano=o.academic_year
    LEFT JOIN gradebook.student_presentation_v1 sp ON sp.student_id=a.id AND sp.academic_year=a.ano
    WHERE o.academic_year=$1 AND c.state='open' GROUP BY c.id,o.id,a.nome,sp.name ORDER BY o.date,o.slot,c.id`,
    [year],
  );
  const unresolved = await tx.query<Row>(
    `SELECT s.class_id,s.last_observed_at::text AS observed_at,e.value AS entry_json
    FROM attendance.class_state_v2 s CROSS JOIN LATERAL jsonb_array_elements(s.unresolved_json) e
    WHERE s.academic_year=$1 ORDER BY s.class_id`,
    [year],
  );
  // A row marked "Somente no Smecel" leaves the list at once, not only at the class's next new diary.
  const smecelOnly = await tx.query<Row>(
    `SELECT DISTINCT c.gradebook_class_id AS class_id,o.name_key FROM gradebook.student_source_record_v1 r
    JOIN gradebook.student_source_observation_v1 o ON o.source_id=r.id AND o.academic_year=r.academic_year
    JOIN gradebook.student_report_class_v1 c ON c.id=o.report_class_id
    WHERE r.academic_year=$1 AND r.smecel_only AND c.gradebook_class_id IS NOT NULL`,
    [year],
  );
  const expected = new Set(smecelOnly.map((r) => `${Number(r.class_id)}:${text(r.name_key)}`));
  const failures = await tx.query<Row>(
    `SELECT first_at::text,last_at::text,occurrences,origin,operation,code,detail,device_id::text,class_id
    FROM attendance.failure_v2 WHERE last_at>clock_timestamp()-make_interval(days=>$1)
    ORDER BY last_at DESC LIMIT 100`,
    [FREQUENCY_FAILURE_RETENTION_DAYS_V2],
  );
  return {
    conflicts: conflicts.map((c) => ({
      id: text(c.id),
      revision: Number(c.revision),
      studentUid: text(c.student_uid),
      studentName: text(c.student_name),
      classLabel: text(c.class_label),
      date: text(c.date),
      slot: Number(c.slot),
      shift: text(c.shift),
      marks: json<Mark[]>(c.marks_json),
    })),
    unresolved: unresolved
      .map(unresolvedView)
      .filter((u) => !expected.has(`${u.classId}:${normalizeStudentNameV1(u.name)}`)),
    failures: failures.map(failureView),
  };
}
/** The days marked in a year's calendar, by the hash of their content (contentCopyV2). */
async function calendarDays(tx: Tx, year: number, hash: unknown) {
  const days = await contentCopyV2(textOrNull(hash ?? null), () =>
    tx.query<Row>(
      'SELECT days_json AS content_json,md5(days_json::text) AS hash FROM student_portal.school_calendar_v1 WHERE academic_year=$1',
      [year],
    ),
  );
  return schoolCalendarDaysV1.parse(json(days ?? []));
}
async function status(
  tx: Tx,
  row: Row,
  actor: FrequencyActorV2,
  { includeLate }: StatusRequest,
): Promise<FrequencyStatusV2> {
  const year = Number(row.academic_year);
  const classes = await tx.query<Row>(
    `SELECT DISTINCT t.id AS class_id,c.label AS source_class_label,t.turno,COALESCE(s.revision,0) AS revision
    FROM gradebook.student_report_class_v1 c JOIN gradebook.turma t ON t.id=c.gradebook_class_id AND t.ano=c.academic_year
    LEFT JOIN attendance.class_state_v2 s ON s.academic_year=t.ano AND s.class_id=t.id WHERE c.academic_year=$1 AND NOT c.review_required ORDER BY t.id,c.label`,
    [year],
  );
  const { schedule, reportSchedule } = await agendasOf(tx, row);
  // The calendar marked in the ADM says until when the Coletor starts the frequency by its agenda
  // (frequencyReadingV1): past that, and before the classes begin, none of its times is near; the
  // student report keeps its own. The Coletor is told the same of the years it may still work in: the
  // one before today's, until the next begins, and every later one.
  const calendars = await tx.query<Row>(
    `SELECT now.today::text AS today,y.academic_year,y.started,md5(c.days_json::text) AS days_hash,COALESCE(s.paused,false) AS paused,
      a.lista_alunos_ate::text AS list_until
    FROM (SELECT (clock_timestamp() AT TIME ZONE '${SCHOOL_TIME_ZONE_V1}')::date AS today) now
    LEFT JOIN student_portal.school_year_v1 y ON y.academic_year=$1
      OR ($2::integer=1 AND y.academic_year>=greatest($3,extract(year FROM now.today)::integer-1))
    LEFT JOIN student_portal.school_calendar_v1 c ON c.academic_year=y.academic_year
    LEFT JOIN attendance.school_state_v2 s ON s.academic_year=y.academic_year
    LEFT JOIN gradebook.ano_letivo a ON a.ano=y.academic_year
    ORDER BY y.academic_year`,
    [year, actor.mode === 'device' ? 1 : 0, FIRST_RECONCILIATION_YEAR_V1],
  );
  const readings = [];
  for (const calendar of calendars) {
    const academicYear = Number(calendar.academic_year);
    const today = text(calendar.today);
    const days = await calendarDays(tx, academicYear, calendar.days_hash);
    const reading = frequencyReadingV1(truth(calendar.started), days, today);
    // The pause is of its own year: the list of another one goes on.
    const report =
      !truth(calendar.paused) &&
      studentListReadV1(academicYear, reading, today, textOrNull(calendar.list_until));
    readings.push({ academicYear, report, reading, days });
  }
  const { reading, days } = readings.find((item) => item.academicYear === year)!;
  // Away from the agenda the Coletor asks less often (agenda-quiet-v2): it is still online. A
  // revoked computer stays listed only while its failures are kept (they show its name), then
  // leaves the list.
  const devices = await tx.query<Row>(
    `SELECT p.device_id::text,p.revoked_at::text,p.grant_state,d.label,d.state,seen.at::text AS last_seen_at,d.class_id,d.code,d.last_collection_at::text,
    seen.at>clock_timestamp()-$3::integer*interval '1 second' AS online
    FROM collector_auth.device_public_v2 p LEFT JOIN attendance.device_status_v2 d ON d.device_id=p.device_id AND d.academic_year=$1
    CROSS JOIN LATERAL ${lastSeenSqlV2('p.device_id')} seen(at)
    WHERE p.tenant_id=$2::uuid AND (p.revoked_at IS NULL OR p.revoked_at>clock_timestamp()-make_interval(days=>$4))
    ORDER BY d.label,p.device_id`,
    [
      year,
      actor.tenantId,
      onlineSecondsV2(reading === 'agenda' ? schedule : null, reportSchedule, Date.now()),
      FREQUENCY_FAILURE_RETENTION_DAYS_V2,
    ],
  );
  const collected = await tx.query<Row>(
    // The class's current state already points at its newest batch (the only batch insert sets
    // last_batch_id in the same transaction): ~15 rows by key instead of sorting every batch of the
    // year on each 30 s status. Same rows as the DISTINCT ON over batch_v2.
    `SELECT s.class_id,COALESCE(s.last_observed_at,b.observed_at)::text AS observed_at,COALESCE(s.last_received_at,b.received_at)::text AS received_at,b.resolved_records,b.unresolved_records,b.conflicts
    FROM attendance.class_state_v2 s JOIN attendance.batch_v2 b ON b.id=s.last_batch_id AND b.academic_year=s.academic_year WHERE s.academic_year=$1 ORDER BY s.class_id`,
    [year],
  );
  const diagnostics =
    actor.mode === 'admin'
      ? await adminDiagnostics(tx, year)
      : { conflicts: [], unresolved: [], failures: [] };
  const live = truth(row.live);
  const paused = truth(row.paused);
  const late = () =>
    !paused &&
    reading === 'agenda' &&
    schoolDaysOfV1(days).includes(text(calendars[0]!.today)) &&
    collectionLateV2(
      schedule,
      Math.max(0, ...collected.map((c) => Date.parse(iso(c.observed_at)))),
      Date.parse(iso(row.server_time)),
    );
  // Only the Coletor reads the report's state here; the ADM sees the left-out rows in the Conciliação.
  const [report] =
    actor.mode === 'device'
      ? await tx.query<Row>(
          `SELECT last_observed_at::text,last_received_at::text,last_changed_at::text,outcome,rows,notes_json FROM attendance.student_report_state_v2 WHERE academic_year=$1`,
          [year],
        )
      : [];
  return {
    contractVersion: 2,
    state: 'ready',
    academicYear: year,
    serverTime: iso(row.server_time),
    reading,
    settings: {
      revision: Number(row.revision),
      paused,
      schedule,
      reportSchedule,
      preferredDeviceId: textOrNull(row.preferred_device ?? null),
    },
    ...(actor.mode === 'device'
      ? {
          studentReport: report ? studentReportView(report) : null,
          lastSchoolDay: schoolYearSpanOfV1(days)?.lastDay ?? null,
          years: readings.map(({ days: _days, ...item }) => item),
          requests: json<FrequencyStatusV2['requests']>(row.requests_json),
        }
      : {}),
    ...(includeLate ? { late: late() } : {}),
    lease: live
      ? {
          deviceId: text(row.lease_device),
          expiresAt: iso(row.lease_until),
          fencingToken: Number(row.fencing_token),
        }
      : null,
    classes: classes.map((c) => ({
      classId: Number(c.class_id),
      sourceClassLabel: text(c.source_class_label),
      shift: shiftName(text(c.turno)),
      revision: Number(c.revision),
    })),
    devices: devices.map((d) => deviceView(d, deviceState(d, paused, row.lease_device, live))),
    collections: collected.map((c) => ({
      classId: Number(c.class_id),
      observedAt: iso(c.observed_at),
      receivedAt: iso(c.received_at),
      resolvedRecords: Number(c.resolved_records),
      unresolvedRecords: Number(c.unresolved_records),
      conflicts: Number(c.conflicts),
    })),
    ...diagnostics,
  };
}

function validateCoverage(input: FrequencyCollectionV2, keys: Set<string>, cutoff: string) {
  const coverage = new Map<string, FrequencyCollectionV2['coverage'][number]>();
  for (const c of input.coverage) {
    const key = `${c.recordKey}:${c.date}`;
    rejectSource(!keys.has(c.recordKey), 'coverage-unknown-record');
    rejectSource(!c.date.startsWith(`${input.academicYear}-`), 'coverage-other-year');
    rejectSource(c.date > cutoff, 'coverage-after-capture');
    rejectSource(coverage.has(key), 'coverage-duplicate');
    rejectSource(
      (c.pending ?? []).some((slot) => !c.slots.includes(slot)),
      'coverage-pending-outside-slots',
    );
    coverage.set(key, c);
  }
  return coverage;
}
function validateMarks(
  input: FrequencyCollectionV2,
  keys: Set<string>,
  coverage: Map<string, FrequencyCollectionV2['coverage'][number]>,
  cutoff: string,
) {
  const marks = new Set<string>();
  for (const m of input.marks) {
    const key = `${m.recordKey}:${m.date}:${m.slot}`;
    rejectSource(!keys.has(m.recordKey), 'mark-unknown-record');
    rejectSource(marks.has(key), 'mark-duplicate');
    const day = coverage.get(`${m.recordKey}:${m.date}`);
    rejectSource(!day?.slots.includes(m.slot), 'mark-without-coverage');
    // An FP position has no mark yet: an X or a J there is a bad reading.
    rejectSource(!!day?.pending?.includes(m.slot), 'mark-on-pending');
    rejectSource(!m.date.startsWith(`${input.academicYear}-`), 'mark-other-year');
    rejectSource(m.date > cutoff, 'mark-after-capture');
    marks.add(key);
  }
}
function validateCollection(input: FrequencyCollectionV2, cutoff: string) {
  const keys = new Set(input.records.map((r) => r.recordKey));
  rejectSource(keys.size !== input.records.length, 'duplicate-record');
  validateMarks(input, keys, validateCoverage(input, keys, cutoff), cutoff);
}
async function addOccurrences(
  tx: Tx,
  year: number,
  shift: string,
  batch: string,
  events: IncomingOccurrence[],
) {
  if (!events.length) return;
  const data = JSON.stringify(events);
  const incoming = `jsonb_to_recordset(CASE WHEN $3::uuid IS NOT NULL THEN $4::text::jsonb ELSE '[]'::jsonb END) AS x(uid uuid,date date,slot smallint,mark text,"recordKey" text,changed boolean)`;
  await tx.executeNative(
    `INSERT INTO attendance.occurrence_v2(id,academic_year,student_uid,date,shift,slot,mark)
    SELECT gen_random_uuid(),$1,x.uid,x.date,$2,x.slot,x.mark FROM
    (SELECT DISTINCT ON(uid,date,slot) * FROM ${incoming} ORDER BY uid,date,slot,"recordKey") x
    ON CONFLICT(academic_year,student_uid,date,shift,slot) DO NOTHING`,
    [year, shift, batch, data],
  );
  await tx.executeNative(
    `INSERT INTO attendance.origin_v2(occurrence_id,batch_id,record_key,mark)
    SELECT o.id,$3::uuid,x."recordKey",x.mark FROM ${incoming}
    JOIN attendance.occurrence_v2 o ON o.academic_year=$1 AND o.student_uid=x.uid AND o.date=x.date AND o.shift=$2 AND o.slot=x.slot
    ON CONFLICT DO NOTHING`,
    [year, shift, batch, data],
  );
  await tx.executeNative(
    `WITH alternatives AS (
    SELECT o.id,o.mark FROM ${incoming} JOIN attendance.occurrence_v2 o
    ON o.academic_year=$1 AND o.student_uid=x.uid AND o.date=x.date AND o.shift=$2 AND o.slot=x.slot WHERE x.changed
    UNION SELECT o.id,x.mark FROM ${incoming} JOIN attendance.occurrence_v2 o
    ON o.academic_year=$1 AND o.student_uid=x.uid AND o.date=x.date AND o.shift=$2 AND o.slot=x.slot WHERE x.changed
    UNION SELECT c.occurrence_id,e.value#>>'{}' FROM attendance.conflict_v2 c
    JOIN attendance.occurrence_v2 o ON o.id=c.occurrence_id CROSS JOIN LATERAL jsonb_array_elements(c.marks_json) e
    WHERE c.state='open' AND o.academic_year=$1 AND EXISTS(SELECT 1 FROM ${incoming} WHERE x.uid=o.student_uid AND x.date=o.date AND x.slot=o.slot AND x.changed)
    ), proposals AS(SELECT id,jsonb_agg(mark ORDER BY mark NULLS LAST) AS marks FROM alternatives GROUP BY id HAVING count(*)>1)
    INSERT INTO attendance.conflict_v2(id,occurrence_id,marks_json) SELECT gen_random_uuid(),id,marks FROM proposals
    ON CONFLICT(occurrence_id) WHERE state='open' DO UPDATE SET marks_json=EXCLUDED.marks_json,revision=attendance.conflict_v2.revision+1
    WHERE attendance.conflict_v2.marks_json IS DISTINCT FROM EXCLUDED.marks_json`,
    [year, shift, batch, data],
  );
}

/**
 * The Smecel's latest reading always prevails. When the class's latest evidence of a lesson differs
 * from the stored mark (X → J, J → X, or the absence removed), the stored mark follows it without
 * review: the open conflict is closed with a correction row. The latest evidence is the class's
 * newest batch that has the lesson; only when two fichas of the student disagree in that same
 * batch does the conflict stay open for a person.
 * An open conflict whose stored mark already matches the latest evidence is simply closed.
 */
const FOLLOW_LATEST_READING_SQL = `WITH latest_batch AS (
    SELECT DISTINCT ON(p.occurrence_id) p.occurrence_id,p.batch_id FROM attendance.origin_v2 p
    JOIN attendance.batch_v2 b ON b.id=p.batch_id WHERE b.academic_year=$1 AND b.class_id=$2
    ORDER BY p.occurrence_id,b.received_at DESC,b.id DESC),
  latest AS (
    SELECT l.occurrence_id,min(p.mark) AS mark FROM latest_batch l
    JOIN attendance.origin_v2 p ON p.occurrence_id=l.occurrence_id AND p.batch_id=l.batch_id
    GROUP BY l.occurrence_id HAVING count(DISTINCT coalesce(p.mark,'-'))=1),
  targets AS (
    SELECT o.id,c.id AS conflict_id,o.mark AS before_mark,l.mark AS after_mark FROM latest l
    JOIN attendance.occurrence_v2 o ON o.id=l.occurrence_id
    JOIN attendance.conflict_v2 c ON c.occurrence_id=o.id AND c.state='open'),
  changed AS (
    UPDATE attendance.occurrence_v2 o SET mark=t.after_mark,revision=o.revision+1 FROM targets t
    WHERE o.id=t.id AND t.before_mark IS DISTINCT FROM t.after_mark RETURNING o.id),
  closed AS (
    UPDATE attendance.conflict_v2 c SET state='resolved',resolved_at=clock_timestamp(),revision=c.revision+1
    FROM targets t WHERE c.id=t.conflict_id RETURNING c.id)
  INSERT INTO attendance.correction_v2(id,conflict_id,actor_id,before_mark,after_mark,reason)
  SELECT gen_random_uuid(),t.conflict_id,$3::uuid,t.before_mark,t.after_mark,
    CASE WHEN t.after_mark='J' THEN 'Falta justificada no Smecel'
         WHEN t.after_mark IS NULL THEN 'Falta apagada no Smecel' ELSE 'Falta marcada no Smecel' END
  FROM targets t WHERE t.before_mark IS DISTINCT FROM t.after_mark AND t.id IN(SELECT id FROM changed)`;

async function followLatestReading(tx: Tx, year: number, classId: number, actorId: string) {
  await tx.executeNative(FOLLOW_LATEST_READING_SQL, [year, classId, actorId]);
}

/** A snapshot cannot certify evidence from a day after its own capture. Both days are the school's
 * (SCHOOL_TIME_ZONE_V1), as in the Portal and the Horário, whatever zone the Coletor's agenda keeps. */
async function checkCollectionClock(tx: Tx, input: FrequencyCollectionV2) {
  const [clock] = await tx.query<Row>(
    `SELECT clock_timestamp()::text AS now,
      (clock_timestamp() AT TIME ZONE '${SCHOOL_TIME_ZONE_V1}')::date::text AS today,
      ($1::timestamptz AT TIME ZONE '${SCHOOL_TIME_ZONE_V1}')::date::text AS observed_day`,
    [input.observedAt],
  );
  const today = text(clock!.today);
  const observedDay = text(clock!.observed_day);
  const cutoff = observedDay < today ? observedDay : today;
  validateCollection(input, cutoff);
  // Future civil dates are refused against the school day above; the instant only beyond the skew.
  await rejectFutureObservation(tx, input.observedAt, clock!.now);
  return cutoff;
}
/**
 * The Centro's Relatório/Relação link is the class authority. Spacing, accents
 * and punctuation never block a class; the matched report label feeds the
 * central resolver so the same rule applies to every student of the batch.
 */
async function matchSourceClass(
  tx: Tx,
  input: { academicYear: number; classId: number; sourceClassLabel: string },
) {
  const linked = await tx.query<Row>(
    `SELECT c.label,c.shift_key FROM gradebook.student_report_class_v1 c JOIN gradebook.turma t ON t.id=c.gradebook_class_id AND t.ano=c.academic_year
    WHERE c.academic_year=$1 AND c.gradebook_class_id=$2 AND NOT c.review_required ORDER BY c.label`,
    [input.academicYear, input.classId],
  );
  const key = frequencyClassKeyV2(input.sourceClassLabel);
  const matched = linked.filter((r) => frequencyClassKeyV2(text(r.label)) === key);
  if (!matched.length) fail('identity-review', 409, 'class-not-linked');
  if (new Set(matched.map((r) => text(r.shift_key))).size !== 1)
    fail('identity-review', 409, 'class-shift-ambiguous');
  const exact = normalizeStudentNameV1(input.sourceClassLabel);
  const label = matched.find((r) => normalizeStudentNameV1(text(r.label)) === exact) ?? matched[0]!;
  return { shift: text(label.shift_key), reportLabel: text(label.label) };
}
async function matchCollectionClass(tx: Tx, input: FrequencyCollectionV2) {
  const matched = await matchSourceClass(tx, input);
  const key = frequencyClassKeyV2(input.sourceClassLabel);
  rejectSource(
    input.records.some((r) => frequencyClassKeyV2(r.originalClass) !== key),
    'record-class-mismatch',
  );
  return matched;
}
async function lockClassState(tx: Tx, input: FrequencyCollectionV2) {
  await tx.executeNative(
    `INSERT INTO attendance.class_state_v2(academic_year,class_id) VALUES($1,$2) ON CONFLICT DO NOTHING`,
    [input.academicYear, input.classId],
  );
  const [classState] = await tx.query<Row>(
    `SELECT * FROM attendance.class_state_v2 WHERE academic_year=$1 AND class_id=$2 FOR UPDATE`,
    [input.academicYear, input.classId],
  );
  if (Number(classState!.revision) !== input.expectedRevision) fail('revision-conflict');
  rejectOlderObservation(classState!.last_observed_at, input.observedAt);
  return classState!;
}
async function touchCollectingDevice(
  tx: Tx,
  input: FrequencyCollectionV2,
  actor: FrequencyActorV2,
) {
  await tx.executeNative(
    `UPDATE attendance.device_status_v2 SET last_collection_at=clock_timestamp(),last_seen_at=clock_timestamp(),class_id=$3,state='ready',code=NULL WHERE academic_year=$1 AND device_id=$2::uuid`,
    [input.academicYear, device(actor), input.classId],
  );
}
/** Same evidence as the class's latest batch: only freshness and the receipt change. */
async function repeatCollection(
  tx: Tx,
  input: FrequencyCollectionV2,
  actor: FrequencyActorV2,
  classState: Row,
  evidenceHash: string,
): Promise<Row> {
  const [existing] = await tx.query<Row>(
    `SELECT * FROM attendance.batch_v2 WHERE academic_year=$1 AND class_id=$2 AND evidence_hash=$3 ORDER BY received_at DESC LIMIT 1`,
    [input.academicYear, input.classId, evidenceHash],
  );
  if (!existing) fail('unavailable', 503, 'repeated-batch-missing');
  const newer = new Date(input.observedAt) > new Date(text(classState.last_observed_at));
  const [fresh] = (
    await tx.executeNative<Row>(
      `UPDATE attendance.class_state_v2 SET revision=revision+$4,last_observed_at=$3::timestamptz,last_received_at=clock_timestamp() WHERE academic_year=$1 AND class_id=$2 RETURNING last_received_at::text`,
      [input.academicYear, input.classId, input.observedAt, newer ? 1 : 0],
    )
  ).rows;
  await touchCollectingDevice(tx, input, actor);
  await liveLease(tx, input, actor);
  return {
    classId: input.classId,
    revision: Number(classState.revision) + (newer ? 1 : 0),
    receivedAt: iso(fresh!.last_received_at),
    resolvedRecords: Number(existing.resolved_records),
    unresolvedRecords: Number(existing.unresolved_records),
    conflicts: Number(existing.conflicts),
  };
}
function storedSourcesOf(input: FrequencyCollectionV2, resolutions: Resolution[]): StoredSource[] {
  return input.records.map((source, index) => {
    const resolved = resolutions[index]!;
    const ok = resolved.state === 'resolved';
    return {
      record_key: source.recordKey,
      original_name: source.originalName,
      original_class: source.originalClass,
      resolution: resolved.state,
      smecel_only: !ok && resolved.smecelOnly === true,
      student_uid: ok ? resolved.studentUid : null,
      decision_version: resolved.decisionVersion,
      source_ids_json: ok ? resolved.sourceIds : [],
      observation_ids_json: ok ? resolved.observationIds : [],
      eligibility_json: resolved.eligibility,
    };
  });
}
const sourceShape = (s: Row | StoredSource) => ({
  record_key: s.record_key,
  original_name: s.original_name,
  original_class: s.original_class,
  resolution: s.resolution,
  student_uid: s.student_uid,
  source_ids: json<string[]>(s.source_ids_json),
  observation_ids: json<string[]>(s.observation_ids_json),
  eligibility: json<Eligibility[]>(s.eligibility_json),
});
async function changedSourceKeys(tx: Tx, input: FrequencyCollectionV2, stored: StoredSource[]) {
  const prior = await tx.query<Row>(
    `SELECT DISTINCT ON(s.record_key) s.* FROM attendance.source_row_v2 s JOIN attendance.batch_v2 b ON b.id=s.batch_id WHERE b.academic_year=$1 AND b.class_id=$2 ORDER BY s.record_key,b.received_at DESC,b.id`,
    [input.academicYear, input.classId],
  );
  const previous = new Map(prior.map((s) => [text(s.record_key), s]));
  return new Set(
    stored
      .filter((s) => {
        const before = previous.get(s.record_key);
        return (
          !before ||
          canonicalFrequencyJsonV2(sourceShape(s)) !== canonicalFrequencyJsonV2(sourceShape(before))
        );
      })
      .map((s) => s.record_key),
  );
}
/**
 * The coverage rows to store: the days that changed, plus a tombstone (no slots, complete) for each
 * day up to the capture that a record of this collection had before and no longer has. The diary is
 * annual, so a missing day has no lesson for that record now (the Smecel lists a student twice and
 * swaps the rows' order, or the days became "fora do período de matrícula"). Without it the old row
 * stays the latest and the readers keep an incomplete day. The marks the record had on such a day
 * are a separate question, answered by vanishedEvents.
 */
async function coverageDelta(
  tx: Tx,
  input: FrequencyCollectionV2,
  changed: Set<string>,
  cutoff: string,
) {
  // The database compares and answers only what differs: a class has some 5,000 days by November,
  // and bringing them all here at every new diary was a third of what the school read of it.
  const differences = await tx.query<Row>(
    // From the class's batches to each one's coverage by its key: the plain join read the whole
    // coverage table (1.6 s on the largest class, inside the school's lock);
    // OFFSET 0 keeps the planner from folding it back into that join. Same rows.
    `WITH prior AS MATERIALIZED (
      SELECT DISTINCT ON(c.record_key,c.date) c.record_key,c.date,c.slots_json,c.complete,c.pending_json FROM attendance.batch_v2 b CROSS JOIN LATERAL (SELECT c.record_key,c.date,c.slots_json,c.complete,c.pending_json FROM attendance.coverage_v2 c WHERE c.batch_id=b.id OFFSET 0) c WHERE b.academic_year=$1 AND b.class_id=$2 ORDER BY c.record_key,c.date,b.received_at DESC,b.id DESC),
    kept AS (SELECT * FROM prior WHERE record_key IN(SELECT value FROM jsonb_array_elements_text($3::text::jsonb))),
    incoming AS (SELECT * FROM jsonb_to_recordset($4::text::jsonb) AS x(ordinal integer,"recordKey" text,date date,slots jsonb,complete boolean,pending jsonb))
    SELECT i.ordinal,CASE WHEN i.ordinal IS NULL THEN p.record_key END AS record_key,CASE WHEN i.ordinal IS NULL THEN p.date::text END AS date
    FROM kept p FULL JOIN incoming i ON i."recordKey"=p.record_key AND i.date=p.date
    WHERE CASE WHEN i.ordinal IS NULL THEN p.date<=$5::date AND NOT(p.complete AND p.slots_json='[]'::jsonb)
      -- An FP the teacher marked (or a new FP) changes the day even with the same positions.
      ELSE (p.slots_json,p.complete,COALESCE(p.pending_json,'[]'::jsonb)) IS DISTINCT FROM (i.slots,i.complete,i.pending) END
    ORDER BY p.record_key,p.date`,
    [
      input.academicYear,
      input.classId,
      JSON.stringify(input.records.map((r) => r.recordKey)),
      JSON.stringify(
        input.coverage.map((c, ordinal) => ({ ordinal, ...c, pending: c.pending ?? [] })),
      ),
      cutoff,
    ],
  );
  const different = new Set(
    differences.flatMap((d) => (d.ordinal === null ? [] : [Number(d.ordinal)])),
  );
  const delta: {
    recordKey: string;
    date: string;
    slots: number[];
    complete: boolean;
    pending?: number[];
  }[] = input.coverage.filter((c, ordinal) => changed.has(c.recordKey) || different.has(ordinal));
  for (const gone of differences)
    if (gone.ordinal === null)
      delta.push({
        recordKey: text(gone.record_key),
        date: text(gone.date),
        slots: [],
        complete: true,
      });
  return delta;
}
function outsideEnrollment(eligibility: Eligibility[], date: string): boolean {
  return (
    eligibility.length > 0 &&
    eligibility.every(
      (e) => (e.startsOn !== null && date < e.startsOn) || (e.endsOn !== null && date > e.endsOn),
    )
  );
}
function sourceEvents(
  input: FrequencyCollectionV2,
  source: StoredSource,
  previous: Map<string, Mark>,
): IncomingOccurrence[] {
  const uid = text(source.student_uid);
  const recordKey = source.record_key;
  const current = input.marks.filter((m) => m.recordKey === recordKey);
  const events: IncomingOccurrence[] = current.map((mark) => {
    rejectSource(outsideEnrollment(source.eligibility_json, mark.date), 'mark-outside-enrollment');
    const key = `${mark.date}:${mark.slot}`;
    return {
      uid,
      date: mark.date,
      slot: mark.slot,
      mark: mark.mark,
      recordKey,
      changed: !previous.has(key) || previous.get(key) !== mark.mark,
    };
  });
  // Only explicit complete slot evidence can propose removal (then applied by followLatestReading).
  for (const coverage of input.coverage.filter((c) => c.recordKey === recordKey && c.complete))
    for (const slot of coverage.slots) {
      const key = `${coverage.date}:${slot}`;
      const stillMarked = current.some((m) => m.date === coverage.date && m.slot === slot);
      if (previous.has(key) && previous.get(key) !== null && !stillMarked)
        events.push({ uid, date: coverage.date, slot, mark: null, recordKey, changed: true });
    }
  return events;
}
/**
 * The marks a record held on a day the diary no longer gives it: the student left and the Smecel
 * blanked the days after the exit, or the day became "fora do período de matrícula" or a non-school
 * day (17/11/2026: four absences of a student who had left stayed stored, with nothing in the
 * Smecel). The diary is annual and the collection carries the record's whole reading, so such a
 * mark is gone from this ficha. It is proposed for removal unless another ficha of the same student
 * in this collection shows it (the Smecel lists a student twice and swaps the rows' order).
 * A ficha with no day at all in the collection proposes nothing: a whole diary gone blank is far
 * more likely a bad reading than a student who never had a lesson. The collector sends a day
 * whose positions it cannot read as present and incomplete, never as absent (coletor, 17/11/2026).
 */
function vanishedEvents(
  input: FrequencyCollectionV2,
  source: StoredSource,
  previous: Map<string, Mark>,
  sources: StoredSource[],
): IncomingOccurrence[] {
  const recordKey = source.record_key;
  const present = new Set(
    [...input.coverage, ...input.marks].filter((c) => c.recordKey === recordKey).map((c) => c.date),
  );
  const siblings = new Set(
    sources
      .filter((s) => s.student_uid === source.student_uid && s.record_key !== recordKey)
      .map((s) => s.record_key),
  );
  const events: IncomingOccurrence[] = [];
  if (!present.size) return events;
  for (const [key, mark] of previous) {
    const [date, slotText] = key.split(':') as [string, string];
    if (mark === null || present.has(date)) continue;
    const slot = Number(slotText);
    // Looked at only for the rare vanished mark, never for every mark of the class. Another ficha
    // of the student keeps the mark when it shows it, or when its own reading of that day is
    // incomplete (a position the collector could not read may be this very mark).
    const elsewhere =
      input.marks.some((m) => siblings.has(m.recordKey) && m.date === date && m.slot === slot) ||
      input.coverage.some((c) => siblings.has(c.recordKey) && c.date === date && !c.complete);
    if (!elsewhere)
      events.push({
        uid: text(source.student_uid),
        date,
        slot,
        mark: null,
        recordKey,
        changed: true,
      });
  }
  return events;
}
export async function collectionEvents(
  tx: Tx,
  input: FrequencyCollectionV2,
  sources: StoredSource[],
) {
  // As in coverageDelta, the database answers only the marks that are not the same as before: one it
  // held (`mark`, null once removed) or, `fresh`, one the record never had.
  const differences = await tx.query<Row>(
    `WITH source AS (SELECT * FROM jsonb_to_recordset($4::text::jsonb) AS x("recordKey" text,uid uuid)),
    prior AS (
      SELECT DISTINCT ON(p.record_key,o.student_uid,o.date,o.slot) p.record_key,o.student_uid,o.date,o.slot,p.mark FROM attendance.origin_v2 p JOIN attendance.occurrence_v2 o ON o.id=p.occurrence_id JOIN attendance.batch_v2 b ON b.id=p.batch_id JOIN source s ON s."recordKey"=p.record_key AND s.uid=o.student_uid WHERE b.academic_year=$1 AND b.class_id=$2 AND b.id<>$3::uuid ORDER BY p.record_key,o.student_uid,o.date,o.slot,b.received_at DESC,b.id DESC),
    incoming AS (SELECT s."recordKey",s.uid,x.date,x.slot,x.mark FROM jsonb_to_recordset($5::text::jsonb) AS x("recordKey" text,date date,slot smallint,mark text) JOIN source s ON s."recordKey"=x."recordKey")
    SELECT COALESCE(p.record_key,i."recordKey") AS record_key,COALESCE(p.student_uid,i.uid)::text AS student_uid,
      COALESCE(p.date,i.date)::text AS date,COALESCE(p.slot,i.slot) AS slot,p.mark,p.record_key IS NULL AS fresh
    FROM prior p FULL JOIN incoming i ON i."recordKey"=p.record_key AND i.uid=p.student_uid AND i.date=p.date AND i.slot=p.slot
    WHERE p.mark IS DISTINCT FROM i.mark ORDER BY 1,2,3,4`,
    [
      input.academicYear,
      input.classId,
      input.requestId,
      JSON.stringify(sources.map((s) => ({ recordKey: s.record_key, uid: s.student_uid }))),
      JSON.stringify(input.marks),
    ],
  );
  const events: IncomingOccurrence[] = [];
  const vanished: IncomingOccurrence[] = [];
  for (const source of sources) {
    const previous = new Map<string, Mark>(
      input.marks
        .filter((m) => m.recordKey === source.record_key)
        .map((m) => [`${m.date}:${m.slot}`, m.mark]),
    );
    for (const prior of differences) {
      if (prior.student_uid !== source.student_uid || prior.record_key !== source.record_key)
        continue;
      const key = `${text(prior.date)}:${Number(prior.slot)}`;
      if (truth(prior.fresh)) previous.delete(key);
      else previous.set(key, prior.mark === null ? null : (text(prior.mark) as Mark));
    }
    events.push(...sourceEvents(input, source, previous));
    vanished.push(...vanishedEvents(input, source, previous, sources));
  }
  if (!vanished.length) return events;
  // A student with a ficha in another class of the school keeps the mark: the occurrence is the
  // student's, this class's reading cannot say what the other diary shows, and a removal here
  // would not come back by itself. Rare (a change of class), and read only when a day vanished.
  const elsewhere = new Set(
    (
      await tx.query<Row>(
        `SELECT DISTINCT s.student_uid::text AS uid FROM attendance.source_row_v2 s JOIN attendance.batch_v2 b ON b.id=s.batch_id WHERE b.academic_year=$1 AND b.class_id<>$2 AND s.student_uid IN(SELECT value::uuid FROM jsonb_array_elements_text($3::text::jsonb))`,
        [
          input.academicYear,
          input.classId,
          JSON.stringify([...new Set(vanished.map((e) => e.uid))]),
        ],
      )
    ).map((row) => text(row.uid)),
  );
  return [...events, ...vanished.filter((e) => !elsewhere.has(e.uid))];
}
function unresolvedOf(input: FrequencyCollectionV2, stored: StoredSource[]) {
  return stored
    .filter((s) => s.resolution !== 'resolved' && !s.smecel_only)
    .map((s) => ({
      name: s.original_name,
      classLabel: input.sourceClassLabel,
      reason: s.resolution === 'ambiguous' ? 'ambiguous' : 'not_found',
      marks: input.marks.filter((m) => m.recordKey === s.record_key).length,
    }));
}
async function insertBatchRows(
  tx: Tx,
  input: FrequencyCollectionV2,
  rows: { sources: StoredSource[]; coverage: unknown[]; marks: unknown[] },
) {
  await tx.executeNative(
    `INSERT INTO attendance.source_row_v2 SELECT $1::uuid,x.* FROM jsonb_to_recordset($2::text::jsonb) AS x(record_key text,original_name text,original_class text,resolution text,student_uid uuid,decision_version bigint,source_ids_json jsonb,observation_ids_json jsonb,eligibility_json jsonb)`,
    [input.requestId, JSON.stringify(rows.sources)],
  );
  await tx.executeNative(
    `INSERT INTO attendance.coverage_v2(batch_id,record_key,date,slots_json,complete,pending_json) SELECT $1::uuid,x."recordKey",x.date,to_jsonb(x.slots),x.complete,to_jsonb(coalesce(x.pending,'{}'::smallint[])) FROM jsonb_to_recordset($2::text::jsonb) AS x("recordKey" text,date date,slots smallint[],complete boolean,pending smallint[])`,
    [input.requestId, JSON.stringify(rows.coverage)],
  );
  await tx.executeNative(
    `INSERT INTO attendance.source_mark_v2 SELECT $1::uuid,x."recordKey",x.date,x.slot,x.mark FROM jsonb_to_recordset($2::text::jsonb) AS x("recordKey" text,date date,slot smallint,mark text)`,
    [input.requestId, JSON.stringify(rows.marks)],
  );
}
async function collect(
  tx: Tx,
  input: FrequencyCollectionV2,
  actor: FrequencyActorV2,
): Promise<Row> {
  await liveLease(tx, input, actor);
  const cutoff = await checkCollectionClock(tx, input);
  const { shift, reportLabel } = await matchCollectionClass(tx, input);
  const classState = await lockClassState(tx, input);
  const contentHash = await frequencyContentHashV2(input);
  const resolutions = await centralMany(
    tx,
    input.academicYear,
    input.records,
    input.sourceVersion,
    input.classId,
    reportLabel,
  );
  const evidenceHash = await frequencyPayloadHashV2({ contentHash, resolutions });
  const existingRows = await tx.query<Row>(
    `SELECT content_hash FROM attendance.batch_v2 WHERE academic_year=$1 AND class_id=$2 AND source_version=$3`,
    [input.academicYear, input.classId, input.sourceVersion],
  );
  if (existingRows.some((existing) => existing.content_hash !== contentHash))
    fail('source-invalid', 409, 'source-version-reused');
  if (classState.last_payload_hash === evidenceHash)
    return repeatCollection(tx, input, actor, classState, evidenceHash);
  const [schoolRow] = await tx.query<Row>(
    `SELECT generation::text FROM attendance.school_state_v2 WHERE academic_year=$1`,
    [input.academicYear],
  );
  const [batch] = (
    await tx.executeNative<Row>(
      `INSERT INTO attendance.batch_v2(id,academic_year,generation,class_id,source_class_id,source_class_label,shift,source_version,content_hash,observed_at,roster_complete,actor_id,device_id,evidence_hash)
    VALUES($1::uuid,$2,$3::uuid,$4,$5,$6,$7,$8,$9,$10::timestamptz,$11::integer::boolean,$12::uuid,$13::uuid,$14) RETURNING received_at::text`,
      [
        input.requestId,
        input.academicYear,
        text(schoolRow!.generation),
        input.classId,
        input.sourceClassId,
        input.sourceClassLabel,
        shift,
        input.sourceVersion,
        contentHash,
        input.observedAt,
        input.rosterComplete ? 1 : 0,
        actor.actorId,
        device(actor),
        evidenceHash,
      ],
    )
  ).rows;
  const storedSources = storedSourcesOf(input, resolutions);
  const resolvedRecords = storedSources.filter((s) => s.resolution === 'resolved').length;
  const unresolvedRecords = storedSources.filter(
    (s) => s.resolution !== 'resolved' && !s.smecel_only,
  ).length;
  const changedSources = await changedSourceKeys(tx, input, storedSources);
  const deltaCoverage = await coverageDelta(tx, input, changedSources, cutoff);
  const events = await collectionEvents(
    tx,
    input,
    storedSources.filter((s) => s.resolution === 'resolved'),
  );
  const deltaEvents = events.filter((e) => e.changed || changedSources.has(e.recordKey));
  const changedMarks = new Set(
    deltaEvents.filter((e) => e.mark !== null).map((e) => `${e.recordKey}:${e.date}:${e.slot}`),
  );
  const deltaMarks = input.marks.filter(
    (m) =>
      changedSources.has(m.recordKey) || changedMarks.has(`${m.recordKey}:${m.date}:${m.slot}`),
  );
  const touched = new Set([
    ...changedSources,
    ...deltaCoverage.map((c) => c.recordKey),
    ...deltaMarks.map((m) => m.recordKey),
    ...deltaEvents.map((e) => e.recordKey),
  ]);
  await insertBatchRows(tx, input, {
    sources: storedSources.filter((s) => touched.has(s.record_key)),
    coverage: deltaCoverage,
    marks: deltaMarks,
  });
  await addOccurrences(tx, input.academicYear, shift, input.requestId, deltaEvents);
  await followLatestReading(tx, input.academicYear, input.classId, actor.actorId);
  const [count] = await tx.query<Row>(
    `SELECT count(DISTINCT c.id)::integer AS count FROM attendance.conflict_v2 c JOIN attendance.origin_v2 p ON p.occurrence_id=c.occurrence_id WHERE p.batch_id=$1::uuid AND c.state='open'`,
    [input.requestId],
  );
  const conflicts = Number(count!.count);
  await tx.executeNative(
    `UPDATE attendance.batch_v2 SET resolved_records=$2,unresolved_records=$3,conflicts=$4 WHERE id=$1::uuid`,
    [input.requestId, resolvedRecords, unresolvedRecords, conflicts],
  );
  await tx.executeNative(
    `UPDATE attendance.class_state_v2 SET revision=revision+1,last_observed_at=$3::timestamptz,last_received_at=clock_timestamp(),last_payload_hash=$4,last_batch_id=$5::uuid,unresolved_json=$6::text::jsonb WHERE academic_year=$1 AND class_id=$2`,
    [
      input.academicYear,
      input.classId,
      input.observedAt,
      evidenceHash,
      input.requestId,
      JSON.stringify(unresolvedOf(input, storedSources)),
    ],
  );
  await touchCollectingDevice(tx, input, actor);
  await liveLease(tx, input, actor); // Recheck after every database wait, before committing the batch.
  return {
    classId: input.classId,
    revision: Number(classState.revision) + 1,
    receivedAt: iso(batch!.received_at),
    resolvedRecords,
    unresolvedRecords,
    conflicts,
  };
}

async function saveSettings(
  { tx, row }: Context,
  input: Extract<Mutation, { operation: 'save-settings' | 'save-report-settings' | 'set-paused' }>,
): Promise<Row> {
  if (Number(row.revision) !== input.expectedRevision) fail('revision-conflict');
  if (input.operation === 'save-settings')
    await tx.executeNative(
      `UPDATE attendance.school_state_v2 SET schedule_json=$2::text::jsonb,revision=revision+1 WHERE academic_year>=$1`,
      [input.academicYear, JSON.stringify(input.schedule)],
    );
  else if (input.operation === 'save-report-settings')
    await tx.executeNative(
      `UPDATE attendance.school_state_v2 SET report_schedule_json=$2::text::jsonb,revision=revision+1 WHERE academic_year>=$1`,
      [
        input.academicYear,
        input.reportSchedule === null ? null : JSON.stringify(input.reportSchedule),
      ],
    );
  else
    await tx.executeNative(
      `UPDATE attendance.school_state_v2 SET paused=$2::integer::boolean,revision=revision+1 WHERE academic_year=$1`,
      [input.academicYear, input.paused ? 1 : 0],
    );
  return { settingsRevision: Number(row.revision) + 1 };
}
async function changeDevice(
  { tx, actor }: Context,
  input: Extract<Mutation, { operation: 'rename-device' | 'revoke-device' }>,
): Promise<Row> {
  const [target] = await tx.query<Row>(
    `SELECT device_id FROM collector_auth.device_public_v2 WHERE device_id=$1::uuid AND tenant_id=$2::uuid`,
    [input.deviceId, actor.tenantId],
  );
  if (!target) fail('not-authorized', 403);
  if (input.operation === 'rename-device') {
    await tx.executeNative(
      `INSERT INTO attendance.device_status_v2(academic_year,device_id,label)
      SELECT academic_year,$2::uuid,$3 FROM attendance.school_state_v2 WHERE academic_year>=$1
      ON CONFLICT(academic_year,device_id) DO UPDATE SET label=EXCLUDED.label`,
      [input.academicYear, input.deviceId, input.label],
    );
    return { deviceId: input.deviceId };
  }
  // Every year's row before the computer, as a lease takes them (lockUnleased).
  await tx.query('SELECT 1 FROM attendance.school_state_v2 ORDER BY academic_year FOR UPDATE', []);
  const [revoked] = await tx.query<Row>(
    `SELECT collector_auth.revoke_device_admin_v2($1::uuid,$2::uuid,$3::uuid) AS revoked`,
    [input.deviceId, actor.tenantId, actor.actorId],
  );
  if (!truth(revoked?.revoked)) fail('not-authorized', 403);
  await tx.executeNative(
    `UPDATE attendance.school_state_v2 SET lease_device=NULL,lease_actor=NULL,lease_until=NULL,fencing_token=fencing_token+1 WHERE lease_device=$1::uuid`,
    [input.deviceId],
  );
  // A revoked computer never holds the slot of the others.
  await tx.executeNative(
    `UPDATE attendance.school_state_v2 SET preferred_device=NULL,revision=revision+1 WHERE preferred_device=$1::uuid`,
    [input.deviceId],
  );
  return { deviceId: input.deviceId };
}
/**
 * A reserve waits while the preferred computer is online (seen within the same limit as the ADM, onlineSecondsV2, authorized, no
 * error of its own) unless it has been waiting for the grace period. Any lease granted clears every
 * wait, so a preferred computer that started the slot restarts it. The refusal is 'lease-busy', the
 * same routine wait of a busy school lease.
 */
async function waitsForPreferred(
  tx: Tx,
  row: Row,
  year: number,
  deviceId: string,
): Promise<boolean> {
  if (row.preferred_device === null || row.preferred_device === undefined) return false;
  if (text(row.preferred_device) === deviceId) return false;
  const { schedule, reportSchedule } = await agendasOf(tx, row);
  const [state] = await tx.query<Row>(
    `SELECT ${lastSeenSqlV2('p.device_id')}>clock_timestamp()-$6::integer*interval '1 second' AND p.state NOT IN('error','login-required')
      AND d.revoked_at IS NULL AND d.grant_state='active' AS online,
     w.lease_waiting_since IS NOT NULL AND w.lease_waiting_since>clock_timestamp()-$4::integer*interval '1 second' AS waiting,
     w.lease_waiting_since<=clock_timestamp()-$3::integer*interval '1 second' AS lapsed
    FROM attendance.device_status_v2 p
    JOIN collector_auth.device_public_v2 d ON d.device_id=p.device_id
    LEFT JOIN attendance.device_status_v2 w ON w.academic_year=p.academic_year AND w.device_id=$2::uuid
    WHERE p.academic_year=$1 AND p.device_id=$5::uuid`,
    // The same "online" as the ADM shows: 2 min near the agenda, a quiet refresh plus 2 min away from it.
    [
      year,
      deviceId,
      PREFERRED_GRACE_SECONDS_V2,
      PREFERRED_WAIT_RESET_SECONDS_V2,
      text(row.preferred_device),
      onlineSecondsV2(schedule, reportSchedule, Date.now()),
    ],
  );
  if (!state || !truth(state.online)) return false;
  return !(truth(state.waiting) && truth(state.lapsed));
}
/** Records when a reserve began waiting; its refusal rolled the operation's transaction back. The
 * reserve's row exists (its status and lease came first): this only updates it, under the reset lock
 * like every write of the year, and never recreates the row a reset just removed. */
async function markPreferredWait(tx: Tx, year: number, deviceId: string): Promise<void> {
  await lockYearResetSharedV1(tx);
  await tx.executeNative(
    `UPDATE attendance.device_status_v2 SET last_seen_at=clock_timestamp(),
      lease_waiting_since=CASE WHEN lease_waiting_since>clock_timestamp()-$3::integer*interval '1 second'
        THEN lease_waiting_since ELSE clock_timestamp() END
    WHERE academic_year=$1 AND device_id=$2::uuid`,
    [year, deviceId, PREFERRED_WAIT_RESET_SECONDS_V2],
  );
}
async function setPreferredDevice(
  { tx, row, actor }: Context,
  input: Extract<Mutation, { operation: 'set-preferred-device' }>,
): Promise<Row> {
  if (Number(row.revision) !== input.expectedRevision) fail('revision-conflict');
  if (input.deviceId !== null) {
    const [target] = await tx.query<Row>(
      `SELECT revoked_at FROM collector_auth.device_public_v2 WHERE device_id=$1::uuid AND tenant_id=$2::uuid`,
      [input.deviceId, actor.tenantId],
    );
    // No such device, or a revoked one.
    if (target?.revoked_at !== null) fail('invalid-request', 400);
  }
  await tx.executeNative(
    `UPDATE attendance.school_state_v2 SET preferred_device=$2::uuid,revision=revision+1 WHERE academic_year>=$1`,
    [input.academicYear, input.deviceId],
  );
  return { settingsRevision: Number(row.revision) + 1 };
}
/**
 * "Coletar agora" in the Centro (owner decision 26/12/2026). The frequency is of the year in course,
 * the one the Coletor works in, and the student list of any year whose list is read now. A request
 * still waiting or being read is kept: asking twice is one reading.
 */
async function requestCollection(
  { tx, row, actor }: Context,
  input: Extract<Mutation, { operation: 'request-collection' }>,
): Promise<Row> {
  if (truth(row.paused)) fail('paused');
  const [year] = await tx.query<Row>(
    `SELECT ${SCHOOL_YEAR_SQL_V1}=$1 AS current,(clock_timestamp() AT TIME ZONE '${SCHOOL_TIME_ZONE_V1}')::date::text AS today,
      (SELECT md5(days_json::text) FROM student_portal.school_calendar_v1 WHERE academic_year=$1) AS days_hash,
      (SELECT lista_alunos_ate::text FROM gradebook.ano_letivo WHERE ano=$1) AS list_until`,
    [input.academicYear],
  );
  const today = text(year!.today);
  const days = await calendarDays(tx, input.academicYear, year!.days_hash);
  const read =
    input.kind === 'frequency'
      ? truth(year!.current)
      : studentListReadV1(
          input.academicYear,
          frequencyReadingV1(truth(row.started), days, today),
          today,
          textOrNull(year!.list_until),
        );
  if (!read) fail('year-closed', 409, 'collection-of-another-year');
  await tx.executeNative(
    `INSERT INTO attendance.collection_request_v2 AS r (kind,id,requested_by) VALUES($1,$2::uuid,$3::uuid)
    ON CONFLICT(kind) DO UPDATE SET id=EXCLUDED.id,requested_at=EXCLUDED.requested_at,requested_by=EXCLUDED.requested_by,
      device_id=NULL,taken_at=NULL,finished_at=NULL,code=NULL
    WHERE NOT COALESCE(${COLLECTION_WAITING_SQL_V2} OR ${COLLECTION_RUNNING_SQL_V2},false)`,
    [input.kind, input.requestId, actor.actorId],
  );
  return { waiting: await collectionWaiting(tx) };
}
/** Whether any request still waits for a computer: what the notice in Cloudflare says. */
async function collectionWaiting(tx: Tx): Promise<boolean> {
  const [found] = await tx.query<Row>(
    `SELECT EXISTS(SELECT 1 FROM attendance.collection_request_v2 r WHERE ${COLLECTION_WAITING_SQL_V2}) AS waiting`,
    [],
  );
  return truth(found?.waiting);
}
/** One computer takes a request, by the rules of a concession: not while another one collects, and
 * the preferred computer first. The one that loses it goes on as if nothing was asked. */
async function takeCollection(
  { tx, row, actor }: Context,
  input: Extract<Mutation, { operation: 'take-collection' }>,
): Promise<Row> {
  if (truth(row.live) && row.lease_device !== actor.deviceId) fail('lease-busy');
  if (await waitsForPreferred(tx, row, input.academicYear, device(actor)))
    fail('lease-busy', 409, PREFERRED_WAIT_DETAIL_V2);
  const taken = (
    await tx.executeNative<Row>(
      `UPDATE attendance.collection_request_v2 r SET device_id=$2::uuid,taken_at=clock_timestamp()
      WHERE r.id=$1::uuid AND ${COLLECTION_WAITING_SQL_V2} RETURNING r.kind`,
      [input.collectionId, device(actor)],
    )
  ).rows;
  if (!taken.length) fail('lease-busy');
  return { waiting: await collectionWaiting(tx) };
}
/** How the reading asked for ended. One that found another computer collecting waits again. */
async function finishCollection(
  { tx, actor }: Context,
  input: Extract<Mutation, { operation: 'finish-collection' }>,
): Promise<Row> {
  const again = input.code === 'LEASE_BUSY';
  await tx.executeNative(
    `UPDATE attendance.collection_request_v2 r SET ${
      again ? 'device_id=NULL,taken_at=NULL' : 'finished_at=clock_timestamp(),code=$3'
    } WHERE r.id=$1::uuid AND r.device_id=$2::uuid AND r.finished_at IS NULL`,
    [input.collectionId, device(actor), ...(again ? [] : [input.code])],
  );
  return { waiting: await collectionWaiting(tx) };
}
/** What the Centro shows beside the button, asked again every few seconds while someone waits: the
 * last request of each kind and whether a computer is there to answer it. One under way shows in every
 * year; how it ended, only in the year it was asked in, which its receipt tells for eight days. */
async function collectionRequests(
  tx: Tx,
  actor: FrequencyActorV2,
  academicYear: number,
): Promise<FrequencyCollectionRequestsV2> {
  const requests = await tx.query<Row>(
    `SELECT r.kind,r.requested_at::text,r.finished_at::text,r.code,CASE
      WHEN r.finished_at IS NOT NULL THEN CASE WHEN r.code IS NULL THEN 'done' ELSE 'failed' END
      WHEN ${COLLECTION_RUNNING_SQL_V2} THEN 'collecting'
      WHEN ${COLLECTION_WAITING_SQL_V2} THEN 'waiting'
      WHEN r.taken_at IS NOT NULL THEN 'failed' ELSE 'expired' END AS state
    FROM attendance.collection_request_v2 r
    WHERE ${COLLECTION_RUNNING_SQL_V2} OR ${COLLECTION_WAITING_SQL_V2}
      OR EXISTS(SELECT 1 FROM attendance.receipt_v2 a WHERE a.academic_year=$1 AND a.request_id=r.id)
    ORDER BY r.kind`,
    [academicYear],
  );
  const [computers] = await tx.query<Row>(
    `SELECT count(*) FILTER(WHERE d.state<>'login-required')::integer AS ready,count(*)::integer AS online FROM (
      SELECT DISTINCT ON(s.device_id) s.state,s.last_seen_at FROM attendance.device_status_v2 s
      JOIN collector_auth.device_public_v2 p ON p.device_id=s.device_id
      WHERE p.tenant_id=$1::uuid AND p.revoked_at IS NULL AND p.grant_state='active'
      ORDER BY s.device_id,s.last_seen_at DESC NULLS LAST) d
    WHERE d.last_seen_at>clock_timestamp()-$2::integer*interval '1 second'`,
    [actor.tenantId, ONLINE_QUIET_SECONDS_V2],
  );
  return {
    contractVersion: 2,
    state: 'ready',
    requests: requests.map((r) => ({
      kind: text(r.kind) as FrequencyCollectionRequestsV2['requests'][number]['kind'],
      state: text(r.state) as FrequencyCollectionRequestsV2['requests'][number]['state'],
      requestedAt: iso(r.requested_at),
      finishedAt: isoOrNull(r.finished_at),
      code: textOrNull(r.code),
    })),
    computers: { online: Number(computers!.online), ready: Number(computers!.ready) },
  };
}
async function acquireLease(
  { tx, row, actor }: Context,
  input: Extract<Mutation, { operation: 'lease' }>,
): Promise<Row> {
  if (truth(row.paused)) fail('paused');
  // The school row is held FOR UPDATE since school(): only time could change `live` since then.
  if (truth(row.live) && (row.lease_device !== actor.deviceId || row.lease_actor !== actor.actorId))
    fail('lease-busy');
  if (await waitsForPreferred(tx, row, input.academicYear, device(actor)))
    fail('lease-busy', 409, PREFERRED_WAIT_DETAIL_V2);
  const [lease] = (
    await tx.executeNative<Row>(
      `UPDATE attendance.school_state_v2 SET lease_device=$2::uuid,lease_actor=$3::uuid,lease_until=clock_timestamp()+$4::integer*interval '1 second',fencing_token=fencing_token+1 WHERE academic_year=$1 RETURNING fencing_token,lease_until::text`,
      [input.academicYear, device(actor), actor.actorId, input.durationSeconds],
    )
  ).rows;
  await tx.executeNative(
    `INSERT INTO attendance.device_status_v2(academic_year,device_id,last_seen_at) VALUES($1,$2::uuid,clock_timestamp())
    ON CONFLICT(academic_year,device_id) DO UPDATE SET last_seen_at=EXCLUDED.last_seen_at`,
    [input.academicYear, device(actor)],
  );
  await tx.executeNative(
    `UPDATE attendance.device_status_v2 SET lease_waiting_since=NULL WHERE academic_year=$1 AND lease_waiting_since IS NOT NULL`,
    [input.academicYear],
  );
  return {
    fencingToken: Number(lease!.fencing_token),
    expiresAt: iso(lease!.lease_until),
    settingsRevision: Number(row.revision),
  };
}
async function heartbeat(
  tx: Tx,
  input: Extract<Mutation, { operation: 'heartbeat' }>,
  actor: FrequencyActorV2,
) {
  if (input.classId !== null) {
    const exists = await tx.query(`SELECT id FROM gradebook.turma WHERE id=$1 AND ano=$2`, [
      input.classId,
      input.academicYear,
    ]);
    rejectSource(!exists.length, 'heartbeat-class-unknown');
  }
  const [previous] = await tx.query<Row>(
    `SELECT state,code FROM attendance.device_status_v2 WHERE academic_year=$1 AND device_id=$2::uuid`,
    [input.academicYear, device(actor)],
  );
  await tx.executeNative(
    `UPDATE attendance.device_status_v2 SET last_seen_at=clock_timestamp(),state=$3,class_id=$4,code=$5 WHERE academic_year=$1 AND device_id=$2::uuid`,
    [input.academicYear, device(actor), input.status, input.classId, input.code],
  );
  // The computer's own problems (Smecel session, class, storage) join the seven-day trail.
  const problem = input.status === 'error' || input.status === 'login-required';
  if (problem && (previous?.state !== input.status || previous?.code !== input.code))
    await insertFrequencyFailureV2(tx, {
      origin: 'device-report',
      operation: 'heartbeat',
      code: input.code ?? input.status,
      deviceId: device(actor),
      classId: input.classId,
    });
}
async function reportOnLease(
  { tx, actor }: Context,
  input: Extract<Mutation, { operation: 'heartbeat' | 'release' }>,
): Promise<Row> {
  const lease = await liveLease(tx, input, actor, true);
  if (input.operation === 'heartbeat') await heartbeat(tx, input, actor);
  else {
    await tx.executeNative(
      `UPDATE attendance.school_state_v2 SET lease_device=NULL,lease_actor=NULL,lease_until=NULL WHERE academic_year=$1`,
      [input.academicYear],
    );
    await tx.executeNative(
      `UPDATE attendance.device_status_v2 SET last_seen_at=clock_timestamp(),state='ready',class_id=NULL,code=$3 WHERE academic_year=$1 AND device_id=$2::uuid`,
      [input.academicYear, device(actor), input.code],
    );
  }
  return {
    fencingToken: input.fencingToken,
    expiresAt: input.operation === 'release' ? null : iso(lease.lease_until),
  };
}
async function resolveConflict(
  { tx, actor }: Context,
  input: Extract<Mutation, { operation: 'resolve-conflict' }>,
): Promise<Row> {
  const [conflict] = await tx.query<Row>(
    `SELECT c.*,o.mark,o.academic_year FROM attendance.conflict_v2 c JOIN attendance.occurrence_v2 o ON o.id=c.occurrence_id WHERE c.id=$1::uuid FOR UPDATE OF c,o`,
    [input.conflictId],
  );
  if (
    Number(conflict?.academic_year) !== input.academicYear ||
    conflict?.state !== 'open' ||
    Number(conflict.revision) !== input.expectedRevision
  )
    fail('revision-conflict');
  if (!json<Mark[]>(conflict.marks_json).includes(input.mark))
    fail('source-invalid', 400, 'conflict-mark-not-offered');
  const evidence = await tx.query<Row>(
    `SELECT b.academic_year,b.class_id,b.id::text AS batch_id,s.* FROM attendance.origin_v2 p JOIN attendance.batch_v2 b ON b.id=p.batch_id JOIN attendance.source_row_v2 s ON s.batch_id=p.batch_id AND s.record_key=p.record_key WHERE p.occurrence_id=$1::uuid`,
    [text(conflict.occurrence_id)],
  );
  if ((await sourcesValid(tx, evidence)).some((v) => !v))
    fail('identity-review', 409, 'conflict-evidence-invalid');
  await tx.executeNative(
    `INSERT INTO attendance.correction_v2(id,conflict_id,actor_id,before_mark,after_mark,reason) VALUES($1::uuid,$2::uuid,$3::uuid,$4,$5,$6)`,
    [
      input.requestId,
      input.conflictId,
      actor.actorId,
      conflict.mark === null ? null : text(conflict.mark),
      input.mark,
      input.reason,
    ],
  );
  await tx.executeNative(
    `UPDATE attendance.occurrence_v2 SET mark=$2,revision=revision+1 WHERE id=$1::uuid`,
    [text(conflict.occurrence_id), input.mark],
  );
  await tx.executeNative(
    `UPDATE attendance.conflict_v2 SET state='resolved',resolved_at=clock_timestamp(),revision=revision+1 WHERE id=$1::uuid`,
    [input.conflictId],
  );
  return { conflictId: input.conflictId, revision: Number(conflict.revision) + 1 };
}
/**
 * The diary did not change since the content the collector last sent: it sends the students and
 * the content's hash instead of coverage and marks. Every guard of a collection still applies
 * (lease, device, clock, class, revision, order). The students are
 * resolved again, so a link made in the Centro since the last batch changes the evidence; only the
 * evidence the class already holds moves freshness, like a repeated payload. Anything else asks
 * for the whole diary ('payload-required'), so the collector's local copy never decides alone.
 */
async function collectUnchanged(
  tx: Tx,
  input: FrequencyUnchangedV2,
  actor: FrequencyActorV2,
): Promise<Row> {
  const { contentHash, ...fields } = input;
  const collection: FrequencyCollectionV2 = {
    ...fields,
    operation: 'collect',
    coverage: [],
    marks: [],
  };
  await liveLease(tx, collection, actor);
  await checkCollectionClock(tx, collection);
  const { reportLabel } = await matchCollectionClass(tx, collection);
  const classState = await lockClassState(tx, collection);
  const resolutions = await centralMany(
    tx,
    input.academicYear,
    input.records,
    input.sourceVersion,
    input.classId,
    reportLabel,
  );
  const evidenceHash = await frequencyPayloadHashV2({ contentHash, resolutions });
  if (classState.last_payload_hash !== evidenceHash)
    fail('payload-required', 409, 'evidence-changed');
  return repeatCollection(tx, collection, actor, classState, evidenceHash);
}
/**
 * The classes whose diary is the same as their latest batch, in one message per run (owner
 * decision 19/12/2026): only freshness moves, as in repeatCollection, and no student is resolved
 * again. A class is left out of the answer, for the Coletor to send by `collect-unchanged` or
 * `collect`, when its content differs, when it is no longer linked in the Centro, when a student of
 * its latest batch is still not recognized (a link made in the Centro has to reach it) or when it
 * was observed after this reading.
 */
async function classesUnchanged(
  tx: Tx,
  input: FrequencyClassesUnchangedV2,
  actor: FrequencyActorV2,
): Promise<Row> {
  await liveLease(tx, input, actor);
  await rejectFutureObservation(tx, input.observedAt);
  const confirmed = (
    await tx.executeNative<Row>(
      `UPDATE attendance.class_state_v2 s SET last_observed_at=$3::timestamptz,last_received_at=clock_timestamp()
      FROM jsonb_to_recordset($2::text::jsonb) AS x("classId" integer,"contentHash" text),attendance.batch_v2 b
      WHERE s.academic_year=$1 AND s.class_id=x."classId" AND b.id=s.last_batch_id AND b.academic_year=s.academic_year
        AND b.content_hash=x."contentHash" AND b.unresolved_records=0 AND s.last_observed_at<=$3::timestamptz
        AND EXISTS(SELECT 1 FROM gradebook.student_report_class_v1 c WHERE c.academic_year=s.academic_year
          AND c.gradebook_class_id=s.class_id AND NOT c.review_required)
      RETURNING s.class_id,s.last_received_at::text,b.resolved_records,b.conflicts`,
      [input.academicYear, JSON.stringify(input.classes), input.observedAt],
    )
  ).rows;
  if (confirmed.length)
    await tx.executeNative(
      `UPDATE attendance.device_status_v2 SET last_collection_at=clock_timestamp(),last_seen_at=clock_timestamp() WHERE academic_year=$1 AND device_id=$2::uuid`,
      [input.academicYear, device(actor)],
    );
  return {
    classes: confirmed
      .map((row) => ({
        classId: Number(row.class_id),
        receivedAt: iso(row.last_received_at),
        resolvedRecords: Number(row.resolved_records),
        conflicts: Number(row.conflicts),
      }))
      .sort((a, b) => a.classId - b.classId),
  };
}
/**
 * The school's weekly grid: one capture of the Smecel "Grade de horários" with every linked class.
 * A class whose grid changed gets a new version (the history stays); an unchanged one only moves
 * its freshness. Its teachers, when they come, take the place of the last ones. A class not linked
 * in the Centro, or a capture older than the class's last one, rejects the whole capture.
 */
async function collectSchedule(
  tx: Tx,
  input: FrequencyScheduleCollectionV2,
  actor: FrequencyActorV2,
): Promise<Row> {
  await liveLease(tx, input, actor);
  await rejectFutureObservation(tx, input.observedAt);
  const classes: { classId: number; changed: boolean }[] = [];
  for (const item of input.classes) {
    await matchSourceClass(tx, { academicYear: input.academicYear, ...item });
    const contentHash = await frequencyScheduleHashV2(item);
    // In one order: the Smecel lists the same teachers in another from one reading to the next.
    const teachers =
      item.teachers === undefined
        ? null
        : JSON.stringify(
            [...item.teachers].sort(
              (a, b) => a.subject.localeCompare(b.subject) || a.sourceId.localeCompare(b.sourceId),
            ),
          );
    const [state] = await tx.query<Row>(
      `SELECT s.last_observed_at::text,v.content_hash,
        COALESCE($3::text::jsonb,s.teachers_json) IS DISTINCT FROM s.teachers_json AS teachers_changed
      FROM attendance.schedule_state_v2 s JOIN attendance.schedule_version_v2 v ON v.id=s.current_version_id
      WHERE s.academic_year=$1 AND s.class_id=$2 FOR UPDATE OF s`,
      [input.academicYear, item.classId, teachers],
    );
    rejectOlderObservation(state?.last_observed_at, input.observedAt);
    if (state && text(state.content_hash) === contentHash) {
      await tx.executeNative(
        `UPDATE attendance.schedule_state_v2 SET last_observed_at=$3::timestamptz,last_received_at=clock_timestamp(),
          teachers_json=COALESCE($4::text::jsonb,teachers_json) WHERE academic_year=$1 AND class_id=$2`,
        [input.academicYear, item.classId, input.observedAt, teachers],
      );
      classes.push({ classId: item.classId, changed: truth(state.teachers_changed) });
      continue;
    }
    const lessons = [...item.lessons].sort((a, b) => a.weekday - b.weekday || a.slot - b.slot);
    const [version] = (
      await tx.executeNative<Row>(
        `INSERT INTO attendance.schedule_version_v2(id,academic_year,class_id,source_version,source_class_id,source_class_label,content_hash,lessons_json,observed_at,actor_id,device_id)
        VALUES(gen_random_uuid(),$1,$2,$3,$4,$5,$6,$7::text::jsonb,$8::timestamptz,$9::uuid,$10::uuid) RETURNING id::text`,
        [
          input.academicYear,
          item.classId,
          input.sourceVersion,
          item.sourceClassId,
          item.sourceClassLabel,
          contentHash,
          JSON.stringify(lessons),
          input.observedAt,
          actor.actorId,
          device(actor),
        ],
      )
    ).rows;
    await tx.executeNative(
      `INSERT INTO attendance.schedule_state_v2 AS s(academic_year,class_id,current_version_id,last_observed_at,last_received_at,teachers_json)
      VALUES($1,$2,$3::uuid,$4::timestamptz,clock_timestamp(),$5::text::jsonb)
      ON CONFLICT(academic_year,class_id) DO UPDATE SET current_version_id=EXCLUDED.current_version_id,
        last_observed_at=EXCLUDED.last_observed_at,last_received_at=EXCLUDED.last_received_at,
        teachers_json=COALESCE(EXCLUDED.teachers_json,s.teachers_json)`,
      [input.academicYear, item.classId, text(version!.id), input.observedAt, teachers],
    );
    classes.push({ classId: item.classId, changed: true });
  }
  return { classes };
}
/**
 * Each student's Centro link: the collector names the student's Smecel class linked in the Centro;
 * the name is resolved in that class like a diary's. A class that is not
 * (or no longer) linked, or a student not found, leaves the student's records without a link: they
 * are kept and linked at a later reading, never refused.
 */
async function incidentStudents(tx: Tx, input: FrequencyIncidentCollectionV2) {
  // With the link, its evidence (attendance 0017): the Portal shows a record only while it holds.
  const links = new Map<
    string,
    { uid: string; classId: number; sourceIds: string[]; observationIds: string[] } | null
  >();
  const groups = new Map<string, FrequencyIncidentCollectionV2['students']>();
  for (const student of input.students) {
    if (student.classId === null || student.sourceClassLabel === null) {
      links.set(student.sourceStudentId, null);
      continue;
    }
    const key = `${student.classId}\u0000${student.sourceClassLabel}`;
    groups.set(key, [...(groups.get(key) ?? []), student]);
  }
  for (const students of groups.values()) {
    const { classId, sourceClassLabel } = students[0]!;
    let reportLabel: string;
    try {
      ({ reportLabel } = await matchSourceClass(tx, {
        academicYear: input.academicYear,
        classId: classId!,
        sourceClassLabel: sourceClassLabel!,
      }));
    } catch (error) {
      if (!(error instanceof FrequencyErrorV2) || error.code !== 'identity-review') throw error;
      for (const student of students) links.set(student.sourceStudentId, null);
      continue;
    }
    const resolutions = await centralMany(
      tx,
      input.academicYear,
      students.map((s) => ({
        recordKey: s.sourceStudentId,
        originalName: s.name,
        originalClass: sourceClassLabel!,
      })),
      input.sourceVersion,
      classId!,
      reportLabel,
    );
    students.forEach((student, index) => {
      const resolved = resolutions[index]!;
      links.set(
        student.sourceStudentId,
        resolved.state === 'resolved'
          ? {
              uid: resolved.studentUid,
              classId: classId!,
              sourceIds: resolved.sourceIds,
              observationIds: resolved.observationIds,
            }
          : null,
      );
    });
  }
  return links;
}
/**
 * The Smecel "Ocorrências" of the year. The whole set comes at every collection; the server, not
 * the computer, decides whether anything changed: the same content
 * with the same Centro links only moves freshness. A record new or edited in the Smecel gets a
 * version (an edit is open again for the family); a record missing from a capture is marked removed
 * only when the collector read everything (`complete`), so a failed page never hides one.
 */
async function collectIncidents(
  tx: Tx,
  input: FrequencyIncidentCollectionV2,
  actor: FrequencyActorV2,
): Promise<Row> {
  await liveLease(tx, input, actor);
  await rejectFutureObservation(tx, input.observedAt);
  const [state] = await tx.query<Row>(
    `SELECT evidence_hash,last_observed_at::text FROM attendance.incident_state_v2 WHERE academic_year=$1 FOR UPDATE`,
    [input.academicYear],
  );
  rejectOlderObservation(state?.last_observed_at, input.observedAt);
  const links = await incidentStudents(tx, input);
  const rows = await Promise.all(
    input.students.flatMap((student) =>
      student.incidents.map(async (item) => ({
        source_incident_id: item.sourceIncidentId,
        source_student_id: student.sourceStudentId,
        student_name: student.name,
        student_uid: links.get(student.sourceStudentId)?.uid ?? null,
        class_id: links.get(student.sourceStudentId)?.classId ?? null,
        source_ids_json: links.get(student.sourceStudentId)?.sourceIds ?? null,
        observation_ids_json: links.get(student.sourceStudentId)?.observationIds ?? null,
        content_hash: await frequencyIncidentHashV2(item),
        kind: item.kind,
        occurred_on: item.date,
        source_class_label: item.sourceClassLabel,
        leave_from: item.leave?.from ?? null,
        leave_to: item.leave?.to ?? null,
        leave_days: item.leave?.days ?? null,
        description: item.description,
      })),
    ),
  );
  rows.sort((a, b) => a.source_incident_id.localeCompare(b.source_incident_id));
  const unresolvedStudents = input.students.filter(
    (s) => links.get(s.sourceStudentId) === null,
  ).length;
  const evidenceHash = await frequencyPayloadHashV2({
    complete: input.complete,
    rows: rows.map((r) => [
      r.source_incident_id,
      r.source_student_id,
      r.student_name,
      r.student_uid,
      r.class_id,
      r.content_hash,
      r.source_ids_json,
      r.observation_ids_json,
    ]),
  });
  const summary = { incidents: rows.length, unresolvedStudents };
  const saveState = () =>
    tx.executeNative(
      `INSERT INTO attendance.incident_state_v2(academic_year,evidence_hash,last_observed_at)
      VALUES($1,$2,$3::timestamptz)
      ON CONFLICT(academic_year) DO UPDATE SET evidence_hash=EXCLUDED.evidence_hash,last_observed_at=EXCLUDED.last_observed_at`,
      [input.academicYear, evidenceHash, input.observedAt],
    );
  // The same report again: only the year's state records when it was seen.
  if (state && text(state.evidence_hash) === evidenceHash) {
    await saveState();
    return { changed: false, changedIncidents: 0, removedIncidents: 0, ...summary };
  }
  const recordset = `jsonb_to_recordset($2::text::jsonb) AS x(source_incident_id text,source_student_id text,
    student_uid uuid,class_id integer,source_ids_json jsonb,observation_ids_json jsonb,content_hash text,kind text,occurred_on date,source_class_label text,leave_from date,
    leave_to date,leave_days smallint,description text)`;
  const payload = JSON.stringify(rows);
  // A new record points at a placeholder version until its first one exists (deferred key).
  // The student's name stays in the evidence hash only. The columns nothing reads (audit BD-003:
  // student_name, last_seen_at and the counters of incident_state_v2) are no longer written; a
  // later migration drops them.
  await tx.executeNative(
    `INSERT INTO attendance.incident_v2(id,academic_year,source_incident_id,source_student_id,student_uid,class_id,
      source_ids_json,observation_ids_json,current_version_id)
    SELECT gen_random_uuid(),$1,x.source_incident_id,x.source_student_id,x.student_uid,x.class_id,
      x.source_ids_json,x.observation_ids_json,gen_random_uuid() FROM ${recordset}
    ON CONFLICT(academic_year,source_incident_id) DO UPDATE SET source_student_id=EXCLUDED.source_student_id,
      student_uid=EXCLUDED.student_uid,class_id=EXCLUDED.class_id,
      source_ids_json=EXCLUDED.source_ids_json,observation_ids_json=EXCLUDED.observation_ids_json,removed_at=NULL
    -- Only an incident whose identity changed, or that comes back, is written again (issue #1450, 13a).
    WHERE (incident_v2.source_student_id,incident_v2.student_uid,incident_v2.class_id,
      incident_v2.source_ids_json,incident_v2.observation_ids_json) IS DISTINCT FROM (EXCLUDED.source_student_id,
      EXCLUDED.student_uid,EXCLUDED.class_id,EXCLUDED.source_ids_json,EXCLUDED.observation_ids_json)
      OR incident_v2.removed_at IS NOT NULL`,
    [input.academicYear, payload],
  );
  await tx.executeNative(
    `INSERT INTO attendance.incident_version_v2(id,academic_year,incident_id,content_hash,kind,occurred_on,source_class_label,leave_from,leave_to,leave_days,description,observed_at,actor_id,device_id)
    SELECT gen_random_uuid(),$1,i.id,x.content_hash,x.kind,x.occurred_on,x.source_class_label,x.leave_from,x.leave_to,x.leave_days,x.description,$3::timestamptz,$4::uuid,$5::uuid
    FROM ${recordset} JOIN attendance.incident_v2 i ON i.academic_year=$1 AND i.source_incident_id=x.source_incident_id
    ON CONFLICT(incident_id,content_hash) DO NOTHING`,
    [input.academicYear, payload, input.observedAt, actor.actorId, device(actor)],
  );
  const changed = (
    await tx.executeNative<Row>(
      `UPDATE attendance.incident_v2 i SET current_version_id=v.id FROM ${recordset}, attendance.incident_version_v2 v
      WHERE i.academic_year=$1 AND i.source_incident_id=x.source_incident_id AND v.incident_id=i.id
        AND v.content_hash=x.content_hash AND i.current_version_id<>v.id RETURNING i.id`,
      [input.academicYear, payload],
    )
  ).rows.length;
  const removed = input.complete
    ? (
        await tx.executeNative<Row>(
          `UPDATE attendance.incident_v2 SET removed_at=clock_timestamp() WHERE academic_year=$1 AND removed_at IS NULL
          AND source_incident_id NOT IN(SELECT value FROM jsonb_array_elements_text($2::text::jsonb)) RETURNING id`,
          [input.academicYear, JSON.stringify(rows.map((r) => r.source_incident_id))],
        )
      ).rows.length
    : 0;
  await saveState();
  return { changed: true, changedIncidents: changed, removedIncidents: removed, ...summary };
}
/** A device sees what the report did, never the names of the rows left for the Conciliação. */
function studentReportView(row: Row): FrequencyStudentReportStateV2 {
  const notes = json<FrequencyStudentReportNotesV2>(row.notes_json);
  return {
    observedAt: iso(row.last_observed_at),
    receivedAt: iso(row.last_received_at),
    changedAt: iso(row.last_changed_at),
    outcome: text(row.outcome) as FrequencyStudentReportStateV2['outcome'],
    rows: Number(row.rows),
    notes: { ...notes, invalid: [] },
  };
}
/**
 * The report's content as compared between readings: its rows without their position in the sheet,
 * in canonical order. The Smecel swaps rows that tie in its own order from one export to the next,
 * so the same report must give the same hash whatever the order.
 */
export function studentReportHashV2(
  input: Pick<FrequencyStudentReportV2, 'rows'>,
): Promise<string> {
  const rows = input.rows.map(({ sourceRow: _position, ...row }) => canonicalFrequencyJsonV2(row));
  return frequencyPayloadHashV2(rows.sort(byCodeUnitV2));
}
/**
 * The same hash over what the Conciliação reads: the rows without the enrolment form's data
 * (coletor#91). A phone or an address changed in the Smecel changes the report's hash but not this
 * one, and then the Conciliação has nothing to apply again.
 */
export function studentReportCoreHashV2(
  input: Pick<FrequencyStudentReportV2, 'rows'>,
): Promise<string> {
  return studentReportHashV2({ rows: input.rows.map(({ profile: _form, ...row }) => row) });
}
/** Plain code-unit order (never the locale's): the stored hashes depend on it. */
function byCodeUnitV2(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}
/** The last report as the next step needs it: the batch it left and whether it still waits. */
export type StudentReportPreviousV2 = {
  evidenceHash: string;
  /** What the Conciliação read of it (studentReportCoreHashV2); null in a state older than that hash. */
  coreHash: string | null;
  outcome: FrequencyStudentReportStateV2['outcome'];
  batchId: string | null;
  notes: FrequencyStudentReportNotesV2;
};
/**
 * A report that differs from the last one (or whose application is unfinished): the check's
 * transaction rolls back and the application runs outside the school row (student-report-v2.ts).
 */
export class StudentReportPendingV2 extends Error {
  constructor(
    public readonly evidenceHash: string,
    public readonly previous: StudentReportPreviousV2 | null,
    /** This report as the Conciliação reads it (studentReportCoreHashV2). */
    public readonly coreHash: string | null = null,
  ) {
    super('student-report-pending');
  }
}
/** What the application did, written by the second, short transaction. */
export type StudentReportOutcomeV2 = {
  evidenceHash: string;
  outcome: FrequencyStudentReportStateV2['outcome'];
  batchId: string | null;
  notes: FrequencyStudentReportNotesV2;
  /** False when nothing changed in the Conciliação (a report still awaiting the Relação). */
  changed: boolean;
};
async function studentReportState(
  tx: Tx,
  input: Pick<FrequencyStudentReportV2, 'academicYear' | 'fencingToken' | 'observedAt'>,
  actor: FrequencyActorV2,
) {
  await liveLease(tx, input, actor);
  await rejectFutureObservation(tx, input.observedAt);
  const [state] = await tx.query<Row>(
    `SELECT evidence_hash,core_hash,last_observed_at::text,outcome,batch_id::text,notes_json FROM attendance.student_report_state_v2 WHERE academic_year=$1 FOR UPDATE`,
    [input.academicYear],
  );
  rejectOlderObservation(state?.last_observed_at, input.observedAt);
  return state;
}
function studentReportReply(
  changed: boolean,
  outcome: string,
  notes: FrequencyStudentReportNotesV2,
  rows: number,
): Row {
  return {
    changed,
    outcome,
    rows,
    linked: notes.counts?.linked ?? 0,
    pending: notes.counts?.pending ?? 0,
    differences: notes.differences.length,
    invalid: notes.invalid.length,
  };
}
/**
 * The enrolment form's data of each row (coletor#91), by the Smecel's enrolment hash: the last one
 * received replaces the one kept, and a row whose data is the same is left untouched. A row missing
 * from a later report deletes nothing, as in the Conciliação. Rows without a profile (the ADM's
 * import, a Coletor from before it) write nothing.
 */
async function saveStudentReportProfiles(tx: Tx, input: FrequencyStudentReportV2): Promise<void> {
  const profiles: Record<string, unknown> = {};
  for (const row of input.rows) {
    const enrollment = row.enrollmentHash.trim();
    if (row.profile && enrollment) profiles[enrollment] = row.profile;
  }
  if (!Object.keys(profiles).length) return;
  await tx.executeNative(
    `INSERT INTO attendance.student_report_profile_v2(academic_year,enrollment_hash,profile_json,observed_at,received_at)
    SELECT $1,p.key,p.value,$3::timestamptz,clock_timestamp() FROM jsonb_each($2::text::jsonb) p
    ON CONFLICT(academic_year,enrollment_hash) DO UPDATE SET profile_json=EXCLUDED.profile_json,observed_at=EXCLUDED.observed_at,received_at=EXCLUDED.received_at
      WHERE student_report_profile_v2.profile_json IS DISTINCT FROM EXCLUDED.profile_json`,
    [input.academicYear, JSON.stringify(profiles), input.observedAt],
  );
}
/**
 * Same report as last time and nothing left to finish: only the dates (no heavy application). The
 * same rows for the Conciliação with other enrolment form data: the profiles and the dates.
 * Anything else leaves through StudentReportPendingV2.
 */
async function checkStudentReport(
  tx: Tx,
  input: FrequencyStudentReportV2,
  actor: FrequencyActorV2,
): Promise<Row> {
  const state = await studentReportState(tx, input, actor);
  const evidenceHash = await studentReportHashV2(input);
  const notes = state ? json<FrequencyStudentReportNotesV2>(state.notes_json) : null;
  const finished = state && notes && ['applied', 'review'].includes(text(state.outcome));
  if (finished && text(state.evidence_hash) === evidenceHash) {
    await tx.executeNative(
      `UPDATE attendance.student_report_state_v2 SET last_observed_at=$2::timestamptz,last_received_at=clock_timestamp() WHERE academic_year=$1`,
      [input.academicYear, input.observedAt],
    );
    return studentReportReply(false, text(state.outcome), notes, input.rows.length);
  }
  const coreHash = await studentReportCoreHashV2(input);
  if (finished && state.core_hash === coreHash) {
    await saveStudentReportProfiles(tx, input);
    await tx.executeNative(
      `UPDATE attendance.student_report_state_v2 SET evidence_hash=$3,last_observed_at=$2::timestamptz,last_received_at=clock_timestamp() WHERE academic_year=$1`,
      [input.academicYear, input.observedAt, evidenceHash],
    );
    return studentReportReply(false, text(state.outcome), notes, input.rows.length);
  }
  throw new StudentReportPendingV2(
    evidenceHash,
    state && notes
      ? {
          evidenceHash: text(state.evidence_hash),
          coreHash: state.core_hash === null ? null : text(state.core_hash),
          outcome: text(state.outcome) as StudentReportPreviousV2['outcome'],
          batchId: state.batch_id === null ? null : text(state.batch_id),
          notes,
        }
      : null,
    coreHash,
  );
}
/**
 * The Coletor's local copy says the report is the one it last sent: dates only, if the server's
 * last report is that one and finished. Anything else asks for the whole report.
 */
async function studentReportUnchanged(
  tx: Tx,
  input: FrequencyStudentReportUnchangedV2,
  actor: FrequencyActorV2,
): Promise<Row> {
  const state = await studentReportState(tx, input, actor);
  if (
    !state ||
    text(state.evidence_hash) !== input.contentHash ||
    !['applied', 'review'].includes(text(state.outcome))
  )
    fail('payload-required', 409, 'student-report-changed');
  await tx.executeNative(
    `UPDATE attendance.student_report_state_v2 SET last_observed_at=$2::timestamptz,last_received_at=clock_timestamp() WHERE academic_year=$1`,
    [input.academicYear, input.observedAt],
  );
  return studentReportReply(
    false,
    text(state.outcome),
    json<FrequencyStudentReportNotesV2>(state.notes_json),
    input.rows,
  );
}
/** Records what the application did, under the same lease, with the request's receipt. */
async function finishStudentReport(
  tx: Tx,
  input: FrequencyStudentReportV2,
  actor: FrequencyActorV2,
  result: StudentReportOutcomeV2,
): Promise<Row> {
  await studentReportState(tx, input, actor);
  await saveStudentReportProfiles(tx, input);
  await tx.executeNative(
    `INSERT INTO attendance.student_report_state_v2(academic_year,evidence_hash,last_observed_at,last_received_at,last_changed_at,outcome,batch_id,rows,notes_json,core_hash)
    VALUES($1,$2,$3::timestamptz,clock_timestamp(),clock_timestamp(),$4,$5::uuid,$6,$7::text::jsonb,$9)
    ON CONFLICT(academic_year) DO UPDATE SET evidence_hash=EXCLUDED.evidence_hash,core_hash=EXCLUDED.core_hash,last_observed_at=EXCLUDED.last_observed_at,
      last_received_at=EXCLUDED.last_received_at,
      last_changed_at=CASE WHEN $8::integer::boolean THEN EXCLUDED.last_changed_at ELSE student_report_state_v2.last_changed_at END,
      outcome=EXCLUDED.outcome,batch_id=EXCLUDED.batch_id,rows=EXCLUDED.rows,notes_json=EXCLUDED.notes_json`,
    [
      input.academicYear,
      result.evidenceHash,
      input.observedAt,
      result.outcome,
      result.batchId,
      input.rows.length,
      JSON.stringify(result.notes),
      result.changed ? 1 : 0,
      await studentReportCoreHashV2(input),
    ],
  );
  return studentReportReply(result.changed, result.outcome, result.notes, input.rows.length);
}
function mutate(context: Context, input: Mutation): Promise<Row> {
  switch (input.operation) {
    case 'save-settings':
    case 'save-report-settings':
    case 'set-paused':
      return saveSettings(context, input);
    case 'set-preferred-device':
      return setPreferredDevice(context, input);
    case 'rename-device':
    case 'revoke-device':
      return changeDevice(context, input);
    case 'lease':
      return acquireLease(context, input);
    case 'heartbeat':
    case 'release':
      return reportOnLease(context, input);
    case 'collect':
      return collect(context.tx, input, context.actor);
    case 'collect-unchanged':
      return collectUnchanged(context.tx, input, context.actor);
    case 'classes-unchanged':
      return classesUnchanged(context.tx, input, context.actor);
    case 'schedule-collect':
      return collectSchedule(context.tx, input, context.actor);
    case 'incident-collect':
      return collectIncidents(context.tx, input, context.actor);
    case 'student-report-collect':
      return checkStudentReport(context.tx, input, context.actor);
    case 'student-report-unchanged':
      return studentReportUnchanged(context.tx, input, context.actor);
    case 'resolve-conflict':
      return resolveConflict(context, input);
    case 'request-collection':
      return requestCollection(context, input);
    case 'take-collection':
      return takeCollection(context, input);
    case 'finish-collection':
      return finishCollection(context, input);
  }
}

function authorizeOperation(input: FrequencyRequestV2, actor: FrequencyActorV2) {
  if (
    !studentUidV1.safeParse(actor.actorId).success ||
    !studentUidV1.safeParse(actor.tenantId).success
  )
    fail('not-authorized', 403);
  if (DEVICE_ONLY_OPERATIONS_V2.has(input.operation)) device(actor);
  if (ADMIN_ONLY.has(input.operation)) admin(actor);
  if (
    input.operation === 'rename-device' &&
    actor.mode === 'device' &&
    input.deviceId !== device(actor)
  )
    fail('not-authorized', 403);
}
/**
 * The collector's 30 s status only reads the year: it takes the shared reset lock (a reset in
 * progress still waits for it) but not the year's exclusive lock that grade imports,
 * the Auditoria and the OneDrive reading hold for seconds, and reads the school row without
 * FOR UPDATE. Its one write that a reset must see, a device showing up for the first time, takes
 * the year's lock first, before the device lock, in the same order as every writer.
 */
async function statusRead(tx: Tx, input: StatusRequest, actor: FrequencyActorV2) {
  const year = input.academicYear;
  const [seen] = await tx.query<Row>(
    `SELECT EXISTS(SELECT 1 FROM attendance.school_state_v2 WHERE academic_year=$1) AS present,
      ($2::uuid IS NULL OR EXISTS(SELECT 1 FROM attendance.device_status_v2 WHERE academic_year=$1 AND device_id=$2::uuid)) AS known`,
    [year, actor.mode === 'device' ? device(actor) : null],
  );
  if (!truth(seen?.known) || !truth(seen?.present)) {
    await lockResetWriterV1(tx, year);
    await lockDevice(tx, actor);
    return statusOperation(tx, await school(tx, year, actor.tenantId), actor, input);
  }
  await lockYearResetSharedV1(tx);
  await lockDevice(tx, actor);
  const [row] = await tx.query<Row>(SCHOOL_SQL_V2, [year]);
  return statusOperation(tx, schoolOf(row, actor.tenantId), actor, input);
}
async function statusOperation(tx: Tx, row: Row, actor: FrequencyActorV2, input: StatusRequest) {
  const year = input.academicYear;
  if (actor.mode === 'device') {
    const [operational] = (
      await tx.executeNative<Row>(
        `INSERT INTO attendance.device_status_v2(academic_year,device_id,last_seen_at) VALUES($1,$2::uuid,clock_timestamp()) ON CONFLICT(academic_year,device_id) DO UPDATE SET last_seen_at=EXCLUDED.last_seen_at RETURNING (xmax=0) AS inserted`,
        [year, device(actor)],
      )
    ).rows;
    if (truth(operational?.inserted)) await recordFrequencyResetWriteV2(tx, year);
  }
  // The device row is already locked for this transaction (lockDevice before the read): checking
  // it again here only repeated the same query.
  return status(tx, row, actor, input);
}
async function priorReceipt(
  tx: Tx,
  input: Mutation | Extract<FrequencyRequestV2, { operation: 'receipt' }>,
  actor: FrequencyActorV2,
) {
  // One round trip: a request retired at the year's turn is refused before its receipt is read.
  const [found] = await tx.query<Row>(
    `SELECT EXISTS(SELECT 1 FROM attendance.retired_request_v2 x WHERE x.academic_year=$1 AND x.request_id=$2::uuid) AS retired,r.*
    FROM (SELECT 1) one LEFT JOIN attendance.receipt_v2 r ON r.academic_year=$1 AND r.request_id=$2::uuid`,
    [input.academicYear, input.requestId],
  );
  if (truth(found?.retired)) fail('revision-conflict', 409, 'request-retired');
  const receipt = found?.request_id == null ? undefined : found;
  if (
    receipt &&
    (receipt.actor_id !== actor.actorId || receipt.device_id !== (actor.deviceId ?? null))
  )
    fail('not-authorized', 403);
  return receipt;
}
async function finishMutation(
  { tx, row, actor, years }: Context,
  input: Mutation,
  hash: string,
  result: Row,
) {
  await tx.executeNative(
    `INSERT INTO attendance.receipt_v2(academic_year,generation,request_id,actor_id,device_id,payload_hash,result_json) VALUES($1,$2::uuid,$3::uuid,$4::uuid,$5::uuid,$6,$7::text::jsonb)`,
    [
      input.academicYear,
      text(row.generation),
      input.requestId,
      actor.actorId,
      actor.deviceId ?? null,
      hash,
      JSON.stringify(result),
    ],
  );
  if (!UNLEASED.has(input.operation))
    for (const year of years) await recordFrequencyResetWriteV2(tx, year);
  await lockDevice(tx, actor);
  if (COLLECTING.has(input.operation) || input.operation === 'heartbeat')
    await liveLease(
      tx,
      input as { academicYear: number; fencingToken: number },
      actor,
      input.operation === 'heartbeat',
    );
  if (input.operation === 'lease')
    await liveLease(
      tx,
      { academicYear: input.academicYear, fencingToken: Number(result.fencingToken) },
      actor,
    );
}

/** Lease, heartbeat and release are no write a reset must see (finishMutation): the shared reset
 * lock keeps them out of a reset without queueing behind the year's lock of grade imports. Without
 * the year's lock they take the school row before the device, as revoke-device does: the other
 * order deadlocks with it. */
async function lockUnleased(tx: Tx, year: number, actor: FrequencyActorV2): Promise<Row> {
  await lockYearResetSharedV1(tx);
  const row = await school(tx, year, actor.tenantId);
  await lockDevice(tx, actor);
  return row;
}
/** The years an operation writes in, in the order their locks are taken (docs/gradebook/SCHOOL_YEARS.md):
 * its own; the later ones too for what holds from it on; every one to revoke a computer. */
async function yearsWrittenV2(tx: Tx, input: FrequencyRequestV2): Promise<number[]> {
  const revokes = input.operation === 'revoke-device';
  if (!revokes && !FROM_YEAR_ON.has(input.operation)) return [input.academicYear];
  await lockYearResetSharedV1(tx);
  const others = await tx.query<Row>(
    'SELECT ano FROM gradebook.ano_letivo WHERE ano>=$1 AND ano<>$2',
    [revokes ? FIRST_RECONCILIATION_YEAR_V1 : input.academicYear, input.academicYear],
  );
  return [input.academicYear, ...others.map((other) => Number(other.ano))].sort((a, b) => a - b);
}
/** One physical transaction: reset lock, device lock, school row, then the operation and its receipt. */
async function runOperation(
  tx: Tx,
  input: FrequencyRequestV2,
  actor: FrequencyActorV2,
  operation: (context: Context, input: Mutation) => Promise<Row> = mutate,
): Promise<Row | FrequencyStatusV2 | FrequencyCollectionRequestsV2> {
  if (input.operation === 'status') return statusRead(tx, input, actor);
  if (input.operation === 'collection-requests')
    return collectionRequests(tx, actor, input.academicYear);
  const years = await yearsWrittenV2(tx, input);
  let row: Row;
  if (UNLEASED.has(input.operation)) row = await lockUnleased(tx, input.academicYear, actor);
  else {
    for (const year of years) await lockResetWriterV1(tx, year);
    await lockDevice(tx, actor);
    row = await school(tx, input.academicYear, actor.tenantId);
  }
  const receipt = await priorReceipt(tx, input, actor);
  if (input.operation === 'receipt')
    return {
      contractVersion: 2,
      state: 'ready',
      operation: 'receipt',
      requestId: input.requestId,
      result: receipt ? json<Row>(receipt.result_json) : null,
    };
  const hash = await frequencyPayloadHashV2(input);
  if (receipt) {
    if (receipt.payload_hash !== hash) fail('revision-conflict', 409, 'request-reused');
    return json<Row>(receipt.result_json);
  }
  if (LESSONS.has(input.operation) && !truth(row.started))
    fail('year-closed', 409, 'year-not-started');
  const context = { tx, row, actor, years };
  const fields = await operation(context, input);
  const result = {
    contractVersion: 2,
    state: 'committed',
    operation: input.operation,
    requestId: input.requestId,
    ...fields,
  };
  await finishMutation(context, input, hash, result);
  return result;
}
export function createFrequencyServiceV2(database: GradebookPostgresDatabaseV1) {
  return {
    async execute(
      payload: unknown,
      actor: FrequencyActorV2,
    ): Promise<Row | FrequencyStatusV2 | FrequencyCollectionRequestsV2> {
      const parsed = frequencyRequestV2.safeParse(payload);
      if (!parsed.success) fail('invalid-request', 400);
      const input = parsed.data;
      authorizeOperation(input, actor);
      try {
        return await database.transaction((tx) => runOperation(tx, input, actor));
      } catch (error) {
        // The reserve's 'lease-busy' stands even if recording its wait fails.
        if (error instanceof FrequencyErrorV2 && error.detail === PREFERRED_WAIT_DETAIL_V2)
          await database
            .transaction((tx) => markPreferredWait(tx, input.academicYear, device(actor)))
            .catch(() => undefined);
        throw error;
      }
    },
    /** The automatic report's second step: same receipt and lease rules as any collection. */
    async finishStudentReport(
      input: FrequencyStudentReportV2,
      actor: FrequencyActorV2,
      result: StudentReportOutcomeV2,
    ): Promise<Row> {
      authorizeOperation(input, actor);
      return database.transaction(
        (tx) =>
          runOperation(tx, input, actor, (context) =>
            finishStudentReport(context.tx, input, context.actor, result),
          ) as Promise<Row>,
      );
    },
  };
}
const yearlyTables = [
  // The automatic student report's last reading (0015) and the enrolment form's data it brought (0027).
  'student_report_state_v2',
  'student_report_profile_v2',
  // The Smecel "Ocorrências" (0014): the family's confirmations, the pointer rows, every version.
  'incident_ack_v2',
  'incident_state_v2',
  'incident_v2',
  'incident_version_v2',
  'correction_v2',
  'conflict_v2',
  'origin_v2',
  // Evidence lines removed by the nightly pruning, archived with their school year (0009).
  'pruned_origin_v2',
  // The weekly grids (0010): the current pointer, then every version.
  'schedule_state_v2',
  'schedule_version_v2',
  'source_mark_v2',
  'coverage_v2',
  'source_row_v2',
  'batch_v2',
  'occurrence_v2',
  'class_state_v2',
  'device_status_v2',
  'receipt_v2',
] as const;
function yearPredicate(table: (typeof yearlyTables)[number]): string {
  if (table === 'correction_v2')
    return `conflict_id IN(SELECT c.id FROM attendance.conflict_v2 c JOIN attendance.occurrence_v2 o ON o.id=c.occurrence_id WHERE o.academic_year=$1)`;
  if (table === 'conflict_v2' || table === 'origin_v2')
    return `occurrence_id IN(SELECT id FROM attendance.occurrence_v2 WHERE academic_year=$1)`;
  if (table === 'source_mark_v2' || table === 'coverage_v2' || table === 'source_row_v2')
    return `batch_id IN(SELECT id FROM attendance.batch_v2 WHERE academic_year=$1)`;
  return 'academic_year=$1';
}
/** One statement: every count comes from the same snapshot. */
export async function frequencyYearCountsV2(tx: Tx, year: number): Promise<Record<string, number>> {
  const columns = yearlyTables.map(
    (table) =>
      `(SELECT count(*)::integer FROM attendance.${table} WHERE ${yearPredicate(table)}) AS ${table}`,
  );
  const [row] = await tx.query<Row>('SELECT ' + columns.join(','), [year]);
  return Object.fromEntries(yearlyTables.map((table) => [table, Number(row![table])]));
}
/**
 * Caller already owns the exclusive canonical annual reset lock. A single
 * statement deletes every yearly table; NO ACTION keys are checked at its end. The school's row of the
 * year goes last: the year created again starts as a new one.
 */
export async function resetFrequencyYearV2(tx: Tx, year: number): Promise<Record<string, number>> {
  const counts = await frequencyYearCountsV2(tx, year);
  await tx.executeNative(
    `INSERT INTO attendance.retired_request_v2(academic_year,request_id) SELECT academic_year,request_id FROM attendance.receipt_v2 WHERE academic_year=$1 ON CONFLICT DO NOTHING`,
    [year],
  );
  const deletions = yearlyTables.map(
    (table, index) =>
      `d${index} AS (DELETE FROM attendance.${table} WHERE ${yearPredicate(table)} RETURNING 1)`,
  );
  await tx.executeNative('WITH ' + deletions.join(',') + ' SELECT 1', [year]);
  await tx.executeNative('DELETE FROM attendance.school_state_v2 WHERE academic_year=$1', [year]);
  return counts;
}
