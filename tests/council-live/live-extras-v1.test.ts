import { afterEach, describe, expect, it, vi } from 'vitest';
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
import { withoutExtrasV1 } from '../../server/gradebook/council-live/room-state-v1';
import {
  liveCardV1,
  readClassRecordsV1,
} from '../../src/features/gradebook/council/live/council-live-client-v1';
import type {
  CouncilComponentV3,
  CouncilGradeV3,
} from '../../src/features/gradebook/council/council-marks-v3';
import { councilLiveExtrasKeyV1 as extrasKeyV1 } from '../../shared/gradebook-contracts/council/council-live-basics-v1';

afterEach(() => {
  vi.unstubAllGlobals();
});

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

  it('draws a Saturday of lessons as a school day, and an ordinary one as no class', () => {
    const year = yearDaysV1({
      days: [
        { date: '2026-03-13', shift: 'MATUTINO', slots: [1, 2], complete: true },
        { date: '2026-03-14', shift: 'MATUTINO', slots: [1, 2], complete: true },
      ],
      marks: [1, 2].map((slot) => ({
        date: '2026-03-14',
        shift: 'MATUTINO',
        slot,
        mark: 'X' as const,
      })),
      today: '2026-04-01',
      schoolDays: new Set(['2026-03-13', '2026-03-14']),
      first: '2026-03-13',
      last: '2026-03-21',
    });
    // Fri ok, Sat (letivo) missed, Sun, then a week with no school days in the calendar.
    expect(year?.days.slice(0, 3)).toBe('oa-');
  });

  it('calls a past school day without lessons "sem aula" once the diary was read after it', () => {
    const year = yearDaysV1({
      days: [{ date: '2026-03-04', shift: 'MATUTINO', slots: [1, 2], complete: true }],
      marks: [],
      today: '2026-03-10',
      schoolDays: new Set(['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05']),
      first: '2026-03-02',
      last: '2026-03-05',
      readOn: '2026-03-04',
    });
    // Mon and Tue before the last reading: no lesson; Wed ok; Thu after it: not counted yet.
    expect(year?.days).toBe('--o.');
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
  attendance: { first: '2026-02-02', days: 'oosaj-.' },
  incidents: [{ kind: 'Suspensão', date: '2026-08-12', days: 3, text: 'Relato sintético.' }],
};

describe('the card the phones see', () => {
  it('takes only teacher, director and visitor, and the trimesters and the year in its contract', () => {
    expect(councilLiveRoleV1.options).toEqual(['teacher', 'director', 'observer']);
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
    expect(light.incidents).toBeUndefined();
    expect(extrasKeyV1({ ...card, incidents: [] })).not.toBe(extrasKeyV1(card));
    expect(light.components[0]).toEqual({ subject: 'MATEMÁTICA', mark: '35,0', below: true });
    expect(extrasKeyV1(card)).toMatch(/^3:7:[0-9a-z]+$/u);
    expect(extrasKeyV1({ ...card, attendance: null })).not.toBe(extrasKeyV1(card));
    // Same size, another content (a day counted, a mark corrected): another key.
    const days = card.attendance!.days;
    const other = {
      ...card,
      attendance: {
        ...card.attendance!,
        days: `${days.slice(0, -1)}${days.endsWith('o') ? 'a' : 'o'}`,
      },
    };
    expect(extrasKeyV1(other)).not.toBe(extrasKeyV1(card));
    expect(extrasKeyV1(null)).toBe('');
  });
});

describe('the card the Centro sends to the phones', () => {
  const grade = (
    valueMilli: number | null,
    level: CouncilGradeV3['level'] = 'at-or-above',
  ): CouncilGradeV3 => ({ valueMilli, state: 'complete', level });
  const none: CouncilGradeV3 = {
    valueMilli: null,
    state: 'not-applicable',
    level: 'not-classified',
  };
  const component = (offerId: number, subject: string): CouncilComponentV3 => ({
    offerId,
    subject,
    terms: [grade(8000, 'below'), grade(20_000), grade(21_000)],
    termRecoveries: [none, none, none],
    annual: grade(49_000),
    recovery: none,
    result: 'approved-direct',
  });
  const term = (instruments: object[], showParallel = false) => ({
    term: 1,
    regular: { maximumMilli: 30_000 },
    showParallel,
    instruments,
  });
  const student = {
    id: 7,
    name: 'ALUNO SINTETICO',
    eligibility: { eligible: true, code: 'eligible' as const, failedComponentCount: 1 },
    decision: null,
    votes: null,
    components: [component(11, 'MATEMÁTICA')],
  };
  const base = {
    student,
    year: 2026,
    classId: 3,
    classLabel: '8º ANO B',
    situation: 'Em conselho',
    record: undefined,
    photo: null,
  };

  it('sends each trimester as the Desempenho shows it', () => {
    const instruments = [
      { slot: 1, label: 'Prova <final> de frações', maximumMilli: 10_000, valueMilli: 4000 },
      { slot: 2, label: 'Trabalho', maximumMilli: 10_000, valueMilli: null, notDone: true },
      // The parallel test where it does not apply stays out, as on the Desempenho.
      { slot: 3, label: 'Prova paralela', maximumMilli: 30_000, valueMilli: null },
      {
        slot: 1,
        label: 'Avaliação diagnóstica de leitura e interpretação de textos',
        maximumMilli: null,
        valueMilli: 2000,
      },
    ];
    const detail = [term(instruments), term([]), term([], true)];
    const card = liveCardV1({ ...base, detail: new Map([[11, detail as never]]) });
    expect(councilLiveCardSchemaV1.safeParse(card).success).toBe(true);
    const [first, second] = card.components[0]!.terms!;
    expect(first).toMatchObject({ mark: '8,0', max: '30,0', rec: null, low: true });
    expect(first!.items).toEqual([
      { label: 'Prova final de frações', max: '10,0', value: '4,0' },
      { label: 'Trabalho', max: '10,0', value: 'Não fez' },
      { label: 'Avaliação diagnóstica de leitura e…', max: null, value: '2,0' },
    ]);
    expect(second!.items).toEqual([]);
  });

  it('says which marks go with the dot of an assessment not done', () => {
    const partial = (valueMilli: number) => ({ ...grade(valueMilli), state: 'partial' as const });
    const missed: CouncilComponentV3 = {
      ...component(11, 'MATEMÁTICA'),
      terms: [partial(18_000), grade(20_000), grade(21_000)],
      annual: partial(59_000),
    };
    const components = [missed, component(12, 'HISTÓRIA')];
    const detail = [term([]), term([]), term([])];
    const card = liveCardV1({
      ...base,
      student: { ...student, components },
      detail: new Map(components.map((item) => [item.offerId, detail as never])),
    });
    expect(councilLiveCardSchemaV1.safeParse(card).success).toBe(true);
    expect(card.components.map((item) => item.partial)).toEqual([true, undefined]);
    expect(card.components[0]!.terms!.map((item) => item.partial)).toEqual([
      true,
      undefined,
      undefined,
    ]);
    // The year's total with the recovery complete is the mark shown: nothing is missing from it.
    const recovered = { ...missed, recovery: grade(60_000) };
    const after = liveCardV1({ ...base, student: { ...student, components: [recovered] } });
    expect(after.components[0]).toMatchObject({ mark: '60,0' });
    expect(after.components[0]!.partial).toBeUndefined();
  });

  it('sends the disciplinary records of the student, and tells none from not read', () => {
    const of = (incidents: CouncilLiveCardV1['incidents']) =>
      liveCardV1({
        ...base,
        record: { number: 4, presence: null, attendance: null, incidents },
      });
    const one = { kind: 'Advertência', date: '2026-03-10', days: null, text: 'Relato sintético.' };
    expect(of([one]).incidents).toEqual([one]);
    expect(of([]).incidents).toEqual([]);
    expect(of(null).incidents).toBeNull();
    expect(liveCardV1(base).incidents).toBeNull();
    // Accounts too long for the room: what and when each was still goes.
    const heavy = of(Array.from({ length: 15 }, () => ({ ...one, text: 'x'.repeat(8000) })));
    expect(JSON.stringify(heavy).length).toBeLessThanOrEqual(80_000);
    expect(heavy.incidents).toHaveLength(15);
    expect(heavy.incidents![0]).toEqual({ ...one, text: null });
    expect(councilLiveCardSchemaV1.safeParse(heavy).success).toBe(true);
  });

  it('sends "not known" for a student whose records the Conciliação cannot tie, not none', async () => {
    const student = (id: number) => ({
      id,
      name: 'ALUNO SINTETICO',
      number: id,
      situation: 'EM CURSO',
      enrollment: null,
      components: [],
      profile: null,
      frequency: null,
    });
    const asked: unknown[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_route: string, init: RequestInit) => {
        const body = JSON.parse(String(init.body)) as { operation?: string };
        asked.push(body);
        return Response.json(
          body.operation === 'incidents'
            ? {
                contractVersion: 1,
                state: 'incidents',
                year: 2026,
                classId: 10,
                students: [],
                unlinked: [2],
              }
            : {
                contractVersion: 1,
                state: 'ready',
                year: 2026,
                stamp: '1',
                grades: '1',
                classGroup: { id: 10, label: '6A', name: '6º ANO A' },
                regime: [1, 2, 3].map(() => ({ maximumMilli: 30000, minimumMilli: 18000 })),
                schoolDays: null,
                students: [student(1), student(2)],
              },
        );
      }),
    );
    const records = await readClassRecordsV1(2026, 10, new AbortController().signal);
    expect(asked).toContainEqual(
      expect.objectContaining({ operation: 'incidents', unlinked: true }),
    );
    expect([records.get(1)?.incidents, records.get(2)?.incidents]).toEqual([[], null]);
  });

  it('leaves the assessments out of a card too heavy, and says so', () => {
    const many = Array.from({ length: 16 }, (_, index) => ({
      slot: 1,
      label: `Avaliação ${index} ${'x'.repeat(30)}`,
      maximumMilli: 10_000,
      valueMilli: 5000,
    }));
    const detail = [term(many), term(many), term(many)];
    const components = Array.from({ length: 40 }, (_, index) =>
      component(100 + index, `COMPONENTE ${index}`),
    );
    const card = liveCardV1({
      ...base,
      student: { ...student, components },
      detail: new Map(components.map((item) => [item.offerId, detail as never])),
    });
    expect(JSON.stringify(card).length).toBeLessThanOrEqual(80_000);
    expect(card.components[0]!.terms![0]).toMatchObject({ mark: '8,0', items: null });
    expect(councilLiveCardSchemaV1.safeParse(card).success).toBe(true);
  });
});
