// @vitest-environment jsdom
import { invented } from './invented-school';
import { Blob as NodeBlob } from 'node:buffer';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CLOUD_MINE_V1, type CloudItemV1, type CloudOrderV1 } from '../../shared/teachers/cloud-v1';
import type * as Server from '../../src/teachers/cloud/cloud-server';
import { copyInto, hasStudent, withoutStudent } from '../../src/teachers/cloud/copies';
import { pagesOf } from '../../src/teachers/cloud/drawn-pages';
import { backTo, Paper } from '../../src/teachers/cloud/editor/paper';
import { inTurn, toldOf } from '../../src/teachers/cloud/robot/arranging';
import { inDocument } from '../../src/teachers/cloud/robot/in-document';
import { linesOfPages } from '../../src/teachers/cloud/robot/pages';
import { readWords } from '../../src/teachers/cloud/robot/words';
import { openSchool } from '../../src/teachers/school';
import { figure, line, merged, run, text, wordOf } from './word-exam';

// The one of the test's page does not open what is packed, as a browser's does.
vi.stubGlobal('Blob', NodeBlob);

/** One file of the school with all it was, the newest last, and what was put beside it. */
let versions: ArrayBuffer[] = [];
const put: { name: string; body: Blob }[] = [];
const asked: object[] = [];
/** The copies that were only to be seen, by their size, and whether Microsoft draws them. */
const shown: number[] = [];
let isAway = false;
const ITEM = {
  id: 'PROVA',
  name: 'Prova.docx',
  kind: 'file',
  size: 4000,
  canChange: true,
  version: 'v1',
} as CloudItemV1;
const now = (): CloudItemV1 => ({ ...ITEM, version: `v${versions.length}` });
vi.mock('../../src/teachers/cloud/cloud-server', async (original) => ({
  ...(await original<typeof Server>()),
  readFolder: async () => ({ state: 'folder', items: [now()], way: [] }),
  readContent: async (_: object, __: string, ___?: AbortSignal, version?: string) =>
    version ? versions[Number(version) - 1]! : versions.at(-1)!,
  readVersions: async () => versions.map((_, at) => ({ id: String(at + 1) })).reverse(),
  writeOver: async (_: object, version: string, body: Blob) => {
    expect(version).toBe(now().version);
    versions.push(await body.arrayBuffer());
    return now();
  },
  sendFile: async (_: object, { name, body }: { name: string; body: Blob }) => {
    put.push({ name, body });
    return { ...ITEM, id: `NOVO${put.length}`, name };
  },
  showLight: async (_: object, copy: Blob) => {
    shown.push(copy.size);
    if (isAway) throw new Error('away');
    return new Uint8Array([shown.length]).buffer;
  },
  change: async (request: object) => {
    asked.push(request);
    return [{ done: true, item: null }];
  },
}));
const AT = { from: CLOUD_MINE_V1, ids: ['PROVA'] } as const;
const EXAM = [
  text('TURMA: 7º A', 'VALOR: 3,0', '1) Um? (1,0)', '____'),
  text('2) Dois? (1,0)'),
  line(figure('Foto')),
  text('____', '3) Três? (1,0)', '____'),
].join('');
const open = async (body = EXAM) => {
  versions = [await wordOf(body)];
  return new Paper(AT, now());
};
const words = async (file = versions.at(-1)!) => (await linesOfPages(file)).map(([, one]) => one);
const placeOf = async (paper: Paper, begins: string) =>
  (await paper.lines()).find(([, one]) => one.startsWith(begins))![0];
const edit = (at: string, next: string | null, after = false) => ({ at, text: next, after });

beforeEach(() => {
  openSchool(invented());
  localStorage.clear();
  put.length = 0;
  asked.length = 0;
});

describe('a Word document that is open', () => {
  it('changes in more than its words, is saved at once and goes back', async () => {
    const paper = await open();
    const before = versions[0]!;
    const made = (await paper.shape([{ do: 'take', questions: [await placeOf(paper, '2)')] }]))!;
    expect(await words()).toEqual([
      'TURMA: 7º A',
      'VALOR: 2,0',
      '1) Um? (1,0)',
      '____',
      '2) Três? (1,0)',
      '____',
    ]);
    expect(made.changed).toMatchObject({ numbers: [[3, 2]], total: ['3,0', '2,0'] });
    // What went out is seen as gone until the new pages come.
    expect([...paper.drawn!.edits.values()].every(({ text: now }) => now === null)).toBe(true);
    expect(paper.textAt(paper.sight!)).toBe('VALOR: 2,0');
    await backTo(made.was);
    expect(new Uint8Array(versions.at(-1)!)).toEqual(new Uint8Array(before));
  });
  it('is saved with what was not yet, each to go back by itself', async () => {
    const paper = await open();
    const first = (await paper.changes([
      edit(await placeOf(paper, 'TURMA'), 'Leia tudo antes.', true),
      edit(await placeOf(paper, '3)'), '3) Quantos? (1,0)'),
    ]))!;
    expect(versions).toHaveLength(1);
    // By the places it had before the new line, as Claude was told of them.
    const made = (await paper.shape([
      {
        do: 'move',
        question: await placeOf(paper, '3)'),
        to: 'before',
        of: await placeOf(paper, '1)'),
      },
    ]))!;
    expect(versions).toHaveLength(2);
    expect((await words()).slice(0, 5)).toEqual([
      'TURMA: 7º A',
      'Leia tudo antes.',
      'VALOR: 3,0',
      '1) Quantos? (1,0)',
      '____',
    ]);
    await backTo(made.was);
    expect((await words())[1]).toBe('Leia tudo antes.');
    expect((await words()).at(-2)).toBe('3) Quantos? (1,0)');
    expect(first.edits).toEqual([]);
  });
  it('is not written when there is nothing to change, nor when it cannot be', async () => {
    const paper = await open();
    expect(await paper.shape([{ do: 'number' }])).toBeNull();
    await expect(paper.shape([{ do: 'head', name: 'teacher', value: 'Ana' }])).rejects.toThrow(
      'não achei esse nome no cabeçalho',
    );
    await expect(paper.shape([{ do: 'take', questions: ['99'] }])).rejects.toThrow('não achei');
    expect(versions).toHaveLength(1);
  });
  it('is not saved by itself while somebody thinks of its lines', async () => {
    vi.useFakeTimers();
    const paper = await open();
    await paper.changes([edit(await placeOf(paper, 'TURMA'), null)]);
    paper.holds(true);
    await vi.advanceTimersByTimeAsync(20_000);
    expect(versions).toHaveLength(1);
    paper.holds(false);
    await vi.advanceTimersByTimeAsync(7000);
    vi.useRealTimers();
    await vi.waitFor(() => expect(versions).toHaveLength(2));
  });
  it('tells Claude of each figure, open or not, also of what was not saved', async () => {
    const mark = 'figura 1 da questão 2, 60x30 mm';
    const paper = await open();
    const { lines } = await readWords(now(), async () => versions[0]!);
    expect(lines).toContainEqual(['', '', mark]);
    await paper.changes([edit(await placeOf(paper, 'TURMA'), 'Leia.', true)]);
    const read = await paper.reads();
    const at = read.lines.findIndex(([, , one]) => one === mark);
    expect(read.lines[at - 1]![1]).toBe('2) Dois? (1,0)');
    expect(read.lines[at + 1]![1]).toBe('____');
    expect(read.questions!.map(({ at: place }) => place)).toEqual(
      await Promise.all(['1)', '2)', '3)'].map((one) => placeOf(paper, one))),
    );
  });
});

describe('what the page understands of an exam in Word', () => {
  const ask = async (said: string) => {
    const paper = await open();
    const { questions } = await paper.reads();
    return inDocument(said, paper.seen, { questions });
  };
  const moved = (question: number, to: 'before' | 'after', of: number) => ({
    do: 'move',
    question: String(question),
    to,
    of: String(of),
  });
  const [ONE, TWO, THREE] = [3, 5, 8];
  it.each([
    ['tira a questão 2', [{ do: 'take', questions: [String(TWO)] }]],
    ['passa a 3 para antes da 1', [moved(THREE, 'before', ONE)]],
    ['coloca a questão 1 depois da 2', [moved(ONE, 'after', TWO)]],
    ['põe a 1 no fim', [moved(ONE, 'after', THREE)]],
    ['joga a última pro começo', [moved(THREE, 'before', ONE)]],
    ['troca a 1 com a 3', [moved(THREE, 'before', ONE), moved(ONE, 'after', TWO)]],
    ['inverte a questão 1 e a 2', [moved(TWO, 'before', ONE)]],
  ])('%s', async (said, orders) => {
    expect(await ask(said)).toMatchObject({ do: 'arrange', orders });
  });
  it.each([
    'passa a 3 para antes da 9',
    'passa a 2 pra depois da aula',
    'troca a 1 com o vizinho',
    'passa a 3',
  ])('is not sure of "%s"', async (said) => {
    expect(await ask(said)).toBeNull();
  });
});

describe('what is asked of a file at once', () => {
  const write = (n: number): CloudOrderV1 => ({ do: 'write', n, edits: [], line: '' });
  const arrange = (n: number, ...lines: string[]): CloudOrderV1 => ({
    do: 'arrange',
    n,
    orders: [{ do: 'clear', lines }],
    ends: [],
    line: `${lines[0]}.`,
  });
  it('is done by the places it had: first the words, then all the rest in one go', () => {
    const save: CloudOrderV1 = { do: 'save-as', n: 1, name: 'Outra' };
    expect(inTurn([arrange(1, '4'), write(1), arrange(2, '7'), arrange(1, '5'), save])).toEqual([
      write(1),
      arrange(2, '7'),
      {
        ...arrange(1, '4'),
        orders: [
          { do: 'clear', lines: ['4'] },
          { do: 'clear', lines: ['5'] },
        ],
        line: '4. 5.',
      },
      save,
    ]);
  });
  it('is told with what was put right along with it', () => {
    const changed = {
      numbers: [[3, 2]],
      notices: 1,
      card: 'odd',
      total: ['3,0', '2,0'],
      cleaned: 0,
    };
    const tell = (orders: Parameters<typeof toldOf>[0], more = {}) =>
      toldOf(orders, 'Feito', { ...changed, ...more } as never);
    expect(tell([{ do: 'take', questions: ['5'] }])).toBe(
      'Feito. Acertei também os números e o que o texto diz das questões. O valor total passou de 3,0 para 2,0. O cartão de respostas eu não consegui acertar: confira.',
    );
    const nothing = { numbers: [], notices: 0, card: null, total: null };
    expect(tell([{ do: 'clean' }], nothing)).toBe('Feito. Não havia nome de aluno escrito nela.');
    expect(tell([{ do: 'number' }], { card: null, total: null })).toBe('Feito.');
  });
});

it('has the pages of a large one drawn once, out of a copy, while it is the same', async () => {
  const paper = await open();
  const large = { ...now(), id: 'PESADA', size: 3_000_000 };
  const pages = async (item = large) => {
    const made = await pagesOf(AT, item, paper, new AbortController().signal);
    return new Uint8Array(made)[0];
  };
  expect(await Promise.all([pages(), pages()])).toEqual([1, 1]);
  expect(await pages()).toBe(1);
  expect(shown).toEqual([versions[0]!.byteLength]);
  isAway = true;
  const next = { ...large, version: 'v9' };
  await expect(pages(next)).rejects.toThrow();
  isAway = false;
  expect(await pages(next)).toBe(3);
});

describe('a copy of an exam', () => {
  const some = [{ item: ITEM, at: AT }];
  it('goes without the name of the student, and the other is as it was', async () => {
    await open(line(run('Aluno: ') + merged('NOME', 'FULANA DE TESTE')) + text('1) Um?', '____'));
    expect(await hasStudent(ITEM, AT)).toBe(true);
    const { told, ways } = await copyInto(some, { from: CLOUD_MINE_V1, ids: [] });
    expect(told).toBe(' Na cópia, o nome do aluno saiu.');
    expect(asked).toEqual([]);
    expect((await words(await put[0]!.body.arrayBuffer())).join()).not.toContain('FULANA');
    expect((await words()).join()).toContain('FULANA');
    expect(await ways).toEqual([
      { change: { operation: 'drop', items: [{ from: CLOUD_MINE_V1, ids: ['NOVO1'] }] } },
    ]);
  });
  it('is made by Microsoft when there is no name in it, or when it does not open here', async () => {
    await open();
    expect(await hasStudent(ITEM, AT)).toBe(false);
    expect((await copyInto(some, { from: CLOUD_MINE_V1, ids: [] })).told).toBe('');
    expect(put).toEqual([]);
    expect(asked).toMatchObject([{ operation: 'copy' }]);
    expect(await withoutStudent(ITEM, new ArrayBuffer(9))).toBeNull();
    // What is of a student, and is not an exam, keeps whose it is.
    const form = await wordOf(text('FICHA', 'Aluno: Fulana de Teste', 'Nasceu em Ouro Claro.'));
    expect(await withoutStudent(ITEM, form)).toBeNull();
    expect(await withoutStudent({ ...ITEM, name: 'Notas.xlsx' }, versions[0]!)).toBeNull();
  });
});
