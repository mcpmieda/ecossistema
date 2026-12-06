import {
  schoolCalendarDaysV1,
  schoolDaysOfV1,
} from '../../shared/student-portal-contracts/school-calendar-v1';
import { SCHOOL_TIME_ZONE_V1 } from '../../shared/school-time-zone-v1';
import type { GradebookPostgresReadPortV1 } from '../gradebook/persistence/postgres/postgres-database-v1';
import { portalFrequencyYearV2, type PortalFrequencyYearReadV2 } from './service-v2';

type Row = Record<string, unknown>;
/** A student's school year so far: lessons, absences and the absences of each month (January to
 * December; null for a month with no lesson, not reached or not known in full). */
export type StudentYearV2 = {
  readonly lessons: number;
  readonly absences: number;
  readonly months: (number | null)[];
};

/** The students asked for, as a set the statements below read from their first parameter. */
const STUDENTS_V2 = '(SELECT value::uuid FROM jsonb_array_elements_text($1::text::jsonb))';
const EVIDENCE_V2 =
  'gradebook.reconciliation_evidence_valid_v2(k.academic_year,k.student_uid,k.class_id,k.source_ids_json,k.observation_ids_json)';
const SAME_EVIDENCE_V2 = (alias: string) =>
  `v.academic_year=${alias}.academic_year AND v.student_uid IS NOT DISTINCT FROM ${alias}.student_uid
   AND v.class_id=${alias}.class_id AND v.source_ids_json IS NOT DISTINCT FROM ${alias}.source_ids_json
   AND v.observation_ids_json IS NOT DISTINCT FROM ${alias}.observation_ids_json`;
/** The marks and the lesson days of read_portal_frequency_v4 (attendance 0033), for several
 * students at once and without the Portal's session: the same rows, each with its student. The
 * latest reading of a day is chosen for each student, as the Portal chooses it for the one it
 * reads: a record of the diary that once was another student's never hides this one's day. */
const ORIGINS_V2 = `WITH r AS MATERIALIZED (
  SELECT o.student_uid AS owner,o.id,o.date,o.slot,o.shift,o.mark,c.id AS cid,b.source_class_label,b.id AS bid,
    b.observed_at,b.received_at,cs.last_batch_id,cs.last_observed_at,cs.last_received_at,
    b.academic_year,s.student_uid,b.class_id,s.source_ids_json,s.observation_ids_json
  FROM attendance.occurrence_v2 o JOIN attendance.origin_v2 p ON p.occurrence_id=o.id
  JOIN attendance.source_row_v2 s ON s.batch_id=p.batch_id AND s.record_key=p.record_key
  JOIN attendance.batch_v2 b ON b.id=p.batch_id
  LEFT JOIN attendance.class_state_v2 cs ON cs.academic_year=b.academic_year AND cs.class_id=b.class_id
  LEFT JOIN attendance.conflict_v2 c ON c.occurrence_id=o.id AND c.state='open'
  WHERE o.academic_year=2026 AND o.student_uid IN ${STUDENTS_V2}
    AND o.date>=DATE '2026-01-01' AND o.date<DATE '2027-01-01'),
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
const DAYS_V2 = `WITH latest AS MATERIALIZED (
  SELECT DISTINCT ON(s.student_uid,b.class_id,c.record_key,c.date) c.date,b.shift,c.slots_json,c.complete,c.pending_json,
    b.academic_year,s.student_uid,b.class_id,s.source_ids_json,s.observation_ids_json
  FROM attendance.coverage_v2 c JOIN attendance.batch_v2 b ON b.id=c.batch_id
  JOIN attendance.source_row_v2 s ON s.batch_id=c.batch_id AND s.record_key=c.record_key
  WHERE b.academic_year=2026 AND s.student_uid IN ${STUDENTS_V2}
    AND c.date>=DATE '2026-01-01' AND c.date<DATE '2027-01-01'
  ORDER BY s.student_uid,b.class_id,c.record_key,c.date,b.received_at DESC,b.id DESC),
 k AS MATERIALIZED (SELECT DISTINCT academic_year,student_uid,class_id,source_ids_json,observation_ids_json FROM latest),
 v AS MATERIALIZED (SELECT k.*,${EVIDENCE_V2} AS ok FROM k)
 SELECT l.student_uid::text AS owner,l.date::text AS date,l.shift,l.slots_json,l.complete,l.pending_json
 FROM latest l JOIN v ON ${SAME_EVIDENCE_V2('l')} WHERE v.ok ORDER BY l.date,l.shift`;

/**
 * The school year so far of several students, counted as the Portal counts each one's
 * (portalFrequencyYearV2, with the school's calendar and today never counting): what the Ficha
 * prints. A student with no lesson, or with a month not known in full, has no entry. Only 2026.
 */
export async function readStudentYearsV2(
  db: GradebookPostgresReadPortV1,
  studentUids: readonly string[],
): Promise<Map<string, StudentYearV2>> {
  const years = new Map<string, StudentYearV2>();
  if (!studentUids.length) return years;
  const students = JSON.stringify(studentUids);
  const [origins, days, clock, calendar] = [
    await db.query<Row>(ORIGINS_V2, [students]),
    await db.query<Row>(DAYS_V2, [students]),
    // The school's today, in the school's own zone, as the Portal's reader takes it.
    await db.query<Row>('SELECT (clock_timestamp() AT TIME ZONE $1)::date::text AS today', [
      SCHOOL_TIME_ZONE_V1,
    ]),
    await db.query<Row>(
      'SELECT days_json FROM student_portal.school_calendar_v1 WHERE academic_year=2026',
      [],
    ),
  ];
  // The school's calendar marked in the ADM: only its school days count, as in the Portal. The
  // database port gives a JSON column as text.
  const stored: unknown = calendar[0]?.days_json;
  const marked: unknown = typeof stored === 'string' ? JSON.parse(stored) : stored;
  const schoolDays =
    marked == null ? undefined : new Set(schoolDaysOfV1(schoolCalendarDaysV1.parse(marked)));
  const ofStudent = (rows: readonly Row[], uid: string) =>
    rows.filter((row) => row.owner === uid).map(({ owner: _owner, ...row }) => row);
  for (const uid of studentUids) {
    const read: PortalFrequencyYearReadV2 = {
      origins: ofStudent(origins, uid),
      days: ofStudent(days, uid),
      today: String(clock[0]!.today),
      lastReadAt: null,
    };
    const summary = portalFrequencyYearV2(read, schoolDays);
    if (!summary.year) continue;
    const months: (number | null)[] = Array.from({ length: 12 }, () => null);
    for (const month of summary.months)
      months[Number(month.month.slice(5)) - 1] = month.absences ?? null;
    years.set(uid, { ...summary.year, months });
  }
  return years;
}
