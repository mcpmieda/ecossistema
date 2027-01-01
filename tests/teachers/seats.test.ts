import { invented, NOW } from './invented-school';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Known } from '../../src/teachers/home/answers';
import { withNames } from '../../src/teachers/home/asked';
import { listener } from '../../src/teachers/home/hearing';
import { seatsTold } from '../../src/teachers/home/seats/plan';
import { seatsIn } from '../../src/teachers/home/seats/said';
import { classTerm, openSchool, SCHOOL } from '../../src/teachers/school';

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
    expect([plan![9], plan![7]]).toEqual(['6A-1', '6A-2']);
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
    const seating = ['6A-2', ...Array.from({ length: 35 }, () => null)];
    const seat = read('onde senta o Davi')!;
    const { line } = seatsTold(seat, { ...known, seating });
    expect(line).toBe('{6A:2} senta na 1ª carteira da fila da porta.');
  });

  it('takes what Claude read: a number without its class, and no move at all', () => {
    const move = { who: '2', to: 'swap', of: '6A:7', line: 0, desk: 0 } as const;
    const seat = { do: 'seat', class: '', asks: false } as const;
    expect(seatsTold({ ...seat, moves: [move] }, known).line).toContain('{6A:2} e {6A:7}');
    expect(seatsTold({ ...seat, moves: [] }, known).line).toContain('Não entendi o lugar');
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
    'troca o 7A de sala com o 7B',
  ])('%s', (text) => {
    expect(read(text)).toBeNull();
  });
});
