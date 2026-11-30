// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { markerStateV1 } from '../../../src/features/student-portal-admin/settings/school-calendar-editor-v1';

type Markers = NonNullable<Parameters<typeof markerStateV1>[0]>;
type Policy = NonNullable<Parameters<typeof markerStateV1>[1]>;

describe('the main dates of the school calendar on screen', () => {
  it('nothing read yet: nothing changed, nothing pending', () => {
    expect(markerStateV1(null, null)).toEqual({ changed: false, pending: [], past: [] });
  });

  it('none marked: every main date is pending; without the policy nothing counts as changed', () => {
    const markers = {} as Markers;
    const state = markerStateV1(markers, null);
    expect(state.changed).toBe(false);
    expect(state.pending.length).toBeGreaterThan(0);
    expect(state.past).toEqual([]);
  });

  it('the same dates as the policy: not changed, so nothing is asked about past dates', () => {
    const markers = {} as Markers;
    const policy = { calendar: {}, markers: {} } as unknown as Policy;
    expect(markerStateV1(markers, policy)).toMatchObject({ changed: false, past: [] });
  });

  describe('what takes effect at once, by the server rule', () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });
    const markersOf = (yearEndsAt: string | null) => ({ yearEndsAt }) as unknown as Markers;
    const policyOf = (yearEndsAt: string | null) =>
      ({
        calendar: { yearEndsAt: yearEndsAt && '2026-12-23T03:00:00Z' },
        markers: markersOf(yearEndsAt),
      }) as unknown as Policy;
    it('clearing a date still ahead', () => {
      vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-11-03T12:00:00Z'));
      expect(markerStateV1(markersOf(null), policyOf('2026-12-22')).past).toEqual([
        'Fim do ano letivo',
      ]);
    });
    it('marking a pending date for later', () => {
      vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-11-03T12:00:00Z'));
      expect(markerStateV1(markersOf('2026-12-22'), policyOf(null)).past).toEqual([
        'Fim do ano letivo',
      ]);
    });
    it('not moving one future date to another', () => {
      vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-11-03T12:00:00Z'));
      expect(markerStateV1(markersOf('2026-12-21'), policyOf('2026-12-22')).past).toEqual([]);
    });
  });
});
