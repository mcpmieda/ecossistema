import { expect, it } from 'vitest';
import { annualTotalV1 } from '../../../shared/student-portal-contracts/self-v1';

const score = (value: number, maximum: number) =>
  ({ kind: 'score', value, maximum, meetsMinimum: null }) as const;
const periods = [
  { period: 'T1', final: score(18.5, 30) },
  { period: 'T2', final: score(16.3, 30) },
  { period: 'T3', final: score(20.1, 40) },
] as const;

it('adds the three trimesters before the release, with the BN verdict as the minimum', () => {
  expect(
    annualTotalV1({ periods, official: undefined, situation: 'recovery-pending', released: false }),
  ).toEqual({ kind: 'score', value: 54.9, maximum: 100, meetsMinimum: false });
  expect(
    annualTotalV1({ periods, official: undefined, situation: undefined, released: false }),
  ).toMatchObject({ value: 54.9, meetsMinimum: null });
  // No total until the three trimesters are on screen.
  expect(
    annualTotalV1({
      periods: periods.slice(0, 2),
      official: undefined,
      situation: undefined,
      released: false,
    }),
  ).toBeUndefined();
});

it('shows the official U once released, never a total worked out here', () => {
  const official = { kind: 'score', value: 60, maximum: null, meetsMinimum: null } as const;
  expect(
    annualTotalV1({ periods, official, situation: 'approved-after-recovery', released: true }),
  ).toEqual({ kind: 'score', value: 60, maximum: 100, meetsMinimum: true });
  expect(
    annualTotalV1({ periods, official: undefined, situation: 'not-approved', released: true }),
  ).toBeUndefined();
});
