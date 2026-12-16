// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { initialPolicyDefaultsV1 } from './policy-defaults-fixture';
import {
  applyPublishedVisibilityV1,
  mayDiscloseFinalV1,
  normalizeCalendarV1,
  periodDisclosureV1,
  sessionExpiryV1,
} from '../../../server/student-portal/policies/calendar-v1';
import { SYNTHETIC_SELF_V1 } from '../fixtures/contracts-fixtures-v1';
import type { SelfResponseV1 } from '../../../shared/student-portal-contracts/self-v1';

function policy(): ReturnType<typeof initialPolicyDefaultsV1> {
  const defaults = initialPolicyDefaultsV1();
  return {
    ...defaults,
    accessEnabled: true,
    allowedPeriods: ['T1', 'T2', 'T3', 'REC1', 'REC2', 'REC3'],
    calendar: {
      ...defaults.calendar,
      yearStartsAt: '2026-01-01T00:00:00-03:00',
      t1EndsAt: '2026-05-16T00:00:00-03:00',
      t2StartsAt: '2026-05-18T00:00:00-03:00',
      t2EndsAt: '2026-09-01T00:00:00-03:00',
      t3StartsAt: '2026-09-01T00:00:00-03:00',
      t3EndsAt: '2026-12-01T00:00:00-03:00',
      recoveriesStartAt: '2026-12-01T00:00:00-03:00',
      yearEndsAt: '2027-01-01T00:00:00-03:00',
      finalDisclosureAt: '2026-12-20T00:00:00-03:00',
      disclosure: {
        mode: 'single' as const,
        at: '2026-05-01T00:00:00-03:00',
        periods: ['T1', 'T2', 'T3', 'REC1', 'REC2', 'REC3'],
      },
    },
  };
}

const value = policy;

describe('calendar and session policy', () => {
  it('normalizes São Paulo midnight to the same UTC instant and rejects sub-second dates', () => {
    expect(normalizeCalendarV1(value().calendar).yearStartsAt).toBe('2026-01-01T03:00:00Z');
    expect(() =>
      normalizeCalendarV1({ ...value().calendar, yearStartsAt: '2026-01-01T03:00:00.0001Z' }),
    ).toThrow();
    expect(() =>
      normalizeCalendarV1({ ...value().calendar, t2EndsAt: '2026-02-01T00:00:00Z' }),
    ).toThrow();
  });

  it('uses inclusive session start, exclusive year end, and the approved 30d/12h durations', () => {
    const current = value();
    expect(sessionExpiryV1(current, new Date('2026-01-01T02:59:59Z'), true)).toBeNull();
    expect(sessionExpiryV1(current, new Date('2026-01-01T03:00:00Z'), true)).toBe(
      '2026-01-31T03:00:00.000Z',
    );
    expect(sessionExpiryV1(current, new Date('2026-01-01T03:00:00Z'), false)).toBe(
      '2026-01-01T15:00:00.000Z',
    );
    expect(sessionExpiryV1(current, new Date('2026-12-31T20:00:00Z'), true)).toBe(
      '2027-01-01T03:00:00.000Z',
    );
    expect(sessionExpiryV1(current, new Date('2027-01-01T03:00:00Z'), true)).toBeNull();
  });

  it('does not invent an end date or make enrollment dates a prerequisite for an otherwise valid session', () => {
    const current = value();
    expect(current.calendar.enrollmentStartsAt).toBeNull();
    expect(sessionExpiryV1(current, new Date('2026-06-01T00:00:00Z'), true)).not.toBeNull();
    expect(
      sessionExpiryV1(
        { ...current, calendar: { ...current.calendar, yearEndsAt: null } },
        new Date('2026-06-01T00:00:00Z'),
        true,
      ),
    ).toBeNull();
    expect(
      sessionExpiryV1({ ...current, accessEnabled: false }, new Date('2026-06-01T00:00:00Z'), true),
    ).toBeNull();
  });

  it('resolves disclosure per period without publishing periods that have not started', () => {
    const current = value();
    expect(periodDisclosureV1(current, 'T1', new Date('2026-05-01T02:59:59Z'))).toBe('not-yet');
    expect(periodDisclosureV1(current, 'T1', new Date('2026-05-01T03:00:00Z'))).toBe('allowed');
    expect(periodDisclosureV1(current, 'T2', new Date('2026-05-16T03:00:00Z'))).toBe('not-yet');
    expect(periodDisclosureV1(current, 'T2', new Date('2026-05-18T03:00:00Z'))).toBe('allowed');
    expect(periodDisclosureV1(current, 'T3', new Date('2026-05-01T03:00:00Z'))).toBe('not-yet');
    // The recoveries follow the Resultado anual's agenda (owner, 09/12/2026).
    expect(periodDisclosureV1(current, 'REC1', new Date('2026-05-01T03:00:00Z'))).toBe('disabled');
    expect(
      periodDisclosureV1(
        {
          ...current,
          calendar: { ...current.calendar, finalAgenda: { enabled: true, schedule: [] } },
        },
        'REC1',
        new Date('2026-05-01T03:00:00Z'),
      ),
    ).toBe('allowed');
    expect(
      periodDisclosureV1(
        { ...current, allowedPeriods: [] },
        'T1',
        new Date('2026-06-01T00:00:00Z'),
      ),
    ).toBe('disabled');
  });

  it('uses manual publication when its disclosure date is null and replaces the inactive mode', () => {
    const current = value();
    current.calendar.disclosure = {
      mode: 'per-period',
      at: { T1: '2026-05-01T03:00:00Z', T2: null, T3: null, REC1: null, REC2: null, REC3: null },
    };
    expect(periodDisclosureV1(current, 'T1', new Date('2026-09-01T00:00:00Z'))).toBe('allowed');
    expect(periodDisclosureV1(current, 'T2', new Date('2026-09-01T03:00:00Z'))).toBe('allowed');
    expect(() =>
      normalizeCalendarV1({
        ...current.calendar,
        disclosure: { ...current.calendar.disclosure, periods: ['T1'] },
      }),
    ).toThrow();
  });

  it('keeps legacy calendars readable while preferring separate term starts', () => {
    const current = value();
    const legacy = { ...current.calendar } as Record<string, unknown>;
    delete legacy.t2StartsAt;
    delete legacy.t3StartsAt;
    const normalized = normalizeCalendarV1(legacy);
    expect(normalized.t2StartsAt).toBeNull();
    expect(
      periodDisclosureV1(
        { ...current, calendar: normalized },
        'T2',
        new Date('2026-05-16T03:00:00Z'),
      ),
    ).toBe('allowed');
  });

  it('requires final ON, an effective date and separately authorized official authority', () => {
    const current = value();
    const after = new Date('2026-12-20T03:00:00Z');
    expect(mayDiscloseFinalV1(current, after, true)).toBe(false);
    current.showFinalResult = true;
    expect(mayDiscloseFinalV1(current, after, false)).toBe(false);
    expect(mayDiscloseFinalV1(current, new Date('2026-12-20T02:59:59Z'), true)).toBe(false);
    expect(mayDiscloseFinalV1(current, after, true)).toBe(true);
    expect(
      mayDiscloseFinalV1(
        { ...current, calendar: { ...current.calendar, finalDisclosureAt: null } },
        after,
        true,
      ),
    ).toBe(false);
  });

  it('removes hidden partials and future periods from the payload while preserving an actual zero', () => {
    const projection: SelfResponseV1 = {
      ...SYNTHETIC_SELF_V1,
      profile: { ...SYNTHETIC_SELF_V1.profile, result: 'approved' },
      subjects: [
        {
          ...SYNTHETIC_SELF_V1.subjects[0]!,
          officialOutcome: 'approved',
          periods: [
            {
              ...SYNTHETIC_SELF_V1.subjects[0]!.periods[0]!,
              partials: [
                { assessmentId: 900099, label: 'HIDDEN SYNTHETIC PARTIAL', mark: { kind: 'nc' } },
              ],
            },
            { period: 'T3', final: { kind: 'rr' } },
          ],
        },
      ],
    };
    const visible = applyPublishedVisibilityV1(
      projection,
      value(),
      new Date('2026-06-01T00:00:00Z'),
      true,
    );
    expect(visible.profile.result).toBe('in-progress');
    expect(visible.subjects[0]!.periods).toEqual([
      { period: 'T1', final: { kind: 'score', value: 0, maximum: 10, meetsMinimum: false } },
    ]);
    expect(visible.subjects[0]).not.toHaveProperty('officialOutcome');
    expect(JSON.stringify(visible)).not.toContain('HIDDEN SYNTHETIC PARTIAL');
    expect(projection.subjects[0]!.periods[0]).toHaveProperty('partials');
    const noAccess = applyPublishedVisibilityV1(
      projection,
      { ...value(), accessEnabled: false },
      new Date('2026-06-01T00:00:00Z'),
      true,
    );
    expect(noAccess).toMatchObject({ state: 'no-publication', subjects: [] });
  });

  it('shows the result before the recoveries with T3 and the result after them only with the final disclosure', () => {
    const subject = SYNTHETIC_SELF_V1.subjects[0]!;
    type Annual = NonNullable<SelfResponseV1['profile']['annualSituation']>;
    type Own = NonNullable<SelfResponseV1['subjects'][number]['annualSituation']>;
    const projection = (situation: Annual, own: Own): SelfResponseV1 => ({
      ...SYNTHETIC_SELF_V1,
      profile: { ...SYNTHETIC_SELF_V1.profile, annualSituation: situation },
      subjects: [
        {
          ...subject,
          annualSituation: own,
          periods: [
            ...subject.periods,
            { period: 'T3', final: { kind: 'score', value: 10, maximum: 40, meetsMinimum: false } },
          ],
        },
      ],
    });
    const situations = (visible: SelfResponseV1) => [
      visible.profile.annualSituation,
      visible.subjects[0]?.annualSituation,
    ];
    const beforeT3 = new Date('2026-08-01T00:00:00Z');
    const afterT3 = new Date('2026-12-10T00:00:00Z');
    const afterFinal = new Date('2026-12-21T00:00:00Z');
    const withFinal = { ...value(), showFinalResult: true };
    const withT3 = (policy: typeof withFinal) => ({
      ...policy,
      calendar: { ...policy.calendar, finalWithT3: true },
    });
    const recovery = projection('in-recovery', 'recovery-pending');
    const failed = projection('failed-after-recovery', 'not-approved');

    // T3 not yet disclosed: nothing of the result leaks.
    expect(
      situations(applyPublishedVisibilityV1(recovery, withT3(value()), beforeT3, false)),
    ).toEqual([undefined, undefined]);
    // T3 disclosed, final not: the result before the recoveries, without final authority.
    expect(
      situations(applyPublishedVisibilityV1(recovery, withT3(value()), afterT3, false)),
    ).toEqual(['in-recovery', 'recovery-pending']);
    expect(
      situations(
        applyPublishedVisibilityV1(
          projection('approved-direct', 'approved-direct'),
          withT3(value()),
          afterT3,
          false,
        ),
      ),
    ).toEqual(['approved-direct', 'approved-direct']);
    // Approved direct: the whole result already, "Aprovado" included.
    expect(
      applyPublishedVisibilityV1(
        projection('approved-direct', 'approved-direct'),
        withT3(value()),
        afterT3,
        false,
      ).profile.result,
    ).toBe('approved');
    // What the recoveries or the Council decided reads EM RECUPERAÇÃO until the final disclosure.
    expect(
      situations(applyPublishedVisibilityV1(failed, withT3(withFinal), afterT3, true)),
    ).toEqual(['in-recovery', 'recovery-pending']);
    expect(
      situations(applyPublishedVisibilityV1(failed, withT3(withFinal), afterFinal, false)),
    ).toEqual(['in-recovery', 'recovery-pending']);
    expect(
      situations(applyPublishedVisibilityV1(failed, withT3(withFinal), afterFinal, true)),
    ).toEqual(['failed-after-recovery', 'not-approved']);
    // Approved by the Council: only after the release, never with the result before the recoveries.
    const council = {
      ...projection('approved-by-council', 'not-approved'),
      profile: {
        ...projection('approved-by-council', 'not-approved').profile,
        result: 'approved' as const,
      },
    };
    const councilEarly = applyPublishedVisibilityV1(council, withT3(withFinal), afterT3, true);
    expect(situations(councilEarly)).toEqual(['in-recovery', 'recovery-pending']);
    expect(councilEarly.profile.result).toBe('in-progress');
    const councilReleased = applyPublishedVisibilityV1(
      council,
      withT3(withFinal),
      afterFinal,
      true,
    );
    expect(situations(councilReleased)).toEqual(['approved-by-council', 'not-approved']);
    expect(councilReleased.profile.result).toBe('approved');
    // Failed by one N/C, at once in the Banco (BN-DEC-099): the family reads EM RECUPERAÇÃO until
    // the release, as with every result that comes from the recoveries.
    const missed = {
      ...projection('failed-no-show', 'not-approved'),
      profile: {
        ...projection('failed-no-show', 'not-approved').profile,
        result: 'failed' as const,
      },
    };
    expect(
      situations(applyPublishedVisibilityV1(missed, withT3(withFinal), afterT3, true)),
    ).toEqual(['in-recovery', 'recovery-pending']);
    expect(
      situations(applyPublishedVisibilityV1(missed, withT3(withFinal), afterFinal, true)),
    ).toEqual(['failed-no-show', 'not-approved']);
    // Off unless a scope turns it on (owner, 08/12/2026): nothing until the final disclosure.
    expect(situations(applyPublishedVisibilityV1(recovery, value(), afterT3, false))).toEqual([
      undefined,
      undefined,
    ]);
    expect(situations(applyPublishedVisibilityV1(failed, withFinal, afterFinal, true))).toEqual([
      'failed-after-recovery',
      'not-approved',
    ]);
    // Portal closed: no situation at all.
    expect(
      applyPublishedVisibilityV1(recovery, { ...value(), accessEnabled: false }, afterT3, false)
        .profile,
    ).not.toHaveProperty('annualSituation');
  });

  it('keeps ASSISTIDO without an invented global outcome', () => {
    const projection = {
      ...SYNTHETIC_SELF_V1,
      profile: {
        ...SYNTHETIC_SELF_V1.profile,
        academicState: 'assisted' as const,
        result: 'not-applicable' as const,
      },
    };
    expect(
      applyPublishedVisibilityV1(
        projection,
        { ...value(), showFinalResult: true },
        new Date('2026-12-21T00:00:00Z'),
        true,
      ).profile.result,
    ).toBe('not-applicable');
  });
});

describe('explicit access and publication windows #1101', () => {
  it('opens at the configured instant and closes exactly at the configured end without changing accessEnabled', () => {
    const current = policy();
    current.calendar.accessStartsAt = '2026-09-22T12:00:00Z';
    current.calendar.accessEndsAt = '2026-09-22T14:00:00Z';
    expect(sessionExpiryV1(current, new Date('2026-09-22T11:59:59Z'), true)).toBeNull();
    expect(sessionExpiryV1(current, new Date('2026-09-22T12:00:00Z'), true)).toBe(
      '2026-09-22T14:00:00.000Z',
    );
    expect(sessionExpiryV1(current, new Date('2026-09-22T14:00:00Z'), true)).toBeNull();
    current.accessEnabled = false;
    expect(sessionExpiryV1(current, new Date('2026-09-22T13:00:00Z'), true)).toBeNull();
  });
  it('hides published periods at their end without changing academic facts or opening a closed portal', () => {
    const current = policy();
    current.calendar.disclosure = {
      mode: 'single',
      at: '2026-09-22T12:00:00Z',
      endsAt: '2026-09-22T14:00:00Z',
      periods: ['T1'],
    };
    expect(periodDisclosureV1(current, 'T1', new Date('2026-09-22T11:59:59Z'))).toBe('not-yet');
    expect(periodDisclosureV1(current, 'T1', new Date('2026-09-22T12:00:00Z'))).toBe('allowed');
    expect(periodDisclosureV1(current, 'T1', new Date('2026-09-22T14:00:00Z'))).toBe('disabled');
    current.accessEnabled = false;
    expect(sessionExpiryV1(current, new Date('2026-09-22T12:00:00Z'), false)).toBeNull();
  });
  it('keeps per-period closing times independent and checks final-result authority', () => {
    const current = policy(),
      none = { T1: null, T2: null, T3: null, REC1: null, REC2: null, REC3: null };
    current.calendar.disclosure = {
      mode: 'per-period',
      at: { ...none, T1: '2026-09-22T12:00:00Z', T2: '2026-09-22T12:00:00Z' },
      endsAt: { ...none, T1: '2026-09-22T13:00:00Z' },
    };
    expect(periodDisclosureV1(current, 'T1', new Date('2026-09-22T14:00:00Z'))).toBe('disabled');
    expect(periodDisclosureV1(current, 'T2', new Date('2026-09-22T14:00:00Z'))).toBe('allowed');
    current.showFinalResult = true;
    current.calendar.finalDisclosureEndsAt = '2026-12-21T00:00:00Z';
    expect(mayDiscloseFinalV1(current, new Date('2026-12-20T12:00:00Z'), true)).toBe(true);
    expect(mayDiscloseFinalV1(current, new Date('2026-12-20T12:00:00Z'), false)).toBe(false);
    expect(mayDiscloseFinalV1(current, new Date('2026-12-21T00:00:00Z'), true)).toBe(false);
  });
  it('rejects inverted or empty access intervals, and grades shown and hidden at the same instant', () => {
    const calendar = policy().calendar;
    expect(() =>
      normalizeCalendarV1({
        ...calendar,
        accessStartsAt: '2026-09-22T12:00:00Z',
        accessEndsAt: '2026-09-22T12:00:00Z',
      }),
    ).toThrow();
    // Grades follow their agenda (27/09/2026): Ocultar at 12:00 then Liberar again at 13:00 is valid.
    expect(() =>
      normalizeCalendarV1({
        ...calendar,
        disclosure: {
          mode: 'single',
          at: '2026-09-22T13:00:00Z',
          endsAt: '2026-09-22T12:00:00Z',
          periods: ['T1'],
        },
      }),
    ).not.toThrow();
    expect(() =>
      normalizeCalendarV1({
        ...calendar,
        disclosure: {
          mode: 'single',
          at: '2026-09-22T12:00:00Z',
          endsAt: '2026-09-22T12:00:00Z',
          periods: ['T1'],
        },
      }),
    ).toThrow();
    expect(() =>
      normalizeCalendarV1({ ...calendar, finalDisclosureEndsAt: '2026-09-22T12:00:00Z' }),
    ).toThrow();
  });
});
