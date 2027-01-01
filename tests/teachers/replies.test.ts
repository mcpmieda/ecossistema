import { invented, NOW } from './invented-school';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Known } from '../../src/teachers/home/answers';
import { agreedIn, chosenIn } from '../../src/teachers/home/replies';
import { classTerm, openSchool, SCHOOL } from '../../src/teachers/school';

/** Of the 6A, in sight, and of the 7B. */
const CLASSES = {
  '6A': ['ANA ROCHA', 'DAVI REIS', 'BRUNO LIMA', 'CAIO REIS', 'DAVI LIMA', 'DAVI ROCHA'],
  '7B': ['ANA PRADO', 'DAVI MOURA'],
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
        students: names.map((name, index) => ({
          ...first!.students[index]!,
          id: `${code}-${index + 1}`,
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
const chosen = (heard: string | string[], who: readonly string[], value = 8) =>
  chosenIn(
    [heard].flat(),
    who.map((one) => ({ who: `{${one}}` })),
    known,
    { isSpoken: true, value },
  );

describe('the class that is asked about', () => {
  const classes = ['Quantas faltas tem no 6A?', 'Quantas faltas tem no 7B?'];
  const of = (heard: string, labels = classes) =>
    chosenIn(
      [heard],
      labels.map((label) => ({ label })),
      known,
      { isSpoken: true },
    );
  it('is the one that is said, and another request is no answer', () => {
    for (const said of ['do 7B', 'no 7B', 'sétimo B'])
      expect([said, of(said)]).toEqual([said, [1]]);
    expect(of('sexto A')).toEqual([0]);
    expect(of('quem passou no 7B?')).toBeNull();
    expect(of('7B', [...classes, 'Quem faltou mais no 7B?'])).toBeNull();
  });
});
describe('the answer to whose a grade is', () => {
  /** "Qual Davi tirou 8?", of the last two of them. */
  const of = (heard: string | string[], value?: number) => chosen(heard, ['6A:5', '6A:6'], value);
  it.each([
    ['o primeiro', [0]],
    ['A segunda.', [1]],
    ['é o 2º', [1]],
    ['a 2a', [1]],
    ['Éee... o segundo, né?', [1]],
    ['o primeiro dos dois', [0]],
    ['o último', [1]],
    ['o segundo Davi', [1]],
    ['Davi Rocha', [1]],
    ['é o Rocha mesmo', [1]],
    ['o 6', [1]],
    ['número cinco', [0]],
    ['nenhum dos dois', []],
    ['nem um deles', []],
  ])('is by the order, by the name or by the number: %s', (said, who) => {
    expect(of(said)).toEqual(who);
  });
  it('may say the same grade again, and no other', () => {
    expect(of('foi o segundo que tirou 8')).toEqual([1]);
    expect(of('o Davi Rocha tirou sete e meio', 7.5)).toEqual([1]);
    expect(of('o segundo tirou 7')).toBeNull();
    // As in any grade, it is the 2 of the call.
    expect(of('o 2 tirou 8')).toBeNull();
  });
  it('is not there yet while it may be more than one', () => {
    expect(of('o Davi')).toEqual([0, 1]);
    expect(of('o terceiro')).toEqual([0, 1]);
    // The 2 of the call is the first of these, and the second is another one.
    expect(chosen('o 2', ['6A:2', '6A:6'])).toEqual([0, 1]);
    expect(chosen('o segundo', ['6A:2', '6A:6'])).toEqual([1]);
  });
  it('is in any of the ways it may have been heard', () => {
    expect(of(['os segundos', 'o segundo'])).toEqual([1]);
  });
  it.each([
    'no segundo',
    'o segundo trimestre',
    'segunda-feira tem aula?',
    'não é o segundo',
    'os dois',
    'o 3',
    'a Ana',
    'o Davi do 7B',
    'como está o Davi Rocha?',
    'o Davi Rocha não fez a prova',
    // The grade was another one.
    'foi 6',
    // It may be either of them, as nobody hears a comma.
    'o primeiro não o segundo',
    'foi o segundo não',
    'o primeiro o Davi Rocha',
    'sim',
  ])('is none of what asks for something else: %s', (said) => {
    expect(of(said)).toBeNull();
  });
});

describe('the answer to a question with cards', () => {
  it('is the only one that has all that was said of it', () => {
    const cards = [{ label: 'Coluna de nota' }, { label: 'Folha para imprimir' }];
    const said = (text: string) => chosenIn([text], cards, known, { isSpoken: true });
    expect(said('a folha')).toEqual([1]);
    expect(said('coluna')).toEqual([0]);
    expect(said('pra imprimir')).toEqual([1]);
    expect(said('a folha de nota')).toBeNull();
    expect(said('a prova')).toBeNull();
  });
  it('is of the class that was said, and by the order in it', () => {
    const who = ['6A:2', '6A:5', '7B:2'];
    expect(chosen('Davi Moura', who)).toEqual([2]);
    expect(chosen('o primeiro do 7B', who)).toEqual([2]);
    expect(chosen('o segundo do 6A', who)).toEqual([1]);
    expect(chosen('o segundo do 7B', who)).toBeNull();
    expect(chosen('o primeiro do 8C', who)).toBeNull();
  });
  it('is first of those it asks about, whoever else has the name', () => {
    // There is a Bruno Lima too, and the Rocha of the 6A who is called Ana.
    expect(chosen('o Lima', ['6A:2', '6A:5'])).toEqual([1]);
    expect(chosen('a Prado', ['6A:1', '7B:1'])).toEqual([1]);
    // The whole name of somebody else is of somebody else.
    expect(chosen('o Bruno Lima', ['6A:2', '6A:5'])).toBeNull();
  });
  it('is by the order, unless they have one of their own', () => {
    const among = (said: string, labels: readonly string[]) =>
      chosenIn(
        [said],
        labels.map((label) => ({ label })),
        known,
        { isSpoken: true },
      );
    expect(among('a segunda', ['Maior nota?', 'Pior nota?', 'Outra coisa'])).toEqual([1]);
    expect(among('o segundo', ['3º trimestre', 'Ano todo'])).toBeNull();
    expect(among('o 2', ['Projetor 2', 'Projetor 3'])).toBeNull();
    // Said as it is written, it is that one.
    expect(among('segunda', ['Segunda', 'Quarta'])).toEqual([0]);
    const cards = ['6A', '7B', 'Bruno', 'Outra coisa'];
    for (const [said, at] of [
      ['Sexto A.', 0],
      ['é a do 7B', 1],
      ['o Bruno', 2],
      ['outra coisa', 3],
    ] as const)
      expect([said, among(said, cards)]).toEqual([said, [at]]);
    expect(among('8C', cards)).toBeNull();
    expect(among('o Bruno tirou 8', cards)).toBeNull();
  });
});

describe('a yes or a no to what the robot asks', () => {
  const asks = (said: string | string[], labels: readonly string[], line = 'Você quis dizer?') =>
    agreedIn([said].flat(), { line, cards: labels.map((label) => ({ label })) });
  it.each([
    'sim',
    'Sim!',
    'isso mesmo',
    'É.',
    'foi isso',
    'pode ser',
    'com certeza',
    'sim por favor',
  ])('is the only thing it asks about: %s', (said) =>
    expect(asks(said, ['Jhenny', 'Outra coisa'])).toEqual([0]),
  );
  it.each(['não', 'Não.', 'não é isso', 'nada disso', 'nenhum dos dois', 'não, é outra coisa'])(
    'is something else: %s',
    (said) => expect(asks(said, ['9A', '9B', 'Outra coisa'])).toEqual([2]),
  );
  it('goes on being asked while a yes may be of more than one', () => {
    expect(asks('sim', ['9A', '9B', 'Outra coisa'])).toEqual([0, 1, 2]);
    expect(asks('sim', ['3º trimestre', 'Ano todo'])).toEqual([0, 1]);
  });
  it('is over with a no, when there is nothing else to be, or when it was right', () => {
    expect(asks('não', ['3º trimestre', 'Ano todo'])).toEqual([]);
    const opened = 'Abri o 9A. Era outra?';
    expect(asks('não', ['9B', 'Outra coisa'], opened)).toEqual([]);
    expect(asks('sim', ['9B', 'Outra coisa'], opened)).toEqual([0]);
  });
  it('is the card that says it, and any of the ways it was heard', () => {
    expect(asks('sim', ['Sim, abra', 'Não'])).toEqual([0]);
    expect(asks('não', ['Sim, abra', 'Não'])).toEqual([1]);
    expect(asks(['cinco', 'sim'], ['Jhenny', 'Outra coisa'])).toEqual([0]);
  });
  it.each(['sim, o Davi tirou 8', 'não, o 4 tirou 8', 'não grava', 'isso é da prova', 'cancela'])(
    'is another request: %s',
    (said) => expect(asks(said, ['Jhenny', 'Outra coisa'])).toBeNull(),
  );
});
