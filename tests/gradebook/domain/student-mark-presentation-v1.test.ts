// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  meetsAnnualMinimumMilliV1,
  resolveStudentMarkPresentationV1,
} from '../../../src/gradebook-domain/calculations/simplified/resolve-student-mark-presentation-v1';
import type { AcademicPresentationInputV1 } from '../../../shared/gradebook-contracts/student-portal/academic-presentation-v1';
import { PRESENTATION_CASES_V1 } from '../../student-portal/bn-contract/presentation-cases-v1';

describe('single BN presentation rule', () => {
  it.each(PRESENTATION_CASES_V1)('$name', ({ input, expected }) => {
    expect(resolveStudentMarkPresentationV1(input)).toBe(expected);
  });
  it('reads every classified grade of a special student at or above the minimum, a zero too', () => {
    const special = { maximumMilli: 30_000, minimumApprovalMilli: 60_000, special: true };
    expect(resolveStudentMarkPresentationV1({ ...special, valueMilli: 0 })).toBe(true);
    expect(resolveStudentMarkPresentationV1({ ...special, valueMilli: null })).toBeNull();
    expect(resolveStudentMarkPresentationV1({ ...special, valueMilli: 0, special: false })).toBe(
      false,
    );
  });
  it('shares the exact minimum comparison with the Desempenho read models', () => {
    // 60% of 30 points is 18: exactly at the minimum counts, one thousandth below does not.
    expect(meetsAnnualMinimumMilliV1(18_000, 30_000, 60_000)).toBe(true);
    expect(meetsAnnualMinimumMilliV1(17_999, 30_000, 60_000)).toBe(false);
  });
  it.each([-1, 0.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1, '1500'])(
    'rejects invalid score representation %s instead of coercing it',
    (valueMilli) => {
      expect(() =>
        resolveStudentMarkPresentationV1({
          valueMilli,
          maximumMilli: 2000,
          minimumApprovalMilli: 75000,
        } as unknown as AcademicPresentationInputV1),
      ).toThrow();
    },
  );
});
