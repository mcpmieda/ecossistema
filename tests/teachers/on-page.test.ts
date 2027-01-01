import { invented } from './invented-school';
import { beforeAll, describe, expect, it } from 'vitest';
import type { AssistantActionV1 } from '../../shared/teachers/assistant-v1';
import type { Known } from '../../src/teachers/home/answers';
import { toldOfPage, type OnPage } from '../../src/teachers/home/on-page';
import { thingIn } from '../../src/teachers/home/page-things';
import { pressIn } from '../../src/teachers/home/press';
import { classTerm, openSchool, SCHOOL } from '../../src/teachers/school';

beforeAll(() => openSchool(invented()));
/** Who looks at a page of the 6A, in the first trimester. */
const at = (page: string, request: string, more: Partial<OnPage> = {}): OnPage => {
  const termOf = (id: string) =>
    classTerm(SCHOOL.terms[0]!, SCHOOL.classes.find((group) => group.id === id)!.parts);
  const known: Known = {
    grades: Object.fromEntries(SCHOOL.classes.map((group) => [group.id, [...group.students]])),
    termOf,
    group: SCHOOL.classes[0]!,
    inSight: ['sala', 'mapa', 'notas'].includes(page),
    now: 500,
    booked: [],
    partOf: ({ id }) => termOf(id).parts[1],
  };
  return { known, page, named: [], request, last: null, ...more };
};

describe('what is asked of the page', () => {
  it.each([
    ['sala', 'que turma é essa', /^É o 6A, de Português, sala 6\.$/u],
    ['hoje', 'que turma é essa', /^Nenhuma turma está aberta/u],
    ['notas', 'que trimestre é esse?', /^É do 1º trimestre\.$/u],
    ['sala', 'isso é do 2º trimestre?', /^Não: é do 1º trimestre\.$/u],
    ['notas', 'isso é do ano ou do trimestre?', /^É do 1º trimestre\.$/u],
    ['sala', 'de onde saiu esse 28', /^É quantos alunos a turma tem, no 6A\.$/u],
    ['sala', 'que turma é essa que eu tô vendo', /^É o 6A/u],
    ['sala', 'que tela', /^Esta é a Sala/u],
    ['notas', 'esse 3 é do terceiro trimestre mesmo', /^Não: é do 1º trimestre/u],
    ['notas', 'quanto vale essa prova', /^É Prova, que vale 8,5, no 1º trimestre\.$/u],
    ['mapa', 'pra que serve essa tela', /^Este é o Mapa de Sala/u],
    ['folha', 'que tela é essa', /^Esta é a folha do que eu escrevo/u],
  ])('%s: %s', (page, request, line) => {
    expect(toldOfPage(at(page, request))).toMatch(line);
  });
  it('tells which of the classes that are named it is, and what an answer was counted in', () => {
    expect(toldOfPage(at('sala', 'isso aqui é do     ', { named: ['8A'] }))).toMatch(
      /^Não: é o 6A/u,
    );
    expect(toldOfPage(at('notas', 'essa nota é do 8A ou do 9A', { named: ['8A', '9A'] }))).toMatch(
      /^É o 6A/u,
    );
    const last = { do: 'students', when: 'year' } as AssistantActionV1;
    expect(toldOfPage(at('sala', 'isso é do ano?', { last }))).toBe('É, sim: do ano inteiro.');
  });
  it.each([
    'e esse ano?',
    'como foi esse ano',
    'bota 8 nessa prova',
    'o que falta nessa turma?',
    'qual a sala dessa turma',
    'que dia eu tenho aula com essa turma',
    'o que você acha de 5 pontos pra isso',
  ])('leaves the rest for whoever reads it: %s', (request) => {
    expect(toldOfPage(at('sala', request))).toBeNull();
  });
});

describe('a button that is said', () => {
  it.each([
    ['abre o historico para mim dessa turma', 'historico'],
    ['mostra o historico das notas', 'historico'],
    ['sorteia um aluno ai', 'sorteio'],
    ['vamos lancar um por um', 'umporum'],
    ['abre os avisos', 'avisos'],
    ['abre o historico do davi', null],
    ['quem mudou a nota', null],
    ['tira uma nota do davi', null],
  ])('%s', (said, button) => {
    expect(pressIn(said)).toBe(button);
  });
});

describe('what a thing of the page is', () => {
  it.each([
    ['sala', 'essa bolinha amarela em cima do 8B quer dizer o que', /^O ponto amarelo na turma/u],
    ['calendario', 'essa bolinha verde é o que', /atividade sua/u],
    ['hoje', 'esse negócio vermelho no sininho é o que', /^O sino são os avisos/u],
    ['sala', 'o botãozinho com um predinho do lado do 9B é o que', /escola em 3D/u],
    ['sala', 'o que é esse menos 12 do lado do nome dele', /mínimo do 1º trimestre, que é 18,0/u],
    ['notas', 'o que danado é prl', /^PRL é a prova paralela/u],
    ['notas', 'esse traço aí no simulado é zero é', /ainda não há nota/u],
    ['notas', 'o total é de quanto esse total aí', /vale 30,0/u],
    ['sala', 'esse 58 por cento é do ano todo ou só do trimestre', /^É do 1º trimestre/u],
    [
      'semana',
      'esse projetor aí de outra cor é meu ou é de outra pessoa',
      /^Na reserva, azul é sua/u,
    ],
    ['notas', 'por que que tem nota azul e nota vermelha', /^Na nota, azul/u],
    ['hoje', 'e essa nuvem lá embaixo é pra guardar o que', /OneDrive/u],
    ['sala', 'de quem é essa cor', /^Verde é quem/u],
    ['notas', 'o verde é quem', /^Na nota, azul/u],
    ['notas', 'pra que esse mais', /^O \+ cria/u],
    ['mapa', 'que quadrado é esse vazio', /^São carteiras sem aluno/u],
    ['folha', 'o que é esses três pontinhos', /^São as opções da questão/u],
  ])('%s: %s', (page, request, line) => {
    expect(thingIn(at(page, request))).toMatch(line);
  });
  it.each([
    ['hoje', 'em que sala é minha segunda aula'],
    ['notas', 'qual a média do 7A e do 7B'],
    ['sala', 'preciso dos nomes de quem tá no vermelho'],
    ['notas', 'muda essa nota vermelha pra 7'],
    // "Arte" is no piece of "parte".
    ['sala', 'eu queria ver aquela parte aí, qual era'],
    // Who compares or misses something wants more than what a thing is.
    ['sala', 'qual a diferença de precisam de ajuda pra falta nota'],
    ['notas', 'a coluna da paralela tá toda vazia é porque sumiu as nota'],
  ])('leaves for whoever reads it: %s: %s', (page, request) => {
    expect(thingIn(at(page, request))).toBeNull();
  });
});
