import type { RelationalCouncilStudentV3 } from '../../../../shared/gradebook-contracts/council/relational-council-v3';

export type CouncilComponentV3 = RelationalCouncilStudentV3['components'][number];
export type CouncilGradeV3 = CouncilComponentV3['annual'];

/** The report card always shows the decimal, as the school's does: 18,0. */
const REPORT_MARK_V3 = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 3,
});

/** A grade as the report card writes it, wherever the Banco shows one: 18,0. */
export const reportNumberV3 = (valueMilli: number): string =>
  REPORT_MARK_V3.format(valueMilli / 1000);
/** A mark of the report card: its value, N/C or R/R, and nothing where there is no mark to show. */
export function reportMarkV3(grade: CouncilGradeV3): string {
  if (grade.state === 'no-show') return 'N/C';
  if (grade.state === 'repeat-failure') return 'R/R';
  return grade.valueMilli === null ? '' : reportNumberV3(grade.valueMilli);
}
const NO_GRADE_V3: CouncilGradeV3 = {
  valueMilli: null,
  state: 'not-recorded',
  level: 'not-classified',
};
/** The year's total of a component: with the recovery once it is complete; until then, and
 * when the student did not take it, the total of the marks as they are. There is none while the year
 * is under way. */
export function finalGradeV3({
  result,
  recovery,
  annual,
}: Pick<CouncilComponentV3, 'result' | 'recovery' | 'annual'>): CouncilGradeV3 {
  if (result === 'in-progress') return NO_GRADE_V3;
  return recovery.state === 'complete' ? recovery : annual;
}

/** The components whose column is tinted: not passed, or with the recovery still to come. */
export const FAILED_RESULTS_V3: ReadonlySet<CouncilComponentV3['result']> = new Set([
  'not-approved',
  'failed-no-show',
  'failed-repeat',
  'recovery-pending',
]);
