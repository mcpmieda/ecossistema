import './invented-school';
import { describe, expect, it } from 'vitest';
import type { Known } from '../../src/teachers/home/answers';
import { isHeld, isToSave, type Waited } from '../../src/teachers/home/saves';
import { classTerm, SCHOOL } from '../../src/teachers/school';

const known = {
  grades: Object.fromEntries(SCHOOL.classes.map(({ id, students }) => [id, students])),
  group: SCHOOL.classes[0]!,
  inSight: true,
  termOf: (id: string) =>
    classTerm(SCHOOL.terms[0]!, SCHOOL.classes.find((group) => group.id === id)!.parts),
} as unknown as Known;
/** The grades of the 26 and of the 27, Breno and Camila Figueira, and a new activity. */
const GRADES: Waited = {
  many: 2,
  who: new Set(['{6A:26}', '{6A:27}']),
  labels: ['6A'],
  name: 'Prova',
};
const ACTIVITY: Waited = { labels: ['6A'], name: 'CAED' };
const saves = (text: string, what = GRADES) =>
  [true, false].map((isSpoken) => isToSave(text, isSpoken, known, what));
const YES = [true, true];
const NO = [false, false];

describe('a yes to what waits', () => {
  it.each([
    // As it was said on 01/01/2027, and answered with another question.
    'Pronto pode gravar?',
    'pode gravar eu disse?',
    'pode estar gravando atividade?',
    'grave para mim atividade',
    'pode gravar essa nota',
    'sim quando eu pedi para gravar Você pode gravar sem ficar perguntando duas vezes',
    'salva aí pra mim por favor',
    'já pode lançar, tá certinho',
    'eu confirmo',
    'grava do jeito que tá',
    'po pode pode gra grava isso aí',
    'grava as notas do 6A',
  ])('is in whatever words, for grades and for an activity: %s', (text) => {
    expect(saves(text)).toEqual(YES);
    expect(saves(text, ACTIVITY)).toEqual(YES);
  });
  it.each(['grava as duas notas', 'grava a nota do Breno Figueira', 'pode gravar as da prova'])(
    'is of what waits, as it is called: %s',
    (text) => {
      expect(saves(text)).toEqual(YES);
      expect(saves(text, ACTIVITY)).toEqual(NO);
    },
  );
  it.each([
    'não grava',
    'ainda não',
    'espera, grava',
    'grava depois',
    'só grava quando eu mandar',
    'para de gravar',
    'deixa sem gravar',
    // Something new.
    'grava 8 pro Davi',
    'grava 8',
    'grava as três notas',
    'grava a nota da Alana',
    'grava as notas do 8A',
    'lança a nota do simulado',
    'lançar mais uma nota',
    'grava com 5 pontos',
    'grava e abre o 9A',
    // And what is asked, or is of something else.
    'já gravou?',
    'tá gravando?',
    'quando grava?',
    'como é que faz pra salvar',
    'vou gravar um vídeo com a turma',
    'salva o arquivo na pasta',
    'sim',
  ])('is not one: %s', (text) => {
    expect(saves(text)).toEqual(NO);
    expect(saves(text, ACTIVITY)).toEqual(NO);
  });
  it('is only a "confirma" where nothing is to be saved', () => {
    const undoes: Waited = { labels: [], isOther: true };
    expect([saves('pode gravar', undoes), saves('confirma', undoes)]).toEqual([NO, YES]);
  });
  it('is held by a no or a wait', () => {
    expect(['espera, grava', 'não precisa perguntar', 'pode gravar'].map(isHeld)).toEqual([
      true,
      true,
      false,
    ]);
  });
});
