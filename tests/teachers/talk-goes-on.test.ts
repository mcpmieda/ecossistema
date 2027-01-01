import './invented-school';
import { describe, expect, it } from 'vitest';
import type { ActionV1, AssistantActionV1 } from '../../shared/teachers/assistant-v1';
import { seenIn } from '../../src/teachers/home/in-sight';
import { inTurn, turnIn } from '../../src/teachers/home/in-turn';
import { rightIn } from '../../src/teachers/home/put-right';
import { lastSaid, withName } from '../../src/teachers/home/read-again';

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

describe('what is not understood as it was said', () => {
  it.each([
    ['as faltas dele', 'as faltas do Davi Reis'],
    ['abre ele aí', 'abre o Davi Reis aí'],
    ['Ela foi bem nela?', 'a Davi Reis foi bem na Davi Reis?'],
    ['quem senta atrás daquele', 'quem senta atrás daquele'],
  ])('has the name of whoever is spoken of: %s', (text, named) => {
    expect(withName(text, 'Davi Reis')).toBe(named);
  });
  it.each([
    ['abre o sexto a não o sexto b', 'o sexto b'],
    ['abre o sexto a não o sexto b não abre o sexto a mesmo', 'abre o sexto a mesmo'],
    ['quero arte não espera é o 7A', 'o 7A'],
    // What was not done is no correction.
    ['mostra os que não estão abaixo da média', 'mostra os que não estão abaixo da média'],
    ['quem não fez a prova', 'quem não fez a prova'],
  ])('is what was said last: %s', (text, last) => {
    expect(lastSaid(text)).toBe(last);
  });
});

const DAVI: ActionV1<'student'> = {
  ...{ do: 'student', who: ['6A:5'], when: '', part: '', of: '', open: false },
};
const PAGE: ActionV1<'student'> = { ...DAVI, when: '1', open: true };
const seen = (
  text: string,
  there: ActionV1<'student'> | null,
  talk: (AssistantActionV1 | null)[] = [DAVI],
) => seenIn(text, there, talk);

describe('a student, or a piece of their page, that is to be seen', () => {
  it('is of who was spoken of, and opens whole', () => {
    const opened = { action: { ...DAVI, open: true }, piece: 'marks' };
    expect(seen('ver as notas dele', null)).toEqual(opened);
    expect(seen('todas as notas na tela', null)).toEqual(opened);
    expect(seen('ver na tela', null)?.piece).toBeNull();
    // Two requests later he is still who was spoken of.
    expect(seen('mostra as faltas dele', null, [null, DAVI])?.piece).toBe('absences');
  });
  it('stays in the page that is there', () => {
    const long = 'ver todas as notas na tela toda aqui para você descer a página e colocar isso';
    for (const text of ['ver na tela', 'desce até as notas', long])
      expect(seen(text, PAGE)).toEqual({ action: PAGE, piece: 'marks' });
  });
  it('is of whoever is named', () => {
    expect(seen('a tela da {6A:7}', PAGE)?.action.who).toEqual(['6A:7']);
  });
  it('is the same in another subject', () => {
    expect(seenIn('e em', null, [DAVI], true)).toEqual({ action: DAVI, piece: null });
  });
  it.each([
    ['mostra as notas', null],
    ['abre as notas', PAGE],
    ['as notas dele na prova', null],
    ['todas as notas da turma', PAGE],
    ['mostra tudo', PAGE],
    ['ver a {6A:1} e o {6A:2} na tela', null],
  ])('is none of it: %s', (text, there) => {
    expect(seen(text, there)).toBeNull();
  });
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
