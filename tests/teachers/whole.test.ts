// @vitest-environment jsdom
import './invented-school';
import { expect, it } from 'vitest';
import { NOTHING, type Reading } from '../../src/teachers/home/understand';
import { asksByItself, isWhole, pointsAway } from '../../src/teachers/home/whole';

const read = (text: string, reading: Partial<Reading>) =>
  isWhole(text, { did: null, reading: { ...NOTHING, ...reading } });

it('is not all of a request to open one page and then do another thing', () => {
  const calendar = { page: 'calendario' } as const;
  expect(read('abre o calendário e vai pra março', calendar)).toBe(false);
  expect(read('abre as notas e depois me mostra o histórico', { page: 'notas' })).toBe(false);
  expect(read('abre o calendário', calendar)).toBe(true);
  // What it did is all of it.
  expect(read('abre o mapa da sala e do corredor', { page: 'mapa' })).toBe(true);
  expect(read('o Davi tirou 8 e lança 7 pra Ana', { marks: [{ number: 1, value: 8 }] })).toBe(true);
});
it('is not the answer to what was asked of a day, when it only opens the page where that is', () => {
  expect(read('tem a sala de vídeo livre quinta feira?', { page: 'semana' })).toBe(false);
  expect(read('abre a agenda de quinta', { page: 'semana' })).toBe(true);
  expect(read('quem reservou o projetor?', { page: 'semana' })).toBe(true);
});
it('is not known by its words alone when one of them is of what is there, or was said', () => {
  const points = [
    'abre o terceiro',
    'a segunda',
    'era a de baixo',
    'e ela, passa?',
    'faz também no 8A',
    'volta como estava antes',
    'mostra aquela lista',
    'os outros dois',
  ];
  expect(points.filter((one) => !pointsAway(one))).toEqual([]);
  const plain = [
    'abre o 8A',
    'quem está abaixo no segundo trimestre?',
    'tenho aula na segunda?',
    'agenda de quinta',
    'quem não fez a prova',
    'quem está com mais faltas neste trimestre?',
    'abre o sexto ano A',
  ];
  expect(plain.filter((one) => pointsAway(one))).toEqual([]);
});
it('asks nothing by itself, but whose a grade is', () => {
  const asked = { ...NOTHING, line: 'De qual trimestre?', cards: [{ label: '1º', action: null }] };
  expect(asksByItself({ did: null, reading: asked })).toBe(true);
  expect(asksByItself({ did: null, reading: { ...asked, isOfOne: true } })).toBe(false);
  expect(asksByItself({ did: null, reading: { ...asked, line: 'São 3.' } })).toBe(false);
});
