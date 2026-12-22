/**
 * From 2027 on the Smecel report is the school's roster: it opens the year and creates its classes,
 * its students and their numbers. Up to 2026 the roster is the Relação, which the report completes.
 */
const FIRST_REPORT_YEAR_V1 = 2027;

export function isReportYearV1(year: number): boolean {
  return year >= FIRST_REPORT_YEAR_V1;
}
