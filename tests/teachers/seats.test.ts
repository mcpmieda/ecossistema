import { claudeSays } from './invented-claude';
import { invented, NOW } from './invented-school';
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ActionV1, AssistantActionV1, SeatMoveV1 } from '../../shared/teachers/assistant-v1';
import type { Known } from '../../src/teachers/home/answers';
import { withNames } from '../../src/teachers/home/asked';
import { useAssistant } from '../../src/teachers/home/assistant';
import { useLesson } from '../../src/teachers/home/lesson/use-lesson';
import { useNotebook } from '../../src/teachers/home/notebook';
import { desksOf } from '../../src/teachers/home/plans';
import { placed, seated, seatOf, swapped, type Arrangement } from '../../src/teachers/home/seating';
import { seatsTold } from '../../src/teachers/home/seats/plan';
import { classTerm, openSchool, SCHOOL } from '../../src/teachers/school';

/** What Claude says to do. */
let claude: AssistantActionV1;
/** What is asked is kept by the school, which is not here. */
vi.mock('../../src/teachers/server', async (original) => ({
  ...(await original<object>()),
  askClaude: async () => claudeSays(claude),
  tellAsked: async () => null,
}));

/** In alphabetical order, with the sheriff's desk empty, the first row of a room with the door at the left is
 * _ ANA DAVI DIOGO DUDA ELIS, and the second FABIO GINA HUGO. */
const CLASSES = {
  '6A': [
    'ANA ROCHA',
    'DAVI REIS',
    'DIOGO LIMA',
    'DUDA REIS',
    'ELIS LIMA',
    'FABIO SA',
    'GINA PAZ',
    'HUGO LEAL',
  ],
  '7B': ['ANA PRADO', 'DAVI MOURA', 'DAVI NUNES'],
};
let known: Known;
beforeAll(() => {
  const [first] = invented().classes;
  openSchool(
    invented({
      classes: Object.entries(CLASSES).map(([code, names], at) => ({
        ...first!,
        id: String(at + 1),
        classId: code,
        code,
        room: 1,
        seats: [],
        students: names.map((name, index) => ({
          ...first!.students[index]!,
          id: `${code}-${index + 1}`,
          number: index + 1,
          name,
        })),
      })),
    }),
  );
  const termOf = (id: string) =>
    classTerm(SCHOOL.terms[0]!, SCHOOL.classes.find((group) => group.id === id)!.parts);
  known = {
    grades: Object.fromEntries(SCHOOL.classes.map((group) => [group.id, [...group.students]])),
    termOf,
    group: SCHOOL.classes[0]!,
    inSight: true,
    now: NOW,
    booked: [],
    partOf: ({ id }) => termOf(id).parts[1],
  };
});
type Move = Partial<SeatMoveV1>;
/** Of the 6A, each by the number in the call. */
const seat = (moves: Move[], asks = false): ActionV1<'seat'> => ({
  do: 'seat',
  class: '',
  moves: moves.map((move) => ({ who: '', to: 'swap', of: '', line: 0, desk: 0, ...move })),
  asks,
});
const [ANA, DAVI, FABIO, GINA, HUGO] = ['6A:1', '6A:2', '6A:6', '6A:7', '6A:8'] as const;
const SWAP = seat([{ who: DAVI, of: GINA }]);
const IN_ORDER = seat([{ to: 'alphabetical' }]);
const told = (action: ActionV1<'seat'>) => {
  const { line, cards, plan } = seatsTold(action, known);
  return { line: withNames(line, known.grades), cards, plan };
};

describe('a student who goes to another seat', () => {
  it.each<[Move, string]>([
    [
      { of: GINA },
      'Davi e Gina trocam de lugar: Davi na 2ª carteira da 2ª fila, Gina na 1ª carteira da 3ª fila.',
    ],
    [
      { to: 'desk', line: 2, desk: 2 },
      'Davi e Gina trocam de lugar: Davi na 2ª carteira da 2ª fila, Gina na 1ª carteira da 3ª fila.',
    ],
    [
      { to: 'behind', of: ANA },
      'Davi e Gina trocam de lugar: Davi na 2ª carteira da 2ª fila, Gina na 1ª carteira da 3ª fila.',
    ],
    [{ to: 'back' }, 'Davi vai para a 6ª carteira da 3ª fila.'],
    [{ to: 'beside', of: HUGO }, 'Davi vai para a 2ª carteira da 4ª fila.'],
    [{ to: 'front' }, 'Davi já senta na 1ª carteira da 3ª fila.'],
    [
      { to: 'desk', line: 1, desk: 1 },
      'A 1ª carteira da fila da porta é a do xerife e fica sempre vazia.',
    ],
    [{ to: 'ahead', of: ANA }, 'Não há carteira na frente de Ana.'],
  ])('%o: %s', (move, line) => {
    expect(told(seat([{ who: DAVI, ...move }])).line).toBe(line);
  });

  it('moves several, one after the other, and nobody who was just placed', () => {
    const beside = { to: 'beside', of: HUGO } as const;
    const { plan } = told(
      seat([
        { who: ANA, ...beside },
        { who: DAVI, ...beside },
      ]),
    );
    expect([plan!.to.seats[9], plan!.to.seats[7]]).toEqual(['6A-1', '6A-2']);
  });

  it('asks which of two with the same name', () => {
    const { line, cards } = told({ ...seat([{ who: '7B:2|7B:3', of: '7B:1' }]), class: '7B' });
    expect(line).toBe('De quem você fala?');
    expect(cards).toHaveLength(2);
    expect(seatsTold(cards![0]!.action as never, known).line).toContain('{7B:2} e {7B:1}');
  });

  it('is only of a godparent of the class, and who sits where is of any teacher of it', () => {
    const [group] = SCHOOL.classes;
    const { godparents } = group!;
    group!.godparents = [{ oid: 'another', name: 'Otávio Reis' }];
    expect(told(SWAP)).toMatchObject({ plan: undefined });
    expect(told(SWAP).line).toContain('Otávio Reis');
    expect(told(seat([{ who: GINA, to: 'desk' }], true)).line).toContain('Gina senta');
    group!.godparents = godparents;
  });

  it('goes from where each one sits now, also before the school has it', () => {
    const seats = ['6A-2', ...Array.from({ length: 35 }, () => null)];
    const where = seat([{ who: DAVI, to: 'desk' }], true);
    const { line } = seatsTold(where, { ...known, seating: { seats, sharing: [] } });
    expect(line).toBe('{6A:2} senta na 1ª carteira da fila da porta.');
  });

  it('takes what Claude read: a number without its class, and no move at all', () => {
    const move = { who: '2', to: 'swap', of: '6A:7', line: 0, desk: 0 } as const;
    const one = { do: 'seat', class: '', asks: false } as const;
    expect(seatsTold({ ...one, moves: [move] }, known).line).toContain('{6A:2} e {6A:7}');
    expect(seatsTold({ ...one, moves: [] }, known).line).toContain('Não entendi o lugar');
    const line = (change: object) =>
      seatsTold({ ...one, moves: [{ ...move, ...change }] }, known).line;
    expect(line({ of: '' })).toBe('Com quem é a troca?');
    for (const to of ['beside', 'ahead', 'behind'])
      expect(line({ to, of: '' })).toBe('Perto de quem?');
    for (const to of ['swap', 'desk', 'front'])
      expect(line({ to, who: '' })).toBe('Quem muda de lugar?');
    expect(line({ who: '{6A:2}', of: ' 6A:7' })).toContain('{6A:2} e {6A:7}');
    const asks = {
      ...one,
      asks: true,
      moves: [{ ...move, who: '', to: 'beside', of: '' }],
    } as const;
    expect(seatsTold({ ...asks, moves: [...asks.moves] }, known).line).toBe(
      'De que lugar você fala?',
    );
    const desk = { ...move, to: 'desk', of: '', line: 9 } as const;
    expect(seatsTold({ ...one, moves: [desk] }, known).line).toContain('6 filas de 6 carteiras');
  });

  it('puts the class in alphabetical order', () => {
    expect(told(IN_ORDER).line).toBe('O 6A já está assim.');
    SCHOOL.classes[0]!.seats = ['6A-2', '6A-1'];
    expect(told(IN_ORDER).line).toMatch(/^O 6A volta à ordem alfabética/u);
    SCHOOL.classes[0]!.seats = [];
  });
});

describe('who sits where', () => {
  it.each<[Move, string]>([
    [{ who: GINA, to: 'desk' }, 'Gina senta na 2ª carteira da 2ª fila.'],
    [{ to: 'beside', of: GINA }, 'Ao lado de Gina sentam Fabio e Hugo.'],
    [{ to: 'behind', of: GINA }, 'Atrás de Gina não senta ninguém.'],
    [{ to: 'desk', line: 2, desk: 2 }, 'Na 2ª carteira da 2ª fila senta Gina.'],
    [{ to: 'desk', line: 1 }, 'Na fila da porta, da frente para o fundo: Fabio.'],
    [
      { who: GINA, to: 'beside', of: HUGO },
      'Sim: Gina senta na 2ª carteira da 2ª fila; Hugo senta na 2ª carteira da 3ª fila.',
    ],
  ])('%o: %s', (move, line) => {
    expect(told(seat([move], true)).line).toBe(line);
  });
});

const sitting = ({ id, seats, room }: (typeof SCHOOL.classes)[number]): Arrangement => ({
  seats: seated(seats, known.grades[id]!, desksOf(room)),
  sharing: [],
});
const robot = () => {
  const [group, other] = SCHOOL.classes;
  const back = vi.fn();
  const onSeats = vi.fn(async (_: Arrangement) => back);
  const [onOpen, onSeatsBack] = [vi.fn(), vi.fn()];
  const initialProps = {
    ...{ grades: known.grades, termOf: known.termOf, part: undefined, page: 'mapa', now: NOW },
    ...{
      isYear: false,
      student: null,
      onNear: () => undefined,
      booked: [],
      group: group!,
      seating: sitting(group!),
      onSeats,
      onOpen,
    },
    ...{
      onSave: () => true,
      onSaveMany: () => null,
      onBook: () => ({ line: '' }),
      onParts: () => undefined,
      onSeatsBack,
    },
    student: null,
    lesson: renderHook(useLesson).result.current,
  };
  const { result, rerender } = renderHook(
    (props: typeof initialProps) => useAssistant({ ...props, notebook: useNotebook() }),
    { initialProps },
  );
  /** With what Claude says to do, unless the page takes it by itself. */
  const ask = (said: string | AssistantActionV1) => {
    if (typeof said !== 'string') claude = said;
    const text = typeof said === 'string' ? said : 'muda os lugares';
    return act(async () => void (await result.current.ask(text)));
  };
  const change = (now: Partial<typeof initialProps>) => rerender({ ...initialProps, ...now });
  const undo = () => act(async () => void result.current.answer.action!.act());
  const said = () => result.current.answer.line;
  return { ask, change, undo, back, onSeats, onSeatsBack, onOpen, other: other!, said };
};

describe('the yes to how a class would sit', () => {
  const ASKED = /^O 6A volta à ordem alfabética.*Posso mudar\?$/u;
  // The first two of the call are in the place of each other.
  beforeEach(() => void (SCHOOL.classes[0]!.seats = ['6A-2', '6A-1']));
  afterEach(() => void (SCHOOL.classes[0]!.seats = []));

  it('is not asked for of one or two: they are there at once', async () => {
    const { ask, onSeats, said } = robot();
    await ask(SWAP);
    expect(onSeats).toHaveBeenCalledOnce();
    expect(said()).toMatch(/^Davi e Gina trocam de lugar/u);
  });
  it('is of the class it was asked of, and not of the one that is there by now', async () => {
    const { ask, change, onSeats, onOpen, other, said } = robot();
    await ask(IN_ORDER);
    expect(said()).toMatch(ASKED);
    change({ group: other, seating: sitting(other) });
    await ask('sim');
    expect(onSeats).not.toHaveBeenCalled();
    expect(onOpen).toHaveBeenLastCalledWith({ group: '1', page: 'mapa' });
    expect(said()).toMatch(ASKED);
  });

  it('is of the class as it is, when somebody else arranged it meanwhile', async () => {
    const { ask, change, onSeats, said } = robot();
    await ask(IN_ORDER);
    const [group] = SCHOOL.classes;
    // Hugo and Fabio changed places.
    change({ seating: swapped(sitting(group!), '6A-8', '6A-6') });
    await ask('sim');
    expect(onSeats).not.toHaveBeenCalled();
    expect(said()).toMatch(/^O mapa mudou.*Posso mudar\?$/u);
    await ask('sim');
    const [[saved]] = onSeats.mock.calls as [[Arrangement]];
    expect(['6A-1', '6A-2', '6A-6', '6A-8'].map((id) => saved.seats.indexOf(id))).toEqual([
      1, 2, 6, 8,
    ]);
  });
});

describe('the seats while two share one', () => {
  /** Davi went to the seat of Ana. */
  const shared = () => {
    const now = sitting(SCHOOL.classes[0]!);
    return placed(now, '6A-2', seatOf(now, '6A-1'));
  };
  const asked = (action: ActionV1<'seat'>) => {
    const { line, plan } = seatsTold(action, { ...known, seating: shared() });
    return { line: withNames(line, known.grades), plan };
  };
  it.each<[Move, boolean, string | RegExp]>([
    [{ who: DAVI, to: 'back' }, false, 'Davi vai para a 6ª carteira da 2ª fila.'],
    [{ who: DAVI, to: 'free' }, false, 'Davi vai para a 1ª carteira da 3ª fila.'],
    [
      { who: DAVI, of: GINA },
      false,
      'Davi e Gina trocam de lugar: Davi na 2ª carteira da 2ª fila, Gina na 1ª carteira da 2ª fila.',
    ],
    [{ who: DAVI, to: 'beside', of: HUGO }, false, 'Davi vai para a 2ª carteira da 4ª fila.'],
    [{ to: 'desk', line: 2, desk: 1 }, true, /sentam Ana e Davi\.$/u],
    [{ to: 'free' }, true, /^Vazias: fila da porta, 3ª, .*; 3ª fila, 1ª, /u],
  ])('%o', (move, asks, line) => {
    expect(asked(seat([move], asks)).line).toMatch(line);
  });
  it('are one each again once he goes, and go back as they were when it is said so', async () => {
    expect(asked(seat([{ who: DAVI, to: 'back' }])).plan!.to.sharing).toEqual([]);
    expect(asked(SWAP).plan!.to.sharing).toMatchObject([{ id: '6A-7' }]);
    const { ask, change, onSeatsBack, said } = robot();
    change({ seating: shared() });
    await ask('desfaz');
    expect(onSeatsBack).toHaveBeenCalledOnce();
    expect(said()).toBe('Desfiz: o mapa voltou como estava.');
  });
});

describe('the undo of how a class was made to sit', () => {
  it('is of that class, while it still sits so', async () => {
    const { ask, change, undo, back, onSeats, onOpen, other, said } = robot();
    await ask(SWAP);
    const [[seating]] = onSeats.mock.calls as [[Arrangement]];
    change({ group: other, seating: sitting(other) });
    await undo();
    expect(back).not.toHaveBeenCalled();
    expect(onOpen).toHaveBeenLastCalledWith({ group: '1', page: 'mapa' });
    expect(said()).toBe('Para voltar atrás, use o Desfazer do mapa do 6A.');

    change({});
    await ask(SWAP);
    change({ seating });
    await undo();
    expect(back).toHaveBeenCalledOnce();
    expect(said()).toMatch(/^Desfiz/u);
  });
});
