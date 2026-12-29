import {
  academicPresentationInputSchemaV1,
  type ResolveStudentMarkPresentationV1,
} from '../../../../shared/gradebook-contracts/student-portal/academic-presentation-v1';
import type { YearMinimumV1 } from '../../../../shared/gradebook-contracts/settings/year-points-v1';

/** The least mark, in whole thousandths, at the year's minimum: maximum * annual minimum / annual
 * maximum, in exact integers. */
export function passingMarkMilliV1(maximumMilli: number, year: YearMinimumV1): number {
  const annualMaximum = BigInt(year.annualMaximumMilli);
  const minimum = BigInt(maximumMilli) * BigInt(year.minimumApprovalMilli);
  return Number((minimum + annualMaximum - 1n) / annualMaximum);
}

/** At or above the minimum. */
export function meetsAnnualMinimumMilliV1(
  valueMilli: number,
  maximumMilli: number,
  year: YearMinimumV1,
): boolean {
  return valueMilli >= passingMarkMilliV1(maximumMilli, year);
}

/** Presentation only: no rounding, clamping or changes to academic facts/REC/outcomes. */
export const resolveStudentMarkPresentationV1: ResolveStudentMarkPresentationV1 = (input) => {
  const { valueMilli, maximumMilli, special, ...year } =
    academicPresentationInputSchemaV1.parse(input);
  if (valueMilli === null || maximumMilli === null || maximumMilli <= 0) return null;
  return special === true || meetsAnnualMinimumMilliV1(valueMilli, maximumMilli, year);
};
