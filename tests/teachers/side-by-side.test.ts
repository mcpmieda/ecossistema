import { invented, NOW } from './invented-school';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Known } from '../../src/teachers/home/answers';
import { readAction } from '../../src/teachers/home/actions';
import { hear } from '../../src/teachers/home/hearing';
import { classTerm, openSchool, SCHOOL } from '../../src/teachers/school';

let known: Known;
beforeAll(() => {
  openSchool(invented());
  const termOf = (id: string) =>
    classTerm(SCHOOL.terms[0]!, SCHOOL.classes.find((group) => group.id === id)!.parts);
  known = {
    grades: Object.fromEntries(SCHOOL.classes.map((group) => [group.id, [...group.students]])),
    termOf,
    group: SCHOOL.classes[0]!,
    inSight: false,
    now: NOW,
    booked: [],
    partOf: ({ id }) => termOf(id).parts[1],
  };
});
const asked = (said: string, more: Partial<Known> = {}) => {
  const { alone } = hear([said], 'typed', { ...known, ...more }, { last: null });
  return alone.did;
};
/** Who, in what and when. */
const brief = (said: string, more: Partial<Known> = {}) => {
  const did = asked(said, more);
  return did?.do === 'student'
    ? [did.who.join(), did.part, did.when, did.of].join(' ').trim()
    : null;
};

describe('students beside each other', () => {
  it.each([
    ['compara o 4 com o 7 do 8A', '{8A:4},{8A:7}'],
    ['compare o número 4 do 8A com o 7', '{8A:4},{8A:7}'],
    ['compara o 4 do 8A com o 3 do 6A', '{8A:4},{6A:3}'],
    ['compara o 3, o 4 e o 9 do 6A no ano todo', '{6A:3},{6A:4},{6A:9}  year'],
    ['quem foi melhor, o 4 ou o 9 do 6A, na prova?', '{6A:4},{6A:9} Prova'],
    ['quem faltou mais, o 4 ou o 9 do 6A?', '{6A:4},{6A:9}   absences'],
    ['bota lado a lado o 4 e o 7 do 8A', null],
    ['me mostra lado a lado o 4 e o 7 do 8A', '{8A:4},{8A:7}'],
  ])('reads "%s"', (said, who) => expect(brief(said)).toBe(who));
  it('is of the class in sight when none is said, and of nobody on a page of all of them', () => {
    const inRoom = { inSight: true, group: SCHOOL.classes[1]! };
    expect(brief('compara o 4 com o 7', inRoom)).toBe('{8A:4},{8A:7}');
    expect(brief('compara o 4 com o 7')).toBeNull();
  });
  it('says which number nobody has, and not that the class is of somebody else', () => {
    const { alone } = hear(['compara o 4 com o 99 do 8A'], 'typed', known, { last: null });
    expect(alone).toMatchObject({ isRead: true, reading: 'Não há nº 99 no 8A.' });
    // The same when it is Claude who read it.
    const of = { do: 'student', when: '', part: '', of: '', open: false } as const;
    expect(readAction({ ...of, who: ['{8A:99}'] }, known)).toBe('Não há nº 99 no 8A.');
    expect(readAction({ ...of, who: ['{7C:4}'] }, known)).toBe(
      'Esse aluno não é de uma turma sua.',
    );
  });
  it('compares by the last trimester that has grades, and nobody is even without any', () => {
    const school = invented();
    openSchool({ ...school, terms: school.terms.map((one) => ({ ...one, state: 'open' })) });
    const drawn = (said: string) => {
      const { alone } = hear([said], 'typed', known, { last: null });
      const draws = typeof alone.reading === 'object' ? alone.reading?.draws : undefined;
      return draws?.kind === 'students' ? draws.counted : undefined;
    };
    const third = drawn('compara o 1 com o 2 do 8A no terceiro trimestre')!;
    expect([third.period, third.line]).toEqual([
      '1',
      'Ainda sem notas no 3º trimestre: a comparação é no 1º trimestre. Breno tem 4,0 a mais que Alana.',
    ]);
    expect(third.title).toBe('Breno e Alana no 1º trimestre');
    // Nobody has the Simulado in any of them.
    expect(drawn('compara o 1 com o 2 do 8A no simulado no terceiro trimestre')!.line).toBe(
      'Ainda sem notas em Simulado no 3º trimestre.',
    );
    // Of one that has none, it is not a difference.
    expect(drawn('compara o 1 com o 24 do 8A na prova no primeiro trimestre')!.line).toMatch(
      /^Só Alana.* tem nota no 1º trimestre\.$/u,
    );
    openSchool(school);
  });
  it('reads the names too', () => {
    const [first, second] = SCHOOL.classes[1]!.students.map(({ name }) => name);
    const inRoom = { inSight: true, group: SCHOOL.classes[1]! };
    expect(brief(`compara ${first} com ${second}`, inRoom)).toBe('{8A:1},{8A:2}');
    expect(brief(`quem tá melhor, ${first} ou ${second}?`, inRoom)).toBe('{8A:1},{8A:2}');
  });
  it('leaves everything else as it was', () => {
    const inRoom = { inSight: true };
    expect(asked('compara o 6A com o 8A')).toMatchObject({ do: 'classes', classes: ['6A', '8A'] });
    expect(asked('compara minhas turmas')).toMatchObject({ do: 'classes' });
    // Grades, and what takes thinking.
    expect(brief('o 4 tirou 8 e o 7 tirou 9', inRoom)).toBeNull();
    expect(brief('compara o 4 com o 7 e me diz o que fazer', inRoom)).toBeNull();
    expect(brief('compara o 4 com a média da turma', inRoom)).toBeNull();
    expect(brief('o 4 foi melhor que o esperado?', inRoom)).toBeNull();
  });
});
