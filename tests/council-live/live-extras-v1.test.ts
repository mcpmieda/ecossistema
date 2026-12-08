import { describe, expect, it } from 'vitest';
import {
  dayKindV1,
  missedOfDayV1,
  yearDaysV1,
} from '../../shared/attendance-contracts/frequency-days-v1';
import {
  councilLiveCardSchemaV1,
  councilLiveRoleV1,
  type CouncilLiveCardV1,
} from '../../shared/gradebook-contracts/council/council-live-v1';
import { extrasKeyV1, withoutExtrasV1 } from '../../server/gradebook/council-live/room-state-v1';

const lessons = (shift: string, slots: number[], complete = true) => ({ shift, slots, complete });

describe('what a school day was', () => {
  it('reads a day by its absences, as the Portal does', () => {
    const day = [lessons('MATUTINO', [1, 2, 3, 4, 5])];
    expect(dayKindV1(missedOfDayV1(day, []))).toBe('clear');
    const some = [{ shift: 'MATUTINO', slot: 2, mark: 'X' as const }];
    expect(dayKindV1(missedOfDayV1(day, some))).toBe('partial');
    const all = [1, 2, 3, 4, 5].map((slot) => ({ shift: 'MATUTINO', slot, mark: 'X' as const }));
    expect(dayKindV1(missedOfDayV1(day, all))).toBe('full');
    const justified = all.map((mark) => ({ ...mark, mark: 'J' as const }));
    expect(dayKindV1(missedOfDayV1(day, justified))).toBe('justified');
    // One justified among unjustified ones is still an absence.
    expect(dayKindV1(missedOfDayV1(day, [...some, { ...some[0]!, slot: 3, mark: 'J' }]))).toBe(
      'partial',
    );
  });

  it('writes the year one letter a day: weekends and days off apart, today never counted', () => {
    const year = yearDaysV1({
      days: [
        { date: '2026-03-02', shift: 'MATUTINO', slots: [1, 2], complete: true },
        { date: '2026-03-03', shift: 'MATUTINO', slots: [1, 2], complete: true },
        { date: '2026-03-04', shift: 'MATUTINO', slots: [1, 2], complete: false },
        { date: '2026-03-06', shift: 'MATUTINO', slots: [1, 2], complete: true },
      ],
      marks: [{ date: '2026-03-03', shift: 'MATUTINO', slot: 1, mark: 'X' }],
      today: '2026-03-06',
      schoolDays: new Set(['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-06', '2026-03-09']),
      first: '2026-03-02',
      last: '2026-03-09',
    });
    // Mon ok, Tue some, Wed not read in full, Thu holiday, Fri today, weekend, Mon still to come.
    expect(year).toEqual({ first: '2026-03-02', days: 'os.-.--.' });
  });

  it('has nothing to say of an empty year', () => {
    expect(
      yearDaysV1({
        days: [],
        marks: [],
        today: '2026-03-01',
        schoolDays: undefined,
        first: '',
        last: '',
      }),
    ).toBeNull();
    expect(
      yearDaysV1({
        days: [],
        marks: [],
        today: '2026-03-01',
        schoolDays: undefined,
        first: '2026-04-01',
        last: '2026-03-01',
      }),
    ).toBeNull();
  });
});

const card: CouncilLiveCardV1 = {
  studentId: 7,
  classId: 3,
  year: 2026,
  classLabel: '8º ANO B',
  name: 'ALUNO SINTETICO',
  number: 4,
  situation: 'Recuperação pendente',
  photo: 'data:image/jpeg;base64,AAAA',
  components: [
    {
      subject: 'MATEMÁTICA',
      mark: '35,0',
      below: true,
      terms: [0, 1, 2].map(() => ({
        mark: '10,0',
        max: '30,0',
        rec: 'Pendente',
        low: true,
        items: [{ label: 'Avaliação 1', max: '10,0', value: 'Não fez' }],
      })),
    },
  ],
  presence: '88,0%',
  absences: 21,
  attendance: { first: '2026-02-02', days: 'oosaj-.' },
};

describe('the card the phones see', () => {
  it('takes the new roles as voters and the trimesters and the year in its contract', () => {
    expect(councilLiveRoleV1.options).toEqual([
      'teacher',
      'director',
      'vice',
      'coordinator',
      'observer',
    ]);
    expect(councilLiveCardSchemaV1.safeParse(card).success).toBe(true);
    // A card from a Centro page older than this one (no trimesters, no year) still passes.
    const { attendance: _attendance, ...old } = card;
    expect(
      councilLiveCardSchemaV1.safeParse({
        ...old,
        components: old.components.map(({ terms: _terms, ...component }) => component),
      }).success,
    ).toBe(true);
    // Only the letters of the days, never anything else.
    expect(
      councilLiveCardSchemaV1.safeParse({
        ...card,
        attendance: { first: '2026-02-02', days: '<b>' },
      }).success,
    ).toBe(false);
  });

  it('goes without what weighs to a phone that has it, and the key changes with it', () => {
    const light = withoutExtrasV1({ card }).card!;
    expect(light.photo).toBeNull();
    expect(light.attendance).toBeUndefined();
    expect(light.components[0]).toEqual({ subject: 'MATEMÁTICA', mark: '35,0', below: true });
    expect(extrasKeyV1(card)).toMatch(/^3:7:\d+:\d+:\d+$/u);
    expect(extrasKeyV1({ ...card, attendance: null })).not.toBe(extrasKeyV1(card));
    expect(extrasKeyV1(null)).toBe('');
  });
});
