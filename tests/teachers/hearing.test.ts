import { invented, NOW } from './invented-school';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Known } from '../../src/teachers/home/answers';
import { readAction } from '../../src/teachers/home/actions';
import { hear, type Heard } from '../../src/teachers/home/hearing';
import { alikeIn } from '../../src/teachers/home/soundalikes';
import { apart, soundsOf } from '../../src/teachers/home/sounds';
import type { Reading } from '../../src/teachers/home/reading';
import { classTerm, openSchool, SCHOOL } from '../../src/teachers/school';

/*
 * What the microphone wrote for real, in Portuguese, when these requests were said to it: slowly, fast,
 * slurred or with a class talking around.
 */
const CODES = ['6A', '6B', '6C', '7A', '7B', '7C', '7D', '8A', '8B', '8C', '8D', '9A', '9B', '9C'];
let known: Known;
beforeAll(() => {
  const [first] = invented().classes;
  const names: Record<number, string> = { 9: 'THESSALYA PRADO', 10: 'JHENNY LIMA' };
  // Ten of them, each with a name of their own.
  const students = first!.students
    .slice(0, 10)
    .map((one) => ({ ...one, name: names[one.number] ?? one.name }));
  openSchool(
    invented({
      classes: CODES.map((code, at) => ({
        ...first!,
        id: String(at + 1),
        classId: code,
        code,
        students,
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
describe('what a request sounds like', () => {
  it('is the same however it is written', () => {
    expect(soundsOf('cesto a')).toBe(soundsOf('sexto A'));
    expect(soundsOf('9º c')).toBe(soundsOf('nono cê'));
    expect(soundsOf('abriu')).toBe(soundsOf('abre o'));
    const far = (said: string) => apart(soundsOf('eu não sei'), soundsOf(said));
    expect(far('nono c')).toBeLessThan(far('nono b'));
    expect(far('nono c')).toBeLessThan(far('oitavo c'));
  });
});

/** With these people in the 9A, which is in sight, and in the 6A. */
function among(own: readonly string[], others: readonly string[] = []): Known {
  const [there, here] = ['6A', '9A'].map((one) =>
    SCHOOL.classes.find(({ label }) => label === one)!,
  );
  const peopleOf = (names: readonly string[]) =>
    names.map((name, at) => ({ ...SCHOOL.classes[0]!.students[at]!, number: at + 1, name }));
  const nobody = Object.fromEntries(SCHOOL.classes.map(({ id }) => [id, []]));
  const grades = { ...nobody, [there!.id]: peopleOf(others), [here!.id]: peopleOf(own) };
  return { ...known, group: here!, grades };
}
describe('what is known of a request before Claude reads it', () => {
  const classes = ({ named, exact, target, about }: Heard) =>
    [named, exact, target, about].map((one) => one?.label ?? null);
  it('is the class it names or, without one, the one in sight or the one of who is named', () => {
    const at = among(['Davi Reis'], ['Mikaelly Prado']);
    expect(classes(hear('quem faltou no 7B?', false, at))).toEqual(['7B', '7B', '7B', '7B']);
    expect(classes(hear('quem faltou?', false, at))).toEqual([null, null, '9A', '9A']);
    const out = { ...at, inSight: false };
    expect(classes(hear('quem faltou?', false, out))).toEqual([null, null, '9A', null]);
    expect(classes(hear('como está a Mikaelly?', false, out))).toEqual([null, null, '6A', '6A']);
  });
  it('is none of them when it names two, or one that is not theirs', () => {
    expect(hear('compara o 7A com o 7B', false, known).named).toBeNull();
    expect(hear('quem faltou no 6H?', false, known).named).toBeNull();
  });
  it('is who is named, first of who is drawn and of the class, and by the sound when it was spoken', () => {
    const at = among(['Gislan Reis', 'Davi Lima'], ['Gislan Lima']);
    expect(hear('como está o Gislan?', false, at).masked).toBe('como está o {9A:1}?');
    expect(hear('como está o David?', true, at).masked).toBe('como está o {9A:2}?');
    expect(hear('como está o David?', false, at).masked).toBe('como está o David?');
    const out = { ...at, inSight: false };
    expect(hear('como está o Gislan?', false, out).masked).toBe('como está o {6A:1}|{9A:1}?');
    expect(hear('como está o Gislan?', false, { ...out, shown: ['{6A:1}'] }).masked).toBe(
      'como está o {6A:1}?',
    );
  });
  it('tells whoever reads it next who sounds like a piece of it, and how much', () => {
    const people = (names: string[]) =>
      names.map((name, at) => ({ ...SCHOOL.classes[0]!.students[at]!, number: at + 1, name }));
    const nobody = Object.fromEntries(SCHOOL.classes.map(({ id }) => [id, []]));
    const [six, nine] = ['6A', '9A'].map((one) =>
      SCHOOL.classes.find(({ label }) => label === one)!,
    );
    const grades = {
      ...nobody,
      [nine!.id]: people(['Luana da Raíça', 'Davi Reis']),
      [six!.id]: people(['Luan Lima']),
    };
    const alike = (said: string, more = {}) => {
      const at = { ...known, group: nine!, grades, ...more };
      return alikeIn(hear(said, true, at), at);
    };
    const [who, ...others] = alike('põe a lua na raça pra conversar com a diretora');
    expect(who).toMatchObject({ of: '{9A:1}', piece: 'lua na raça' });
    expect(who!.alike).toBeGreaterThan(0.6);
    expect(others).toEqual([]);
    // Without a class in sight they are of all of theirs, and a class may be what was said.
    expect(alike('chama o loano aí', { inSight: false }).map(({ of }) => of)).toContain('{6A:1}');
    expect(alike('leva o cesto há pra quadra')).toContainEqual(
      expect.objectContaining({ of: '6A', piece: 'cesto há' }),
    );
    // Who was heard right is in it already, and no name goes.
    expect(JSON.stringify(alike('põe o Davi pra conversar'))).not.toMatch(/davi/iu);
    expect(alike('quem tá abaixo da média?')).toEqual([]);
  });
});
it('offers no class that is not of the teacher, whatever Claude thinks of', () => {
  const choices = ['Abre o 7A', 'Abre o 7E', 'Notas do 7B e do 7F', 'Ver quem é o 7 do 6A'];
  const { cards } = readAction({ do: 'ask', line: 'Qual?', choices }, known) as Reading;
  expect(cards.map(({ label }) => label)).toEqual(['Abre o 7A', 'Ver quem é o 7 do 6A']);
});
