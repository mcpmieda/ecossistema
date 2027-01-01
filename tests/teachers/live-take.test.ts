import './invented-school';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Hearing } from '../../src/teachers/home/hearing';
import type { Meant } from '../../src/teachers/home/live/for-robot';
import { takenOf } from '../../src/teachers/home/live/take';

let meant: Meant;
/** What it is for, whatever is said. */
vi.mock('../../src/teachers/home/live/for-robot', async (load) => ({
  ...(await load<object>()),
  orderIn: () => (['noise', 'hold', 'end', 'stop'].includes(meant) ? meant : null),
  isOfRoom: (text: string) => text.startsWith('gente'),
  meantBy: () => meant,
}));
/** What the page understands by itself. */
const CLEAR = [
  'quem está abaixo?',
  'quem está abaixo no 7B?',
  'abre o 7A',
  'abre o 7A pra mim',
  'abre o 7A de Arte',
  'na prova o 3 tirou 8',
  'grava',
  'gente, abre o 7A',
  'obrigado',
];
const taken = (said: string, now: Partial<Parameters<typeof takenOf>[1]> = {}) =>
  takenOf(said, {
    read: (text) => ({
      hearing: {} as Hearing,
      isClear: CLEAR.includes(text),
      isFree: false,
      what: text.replace(' pra mim', ''),
    }),
    isAsked: false,
    isWaiting: false,
    sinceLast: Infinity,
    before: null,
    instead: null,
    ...now,
  });
beforeEach(() => {
  meant = 'room';
});

describe('what is done with what is heard live', () => {
  it('obeys what the page understands, unless it is said to the class', () => {
    expect(taken('abre o 7A')).toEqual({ do: 'ask', text: 'abre o 7A' });
    expect(taken('quem está abaixo')).toEqual({ do: 'ask', text: 'quem está abaixo?' });
    expect(taken('gente, abre o 7A')).toEqual({ do: 'show', text: 'gente, abre o 7A' });
  });
  it('joins what goes on from what was said a moment before', () => {
    expect(taken('no 7B', { before: 'quem está abaixo?' })).toEqual({
      do: 'ask',
      text: 'quem está abaixo no 7B?',
    });
    // Later it is another thing.
    expect(taken('no 7B')).toEqual({ do: 'show', text: 'no 7B' });
  });
  it('throws no grade away for a "não" said to a student, and takes it as the answer to a question', () => {
    for (const no of ['não', 'Não!', 'deixa pra lá', 'apaga', 'cancela']) {
      expect(taken(no, { isWaiting: true })).toEqual({ do: 'keep' });
      expect(taken(no)).toEqual({ do: 'nothing' });
      expect(taken(no, { isWaiting: true, isAsked: true, sinceLast: 3000 })).toEqual({
        do: 'ask',
        text: no,
      });
      expect(taken(no, { isWaiting: true, isAsked: true, sinceLast: 60_000 })).toEqual({
        do: 'keep',
      });
    }
  });
  it('does again, in its place, what went on after it was done', () => {
    const instead = 'abre o 7A';
    expect(taken('abre o 7A de Arte', { instead })).toEqual({
      do: 'ask',
      text: 'abre o 7A de Arte',
      isInstead: true,
    });
    // Nothing else was asked for.
    expect(taken('abre o 7A pra mim', { instead })).toEqual({ do: 'nothing' });
    // It was over, and this is the next one.
    expect(taken('abre o 7A quem está abaixo', { instead })).toEqual({
      do: 'ask',
      text: 'quem está abaixo?',
    });
    expect(taken('abre o 7A gente, senta aí', { instead })).toEqual({
      do: 'show',
      text: 'gente, senta aí',
    });
  });
  it('shows what was said to the room, and asks Claude only what was for the robot', () => {
    expect(taken('gente, senta aí')).toEqual({ do: 'show', text: 'gente, senta aí' });
    meant = 'ask';
    expect(taken('me dá uma ideia de aula')).toEqual({
      do: 'ask',
      text: 'me dá uma ideia de aula',
    });
    meant = 'murmur';
    expect(taken('aham')).toEqual({ do: 'nothing' });
  });
  it.each(['sim', 'tá', 'tá bom', 'ok', 'certo', 'pode', 'quero', 'Sim, pode.'])(
    'takes “%s” for the grades that wait, and for nothing else',
    (said) => {
      expect(taken(said, { isWaiting: true })).toEqual({ do: 'ask', text: said });
      expect(taken(said)).toEqual({ do: 'nothing' });
    },
  );
  it('takes the word for it, and a yes to what the robot has just asked', () => {
    expect(taken('grava', { isWaiting: true })).toEqual({ do: 'ask', text: 'grava' });
    expect(taken('sim', { isAsked: true, sinceLast: 4000 })).toEqual({ do: 'ask', text: 'sim' });
    expect(taken('sim', { isAsked: true, sinceLast: 60_000 })).toEqual({ do: 'nothing' });
  });
  it('thanks back only whoever was just answered: over a noise it is written too', () => {
    expect(taken('Obrigado.', { sinceLast: 40_000 })).toEqual({ do: 'nothing' });
    expect(taken('obrigado', { sinceLast: 3000 })).toEqual({ do: 'ask', text: 'obrigado' });
  });
  it.each([
    ['noise', 'nothing'],
    ['hold', 'hold'],
    ['end', 'end'],
    ['stop', 'stop'],
  ] as const)('%s is of the live voice itself', (kind, done) => {
    meant = kind;
    expect(taken('abre o 7A')).toEqual({ do: done });
  });
});
