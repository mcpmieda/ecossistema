import { SCHOOL_TIME_ZONE_V1 } from '../../../shared/school-time-zone-v1';

/** SQL: the day it is at the school. */
export const SCHOOL_TODAY_SQL_V1 = `(now() AT TIME ZONE '${SCHOOL_TIME_ZONE_V1}')::date`;

/*
 * When a school year begins has one rule, in the database (student_portal.school_year_v1): the
 * first school day of its complete calendar came and it has classes. A year opened before that does
 * not take the place of the one before it, and nothing turns without a calendar.
 */

/** SQL: the school year in course, the newest one that began; null while none has. */
export const SCHOOL_YEAR_SQL_V1 =
  '(SELECT max(academic_year) FROM student_portal.school_year_v1 WHERE started)';

/** SQL: whether the classes of a year began. */
export const schoolYearStartedSqlV1 = (year: string) =>
  `EXISTS(SELECT 1 FROM student_portal.school_year_v1 WHERE academic_year=${year} AND started)`;
