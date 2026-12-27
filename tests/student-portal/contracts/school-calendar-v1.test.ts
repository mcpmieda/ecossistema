// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { officialCalendar2026V1 } from '../../../shared/student-portal-contracts/school-calendar-2026-start-v1';
import {
  calendarStartV1,
  frequencyReadingV1,
  studentListReadV1,
  schoolCalendarDaysV1,
  schoolCalendarV1,
  schoolDaysOfV1,
  schoolYearProgressOfV1,
} from '../../../shared/student-portal-contracts/school-calendar-v1';

describe('school calendar (owner decision 22/10/2026)', () => {
  it('starts 2026 from the official calendar, month by month: 200 school days', () => {
    const days = officialCalendar2026V1();
    expect(schoolCalendarDaysV1.safeParse(days).success).toBe(true);
    const school = schoolDaysOfV1(days);
    expect(school).toHaveLength(200);
    const perMonth = Object.fromEntries(
      Array.from({ length: 12 }, (_, index) => {
        const month = String(index + 1).padStart(2, '0');
        return [month, school.filter((date) => date.slice(5, 7) === month).length];
      }),
    );
    // As printed on the official calendar ("(xx DIAS LETIVOS)" under each month).
    expect(perMonth).toEqual({
      '01': 0,
      '02': 6,
      '03': 23,
      '04': 20,
      '05': 21,
      '06': 22,
      '07': 13,
      '08': 22,
      '09': 22,
      '10': 20,
      '11': 20,
      '12': 11,
    });
    // Its trimesters: 59, 68 and 73 days.
    const between = (from: string, to: string) =>
      school.filter((date) => date >= from && date <= to).length;
    expect([
      between('2026-02-23', '2026-05-15'),
      between('2026-05-18', '2026-08-31'),
      between('2026-09-01', '2026-12-15'),
    ]).toEqual([59, 68, 73]);
    expect(schoolYearProgressOfV1(days, '2026-10-22')).toEqual({
      schoolDays: 200,
      remaining: 39,
      firstDay: '2026-02-23',
      lastDay: '2026-12-15',
    });
    // The six Saturdays the Smecel had and the official calendar does not.
    for (const date of [
      '2026-04-18',
      '2026-05-09',
      '2026-05-16',
      '2026-06-27',
      '2026-07-04',
      '2026-07-18',
    ])
      expect(school).not.toContain(date);
  });

  it('never takes more than 200 school days', () => {
    const days = officialCalendar2026V1();
    const one = [...days, { date: '2026-12-19', kind: 'sabado-letivo' as const }];
    expect(schoolCalendarDaysV1.safeParse(one).success).toBe(false);
  });

  it('opens the year on the first day of a complete calendar only', () => {
    const complete = officialCalendar2026V1();
    const first = '2026-02-23';
    const without = (date: string) => complete.filter((day) => day.date !== date);
    const moved = [...without('2026-12-15'), { date: '2026-02-20', kind: 'letivo' as const }];
    // Before the classes: a draft opens nothing, and a complete one can go back to a draft.
    expect(calendarStartV1([], null, '2026-01-10')).toBeNull();
    expect(calendarStartV1(without('2026-12-15'), null, '2026-01-10')).toBeNull();
    expect(calendarStartV1(complete, null, '2026-01-10')).toBe(first);
    expect(calendarStartV1(moved, first, '2026-01-10')).toBe('2026-02-20');
    expect(calendarStartV1(without('2026-12-15'), first, '2026-01-10')).toBeNull();
    // From the first day on the others change freely; the first one, with a complete calendar only.
    expect(calendarStartV1(without('2026-12-15'), first, first)).toBe(first);
    expect(calendarStartV1(moved, first, first)).toBe('2026-02-20');
    expect(calendarStartV1(without(first), first, first)).toBeUndefined();
    expect(calendarStartV1([], first, '2026-05-01')).toBeUndefined();
  });

  it('says how the frequência of the year is read on a day', () => {
    const lastLessonOn = (date: string) => [{ date, kind: 'letivo' as const }];
    // The last lesson on a Friday: the agenda goes on until the Monday, the button from the Tuesday.
    const friday = lastLessonOn('2027-12-17');
    expect(
      ['2027-12-17', '2027-12-18', '2027-12-20', '2027-12-21'].map((today) =>
        frequencyReadingV1(true, friday, today),
      ),
    ).toEqual(['agenda', 'agenda', 'agenda', 'button']);
    expect(frequencyReadingV1(true, lastLessonOn('2027-12-15'), '2027-12-16')).toBe('agenda');
    expect(frequencyReadingV1(true, lastLessonOn('2027-12-15'), '2027-12-17')).toBe('button');
    expect(frequencyReadingV1(false, friday, '2027-02-14')).toBe('closed');
    expect(frequencyReadingV1(true, [], '2027-12-21')).toBe('agenda');
  });

  it("reads a year's student list until its 31 December, and the roster no longer than the diary", () => {
    // The two years beside each other, from when the next one is opened.
    expect(studentListReadV1(2026, 'button', '2026-12-31', null)).toBe(true);
    expect(studentListReadV1(2027, 'closed', '2026-12-31', null)).toBe(true);
    // The year turned: only its own.
    expect(studentListReadV1(2026, 'button', '2027-01-01', null)).toBe(false);
    expect(studentListReadV1(2027, 'closed', '2027-01-01', null)).toBe(true);
    expect(studentListReadV1(2027, 'agenda', '2027-12-17', null)).toBe(true);
    // From 2027 on the list says each student's situation: after the classes it would change it.
    expect(studentListReadV1(2027, 'button', '2027-12-18', null)).toBe(false);
    expect(studentListReadV1(2028, 'closed', '2027-12-18', null)).toBe(true);
  });
  it("reads a year's student list until the day the school chose, that one included", () => {
    expect(studentListReadV1(2026, 'button', '2027-01-15', '2027-01-15')).toBe(true);
    expect(studentListReadV1(2026, 'button', '2027-01-16', '2027-01-15')).toBe(false);
    expect(studentListReadV1(2026, 'agenda', '2026-12-11', '2026-12-10')).toBe(false);
    // A day chosen by the school goes past the end of the classes too.
    expect(studentListReadV1(2027, 'button', '2027-12-20', '2027-12-20')).toBe(true);
  });
  it('refuses a day outside its year or marked twice', () => {
    const calendar = (academicYear: number, date: string) =>
      schoolCalendarV1.safeParse({
        academicYear,
        version: 1,
        days: [{ date, kind: 'letivo' }],
        startsOn: null,
      }).success;
    expect(calendar(2026, '2026-03-02')).toBe(true);
    expect(calendar(2027, '2027-02-22')).toBe(true);
    expect(calendar(2026, '2027-01-04')).toBe(false);
    expect(calendar(2027, '2026-12-15')).toBe(false);
    expect(calendar(2025, '2025-03-03')).toBe(false);
    expect(
      schoolCalendarDaysV1.safeParse([
        { date: '2026-03-02', kind: 'letivo' },
        { date: '2026-03-02', kind: 'feriado' },
      ]).success,
    ).toBe(false);
  });
});
