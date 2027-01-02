import { describe, expect, it } from 'vitest';
import type { CloudOrderV1 } from '../../shared/teachers/cloud-v1';
import { linesNow, withEdits, type Written } from '../../src/teachers/cloud/editor/paper';
import { isNamedV1 } from '../../shared/teachers/file-names-v1';
import { mistakesIn, sumOf } from '../../src/teachers/cloud/robot/mistakes';
import { runSteps, type Step, type Tools } from '../../src/teachers/cloud/robot/steps';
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
    // Written without its dot, it is there.
    expect(of('1. A', '2 Ligue as colunas', '3. C', '4. D')).toEqual([]);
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
});

describe('what was changed and was not saved', () => {
  const pages: Written = { kind: 'pages', lines: EXAM.slice(0, 3), heads: [], exam: null };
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
  /** Each folder is a step: with "!" in its name it has no way back, and with "?" it fails. */
  function school() {
    const did: string[] = [];
    const kept: (readonly [id: string | undefined, line: string])[] = [];
    const tools: Tools = {
      stepOf: async ({ order }): Promise<Step> => {
        if (order.do === 'say') return { kind: 'told', line: order.line };
        if (order.do === 'open') return { kind: 'told', line: 'Abri a pasta.', isSeen: true };
        const name = 'name' in order ? order.name : order.do;
        const isForGood = name.includes('!');
        return {
          kind: 'change',
          line: `Criar ${name}`,
          ...(isForGood && { yes: 'Sim, criar' }),
          work: async () => {
            if (name.includes('?')) throw new Error('falhou');
            did.push(name);
            return { line: `Criei ${name}.`, ...(!isForGood && { ways: [] }) };
          },
        };
      },
      read: async () => [{ name: 'a.txt', isCells: false, lines: [['1', 'a']], isCut: false }],
      onStep: () => undefined,
      whyOf: () => 'O OneDrive não respondeu.',
      isStopped: () => false,
      onChanged: () => undefined,
      keeps: ({ line }, id) => {
        kept.push([id, line]);
        return id ?? 'pedido';
      },
    };
    const plan = (orders: CloudOrderV1[]) =>
      runSteps({ queue: queue(...orders), by: 'claude', cost: 1 }, tools);
    return { did, kept, plan };
  }
  it('does at once all that has a way back, and writes it down as one request', async () => {
    const { did, plan, kept } = school();
    const answer = await plan([folder('A'), folder('B')]);
    expect(answer).toMatchObject({ line: 'Criei A. Criei B.', cost: 1, undo: 'pedido' });
    expect(answer.ways).toBeUndefined();
    expect(did).toEqual(['A', 'B']);
    expect(kept).toEqual([
      [undefined, 'Criei A.'],
      ['pedido', 'Criei B.'],
    ]);
  });
  it('asks once for what has no way back, and does nothing of it without a yes', async () => {
    const { did, plan } = school();
    const answer = await plan([folder('A'), folder('B!'), folder('C!'), folder('D')]);
    expect(did).toEqual(['A']);
    expect(answer.line).toBe('Criei A. Criar B!; e criar C!? Isso não tem volta.');
    // What was done before the question may be undone already.
    expect(answer.undo).toBeUndefined();
    expect((await answer.ways![1]!.act()).line).toBe('O resto fica como está.');
    expect(did).toEqual(['A']);
    const again = await plan([folder('E!'), folder('F')]);
    expect(again.ways![0]!.label).toBe('Sim, criar');
    expect((await again.ways![0]!.act()).line).toBe('Criei E!. Criei F.');
    expect(did).toEqual(['A', 'E!', 'F']);
  });
  it('says how far it went when something fails, and what was done may be undone', async () => {
    const { did, plan, kept } = school();
    const answer = await plan([folder('A'), folder('B?'), folder('C')]);
    expect(answer.line).toBe('Criei A. Parei em criar B?: o OneDrive não respondeu.');
    expect(answer.undo).toBeDefined();
    expect(did).toEqual(['A']);
    expect(kept).toHaveLength(1);
    expect(await school().plan([folder('B?')])).toMatchObject({
      line: 'O OneDrive não respondeu.',
      isFailed: true,
    });
  });
  it('tells what was done, also what the page shows by itself, with what was read', async () => {
    const answer = await school().plan([{ do: 'open', n: 1 }, { do: 'read', n: [1] }, folder('A')]);
    expect(answer).toMatchObject({ line: 'Criei A.', done: ['Abri a pasta.', 'Criei A.'] });
    expect(answer.read.map(({ name }) => name)).toEqual(['a.txt']);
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
});
