import { describe, expect, it } from 'vitest';
import { takenOf } from '../../src/teachers/home/live/take';

const taken = (said: string, now: Partial<Parameters<typeof takenOf>[1]> = {}) =>
  takenOf(said, { isAsked: false, isWaiting: false, sinceLast: Infinity, before: null, ...now });
const ask = (text: string) => ({ do: 'ask', text });

describe('what is done with what is heard live', () => {
  it('asks Claude for all of it', () => {
    expect(taken('abre o 7A')).toEqual(ask('abre o 7A'));
    expect(taken('quem está abaixo')).toEqual(ask('quem está abaixo?'));
    for (const text of ['me dá uma ideia de aula', 'não era a tela do Davi', 'gente, senta aí'])
      expect(taken(text)).toEqual(ask(text));
  });
  it('joins what goes on from what was said a moment before', () => {
    expect(taken('no 7B', { before: 'quem está abaixo?' })).toEqual(ask('quem está abaixo no 7B?'));
    // Later it is another thing.
    expect(taken('no 7B')).toEqual(ask('no 7B'));
    // And so is what is a request of its own.
    expect(taken('abre o 7A', { before: 'quem está abaixo?' })).toEqual(ask('abre o 7A'));
  });
  it.each(['não', 'Não!', 'deixa pra lá', 'apaga', 'cancela'])(
    'throws no grade away for a “%s” alone, and takes it as the answer to a question',
    (no) => {
      expect(taken(no, { isWaiting: true })).toEqual({ do: 'keep' });
      expect(taken(no)).toEqual({ do: 'nothing' });
      expect(taken(no, { isWaiting: true, isAsked: true })).toEqual(ask(no));
    },
  );
  it.each(['sim', 'tá', 'tá bom', 'ok', 'certo', 'pode', 'quero', 'Sim, pode.', 'aham'])(
    'takes “%s” for what is asked on the page, for as long as it is there, and for nothing else',
    (said) => {
      expect(taken(said, { isWaiting: true })).toEqual(ask(said));
      expect(taken(said, { isAsked: true, sinceLast: 300_000 })).toEqual(ask(said));
      expect(taken(said)).toEqual({ do: 'nothing' });
    },
  );
  it('thanks back only whoever was just answered: over a noise it is written too', () => {
    expect(taken('Obrigado.', { sinceLast: 40_000 })).toEqual({ do: 'nothing' });
    expect(taken('obrigado', { sinceLast: 3000 })).toEqual(ask('obrigado'));
  });
  it.each([
    ['hum', 'nothing'],
    ['espera aí', 'hold'],
    ['desligar', 'end'],
    ['pode parar', 'stop'],
  ])('%s is of the live voice itself: %s', (said, done) => {
    expect(taken(said, { isAsked: true })).toEqual({ do: done });
  });
});
