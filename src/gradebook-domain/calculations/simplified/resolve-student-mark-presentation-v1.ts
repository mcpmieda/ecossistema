import {
  academicPresentationInputSchemaV1,
  type ResolveStudentMarkPresentationV1,
} from '../../../../shared/gradebook-contracts/student-portal/academic-presentation-v1';
import { SIMPLIFIED_ANNUAL_MAXIMUM_MILLI_V1 } from './resolve-simplified-academic-engine-v1';

/** At or above the minimum: value / maximum >= annual minimum / annual maximum, in exact integers. */
export function meetsAnnualMinimumMilliV1(
  valueMilli: number,
  maximumMilli: number,
  minimumApprovalMilli: number,
): boolean {
  return (
    BigInt(valueMilli) * BigInt(SIMPLIFIED_ANNUAL_MAXIMUM_MILLI_V1) >=
    BigInt(maximumMilli) * BigInt(minimumApprovalMilli)
  );
}

/** Presentation only: no rounding, clamping or changes to academic facts/REC/outcomes. */
export const resolveStudentMarkPresentationV1: ResolveStudentMarkPresentationV1 = (input) => {
  const { valueMilli, maximumMilli, minimumApprovalMilli, special } =
    academicPresentationInputSchemaV1.parse(input);
  if (
    valueMilli === null ||
    maximumMilli === null ||
    maximumMilli <= 0 ||
    minimumApprovalMilli === null
  )
    return null;
  return (
    special === true || meetsAnnualMinimumMilliV1(valueMilli, maximumMilli, minimumApprovalMilli)
  );
};
