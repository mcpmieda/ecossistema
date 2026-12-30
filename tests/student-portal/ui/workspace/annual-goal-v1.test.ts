// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { annualGoalV1 } from '../../../../src/features/student-portal/workspace/annual-goal-v1';
import type { SelfResponseV1 } from '../../../../shared/student-portal-contracts/self-v1';

type SubjectV1 = SelfResponseV1['subjects'][number];
type PointsV1 = NonNullable<SelfResponseV1['points']>;
const regular = { academicState: 'regular', result: 'in-progress' } as const;
/** The points of 2026, and those of a year the school set otherwise. */
const POINTS: PointsV1 = {
  maximum: 100,
  minimum: 60,
  T1: { maximum: 30, minimum: 18 },
  T2: { maximum: 30, minimum: 18 },
  T3: { maximum: 40, minimum: 24 },
};
const OTHER: PointsV1 = {
  maximum: 200,
  minimum: 140,
  T1: { maximum: 60, minimum: 42 },
  T2: { maximum: 60, minimum: 42 },
  T3: { maximum: 80, minimum: 56 },
};
const scoreOf = (value: number, maximum: number | null) =>
  ({
    kind: 'score',
    value,
    maximum,
    meetsMinimum: maximum === null ? null : value >= maximum * 0.6,
    minimum: maximum === null ? null : maximum * 0.6,
  }) as const;
function subjectOf(periods: SubjectV1['periods'], extra: Partial<SubjectV1> = {}): SubjectV1 {
  return { subjectId: 1, label: 'MATEMÁTICA', order: 1, periods, ...extra };
}
const goalOf = (
  subject: SubjectV1,
  profile: Parameters<typeof annualGoalV1>[1],
  points: PointsV1 | undefined = POINTS,
) => annualGoalV1(subject, profile, points);

describe('Meta do ano (2º trimestre)', () => {
  it('asks the 3º tri for what is left of 60, in exact milli points', () => {
    const goal = goalOf(
      subjectOf([
        { period: 'T1', final: scoreOf(16.5, 30) },
        { period: 'T2', final: scoreOf(19.8, 30) },
        { period: 'T3', final: { kind: 'absent' } },
      ]),
      regular,
    );
    expect(goal).toEqual({
      state: 'reachable',
      soFarMilli: 36_300,
      t1Milli: 16_500,
      t2Milli: 19_800,
      neededMilli: 23_700,
    });
  });

  it('says the goal is reached at exactly 60 and beyond when more than 40 is missing', () => {
    const at = (t1: number, t2: number) =>
      goalOf(
        subjectOf([
          { period: 'T1', final: scoreOf(t1, 30) },
          { period: 'T2', final: scoreOf(t2, 30) },
        ]),
        regular,
      );
    expect(at(30, 30)?.state).toBe('reached');
    expect(at(10, 10)?.state).toBe('reachable'); // exactly 40 needed
    expect(at(10, 9.9)?.state).toBe('beyond');
  });

  it('stays silent when the reading would not be exact or does not apply', () => {
    const base = [
      { period: 'T1' as const, final: scoreOf(15, 30) },
      { period: 'T2' as const, final: scoreOf(15, 30) },
    ];
    expect(goalOf(subjectOf([base[0]!]), regular)).toBeNull();
    expect(
      goalOf(subjectOf([base[0]!, { period: 'T2', final: scoreOf(15, 25) }]), regular),
    ).toBeNull();
    expect(
      goalOf(subjectOf([base[0]!, { period: 'T2', final: scoreOf(15, null) }]), regular),
    ).toBeNull();
    expect(
      goalOf(subjectOf([base[0]!, { period: 'T2', final: { kind: 'nc' } }]), regular),
    ).toBeNull();
    expect(
      goalOf(subjectOf(base), {
        ...regular,
        academicState: 'assisted',
        result: 'not-applicable',
      }),
    ).toBeNull();
    expect(goalOf(subjectOf(base), { ...regular, academicState: 'special' })).toBeNull();
    expect(goalOf(subjectOf(base, { officialOutcome: 'approved' }), regular)).toBeNull();
  });

  it("hides the goal once the student's final result is published, even with no subject outcome", () => {
    // Formal decision 3 (failed by absence) marks no subject; the hero already shows it.
    const subject = subjectOf([
      { period: 'T1', final: scoreOf(10, 30) },
      { period: 'T2', final: scoreOf(12, 30) },
    ]);
    expect(goalOf(subject, regular)).not.toBeNull();
    expect(goalOf(subject, { ...regular, result: 'failed-attendance' })).toBeNull();
    expect(goalOf(subject, { ...regular, result: 'approved' })).toBeNull();
    expect(goalOf(subject, { ...regular, annualSituation: 'failed-by-absence' })).toBeNull();
    // Recovery is still in progress: the year is not closed.
    expect(goalOf(subject, { ...regular, annualSituation: 'in-recovery' })).not.toBeNull();
  });

  it('follows the points the school gave the year, and hides while a mark is still of others', () => {
    const at = (t1: number, t2: number) => [
      {
        period: 'T1' as const,
        final: { ...scoreOf(t1, 60), minimum: 42 },
      },
      {
        period: 'T2' as const,
        final: { ...scoreOf(t2, 60), minimum: 42 },
      },
    ];
    // 140 − (40 + 35) = 65 of the 80 of the 3º tri.
    expect(goalOf(subjectOf(at(40, 35)), regular, OTHER)).toMatchObject({
      state: 'reachable',
      neededMilli: 65_000,
    });
    expect(goalOf(subjectOf(at(30, 29)), regular, OTHER)?.state).toBe('beyond');
    // The page has marks of 30 and of 60: the year changed after one of them was published.
    const mixed = [{ period: 'T1' as const, final: scoreOf(20, 30) }, at(40, 35)[1]!];
    expect(goalOf(subjectOf(mixed), regular, OTHER)).toBeNull();
    // The same worth with another minimum, and a page without the points.
    const [t1, t2] = at(40, 35);
    expect(goalOf(subjectOf([{ ...t1!, final: scoreOf(40, 60) }, t2!]), regular, OTHER)).toBeNull();
    expect(annualGoalV1(subjectOf(at(40, 35)), regular, undefined)).toBeNull();
  });

  it('has no goal while the 2º trimestre still takes grades: its mark is only the total so far', () => {
    const t1 = { period: 'T1' as const, final: scoreOf(23, 30) };
    const soFar = { period: 'T2' as const, final: { ...scoreOf(4, 30), meetsMinimum: null } };
    expect(goalOf(subjectOf([t1, soFar]), regular)).toBeNull();
    const closed = { period: 'T2' as const, final: scoreOf(4, 30) };
    expect(goalOf(subjectOf([t1, closed]), regular)).toMatchObject({ neededMilli: 33_000 });
  });

  it.each([0, 20, 40])('preserves the T2 target when T3 already has %s points', (t3) => {
    const base = [
      { period: 'T1' as const, final: scoreOf(15, 30) },
      { period: 'T2' as const, final: scoreOf(15, 30) },
    ];
    const withThird = [...base, { period: 'T3' as const, final: scoreOf(t3, 40) }];
    expect(goalOf(subjectOf(withThird), regular)).toEqual(goalOf(subjectOf(base), regular));
    expect(goalOf(subjectOf(withThird, { officialOutcome: 'approved' }), regular)).toBeNull();
    expect(
      goalOf(subjectOf(withThird, { annualSituation: 'approved-direct' }), regular),
    ).toBeNull();
  });
});

describe('subject name inside the Meta do ano sentence', () => {
  it('turns published capitals into a readable name and keeps mixed case', async () => {
    const { subjectInSentenceV1 } =
      await import('../../../../src/features/student-portal/workspace/annual-goal-v1');
    expect(subjectInSentenceV1('MATEMÁTICA')).toBe('Matemática');
    expect(subjectInSentenceV1('ED. FÍSICA')).toBe('Ed. Física');
    expect(subjectInSentenceV1('PORTUGUÊS')).toBe('Português');
    expect(subjectInSentenceV1('Língua Portuguesa')).toBe('Língua Portuguesa');
  });
});
