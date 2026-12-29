import type { YearPointsV1 } from '../../shared/gradebook-contracts/settings/year-points-v1';

/** What an invented year is graded with in the tests and in the preview: the points of 2025 and 2026. */
export const POINTS_V1: YearPointsV1 = {
  annualMaximumMilli: 100_000,
  minimumApprovalMilli: 60_000,
  terms: [
    { maximumMilli: 30_000, qualitativeMilli: 16_500, firstAssessmentMilli: 8_500 },
    { maximumMilli: 30_000, qualitativeMilli: 16_500, firstAssessmentMilli: 8_500 },
    { maximumMilli: 40_000, qualitativeMilli: 22_000, firstAssessmentMilli: 13_000 },
  ],
};
/** And a year the school set otherwise: 200 points, 70% to pass, trimesters of 60, 60 and 80. */
export const OTHER_POINTS_V1: YearPointsV1 = {
  annualMaximumMilli: 200_000,
  minimumApprovalMilli: 140_000,
  terms: [
    { maximumMilli: 60_000, qualitativeMilli: 30_000, firstAssessmentMilli: 20_000 },
    { maximumMilli: 60_000, qualitativeMilli: 30_000, firstAssessmentMilli: 20_000 },
    { maximumMilli: 80_000, qualitativeMilli: 40_000, firstAssessmentMilli: 30_000 },
  ],
};
