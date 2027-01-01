import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Meant } from '../../src/teachers/home/live/for-robot';
import { takenOf } from '../../src/teachers/home/live/take';

let meant: Meant;
vi.mock('../../src/teachers/home/live/for-robot', () => ({ meantBy: () => meant }));
/** What the page understands by itself. */
const CLEAR = [
  'quem está abaixo?',
  'quem está abaixo no 7B?',
  'abre o 7A',
  'na prova o 3 tirou 8',
  'grava',
];
const taken = (said: string, now: Partial<Parameters<typeof takenOf>[1]> = {}) =>
  takenOf(said, {
    isClear: (text) => CLEAR.includes(text),
    isAsked: false,
    isWaiting: false,
    sinceLast: Infinity,
    before: null,
    ...now,
  });
beforeEach(() => {
  meant = 'room';
});

describe('what is done with what is heard live', () => {
  it('obeys what the page understands, whoever it seems to be for', () => {
    expect(taken('abre o 7A')).toEqual({ do: 'ask', text: 'abre o 7A' });
    expect(taken('quem está abaixo')).toEqual({ do: 'ask', text: 'quem está abaixo?' });
  });
  it('joins what goes on from what was said a moment before', () => {
    expect(taken('no 7B', { before: 'quem está abaixo?' })).toEqual({
      do: 'ask',
      text: 'quem está abaixo no 7B?',
    });
    // Later it is another thing.
    expect(taken('no 7B')).toEqual({ do: 'show', text: 'no 7B' });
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
  it.each(['sim', 'ok', 'certo', 'pode'])('puts no grade in for a “%s” in the room', (said) => {
    expect(taken(said, { isWaiting: true })).toEqual({ do: 'confirm' });
    expect(taken(said)).toEqual({ do: 'nothing' });
  });
  it('takes the word for it, and a yes to what the robot has just asked', () => {
    expect(taken('grava', { isWaiting: true })).toEqual({ do: 'ask', text: 'grava' });
    expect(taken('sim', { isAsked: true, sinceLast: 4000 })).toEqual({ do: 'ask', text: 'sim' });
    expect(taken('sim', { isAsked: true, sinceLast: 60_000 })).toEqual({ do: 'nothing' });
  });
  it.each([
    ['noise', 'nothing'],
    ['hold', 'hold'],
    ['end', 'end'],
  ] as const)('%s is of the live voice itself', (kind, done) => {
    meant = kind;
    expect(taken('abre o 7A')).toEqual({ do: done });
  });
});
