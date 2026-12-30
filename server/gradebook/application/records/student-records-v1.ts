import {
  studentIncidentsRequestSchemaV1,
  studentIncidentsResponseSchemaV1,
  studentRecordsRequestSchemaV1,
  studentRecordsResponseMatchesV1,
  studentRecordsResponseSchemaV1,
  studentRecordsRosterRequestSchemaV1,
  studentRecordsRosterResponseSchemaV1,
  studentRecordsRostersRequestSchemaV1,
  studentRecordsRostersResponseSchemaV1,
  studentRecordsStampRequestSchemaV1,
  type StudentIncidentsResponseV1,
  type StudentIncidentV1,
  type StudentRecordsRosterResponseV1,
  type StudentRecordsRostersResponseV1,
  type StudentRecordsStampResponseV1,
  type StudentRecordV1,
  type StudentRecordsFailureV1,
  type StudentRecordsResponseV1,
} from '../../../../shared/gradebook-contracts/records/student-records-v1';
import type { PerformanceProjectionV2 } from '../results/relational-performance-facts-v2';
import { calculatedAnnualLabelV2 } from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import {
  readRelationalPerformanceV2,
  readRelationalPerformanceYearV2,
} from '../read-models/performance/relational-performance-v2';
import { councilComponentsV3 } from '../council/relational-council-v3';
import {
  readStudentYearsV2,
  readTermRangesV2,
  type StudentYearV2,
  type StudentYearsV2,
  type TermRangesV2,
} from '../../../attendance/student-years-v2';
import { passingMarkMilliV1 } from '../../../../src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1';
import {
  transactionalDatabaseV1,
  type GradebookPostgresReadPortV1,
  type GradebookPostgresTransactionalPortV1,
  type GradebookPostgresWritePortV1,
} from '../../persistence/postgres/postgres-database-v1';
import { createGradebookPostgresParametersV1 as parameters } from '../../persistence/postgres/postgres-parameters-v1';
import { SCHOOL_TIME_ZONE_V1 } from '../../../../shared/school-time-zone-v1';
import { SCHOOL_TODAY_SQL_V1 } from '../school-year-v1';

type Row = Record<string, unknown>;
type ProfileV1 = NonNullable<StudentRecordV1['profile']>;
/** Enrolled or not: the sheet is of everyone the class lists (a student who went to another class
 * is on that class's sheets). */
const ALL_STATUSES = [null, 1, 2, 3, 4, 5, 7] as const;

const fail = (state: StudentRecordsFailureV1): StudentRecordsResponseV1 => ({
  contractVersion: 1,
  state,
});

/** Every table the Ficha reads (the grades, the Conselho, the Smecel report and its forms, the
 * attendance and the Portal's term dates): add one here when the reading starts using it. The
 * gradebook's alone are what the roster, the Desempenho and the rules of the year read; the
 * attendance, which the diary collectors write all through a school day, is only the sheets'. */
const STAMP_TABLES_V1 = {
  gradebook: [
    'aluno',
    'ano_letivo',
    'atividade_padrao',
    'conselho_decisao',
    'conselho_sessao',
    'conselho_votacao',
    'disciplina',
    'fechamento',
    'instrumento',
    'nota',
    'oferta',
    'prazo_lancamento',
    'professor',
    'turma',
    'vinculo',
    'student_reconciliation_scope_v1',
    'student_report_class_v1',
    'student_report_profile_v1',
    'student_source_link_v1',
    'student_source_observation_v1',
    'student_source_record_v1',
  ],
  attendance: [
    'batch_v2',
    'class_state_v2',
    'conflict_v2',
    'coverage_v2',
    'occurrence_v2',
    'origin_v2',
    'schedule_version_v2',
    'source_row_v2',
    'student_report_profile_v2',
  ],
  student_portal: ['setting', 'school_calendar_v1'],
} as const;
/** The rows ever written to those tables, as PostgreSQL counts them for each one, and the day: a
 * trimester closes at midnight without a write.
 * shortcut: the counters are the database's statistics, which a write reaches within seconds of
 * its commit (and a rolled-back one counts too): the screen may read again for nothing, and for
 * those seconds the screen and a print may still take what the page's memory keeps as current. A
 * revision kept by triggers would be exact, if this is not enough. */
const writtenV1 = (filter = '') =>
  `COALESCE(NULLIF(sum(n_tup_ins + n_tup_upd + n_tup_del)${filter}, 0)
    + (${SCHOOL_TODAY_SQL_V1} - DATE '2026-01-01'), 0)::text`;
const STAMP_SQL_V1 = `SELECT ${writtenV1()} AS stamp,
  ${writtenV1(" FILTER (WHERE schemaname = 'gradebook')")} AS grades
  FROM pg_stat_user_tables WHERE ${Object.entries(STAMP_TABLES_V1)
    .map(
      ([schema, tables]) => `(schemaname = '${schema}' AND relname IN ('${tables.join("','")}'))`,
    )
    .join(' OR ')}`;
/** The stamp of every table the sheets read, and the stamp of the gradebook's alone. */
type StampsV1 = { readonly stamp: string; readonly grades: string };
const stampOfV1 = (value: unknown) =>
  typeof value === 'string' && /^\d{1,30}$/u.test(value) ? value : '0';
async function stampsV1(db: GradebookPostgresReadPortV1): Promise<StampsV1> {
  const row = (await db.query<Row>(STAMP_SQL_V1, []))[0];
  return { stamp: stampOfV1(row?.stamp), grades: stampOfV1(row?.grades) };
}
const words = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value.trim().slice(0, 500) : null;
/** The parts that exist, in one line no longer than the contract accepts. */
const joined = (parts: readonly (string | null)[], separator: string): string | null =>
  parts.filter(Boolean).join(separator).slice(0, 500).trim() || null;

/** The line under the situation: where the student was ("ESTAVA NO 6B" reads "Estava no 6B"). Who is
 * "Não reprova" reads only "Aprovado", as the family does in the Portal (BN-DEC-142). */
function enrollmentV1(status: number | null, label: string): string | null {
  // The database keeps the class of a move (vinculo_situacao_turma_relacionada_ck).
  return status === 7 ? label.replace(/^ESTAVA NO /u, 'Estava no ') : null;
}

/** The address in one line, as the enrolment form holds it. */
function addressV1(form: Row): string | null {
  const cep = words(form.cep);
  return joined(
    [
      joined([words(form.address), words(form.addressNumber)], ', '),
      words(form.addressComplement),
      words(form.district),
      joined([words(form.city), words(form.state)], ' - '),
      cep && /^\d{8}$/u.test(cep) ? `CEP ${cep.slice(0, 5)}-${cep.slice(5)}` : null,
    ],
    ' · ',
  );
}

/**
 * A reading of its own, in its own transaction (the database port reads nowhere else): whatever
 * goes wrong in it, the sheet still has the rest. A year the Conciliação never saw, or a database
 * without the attendance, has its sheets with those lines blank.
 */
export async function apartV1<T>(
  database: GradebookPostgresTransactionalPortV1,
  part: 'profiles' | 'forms' | 'terms' | 'frequency' | 'incidents',
  none: T,
  read: (db: GradebookPostgresReadPortV1) => Promise<T>,
): Promise<T> {
  try {
    return await database.transaction(async (db) => {
      await db.executeNative('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY', []);
      return read(db);
    });
  } catch (cause) {
    // The sheets still go out, so the failure is told here: its kind only, nothing of a student.
    const code = (cause as { code?: unknown } | null)?.code;
    console.error(
      'student-records-part-unavailable',
      part,
      cause instanceof Error ? cause.name : 'unknown',
      typeof code === 'string' ? code : '',
    );
    return none;
  }
}

/** What the Smecel report last brought for the students of the class: the row the Conciliação
 * chose for each one, unless it is waiting for a review there. */
async function readProfilesV1(
  db: GradebookPostgresReadPortV1,
  year: number,
  classId: number,
): Promise<Map<number, ProfileV1 & { readonly enrollment: string }>> {
  const query = parameters();
  const rows = await db.query<Row>(
    `SELECT a.id,o.birth_date::text AS birth_date,o.filiation1,o.enrollment_hash
    FROM gradebook.vinculo v JOIN gradebook.aluno a ON a.id=v.aluno_id
    JOIN gradebook.student_report_profile_v1 p ON p.academic_year=a.ano AND p.student_uid=a.student_uid
    JOIN gradebook.student_source_observation_v1 o
      ON o.academic_year=p.academic_year AND o.id=p.observation_id
    WHERE v.ano=${query.param(year)} AND v.turma_id=${query.param(classId)} AND NOT p.review_required`,
    query.values,
  );
  return new Map(
    rows.map((row) => {
      const birthDate = words(row.birth_date);
      const filiation = words(row.filiation1);
      return [
        Number(row.id),
        {
          birthDate: birthDate && /^\d{4}-\d{2}-\d{2}$/u.test(birthDate) ? birthDate : null,
          birthPlace: null,
          filiation: filiation ? [filiation] : [],
          address: null,
          enrollment: String(row.enrollment_hash),
        },
      ];
    }),
  );
}

/** The enrolment form's part (place of birth, second filiation, address), kept with the
 * attendance. */
async function readFormsV1(
  db: GradebookPostgresReadPortV1,
  year: number,
  enrollments: readonly string[],
): Promise<Map<string, Row>> {
  if (!enrollments.length) return new Map();
  const rows = await db.query<Row>(
    `SELECT enrollment_hash,profile_json FROM attendance.student_report_profile_v2
    WHERE academic_year=$1 AND enrollment_hash IN (SELECT jsonb_array_elements_text($2::text::jsonb))`,
    [year, JSON.stringify(enrollments)],
  );
  return new Map(
    rows.flatMap((row) => {
      // The database port gives a JSON column as text.
      const form: unknown =
        typeof row.profile_json === 'string' ? JSON.parse(row.profile_json) : row.profile_json;
      return form !== null && typeof form === 'object'
        ? [[String(row.enrollment_hash), form as Row] as const]
        : [];
    }),
  );
}

type FrequencyV1 = Pick<StudentYearsV2, 'schoolDays'> & {
  readonly years: Map<number, StudentYearV2>;
};
/** How many classes have their attendance read at the same time, whoever asks and from whatever
 * page: the database stops instead of slowing down past that (on 13/12/2026 the school took 14 s
 * two classes at a time and 52 s three at a time; at 21:43 that day four at once, from two pages,
 * held every reading of the database, the Portal's too, for three minutes). */
export const ATTENDANCE_TURNS_V1 = 2;
/** The longest a class waits for its turn; then it is read all the same, never left without its
 * attendance. Well under the 30 s the page gives a reading of sheets (PERFORMANCE_READ_TIMEOUT_V1),
 * with time left for the reading itself. */
export const ATTENDANCE_TURN_WAIT_MS_V1 = 15_000;
const ATTENDANCE_TURN_SQL_V1 = `SELECT CASE ${Array.from(
  { length: ATTENDANCE_TURNS_V1 },
  (_, turn) =>
    `WHEN pg_try_advisory_xact_lock(hashtextextended('student-records-attendance-turn-v1',${turn})) THEN 1`,
).join(' ')} ELSE 0 END AS taken`;
/**
 * One of the attendance's turns, held until the reading's transaction ends. Asked for again a
 * moment later while every one is taken, without a lock waiting (a lock that waits would end with
 * the connection's lock_timeout, and the attendance with it).
 */
export async function takeAttendanceTurnV1(
  db: GradebookPostgresReadPortV1,
  pause: (ms: number) => Promise<void> = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  now: () => number = Date.now,
): Promise<boolean> {
  const until = now() + ATTENDANCE_TURN_WAIT_MS_V1;
  for (;;) {
    // A number, not a boolean: the database port gives a boolean as 1 or 0.
    if (Number((await db.query<Row>(ATTENDANCE_TURN_SQL_V1, []))[0]?.taken) === 1) return true;
    if (now() >= until) return false;
    await pause(200);
  }
}

/** The tables the attendance of the Ficha is made of: the diary's, the Portal's calendar and terms,
 * the students of the class and the Conciliação's evidence. None of the grades: a mark that
 * changes keeps the attendance as it was. */
const FREQUENCY_TABLES_V1 = {
  gradebook: [
    'aluno',
    'vinculo',
    'student_report_class_v1',
    'student_source_link_v1',
    'student_source_observation_v1',
    'student_source_record_v1',
  ],
  attendance: [
    'batch_v2',
    'class_state_v2',
    'conflict_v2',
    'coverage_v2',
    'occurrence_v2',
    'origin_v2',
    'schedule_version_v2',
    'source_row_v2',
  ],
  student_portal: ['setting', 'school_calendar_v1'],
} as const;
/** The stamp of those tables (as STAMP_SQL_V1 counts them, with its shortcut) and the school's
 * today, which the attendance also depends on (today never counts). */
const FREQUENCY_STAMP_SQL_V1 = `SELECT COALESCE(sum(n_tup_ins + n_tup_upd + n_tup_del), 0)::text AS stamp,
  (clock_timestamp() AT TIME ZONE '${SCHOOL_TIME_ZONE_V1}')::date::text AS today
  FROM pg_stat_user_tables WHERE ${Object.entries(FREQUENCY_TABLES_V1)
    .map(
      ([schema, tables]) => `(schemaname = '${schema}' AND relname IN ('${tables.join("','")}'))`,
    )
    .join(' OR ')}`;
/** The attendance of each class as last calculated, with what it was calculated from and when, in
 * this server's memory only (never stored): read again when any of its tables changed, the terms
 * are others, the day turned or it is older than FREQUENCY_KEPT_MS_V1. One per class, and one of its
 * month alone; the least recent goes past the limit. */
const FREQUENCY_KEPT_V1 = new Map<
  string,
  { readonly from: string; readonly at: number; readonly value: FrequencyV1 }
>();
const FREQUENCY_KEPT_LIMIT_V1 = 64;
/** However quiet the tables, a calculation is made again after this: whatever the stamp may miss
 * stays at most this long. */
const FREQUENCY_KEPT_MS_V1 = 5 * 60_000;
/** Nothing of the attendance kept any more (tests start from nothing). */
export function forgetKeptFrequencyV1(): void {
  FREQUENCY_KEPT_V1.clear();
}
/**
 * The attendance of the class: what this server calculated is given again while nothing it is
 * made of changed. The stamp is read before the attendance, so what is kept is at least as new as
 * the stamp it is kept with. shortcut: the stamp is the database's statistics, which reach a
 * write within seconds of its commit; for those seconds the attendance kept may not have it yet,
 * as the page's memory (BN-DEC-074). A stamp that tells nothing ("0") keeps nothing.
 */
export async function readKeptFrequencyV1(
  db: GradebookPostgresReadPortV1,
  year: number,
  classId: number,
  dates: TermRangesV2 | Promise<TermRangesV2>,
  {
    since,
    now = Date.now,
  }: {
    /** The day to begin at, for whoever does not need the whole year. */
    readonly since?: string;
    readonly now?: () => number;
  } = {},
): Promise<FrequencyV1> {
  const row = (await db.query<Row>(FREQUENCY_STAMP_SQL_V1, []))[0];
  const terms = await dates;
  const stamp = stampOfV1(row?.stamp);
  const today = typeof row?.today === 'string' ? row.today : '';
  if (stamp === '0' || !today) return readFrequencyV1(db, year, classId, terms, since);
  const at = [year, classId, since].join(':');
  const from = JSON.stringify([today, stamp, terms]);
  const kept = FREQUENCY_KEPT_V1.get(at);
  if (kept?.from === from && now() - kept.at < FREQUENCY_KEPT_MS_V1) return kept.value;
  const value = await readFrequencyV1(db, year, classId, terms, since);
  FREQUENCY_KEPT_V1.delete(at);
  FREQUENCY_KEPT_V1.set(at, { from, at: now(), value });
  const oldest =
    FREQUENCY_KEPT_V1.size > FREQUENCY_KEPT_LIMIT_V1 ? FREQUENCY_KEPT_V1.keys().next() : null;
  if (oldest && !oldest.done) FREQUENCY_KEPT_V1.delete(oldest.value);
  return value;
}

/** The attendance of the year of the students of the class, as the Portal counts it. */
async function readFrequencyV1(
  db: GradebookPostgresReadPortV1,
  year: number,
  classId: number,
  terms: TermRangesV2,
  since: string | undefined,
): Promise<FrequencyV1> {
  const years = new Map<number, StudentYearV2>();
  await takeAttendanceTurnV1(db);
  const query = parameters();
  const students = await db.query<Row>(
    `SELECT a.id,a.student_uid::text AS student_uid FROM gradebook.vinculo v
    JOIN gradebook.aluno a ON a.id=v.aluno_id
    WHERE v.ano=${query.param(year)} AND v.turma_id=${query.param(classId)} AND a.student_uid IS NOT NULL`,
    query.values,
  );
  const read = await readStudentYearsV2(
    db,
    year,
    classId,
    students.map((row) => String(row.student_uid)),
    terms,
    since,
  );
  for (const row of students) {
    const found = read.years.get(String(row.student_uid));
    if (found) years.set(Number(row.id), found);
  }
  return { schoolDays: read.schoolDays, years };
}

/** The disciplinary records of who is in the class, newest first, by student; null while the
 * collector never read the year. As the Portal shows them to the family: only what the Smecel still
 * has and whose link to the student still holds in the Conciliação (attendance 0018). */
async function readIncidentsV1(
  db: GradebookPostgresReadPortV1,
  year: number,
  classId: number,
  withUnlinked: boolean,
): Promise<{
  readonly students: ReadonlyMap<number, readonly StudentIncidentV1[]>;
  readonly unlinked?: readonly number[];
} | null> {
  const known = await db.query<Row>(
    'SELECT academic_year FROM attendance.incident_state_v2 WHERE academic_year=$1',
    [year],
  );
  if (!known.length) return null;
  const rows = await db.query<Row>(
    `SELECT a.id,v.kind,v.occurred_on::text AS occurred_on,v.leave_days,v.description
    FROM gradebook.vinculo b
    JOIN gradebook.aluno a ON a.ano=b.ano AND a.id=b.aluno_id
    JOIN attendance.incident_v2 i ON i.academic_year=b.ano AND i.student_uid=a.student_uid
    JOIN attendance.incident_version_v2 v ON v.id=i.current_version_id
    WHERE b.ano=$1 AND b.turma_id=$2 AND b.situacao IS DISTINCT FROM 6 AND i.removed_at IS NULL
      AND gradebook.reconciliation_evidence_valid_v2(i.academic_year,i.student_uid,i.class_id,i.source_ids_json,i.observation_ids_json)
    ORDER BY a.id,v.occurred_on DESC,i.first_seen_at DESC,v.id`,
    [year, classId],
  );
  const students = new Map<number, StudentIncidentV1[]>();
  for (const row of rows) {
    const id = Number(row.id);
    const incidents = students.get(id) ?? [];
    incidents.push({
      kind: String(row.kind),
      date: String(row.occurred_on),
      days: row.leave_days === null ? null : Number(row.leave_days),
      description: String(row.description),
    });
    students.set(id, incidents);
  }
  if (!withUnlinked) return { students };
  // Who has records the Smecel could not tie to them: no link of theirs in the Conciliação, or a
  // record whose link no longer holds (left out above).
  // shortcut: a record the collector tied to nobody is not counted for anyone, since most often it is
  // of someone outside the Relação; telling a name it could not match apart needs the collector to
  // keep the Centro class of such a record.
  const unlinked = await db.query<Row>(
    `SELECT a.id FROM gradebook.vinculo b
    JOIN gradebook.aluno a ON a.ano=b.ano AND a.id=b.aluno_id
    WHERE b.ano=$1 AND b.turma_id=$2 AND b.situacao IS DISTINCT FROM 6
      AND (NOT EXISTS(SELECT 1 FROM gradebook.student_source_link_v1 l
          JOIN gradebook.student_source_record_v1 r ON r.id=l.source_id AND r.academic_year=l.academic_year
          WHERE l.academic_year=b.ano AND l.student_uid=a.student_uid
            AND NOT l.review_required AND NOT r.review_required)
        OR EXISTS(SELECT 1 FROM attendance.incident_v2 i
          WHERE i.academic_year=b.ano AND i.student_uid=a.student_uid AND i.removed_at IS NULL
            AND gradebook.reconciliation_evidence_valid_v2(i.academic_year,i.student_uid,i.class_id,i.source_ids_json,i.observation_ids_json) IS NOT TRUE))
    ORDER BY a.id`,
    [year, classId],
  );
  return { students, unlinked: unlinked.map((row) => Number(row.id)) };
}

type MatrixRowV1 = Extract<
  Awaited<ReturnType<typeof readRelationalPerformanceV2>>,
  { operation: 'matrix' }
>['rows'][number];

/** The situation the Ficha and the Boletim give: the Conselho's decision, else the year's result,
 * else the enrolment. */
const situationOfV1 = (row: MatrixRowV1): string =>
  row.formalCouncilDecision?.label ??
  calculatedAnnualLabelV2(row.calculatedAnnual) ??
  row.student.statusLabel.toUpperCase();

/** The class as the grades' reading gives it; its name is optional only for pages of before. */
const classGroupV1 = ({
  id,
  label,
  name = label,
}: {
  id: number;
  label: string;
  name?: string;
}) => ({
  id,
  label,
  name,
});

/** One read-only snapshot, with the stamp taken before the data: whatever is written while it is
 * read makes the next stamp differ. */
async function snapshotStampsV1(db: GradebookPostgresWritePortV1): Promise<StampsV1> {
  await db.executeNative('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY', []);
  return stampsV1(db);
}
/** The reading of the marks the Ficha and the rosters take their situations from. */
const annualMatrixV1 = (year: number, classId: number) => ({
  transportVersion: 2 as const,
  operation: 'matrix' as const,
  year,
  classId,
  period: 'annual' as const,
  mode: 'regular' as const,
  councilTotal: true as const,
  statuses: [...ALL_STATUSES],
});

/** The class and its year's marks, in one snapshot with their stamp. */
async function readGradesV1(
  db: GradebookPostgresWritePortV1,
  year: number,
  classId: number,
  collect?: (value: ReadonlyMap<number, readonly PerformanceProjectionV2[]>) => void,
) {
  const stamps = await snapshotStampsV1(db);
  const performance = await readRelationalPerformanceV2(
    db,
    annualMatrixV1(year, classId),
    collect ? { collect } : undefined,
  );
  if (performance.state !== 'ready')
    return performance.state === 'scope-too-large' || performance.state === 'not-found'
      ? performance.state
      : ('unavailable' as const);
  if (performance.operation !== 'matrix') return 'unavailable' as const;
  return { performance, stamps };
}

/** Who the students of a class are and their situations, from its marks. */
const rosterOfV1 = (matrix: {
  readonly classGroup: Parameters<typeof classGroupV1>[0];
  readonly rows: readonly MatrixRowV1[];
}) => ({
  classGroup: classGroupV1(matrix.classGroup),
  students: matrix.rows.map((row) => ({
    id: row.student.id,
    name: row.student.name,
    situation: situationOfV1(row),
  })),
});

export function createStudentRecordsV1(database: GradebookPostgresWritePortV1) {
  return {
    async execute(input: unknown): Promise<StudentRecordsResponseV1> {
      const parsed = studentRecordsRequestSchemaV1.safeParse(input);
      if (!parsed.success) return fail('invalid-request');
      const transactional = transactionalDatabaseV1(database);
      if (!transactional) return fail('unavailable');
      const { year, classId } = parsed.data;
      const terms = apartV1<TermRangesV2>(transactional, 'terms', [], (db) =>
        readTermRangesV2(db, year),
      );
      // Three readings at once, each in its own transaction: the grades; the Smecel report and the
      // enrolment form it points to; the attendance, with the terms' dates.
      const [read, [profiles, forms], frequency] = await Promise.all([
        transactional.transaction(async (db) => {
          const projections = new Map<number, readonly PerformanceProjectionV2[]>();
          const grades = await readGradesV1(db, year, classId, (value) => {
            for (const [studentId, items] of value) projections.set(studentId, items);
          });
          return typeof grades === 'string' ? grades : { ...grades, projections };
        }),
        (async () => {
          const known = await apartV1(
            transactional,
            'profiles',
            new Map<number, ProfileV1 & { readonly enrollment: string }>(),
            (db) => readProfilesV1(db, year, classId),
          );
          const filled = await apartV1(transactional, 'forms', new Map<string, Row>(), (db) =>
            readFormsV1(
              db,
              year,
              [...known.values()].map((profile) => profile.enrollment),
            ),
          );
          return [known, filled] as const;
        })(),
        apartV1<FrequencyV1>(
          transactional,
          'frequency',
          { schoolDays: null, years: new Map() },
          // The terms' dates are the Portal's: read apart, so that without them (or without the
          // leave to read them) the attendance still goes out, with the terms' absences blank; and
          // at the same time, so that it does not wait for them to begin.
          (db) => readKeptFrequencyV1(db, year, classId, terms),
        ),
      ]);
      if (typeof read === 'string') return fail(read);
      const { context } = read.performance;
      const response: StudentRecordsResponseV1 = {
        contractVersion: 1,
        state: 'ready',
        year,
        stamp: read.stamps.stamp,
        ...(parsed.data.grades ? { grades: read.stamps.grades } : {}),
        classGroup: classGroupV1(read.performance.classGroup),
        // The least that passes a term: the year's minimum in proportion to the term's maximum.
        regime: context.terms.map(({ maximumMilli }) => ({
          maximumMilli,
          minimumMilli: passingMarkMilliV1(maximumMilli, context),
        })),
        schoolDays: frequency.schoolDays,
        students: read.performance.rows.map((row) => {
          const known = profiles.get(row.student.id);
          const form = known ? forms.get(known.enrollment) : undefined;
          const second = words(form?.filiation2);
          const councilTotals = parsed.data.councilTotals
            ? row.cells.flatMap(({ offerId, councilTotalMilli }) =>
                councilTotalMilli === undefined ? [] : [{ offerId, valueMilli: councilTotalMilli }],
              )
            : [];
          return {
            id: row.student.id,
            name: row.student.name,
            number: row.student.number,
            situation: situationOfV1(row),
            enrollment: enrollmentV1(row.student.status, row.student.statusLabel),
            components: councilComponentsV3(
              read.performance.offers,
              read.projections.get(row.student.id) ?? [],
            ),
            ...(councilTotals.length ? { councilTotals } : {}),
            profile: known
              ? {
                  birthDate: known.birthDate,
                  birthPlace: form
                    ? joined([words(form.birthCity), words(form.birthState)], ' - ')
                    : null,
                  filiation: second ? [...known.filiation, second] : known.filiation,
                  address: form ? addressV1(form) : null,
                }
              : null,
            frequency: frequency.years.get(row.student.id) ?? null,
          };
        }),
      };
      const checked = studentRecordsResponseSchemaV1.parse(response);
      if (!studentRecordsResponseMatchesV1(parsed.data, checked))
        throw new Error('inconsistent-student-records-response');
      return checked;
    },
    /** The roster (the lists and the year's summary): who the students are and their situations,
     * from the grades alone, without the rest of the Ficha, in a fraction of its time. */
    async roster(input: unknown): Promise<StudentRecordsRosterResponseV1> {
      const parsed = studentRecordsRosterRequestSchemaV1.safeParse(input);
      if (!parsed.success) return { contractVersion: 1, state: 'invalid-request' };
      const transactional = transactionalDatabaseV1(database);
      if (!transactional) return { contractVersion: 1, state: 'unavailable' };
      const { year, classId } = parsed.data;
      const grades = await transactional.transaction((db) => readGradesV1(db, year, classId));
      if (typeof grades === 'string') return { contractVersion: 1, state: grades };
      return studentRecordsRosterResponseSchemaV1.parse({
        contractVersion: 1,
        state: 'roster',
        year,
        // Nothing of the attendance is in it: written all through a school day, it would read it
        // again for nothing.
        stamp: grades.stamps.grades,
        ...rosterOfV1(grades.performance),
      });
    },
    /** Every class's roster in one reading of the year, each as its own reading gives it: the list of
     * the whole school, which class by class took a transaction for each one. */
    async rosters(input: unknown): Promise<StudentRecordsRostersResponseV1> {
      const parsed = studentRecordsRostersRequestSchemaV1.safeParse(input);
      if (!parsed.success) return { contractVersion: 1, state: 'invalid-request' };
      const transactional = transactionalDatabaseV1(database);
      if (!transactional) return { contractVersion: 1, state: 'unavailable' };
      const { year } = parsed.data;
      return transactional.transaction(async (db) => {
        const { grades: stamp } = await snapshotStampsV1(db);
        const school = await readRelationalPerformanceYearV2(db, year);
        if (typeof school === 'string') return { contractVersion: 1, state: school };
        const classes = [];
        for (const classId of school.classIds) {
          const matrix = await school.matrix(annualMatrixV1(year, classId));
          if (matrix.state === 'ready' && matrix.operation === 'matrix')
            classes.push(rosterOfV1(matrix));
        }
        return studentRecordsRostersResponseSchemaV1.parse({
          contractVersion: 1,
          state: 'rosters',
          year,
          stamp,
          classes,
        });
      });
    },
    /** The disciplinary records, for the Conselho's phones: apart from the sheets, which never carry
     * them. 'not-found' while the collector never read the year, so nobody is told "none". */
    async incidents(input: unknown): Promise<StudentIncidentsResponseV1> {
      const parsed = studentIncidentsRequestSchemaV1.safeParse(input);
      if (!parsed.success) return { contractVersion: 1, state: 'invalid-request' };
      const transactional = transactionalDatabaseV1(database);
      if (!transactional) return { contractVersion: 1, state: 'unavailable' };
      const { year, classId } = parsed.data;
      const read = await apartV1<Awaited<ReturnType<typeof readIncidentsV1>> | 'failed'>(
        transactional,
        'incidents',
        'failed',
        (db) => readIncidentsV1(db, year, classId, parsed.data.unlinked === true),
      );
      if (read === 'failed') return { contractVersion: 1, state: 'unavailable' };
      if (read === null) return { contractVersion: 1, state: 'not-found' };
      return studentIncidentsResponseSchemaV1.parse({
        contractVersion: 1,
        state: 'incidents',
        year,
        classId,
        students: [...read.students].map(([id, incidents]) => ({ id, incidents })),
        ...(read.unlinked ? { unlinked: read.unlinked } : {}),
      });
    },
    /** Only the stamp: what the screen asks before reading the classes again. */
    async stamp(input: unknown): Promise<StudentRecordsStampResponseV1> {
      if (!studentRecordsStampRequestSchemaV1.safeParse(input).success)
        return { contractVersion: 1, state: 'invalid-request' };
      const transactional = transactionalDatabaseV1(database);
      if (!transactional) return { contractVersion: 1, state: 'unavailable' };
      // In a transaction, so that no pool or cache answers it with an older value.
      const stamps = await transactional.transaction(async (db) => {
        await db.executeNative('SET TRANSACTION READ ONLY', []);
        return stampsV1(db);
      });
      return { contractVersion: 1, state: 'stamp', ...stamps };
    },
  };
}
