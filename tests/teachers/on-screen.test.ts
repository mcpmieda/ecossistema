import { invented } from './invented-school';
import { beforeAll, describe, expect, it } from 'vitest';
import { toldOnScreen, type OnScreen } from '../../src/teachers/home/on-screen';
import { classTerm, openSchool, SCHOOL } from '../../src/teachers/school';

/** Davi has 2,0 of 8,5 in the Prova and 4,0 of 5,0 in the Caderno of the first trimester: 6,0 in it. */
let seen: OnScreen;
beforeAll(() => {
  const [first] = invented().classes;
  const davi = { ...first!.students[3]!, absences: 1, marks: { '111': 2, '114': 4 } };
  openSchool(invented({ classes: [{ ...first!, students: [davi] }] }));
  const [group] = SCHOOL.classes;
  const student = { ...group!.students[0]!, absences: 1 };
  seen = { group: group!, student, term: classTerm(SCHOOL.terms[0]!, group!.parts) };
});
const told = (text: string) => toldOnScreen(text, seen);

describe('what is asked of the student in sight', () => {
  it.each([
    [
      'esse 2 é do primeiro trimestre mesmo',
      /^É, sim: 2,0 de 8,5 em Prova, no 1º trimestre\. .*Simulado/u,
    ],
    ['esse 2 é do segundo trimestre?', /^Não: é 2,0 de 8,5 em Prova, no 1º trimestre/u],
    ['esse 4 é da prova', /^Não: é 4,0 de 5,0 em Caderno/u],
    ['esse 4 é de que', /^4,0 de 5,0 em Caderno, no 1º trimestre/u],
    ['de onde saiu esse 6', /^6,0 de 30,0 no 1º trimestre: .*Caderno.*Prova/u],
    ['isso é do ano ou do trimestre', /^É do 1º trimestre: 6,0 de 30,0\.$/u],
    ['por que tá vermelho', /^Vermelho é abaixo de 60%.*O mínimo do 1º trimestre é 18,0\./u],
  ])('%s', (text, line) => {
    expect(told(text)).toMatch(line);
  });
  it.each([
    'muda esse 2 pra 5',
    'bota 4 nessa prova',
    'esse 9 é da prova',
    'quem tirou 2',
    'abre o 6A',
    'as notas dele',
  ])('is none of it: %s', (text) => {
    expect(told(text)).toBeNull();
  });
});
