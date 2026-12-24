import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  dayLineV1,
  instantTextV1,
  useSchoolDayV1,
} from '../../../../src/features/student-portal-admin/audit/audit-days-v1';
import {
  auditQueryV1,
  NO_AUDIT_FILTERS_V1,
} from '../../../../src/features/student-portal-admin/audit/audit-filters-v1';

const TODAY = '2026-12-24';
afterEach(() => vi.useRealTimers());

describe('days as the school counts them', () => {
  it('names today and yesterday, then the weekday, and the year only when it is another', () => {
    expect(dayLineV1('2026-12-24', TODAY)).toBe('Hoje · 24/12');
    expect(dayLineV1('2026-12-23', TODAY)).toBe('Ontem · 23/12');
    expect(dayLineV1('2026-12-22', TODAY)).toBe('Terça-feira · 22/12');
    expect(dayLineV1('2025-12-31', '2026-01-01')).toBe('Ontem · 31/12/2025');
  });
  it('turns the day at the midnight of the school, not of UTC', () => {
    expect(instantTextV1('2026-12-24T02:59:00Z', TODAY)).toBe('Ontem, 23:59');
    expect(instantTextV1('2026-12-24T03:00:00Z', TODAY)).toBe('Hoje, 00:00');
    expect(instantTextV1('2027-01-23T02:17:00Z', TODAY)).toBe('22/01/2027, 23:17');
  });
  it('a page left open goes on to the next day', () => {
    vi.useFakeTimers({ now: Date.parse('2026-12-24T02:59:30Z') });
    const day = renderHook(() => useSchoolDayV1());
    expect(day.result.current).toBe('2026-12-23');
    act(() => void vi.advanceTimersByTime(32_000));
    expect(day.result.current).toBe(TODAY);
  });
});

describe('what the period asks the server for', () => {
  it.each([
    ['today', '2026-12-24T03:00:00Z'],
    ['week', '2026-12-18T03:00:00Z'],
    ['month', '2026-11-25T03:00:00Z'],
  ] as const)('%s counts today as one of its days', (period, from) => {
    expect(auditQueryV1({ ...NO_AUDIT_FILTERS_V1, period }, TODAY)).toEqual({ from });
  });
  it('is everything with no period, and no question while the dates are out of order', () => {
    expect(auditQueryV1(NO_AUDIT_FILTERS_V1, TODAY)).toEqual({});
    const dates = { period: 'dates', from: '2026-09-14T10:00:00', until: '2026-09-14T09:59:00' };
    expect(auditQueryV1(dates as typeof NO_AUDIT_FILTERS_V1, TODAY)).toBeNull();
  });
});
