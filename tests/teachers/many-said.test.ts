import { invented } from './invented-school';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Known } from '../../src/teachers/home/answers';
import { listener } from '../../src/teachers/home/hearing';
import { manyIn } from '../../src/teachers/home/many/said';
import { classTerm, openSchool, SCHOOL } from '../../src/teachers/school';

let known: Known;
beforeAll(() => {
  const school = invented();
  const games = (id: string) => ({
    ...school.classes[0]!.parts[0]!,
    id: `${id}17`,
    name: 'Jogos',
  });
  openSchool({
    ...school,
    classes: school.classes.map((one) =>
      one.id === '3' ? one : { ...one, parts: [...one.parts, games(one.id)] },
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
  ])('is another request: %s', (text) => {
    expect(read(text)).toBeNull();
  });
});
