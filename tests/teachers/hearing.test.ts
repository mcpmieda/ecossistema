import { invented, NOW } from './invented-school';
import { beforeAll, describe, expect, it } from 'vitest';
import type { AssistantActionV1 } from '../../shared/teachers/assistant-v1';
import type { Known } from '../../src/teachers/home/answers';
import { hear } from '../../src/teachers/home/hearing';
import { learn } from '../../src/teachers/home/soundalikes';
import { apart, soundsOf } from '../../src/teachers/home/sounds';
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
/** What is made of what was heard: the class it opens, the question, the grades or what may be touched. */
const made = (heard: string | string[], last: AssistantActionV1 | null = null) => {
  const { alone, heard: found, is, choices } = hear([heard].flat(), 'spoken', known, last);
  const { reading, did, isRead } = alone;
  const marks = typeof reading === 'object' ? reading?.marks : undefined;
  return {
    opens: is !== 'doubt' && isRead && !did && found.said.named ? found.target.label : null,
    did,
    marks: marks?.map(({ number, value }) => `${number}=${value}`),
    isRead: isRead && is !== 'doubt',
    is,
    choices: choices.map(({ label }) => label),
    says: choices.map(({ says }) => says),
  };
};

describe('what a request sounds like', () => {
  it('is the same however it is written', () => {
    expect(soundsOf('cesto a')).toBe(soundsOf('sexto A'));
    expect(soundsOf('9º c')).toBe(soundsOf('nono cê'));
    expect(soundsOf('abriu')).toBe(soundsOf('abre o'));
    const far = (said: string) => apart(soundsOf('eu não sei'), soundsOf(said));
    expect(far('nono c')).toBeLessThan(far('nono b'));
    expect(far('nono c')).toBeLessThan(far('oitavo c'));
  });
  it.each([
    ['Abre pra mim o nono ano c.', '9C'],
    ['Abre pra mim o nono ano ser.', '9C'],
    ['Abre o cesto a.', '6A'],
    ['Abre o cisto, há.', '6A'],
    ['Abriu cesto ano c.', '6C'],
    ['Abriu o 71 b.', '7B'],
    ['Vai para oitavo dia.', '8D'],
    ['Abril, oitavo ano, seg.', '8C'],
    ['Abre as notas do Itaú b?', '8B'],
    ['Eu quero ouvir o sétimo ano a.', '7A'],
  ])('opens the class: %s', (heard, label) =>
    expect(made(heard)).toMatchObject({ is: 'sure', opens: label }),
  );
  it('opens the nearest class when it is far from all of them', () => {
    expect(made('abre pra mim eu não sei')).toMatchObject({ is: 'guess', opens: '9C' });
  });
  it('asks which one when only the year was heard, or when two are as near', () => {
    const year = made('Abre o nono ano.');
    expect(year).toMatchObject({ is: 'doubt', opens: null });
    expect(year.choices).toEqual(['9A', '9B', '9C']);
    expect(year.says).toEqual(['Abre o 9A.', 'Abre o 9B.', 'Abre o 9C.']);
    expect(made('Abre o Setúbal.').choices.slice(0, 2)).toEqual(['7B', '6B']);
    const { is, choices } = made('Quem precisa de ajuda no sexto verde?');
    expect(is).toBe('doubt');
    expect(choices).toContain('6B');
  });
  it('is the question it sounds like', () => {
    const below = { do: 'students', classes: ['7C'], of: 'missing' };
    expect(made('Quinta abaixo da média no sétimo c.').did).toMatchObject(below);
    expect(made('Quem um fez a prova?').did).toMatchObject({ of: 'undone', part: 'Prova' });
    expect(made('Quem não fez o simulador?').did).toMatchObject({ part: 'Simulado' });
    expect(made('Qual turma tapioca?').choices).toEqual(['Qual turma tá pior?']);
  });
  it('is of the student it sounds like, and the teacher says so when it is not so near', () => {
    expect(made('Tessaria tirou 6.').marks).toEqual(['9=6']);
    expect(made('Dini tirou 4 e meio.')).toMatchObject({
      is: 'doubt',
      choices: ['Jhenny'],
      says: ['Jhenny tirou 4 e meio.'],
    });
  });
});

describe('what is heard right', () => {
  it('stays as it is: the grade is not a class, nor a class where none is said', () => {
    expect(made('na prova o Davi tirou sete e meio').marks).toEqual(['4=7.5']);
    for (const said of [
      'na prova o Davi tirou set e meio',
      'bom dia robô',
      'apaga tudo aí',
      'bota todo mundo na mesa',
      'que dia eu tenho aula com essa turma mesmo',
      'quem melhorou mais',
      'sexta eu largo que horas',
    ])
      expect(made(said)).toMatchObject({ is: 'sure', isRead: false, choices: [] });
  });
  it('is the first guess of the microphone that makes sense', () => {
    expect(made(['abre pra mim eu não sei', 'abre pra mim o nono C'])).toMatchObject({
      is: 'sure',
      opens: '9C',
    });
    // The likeliest comes first, when it does.
    expect(made(['Davi tirou 4', 'Davi tirou 3']).marks).toEqual(['4=4']);
  });
  it('is never of a class of somebody else without asking', () => {
    const { is, choices } = made('abre o 9D');
    expect(is).toBe('doubt');
    expect(choices).toContain('9B');
  });
  it('is not changed when it was typed, nor when the teacher said it was something else', () => {
    const typed = hear(['abre o cesto a'], 'typed', known, null);
    expect(typed.alone.isRead).toBe(false);
    const other = hear(['abre pra mim eu não sei'], 'else', known, null);
    expect(other).toMatchObject({ is: 'sure', choices: [], alone: { isRead: false } });
    // Who reads it next knows what it sounds like.
    expect(other.near).toContain('9C');
  });
});

describe('a name as the microphone writes it', () => {
  /** Of the 9A, in sight, and of the 6A. */
  const HERE = ['Walisson Prado', 'Mikael Lima', 'Ruan Reis', 'Tales Moura', 'Thalles Prado'];
  const THERE = ['Alisson Reis', 'Juan Moura', 'Michel Lima'];
  const seen = (heard: string) => {
    const [there, here] = [SCHOOL.classes[0]!, SCHOOL.classes.find(({ label }) => label === '9A')!];
    const peopleOf = (names: string[]) =>
      names.map((name, at) => ({ ...there.students[at]!, id: name, number: at + 1, name }));
    const others = Object.fromEntries(SCHOOL.classes.map(({ id }) => [id, []]));
    const grades = { ...others, [there.id]: peopleOf(THERE), [here.id]: peopleOf(HERE) };
    const { is, choices, alone } = hear([heard], 'spoken', { ...known, group: here, grades }, null);
    const { did, reading } = alone;
    const marks = typeof reading === 'object' ? reading?.marks : undefined;
    const doubts = typeof reading === 'object' ? reading?.doubts : undefined;
    return { is, choices, who: did?.do === 'student' ? did.who : (marks ?? []), doubts };
  };
  it('is first of who is in the class in sight, and then of another one', () => {
    const { is, choices } = seen('Como está o Alisson?');
    expect(is).toBe('doubt');
    expect(choices.map(({ label }) => label)).toEqual(['Walisson', 'Alisson de outra turma']);
    expect(choices.map(({ says }) => says)).toEqual([
      'Como está o Walisson?',
      'Como está o Alisson?',
    ]);
    // The same with a grade: nothing goes in before the teacher says whose it is.
    expect(seen('Alisson tirou 8').choices[0]).toMatchObject({ says: 'Walisson tirou 8' });
  });
  it('is at once who the teacher said it was the last time, in that class', () => {
    learn(seen('Como está o Alisson?').choices[0]!.teaches!);
    expect(seen('Como está o Alisson?')).toMatchObject({ is: 'sure', who: ['{9A:1}'] });
    expect(seen('Alisson tirou 8')).toMatchObject({ is: 'sure', who: [{ number: 1, value: 8 }] });
    localStorage.clear();
    expect(seen('Como está o Alisson?').is).toBe('doubt');
  });
  it('is whoever sounds the same, however it is written', () => {
    expect(seen('Como está o Juan?')).toMatchObject({ is: 'sure', who: ['{9A:3}'] });
    expect(seen('Rua antiro 8').who).toEqual([{ number: 3, value: 8 }]);
    // Of two who sound the same, the teacher always says which.
    expect(seen('Como está o Tales?').who).toEqual(['{9A:4}|{9A:5}']);
    expect(seen('Tales tirou 8').doubts).toEqual([{ numbers: [4, 5], value: 8 }]);
  });
});
