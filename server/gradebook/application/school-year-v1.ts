import { SCHOOL_TIME_ZONE_V1 } from '../../../shared/school-time-zone-v1';
import { SCHOOL_DAY_COUNTS_V1 } from '../../../shared/student-portal-contracts/school-calendar-v1';

const COUNTED_KINDS_SQL_V1 = Object.entries(SCHOOL_DAY_COUNTS_V1)
  .filter(([, counts]) => counts)
  .map(([kind]) => `'${kind}'`)
  .join(',');

/** SQL: the day it is at the school. */
export const SCHOOL_TODAY_SQL_V1 = `(now() AT TIME ZONE '${SCHOOL_TIME_ZONE_V1}')::date`;

/** SQL: the first school day of a year in the calendar marked in the ADM; null while it has none. */
export const firstSchoolDaySqlV1 = (year: string) =>
  `(SELECT min((day->>'date')::date) FROM student_portal.school_calendar_v1 calendar
    CROSS JOIN LATERAL jsonb_array_elements(calendar.days_json) day
    WHERE calendar.academic_year=${year} AND day->>'kind' IN (${COUNTED_KINDS_SQL_V1}))`;

/**
 * SQL: the school year in course, the newest one whose classes began. A year opened before that, by
 * the first enrolments, does not take the place of the one before it. Without a calendar a year
 * begins on 1 January.
 */
export const SCHOOL_YEAR_SQL_V1 = `(SELECT max(school_year.ano) FROM gradebook.ano_letivo school_year
  WHERE COALESCE(${firstSchoolDaySqlV1('school_year.ano')},make_date(school_year.ano,1,1))<=${SCHOOL_TODAY_SQL_V1})`;
