import { invented } from './invented-school';
import { luck } from './invented-server';
import { beforeAll, describe, expect, it } from 'vitest';
import type { PartV1 } from '../../shared/teachers/portal-v1';
import { Unanswered, type Known } from '../../src/teachers/home/answers';
import { listener } from '../../src/teachers/home/hearing';
import { planOf, type GradeAll } from '../../src/teachers/home/many/plan';
import { manyIn } from '../../src/teachers/home/many/said';
import { classTerm, isMissing, markOf, openSchool, SCHOOL } from '../../src/teachers/school';

let known: Known;
beforeAll(() => {
  const school = invented();
  const more = (id: string) =>
    ['Jogos', 'Atividade 2', 'Atividade 3', 'Lista 4'].map((name, at) => ({
      ...school.classes[0]!.parts[0]!,
      id: `${id}1${at + 7}`,
      name,
    }));
  openSchool({
    ...school,
    classes: school.classes.map((one) =>
      one.id === '3' ? one : { ...one, parts: [...one.parts, ...more(one.id)] },
    ),
  });
  const termOf = (id: string) =>
    classTerm(SCHOOL.terms[0]!, SCHOOL.classes.find((group) => group.id === id)!.parts);
  known = {
    grades: Object.fromEntries(SCHOOL.classes.map((group) => [group.id, [...group.students]])),
    termOf,
    group: SCHOOL.classes[0]!,
    inSight: false,
    now: 500,
    booked: [],
    partOf: ({ id }) => termOf(id).parts[1],
  };
});
const read = (text: string) => {
  const said = manyIn(listener(known, true).listen(text).said, known);
  return said && [said.part, said.rest, said.all, (said.classes ?? [said.class]).join(' ')];
};

describe('one grade for everybody, as it is said', () => {
  it.each([
    ['coloca 3 para todo mundo na atividade dos jogos', ['jogos', 3, true, '']],
    ['coloca três para todas as minhas turmas na atividade jogos', ['jogos', 3, true, 'todas']],
    ['bota 3 nos jogos pra escola toda', ['jogos', 3, true, 'todas']],
    ['lança 4 no caderno pra todo mundo do 6A e do 8A', ['caderno', 4, true, '6A 8A']],
    ['nota 5 pra turma toda no simulado em todas', ['simulado', 5, true, 'todas']],
    ['todo mundo tirou dois e meio nos jogos nas duas', ['jogos', 2.5, true, 'todas']],
    ['zero pra quem não fez o caderno nas minhas turmas', ['caderno', 0, false, 'todas']],
    ['coloca 3 pra quem tá sem nota em jogos no 8A', ['jogos', 3, false, '8A']],
    [
      'quem ficou em branco no caderno fica com um e meio em todas as salas',
      ['caderno', 1.5, false, 'todas'],
    ],
    ['caderno nas três turmas 5 para cada aluno', ['caderno', 5, true, 'todas']],
    [
      'quero dar 2 pontos e meio no caderno pra todos os meus alunos',
      ['caderno', 2.5, true, 'todas'],
    ],
    // The number of an activity is not the grade, whichever is said first.
    ['na atividade 2 coloca 3 pra todo mundo em todas as turmas', ['2', 3, true, 'todas']],
    ['coloca 3 na atividade 2 pra todo mundo em todas as turmas', ['2', 3, true, 'todas']],
    ['na lista 4 coloca 2 pra turma toda em todas', ['lista 4', 2, true, 'todas']],
    // Of the class that was said, and not of all.
    ['coloca 3 nos jogos pra todos os meus alunos do 6A', ['jogos', 3, true, '6A']],
    ['coloca 3 nos jogos em todas as turmas do sexto ano', ['jogos', 3, true, '6A']],
    ['coloca 3 nos jogos em todas as turmas, no 6A e no 8A', ['jogos', 3, true, '6A 8A']],
    ['coloca 3 nos jogos pra todo mundo nas 2 turmas', ['jogos', 3, true, 'todas']],
  ])('%s', (text, wanted) => {
    expect(read(text)).toEqual(wanted);
  });
  it.each([
    'quantos alunos tiraram 3 nos jogos em todas as turmas',
    'todo mundo tirou 3 nos jogos?',
    'coloca 3 pro Davi nos jogos',
    'cria uma atividade de jogos valendo 3 pra todas as minhas turmas',
    'não coloca 3 pra todo mundo nos jogos',
    'coloca 3 pra todo mundo nos jogos e 4 no caderno',
    'coloca 3, não, 4 pra todo mundo nos jogos',
    'quem tá sem nota nos jogos em todas as turmas',
    // With no name of an activity, nobody here knows where it goes.
    'põe 3 pra todo mundo',
    'coloca 3 pra todo mundo na atividade dos hinos',
    // Some of them, and the page does not know who.
    'coloca 3 pra todas as meninas nos jogos em todas as turmas',
    'coloca 3 pra todas as minhas alunas nos jogos',
    'coloca 3 pras alunas que não fizeram os jogos em todas as turmas',
    'coloca 3 pra todo mundo que fez os jogos em todas as turmas',
    'coloca 3 pra todos os alunos que fizeram os jogos no 6A e no 8A',
    'coloca 3 pra todo mundo que já ganhou nota nos jogos em todas as turmas',
    // The Caderno is in three classes, and two activities are no classes.
    'coloca 3 no caderno pra todo mundo nas duas turmas',
    'coloca 3 pra todo mundo nas duas atividades de jogos',
  ])('is another request: %s', (text) => {
    expect(read(text)).toBeNull();
  });
});

describe('where it goes', () => {
  const NAMES = ['Jogos', 'Jogos Olímpicos', 'Mapa', 'Caderno'];
  /** Portuguese and Arts in the 6A, and two other classes, each with some of the activities in two trimesters. */
  const open = (next: () => number): Known => {
    const whole = invented();
    const [six, eight, nine] = whole.classes as [Group, Group, Group];
    const own = (one: Group, id: string, subject = one.subject): Group => {
      const parts = ([1, 2] as const).flatMap((term) =>
        NAMES.filter(() => next() < 0.6).map((name): PartV1 => ({
          id: `${id}${term}${NAMES.indexOf(name) + 4}`,
          term,
          kind: 'atividade',
          name,
          max: 2 + Math.floor(next() * 7),
          from: '2027-03-01',
          to: '2027-03-05',
        })),
      );
      const marks = () =>
        Object.fromEntries(
          parts.flatMap(({ id: part }) => (next() < 0.5 ? [[part, Math.floor(next() * 4)]] : [])),
        );
      const students = one.students.map((student) => ({ ...student, marks: marks() }));
      return { ...one, id, subject, parts, students };
    };
    const classes = [own(six, '1'), own(six, '4', 'ARTE'), own(eight, '2'), own(nine, '3')];
    openSchool({ ...whole, classes });
    const termOf = (id: string) =>
      classTerm(SCHOOL.terms[0]!, SCHOOL.classes.find((group) => group.id === id)!.parts);
    const grades = Object.fromEntries(
      SCHOOL.classes.map((group) => [group.id, [...group.students]]),
    );
    return { ...known, grades, termOf, group: SCHOOL.classes[0]! };
  };
  type Group = ReturnType<typeof invented>['classes'][number];

  it('is not of all the classes when one of two subjects is said', () => {
    const now = open(() => 0.5);
    for (const inSight of [true, false]) {
      const seen = { ...now, inSight };
      const all = 'coloca 2 nos jogos pra todas as minhas turmas';
      expect(manyIn(listener(seen, true).listen(all).said, seen)?.classes).toEqual(['todas']);
      const some = [`${all} de português`, 'coloca 2 nos jogos pro 6A e pro 8A de português'];
      for (const text of some)
        expect(manyIn(listener(seen, true).listen(text).said, seen), text).toBeNull();
    }
  });

  it('is to each student of the classes that were said, in the one activity of that name there', () => {
    let many = 0;
    for (let seed = 1; seed <= 300; seed += 1) {
      const next = luck(seed);
      const now = open(next);
      const one = <What>(list: readonly What[]) => list[Math.floor(next() * list.length)]!;
      const said = one([['todas'], ['6A', '8A'], ['8A', '9A'], ['9A']]);
      const [rest, all] = [one([0, 1, 3, 5]), next() < 0.5];
      const action: GradeAll = {
        do: 'grade',
        class: '',
        part: one(['jogos', 'mapa', 'caderno']),
        when: '',
        marks: [],
        rest,
        all,
        except: [],
        doubt: '',
        classes: said,
      };
      let plan: ReturnType<typeof planOf>;
      try {
        plan = planOf(action, now);
      } catch (cause) {
        expect(cause).toBeInstanceOf(Unanswered);
        continue;
      }
      if (!('rows' in plan)) continue;
      many += plan.rows.length;
      expect(new Set(plan.rows.map(({ part }) => part.name)).size).toBe(1);
      for (const { group, part, values } of plan.rows) {
        expect(said.includes('todas') || said.includes(group.label)).toBe(true);
        expect(now.termOf(group.id).parts).toContain(part);
        expect(part.max!).toBeGreaterThanOrEqual(rest);
        // No more than who is to have it, and nobody left out.
        const whom = now.grades[group.id]!.filter(
          (student) => markOf(student, part.id) !== rest && (all || isMissing(student, part)),
        );
        expect([...values]).toEqual(whom.map(({ id }) => [id, rest]));
      }
    }
    expect(many).toBeGreaterThan(200);
  });
});
