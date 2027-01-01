import './invented-school';
import { describe, expect, it } from 'vitest';
import {
  fixIn,
  movedLine,
  savedAfter,
  stillIn,
  type Doubt,
  type Fix,
  type Saved,
  type Waiting,
} from '../../src/teachers/home/correction';
import type { Mark, Student } from '../../src/teachers/school';

const NAMES = ['', 'Alana', 'Breno', 'Camila', 'Davi', 'Elisa', 'Felipe'];
/** With these grades waiting, and the last ones that were said. */
const waiting = (marks: readonly (readonly [number, Mark])[], last: number[]): Waiting => ({
  group: '1',
  label: '6A',
  part: 'Prova',
  marks: new Map(marks),
  last,
  max: 10,
  nameOf: (number) => NAMES[number] ?? `nº ${number}`,
  isThere: (number) => number > 0 && number < 30,
});
const ONE = waiting([[4, 7]], [4]);
/** Who leaves, "-4", and who gets what, "3=7". */
const told = (found: Fix | Doubt | null): string => {
  if (!found) return '';
  if ('ways' in found)
    return `${found.line} ${found.ways.map(({ label, fix }) => `${label}: ${told(fix)}`).join('; ')}`;
  const puts = found.puts.map(({ who, value }) => `${who.join('|')}=${value}`);
  return [...found.outs.map((number) => `-${number}`), ...puts].join(' ');
};
const fixed = (said: string, now = ONE) =>
  told(fixIn(said.replace(/Camila/gu, '{6A:3}').replace(/Davi/gu, '{6A:4}'), now));

describe('a grade that waits, put right in a few words', () => {
  it.each([
    'não, foi a Camila',
    'não foi a Camila',
    'foi a Camila',
    'não, a Camila',
    'errei, é a Camila',
    'opa, me confundi, era a Camila',
    'na verdade foi a Camila que tirou',
    'não, é da Camila',
    'não é o Davi, é a Camila',
    'não, o Davi não, a Camila',
    'a Camila, e não o Davi',
    'foi a Camila no lugar do Davi',
    'troca o Davi pela Camila',
    'passa a nota do Davi pra Camila',
    'tira o Davi e põe a Camila',
    'não, a Camila tirou 7',
    'não, era o 3',
  ])('is of somebody else: %s', (said) => expect(fixed(said)).toBe('-4 3=7'));
  it.each([
    ['não, oito e meio'.replace('oito', '8'), '4=8.5'],
    ['e foi 8,5', '4=8.5'],
    ['muda pra 9', '4=9'],
    ['não, o Davi foi 9', '4=9'],
    ['não, ele não fez', '4=NF'],
    ['tira o Davi', '-4'],
    ['o Davi não', '-4'],
    ['apaga a do Davi', '-4'],
    ['foi a Camila também', '3=7'],
    ['a Camila também', '3=7'],
    ['não, foi a Camila que tirou 9', '-4 3=9'],
    ['não, foi a {6A:3}|{6A:5}', '-4 3|5=7'],
  ])('%s', (said, now) => expect(fixed(said)).toBe(now));
  it.each([
    'não',
    'e a Camila?',
    'quanto a Camila tirou?',
    'a Camila tirou 8',
    'não, foi a Camila e a {6A:5}',
    'não, foi a {8A:3}',
    'não, foi a prova',
    'não, quem faltou',
    'foi bom',
    'troca a {6A:5} pela Camila',
    // "Pra 9" is a grade, and not the 9 of the call.
    'muda o Davi pra 9',
    'não, 12',
    'não, foi o Davi',
  ])('is another request: %s', (said) => expect(fixed(said)).toBe(''));

  it('is only the last one that was said, or who is named', () => {
    const now = waiting(
      [
        [4, 9],
        [5, 7],
      ],
      [5],
    );
    expect(fixed('não, foi a Camila', now)).toBe('-5 3=7');
    expect(fixed('não é o Davi, é a Camila', now)).toBe('-4 3=9');
    expect(fixed('não, era 8', now)).toBe('5=8');
  });
  it('is asked when it may be either', () => {
    const both = waiting(
      [
        [4, 9],
        [5, 7],
      ],
      [4, 5],
    );
    expect(fixed('não, foi a Camila', both)).toBe(
      'Quem sai, para Camila entrar? Davi: -4 3=9; Elisa: -5 3=7',
    );
    expect(fixed('não, era 8', both)).toBe('De quem é 8,0? Davi: 4=8; Elisa: 5=8');
    expect(fixed('a Camila também', both)).toBe('');
    // Another grade, after a no: the one before may have been wrong, or she is one more.
    expect(fixed('não, a Camila tirou 5')).toBe(
      'Tiro a nota de Davi? Sim, só Camila, 5,0: -4 3=5; Não, as duas notas: 3=5',
    );
    expect(fixed('a Camila tirou 5')).toBe('');
    expect(fixed('errei, a Camila tirou 5', both)).toBe(
      'Quem sai, para Camila entrar? Davi: -4 3=5; Elisa: -5 3=5; Ninguém: 3=5',
    );
    // She has another one waiting already.
    const hers = waiting(
      [
        [4, 7],
        [3, 8],
      ],
      [4],
    );
    expect(fixed('não, foi a Camila', hers)).toBe(
      'Qual é a nota de Camila? 7,0: -4 3=7; 8,0: -4 3=8',
    );
  });
});

describe('a grade that was just saved, put right', () => {
  const SAVED: Waiting = { ...ONE, saved: 'last' };
  const LATELY: Waiting = { ...ONE, saved: 'lately' };
  it.each([
    'não, foi a Camila',
    'gravei errado, era a Camila',
    'lancei no aluno errado, é a Camila',
    'errei o nome, era a Camila',
    'era pra ser a Camila',
    'o aluno certo é a Camila',
    'a nota do Davi era da Camila',
    'a nota que eu dei pro Davi é da Camila',
    'o 7 do Davi era da Camila',
    'passa a nota do Davi pra Camila',
    'tira o Davi e põe a Camila',
    'tira o 7 do Davi e põe na Camila',
    'ih, confundi os alunos, era a Camila',
    'o certo é a Camila',
  ])('is of somebody else: %s', (said) => {
    expect(fixed(said, SAVED)).toBe('-4 3=7');
    expect(fixed(said)).toBe('-4 3=7');
  });
  it.each([
    // Of who sits where, of what there is and to have none there.
    'troca o Davi com a Camila',
    'passa o Davi pra Camila',
    'foi a Camila?',
    'apaga a nota do Davi',
    // The grade that is said is not the one that is there.
    'o 8 do Davi era da Camila',
    'tira o 8 do Davi',
  ])('is another request: %s', (said) => expect(fixed(said, SAVED)).toBe(''));
  it('has to be said to be of a grade, with something else asked since', () => {
    expect(fixed('não, foi a Camila', LATELY)).toBe('');
    expect(fixed('tira o Davi', LATELY)).toBe('');
    expect(fixed('a nota do Davi era da Camila', LATELY)).toBe('-4 3=7');
    expect(fixed('lancei errado, era a Camila', LATELY)).toBe('-4 3=7');
    expect(fixed('não, o Davi foi 9', LATELY)).toBe('4=9');
  });
  it('asks no question of a whole class', () => {
    const many = [1, 2, 4, 5, 6, 7, 8].map((number): [number, Mark] => [number, 7]);
    const all = waiting(
      many,
      many.map(([number]) => number),
    );
    expect(fixed('não, foi a Camila', all)).toBe('');
    expect(fixed('não, a Camila tirou 5', all)).toBe('');
  });

  const student = (id: string, mark: Mark) =>
    ({ id, marks: mark === null ? {} : { prova: mark } }) as unknown as Student;
  const saving = (marks: [string, Mark][], undone?: [string, Mark][]) => ({
    group: '1',
    part: 'prova',
    marks: new Map(marks),
    wrong: new Map(),
    doubts: [],
    found: new Map(),
    from: 0,
    last: marks.map(([id]) => id),
    ...(undone && { undone: new Map(undone) }),
  });
  const seen = ({ marks, before }: Saved) =>
    [...marks].map(([id, mark]) => `${id}: ${before.get(id)} → ${mark}`);
  it('knows what was there before the first time it was saved', () => {
    const first = savedAfter(null, saving([['a', 8]]), [student('a', 6)], 0);
    expect(seen(first)).toEqual(['a: 6 → 8']);
    const again = savedAfter(
      first,
      saving([
        ['a', 9],
        ['b', 5],
      ]),
      [student('a', 8), student('b', null)],
      1,
    );
    expect(seen(again)).toEqual(['a: 6 → 9', 'b: null → 5']);
    // Typed over by hand in between, it is that one.
    const typed = savedAfter(first, saving([['a', 9]]), [student('a', 7)], 1);
    expect(seen(typed)).toEqual(['a: 7 → 9']);
    // Who had it by mistake is there no more.
    const right = savedAfter(
      first,
      saving(
        [
          ['a', 6],
          ['b', 8],
        ],
        [['a', 6]],
      ),
      [student('a', 8), student('b', null)],
      1,
    );
    expect(seen(right)).toEqual(['b: null → 8']);
    const other = savedAfter(first, { ...saving([['a', 9]]), part: 'outra' }, [student('a', 8)], 1);
    expect([...other.marks.keys()]).toEqual(['a']);
  });
  it('is only of the ones still there as they were saved', () => {
    const saved = savedAfter(
      null,
      saving([
        ['a', 8],
        ['b', 5],
      ]),
      [student('a', 6), student('b', null)],
      0,
    );
    expect(seen(stillIn(saved, [student('a', 8), student('b', null)])!)).toEqual(['a: 6 → 8']);
    expect(stillIn(saved, [student('a', 6), student('b', null)])).toBeNull();
  });
  it.each([
    [7, null, { mark: 7, held: null }, 'Tiro o 7,0 de Davi e ponho em Camila?'],
    [7, 6.5, { mark: 7, held: null }, 'Tiro o 7,0 de Davi, que volta a 6,5, e ponho em Camila?'],
    [7, null, { mark: 9, held: 5 }, 'Tiro o 7,0 de Davi e ponho o 9,0 em Camila, no lugar do 5,0?'],
    ['NF', 'NF', undefined, 'Tiro o “não fez” de Davi, que volta a “não fez”?'],
  ] as const)('says what the yes does: %s, %s', (held, mark, to, line) =>
    expect(movedLine({ who: 'Davi', mark, held }, to && { who: 'Camila', ...to })).toBe(line),
  );
});
