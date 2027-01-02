import { invented, NOW } from './invented-school';
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Known } from '../../src/teachers/home/answers';
import { withNames } from '../../src/teachers/home/asked';
import { useAssistant } from '../../src/teachers/home/assistant';
import { useLesson } from '../../src/teachers/home/lesson/use-lesson';
import { useNotebook } from '../../src/teachers/home/notebook';
import { listener } from '../../src/teachers/home/hearing';
import { desksOf } from '../../src/teachers/home/plans';
import { placed, seated, seatOf, swapped, type Arrangement } from '../../src/teachers/home/seating';
import { seatsTold } from '../../src/teachers/home/seats/plan';
import { seatsIn } from '../../src/teachers/home/seats/said';
import { classTerm, openSchool, SCHOOL } from '../../src/teachers/school';

/** What is asked is kept by the school, which is not here. */
vi.mock('../../src/teachers/server', async (original) => ({
  ...(await original<object>()),
  tellAsked: () => undefined,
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
const read = (text: string, isOnMap = false) =>
  seatsIn({ heard: listener(known, true).listen(text) }, { isOnMap });
const told = (text: string, isOnMap = false) => {
  const action = read(text, isOnMap);
  const { line, cards, plan } = action ? seatsTold(action, known) : { line: null };
  return { line: line && withNames(line, known.grades), cards, plan };
};

describe('a student who goes to another seat', () => {
  it.each([
    'troca o Davi de lugar com a Gina',
    'troca o Davi com a Gina',
    'troca o lugar do Davi com o da Gina',
    'Davi e Gina trocam de lugar',
    'põe o Davi no lugar da Gina',
    'robô, por favor, troca o 2 com o 7 de lugar',
    'põe o Davi na segunda fila, segunda carteira',
    'coloca o Davi na 2ª carteira da 2ª fila',
    'senta o Davi atrás da Ana',
  ])('takes the place of who is there: %s', (text) => {
    expect(told(text).line).toBe(
      'Davi e Gina trocam de lugar: Davi na 2ª carteira da 2ª fila, Gina na 1ª carteira da 3ª fila.',
    );
  });

  it.each([
    ['põe o Davi no fundo', 'Davi vai para a 6ª carteira da 3ª fila.'],
    ['o Davi vai sentar lá atrás', 'Davi vai para a 6ª carteira da 3ª fila.'],
    ['põe o Davi do lado do Hugo', 'Davi vai para a 2ª carteira da 4ª fila.'],
    ['bota o Davi perto da porta', 'Davi vai para a 3ª carteira da fila da porta.'],
    [
      'põe a Gina na frente do Hugo',
      'Gina e Davi trocam de lugar: Gina na 1ª carteira da 3ª fila, Davi na 2ª carteira da 2ª fila.',
    ],
    ['põe o Davi na frente', 'Davi já senta na 1ª carteira da 3ª fila.'],
    [
      'põe o Davi na primeira carteira da fila da porta',
      'A 1ª carteira da fila da porta é a do xerife e fica sempre vazia.',
    ],
    ['põe o Davi na frente da Ana', 'Não há carteira na frente de Ana.'],
  ])('%s: %s', (text, line) => {
    expect(told(text).line).toBe(line);
  });

  it('moves several, one after the other, and nobody who was just placed', () => {
    const { plan } = told('põe a Ana do lado do Hugo e o Davi do lado do Hugo');
    expect([plan!.to.seats[9], plan!.to.seats[7]]).toEqual(['6A-1', '6A-2']);
  });

  it('asks which of two with the same name', () => {
    const { line, cards } = told('no 7B, troca o Davi com a Ana de lugar');
    expect(line).toBe('De quem você fala?');
    expect(cards).toHaveLength(2);
    expect(seatsTold(cards![0]!.action as never, known).line).toContain('{7B:2} e {7B:1}');
  });

  it('is only of a godparent of the class, and who sits where is of any teacher of it', () => {
    const [group] = SCHOOL.classes;
    const { godparents } = group!;
    group!.godparents = [{ oid: 'another', name: 'Otávio Reis' }];
    expect(told('troca o Davi com a Gina')).toMatchObject({ plan: undefined });
    expect(told('troca o Davi com a Gina').line).toContain('Otávio Reis');
    expect(told('onde senta a Gina?').line).toContain('Gina senta');
    group!.godparents = godparents;
  });

  it('goes from where each one sits now, also before the school has it', () => {
    const seats = ['6A-2', ...Array.from({ length: 35 }, () => null)];
    const seat = read('onde senta o Davi')!;
    const { line } = seatsTold(seat, { ...known, seating: { seats, sharing: [] } });
    expect(line).toBe('{6A:2} senta na 1ª carteira da fila da porta.');
  });

  it('takes what Claude read: a number without its class, and no move at all', () => {
    const move = { who: '2', to: 'swap', of: '6A:7', line: 0, desk: 0 } as const;
    const seat = { do: 'seat', class: '', asks: false } as const;
    expect(seatsTold({ ...seat, moves: [move] }, known).line).toContain('{6A:2} e {6A:7}');
    expect(seatsTold({ ...seat, moves: [] }, known).line).toContain('Não entendi o lugar');
    const line = (change: object) =>
      seatsTold({ ...seat, moves: [{ ...move, ...change }] }, known).line;
    expect(line({ of: '' })).toBe('Com quem é a troca?');
    for (const to of ['beside', 'ahead', 'behind'])
      expect(line({ to, of: '' })).toBe('Perto de quem?');
    for (const to of ['swap', 'desk', 'front'])
      expect(line({ to, who: '' })).toBe('Quem muda de lugar?');
    expect(line({ who: '{6A:2}', of: ' 6A:7' })).toContain('{6A:2} e {6A:7}');
    const asks = {
      ...seat,
      asks: true,
      moves: [{ ...move, who: '', to: 'beside', of: '' }],
    } as const;
    expect(seatsTold({ ...asks, moves: [...asks.moves] }, known).line).toBe(
      'De que lugar você fala?',
    );
    const desk = { ...move, to: 'desk', of: '', line: 9 } as const;
    expect(seatsTold({ ...seat, moves: [desk] }, known).line).toContain('6 filas de 6 carteiras');
  });

  it('puts the class in alphabetical order, and only where it is of the seats', () => {
    expect(told('coloca em ordem alfabética').line).toBeNull();
    expect(told('coloca em ordem alfabética', true).line).toBe('O 6A já está assim.');
    SCHOOL.classes[0]!.seats = ['6A-2', '6A-1'];
    expect(told('volta o mapa pra ordem da chamada').line).toMatch(
      /^O 6A volta à ordem alfabética/u,
    );
    SCHOOL.classes[0]!.seats = [];
  });
});

describe('who sits where', () => {
  it.each([
    ['onde senta a Gina?', 'Gina senta na 2ª carteira da 2ª fila.'],
    ['quem senta do lado da Gina', 'Ao lado de Gina sentam Fabio e Hugo.'],
    ['quem senta atrás da Gina?', 'Atrás de Gina não senta ninguém.'],
    ['quem senta na segunda carteira da segunda fila', 'Na 2ª carteira da 2ª fila senta Gina.'],
    ['quem senta na fila da porta', 'Na fila da porta, da frente para o fundo: Fabio.'],
    [
      'a Gina senta do lado do Hugo?',
      'Sim: Gina senta na 2ª carteira da 2ª fila; Hugo senta na 2ª carteira da 3ª fila.',
    ],
  ])('%s: %s', (text, line) => {
    expect(told(text).line).toBe(line);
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
  const ask = (text: string) => act(async () => void (await result.current.ask(text)));
  const change = (now: Partial<typeof initialProps>) => rerender({ ...initialProps, ...now });
  const undo = () => act(async () => void result.current.answer.action!.act());
  const said = () => result.current.answer.line;
  return { ask, change, undo, back, onSeats, onSeatsBack, onOpen, other: other!, said };
};

describe('the yes to how a class would sit', () => {
  const ALL = 'volta o mapa pra ordem da chamada';
  const ASKED = /^O 6A volta à ordem alfabética.*Posso mudar\?$/u;
  // The first two of the call are in the place of each other.
  beforeEach(() => void (SCHOOL.classes[0]!.seats = ['6A-2', '6A-1']));
  afterEach(() => void (SCHOOL.classes[0]!.seats = []));

  it('is not asked for of one or two: they are there at once', async () => {
    const { ask, onSeats, said } = robot();
    await ask('troca o Davi de lugar com a Gina');
    expect(onSeats).toHaveBeenCalledOnce();
    expect(said()).toMatch(/^Davi e Gina trocam de lugar/u);
  });
  it('is of the class it was asked of, and not of the one that is there by now', async () => {
    const { ask, change, onSeats, onOpen, other, said } = robot();
    await ask(ALL);
    expect(said()).toMatch(ASKED);
    change({ group: other, seating: sitting(other) });
    await ask('sim');
    expect(onSeats).not.toHaveBeenCalled();
    expect(onOpen).toHaveBeenLastCalledWith({ group: '1', page: 'mapa' });
    expect(said()).toMatch(ASKED);
  });

  it('is in whatever words, and not in a no', async () => {
    const { ask, onSeats } = robot();
    await ask(ALL);
    await ask('espera, grava depois');
    expect(onSeats).not.toHaveBeenCalled();
    await ask(ALL);
    await ask('pode salvar essa mudança aí');
    expect(onSeats).toHaveBeenCalledOnce();
  });
  it('is of the class as it is, when somebody else arranged it meanwhile', async () => {
    const { ask, change, onSeats, said } = robot();
    await ask(ALL);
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
  const asked = (text: string) => {
    const seating = shared();
    const heard = listener({ ...known, seating }, true).listen(text);
    const action = seatsIn({ heard }, { isOnMap: true, him: '6A:2' });
    const { line, plan } = action ? seatsTold(action, { ...known, seating }) : { line: null };
    return { line: line && withNames(line, known.grades), plan };
  };
  it.each([
    ['põe ele no fundo', 'Davi vai para a 6ª carteira da 2ª fila.'],
    ['acha um lugar pra ele', 'Davi vai para a 1ª carteira da 3ª fila.'],
    ['leva esse aluno pra outra carteira', 'Davi vai para a 1ª carteira da 3ª fila.'],
    ['separa os dois', 'Davi vai para a 1ª carteira da 3ª fila.'],
    [
      'troca o Davi com a Gina',
      'Davi e Gina trocam de lugar: Davi na 2ª carteira da 2ª fila, Gina na 1ª carteira da 2ª fila.',
    ],
    ['troca ele com a Gina', /^Davi e Gina trocam de lugar: /u],
    ['põe ele do lado do Hugo', 'Davi vai para a 2ª carteira da 4ª fila.'],
    ['tira ele daí', 'Davi vai para a 1ª carteira da 3ª fila.'],
    ['muda ela de lugar', 'Davi vai para a 1ª carteira da 3ª fila.'],
    ['quem senta na primeira carteira da segunda fila?', /sentam Ana e Davi\.$/u],
    ['qual tá vazia?', /^Vazias: fila da porta, 3ª, .*; 3ª fila, 1ª, /u],
    ['tem lugar livre?', /^Vazias: /u],
    ['onde tem lugar?', /^Vazias: /u],
  ])('%s: %s', (text, line) => {
    expect(asked(text).line).toMatch(line);
  });
  it('are one each again once he goes, and go back as they were when it is said so', async () => {
    expect(asked('põe ele no fundo').plan!.to.sharing).toEqual([]);
    expect(asked('troca o Davi com a Gina').plan!.to.sharing).toMatchObject([{ id: '6A-7' }]);
    const { ask, change, onSeatsBack, said } = robot();
    change({ seating: shared() });
    await ask('deixa como estava');
    expect(onSeatsBack).toHaveBeenCalledOnce();
    expect(said()).toBe('Desfiz: o mapa voltou como estava.');
  });
  it('has nobody to call "ele" while each one has a seat', () => {
    expect(read('põe ele no fundo', true)).toBeNull();
    expect(read('tira ele daí', true)).toBeNull();
  });
  it.each(['tira a nota dele', 'quanto ele tirou', 'põe 8 pra ele', 'coloca os dois na frente'])(
    'is not what this asks: %s',
    (text) => expect(asked(text).line).toBeNull(),
  );
});

describe('the undo of how a class was made to sit', () => {
  it('is of that class, while it still sits so', async () => {
    const { ask, change, undo, back, onSeats, onOpen, other, said } = robot();
    await ask('troca o Davi de lugar com a Gina');
    const [[seating]] = onSeats.mock.calls as [[Arrangement]];
    change({ group: other, seating: sitting(other) });
    await undo();
    expect(back).not.toHaveBeenCalled();
    expect(onOpen).toHaveBeenLastCalledWith({ group: '1', page: 'mapa' });
    expect(said()).toBe('Para voltar atrás, use o Desfazer do mapa do 6A.');

    change({});
    await ask('troca o Davi de lugar com a Gina');
    change({ seating });
    await undo();
    expect(back).toHaveBeenCalledOnce();
    expect(said()).toMatch(/^Desfiz/u);
  });
});

describe('what is not of the seats', () => {
  it.each([
    'quem é o primeiro lugar da turma',
    'quem está em último lugar',
    'troca a nota do Davi com a da Ana',
    'troca o Davi pela Ana',
    'muda de lugar, menino',
    'senta no seu lugar',
    'quem está na frente',
    'agora por ordem alfabética',
    'coloca o Davi com 8',
    'põe 8 no Davi e 7 na Ana',
    'abre o mapa de sala',
    'onde cada aluno senta',
    'qual a sala do 7B',
    'tem alguma vazia',
    'quais avaliações estão vazias',
    'troca o 7A de sala com o 7B',
  ])('%s', (text) => {
    expect(read(text)).toBeNull();
  });
});
