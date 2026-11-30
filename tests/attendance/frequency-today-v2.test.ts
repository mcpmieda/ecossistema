// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { withLessonDaysV2 } from '../../server/attendance/service-v2';
import {
  frequencyCountV2,
  frequencyPercentageV2,
  type FrequencySummaryV2,
} from '../../shared/attendance-contracts/frequency-v2';

/*
 * The Smecel shows every lesson present until the teacher marks an absence (back on 30/11/2026, as
 * before its FP of 18 to 29/11): today never counts, it turns into lessons without absence once it
 * is over. An FP the collector still sends is kept as read and counts as any lesson of a past day.
 */
const DAY = '2026-11-19';
const month: FrequencySummaryV2 = {
  contractVersion: 2,
  state: 'ready',
  month: '2026-11',
  absences: null,
  justified: null,
  denominator: null,
  percentage: null,
  coverage: 'incomplete',
  observedAt: null,
  receivedAt: null,
  // Absent in the first lesson; lessons 3 to 6 not marked yet.
  marks: [{ date: DAY, slot: 1, shift: 'MATUTINO', mark: 'X', classLabels: ['6A'] }],
  conflicts: 0,
};
const rows = [
  {
    date: DAY,
    shift: 'MATUTINO',
    slots_json: [1, 2, 3, 4, 5, 6],
    complete: true,
    pending_json: [3, 4, 5, 6],
  },
];

describe('today never counts', () => {
  it('today: an absence shows, nothing of the day enters the totals', () => {
    const summary = withLessonDaysV2(month, rows, DAY);
    expect(summary).toMatchObject({
      marks: month.marks,
      coverage: 'reliable',
      absences: 0,
      denominator: 0,
      percentage: null,
      days: [{ date: DAY, slots: [1, 2, 3, 4, 5, 6], complete: true }],
    });
    expect(summary.days?.[0]).not.toHaveProperty('pending');
  });

  it('the next day: every lesson without an X is a lesson without absence', () => {
    const summary = withLessonDaysV2(month, rows, '2026-11-20');
    expect(summary).toMatchObject({
      coverage: 'reliable',
      absences: 1,
      denominator: 6,
      percentage: 83.3,
    });
    expect(summary.days?.[0]).not.toHaveProperty('pending');
  });

  it('today not read in full yet counts nothing of it and leaves the month known', () => {
    const count = frequencyCountV2(
      {
        marks: month.marks,
        conflicts: 0,
        days: [{ date: DAY, shift: 'MATUTINO', slots: [1, 2], complete: false }],
      },
      DAY,
    );
    expect(count).toEqual({ lessons: 0, absences: 0, justified: 0, reliable: true });
    expect(frequencyPercentageV2(count)).toBeNull();
    expect(frequencyPercentageV2({ lessons: 10, absences: 1, reliable: false })).toBeNull();
    expect(frequencyPercentageV2({ lessons: 10, absences: 1, reliable: true })).toBe(90);
  });
});
