// @vitest-environment jsdom
import './invented-school';
import { expect, it } from 'vitest';
import type { Hearing } from '../../src/teachers/home/hearing';
import { NOTHING, type Reading } from '../../src/teachers/home/understand';
import { isWhole } from '../../src/teachers/home/whole';

const read = (text: string, reading: Partial<Reading> | null, is: Hearing['is'] = 'sure') =>
  isWhole(text, {
    is,
    alone: { isRead: true, did: null, reading: reading && { ...NOTHING, ...reading } },
  } as unknown as Hearing);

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
it('is not a class that was only guessed in a long request', () => {
  const text = 'aquela reserva que eu fiz do projetor desmarque que a aula mudou';
  expect(read(text, null, 'guess')).toBe(false);
  expect(read('abre a turma tapioca', null, 'guess')).toBe(true);
});
