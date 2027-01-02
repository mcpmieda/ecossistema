import { invented, NOW } from './invented-school';
import { afterAll, describe, expect, it } from 'vitest';
import type { ActionV1, AssistantActionV1 } from '../../shared/teachers/assistant-v1';
import type { FinalV1, TeachersPortalV1 } from '../../shared/teachers/portal-v1';
import { readAction } from '../../src/teachers/home/actions';
import { notTheirs, termsTold, Unread, type Known } from '../../src/teachers/home/answers';
import { numbersFor, withNames } from '../../src/teachers/home/asked';
import { partToType, standingOf } from '../../src/teachers/home/standing';
import type { Reading } from '../../src/teachers/home/understand';
import {
  classTerm,
  openSchool,
  SCHOOL,
  type Grades,
  type SchoolClass,
} from '../../src/teachers/school';

/** The same school with two trimesters: in the second one the marks are the first one's, but for the first
 * student of each class, who has the most of all in it. */
const twoTerms = () => {
  const school = invented({
    terms: [
      { id: 1, from: '2027-02-08', to: '2027-05-14', closesOn: '2027-05-14', state: 'closed' },
      { id: 2, from: '2027-05-17', to: '2027-09-03', closesOn: '2027-09-03', state: 'open' },
      { id: 3, from: '2027-09-06', to: '2027-12-17', closesOn: null, state: 'ahead' },
    ],
    daysOff: [{ day: '2027-03-15', kind: 'feriado', text: 'Feriado da cidade' }],
  });
  return {
    ...school,
    classes: school.classes.map((group) => ({
      ...group,
      students: group.students.map((student) => {
        const prova = student.marks[`${group.id}11`];
        const first = { [`${group.id}21`]: 8.5, [`${group.id}22`]: 5 };
        const again =
          student.number === 1 ? first : prova !== undefined && { [`${group.id}21`]: prova };
        return { ...student, marks: { ...student.marks, ...again } };
      }),
    })),
  };
};
const known = (page: 'hoje' | 'sala', group = SCHOOL.classes[0]!, term = 1): Known => {
  const grades: Grades = Object.fromEntries(
    SCHOOL.classes.map(({ id, students }) => [
      id,
      students.map((student) => ({ ...student, absences: student.number % 7 })),
    ]),
  );
  const termOf = (id: string) =>
    classTerm(SCHOOL.terms[term - 1]!, SCHOOL.classes.find((one) => one.id === id)!.parts);
  return {
    grades,
    termOf,
    group,
    inSight: page === 'sala',
    now: NOW,
    booked: [],
    partOf: (one) => partToType(grades[one.id]!, termOf(one.id)),
  };
};
const STUDENTS: ActionV1<'students'> = {
  do: 'students',
  classes: [],
  when: '',
  of: 'sum',
  part: '',
  first: 'most',
  top: 0,
  where: [],
  open: false,
};
const CLASSES: ActionV1<'classes'> = {
  do: 'classes',
  classes: [],
  when: '',
  of: 'share',
  part: '',
  first: 'least',
  why: false,
  open: false,
};
const read = (action: AssistantActionV1, at: Known, named?: SchoolClass) => {
  const reading = readAction(action, at, named);
  if (typeof reading === 'string') throw new Error(reading);
  return reading;
};
const BELOW = [{ of: 'below', part: '', is: '=', value: 1 }] as const;
const cardsOf = ({ cards }: Reading) => cards.map(({ label }) => label);

afterAll(() => openSchool(invented()));

describe('who has the most', () => {
  it('is asked of every class when none is in sight, and nothing opens', () => {
    openSchool(twoTerms());
    const at = known('hoje', SCHOOL.classes[0]!, 2);
    const doubt = read(STUDENTS, at);
    expect(doubt.line).toBe('Do 2º trimestre ou do ano todo?');
    expect(cardsOf(doubt)).toEqual(['2º trimestre', 'Ano todo']);
    // Touched, a card has all it takes.
    const year = read(doubt.cards[1]!.action!, at);
    expect(year.line).toBe(
      'Maior soma no ano, nas suas 3 turmas: {6A:1} (6A), {8A:1} (8A) e {9A:1} (9A), com 20,5; ' +
        '{6A:2} (6A) e {6A:3} (6A), com 18,0; e mais 41 com o mesmo.',
    );
    expect([year.target, year.open, year.page, year.cards]).toEqual([undefined, null, null, []]);
  });
  it('is of the class in sight, which lights them, with the year a touch away', () => {
    openSchool(twoTerms());
    const reading = read(STUDENTS, known('sala', SCHOOL.classes[1]!, 2));
    expect(reading.line).toMatch(/^Maior soma no 2º trimestre, no 8A: \{8A:1\}, com 13,5; /u);
    expect(reading.target!.label).toBe('8A');
    expect(reading.found[0]).toEqual({ number: 1, text: '13,5' });
    expect(cardsOf(reading)).toEqual(['Ano todo']);
  });
  it('is counted as the sheet counts it', () => {
    openSchool(invented());
    const at = known('sala');
    const { found } = read({ ...STUDENTS, top: 28 }, at);
    const term = at.termOf('1');
    const sums = at.grades[1]!.map((one) => standingOf(one, term).sum!);
    expect(found.map(({ text }) => Number(text.replace(',', '.')))).toEqual(
      [...sums].sort((a, b) => b - a),
    );
  });
});

describe('who is in some way', () => {
  it('is counted out of everybody, by every condition', () => {
    openSchool(invented());
    const at = known('sala');
    const term = at.termOf('1');
    const below = at.grades[1]!.filter((one) => standingOf(one, term).level === 'below');
    const { line, found } = read({ ...STUDENTS, of: 'missing', where: [...BELOW] }, at);
    expect(line).toMatch(
      new RegExp(
        `^Abaixo de 60% no 1º trimestre, no 6A: ${below.length} de 28 alunos \\(\\d+%\\)\\. `,
        'u',
      ),
    );
    expect(found).toHaveLength(below.length);
    const absent = { of: 'absences', part: '', is: '>', value: 5 } as const;
    const both = below.filter(({ absences }) => absences! > 5);
    expect(read({ ...STUDENTS, of: 'missing', where: [...BELOW, absent] }, at).line).toContain(
      `Com mais de 5 faltas no mês e abaixo de 60% no 1º trimestre, no 6A: ${both.length} de 28`,
    );
  });
  it('is below in one assessment for what it is worth', () => {
    openSchool(invented());
    const at = known('sala');
    const prova = at.termOf('1').parts.find(({ name }) => name === 'Prova')!;
    const marks = at.grades[1]!.map(({ marks }) => marks[prova.id]);
    const least = prova.max! * 0.6;
    const below = marks.filter((mark) => mark === 'NF' || (mark !== undefined && mark < least));
    const where = [{ of: 'below', part: 'prova', is: '=', value: 1 } as const];
    const { line, found } = read({ ...STUDENTS, of: 'mark', part: 'prova', where }, at);
    expect(line).toContain(`Abaixo de 60% em Prova no 1º trimestre, no 6A: ${below.length} de 28`);
    expect(found).toHaveLength(below.length);
    expect(below.length).toBeGreaterThan(0);
  });
  it('is nobody, and that is said', () => {
    openSchool(invented());
    const full = { of: 'mark', part: 'prova', is: '>', value: 8 } as const;
    expect(
      read({ ...STUDENTS, of: 'mark', part: 'prova', where: [full] }, known('sala')).line,
    ).toBe('Ninguém com nota em Prova acima de 8,0 no 1º trimestre, no 6A.');
  });
  it('is not made up without what it takes', () => {
    openSchool(invented());
    const at = known('sala');
    expect(readAction({ ...STUDENTS, of: 'mark', part: 'maquete' }, at)).toBe(
      'Não achei “maquete” no 1º trimestre.',
    );
    expect(readAction({ ...STUDENTS, when: '2' }, at)).toBe('O 2º trimestre ainda não começou.');
    expect(readAction({ ...STUDENTS, classes: ['7C'] }, at)).toBe(
      'Você não dá aula no 7º C. As suas são do 6º, do 8º e do 9º ano.',
    );
    for (const one of Object.values(at.grades).flat()) one.absences = null;
    expect(readAction({ ...STUDENTS, of: 'absences' }, at)).toBe(
      'As faltas do mês ainda não chegaram.',
    );
  });
});

describe('what is counted, and of whom', () => {
  const blank = { of: 'blank', part: 'simulado', is: '>', value: 0 } as const;
  const absences = { ...STUDENTS, of: 'absences' } as const;
  it('is everybody when nobody has the grade yet', () => {
    openSchool(invented());
    const { line } = read(
      { ...STUDENTS, of: 'blank', part: 'simulado', where: [blank] },
      known('sala'),
    );
    expect(line).toMatch(
      /^Sem nota em Simulado no 1º trimestre, no 6A: 28 de 28 alunos \(100%\)\./u,
    );
    expect(readAction({ ...STUDENTS, of: 'mark', part: 'simulado' }, known('sala'))).toBe(
      'Ainda não há nota em Simulado no 1º trimestre, no 6A.',
    );
  });
  it('is whoever has none too, from the least', () => {
    openSchool(invented());
    const at = known('sala');
    expect(read({ ...absences, first: 'least' }, at).line).toMatch(
      /^Menos faltas no mês, no 6A: \{6A:7\}.*, nenhuma falta/u,
    );
    expect(read({ ...absences, when: 'year' }, at).line).toMatch(
      / As do ano estão em Notas, no botão Ano\.$/u,
    );
  });
  it('is only of the classes that have the assessment', () => {
    const school = invented();
    const [first, ...others] = school.classes;
    openSchool({
      ...school,
      classes: [
        first!,
        ...others.map((one) => ({
          ...one,
          parts: one.parts.filter(({ name }) => name !== 'Caderno'),
        })),
      ],
    });
    const done = { of: 'undone', part: 'caderno', is: '=', value: 0 } as const;
    expect(read({ ...STUDENTS, where: [done] }, known('hoje')).line).toMatch(
      /no 1º trimestre, no 6A: 24 de 28 alunos \(86%\)\./u,
    );
    // To be seen, it is that one that opens.
    const seen = read({ ...STUDENTS, where: [done], open: true }, known('hoje'));
    expect(seen.open?.class).toBe(first!.id);
  });
  it('is to the least of the whole year, in a list and of one student alike', () => {
    openSchool(twoTerms());
    const at = known('hoje', SCHOOL.classes[0]!, 2);
    const { line } = read({ ...STUDENTS, when: 'year', of: 'missing', where: [...BELOW] }, at);
    const [, who, far] = /\{(6A:\d+)\}[^;]*?, faltam ([\d,]+)/u.exec(line)!;
    const alone = read({ do: 'student', who: [who!], when: '', part: '', of: '', open: false }, at);
    expect(alone.line).toContain(`faltam ${far} para o mínimo`);
  });
  it('is of one trimester when it is the grade of an assessment', () => {
    openSchool(twoTerms());
    const over = { of: 'mark', part: 'prova', is: '>', value: 8 } as const;
    const doubt = read(
      { ...STUDENTS, of: 'mark', part: 'prova', when: 'year', where: [over] },
      known('sala', SCHOOL.classes[1]!, 2),
    );
    expect([doubt.line, ...cardsOf(doubt)]).toEqual([
      'De qual trimestre?',
      '1º trimestre',
      '2º trimestre',
    ]);
    // It is of the class it was asked of, whatever is in sight when the card is touched.
    expect(read(doubt.cards[1]!.action!, known('hoje')).line).toMatch(
      /^Com nota em Prova acima de 8,0 no 2º trimestre, no 8A: 1 de 24 alunos \(4%\)\./u,
    );
  });
  it('does not count as not done a parallel test that nobody needed', () => {
    const school = invented();
    openSchool({
      ...school,
      classes: school.classes.map((group) => ({
        ...group,
        students: group.students.map((student) => ({
          ...student,
          marks: { ...student.marks, [`${group.id}12`]: 5, [`${group.id}13`]: 'NF' as const },
        })),
      })),
    });
    const undone = { of: 'undone', part: 'paralela', is: '>', value: 0 } as const;
    const { line } = read(
      { ...STUDENTS, of: 'undone', part: 'paralela', where: [undone] },
      known('sala'),
    );
    const at = known('sala');
    const needed = at.grades[1]!.filter((one) => !standingOf(one, at.termOf('1')).spared).length;
    expect(needed).toBeGreaterThan(0);
    expect(line).toContain(`: ${needed} de 28 alunos (`);
  });
  it('is not made up without a trimester before, or a class of theirs', () => {
    openSchool(invented());
    const at = known('hoje');
    expect(readAction({ ...STUDENTS, of: 'change' }, at)).toBe(
      'Ainda não há dois trimestres para comparar.',
    );
    expect(readAction({ ...STUDENTS, classes: ['6º ano'] }, at)).toBe('No 6º ano você tem o 6A.');
    expect(notTheirs('7º ano')).toMatch(/^Você não dá aula no 7º ano\. As suas são do 6º/u);
    expect(notTheirs('6B')).toBe('Você não dá aula no 6º B. No 6º ano você tem o 6A.');
    expect(notTheirs('7A de Português')).toMatch(/^Você não dá aula de Português no 7º A\./u);
    expect(
      readAction({ do: 'student', who: [], when: '', part: '', of: '', open: false }, at),
    ).toMatch(/^Diga o nome/u);
  });
});

/** The same school with a second subject of the teacher in the 6A, graded as the first one. */
const twoSubjects = () => {
  const school = invented();
  const [first, ...others] = school.classes;
  const own = (id: string) => `4${id.slice(1)}`;
  const second = {
    ...first!,
    id: '4',
    subject: 'REDAÇÃO',
    parts: first!.parts.map((part) => ({ ...part, id: own(part.id) })),
    students: first!.students.map((student) => ({
      ...student,
      id: own(student.id),
      marks: Object.fromEntries(
        Object.entries(student.marks).map(([part, mark]) => [own(part), mark]),
      ),
    })),
  };
  return { ...school, classes: [first!, second, ...others] };
};
describe('a teacher with two subjects in a class', () => {
  it('has the class once, and each student once', () => {
    openSchool(twoSubjects());
    const at = known('hoje');
    expect(read({ ...STUDENTS, where: [...BELOW] }, at).line).toMatch(
      /nas suas 3 turmas: \d+ de 81 alunos \(\d+%\)\. .*\(6A (?:Português|Redação)\)/u,
    );
    // The absences are the same, whatever the subject.
    const absent = { of: 'absences', part: '', is: '>', value: 5 } as const;
    expect(read({ ...STUDENTS, of: 'absences', where: [absent] }, at).line).toMatch(
      /: 11 de 81 alunos \(14%\)\. Por turma: 6A, 4; 8A, 3; 9A, 4\. \{6A:6\} \(6A\), \{6A:13\} \(6A\)/u,
    );
    // One class is no list of them, whatever the subjects.
    expect(read({ ...STUDENTS, classes: ['6A'], where: [...BELOW] }, at).line).not.toMatch(
      /Por turma/u,
    );
  });
  it('is only of the absences of the month when only they are asked for', () => {
    openSchool(twoSubjects());
    const absent = { do: 'student', when: '', part: '', of: 'absences', open: false } as const;
    // Once, whatever the subjects.
    const six = read({ ...absent, who: ['6A:6'] }, known('hoje'));
    expect(six.line).toBe('{6A:6} (6A): 6 faltas no mês.');
    expect(read({ ...absent, who: ['6A:7', '6A:6'], when: 'year' }, known('hoje')).line).toBe(
      '{6A:7} (6A): nenhuma falta no mês. {6A:6} (6A): 6 faltas no mês. As do ano estão em Notas, no botão Ano.',
    );
    // In sight, it is what is over their head and where the page points at.
    const seen = read({ ...absent, who: ['6A:6'] }, known('sala'));
    expect([seen.found, seen.column]).toEqual([[{ number: 6, text: '6 faltas' }], 'absences']);
    // Of a class: how many, and who has the most.
    for (const page of ['sala', 'hoje'] as const) {
      const { line } = read({ ...CLASSES, of: 'absences', classes: ['6A'] }, known(page));
      expect(line).toMatch(
        /^84 faltas no mês\. Mais faltas no mês, no 6A[^:]*: \{6A:6\}.*, 6 faltas; /u,
      );
      expect(line).not.toContain('aproveitamento');
    }
  });
  it('is answered of both, when it is not said of which', () => {
    openSchool(twoSubjects());
    const student = {
      do: 'student',
      who: ['6A:1'],
      when: '',
      part: '',
      of: '',
      open: false,
    } as const;
    const line = read({ ...student, who: ['6A:1'] }, known('hoje')).line;
    expect(line).toMatch(/^\{6A:1\} \(6A Português\): .* \{6A:1\} \(6A Redação\): /u);
    expect(read({ ...student, who: ['6A:1'] }, known('sala')).line).not.toContain('Redação');
    expect(read({ ...CLASSES, classes: ['6A'] }, known('hoje')).line).toMatch(
      /em 6A Português e 6A Redação: /u,
    );
  });
  it('says of which a grade is, before it goes anywhere', () => {
    openSchool(twoSubjects());
    const grade: ActionV1<'grade'> = {
      do: 'grade',
      class: '',
      part: 'prova',
      when: '',
      marks: [{ who: '6A:1', value: 7 }],
      rest: null,
      all: false,
      except: [],
      doubt: '',
    };
    const doubt = read(grade, known('hoje'));
    expect([doubt.line, ...cardsOf(doubt)]).toEqual([
      'De qual matéria?',
      '6A Português',
      '6A Redação',
    ]);
    const chosen = read(doubt.cards[1]!.action!, known('hoje'));
    expect([chosen.target!.id, chosen.marks]).toEqual(['4', [{ number: 1, value: 7 }]]);
    // The class said with its subject, or in sight, is that one.
    expect(read(grade, known('hoje'), SCHOOL.classes[1]).target!.id).toBe('4');
    expect(read(grade, known('sala', SCHOOL.classes[1]!)).target!.id).toBe('4');
  });
});

describe('a student', () => {
  it('has each trimester, the year and the absences, and the names only when it is shown', () => {
    openSchool(twoTerms());
    const at = known('hoje');
    const { line } = read(
      { do: 'student', who: ['8A:1'], when: '', part: '', of: '', open: false },
      at,
    );
    expect(line).toBe(
      '{8A:1} (8A): 7,0 no 1º e 13,5 no 2º trimestre. No ano, 20,5 de 100,0, faltam 39,5 para o mínimo. 1 falta no mês.',
    );
    expect(withNames(line, at.grades)).toMatch(/^Alana \w+ \(8A\): /u);
  });
  it('has what it takes to pass once the points are there, whatever is still to come', () => {
    const school = twoTerms();
    openSchool({
      ...school,
      points: { ...school.points, minimumApprovalMilli: 20_000 },
    });
    const student = {
      do: 'student',
      who: ['8A:1'],
      when: '',
      part: '',
      of: '',
      open: false,
    } as const;
    expect(read({ ...student, who: ['8A:1'] }, known('hoje')).line).toContain(
      'No ano, 20,5 de 100,0, e já tem o mínimo para passar.',
    );
  });
  it('is chosen by the teacher when the name is of two, and opens when asked for', () => {
    openSchool(invented());
    const who = ['6A:1|9A:1'];
    const doubt = read(
      { do: 'student', who, when: '', part: '', of: '', open: true },
      known('hoje'),
    );
    expect([doubt.line, ...cardsOf(doubt)]).toEqual([
      'De quem você fala?',
      '{6A:1} (6A)',
      '{9A:1} (9A)',
    ]);
    // Too many to choose from with a touch.
    const nine = Array.from({ length: 9 }, (_, at) => `9A:${at + 1}`).join('|');
    const many = read(
      { do: 'student', who: [nine], when: '', part: '', of: '', open: false },
      known('hoje'),
    );
    expect([many.line, many.cards]).toEqual(['São 9 alunos com esse nome. De qual turma?', []]);
    const chosen = read(doubt.cards[1]!.action!, known('hoje'));
    expect(chosen.target!.label).toBe('9A');
    expect(chosen.open).toEqual({ class: '3', student: 1, term: null });
  });
});

describe('how the year ended', () => {
  const ENDS: Record<string, FinalV1> = {
    1: {
      result: 'passed',
      total: 62,
      taken: [
        { term: 1, mark: 28.5 },
        { term: 2, mark: 20 },
      ],
    },
    2: { result: 'failed', total: 48.5 },
    3: { result: 'missed', total: 40, taken: [{ term: 1, mark: 'NC' }] },
    4: { result: 'to-come', total: 30, taken: [{ term: 2, mark: null }] },
    5: { result: 'regiment', total: 20 },
  };
  const DIRECT: FinalV1 = { result: 'direct', total: 75 };
  /** The first of the 6A in each way it may end, and everybody else with 75,0. */
  const ending = (school: TeachersPortalV1 = twoTerms(), state: 'ahead' | 'closed' = 'closed') => {
    openSchool({ ...school, recovery: { closesOn: null, state } });
    return Object.fromEntries(
      SCHOOL.classes.map(({ id, label, students }) => [
        id,
        Object.fromEntries(
          students.map((one) => [one.id, (label === '6A' && ENDS[one.number]) || DIRECT]),
        ),
      ]),
    );
  };
  type Of = ActionV1<'students'>['of'];
  const of = (of: Of, value = 1) => ({ of, part: '', is: '=', value }) as const;
  const who = (...where: ActionV1<'students'>['where']): ActionV1<'students'> => ({
    ...STUDENTS,
    of: 'final',
    where,
  });
  const at = (finals: Known['finals'], page: 'hoje' | 'sala' = 'hoje'): Known => ({
    ...known(page, SCHOOL.classes[0]!, 2),
    finals,
  });
  const line = (action: AssistantActionV1, seen: Known) => read(action, seen).line;
  const one = (number: number, seen: Known) =>
    line({ do: 'student', who: [`6A:${number}`], when: '', part: '', of: '', open: false }, seen);

  it('is read only when it takes it, and what could not be read is not made up', () => {
    ending();
    const passed = who(of('passed'));
    expect(() => readAction(passed, at(undefined))).toThrow(Unread);
    expect(() =>
      numbersFor({ do: 'study', classes: [], who: [], when: '' }, at(undefined)),
    ).toThrow(Unread);
    expect(line({ ...STUDENTS, of: 'absences' }, at(undefined))).toMatch(/^Mais faltas/u);
    expect(readAction(passed, at(null))).toBe(
      'Não consegui ler a recuperação final agora. Tente de novo.',
    );
    expect(one(1, at(null))).toContain('No ano, 20,5 de 100,0, sem contar a recuperação final.');
    expect(readAction(passed, at({}))).toBe('O ano ainda não tem resultado.');
    ending(twoTerms(), 'ahead');
    for (const look of ['pending', 'missed'] as const)
      expect(readAction(who(of(look)), at(undefined))).toBe('A recuperação final ainda não abriu.');
  });
  it('is who took the final recovery, and what came of each', () => {
    const seen = at(ending());
    expect(line(who(of('recovery')), seen)).toBe(
      'De recuperação final, nas suas 3 turmas: 4 de 81 alunos (5%), 1 aprovado, 2 reprovados (1 com N/C) e 1 aguardando nota. ' +
        'No fim do ano: {6A:1} (6A), com 62,0; {6A:2} (6A), com 48,5; {6A:3} (6A), N/C; {6A:4} (6A), falta nota. ' +
        'Reprovados pelo regimento, sem recuperação: 1.',
    );
    expect(line(who(of('recovery'), of('passed')), seen)).toBe(
      'De recuperação final e aprovados na matéria, nas suas 3 turmas: 1 de 4 que ficaram nela (25%). No fim do ano: {6A:1} (6A), com 62,0.',
    );
    // Whoever waits for a grade did not pass, nor fail.
    expect(line(who(of('passed')), seen)).toMatch(
      /: 77 de 81 alunos \(95%\)\. .* Aguardando nota: 1\.$/u,
    );
    expect(line(who(of('failed')), seen)).toMatch(
      /^Reprovados na matéria, nas suas 3 turmas: 3 de 81 alunos \(4%\)\. .* Aguardando nota: 1\.$/u,
    );
    expect(line(who(of('pending')), seen)).toBe(
      'Aguardando nota da recuperação final, nas suas 3 turmas: 1 de 4 que ficaram nela (25%). {6A:4} (6A). Fora esses, com N/C: 1.',
    );
    expect(line({ ...who(of('failed')), classes: ['8A'] }, seen)).toBe(
      'Ninguém reprovado na matéria, no 8A.',
    );
    // Asked as a measure, or with the recovery as an assessment, it is the same.
    const asMeasure = { ...STUDENTS, of: 'recovery', part: 'recuperação final' } as const;
    expect(line(asMeasure, seen)).toBe(line(who(of('recovery')), seen));
  });
  it('lights them where the class is in sight', () => {
    expect(read(who(of('recovery')), at(ending(), 'sala')).found).toEqual([
      { number: 1, text: '62,0' },
      { number: 2, text: '48,5' },
      { number: 3, text: 'N/C' },
      { number: 4, text: 'falta nota' },
    ]);
  });
  it('is of a trimester who is below in it, or is not, unless that is of another condition', () => {
    const seen = at(ending(), 'sala');
    const below = line({ ...STUDENTS, when: '2', of: 'missing', where: [...BELOW] }, seen);
    for (const look of ['recovery', 'failed'] as const)
      expect(line({ ...who(of(look)), first: 'least', when: '2' }, seen)).toBe(below);
    expect(line({ ...who(of('passed')), when: '2' }, seen)).toMatch(
      /^Com 60% ou mais no 2º trimestre, no 6A: /u,
    );
    expect(line({ ...who(BELOW[0], of('failed')), when: '2' }, seen)).toBe(
      'Reprovados na matéria e abaixo de 60% no 2º trimestre, no 6A: 1 de 28 alunos (4%). No fim do ano: {6A:5}, com 20,0.',
    );
    const most: ActionV1<'classes'> = {
      ...CLASSES,
      classes: ['todas'],
      of: 'passed',
      first: 'most',
      when: '2',
    };
    expect(line(most, seen)).toBe(line({ ...most, of: 'below', first: 'least' }, seen));
    // And before the final recovery begins, of the trimester in sight.
    const soon = at(ending(twoTerms(), 'ahead') && undefined, 'sala');
    expect(line(who(of('recovery')), soon)).toMatch(/^Abaixo de 60% no 2º trimestre, no 6A: /u);
  });
  it('is what is said of a student, of a class in the year and to Claude', () => {
    const seen = at(ending());
    expect(one(1, seen)).toBe(
      '{6A:1} (6A): passou na recuperação final (28,5 no 1º e 20,0 no 2º trimestre), com 62,0 no fim do ano. ' +
        'Antes dela: 7,0 no 1º e 13,5 no 2º trimestre, 20,5 ao todo. 1 falta no mês.',
    );
    expect(one(3, seen)).toMatch(
      /^\{6A:3\} \(6A\): não passou: N\/C na recuperação final \(N\/C no 1º trimestre\)\. /u,
    );
    expect(one(4, seen)).toMatch(
      /, e falta nota \(sem nota no 2º trimestre\)\. Antes dela: .* ao todo, faltam \d+,\d para o mínimo\. /u,
    );
    expect(one(6, seen)).toMatch(/^\{6A:6\} \(6A\): passou sem recuperação\. /u);
    const year = line({ ...CLASSES, classes: ['6A'], when: 'year' }, seen);
    expect(year).toMatch(
      / De recuperação final: 4\. No fim do ano, na matéria: 24 aprovados \(86%, 1 na recuperação\), 3 reprovados \(11%, 1 pelo regimento\) e 1 aguardando nota\.$/u,
    );
    const study = numbersFor({ do: 'study', classes: ['6A'], who: [], when: '' }, seen);
    expect(study).toContain(year);
    expect(study.find((said) => said.startsWith('{6A:5}'))).toMatch(
      /; fim do ano: não passou, pelo regimento, sem recuperação final$/u,
    );
  });
  it('is counted for all together, class by class, and in one of them by its students', () => {
    const seen = at(ending());
    const failed: ActionV1<'classes'> = {
      ...CLASSES,
      classes: ['todas'],
      of: 'failed',
      first: 'most',
    };
    expect(line({ ...failed, of: 'final' }, seen)).toBe(
      'De recuperação final, nas suas 3 turmas: 4 de 81 alunos (5%). No fim do ano, na matéria: 77 aprovados (95%, 1 na recuperação), 3 reprovados (4%, 1 pelo regimento) e 1 aguardando nota.',
    );
    expect(line(failed, seen)).toBe(
      'Reprovados na matéria, nas suas 3 turmas: 6A, 3 (11%); 8A, 0; 9A, 0.',
    );
    expect(line({ ...failed, classes: ['6A'] }, seen)).toMatch(
      /^Reprovados na matéria, no 6A: 3 de 28 alunos \(11%\)\. /u,
    );
  });
  it('is of each subject, and counts nobody twice', () => {
    const seen = at(ending(twoSubjects()));
    expect(line({ ...who(of('recovery')), classes: ['6A'] }, seen)).toMatch(
      /, em 6A Português e 6A Redação: 4 de 28 alunos \(14%\)\. No fim do ano: /u,
    );
    expect(line({ ...CLASSES, of: 'final', classes: ['6A'] }, seen)).toMatch(
      /^De recuperação final, em Português: 4 de 28 alunos \(14%\)\. .* De recuperação final, em Redação: 4 de 28 alunos \(14%\)\. /u,
    );
  });
});

describe('the classes', () => {
  it('are side by side, or one of them in full', () => {
    openSchool(invented());
    const all = read({ ...CLASSES, classes: ['todas'] }, known('sala'));
    expect(all.line).toMatch(/^Aproveitamento no 1º trimestre, nas suas 3 turmas: .*8A, \d+%/u);
    const one = read({ ...CLASSES, why: true }, known('sala'));
    expect(one.line).toMatch(
      /^6A no 1º trimestre: 28 alunos, aproveitamento de \d+%\. \d+ com 60% ou mais e \d+ abaixo.*Falta lançar 3 notas\. Ainda sem nenhuma nota: Simulado\. \d+ faltas no mês\. O que mais pesa no 6A: Caderno, média 3,4 de 5,0; 4 alunos sem fazer/u,
    );
  });
});

describe('the classes that were named', () => {
  const LABELS = ['6A', '6B', '7A', '7B', '8A', '8B', '9A'];
  /** Seven of them, all with the same grades but the last, which has the lowest ones. */
  const alike = () => {
    const [first] = invented().classes;
    const low = first!.students.map((one) => ({
      ...one,
      marks: Object.fromEntries(Object.keys(one.marks).map((part) => [part, 1])),
    }));
    openSchool(
      invented({
        classes: LABELS.map((code, at) => ({
          ...first!,
          id: String(at + 1),
          classId: code,
          code,
          students: code === '9A' ? low : first!.students,
        })),
      }),
    );
  };
  const line = (action: AssistantActionV1) => read(action, known('sala')).line;
  it('are told one by one, however many and with the same number', () => {
    alike();
    const absent = line({ ...CLASSES, of: 'absences', classes: ['6A', '6B'] });
    expect(absent).toMatch(/em 6A e 6B: 6A, (\d+) faltas; 6B, \1 faltas\.$/u);
    const share = line({ ...CLASSES, classes: LABELS });
    for (const label of LABELS) expect(share).toMatch(new RegExp(`${label}, \\d+%`, 'u'));
    // Of all of them, the ones with the same go together.
    expect(line({ ...CLASSES, classes: ['todas'] })).toContain('e mais 2 com o mesmo');
  });
  it('have each one its first student, also when others have more', () => {
    alike();
    const best = { ...STUDENTS, classes: ['6A', '9A'] };
    expect(line(best)).toMatch(/ No 9A, \{9A:\d+\}, com [\d,]+\.$/u);
    expect(line({ ...best, classes: ['6A'] })).not.toContain(' No 6A, ');
    expect(line({ ...best, classes: ['todas'] })).not.toContain(' No 9A, ');
  });
});

describe('how many there are', () => {
  const size = (classes: string[], page: 'hoje' | 'sala' = 'hoje') =>
    read({ ...CLASSES, of: 'size', classes }, known(page)).line;
  it('is of all the classes, each once, or of one', () => {
    openSchool(twoSubjects());
    expect(size(['todas'])).toBe(
      'Você tem 3 turmas de Português e Redação, com 81 alunos: 6A, 28; 8A, 24; 9A, 29.',
    );
    expect(size([], 'sala')).toBe('O 6A tem 28 alunos.');
    // Asked as if they were compared by it, it is the same.
    expect(read({ ...STUDENTS, of: 'size', classes: ['8A'] }, known('hoje')).line).toBe(
      'O 8A tem 24 alunos.',
    );
  });
});

describe('what is still to be typed', () => {
  const blank = (classes: string[], term: number, when: ActionV1<'classes'>['when'] = '') =>
    read({ ...CLASSES, of: 'blank', classes, when }, known('hoje', SCHOOL.classes[0]!, term)).line;
  it('is counted class by class and, in one of them, is whose grade in what', () => {
    openSchool(invented());
    expect(blank([], 1)).toMatch(
      /^Faltam \d+ notas no 1º trimestre, nas suas 3 turmas: .*6A, 3.*\. Ainda sem nenhuma nota: Simulado, em 6A/u,
    );
    expect(blank(['6A'], 1)).toBe(
      'Faltam 3 notas no 1º trimestre, no 6A: Prova, de {6A:26}, {6A:27} e {6A:28}. Ainda sem nenhuma nota: Simulado.',
    );
  });
  it('is of one assessment when it is said, and says when the trimester closed', () => {
    openSchool(twoTerms());
    expect(blank(['6A'], 1)).toMatch(/^3 notas em branco no 1º trimestre, que já fechou, no 6A: /u);
    openSchool(invented());
    const prova: ActionV1<'classes'> = {
      ...CLASSES,
      of: 'blank',
      part: 'prova',
      classes: ['todas'],
    };
    expect(read(prova, known('hoje')).line).toMatch(
      /^Faltam \d+ notas em Prova no 1º trimestre, nas suas 3 turmas: .*6A, 3/u,
    );
  });
});

describe('when a trimester closes', () => {
  it('is said of the one asked for or, without it, of the one that is on and the next', () => {
    openSchool(twoTerms());
    const next =
      'O 3º trimestre ainda não começou: começa em 6 de setembro, daqui a 180 dias, e vai até 17 de dezembro.';
    expect(termsTold(null)).toBe(
      `O 2º trimestre está aberto desde 17 de maio, com notas até 3 de setembro, daqui a 177 dias. ${next}`,
    );
    expect(termsTold(3)).toBe(next);
    expect(termsTold(1)).toBe('O 1º trimestre foi de 8 de fevereiro a 14 de maio e já fechou.');
    expect(termsTold(4)).toBe('A recuperação final abre quando o 3º trimestre fechar.');
    const [first] = SCHOOL.classes;
    openSchool({
      ...twoTerms(),
      today: '2027-06-01',
      releases: [{ term: 1, classId: first!.classId, subject: 'PORTUGUÊS', until: '2027-06-04' }],
    });
    expect(termsTold(1)).toBe(
      'O 1º trimestre foi de 8 de fevereiro a 14 de maio e já fechou: as notas foram até 14 de maio. Mas está aberto no 6A.',
    );
  });
});

describe('where an answer is seen', () => {
  const PROVA = '111';
  it('has a student in the light of their class, with what was asked over them', () => {
    openSchool(invented());
    const of = (who: string, part = '') =>
      read({ do: 'student', who: [who], when: '', part, of: '', open: false }, known('hoje'));
    expect(of('6A:2')).toMatchObject({
      target: SCHOOL.classes[0],
      found: [{ number: 2, text: '11,0' }],
      column: 'total',
      open: null,
    });
    expect(of('6A:2', 'prova')).toMatchObject({
      found: [{ number: 2, text: '7,0' }],
      column: PROVA,
    });
    expect(of('6A:4', 'caderno').found).toEqual([{ number: 4, text: 'NF' }]);
  });
  it('opens the class of a list, and has no place in the grades of another trimester', () => {
    openSchool(twoTerms());
    const [near, other] = SCHOOL.classes;
    const most = (when: '1' | '2') =>
      read(
        { ...STUDENTS, classes: ['8A'], of: 'mark', part: 'prova', when },
        known('sala', near, 2),
      );
    const there = most('2');
    expect(there).toMatchObject({ target: other, open: { class: other!.id }, column: '221' });
    const before = most('1');
    expect([before.target, before.column]).toEqual([other, undefined]);
    expect(read({ ...CLASSES, classes: ['8A'] }, known('hoje')).open).toMatchObject({
      class: other!.id,
    });
  });
  it('is in the week when it is of the lessons', () => {
    openSchool(invented());
    const lessons = (day: number) =>
      read({ do: 'lessons', day, class: '', rooms: false }, known('hoje')) as Reading;
    expect(lessons(1)).toMatchObject({ page: 'semana', lessons: { day: '2027-03-15' } });
    // The next one is still today.
    expect(lessons(0).lessons).toMatchObject({ day: '2027-03-10', id: expect.any(String) });
    expect(lessons(6).page).toBeNull();
  });
});

describe('the lessons', () => {
  const day = (day: number, name = '') =>
    read({ do: 'lessons', day, class: name, rooms: false }, known('hoje')).line;
  it('are the ones of the day and, without school, the usual ones too', () => {
    openSchool(twoTerms());
    expect(day(1)).toBe(
      'Segunda-feira, 15 de março, não há aula (Feriado da cidade). No horário normal, você tem 1 aula, das 08:30 às 09:15: 08:30 6A.',
    );
    expect(day(3)).toBe(
      'Quarta-feira, 10 de março, você tem 2 aulas, das 08:30 às 11:00: 08:30 6A e 10:15 8A.',
    );
    expect(day(6)).toBe('Sábado, 13 de março, você não tem aula.');
    openSchool({ ...twoTerms(), saturdays: ['2027-03-13'] });
    expect(day(6)).toBe('Sábado, 13 de março, é letivo, mas o horário desse dia não está aqui.');
    expect(day(0, '9A')).toBe(
      'Próxima aula: amanhã, das 07:00 às 07:45, 9A (sala 3). Na semana normal, 2 aulas no 9A: terça 07:00, quinta 07:00.',
    );
    // At 08:52 the one that is on is not the next one.
    expect(day(0)).toMatch(
      /^Agora, 6A \(sala 6\), até 09:15\. Próxima aula: hoje, das 10:15 às 11:00, 8A \(sala 8\)\. /u,
    );
  });
});

describe('the rooms', () => {
  const at = (classes: string[], page: 'hoje' | 'sala' = 'hoje') =>
    read({ do: 'rooms', classes }, known(page)) as Reading;
  const on = (day: number, name = '') =>
    read({ do: 'lessons', day, class: name, rooms: true }, known('hoje')) as Reading;
  it('are the one of a class, the one in sight or all of them, lit in the school', () => {
    openSchool(invented());
    expect(at(['8A'])).toMatchObject({
      line: 'O 8A fica na sala 8.',
      page: 'escola',
      rooms: ['8A'],
      open: null,
    });
    expect(at([], 'sala').line).toBe('O 6A fica na sala 6.');
    expect(at([])).toMatchObject({
      line: '6A (sala 6), 8A (sala 8) e 9A (sala 3).',
      rooms: ['6A', '8A', '9A'],
    });
    // So are the teacher's classes, when they ask which they are; of one, only how many are in it.
    const sizes = (classes: string[], open = true) =>
      read({ ...CLASSES, of: 'size', classes, open }, known('hoje')) as Reading;
    expect(sizes(['todas'])).toMatchObject({ page: 'escola', rooms: ['6A', '8A', '9A'] });
    expect(sizes(['todas'], false)).toMatchObject({ page: null });
    expect(sizes(['8A'])).toMatchObject({ line: 'O 8A tem 24 alunos.', page: null });
  });
  it('are the ones on a floor or, when none is there, where they are', () => {
    openSchool(twoTerms());
    const there = (floor: 'cima' | 'baixo', classes = ['todas']) =>
      read({ do: 'rooms', classes, floor }, known('hoje')) as Reading;
    expect(there('baixo')).toMatchObject({
      line: 'No porão: o 8A na sala 8.',
      page: 'escola',
      rooms: ['8A'],
    });
    expect(there('cima')).toMatchObject({
      line: 'Em cima: o 9A na sala 3 e o 6A na sala 6.',
      rooms: ['6A', '9A'],
    });
    expect(there('baixo', ['9A'])).toMatchObject({
      line: 'Não fica no porão. Em cima: o 9A na sala 3.',
      rooms: ['9A'],
    });
    const lessons = (day: number, floor: 'cima' | 'baixo') =>
      read({ do: 'lessons', day, class: '', rooms: true, floor }, known('hoje')) as Reading;
    expect(lessons(0, 'baixo')).toMatchObject({ page: 'escola', rooms: ['8A'] });
    expect(lessons(0, 'baixo').line).toMatch(
      /^Próxima aula: hoje, das 10:15 às 11:00, 8A \(sala 8\)\. Na semana normal, \d aulas? no porão: /u,
    );
    expect(lessons(3, 'baixo').line).toBe(
      'Quarta-feira, 10 de março, você tem 1 aula no porão, das 10:15 às 11:00: 10:15 8A (sala 8).',
    );
    const [first, second, third] = invented().classes;
    openSchool(invented({ classes: [first!, { ...second!, room: 2 }, third!] }));
    expect(lessons(0, 'baixo')).toMatchObject({
      line: 'Nenhuma turma sua fica no porão. Em cima: o 8A na sala 2, o 9A na sala 3 e o 6A na sala 6.',
      rooms: ['6A', '8A', '9A'],
    });
  });
  it('are the ones of the lessons of a day, and of the next one', () => {
    openSchool(twoTerms());
    expect(on(3)).toMatchObject({
      line: 'Quarta-feira, 10 de março, você tem 2 aulas, das 08:30 às 11:00: 08:30 6A (sala 6) e 10:15 8A (sala 8).',
      page: 'escola',
      rooms: ['6A', '8A'],
    });
    // Also of a day without school, whose usual lessons are told.
    expect(on(1)).toMatchObject({ page: 'escola', rooms: ['6A'] });
    expect(on(0)).toMatchObject({ page: 'escola', rooms: ['6A', '8A'] });
    expect(on(3, '8A').line).toMatch(/você tem 1 aula no 8A \(sala 8\), das 10:15 às 11:00/u);
  });
  it('are said to be missing until the school puts the class in one', () => {
    const [first, second, third] = invented().classes;
    const nowhere = { ...second!, room: null };
    openSchool(invented({ classes: [first!, nowhere, third!] }));
    // There is nothing to light, and the page stays.
    expect(at(['8A'])).toMatchObject({
      line: 'A Secretaria ainda não informou a sala do 8A.',
      page: null,
    });
    expect(at([])).toMatchObject({
      line: '6A (sala 6) e 9A (sala 3). A Secretaria ainda não informou a sala do 8A.',
      rooms: ['6A', '9A'],
    });
    expect(on(3).line).toMatch(/08:30 6A \(sala 6\) e 10:15 8A\. A Secretaria .* a sala do 8A\.$/u);
    openSchool(invented({ classes: [first!, nowhere, { ...third!, room: null }] }));
    expect(at(['8A', '9A']).line).toBe('A Secretaria ainda não informou a sala de 8A e 9A.');
  });
});

describe('grades, wherever the teacher is', () => {
  const GRADE: ActionV1<'grade'> = {
    do: 'grade',
    class: '',
    part: 'prova',
    when: '',
    marks: [],
    rest: null,
    all: false,
    except: [],
    doubt: '',
  };
  const mark = (who: string) => ({ ...GRADE, marks: [{ who, value: 7 }] });
  it('are of the class of whoever was named', () => {
    openSchool(invented());
    const reading = read(mark('8A:22'), known('sala'));
    expect([reading.target!.label, reading.part!.name]).toEqual(['8A', 'Prova']);
    expect(reading.marks).toEqual([{ number: 22, value: 7 }]);
    expect(read(mark('6A:1|6A:9'), known('sala')).doubts).toEqual([{ numbers: [1, 9], value: 7 }]);
    expect(cardsOf(read(mark('6A:1|8A:1'), known('hoje')))).toHaveLength(2);
  });
  it('are of the rest only for whoever has none in that assessment', () => {
    openSchool(invented());
    const rest = read({ ...mark('8A:22'), rest: 5 }, known('sala')).marks;
    expect(rest).toEqual([
      { number: 22, value: 7 },
      { number: 23, value: 5 },
      { number: 24, value: 5 },
    ]);
  });
  it('are of the whole class, but for whoever is left out', () => {
    openSchool(invented());
    const all = { ...GRADE, rest: 8, all: true, except: ['6A:4'] };
    const { marks } = read(all, known('sala'));
    expect(marks).toHaveLength(27);
    expect(marks.some(({ number }) => number === 4)).toBe(false);
  });
  it('go nowhere else than where it was said', () => {
    openSchool(twoTerms());
    const at = known('sala', SCHOOL.classes[0]!, 2);
    // Said of the 8A, it is not of somebody of the 6A.
    expect(readAction(mark('6A:1'), at, SCHOOL.classes[1])).toMatch(/^Esse aluno não é do 8A/u);
    expect(readAction({ ...mark('6A:1'), class: '8A' }, at)).toMatch(/^Esse aluno não é do 8A/u);
    expect(readAction({ ...mark('6A:1'), part: 'maquete' }, at)).toMatch(/^Não achei “maquete”/u);
    expect(readAction({ ...mark('6A:1'), when: '1' }, at)).toMatch(
      /^As notas vão no trimestre que está na tela, o 2º, e estas são do 1º\./u,
    );
    const two = { ...GRADE, marks: [...mark('6A:1').marks, ...mark('8A:1').marks] };
    expect(readAction(two, at)).toMatch(/turmas diferentes/u);
  });
});

it('gives Claude the numbers it asks for, and nobody’s name', () => {
  openSchool(twoTerms());
  const study = { do: 'study', classes: ['8A'], who: [], when: '' } as const;
  const lines = numbersFor({ ...study, classes: ['8A'], who: [] }, known('hoje'));
  expect(lines.slice(0, 2)).toEqual([
    expect.stringMatching(/^8A no 1º trimestre: 24 alunos/u),
    expect.stringMatching(/^8A no 2º trimestre: 24 alunos/u),
  ]);
  expect(lines).toHaveLength(26);
  expect(lines.join('\n')).not.toMatch(/alana|breno|camila/iu);
  // Of all of them, only how each class is.
  expect(numbersFor({ ...study, classes: [], who: [] }, known('hoje'))).toHaveLength(6 + 81);
  const all = { ...study, classes: ['todas'], who: [] };
  expect(numbersFor(all, known('sala'))).toEqual(numbersFor(all, known('hoje')));
  const [one] = numbersFor({ ...study, classes: [], who: ['8A:1'] }, known('hoje'));
  expect(one).toBe(
    '{8A:1}: 1º 7,0 (Caderno 4,0, Prova 3,0); 2º 13,5 (Prova 8,5, Simulado 5,0); 3º sem nota; no ano, soma 20,5, faltam 39,5 para o mínimo de 60,0; faltas no mês 1',
  );
});
