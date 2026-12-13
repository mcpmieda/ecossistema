import { describe, expect, it } from 'vitest';
import { schoolDayWindowV1 } from '../../../server/student-portal/composition/poll-window-v1';

describe('schoolDayWindowV1 (issue #1426, 29)', () => {
  it('a marked school day is one', () => {
    // 2026-11-11 is a Wednesday.
    expect(schoolDayWindowV1('2026-11-11', [{ date: '2026-11-11', kind: 'letivo' }])).toEqual({
      schoolDay: true,
      source: 'calendar',
    });
  });

  it('a holiday or an unmarked day is not a school day; a school Saturday is', () => {
    const calendar = [
      { date: '2026-11-13', kind: 'feriado' },
      { date: '2026-11-14', kind: 'sabado-letivo' },
    ];
    expect(schoolDayWindowV1('2026-11-13', calendar).schoolDay).toBe(false);
    expect(schoolDayWindowV1('2026-11-16', calendar).schoolDay).toBe(false);
    expect(schoolDayWindowV1('2026-11-14', calendar).schoolDay).toBe(true);
  });

  it('a legacy day on the wrong weekday, as the Portal, or an unknown kind is not a school day', () => {
    // 2026-03-01 is a Sunday.
    expect(
      schoolDayWindowV1('2026-03-01', [{ date: '2026-03-01', kind: 'letivo' }]).schoolDay,
    ).toBe(false);
    expect(
      schoolDayWindowV1('2026-11-16', [{ date: '2026-11-16', kind: 'constructor' }]).schoolDay,
    ).toBe(false);
  });

  it('without calendar falls back to weekdays', () => {
    expect(schoolDayWindowV1('2026-11-16', null)).toEqual({
      schoolDay: true,
      source: 'weekday-fallback',
    });
    expect(schoolDayWindowV1('2026-11-15', [])).toEqual({
      schoolDay: false,
      source: 'weekday-fallback',
    });
  });
});
