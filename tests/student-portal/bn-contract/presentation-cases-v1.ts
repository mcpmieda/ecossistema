import type {
  AcademicPresentationInputV1,
  AcademicMeetsMinimumV1,
} from '../../../shared/gradebook-contracts/student-portal/academic-presentation-v1';

/** A mark against its maximum, in a year of 100 points with that minimum. */
const input = (
  valueMilli: number | null,
  maximumMilli: number | null,
  minimumApprovalMilli: number,
): AcademicPresentationInputV1 => ({
  valueMilli,
  maximumMilli,
  annualMaximumMilli: 100_000,
  minimumApprovalMilli,
});
/** Synthetic conformance vectors for the sole BN implementation in #747. */
export const PRESENTATION_CASES_V1: readonly {
  name: string;
  input: AcademicPresentationInputV1;
  expected: AcademicMeetsMinimumV1;
}[] = [
  {
    name: 'T1 below 60/100',
    input: input(17_999, 30_000, 60_000),
    expected: false,
  },
  {
    name: 'T1 exact 60/100',
    input: input(18_000, 30_000, 60_000),
    expected: true,
  },
  {
    name: 'T1 above 60/100',
    input: input(18_001, 30_000, 60_000),
    expected: true,
  },
  {
    name: 'T1 below 75/100',
    input: input(22_499, 30_000, 75_000),
    expected: false,
  },
  {
    name: 'T1 exact 75/100',
    input: input(22_500, 30_000, 75_000),
    expected: true,
  },
  {
    name: 'T3 exact 75/100',
    input: input(30_000, 40_000, 75_000),
    expected: true,
  },
  {
    name: 'partial below 75/100',
    input: input(1_499, 2_000, 75_000),
    expected: false,
  },
  {
    name: 'partial exact 75/100',
    input: input(1_500, 2_000, 75_000),
    expected: true,
  },
  {
    name: 'zero is a score',
    input: input(0, 2_000, 75_000),
    expected: false,
  },
  {
    name: 'absent is unclassified',
    input: input(null, 2_000, 75_000),
    expected: null,
  },
  {
    name: 'missing maximum',
    input: input(1_500, null, 75_000),
    expected: null,
  },
  {
    name: 'zero maximum',
    input: input(1_500, 0, 75_000),
    expected: null,
  },
  {
    name: 'negative maximum',
    input: input(1_500, -1, 75_000),
    expected: null,
  },
  {
    name: 'above maximum is not clamped',
    input: input(2_001, 2_000, 100_001),
    expected: true,
  },
  {
    name: 'annual official value',
    input: input(75_000, 100_000, 75_000),
    expected: true,
  },
  {
    name: 'fractional threshold is exact',
    input: input(1, 3, 33_334),
    expected: false,
  },
  {
    name: 'integer products exceed Number precision',
    input: input(4_503_599_627_370_495, 9_007_199_254_740_991, 50_000),
    expected: false,
  },
];
