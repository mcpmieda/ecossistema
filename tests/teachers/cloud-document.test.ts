import { describe, expect, it } from 'vitest';
import type { CloudOrderV1 } from '../../shared/teachers/cloud-v1';
import { linesNow, withEdits, type Written } from '../../src/teachers/cloud/editor/paper';
import { isNamedV1 } from '../../shared/teachers/file-names-v1';
import { isOfFilesFromAfar } from '../../src/teachers/cloud/robot/hand';
import { mistakesIn, sumOf } from '../../src/teachers/cloud/robot/mistakes';
import { choiceIn } from '../../src/teachers/cloud/robot/names';
import { inDocument, partOf, questionsOf } from '../../src/teachers/cloud/robot/in-document';
import { runSteps, type Step, type Tools, type Undone } from '../../src/teachers/cloud/robot/steps';
import type { Line } from '../../src/teachers/cloud/robot/pages';
import { plainTextOf } from '../../src/teachers/cloud/robot/plain-text';

const EXAM: Line[] = [
  ['1', 'AVALIAÇÃO DE LÍNGUA PORTUGUESA'],
  ['2', 'Aluno:                      Turma: 7º A'],
  ['3', 'Data: 12/03/2027'],
  ['5', '1. Leia o texto e responda: o que o autor quis dizer?'],
  ['6', '__________________________'],
  ['7', '2. Dê um exemplo.'],
  ['8', '3) Marque a questão dissertativa:'],
  ['9', 'a) O cordel nasceu no Nordeste.'],
  ['10', 'b) O cordel não tem rima.'],
  ['12', 'Boa prova!'],
];
/** Two of them have the text of the next ones after them, one number is not there and another is there twice. */
const WITH_TEXTS: Line[] = [
  ['1', '1. Leia o poema e diga quem fala nele.'],
  ['2', '____________________'],
  ['3', '2. Marque a frase certa:'],
  ['4', 'A) O gato dorme.'],
  ['5', 'B    O gato dormem.'],
  ['6', 'A raposa e as uvas'],
  ['7', 'Uma raposa viu um cacho de uvas muito alto, e foi embora.'],
  ['8', '3. O que a raposa queria?'],
  ['9', '____________________'],
  ['10', '04 _ Qual é a função do lead na notícia?'],
  ['11', '____________________'],
  ['12', '6. Que perguntas o lead responde?'],
  ['13', '____________________'],
  ['14', '6. Explique o provérbio do macaco.'],
  ['15', '____________________'],
  ['16', '7. Escreva um final novo.'],
];
const ask = (text: string, lines = EXAM, isPending = false) =>
  inDocument(text, lines, { isPending, thisYear: 2027 });
const edits = (text: string, lines = EXAM) => {
  const order = ask(text, lines);
  return order?.do === 'edit' ? order.edits.map(({ at, text: to }) => [at, to]) : order;
};

describe('what the page understands of the document that is open', () => {
  it('reads and takes out a question, and puts right the number of the next ones', () => {
    expect(questionsOf(EXAM).map(({ number, lines }) => [number, lines.length])).toEqual([
      [1, 2],
      [2, 1],
      [3, 3],
    ]);
    expect(ask('lê a questão 1 pra mim')).toEqual({
      do: 'tell',
      line: '1. Leia o texto e responda: o que o autor quis dizer?',
    });
    expect(ask('robô, lê a questão três')).toMatchObject({
      line: expect.stringContaining('nasceu no Nordeste') as string,
    });
    expect(edits('tira a questão dois')).toEqual([
      ['7', null],
      ['8', '2) Marque a questão dissertativa:'],
    ]);
    expect(edits('apaga a última questão')).toEqual([
      ['8', null],
      ['9', null],
      ['10', null],
    ]);
  });
  it('leaves the text of the next questions when it takes one out', () => {
    expect(edits('tira a 2', WITH_TEXTS)).toEqual([
      ['3', null],
      ['4', null],
      ['5', null],
    ]);
    expect(ask('lê a questão 2', WITH_TEXTS)).toMatchObject({
      line: expect.not.stringContaining('raposa') as string,
    });
    // With nowhere to answer, where it ends nobody here knows.
    const open: Line[] = [
      ['1', '1. Leia o texto.'],
      ['2', 'Um dia de chuva'],
      ['3', 'Choveu a tarde inteira.'],
      ['4', '2. Quem chegou molhado?'],
    ];
    expect(ask('tira a 1', open)).toBeNull();
    expect(edits('tira a 2', open)).toEqual([['4', null]]);
  });
  it('asks which one it is, when it is not there or is there twice', () => {
    expect(ask('tira a questão 9')).toEqual({
      do: 'ask',
      line: 'Não há questão 9: a última é a 3. Qual eu tiro?',
      begins: 'tira a questão ',
    });
    expect(ask('tira a 5', WITH_TEXTS)).toMatchObject({
      line: 'Não há questão 5: da 4 passa para a 6. Qual delas eu tiro?',
    });
    const twice = ask('tira a questão 6, a prova tá longa', WITH_TEXTS);
    expect(twice).toMatchObject({
      do: 'ask',
      line: 'Há 2 questões 6: a primeira começa com “Que perguntas o lead responde?” e a segunda começa com “Explique o provérbio do macaco.”. Qual delas?',
    });
    const begins = twice?.do === 'ask' ? twice.begins : '';
    expect(edits(`${begins}a segunda`, WITH_TEXTS)).toEqual([
      ['14', null],
      ['15', null],
      ['16', '6. Escreva um final novo.'],
    ]);
  });
  it('takes out the only question that has a word in it, and asks when there are two', () => {
    expect(edits('tira a questão do provérbio', WITH_TEXTS)).toEqual([
      ['14', null],
      ['15', null],
      ['16', '6. Escreva um final novo.'],
    ]);
    expect(ask('tira a do lead', WITH_TEXTS)).toMatchObject({
      do: 'ask',
      line: expect.stringMatching(/^Há 2 com “lead”: a 4, .* e a 6, /u) as string,
    });
    for (const said of ['tira a do Mandela', 'tira a do fim', 'tira a da figura', 'tira a data'])
      expect([said, ask(said, WITH_TEXTS)?.do]).not.toEqual([said, 'edit']);
  });
  it('is not changed by why it is asked, and is not for the page with more in it', () => {
    for (const said of [
      'tira a 4, a prova tá longa',
      'tira a questão quatro que tá muito difícil pra eles',
      'tira a 4 porque ficou repetida',
    ])
      expect([said, edits(said, WITH_TEXTS)]).toEqual([
        said,
        [
          ['10', null],
          ['11', null],
        ],
      ]);
    for (const said of [
      'tira a 4 que não tá boa e põe outra',
      'tira a 4, mas deixa a 1',
      'tira a 4 que é igual à 6',
      'tira a 4 se a soma ficou errada',
    ])
      expect([said, ask(said, WITH_TEXTS)]).toEqual([said, null]);
  });
  it('counts the questions, and puts their numbers one after the other', () => {
    expect(ask('quantas questões tem essa prova?')).toEqual({ do: 'tell', line: '3 questões.' });
    expect(ask('quantas perguntas tem aqui', WITH_TEXTS)).toEqual({
      do: 'tell',
      line: '7 questões, mas há mais de uma com o número 6 e falta a 5.',
    });
    expect(edits('arruma a numeração', WITH_TEXTS)).toEqual([
      ['12', '5. Que perguntas o lead responde?'],
    ]);
    expect(ask('numera certo de 1 a 3')).toEqual({
      do: 'tell',
      line: 'A numeração já está certa: de 1 a 3.',
    });
    expect(ask('numera de 1 a 9', WITH_TEXTS)).toBeNull();
    // What is told of by its number, and what Word numbers by itself, are not only to be written over.
    const told: Line[] = [...WITH_TEXTS, ['20', 'Responda às questões 3 e 4.']];
    expect(ask('arruma a numeração', told)).toBeNull();
    const byWord = WITH_TEXTS.map((line): Line =>
      line[0] === '12' ? ([...line, '6.'] as never) : line,
    );
    expect(ask('arruma a numeração', byWord)).toBeNull();
  });
  it('changes the only date as it was written', () => {
    expect(edits('muda a data pra 15 de março')).toEqual([['3', 'Data: 15/03/2027']]);
    expect(edits('troca a data da prova para quinze de abril')).toEqual([
      ['3', 'Data: 15/04/2027'],
    ]);
    expect(edits('muda a data pra 5/4', [['1', 'Dia 12 de março de 2027']])).toEqual([
      ['1', 'Dia 5 de abril de 2027'],
    ]);
    expect(edits('coloca a data 15/03', [['1', 'Data: ____/____/______']])).toEqual([
      ['1', 'Data: 15/03/2027'],
    ]);
    // With two of them, which one is not for the page to guess.
    expect(
      ask('muda a data pra 15 de março', [
        ['1', '12/03/2027'],
        ['2', '20/03/2027'],
      ]),
    ).toBeNull();
    expect(ask('muda a data pra amanhã')).toBeNull();
  });
  it('puts a word in the place of another, with its capital', () => {
    expect(edits("troca 'dissertativa' por 'múltipla escolha'")).toEqual([
      ['8', '3) Marque a questão múltipla escolha:'],
    ]);
    expect(edits('troca avaliação por prova')).toEqual([['1', 'Prova DE LÍNGUA PORTUGUESA']]);
    // "Cordel" is in two lines.
    expect(edits('substitui cordel por repente')).toHaveLength(2);
    // A piece of a word is not the word.
    expect(ask('troca test por prova')).toBeNull();
  });
  it('puts a line at the end as it was dictated, and leaves to Claude what is to be written', () => {
    expect(ask('põe no fim: entregar até sexta')).toEqual({
      do: 'edit',
      edits: [{ at: '12', text: 'Entregar até sexta', after: true }],
      line: 'Pus no fim: “Entregar até sexta”.',
    });
    expect(ask('no final escreve Vale 10 pontos')).toMatchObject({
      edits: [{ text: 'Vale 10 pontos' }],
    });
    expect(ask('põe no fim mais duas questões')).toBeNull();
    expect(ask('coloca o gabarito no final')).toBeNull();
  });
  it('saves, lets go or keeps with another name', () => {
    expect(ask('pode salvar', EXAM, true)).toEqual({ do: 'save' });
    expect(ask('salva isso aí', EXAM, true)).toEqual({ do: 'save' });
    expect(ask('não salva não', EXAM, true)).toEqual({ do: 'forget' });
    // With nothing changed, "salva" is of something else.
    expect(ask('salva')).toBeNull();
    expect(ask('salva com outro nome')).toEqual({ do: 'save-as', name: '' });
    expect(ask('salva como Prova do 7B')).toEqual({ do: 'save-as', name: 'Prova do 7B' });
  });
  it('takes out several questions, by their numbers alone too, and not when one is not there', () => {
    const all = [
      ['5', null],
      ['6', null],
      ['8', null],
      ['9', null],
      ['10', null],
      ['7', '1. Dê um exemplo.'],
    ];
    for (const text of ['tira as questões 1 e 3', 'tira a 1 e a 3', 'apaga a um e a três'])
      expect(edits(text), text).toEqual(all);
    expect(edits('tira a 2')).toEqual([
      ['7', null],
      ['8', '2) Marque a questão dissertativa:'],
    ]);
    expect(ask('tira a 1 e a 9')).toBeNull();
    expect(ask('tira a data')).toBeNull();
  });
  it('changes how much a question is worth, as it was written', () => {
    const worth = (text: string) =>
      edits(text, [
        ['1', 'Valor: 10,0'],
        ['2', '01. (1,0) Explique.'],
        ['3', '02. Cite dois exemplos. Vale 2 pontos.'],
        ['4', '03. Ligue as colunas.'],
      ]);
    for (const text of [
      'aumenta o valor da 1 para 1,5',
      'aumenta o valor da questão 1 pra um e meio',
      'a questão um agora vale 1,5 ponto',
      'muda a primeira para valer 1,5',
    ])
      expect(worth(text), text).toEqual([['2', '01. (1,5) Explique.']]);
    expect(worth('a 2 vale meio ponto')).toEqual([
      ['3', '02. Cite dois exemplos. Vale 0,5 pontos.'],
    ]);
    expect(worth('a 2 vale três pontos')).toEqual([
      ['3', '02. Cite dois exemplos. Vale 3 pontos.'],
    ]);
    expect(worth('o valor da 1 para 1,0')).toEqual({
      do: 'tell',
      line: 'A questão 1 já vale 1,0.',
    });
    // It says nothing of it, or may be of its number.
    expect(worth('aumenta o valor da 3 para 2')).toBeNull();
    expect(worth('muda a 1 para 3')).toBeNull();
  });
  it('asks what was not said, and is opened with nothing else', () => {
    const then = (text: string, answer: string) => {
      const order = ask(text);
      return order?.do === 'ask' ? edits(order.begins + answer) : order;
    };
    expect(then('muda a data', 'quinze de março')).toEqual([['3', 'Data: 15/03/2027']]);
    expect(then('troca a palavra rima', 'métrica')).toEqual([
      ['10', 'b) O cordel não tem métrica.'],
    ]);
    expect(ask('aumenta o valor da 2')).toMatchObject({ do: 'ask', line: 'Para quanto?' });
    for (const text of [
      'edita a atividade',
      'quero editar essa prova',
      'deixa eu mudar',
      'editar aqui',
    ])
      expect(ask(text), text).toEqual({ do: 'open' });
  });
  it('changes a word only in the question that was said, and in no other place that it does not know', () => {
    expect(edits('troca cordel por repente na questão 3')).toEqual([
      ['9', 'a) O repente nasceu no Nordeste.'],
      ['10', 'b) O repente não tem rima.'],
    ]);
    expect(ask('troca cordel por repente na questão 1')).toBeNull();
    expect(ask('troca prova por avaliação no título')).toBeNull();
  });
  it('sends Claude only the questions that are spoken of', () => {
    const of = (text: string) => partOf(text, EXAM)?.map(([at]) => at);
    expect(of('põe mais uma alternativa na 3')).toEqual(['8', '9', '10', '12']);
    expect(of('deixa a questão 2 mais fácil')).toEqual(['7', '8']);
    for (const text of ['corrige o português', 'cria mais uma questão depois da 2', 'tira a 9'])
      expect(of(text), text).toBeUndefined();
  });
  it('knows from another page what is of the files', () => {
    for (const text of [
      'abre a minha prova do 7º B',
      'abre a minha planilha de entregas',
      'cadê meu plano de aula',
      'abre a pasta de provas',
      'manda o arquivo pra Marta',
      'mostra os meus slides do cordel',
    ])
      expect(isOfFilesFromAfar(text), text).toBe(true);
    for (const text of [
      'quanto a Camila tirou na prova',
      'abre a prova do 7B',
      'mostra as notas',
      'qual a minha próxima aula',
      'lança 7 na prova',
      'mostra a pasta do aluno',
    ])
      expect(isOfFilesFromAfar(text), text).toBe(false);
  });
});

describe('what the page sees to be wrong in a test', () => {
  const test = (...lines: string[]): Line[] =>
    lines.map((line, index) => [String(index + 1), line] as const);
  const of = (...lines: string[]) => mistakesIn(test(...lines));
  it('adds what the questions are worth, in the ways the school writes it', () => {
    const wrong = ['As questões somam 9,5, e a prova diz 10.'];
    expect(of('Valor: 10,0', '1. (4,5) Leia.', '2. (5,0) Cite.')).toEqual(wrong);
    expect(of('VALOR » 10', '1) Leia. (Valor: 4,5/____)', '2) Cite. Vale 5 pontos')).toEqual(wrong);
    // Each part with its own, and the question with what they add up to.
    expect(
      of('Valor: 10', '1. Leia.', 'a) Quem? (2,0)', 'b) Onde? (2,5)', '2. (5,0) Cite: (3,0) (2,0)'),
    ).toEqual(wrong);
    expect(of('VALOR » 10,0', '1- Leia. (O,5/____)', '2- Cite. 9,0 )')).toEqual(wrong);
    expect(of('Valor: 10,0', '1. (5,0) Leia.', '2. (5,0) Cite.')).toEqual([]);
    // The instructions are not of the questions, and say how much each one is worth.
    expect(
      of('Valor: 10', '1. Use caneta.', '2. Cada questão vale 5,0.', '1. (5,0) A', '2. (4,5) B'),
    ).toEqual(wrong);
    expect(of('Valor: 10', '1. (8,0) Leia.', '2. (8,0) Cite.', '3. Diga.')).toEqual([
      'As questões somam 16, e a prova diz 10.',
    ]);
  });
  it('tells which ones were left without their worth', () => {
    expect(of('Valor: 13', '1. (4,0) A', '2. (4,0) B', '3. C')).toEqual([
      'A questão 3 está sem valor: as outras somam 8, e a prova diz 13.',
    ]);
    expect(of('Valor: 13', '1. (4,0) A', '2. B', '3. (4,0) C', '4. D')).toEqual([
      'As questões 2 e 4 estão sem valor: as outras somam 8, e a prova diz 13.',
    ]);
  });
  it('says nothing of a sum that is not clear', () => {
    for (const lines of [
      // Most of them do not say, each part is worth so much, and what is in a question is not its worth.
      ['Valor: 10', '1. (4,0) Leia.', '2. (4,0) Cite.', '3. A', '4. B', '5. C', '6. D'],
      ['Valor: 10', '1. Marque (0,5 cada).', '2. (4,0) Cite.'],
      ['Valor: 10', '1. Ligue: (1) sol (2) lua.', '2. O time fez 20 pontos. Explique.'],
      ['1. (4,0) Leia.', '2. (4,0) Cite.'],
    ])
      expect(of(...lines), lines.join()).toEqual([]);
    expect(sumOf(test('1. (4,0) Leia.', '2. (4,0) Cite.'))).toEqual({
      sum: 8,
      silent: [],
    });
  });
  it('sees a number that is not there or is there twice, and not two lists', () => {
    expect(of('1. A', '2. B', '4. C')).toEqual(['Falta a questão 3: da 2 passa para a 4.']);
    expect(of('1. A', '2. B', '2. C', '3. D')).toEqual(['Há duas questões 2.']);
    expect(of('1º) Leia o texto', '1) A', '2) B', '3) C')).toEqual([]);
    expect(of('1. A', '2. B', '1. C', '2. D', '1. E')).toEqual([]);
    // The list is in the second question.
    expect(of('1. A', '2. Marque:', '1. sol', '2. lua', '3. mar', '3. C', '4. D')).toEqual([]);
  });
  it('sees two ways to answer that are the same, and a day that does not exist', () => {
    expect(of('1. Marque:', 'a) sol', 'b) lua', 'c) Sol.')).toEqual([
      'Na questão 1, as letras a e c são iguais.',
    ]);
    expect(of('1. Marque:', 'a) sol', 'b) lua', 'b) mar')).toEqual([
      'Na questão 1, a letra b aparece duas vezes.',
    ]);
    for (const lines of [
      ['1. Responda:', 'a) ____', 'b) ____', 'c) ____'],
      ['1. Leia:', 'a) sol', 'a) ____', 'b) lua', 'b) ____', 'c) mar'],
      ['1. Leia:', 'a) sol', 'b) lua', 'c) mar', 'a) rio', 'b) céu'],
      ['1. Marque:', 'a) 5 é 5', 'b) 5 é -5', 'c) -5 é 5'],
    ])
      expect(of(...lines), lines.join()).toEqual([]);
    expect(of('Data: 31/02/2027')).toEqual(['A data 31/02/2027 não existe.']);
    expect(of('Data: 28/02/2027', 'Some 31/40/2027')).toEqual(['A data 31/40/2027 não existe.']);
  });
  it('is asked for in many ways, and a question is not the test', () => {
    for (const text of ['revisa a prova', 'tem algum erro?', 'vê se tem erro', 'está tudo certo?'])
      expect(ask(text), text).toEqual({ do: 'review' });
    for (const text of ['confere a soma', 'quanto vale a prova', 'a soma está certa?'])
      expect(ask(text), text).toEqual({ do: 'sum' });
    for (const text of ['corrige o português', 'confere a questão 2', 'tem quantas questões?'])
      expect(ask(text), text).toBeNull();
  });
});

describe('what was changed and was not saved', () => {
  const pages: Written = { kind: 'pages', lines: EXAM.slice(0, 3) };
  const change = (at: string, text: string | null, after = false) => ({ at, text, after });
  it('goes on from what was changed before, also in a line that is new', () => {
    const first = withEdits(pages, new Map(), [
      change('3', 'Data: 15/03/2027'),
      change('3', 'Linha nova', true),
      change('1', null),
    ]);
    if (typeof first === 'string') throw new Error(first);
    expect(linesNow(pages, first)).toEqual([
      ['2', EXAM[1]![1]],
      ['3', 'Data: 15/03/2027'],
      ['3+1', 'Linha nova'],
    ]);
    const next = withEdits(pages, first, [change('3+1', 'Outra'), change('3+1', 'Depois', true)]);
    if (typeof next === 'string') throw new Error(next);
    expect(linesNow(pages, next).slice(-2)).toEqual([
      ['3+1', 'Outra'],
      ['3+2', 'Depois'],
    ]);
    // Each is called as it was before any of them.
    const back = withEdits(pages, next, [change('3+1', null), change('3+2', null)]);
    if (typeof back === 'string') throw new Error(back);
    const same = withEdits(pages, back, [change('3', 'Data: 12/03/2027')]);
    // As it was before, nothing was changed there.
    expect(typeof same === 'string' ? same : [...same.keys()]).toEqual(['1']);
  });
  it('puts and takes out several new lines at once, each in its place', () => {
    const many = withEdits(
      pages,
      new Map(),
      ['11. Nova', 'a) um', 'b) dois', 'c) três'].map((text) => change('3', text, true)),
    );
    if (typeof many === 'string') throw new Error(many);
    const texts = (edits: Parameters<typeof linesNow>[1]) =>
      linesNow(pages, edits)
        .slice(3)
        .map(([, text]) => text);
    expect(texts(many)).toEqual(['11. Nova', 'a) um', 'b) dois', 'c) três']);
    const more = withEdits(pages, many, [
      change('3+1', 'x', true),
      change('3+1', 'y', true),
      change('3+3', null),
    ]);
    expect(typeof more === 'string' ? more : texts(more)).toEqual([
      '11. Nova',
      'x',
      'y',
      'a) um',
      'c) três',
    ]);
    const none = withEdits(
      pages,
      many,
      ['3+1', '3+2', '3+3', '3+4'].map((at) => change(at, null)),
    );
    expect(typeof none === 'string' ? none : [...none]).toEqual([]);
  });
  it('does not touch a formula, nor what is not there', () => {
    const cells: Written = {
      kind: 'cells',
      sheets: [
        {
          name: 'Notas',
          rows: 3,
          columns: 2,
          widths: [],
          cells: new Map([
            ['A1', { text: '7', isFormula: false }],
            ['B1', { text: '14', isFormula: true }],
          ]),
          joined: new Map(),
          covered: new Set(),
          isCut: false,
        },
      ],
    };
    expect(withEdits(cells, new Map(), [change('Notas!B1', '9')])).toMatch(/fórmula/u);
    expect(withEdits(cells, new Map(), [change('Outra!A1', '9')])).toMatch(/não achei/u);
    const empty = withEdits(cells, new Map(), [change('Notas!A2', '8')]);
    expect(typeof empty === 'string' ? empty : linesNow(cells, empty)).toEqual([
      ['Notas!A1', '7'],
      ['Notas!B1', '14 (fórmula)'],
      ['Notas!A2', '8'],
    ]);
  });
});

describe('a request in steps', () => {
  const seen = { trail: null, where: [], things: [] };
  const folder = (name: string): CloudOrderV1 => ({ do: 'folder', name });
  const queue = (...orders: CloudOrderV1[]) => orders.map((order) => ({ order, seen }));
  /** Each folder is a step: with "!" in its name it asks first, and with "?" it fails. */
  function school({ rounds = [] as CloudOrderV1[][] } = {}) {
    const did: string[] = [];
    const asked: { done: readonly string[]; read: number }[] = [];
    const undos: (() => Promise<Undone>)[] = [];
    const tools: Tools = {
      stepOf: async ({ order }): Promise<Step> => {
        if (order.do === 'say') return { kind: 'told', line: order.line };
        if (order.do === 'open') return { kind: 'told', line: 'Abri a pasta.', isSeen: true };
        const name = 'name' in order ? order.name : order.do;
        return {
          kind: 'change',
          line: `Criar ${name}`,
          yes: 'Sim, criar',
          asks: name.includes('!'),
          work: async () => {
            if (name.includes('?')) throw new Error('falhou');
            did.push(name);
            let tries = 0;
            const undo = async () => {
              // With "#", only the second time.
              if (name.includes('#') && (tries += 1) === 1) throw new Error('falhou');
              did.push(`-${name}`);
            };
            // What is sent does not come back.
            return name.includes('@')
              ? { line: `Enviei ${name}.` }
              : { line: `Criei ${name}.`, undo, undone: `${name} saiu` };
          },
        };
      },
      goOn: async (done, read) => {
        asked.push({ done: [...done], read: read.length });
        return { queue: queue(...(rounds.shift() ?? [])), more: false, cost: 10 };
      },
      read: async () => [{ name: 'a.txt', isCells: false, lines: [['1', 'a']], isCut: false }],
      onStep: () => undefined,
      whyOf: () => 'O OneDrive não respondeu.',
      isStopped: () => false,
      onChanged: () => undefined,
      onDone: (undo) => {
        undos.push(undo);
        return async () => ({ line: 'Desfeito.', by: 'page', cost: 0 });
      },
    };
    const plan = (orders: CloudOrderV1[], more = false) =>
      runSteps({ queue: queue(...orders), more, by: 'claude', cost: 1 }, tools);
    return { did, asked, undos, plan };
  }
  it('does at once what is simple, and undoes all of it from the last one', async () => {
    const { did, plan, undos } = school();
    const answer = await plan([folder('A'), folder('B')]);
    expect(answer).toMatchObject({ line: 'Criei A. Criei B.', cost: 1 });
    expect(answer.ways).toBeUndefined();
    expect(await undos[0]!()).toEqual({ line: 'Desfiz: B saiu; e A saiu.', isBack: true });
    expect(did).toEqual(['A', 'B', '-B', '-A']);
  });
  it('leaves what could not be undone to be tried again, and may go back while it asks', async () => {
    const { did, plan, undos } = school();
    await plan([folder('A'), folder('B#'), folder('C!')]);
    // "C!" waits for a yes, and the others may be undone already.
    expect(undos).toHaveLength(1);
    await expect(undos[0]!()).rejects.toThrow('falhou');
    await undos[0]!();
    expect(did).toEqual(['A', 'B#', '-B#', '-A']);
  });
  it('says what does not come back, and does not take another thing for it', async () => {
    const { did, plan, undos } = school();
    await plan([folder('A')]);
    const answer = await plan([folder('B@')]);
    expect(answer.undo).toBeUndefined();
    expect(await undos[1]!()).toEqual({
      line: 'Isto não dá para desfazer: Enviei B@.',
      isBack: false,
    });
    expect(did).toEqual(['A', 'B@']);
  });
  it('asks once for all that waits for a yes, and does nothing without it', async () => {
    const { did, plan } = school();
    const answer = await plan([folder('A'), folder('B!'), folder('C')]);
    expect(did).toEqual(['A']);
    expect(answer.line).toBe('Criei A. Criar B!; e criar C. Posso?');
    expect((await answer.ways![1]!.act()).line).toBe('O resto fica como está.');
    expect(did).toEqual(['A']);
    const again = await plan([folder('D!')]);
    expect(again.ways![0]!.label).toBe('Sim, criar');
    expect((await again.ways![0]!.act()).line).toBe('Criei D!.');
    expect(did).toEqual(['A', 'D!']);
  });
  it('says how far it went when something fails, and what was done may be undone', async () => {
    const { did, plan, undos } = school();
    const answer = await plan([folder('A'), folder('B?'), folder('C')]);
    expect(answer.line).toBe('Criei A. Parei em criar B?: o OneDrive não respondeu.');
    expect(answer.undo).toBeDefined();
    expect(did).toEqual(['A']);
    expect(undos).toHaveLength(1);
    expect(await school().plan([folder('B?')])).toMatchObject({
      line: 'O OneDrive não respondeu.',
      isFailed: true,
    });
  });
  it('asks Claude again with what there is by then, and goes on with what was decided before reading', async () => {
    const looks = school({ rounds: [[folder('dentro')]] });
    await looks.plan([{ do: 'open', n: 1 }], true);
    expect(looks.asked).toEqual([{ done: ['Abri a pasta.'], read: 0 }]);
    expect(looks.did).toEqual(['dentro']);

    const reads = school({ rounds: [[{ do: 'say', line: 'São três questões.' }]] });
    const answer = await reads.plan([{ do: 'read', n: [1] }, folder('depois')]);
    expect(reads.asked).toEqual([{ done: [], read: 1 }]);
    expect(answer).toMatchObject({ line: 'São três questões. Criei depois.', cost: 11 });
  });
  it('does not go on for ever', async () => {
    const endless = school({
      rounds: Array.from({ length: 30 }, (): CloudOrderV1[] => [{ do: 'read', n: [1] }]),
    });
    const answer = await endless.plan([{ do: 'read', n: [1] }]);
    expect(endless.asked.length).toBeLessThanOrEqual(5);
    expect(answer.isFailed).toBe(true);
  });
});

describe('a text of Windows', () => {
  const bytes = (...some: number[]) => Uint8Array.from(some).buffer;
  const save = async (file: ArrayBuffer, text: string) => [
    ...new Uint8Array(await plainTextOf(file)!.written(text).arrayBuffer()),
  ];
  it('is saved as it was written, with its accents and the mark that Excel looks for', async () => {
    // "Ação" of before UTF-8.
    const old = bytes(0x41, 0xe7, 0xe3, 0x6f);
    expect(plainTextOf(old)!.text).toBe('Ação');
    expect(await save(old, 'São')).toEqual([0x53, 0xe3, 0x6f]);
    // With a letter it did not have, it is all of now.
    expect((await save(old, 'ã→')).slice(0, 5)).toEqual([0xef, 0xbb, 0xbf, 0xc3, 0xa3]);
    const marked = bytes(0xef, 0xbb, 0xbf, 0xc3, 0xa7);
    expect(plainTextOf(marked)!.text).toBe('ç');
    expect(await save(marked, 'a')).toEqual([0xef, 0xbb, 0xbf, 0x61]);
    expect(await save(bytes(0xc3, 0xa7), 'a')).toEqual([0x61]);
    expect(plainTextOf(bytes(0xff, 0xfe, 0x41, 0))).toBeNull();
  });
});

describe('the name of a file, as it is said', () => {
  it('is the same in letters, in numbers and in Roman ones', () => {
    for (const [name, said] of [
      ['AVALIAÇÃO DE ARTE III TRIMESTRE.docx', 'avaliação de arte do terceiro trimestre'],
      ['PROVA 3º TRI.docx', 'prova terceiro trimestre'],
      ['I BIMESTRE', 'primeiro bimestre'],
      ['Prova do 7A.docx', 'prova do sétimo'],
      ['Recados.txt', 'recad'],
    ] as const)
      expect(isNamedV1(name, said), said).toBe(true);
    for (const [name, said] of [
      ['PROVA 2023.docx', 'prova terceiro'],
      ['Prova do 17.docx', 'sétimo'],
    ] as const)
      expect(isNamedV1(name, said), said).toBe(false);
  });
  it('chooses among what was just offered', () => {
    const choices = ['Abrir ARTE 6A.docx', 'Abrir ARTE 7B.docx', 'Abrir AVALIAÇÃO 30-10.docx'];
    expect(choiceIn('a do sexto ano', choices)).toBe(choices[0]);
    expect(choiceIn('a do dia 30/10', choices)).toBe(choices[2]);
    // Two have it.
    expect(choiceIn('a de arte', choices)).toBeNull();
    expect(choiceIn('a do sexto ano', [])).toBeNull();
  });
});
