import './invented-school';
import { describe, expect, it } from 'vitest';
import { inTurn, turnIn } from '../../src/teachers/home/in-turn';
import { rightIn } from '../../src/teachers/home/put-right';

describe('what puts right the answer before', () => {
  it.each([
    ['não eu pedi para ver todas as notas', 'ver todas as notas'],
    ['não era a tela do Davi', 'a tela do Davi'],
    ['Não, era pra abrir Arte.', 'abrir Arte'],
    ['não, eu quis dizer a Ana', 'a Ana'],
    ['não as notas dele', 'as notas dele'],
    ['não pera eu quero é o Caio', 'o Caio'],
    ['não espera é do nono', 'do nono'],
    ['não, mostra o Davi', 'mostra o Davi'],
    ['não é o 6A é o 6B', 'o 6B'],
    ['errado, não era isso era o 6B', 'o 6B'],
  ])('%s: %s', (text, right) => {
    expect(rightIn(text)).toBe(right);
  });
  it.each(['não é isso', 'não, não é isso que eu pedi', 'robô não é isso'])(
    'only says that it was not it: %s',
    (text) => {
      expect(rightIn(text)).toBe('');
    },
  );
  it.each(['não', 'não mostra o Davi', 'não faltou ninguém', 'não fez', 'quem não passou'])(
    'puts nothing right: %s',
    (text) => {
      expect(rightIn(text)).toBeNull();
    },
  );
});

describe('whose turn it is', () => {
  const LIST = ['6A:3', '6A:9', '6A:1'];
  const who = (text: string, now?: string) => {
    const turn = turnIn(text);
    return turn && inTurn(turn, LIST, now);
  };
  it.each([
    ['a primeira da lista', undefined, '6A:3'],
    ['a primeira aí abre ela', undefined, '6A:3'],
    ['o segundo que mais faltou', undefined, '6A:9'],
    ['o último', undefined, '6A:1'],
    ['o próximo', '6A:3', '6A:9'],
    ['mais um', '6A:9', '6A:1'],
    ['o anterior', '6A:9', '6A:3'],
    ['o próximo', undefined, '6A:3'],
    ['o próximo', '6A:1', undefined],
  ])('%s, after %s: %s', (text, now, found) => {
    expect(who(text, now)).toBe(found);
  });
  it.each(['no segundo', 'e no segundo trimestre', 'quem faltou', 'a primeira e a segunda'])(
    'is none of it: %s',
    (text) => {
      expect(turnIn(text)).toBeNull();
    },
  );
  it.each([
    ['passa', '6A:1'],
    ['pula esse', '6A:1'],
    ['vai pro próximo', '6A:1'],
    ['volta um', '6A:3'],
    ['volta pro anterior', '6A:3'],
  ])('passes the card that is open: %s', (text, found) => {
    const turn = turnIn(text, true);
    expect(turn && inTurn(turn, LIST, '6A:9')).toBe(found);
  });
  it('takes them for nothing else with no card open, nor the trimester for a student', () => {
    expect(['passa', 'volta um'].map((text) => turnIn(text))).toEqual([null, null]);
    expect(turnIn('vai pro terceiro', true)).toBeNull();
  });
});
