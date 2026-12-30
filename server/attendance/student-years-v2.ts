import { yearDaysV1 } from '../../shared/attendance-contracts/frequency-days-v1';
import { z } from 'zod';
import type { FrequencySummaryV2 } from '../../shared/attendance-contracts/frequency-v2';
import { officialSubjectV1 } from '../../shared/student-portal-contracts/official-subjects-v1';
import {
  schoolCalendarDaysV1,
  schoolDaysOfV1,
} from '../../shared/student-portal-contracts/school-calendar-v1';
import { schoolIsoDateV1 } from '../../shared/locale-format-v1';
import { SCHOOL_TIME_ZONE_V1 } from '../../shared/school-time-zone-v1';
import type { GradebookPostgresReadPortV1 } from '../gradebook/persistence/postgres/postgres-database-v1';
import { createGradebookPostgresParametersV1 as parameters } from '../gradebook/persistence/postgres/postgres-parameters-v1';
import { portalFrequencyYearV2, type PortalFrequencyYearReadV2 } from './service-v2';

type Row = Record<string, unknown>;
/** A student's school year so far: lessons, absences and the absences of each month (January to
 * December; null for a month with no lesson, not reached or not known in full). */
export type StudentYearV2 = {
  /** The year day by day, one letter a day (yearDaysV1), for the Conselho's phones. */
  readonly days: { readonly first: string; readonly days: string } | null;
  readonly lessons: number;
  readonly absences: number;
  readonly months: (number | null)[];
  /** The absences of each term, first to third; null for a term not started, with its dates not
   * marked or with a month not known in full. */
  readonly terms: (number | null)[];
  /** The subjects of the class's current timetable, by their official names: the absences of each
   * month whose every absence has its subject (null otherwise), and the year's absences once
   * every month is given. */
  readonly subjects: {
    readonly subject: string;
    readonly months: (number | null)[];
    readonly absences: number | null;
  }[];
};
/** The first and last school day of each term of the year, first to third; null where the Portal's
 * calendar has a date of it not marked. */
export type TermRangesV2 = readonly ({ readonly from: string; readonly to: string } | null)[];
/** Each term's start, the date it starts at when that one is not marked (the previous term's end,
 * as the Portal's `periodStartV1`), and its end. */
const TERM_DATES_V2 = [
  ['yearStartsAt', 'yearStartsAt', 't1EndsAt'],
  ['t2StartsAt', 't1EndsAt', 't2EndsAt'],
  ['t3StartsAt', 't2EndsAt', 't3EndsAt'],
] as const;
/**
 * The terms as the school marked them in the Portal's calendar ("Datas principais"): a start is
 * its day's first moment, an end the first moment of the day after its last day. Read in a
 * transaction of its own: the ADM's role reads that one row only after attendance 0036.
 */
export async function readTermRangesV2(
  db: GradebookPostgresReadPortV1,
  year: number,
): Promise<TermRangesV2> {
  const query = parameters();
  const rows = await db.query<Row>(
    `SELECT value_json FROM student_portal.setting
     WHERE scope_kind='school' AND field_key='calendar' AND academic_year=${query.param(year)}`,
    query.values,
  );
  // The database port gives a JSON column as text.
  const stored: unknown = rows[0]?.value_json;
  const calendar = (typeof stored === 'string' ? JSON.parse(stored) : stored) as Row | null;
  const day = (key: string, end: boolean) => {
    const instant = Date.parse(String(calendar?.[key]));
    return Number.isNaN(instant) ? null : schoolIsoDateV1(new Date(instant - Number(end)));
  };
  return TERM_DATES_V2.map(([start, otherwise, end]) => {
    const from = day(start, false) ?? day(otherwise, false);
    const to = day(end, true);
    return from && to ? { from, to } : null;
  });
}
/** The absences of each term, from the months the Portal's count gave (the same days and marks). */
function termsOfV2(
  months: readonly FrequencySummaryV2[],
  today: string,
  terms: TermRangesV2,
): (number | null)[] {
  return [0, 1, 2].map((index) => {
    const term = terms[index];
    if (!term || term.from >= today) return null;
    const within = (date: string) => date < today && date >= term.from && date <= term.to;
    let absences = 0;
    for (const month of months) {
      if (!month.days?.some((day) => within(day.date))) continue;
      if (month.absences === null) return null;
      absences += month.marks.filter((mark) => mark.mark === 'X' && within(mark.date)).length;
    }
    return absences;
  });
}
/** What the Ficha prints of the attendance: the calendar's school days and each student's year. */
export type StudentYearsV2 = {
  readonly schoolDays: number | null;
  readonly years: Map<string, StudentYearV2>;
};

/** The class's weekly grid: the subject of each weekday and position. */
type GridV2 = ReadonlyMap<string, string>;
const lessonsV2 = z
  .array(
    z.object({
      weekday: z.number().int().min(1).max(5),
      slot: z.number().int().min(1).max(6),
      subject: z.string().min(1).max(120),
    }),
  )
  .max(30);
/**
 * The class's current grid, the last one read. It names the lessons of the whole year, the months
 * before its reading too (owner decision of 06/12/2026, BN-DEC-058): the Ficha does not follow the
 * grids the class had before. The Portal's rule (attendance 0020) is its own and stays.
 */
function gridOfV2(stored: unknown): GridV2 {
  // The database port gives a JSON column as text. A grid that does not read as one names no
  // lesson; the rest of the attendance still goes out.
  const lessons = lessonsV2.safeParse(typeof stored === 'string' ? JSON.parse(stored) : stored);
  return new Map(
    (lessons.data ?? []).map((lesson) => [
      `${lesson.weekday}:${lesson.slot}`,
      officialSubjectV1(lesson.subject),
    ]),
  );
}
/** The subject of a lesson by the class's grid; null when the grid does not say it (a day the
 * student had lessons in another class, a Saturday, a position the grid leaves free). */
function subjectAtV2(
  grid: GridV2,
  elsewhere: ReadonlySet<string>,
  date: string,
  slot: number,
): string | null {
  if (elsewhere.has(date)) return null;
  const weekday = new Date(date + 'T12:00:00Z').getUTCDay();
  return grid.get(`${weekday}:${slot}`) ?? null;
}
/** Whether a day's row has lessons; the database port gives its positions as text. */
function hasLessonsV2(slots: unknown): boolean {
  const list: unknown = typeof slots === 'string' ? JSON.parse(slots) : slots;
  return Array.isArray(list) && list.length > 0;
}
type TallyV2 = { months: (number | null)[]; absences: number };
/** One month's absences into the tally, when every one of them has its subject; says whether. */
function monthBySubjectV2(
  tally: ReadonlyMap<string, TallyV2>,
  month: FrequencySummaryV2,
  today: string,
  subjectAt: (date: string, slot: number) => string | null,
): boolean {
  const absent = month.marks
    .filter((mark) => mark.mark === 'X' && mark.date < today)
    .map((mark) => tally.get(subjectAt(mark.date, mark.slot) ?? ''));
  if (absent.includes(undefined)) return false;
  const index = Number(month.month.slice(5)) - 1;
  for (const entry of tally.values()) entry.months[index] = 0;
  for (const entry of absent) {
    entry!.months[index]! += 1;
    entry!.absences += 1;
  }
  return true;
}
/**
 * The absences by subject, from the months the Portal's count gave (the same days and marks). A
 * month is given only when every absence of it has its subject, so its subjects always add up to
 * the month's absences; the year when every month is given.
 */
function subjectsOfV2(
  months: readonly FrequencySummaryV2[],
  today: string,
  grid: GridV2,
  elsewhere: ReadonlySet<string>,
): StudentYearV2['subjects'] {
  const names = [...new Set(grid.values())];
  const table = new Map(
    names.map((name): [string, TallyV2] => [
      name,
      { months: Array.from({ length: 12 }, () => null), absences: 0 },
    ]),
  );
  let whole = true;
  for (const month of months) {
    if (!month.days?.some((day) => day.date < today)) continue;
    // Only a month counted in full is given by subject.
    whole =
      month.absences !== null &&
      monthBySubjectV2(table, month, today, (date, slot) =>
        subjectAtV2(grid, elsewhere, date, slot),
      ) &&
      whole;
  }
  return names.map((subject) => {
    const tally = table.get(subject)!;
    return { subject, months: tally.months, absences: whole ? tally.absences : null };
  });
}

/** The students asked for, as a set the statements below read from their first parameter; the second is
 * the school year. */
const STUDENTS_V2 = '(SELECT value::uuid FROM jsonb_array_elements_text($1::text::jsonb))';
const EVIDENCE_V2 =
  'gradebook.reconciliation_evidence_valid_v2(k.academic_year,k.student_uid,k.class_id,k.source_ids_json,k.observation_ids_json)';
/** The evidence of each row, found by the student first: the equality on the student's text (the
 * same as IS NOT DISTINCT FROM for a uuid) is what the database can join on. Without it, each row
 * was compared with the evidence of every student of the class (measured on 14/12/2026: 100 to 240
 * thousand comparisons and 0,8 to 1,2 s a class, against 0,07 to 0,09 s, the same rows). */
const SAME_EVIDENCE_V2 = (alias: string) =>
  `v.academic_year=${alias}.academic_year AND v.class_id=${alias}.class_id
   AND coalesce(v.student_uid::text,'')=coalesce(${alias}.student_uid::text,'')
   AND v.student_uid IS NOT DISTINCT FROM ${alias}.student_uid
   AND v.source_ids_json IS NOT DISTINCT FROM ${alias}.source_ids_json
   AND v.observation_ids_json IS NOT DISTINCT FROM ${alias}.observation_ids_json`;
/** The marks and the lesson days of read_portal_frequency_v4 (attendance 0033), for several
 * students at once and without the Portal's session: the same rows, each with its student. The
 * latest reading of a day is chosen for each student, as the Portal chooses it for the one it
 * reads: a record of the diary that once was another student's never hides this one's day. Both take
 * the day to begin at, when only what came after it matters. */
const sinceV2 = (date: string, since: string | undefined) =>
  since === undefined ? '' : ` AND ${date}>=$3::date`;
const originsV2 = (since?: string) => `WITH r AS MATERIALIZED (
  SELECT o.student_uid AS owner,o.id,o.date,o.slot,o.shift,o.mark,c.id AS cid,b.source_class_label,b.id AS bid,
    b.observed_at,b.received_at,cs.last_batch_id,cs.last_observed_at,cs.last_received_at,
    b.academic_year,s.student_uid,b.class_id,s.source_ids_json,s.observation_ids_json
  FROM attendance.occurrence_v2 o JOIN attendance.origin_v2 p ON p.occurrence_id=o.id
  JOIN attendance.source_row_v2 s ON s.batch_id=p.batch_id AND s.record_key=p.record_key
  JOIN attendance.batch_v2 b ON b.id=p.batch_id
  LEFT JOIN attendance.class_state_v2 cs ON cs.academic_year=b.academic_year AND cs.class_id=b.class_id
  LEFT JOIN attendance.conflict_v2 c ON c.occurrence_id=o.id AND c.state='open'
  WHERE o.academic_year=$2 AND o.student_uid IN ${STUDENTS_V2}${sinceV2('o.date', since)}),
 k AS MATERIALIZED (SELECT DISTINCT academic_year,student_uid,class_id,source_ids_json,observation_ids_json FROM r),
 v AS MATERIALIZED (SELECT k.*,${EVIDENCE_V2} AS ok FROM k)
 SELECT r.owner::text AS owner,r.id::text AS occurrence_id,r.date::text AS date,r.slot,r.shift,r.mark,
   r.cid::text AS conflict_id,r.source_class_label,
   max(CASE WHEN r.last_batch_id=r.bid THEN r.last_observed_at ELSE r.observed_at END)::text AS observed_at,
   max(CASE WHEN r.last_batch_id=r.bid THEN r.last_received_at ELSE r.received_at END)::text AS received_at,
   bool_and(v.ok) AS mapping_valid
 FROM r JOIN v ON ${SAME_EVIDENCE_V2('r')}
 GROUP BY r.owner,r.id,r.date,r.slot,r.shift,r.mark,r.cid,r.source_class_label
 ORDER BY r.date,r.shift,r.slot,r.source_class_label`;
const daysV2 = (since?: string) => `WITH latest AS MATERIALIZED (
  SELECT DISTINCT ON(s.student_uid,b.class_id,c.record_key,c.date) c.date,b.shift,c.slots_json,c.complete,c.pending_json,
    b.academic_year,s.student_uid,b.class_id,s.source_ids_json,s.observation_ids_json
  FROM attendance.coverage_v2 c JOIN attendance.batch_v2 b ON b.id=c.batch_id
  JOIN attendance.source_row_v2 s ON s.batch_id=c.batch_id AND s.record_key=c.record_key
  WHERE b.academic_year=$2 AND s.student_uid IN ${STUDENTS_V2}${sinceV2('c.date', since)}
  ORDER BY s.student_uid,b.class_id,c.record_key,c.date,b.received_at DESC,b.id DESC),
 k AS MATERIALIZED (SELECT DISTINCT academic_year,student_uid,class_id,source_ids_json,observation_ids_json FROM latest),
 v AS MATERIALIZED (SELECT k.*,${EVIDENCE_V2} AS ok FROM k)
 SELECT l.student_uid::text AS owner,l.date::text AS date,l.shift,l.slots_json,l.complete,l.pending_json,l.class_id
 FROM latest l JOIN v ON ${SAME_EVIDENCE_V2('l')} WHERE v.ok ORDER BY l.date,l.shift`;

/**
 * The school year so far of several students, counted as the Portal counts each one's
 * (portalFrequencyYearV2, with the school's calendar and today never counting): what the Ficha
 * prints, with the absences of each subject of the class's timetable. A student with no lesson, or
 * with a month not known in full, has no entry. With `since`, only what there is from that day on: a
 * month alone is a tenth of the reading (measured on 29/12/2026: 9 ms a class, against 78).
 */
export async function readStudentYearsV2(
  db: GradebookPostgresReadPortV1,
  year: number,
  classId: number,
  studentUids: readonly string[],
  terms: TermRangesV2 = [],
  since?: string,
): Promise<StudentYearsV2> {
  const years = new Map<string, StudentYearV2>();
  if (!studentUids.length) return { schoolDays: null, years };
  const asked = [JSON.stringify(studentUids), year, ...(since === undefined ? [] : [since])];
  const query = parameters();
  const [origins, days, [school]] = [
    await db.query<Row>(originsV2(since), asked),
    await db.query<Row>(daysV2(since), asked),
    // The school's today, in the school's own zone, as the Portal's reader takes it; its calendar (a
    // draft, with no first day in force, counts nothing); and the class's timetable. One statement:
    // each one costs its own round trips to the database.
    await db.query<Row>(
      `SELECT (clock_timestamp() AT TIME ZONE '${SCHOOL_TIME_ZONE_V1}')::date::text AS today,
        (SELECT days_json FROM student_portal.school_calendar_v1
          WHERE academic_year=${query.param(year)} AND starts_on IS NOT NULL) AS days_json,
        (SELECT lessons_json FROM attendance.schedule_version_v2
          WHERE academic_year=${query.param(year)} AND class_id=${query.param(classId)}
          ORDER BY observed_at DESC,received_at DESC LIMIT 1) AS lessons_json`,
      query.values,
    ),
  ];
  const grid = gridOfV2(school!.lessons_json);
  // The school's calendar marked in the ADM: only its school days count, as in the Portal. The
  // database port gives a JSON column as text.
  const stored: unknown = school!.days_json;
  const marked: unknown = typeof stored === 'string' ? JSON.parse(stored) : stored;
  const schoolDays =
    marked == null ? undefined : new Set(schoolDaysOfV1(schoolCalendarDaysV1.parse(marked)));
  const ofStudent = (rows: readonly Row[], uid: string) =>
    rows.filter((row) => row.owner === uid).map(({ owner: _owner, ...row }) => row);
  for (const uid of studentUids) {
    const read: PortalFrequencyYearReadV2 = {
      origins: ofStudent(origins, uid),
      days: ofStudent(days, uid),
      today: String(school!.today),
      lastReadAt: null,
    };
    const summary = portalFrequencyYearV2(year, read, schoolDays);
    if (!summary.year) continue;
    const months: (number | null)[] = Array.from({ length: 12 }, () => null);
    for (const month of summary.months)
      months[Number(month.month.slice(5)) - 1] = month.absences ?? null;
    const lessonDays = summary.months.flatMap((month) => month.days ?? []);
    const marks = summary.months.flatMap((month) => month.marks);
    const byDate = (a: string, b: string) => a.localeCompare(b);
    const dates = [...(schoolDays ?? new Set(lessonDays.map((day) => day.date)))].sort(byDate);
    // From the student's own first day: the months before they joined the class are not theirs.
    const own = [...lessonDays.map((day) => day.date), ...marks.map((mark) => mark.date)].sort(
      byDate,
    )[0];
    const first = own && dates[0] && own > dates[0] ? own : (dates[0] ?? '');
    years.set(uid, {
      ...summary.year,
      days: yearDaysV1({
        days: lessonDays,
        marks,
        today: read.today,
        schoolDays,
        first,
        last: dates.at(-1) ?? '',
        // The year counts in full here (summary.year), so its last lesson day is the diary's
        // last reading for this student.
        readOn: lessonDays.at(-1)?.date ?? null,
      }),
      months,
      terms: termsOfV2(summary.months, read.today, terms),
      // The class's grid says nothing of a day the student had lessons in another class (a day
      // that class's diary no longer gives the student has no lesson there).
      subjects: subjectsOfV2(
        summary.months,
        read.today,
        grid,
        new Set(
          read.days
            .filter((row) => Number(row.class_id) !== classId && hasLessonsV2(row.slots_json))
            .map((row) => String(row.date)),
        ),
      ),
    });
  }
  return { schoolDays: schoolDays?.size ?? null, years };
}
