// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { frequencyCommentV2 } from '../../shared/attendance-contracts/frequency-comment-v2';
import type { FrequencySummaryV2 } from '../../shared/attendance-contracts/frequency-v2';

/*
 * The sentence about the absences (owner decisions 22/10/2026), on a synthetic year of 5-lesson
 * weekdays: days in "cerca de" from the student's own lessons per day, unjustified absences only,
 * Saturdays never a trend, the first sentence that applies.
 */
type MarkV2 = FrequencySummaryV2['marks'][number];
const TODAY = '2026-10-22';
/** The weekdays before today, most recent last, from 23/02. */
const weekdays = (() => {
  const dates: string[] = [];
  for (let at = Date.parse('2026-02-23T12:00:00Z'); ; at += 86_400_000) {
    const date = new Date(at).toISOString().slice(0, 10);
    if (date >= TODAY) break;
    const day = new Date(at).getUTCDay();
    if (day >= 1 && day <= 5) dates.push(date);
  }
  return dates;
})();
const lessonDay = (date: string) => ({
  date,
  shift: 'MATUTINO',
  slots: [1, 2, 3, 4, 5],
  complete: true,
});
const dayAbsent = (date: string, mark: 'X' | 'J' = 'X'): MarkV2[] =>
  [1, 2, 3, 4, 5].map((slot) => ({ date, slot, shift: 'MATUTINO', mark, classLabels: ['TURMA'] }));
const year = (absentDates: readonly string[], extra: { days?: string[]; mark?: 'X' | 'J' } = {}) =>
  frequencyCommentV2({
    months: [
      {
        days: [...weekdays, ...(extra.days ?? [])].map(lessonDay),
        marks: absentDates.flatMap((date) => dayAbsent(date, extra.mark)),
      },
    ],
    today: TODAY,
    schoolDays: 200,
    remainingSchoolDays: 39,
  });
const recent = (count: number) => weekdays.slice(-count);
const older = (count: number, step = 3) =>
  weekdays.slice(0, count * step).filter((_, index) => index % step === 0);

describe('frequency comment (owner decisions 22/10/2026)', () => {
  it('more than 50 days: already over the maximum, in days', () => {
    expect(year(older(52, 2))).toEqual({
      kind: 'over-limit',
      tone: 'alert',
      text: 'Já faltou cerca de 52 dias. Pode reprovar por falta.',
    });
  });

  it('missing at this pace until the last school day passes 50: will pass', () => {
    // 30 old days plus 12 of the last 20 weekdays (60%): 42 now, about 23 more in 39 days.
    const comment = year([
      ...older(30, 3).filter((date) => date < weekdays.at(-20)!),
      ...recent(20).filter((_, index) => index % 5 < 3),
    ]);
    expect(comment?.kind).toBe('will-pass');
    expect(comment?.text).toMatch(
      /^Já faltou cerca de \d+ dias\. Faltando assim, pode reprovar por falta\.$/u,
    );
  });

  it('no pace from less than two days missed (owner decision 29/11/2026)', () => {
    const start = (absent: Record<string, number>, today: string, remainingSchoolDays = 199) =>
      frequencyCommentV2({
        months: [
          {
            days: Object.keys(absent).map(lessonDay),
            marks: Object.entries(absent).flatMap(([date, count]) =>
              dayAbsent(date).slice(0, count),
            ),
          },
        ],
        today,
        schoolDays: 200,
        remainingSchoolDays,
      });
    // Two lessons of five on the first day: never "cerca de 0 dias".
    expect(start({ '2026-02-02': 2 }, '2026-02-03')).toBeNull();
    // One whole day missed at the start: no warning yet.
    expect(start({ '2026-02-02': 5 }, '2026-02-03')).toBeNull();
    expect(start({ '2026-02-02': 0, '2026-02-03': 5 }, '2026-02-04')).toBeNull();
    // A short history later in the year (a student transferred in): one whole day of two read.
    expect(start({ '2026-08-03': 5, '2026-08-04': 0 }, '2026-08-05', 100)).toBeNull();
    // Two whole days of the first three: the pace now warns.
    expect(start({ '2026-02-02': 5, '2026-02-03': 0, '2026-02-04': 5 }, '2026-02-05')).toEqual({
      kind: 'will-pass',
      tone: 'alert',
      text: 'Já faltou cerca de 2 dias. Faltando assim, pode reprovar por falta.',
    });
  });

  it('from 30 days on: a warning that never names the limit', () => {
    // 31 whole days long ago, none lately: not "will pass", but near the limit.
    expect(year(older(31, 3))).toEqual({
      kind: 'near-limit',
      tone: 'alert',
      text: 'Já faltou cerca de 31 dias. Mais faltas podem reprovar.',
    });
  });

  it('three weekdays in a row without coming, unjustified; a Saturday between never breaks it', () => {
    const lastThree = recent(3);
    expect(year(lastThree)).toEqual({
      kind: 'in-a-row',
      tone: 'alert',
      text: `Não vem à escola desde ${lastThree[0]!.slice(8)}/${lastThree[0]!.slice(5, 7)} (3 dias seguidos).`,
    });
    // Justified days are never "sem vir".
    expect(year(lastThree, { mark: 'J' })?.kind).not.toBe('in-a-row');
    // A symbolic Saturday in the diary (automatic attendance) does not end the streak.
    expect(year(lastThree, { days: ['2026-10-17'] })?.kind).toBe('in-a-row');
  });

  it('missing more in the last four weeks than before', () => {
    const recentDays = recent(20).filter((_, index) => index % 4 === 0 && index < 19);
    expect(year(recentDays)).toEqual({
      kind: 'rising',
      tone: 'alert',
      text: 'Faltou cerca de 5 dias nas últimas 4 semanas. Antes, faltava menos.',
    });
    // A student who arrived less than four weeks ago has no "antes" to compare with.
    const arrived = recent(10);
    expect(
      frequencyCommentV2({
        months: [
          {
            days: arrived.map(lessonDay),
            marks: arrived.filter((_, index) => index % 2 === 0).flatMap((date) => dayAbsent(date)),
          },
        ],
        today: TODAY,
        schoolDays: 200,
        remainingSchoolDays: 39,
      })?.kind,
    ).not.toBe('rising');
  });

  it('whole days mostly on one weekday', () => {
    const mondays = weekdays
      .filter((date) => new Date(`${date}T12:00:00Z`).getUTCDay() === 1 && date < weekdays.at(-20)!)
      .slice(0, 9);
    expect(year(mondays)).toEqual({
      kind: 'weekday',
      tone: 'alert',
      text: 'Falta muito às segundas-feiras.',
    });
  });

  it('missing much less lately', () => {
    // Two lessons of five on every third old weekday (about 13%, never a whole day), none in the
    // last four weeks: improving wins over "none recently".
    const marks = weekdays
      .slice(0, -20)
      .filter((_, index) => index % 3 === 0)
      .flatMap((date) =>
        [1, 2].map((slot) => ({
          date,
          slot,
          shift: 'MATUTINO',
          mark: 'X' as const,
          classLabels: ['TURMA'],
        })),
      );
    // About 21 days in all: below the 30 of "perto do limite".
    const comment = frequencyCommentV2({
      months: [{ days: weekdays.map(lessonDay), marks }],
      today: TODAY,
      schoolDays: 200,
      remainingSchoolDays: 39,
    });
    expect(comment).toEqual({
      kind: 'improving',
      tone: 'good',
      text: 'Está faltando menos dias. Continue assim!',
    });
  });

  it('good news: no absence this year, or none in the last four weeks', () => {
    expect(year([])).toEqual({
      kind: 'none-this-year',
      tone: 'good',
      text: 'Nenhuma falta este ano. Parabéns!',
    });
    expect(year([weekdays[10]!])).toEqual({
      kind: 'none-recently',
      tone: 'good',
      text: 'Nenhuma falta nas últimas 4 semanas. Muito bem!',
    });
    // A justified absence is still an absence (owner request 01/11/2026): no "Nenhuma falta" over it.
    expect(year(recent(5), { mark: 'J' })).toBeNull();
    expect(year([weekdays[10]!], { mark: 'J' })?.kind).toBe('none-recently');
  });

  it('a mark on a position the reading of its day does not hold is never "sem falta"', () => {
    const sixth = (date: string): MarkV2 => ({ date, slot: 6, shift: 'MATUTINO', mark: 'X' });
    const comment = (dates: readonly string[], marks: MarkV2[]) =>
      frequencyCommentV2({
        months: [{ days: dates.map(lessonDay), marks }],
        today: TODAY,
        schoolDays: 200,
        remainingSchoolDays: 39,
      });
    // The calendar shows the 6th lesson "Faltou" on a day read incomplete: no praise at the top.
    expect(comment(['2026-10-19', '2026-10-20'], [sixth('2026-10-20')])).toBeNull();
    // On a date with no lesson day as well.
    expect(comment(['2026-10-19'], [sixth('2026-10-20')])).toBeNull();
    // An old one still counts as an absence this year, not in the last four weeks.
    expect(comment(weekdays, [sixth(weekdays[10]!)])?.kind).toBe('none-recently');
  });

  it('nothing to say: no sentence', () => {
    expect(year([weekdays[10]!, recent(10)[0]!])).toBeNull();
  });

  it('takes the limit from the calendar: a quarter of its school days (owner request 27/10/2026)', () => {
    const months = [
      { days: weekdays.map(lessonDay), marks: older(35, 2).flatMap((date) => dayAbsent(date)) },
    ];
    // 35 days: near the 50 of a 200-day year, past the 30 of a 120-day one.
    expect(
      frequencyCommentV2({ months, today: TODAY, schoolDays: 200, remainingSchoolDays: 0 })?.kind,
    ).toBe('near-limit');
    expect(
      frequencyCommentV2({ months, today: TODAY, schoolDays: 120, remainingSchoolDays: 0 })?.kind,
    ).toBe('over-limit');
  });
});

/*
 * A day not read in full (or whose only mark is in conflict, which the server drops) shows as
 * "Leitura incompleta" in the ring and the calendar: the green "sem falta" sentences never count it
 * as a day without absence.
 */
const comment = (dates: readonly string[], isComplete: (date: string) => boolean) =>
  frequencyCommentV2({
    months: [
      {
        days: dates.map((date) => ({
          date,
          shift: 'MATUTINO',
          slots: [1, 2, 3, 4, 5],
          complete: isComplete(date),
        })),
        marks: [],
      },
    ],
    today: TODAY,
    schoolDays: 200,
    remainingSchoolDays: 39,
  });

describe('frequency comment with a day not read in full', () => {
  it('every day read: "Nenhuma falta este ano"', () => {
    expect(comment(weekdays, () => true)?.kind).toBe('none-this-year');
  });

  it('a day not read in full more than 30 days ago no longer takes the praise away (owner 13/11)', () => {
    expect(comment(weekdays, (date) => date !== weekdays[3])?.kind).toBe('none-this-year');
  });

  it('a day not read in full 29 days ago: no "Nenhuma falta este ano", still "nas últimas 4 semanas"', () => {
    // 2026-09-23 is 29 days before today and not among the twenty most recent weekdays.
    expect(weekdays.slice(-20)).not.toContain('2026-09-23');
    expect(comment(weekdays, (date) => date !== '2026-09-23')?.kind).toBe('none-recently');
  });

  it('a recent day not read in full: no green sentence at all', () => {
    expect(comment(weekdays, (date) => date !== weekdays.at(-2))).toBeNull();
  });

  it('today not read yet never blocks it', () => {
    expect(comment([...weekdays, TODAY], (date) => date !== TODAY)?.kind).toBe('none-this-year');
  });

  it('an FP of a day already over is a lesson without absence (owner decision 19/11/2026)', () => {
    const recent = weekdays.at(-2)!;
    const result = frequencyCommentV2({
      months: [
        {
          days: weekdays.map((date) => ({
            date,
            shift: 'MATUTINO',
            slots: [1, 2, 3, 4, 5],
            complete: true,
            ...(date === recent ? { pending: [3, 4, 5] } : {}),
          })),
          marks: [],
        },
      ],
      today: TODAY,
      schoolDays: 200,
      remainingSchoolDays: 39,
    });
    expect(result?.kind).toBe('none-this-year');
  });
});
