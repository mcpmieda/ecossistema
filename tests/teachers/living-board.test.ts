import { invented, NOW } from './invented-school';
import { beforeEach, describe, expect, it } from 'vitest';
import type { ActionV1 } from '../../shared/teachers/assistant-v1';
import { classesTold, studentsTold, type Known } from '../../src/teachers/home/answers';
import { guideOf, isOfIt, wantsMore } from '../../src/teachers/home/living/guide';
import { detailsOf, piecesOf, shownOf, type Chart } from '../../src/teachers/home/living/pieces';
import { partToType } from '../../src/teachers/home/standing';
import { classTerm, openSchool, SCHOOL, type Grades } from '../../src/teachers/school';

/** The first two trimesters are open, and everybody but the last three did better in the second. */
const openTwo = () =>
  openSchool({
    ...invented(),
    terms: invented().terms.map((one, at) => ({ ...one, state: at === 2 ? 'ahead' : 'open' })),
    classes: invented().classes.map((group) => ({
      ...group,
      students: group.students.map((student, at) => ({
        ...student,
        marks: {
          ...student.marks,
          [`${group.id}21`]: at < group.students.length - 3 ? 12 : 1,
        },
      })),
    })),
  });
const known = (): Known => {
  const grades: Grades = Object.fromEntries(
    SCHOOL.classes.map(({ id, students }) => [
      id,
      students.map((student) => ({ ...student, absences: student.number % 7 })),
    ]),
  );
  const termOf = (id: string) =>
    classTerm(SCHOOL.terms[0]!, SCHOOL.classes.find((one) => one.id === id)!.parts);
  return {
    grades,
    termOf,
    group: SCHOOL.classes[0]!,
    inSight: false,
    now: NOW,
    booked: [],
    partOf: (one) => partToType(grades[one.id]!, termOf(one.id)),
  };
};
const ASKED: ActionV1<'students'> = {
  do: 'students',
  classes: ['todas'],
  when: '1',
  of: 'sum',
  part: '',
  first: 'most',
  top: 5,
  where: [],
  open: false,
};
const CLASSES: ActionV1<'classes'> = {
  do: 'classes',
  classes: ['todas'],
  when: '1',
  of: 'absences',
  part: '',
  first: 'most',
  why: false,
  open: false,
};
const BELOW = { of: 'below', part: '', is: '=', value: 1 } as const;
const ofStudents = (change: Partial<typeof ASKED>, told: Parameters<typeof shownOf>[1] = {}) => {
  const { draws } = studentsTold({ ...ASKED, ...change }, known());
  if (draws?.kind !== 'students') throw new Error('not drawn');
  return shownOf(piecesOf(draws, known()), told);
};
const ofClasses = (change: Partial<typeof CLASSES>, told: Parameters<typeof shownOf>[1] = {}) => {
  const { draws } = classesTold({ ...CLASSES, ...change }, known());
  if (draws?.kind !== 'classes') throw new Error('not drawn');
  return shownOf(piecesOf(draws, known()), told);
};
const idsOf = (pieces: ReturnType<typeof piecesOf>) => pieces.map(({ id }) => id);

beforeEach(() => openSchool(invented()));

describe('the pieces of an answer', () => {
  it('are of what was asked, and never one that has nothing to say', () => {
    // There is one trimester: nobody went from one to the next.
    expect(idsOf(ofStudents({}))).toEqual(['against', 'places', 'spread', 'absences']);
    // The robot told of one more: it is there too.
    expect(idsOf(ofStudents({}, { parts: 'A prova foi pior.' }))).toEqual([
      'against',
      'places',
      'spread',
      'absences',
      'parts',
    ]);
    expect(idsOf(ofStudents({ of: 'missing', top: 0, where: [BELOW] }))).toEqual([
      'places',
      'parts',
      'spread',
      'absences',
    ]);
    const often = { of: 'absences', part: '', is: '>=', value: 6 } as const;
    expect(idsOf(ofStudents({ of: 'absences', top: 0, where: [often] }))).toEqual([
      'below',
      'places',
    ]);
    expect(idsOf(ofClasses({}))).toEqual(['classes', 'who']);
    expect(idsOf(ofClasses({ classes: ['8A'] }))[0]).toBe('absences');
    expect(idsOf(ofClasses({ classes: ['8A'], of: 'share' }))[0]).toBe('spread');
    openTwo();
    expect(idsOf(ofStudents({ when: 'year' }))[0]).toBe('terms');
  });
  it('say what they show, with the numbers of the page', () => {
    const [places] = ofStudents({ of: 'missing', top: 0, where: [BELOW] });
    const chart = places!.chart as Extract<Chart, { kind: 'columns' }>;
    const [first] = chart.bars;
    expect(places!.say).toContain(`O ${first!.name} é onde há mais: ${first!.text} de `);
    expect(chart.bars.map(({ share }) => share)).toEqual(
      chart.bars.map(({ share }) => share).sort((a, b) => b - a),
    );
    const [classes, who] = ofClasses({});
    expect(classes!.say).toMatch(
      /^O \d[AB] vem primeiro, com \d+; o \d[AB] .+ das turmas é \d+\.$/u,
    );
    const all = SCHOOL.classes.flatMap(({ id }) => known().grades[id]!);
    const missed = all.filter(({ absences }) => absences).length;
    expect(who!.say).toContain(`${missed} de ${all.length} alunos faltaram no mês.`);
  });
  it('tell who went up and who went down', () => {
    openTwo();
    const [terms] = ofStudents({ when: 'year', top: 3 });
    expect(terms!.say).toMatch(/^\S+(?: \S+)? subiu \d+%/u);
    expect(terms!.chart).toMatchObject({ kind: 'lines', names: ['1º tri', '2º tri'] });
    // Of many, all of them together.
    const [, , ofAll] = ofStudents({ of: 'missing', when: 'year', top: 0, where: [BELOW] });
    expect(ofAll).toBeDefined();
  });
});

describe('what there is of each student', () => {
  it('is each assessment or, of the year, each trimester and then them', () => {
    const [group] = SCHOOL.classes;
    const one = { group: group!, student: known().grades[group!.id]![4]! } as Parameters<
      typeof detailsOf
    >[0];
    const ofTerm = detailsOf(one, '1');
    expect(ofTerm.marks.map(({ name, text }) => [name, text])).toEqual([
      ['Prova', '3,0'],
      ['Simulado', '–'],
      ['Caderno', '4,0'],
    ]);
    expect(ofTerm.terms).toEqual([]);
    expect(ofTerm.say).toBe('Foi melhor em Caderno, 4,0 de 5,0; perdeu mais em Prova, 3,0 de 8,5.');
    openTwo();
    const [again] = SCHOOL.classes;
    const ofYear = detailsOf(
      { ...one, group: again!, student: known().grades[again!.id]![4]! },
      'year',
    );
    expect(ofYear.say).toMatch(/^(?:Subiu|Caiu) \d+% no último trimestre\./u);
    // What came after is not told of the first trimester.
    expect(detailsOf({ ...one, group: again! }, '1').say).toBe(ofTerm.say);
    expect(ofYear.terms.map(({ name }) => name)).toEqual(['1º tri', '2º tri']);
    expect(ofYear.marks.map(({ name }) => name)).toContain('Prova (2º tri)');
  });
});

describe('what Claude wrote of an answer', () => {
  const shown = { people: ['9A 3', '8A 4'], pieces: ['terms', 'absences', 'parts'] as const };
  it('goes to who and to what it is of', () => {
    const line =
      'Os dois vão bem. {9A:3} só precisa do Simulado. {8A:4} caiu. As faltas do mês são poucas. Na prova, todos passaram.';
    expect(guideOf(line, shown)).toEqual({
      lead: 'Os dois vão bem.',
      people: { '9A 3': '{9A:3} só precisa do Simulado.', '8A 4': '{8A:4} caiu.' },
      pieces: {
        absences: 'As faltas do mês são poucas.',
        parts: 'Na prova, todos passaram.',
      },
    });
  });
  it('stays under the title when it is of two of them, of nobody there or comes first', () => {
    expect(guideOf('{9A:3} passou {8A:4}. {7B:1} não está aqui.', shown)).toEqual({
      lead: '{9A:3} passou {8A:4}. {7B:1} não está aqui.',
      people: {},
      pieces: {},
    });
    expect(guideOf('As faltas são poucas.', shown).lead).toBe('As faltas são poucas.');
  });
  it('has a place for what is of several of them, for what goes on after a semicolon and for a number', () => {
    const top = {
      people: ['6A 4', '6A 7', '8A 2', '8A 5', '9A 1'],
      pieces: ['terms', 'against', 'spread', 'absences'] as const,
    };
    const line =
      'Priorize {6A:4}: caiu de 30,0 no 1º trimestre para 17,5 no 2º (mínimo 18,0) e não fez as duas atividades do 2º. ' +
      '{6A:7} subiu de 22,5 para 30,0, mas tem 11 faltas no mês. ' +
      '{8A:2}, {8A:5} e {9A:1} ficaram acima do mínimo nos dois trimestres, com no máximo 2 faltas no mês; o 3º trimestre ainda está sem notas.';
    expect(guideOf(line, top)).toEqual({
      lead: '',
      people: {
        '6A 4':
          'Priorize {6A:4}: caiu de 30,0 no 1º trimestre para 17,5 no 2º (mínimo 18,0) e não fez as duas atividades do 2º.',
        '6A 7': '{6A:7} subiu de 22,5 para 30,0, mas tem 11 faltas no mês.',
      },
      pieces: {
        spread:
          '{8A:2}, {8A:5} e {9A:1} ficaram acima do mínimo nos dois trimestres, com no máximo 2 faltas no mês.',
        terms: 'O 3º trimestre ainda está sem notas.',
      },
    });
    // With nobody named, it goes on about the one before; what has no place is under the title.
    expect(guideOf('{6A:4} caiu; não fez a prova. {6A:7} e {8A:2} leem bem.', top)).toEqual({
      lead: '{6A:7} e {8A:2} leem bem.',
      people: { '6A 4': '{6A:4} caiu; não fez a prova.' },
      pieces: {},
    });
    // The mark of a list goes, and a number that begins a sentence does not.
    expect(guideOf('1. {6A:4} caiu.\n2) {6A:7} subiu.\n3 alunos leem bem.', top)).toEqual({
      lead: '3 alunos leem bem.',
      people: { '6A 4': '{6A:4} caiu.', '6A 7': '{6A:7} subiu.' },
      pieces: {},
    });
  });
  it('is of the answer in sight only when it is of who is there, or was asked of it', () => {
    const there = ['{9A:3}', '{8A:4}'];
    expect(isOfIt('{9A:3} vai bem.', 'e aí?', there)).toBe(true);
    expect(isOfIt('{9A:3} e {7B:1} vão bem.', 'o que fazer com eles?', there)).toBe(false);
    expect(isOfIt('Retome o conteúdo.', 'o que eu faço com eles?', there)).toBe(true);
    expect(isOfIt('Isso é com a secretaria.', 'quem faltou hoje?', there)).toBe(false);
    expect(isOfIt('O prazo é 14 de maio.', 'até quando vai o trimestre?', there)).toBe(false);
  });
});

describe('more of the answer in sight', () => {
  it.each([
    'fale sobre eles',
    'mais detalhes',
    'mostra isso na página',
    'quero ver mais detalhes de cada um',
    'me explica melhor isso',
    'detalha',
  ])('is asked with "%s"', (said) => expect(wantsMore(said)).toBe(true));
  it.each([
    'fale sobre a prova',
    'mostra a turma 8A',
    'abre a página de notas',
    'o que eu faço com eles',
    'mostra o mapa',
    'quem são eles',
  ])('is not "%s", which is of something else', (said) => expect(wantsMore(said)).toBe(false));
});
