// @vitest-environment jsdom
import { Blob as NodeBlob } from 'node:buffer';
import { writeFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { WordLooksV1, WordOrderV1 } from '../../shared/teachers/cloud-v1';
import { toldAgain } from '../../src/teachers/cloud/robot/notices';
import { editPages, linesOfHeads, linesOfPages } from '../../src/teachers/cloud/robot/pages';
import {
  changeWord,
  examOfWord,
  goBack,
  headOfWord,
  type Changed,
} from '../../src/teachers/cloud/robot/word';
import { withParts } from '../../src/teachers/cloud/robot/zip-write';
import { filesIn } from '../../src/teachers/home/papers/zip';
import {
  behind,
  box,
  drawnLine,
  faultsIn,
  figure,
  floating,
  line,
  listed,
  merged,
  newIn,
  ofMerge,
  partOf,
  run,
  section,
  table,
  text,
  wordOf,
} from './word-exam';

// The one of the test's page does not open what is packed, as a browser's does.
vi.stubGlobal('Blob', NodeBlob);

const DOCUMENT = 'word/document.xml';
const questionsOfWord = async (file: ArrayBuffer) => (await examOfWord(file))!.questions;
const figuresOfWord = async (file: ArrayBuffer) => (await examOfWord(file))!.figures;
/** For a program of the Office to open them, where there is one. */
const keep = (name: string, file: ArrayBuffer) =>
  process.env.NUVEM_ARQUIVOS &&
  writeFileSync(`${process.env.NUVEM_ARQUIVOS}/${name}`, Buffer.from(file));
const wordsIn = async (file: ArrayBuffer) =>
  (await linesOfPages(file)).map(([, words, mark = '']) => mark + words);
/** What is asked of questions by their numbers: `3`, or the second of that number, `3.2`. */
type Asked =
  | { take: readonly number[] }
  | { move: number; before: number }
  | { move: number; after: number }
  | 'number';
async function ordersFor(file: ArrayBuffer, asked: readonly Asked[]): Promise<WordOrderV1[]> {
  const all = await questionsOfWord(file);
  const at = (said: number) => {
    const nth = Math.round((said % 1) * 10);
    return all.filter(({ number }) => number === Math.floor(said))[Math.max(nth - 1, 0)]!.at;
  };
  return asked.map((one): WordOrderV1 => {
    if (one === 'number') return { do: 'number' };
    if ('take' in one) return { do: 'take', questions: one.take.map(at) };
    return 'before' in one
      ? { do: 'move', question: at(one.move), to: 'before', of: at(one.before) }
      : { do: 'move', question: at(one.move), to: 'after', of: at(one.after) };
  });
}
let many = 0;
/** Does it, and proves of every change what is asked of all of them: Word opens it, and there is a way back. */
async function change(
  file: ArrayBuffer,
  ...asked: readonly Asked[]
): Promise<
  Omit<Changed, 'file' | 'back'> & { file: ArrayBuffer; words: string[]; fresh: string[] }
> {
  const made = await changeWord(file, await ordersFor(file, asked));
  if (typeof made === 'string') throw new Error(made);
  const { back, ...told } = made;
  const after = await made.file.arrayBuffer();
  many += 1;
  keep(`questao-${many}-antes.docx`, file);
  keep(`questao-${many}.docx`, after);
  expect(await faultsIn(after)).toEqual([]);
  const again = await (await goBack(after, back))!.arrayBuffer();
  for (const name of [DOCUMENT, 'word/numbering.xml', 'word/styles.xml'])
    expect(await partOf(again, name)).toBe(await partOf(file, name));
  return {
    ...told,
    file: after,
    words: await wordsIn(after),
    fresh: (await newIn(file, after)).filter(Boolean),
  };
}

const BOLD = '<w:b/>';
/** As the ones of the school: a box at the top, instructions that are numbered too, each number in its own way. */
const EXAM = [
  line(box(text('ESCOLA DO MODELO', 'TURMA: 7º A', 'VALOR: 10,0   DATA: ___/___/____'))),
  text('', 'INSTRUÇÕES', '1. Use caneta azul.', '2. Não rasure.', 'São 8 (oito) questões.', ''),
  text('Leia o texto para responder às questões de 1 a 3.', 'A raposa viu as uvas.', ''),
  line(run('01 –', BOLD) + run(' O que a raposa queria? (1,0)')),
  text('a) Água', 'b) Uvas', ''),
  text('02 – Observe a tirinha e responda: (1,0)'),
  line(figure('Tirinha')),
  text('________________', '________________', ''),
  line(run('3-', BOLD) + run(' Por que ela foi embora? (2,0)')),
  text('________________', ''),
  line(figure('Mapa')),
  text(
    'Fonte: atlas inventado',
    '04 _ O que mostra o mapa? (1,0)',
    'A) Um rio',
    'B) Uma serra',
    '',
  ),
  text('TEXTO II', 'Responda às questões 5 e 6.', 'O rio nasce na serra.', ''),
  listed(run('Onde o rio nasce? (1,0)'), 2),
  listed(run('Na serra'), 4) + listed(run('No mar'), 4) + text(''),
  text('6) Para onde ele corre? (1,0)', '(   ) Para o mar', '(   ) Para a serra', ''),
  line(run('7. Ligue as colunas: (2,0)') + floating('Balança')),
  table(['1. Gato', '(   ) Late'], ['2. Cão', '(   ) Mia']),
  text(
    '',
    '8. Com base na questão 3, escreva um final. (1,0)',
    '________________',
    '',
    'Boa prova!',
    '',
  ),
  table(
    ['GABARITO'],
    ['1', '2', '3', '4', '5', '6', '7', '8'],
    ['B', '', '', 'A', 'A', 'A', '', ''],
  ),
].join('');
const figuresIn = async (file: ArrayBuffer) =>
  [...(await partOf(file, DOCUMENT)).matchAll(/<wp:docPr [^>]*name="([^"]+)"/gu)].map(
    ([, name]) => name,
  );

describe('a question, with all that is of it', () => {
  it('is known from where it begins to where it ends', async () => {
    const all = await questionsOfWord(await wordOf(EXAM));
    expect(
      all.map(({ number, lines, hasFigure, isSure }) => [
        number,
        lines.length,
        lines.at(-1)![1],
        hasFigure,
        isSure,
      ]),
    ).toEqual([
      [1, 3, 'b) Uvas', false, true],
      [2, 3, '________________', true, true],
      [3, 2, '________________', false, true],
      [4, 3, 'B) Uma serra', true, true],
      [5, 3, 'No mar', false, true],
      [6, 3, '(   ) Para a serra', false, true],
      [7, 5, '(   ) Mia', true, true],
      [8, 2, '________________', false, true],
    ]);
  });
  it('goes out whole, and what is said of the numbers is put right', async () => {
    const before = await wordOf(EXAM);
    const { file, words, fresh, ...told } = await change(before, { take: [2] });
    expect(await figuresIn(file)).toEqual(['Caixa', 'Mapa', 'Balança']);
    expect(told).toEqual({
      numbers: [
        [3, 2],
        [4, 3],
        [5, 4],
        [6, 5],
        [7, 6],
        [8, 7],
      ],
      notices: 4,
      card: 'right',
      total: ['10,0', '9,0'],
      left: [],
      cleaned: 0,
      fit: 'all',
    });
    // Each number as it was written, and nothing else is another; the box is written twice.
    expect(fresh).toEqual([
      expect.stringContaining('VALOR: 9,0'),
      'VALOR: 9,0   DATA: ___/___/____',
      'VALOR: 9,0   DATA: ___/___/____',
      'São 7 (sete) questões.',
      'Leia o texto para responder às questões 1 e 2.',
      '2- Por que ela foi embora? (2,0)',
      '03 _ O que mostra o mapa? (1,0)',
      'Responda às questões 4 e 5.',
      'Onde o rio nasce? (1,0)',
      '5) Para onde ele corre? (1,0)',
      '6. Ligue as colunas: (2,0)',
      '7. Com base na questão 2, escreva um final. (1,0)',
    ]);
    expect(words).toContain('4)Onde o rio nasce? (1,0)');
    expect(words.slice(-12)).toEqual(['GABARITO', ...'1234567', 'B', 'A', 'A', 'A']);
    const xml = await partOf(file, DOCUMENT);
    expect(xml).toContain('<w:rPr><w:b/></w:rPr><w:t xml:space="preserve">2-</w:t>');
    expect(xml).toContain('<w:gridSpan w:val="7"/>');
  });
  it('takes with it the text that is for it alone, and tells of the one that may be of nobody', async () => {
    const before = await wordOf(EXAM);
    const both = await change(before, { take: [5, 6] });
    expect(both.words.join()).not.toMatch(/TEXTO II|nasce|corre/u);
    expect(both).toMatchObject({ total: ['10,0', '8,0'], left: [] });
    const fourth = await change(before, { take: [4] });
    expect(await figuresIn(fourth.file)).toEqual(['Caixa', 'Tirinha', 'Balança']);
    expect(fourth.words.join()).not.toContain('atlas');

    const poem = await wordOf(
      text(
        '1) Um?',
        '____',
        '',
        'O rio',
        'O rio corre.',
        '',
        '2) Dois?',
        '____',
        '',
        '3) Três?',
        '____',
      ),
    );
    const { left, file } = await change(poem, { take: [2] });
    const lines = new Map((await linesOfPages(file)).map(([at, words]) => [at, words]));
    expect(left.map((at) => lines.get(at))).toEqual(['O rio', 'O rio corre.']);
    const cleared = (await changeWord(file, [{ do: 'clear', lines: left }])) as Changed;
    const after = await cleared.file.arrayBuffer();
    expect(await wordsIn(after)).toEqual(['1) Um?', '____', '2) Três?', '____']);
    expect((await partOf(after, DOCUMENT)).match(/<w:p\/>/gu)).toHaveLength(1);
  });
  it('goes to another place, over the text that is for the one there', async () => {
    const before = await wordOf(EXAM);
    const first = await change(before, { move: 8, before: 1 });
    expect(first.words.slice(6, 11)).toEqual([
      'São 8 (oito) questões.',
      '1. Com base na questão 4, escreva um final. (1,0)',
      '________________',
      'Leia o texto para responder às questões de 2 a 4.',
      'A raposa viu as uvas.',
    ]);
    expect(first.card).toBe('right');
    expect(first.total).toBeNull();
    const figures = await change(before, { move: 2, after: 7 });
    expect(await figuresIn(figures.file)).toEqual(['Caixa', 'Mapa', 'Balança', 'Tirinha']);
    expect(figures.words).toContain('Leia o texto para responder às questões 1, 2 e 7.');
    expect(figures.words).toContain('07 – Observe a tirinha e responda: (1,0)');
  });
  it('keeps one blank line between it and the next, also from and to the end', async () => {
    const short = await wordOf(
      text('1) Um?', '____', '', '2) Dois?', '____', '', '3) Três?', '____'),
    );
    const shape = async (asked: Asked) => {
      const { file } = await change(short, asked);
      const xml = await partOf(file, DOCUMENT);
      return [...xml.matchAll(/<w:p\/>|>(\d)\)/gu)].map(([, number = '·']) => number).join('');
    };
    expect(await shape({ move: 3, before: 1 })).toBe('1·2·3');
    expect(await shape({ move: 1, after: 3 })).toBe('1·2·3');
    expect(await shape({ move: 2, before: 3 })).toBe('1·2·3');
    expect(await shape({ take: [2] })).toBe('1·2');
  });
  it('has the figure that is beside it, whatever paragraph holds it', async () => {
    const held = await wordOf(
      [
        text('1) Um?', '____', '', '2) Dois?', 'a) Sim'),
        line(run('b) Não') + floating('Três', 12, 40, 30)),
        text('', '3) Três?', '____', '____', '____', '', '4) Quatro?', '____'),
      ].join(''),
    );
    expect((await questionsOfWord(held)).map(({ hasFigure }) => hasFigure)).toEqual([
      false,
      false,
      true,
      false,
    ]);
    expect(await figuresIn((await change(held, { take: [2] })).file)).toEqual(['Três']);
    expect(await figuresIn((await change(held, { take: [3] })).file)).toEqual([]);
    const moved = await partOf((await change(held, { move: 3, before: 1 })).file, DOCUMENT);
    expect(moved.indexOf('name="Três"')).toBeLessThan(moved.indexOf('Um?'));
  });
  it('leaves how the pages are, and half of what goes on after it', async () => {
    const columns = text('Prova', '1) Um?', 'a) Sim').concat(
      `<w:p><w:pPr>${section(2)}</w:pPr><w:bookmarkStart w:id="1" w:name="m"/>${run('b) Não')}</w:p>`,
      text('2) Dois?').replace('</w:p>', '<w:bookmarkEnd w:id="1"/></w:p>'),
      text('____'),
      line('<w:r><w:br w:type="page"/></w:r>'),
      text('3) Três?', '____'),
    );
    const { file, words } = await change(await wordOf(columns), { take: [1] });
    expect(words).toEqual(['Prova', '1) Dois?', '____', '2) Três?', '____']);
    const xml = await partOf(file, DOCUMENT);
    expect(xml).toContain('<w:cols w:num="2"');
    expect(xml).toContain('<w:br w:type="page"/>');
  });
  it('does not take half of a field out', async () => {
    const mark = (kind: string) => `<w:r><w:fldChar w:fldCharType="${kind}"/></w:r>`;
    const file = await wordOf(
      line(run('1) Um?') + mark('begin')) +
        text('____', '2) Dois?') +
        line(mark('end') + run('__')),
    );
    expect(await changeWord(file, await ordersFor(file, [{ take: [1] }]))).toBe('tied');
    expect(await changeWord(file, [{ do: 'take', questions: ['40'] }])).toBe('gone');
  });
  it('has the lines to write on that are drawn, and none of what is behind the page', async () => {
    const exam = await wordOf(
      [
        text('1) Um?', '____', '', '2) Dois?', 'a) Por quê?'),
        line(drawnLine('Linha', 150)) + line(drawnLine('Outra linha', 150)),
        text(''),
        line(run('3) Três?') + behind('Fundo')) + text('____', '', '4) Quatro?', '____'),
      ].join(''),
    );
    const all = await questionsOfWord(exam);
    expect(all.map(({ hasFigure, isSure }) => [hasFigure, isSure])).toEqual(
      Array.from({ length: 4 }, () => [false, true]),
    );
    // The lines go with the question they are for, and the page stays as it is.
    expect(await figuresIn((await change(exam, { take: [3] })).file)).toEqual([
      'Linha',
      'Outra linha',
      'Fundo',
    ]);
    expect(await figuresIn((await change(exam, { take: [2] })).file)).toEqual(['Fundo']);
    const moved = await change(exam, { move: 3, before: 1 });
    const xml = await partOf(moved.file, DOCUMENT);
    expect(xml.indexOf('name="Fundo"')).toBeGreaterThan(xml.indexOf('Dois?'));
  });
  it('has the figure over it that it looks at, and not one that others look at too', async () => {
    const over = (...lines: readonly string[]) =>
      wordOf(
        [
          text('ESCOLA', 'Boa leitura a todos.', '', 'Observe a tirinha a seguir.'),
          line(figure('Tirinha')) + text('', ...lines),
        ].join(''),
      );
    const alone = await over('1) O que a tirinha critica?', '____', '', '2) Dois?', '____');
    expect((await questionsOfWord(alone))[0]).toMatchObject({ hasFigure: true, isSure: true });
    const { file, words } = await change(alone, { take: [1] });
    expect([await figuresIn(file), words]).toEqual([
      [],
      ['ESCOLA', 'Boa leitura a todos.', '1) Dois?', '____'],
    ]);
    const shared = await over('1) Quem fala na tirinha?', '____', '', '2) E no texto?', '____');
    expect(await figuresIn((await change(shared, { take: [1] })).file)).toEqual(['Tirinha']);
    expect(await figuresIn((await change(shared, { take: [1, 2] })).file)).toEqual([]);
  });
  it('goes on after its ways to answer, with what more is to be done', async () => {
    const exam = await wordOf(
      [
        text('1) Qual é o maior?', 'a) Sol', 'b) Lua', 'Justifique sua resposta.', ''),
        text('Pinte o maior:') + line(figure('Astros')),
        text('', '2) Dois?', 'a) Sim', 'b) Não') + line(floating('Ao lado', -30, 40, 25)),
        text('', 'Boa prova!') + line(figure('Enfeite')),
      ].join(''),
    );
    const all = await questionsOfWord(exam);
    expect(all.map(({ lines, hasFigure, isSure }) => [lines.length, hasFigure, isSure])).toEqual([
      [5, true, true],
      [3, true, true],
    ]);
    expect(await figuresIn((await change(exam, { take: [2] })).file)).toEqual([
      'Astros',
      'Enfeite',
    ]);
  });
  it('is not sure beside a figure that may be of any of them, nor of two that seem to be one', async () => {
    const lost = await wordOf(
      [
        text('1) Um?', '____', '', 'A feira', 'Havia peixe e fruta.') + line(figure('Feira')),
        text('2) Dois?', '____', '', '3) Três?', 'a) x', 'b) y', 'E o rio?', 'a) z', 'b) w'),
      ].join(''),
    );
    expect((await questionsOfWord(lost)).map(({ isSure }) => isSure)).toEqual([
      false,
      false,
      false,
    ]);
  });
  it('is found in tables: one in each, one in each row, or one side by the other', async () => {
    const each = (number: number, worth: string, more = '') =>
      table([`Questão ${number} (${worth})`], [text('Quem?', '____') + more]) + text('');
    const tables = each(1, '2,0') + each(2, '3,0', line(figure('F'))) + each(3, '5,0');
    const apart = await change(await wordOf(tables + text('Valor total: 10 pontos')), {
      take: [2],
    });
    expect(apart.total).toEqual(['10', '7']);
    expect(await figuresIn(apart.file)).toEqual([]);
    expect(apart.words).toContain('Questão 2 (5,0)');

    const rows = await wordOf(table(['1', 'Quem foi?'], ['2', 'Onde foi?'], ['3', 'Por que foi?']));
    expect((await change(rows, { move: 3, before: 1 })).words).toEqual([
      ...['1', 'Por que foi?'],
      ...['2', 'Quem foi?'],
      ...['3', 'Onde foi?'],
    ]);
    const sides = await wordOf(
      table([text('1. Um?', 'a) Sim', '2. Dois?', 'a) Sim'), text('3. Três?', 'a) Sim')]),
    );
    // A cell is never left without a line.
    expect((await change(sides, { move: 3, before: 1 })).words).toEqual([
      ...['1. Três?', 'a) Sim'],
      ...['2. Um?', 'a) Sim'],
      ...['3. Dois?', 'a) Sim'],
    ]);
  });
  it('keeps what it says of another question, and what closes the page is of none', async () => {
    const exam = await wordOf(
      [
        text('Total de questões: 3', 'Cada questão vale 1,0', 'Valor: 3,0', '1) Some 2 e 3.'),
        text('Use o resultado na questão 2.', '____', '2) Dobre.', '____', '3) Leia a figura:'),
        line(figure('F')) + text('', 'Boa prova!', 'Assinatura: ________'),
      ].join(''),
    );
    expect((await questionsOfWord(exam)).map(({ lines }) => lines.length)).toEqual([3, 2, 1]);
    const { words, file, total } = await change(exam, { take: [3] });
    expect(words.slice(0, 5)).toEqual([
      'Total de questões: 3',
      'Cada questão vale 1,0',
      'Valor: 2,0',
      '1) Some 2 e 3.',
      'Use o resultado na questão 2.',
    ]);
    expect(words.slice(-2)).toEqual(['Boa prova!', 'Assinatura: ________']);
    expect([total, await figuresIn(file)]).toEqual([['3,0', '2,0'], []]);
  });
  it('is found inside what a control of the document wraps, which goes when it is empty', async () => {
    const wrapped = (...lines: readonly string[]) =>
      `<w:sdt><w:sdtPr><w:tag w:val="t"/></w:sdtPr><w:sdtContent>${text(...lines)}</w:sdtContent></w:sdt>`;
    const { words, file } = await change(
      await wordOf(
        text('1) Um?', '____') + wrapped('2) Dois?', '____') + wrapped('3) Três?') + text('____'),
      ),
      { take: [2] },
    );
    expect(words).toEqual(['1) Um?', '____', '2) Três?', '____']);
    expect((await partOf(file, DOCUMENT)).match(/<w:sdt>/gu)).toHaveLength(1);
  });
  it('ends where it is told to, when nothing in it tells', async () => {
    const open = await wordOf(
      text(
        '1) Leia.',
        'Um dia',
        'Choveu muito.',
        'A feira',
        'Havia peixe.',
        '2) Quem foi?',
        '____',
      ),
    );
    expect((await questionsOfWord(open)).map(({ isSure }) => isSure)).toEqual([false, true]);
    const made = await changeWord(
      open,
      [{ do: 'take', questions: ['1'] }],
      [{ first: '1', last: '3' }],
    );
    expect(await wordsIn(await (made as Changed).file.arrayBuffer())).toEqual([
      'A feira',
      'Havia peixe.',
      '1) Quem foi?',
      '____',
    ]);
  });
});

describe('the numbers of an exam', () => {
  it('are put in order where each is, each part by itself', async () => {
    const parts = await wordOf(
      [
        text('PARTE I', '1- Um?', '____', '2- Dois?', '____', '4- Quatro?', '____'),
        text('PARTE II', '1- Novo?', '____', '3- Três?', '____', '3- Outro?', '____'),
      ].join(''),
    );
    const { words, numbers, fresh } = await change(parts, 'number');
    expect(words.filter((one) => one !== '____')).toEqual([
      ...['PARTE I', '1- Um?', '2- Dois?', '3- Quatro?'],
      ...['PARTE II', '1- Novo?', '2- Três?', '3- Outro?'],
    ]);
    expect(numbers).toEqual([
      [4, 3],
      [3, 2],
    ]);
    expect(fresh).toEqual(['3- Quatro?', '2- Três?']);
    // The other part is as it was, with the number that is not there.
    const second = await change(parts, { take: [3.2] });
    expect(second.fresh).toEqual(['2- Três?']);
    const hole = await wordOf(
      text(
        'Leia antes de responder às questões 1 a 4.',
        '1- Um?',
        '____',
        '2- Dois?',
        '____',
      ).concat(text('4- Quatro?', '____')),
    );
    expect((await change(hole, 'number')).words[0]).toBe(
      'Leia antes de responder às questões 1 a 3.',
    );
  });
  it('of Word go on around the ones written by hand', async () => {
    const auto = ['Um?', 'Dois?', 'Três?'].map(
      (one) => listed(run(one), 1) + listed(run('Sim'), 1, 1) + listed(run('Não'), 1, 1),
    );
    const mixed = await wordOf(
      auto.join('') + text('4) Quatro?', '____', '5) Cinco?', '____', '', 'Ver a questão 3.'),
    );
    expect((await change(mixed, { move: 5, before: 2 })).words).toEqual([
      ...['1.Um?', 'a)Sim', 'b)Não', '2) Cinco?', '____'],
      ...['3.Dois?', 'a)Sim', 'b)Não', '4.Três?', 'a)Sim', 'b)Não'],
      ...['5) Quatro?', '____', 'Ver a questão 4.'],
    ]);
    // By itself, Word puts them right: there is nothing to write.
    expect((await change(mixed, { move: 3, before: 1 })).fresh).toEqual(['Ver a questão 1.']);
  });
  it('keep their zeros, from ten to nine too', async () => {
    const ten = Array.from({ length: 11 }, (_, at) => [
      `${String(at + 1).padStart(2, '0')}. Pergunta?`,
      '____',
    ]);
    const { words } = await change(await wordOf(text(...ten.flat())), { take: [1] });
    expect(words.filter((one) => one !== '____').slice(-3)).toEqual([
      '08. Pergunta?',
      '09. Pergunta?',
      '10. Pergunta?',
    ]);
  });
  it('do not come from what is numbered and is not a question', async () => {
    const other = await wordOf(
      [
        text(
          '7º ano A',
          '10:30 às 11:20',
          '1ª etapa',
          '1. Enumere:',
          '1- rio',
          '2- mar',
          '3- lago',
        ),
        text(
          '____',
          '2. Cite três:',
          '1- ______',
          '2- ______',
          '3- ______',
          '3. Calcule 3,5 + 2',
          '____',
        ),
      ].join(''),
    );
    const all = await questionsOfWord(other);
    expect(all.map(({ number, lines }) => [number, lines.length])).toEqual([
      [1, 5],
      [2, 4],
      [3, 2],
    ]);
    // With nowhere to answer on the sheet, it is the longest list.
    const notebook = await wordOf(
      text('1. Leia.', '2. Responda.', '', '1. O que é lead?', '2. Cite dois jornais.').concat(
        text('3. Explique a manchete.', 'Use exemplos.', '4. Escreva uma notícia.', '', 'Fim'),
      ),
    );
    expect((await questionsOfWord(notebook)).map(({ at, lines }) => [at, lines.length])).toEqual([
      ['4', 1],
      ['5', 1],
      ['6', 2],
      ['8', 1],
    ]);
  });
});

it.each([
  ['in the middle', ['1) Um?', '____', ''], [], 2],
  ['the first', [], [], 1],
  ['with nowhere to answer but in it', ['1) Um?', '____', ''], ['', '4) Mais?', '____'], 2],
])('a list with the sign of the questions is of the one that asks for it: %s', async (...given) => {
  const [, before, after, number] = given;
  const list = ['gato', 'cão', 'vaca'].map((one, at) => `${at + 1}) ${one}`);
  const exam = await wordOf(
    text(
      ...before,
      `${number}) Numere:`,
      ...list,
      '(  ) late',
      '(  ) mia',
      '',
      `${number + 1}) Seguinte?`,
      '____',
      ...after,
    ),
  );
  const { words } = await change(exam, { take: [number] });
  expect(words.join()).not.toMatch(/gato|vaca|late/u);
  expect(words).toContain(`${number}) Seguinte?`);
});
it('the page ends where it is cut, and a card without a title is not of the last question', async () => {
  const cut = text('1) Um?', '____', '', '2) Dois?', '____', '', '- - - - - - - - - - -').concat(
    text('Recebi a prova em ____/____/____'),
  );
  expect((await change(await wordOf(cut), { take: [2] })).words).toEqual([
    '1) Um?',
    '____',
    '- - - - - - - - - - -',
    'Recebi a prova em ____/____/____',
  ]);
  const bare = await wordOf(
    text('1) Um?', '____', '2) Dois?', '____', '3) Três?', '____', '').concat(
      table(['1', '2', '3'], ['', '', '']),
      text('Fim'),
    ),
  );
  for (const number of [1, 3]) {
    const { words, card: told } = await change(bare, { take: [number] });
    expect([words.slice(4), told]).toEqual([['1', '2', 'Fim'], 'right']);
  }
  const { words } = await change(bare, { take: [1, 2, 3, 3] });
  expect(words).toEqual(['Fim']);
});
it('what is in a question is not how many they are, and a total has no more decimals than it takes', async () => {
  const maths = await wordOf(
    text('1) Um?', '____', '2) Ana acertou 3 questões de 10. E errou?', '____', '3) Três?', '____'),
  );
  expect((await change(maths, { take: [1] })).words).toContain(
    '1) Ana acertou 3 questões de 10. E errou?',
  );
  const many = Array.from({ length: 25 }, (_, at) => [`${at + 1}) Pergunta?`, '____']).flat();
  const each = await wordOf(text('VALOR: 10,0', 'Cada questão vale 0,4', ...many));
  expect((await change(each, { take: [1] })).total).toEqual(['10,0', '9,6']);
});

describe('where the answers are marked', () => {
  const EIGHT = ['Um', 'Dois', 'Três', 'Quatro'].flatMap((one, at) => [
    `${at + 1}) ${one}?`,
    'a) Sim',
    'b) Não',
    '',
  ]);
  const after = async (card: string, asked: Asked) => {
    const { words, card: told } = await change(
      await wordOf(text(...EIGHT, 'GABARITO') + card),
      asked,
    );
    expect(told).toBe('right');
    return words.slice(words.indexOf('GABARITO') + 1).join(' ');
  };
  it.each([
    [
      'one in each row',
      table(['Nº', 'A', 'B'], ['01', 'x', ''], ['02', '', 'y'], ['03', 'z', ''], ['04', '', 'w']),
      'Nº A B 01 x 02 z 03 w',
      'Nº A B 01 w 02 x 03 y 04 z',
    ],
    [
      'two in each row',
      table(['1', 'A', '3', 'C'], ['2', 'B', '4', 'D']),
      '1 A 3 D 2 C',
      '1 D 3 B 2 A 4 C',
    ],
    [
      'with a row that is not full',
      table(['1', 'A', '4', 'D'], ['2', 'B', '', ''], ['3', 'C', '', '']),
      '1 A 2 C 3 D',
      '1 D 4 C 2 A 3 B',
    ],
    [
      'across, in two rows',
      table(['1', '2', '3'], ['A', 'B', 'C'], ['4', '', ''], ['D', '', '']),
      '1 2 3 A C D',
      '1 2 3 D A B 4 C',
    ],
    [
      'with the answer beside the number',
      table(['1 - A', '2 - B'], ['3 - C', '4 - D']),
      '1 - A 2 - C 3 - D',
      '1 - D 2 - A 3 - B 4 - C',
    ],
    ['in lines', text('1- A', '2- B', '3- C', '4- D'), '1- A 2- C 3- D', '1- D 2- A 3- B 4- C'],
  ])('%s', async (_, card, taken, moved) => {
    expect(await after(card, { take: [2] })).toBe(taken);
    expect(await after(card, { move: 4, before: 1 })).toBe(moved);
  });
  it('is told of when its places are not alike, and stays as it was', async () => {
    const odd = table(['1', 'A', 'x'], ['2', 'B'], ['3', 'C'], ['4', 'D']);
    const made = await change(await wordOf(text(...EIGHT, 'GABARITO') + odd), { take: [2] });
    expect(made.card).toBe('odd');
    expect(made.words.slice(-9)).toEqual(['1', 'A', 'x', '2', 'B', '3', 'C', '4', 'D']);
    expect(made.left).toEqual([]);
  });
  it('is not a table of a question, nor of other numbers', async () => {
    const sums = [
      text('1) Complete a tabela:'),
      table(['1', '2', '3'], ['10', '', '']),
      text('', '2) Dois?', '____', '', '3) Três?', '____', ''),
      table(['7', '8', '9'], ['x', 'y', 'z']),
    ].join('');
    const { card, words } = await change(await wordOf(sums), { take: [2] });
    expect(card).toBeNull();
    expect(words.slice(1, 5)).toEqual(['1', '2', '3', '10']);
  });
});

describe('what is said of the questions by their numbers', () => {
  const without = (...gone: readonly number[]) => {
    let number = 0;
    const now = new Map(
      Array.from({ length: 10 }, (_, at) => {
        const isGone = gone.includes(at + 1);
        if (!isGone) number += 1;
        return [at + 1, isGone ? null : number] as const;
      }),
    );
    return { now, count: [10, number] as const };
  };
  it.each([
    [2, 'Responda às questões de 5 a 8.', 'Responda às questões de 4 a 7.'],
    [5, 'Responda às questões de 05 a 08.', 'Responda às questões de 05 a 07.'],
    [9, 'RESPONDA ÀS QUESTÕES 9 E 10', 'RESPONDA À QUESTÃO 9'],
    [5, 'Nas questões de 5 a 6, marque', 'Na questão 5, marque'],
    [2, 'as questões 1, 2 e 3 (texto)', 'as questões 1 e 2 (texto)'],
    [1, 'Nas questões nº 4, 5 e 6, marque', 'Nas questões nº 3, 4 e 5, marque'],
    [1, '(Questão 5 – 1,0 ponto)', '(Questão 4 – 1,0 ponto)'],
    [1, 'A prova tem 10 (dez) questões e vale 10,0', 'A prova tem 9 (nove) questões e vale 10,0'],
    [1, 'São Dez questões, 5 questões objetivas', 'São nove questões, 5 questões objetivas'],
    [4, 'da questão 7 à 9, e a questão 25', 'da questão 6 à 8, e a questão 25'],
    [1, 'Há 5 pessoas e 8 gatos na questão', 'Há 5 pessoas e 8 gatos na questão'],
  ])('without the %i: %s', (gone, before, after) => {
    expect(toldAgain(before, without(gone))).toEqual({ text: after, lost: false });
  });
  it('is told when it is of none that is there', () => {
    expect(toldAgain('Veja a questão 3.', without(3))).toEqual({
      text: 'Veja a questão 3.',
      lost: true,
    });
  });
});

describe('what is over an exam', () => {
  const BOX = line(
    box(
      text(
        'ESCOLA DO MODELO',
        'DISCENTE: ______________ TURMA: 7º A',
        'VALOR: 10,0   DATA: ___/___/____',
      ),
    ),
  );
  const after = async (file: ArrayBuffer, ...orders: readonly WordOrderV1[]) => {
    const made = await changeWord(file, orders);
    if (typeof made === 'string') throw new Error(made);
    const next = await made.file.arrayBuffer();
    many += 1;
    keep(`cabecalho-${many}-antes.docx`, file);
    keep(`cabecalho-${many}.docx`, next);
    expect(await faultsIn(next)).toEqual([]);
    const again = await (await goBack(next, made.back))!.arrayBuffer();
    for (const name of [DOCUMENT, 'word/header1.xml', 'word/settings.xml', 'docProps/core.xml'])
      if (filesIn(file).some((one) => one.name === name))
        expect(await partOf(again, name)).toBe(await partOf(file, name));
    expect(
      filesIn(again)
        .map(({ name }) => name)
        .sort(),
    ).toEqual(
      filesIn(file)
        .map(({ name }) => name)
        .sort(),
    );
    return { file: next, cleaned: made.cleaned };
  };
  const set = (name: 'class' | 'worth' | 'date', value: string): WordOrderV1 => ({
    do: 'head',
    name,
    value,
  });
  it('is written in both of the ways a box of text is, and in nothing else', async () => {
    const before = await wordOf(BOX + text('', '1) Um? Valor: 2,0', '____'));
    expect(await headOfWord(before)).toEqual([
      { name: 'student', value: '', isMerged: false },
      { name: 'class', value: '7º A', isMerged: false },
      { name: 'worth', value: '10,0', isMerged: false },
      { name: 'date', value: '', isMerged: false },
    ]);
    const { file } = await after(
      before,
      set('class', '8º B'),
      set('worth', '12,0'),
      set('date', '15/03/2027'),
    );
    const lines = ['DISCENTE: ______________ TURMA: 8º B', 'VALOR: 12,0   DATA: 15/03/2027'];
    expect((await newIn(before, file)).slice(-4)).toEqual([...lines, ...lines]);
    expect(await wordsIn(file)).toContain('1) Um? Valor: 2,0');
    expect(await changeWord(await wordOf(text('1) Um?')), [set('class', '8º B')])).toBe('gone');
  });
  it.each([
    ['beside it, without a space', text('TURMA:', '1) Um?'), 'TURMA: 8º B'],
    ['in the next cell', table(['TURMA', 'x'], ['Turma:', '7º A']) + text('1) Um?'), '8º B'],
    [
      'with more in its name',
      text('Turma da prova » 7º A\tData:', '1) Um?'),
      'Turma da prova » 8º B\tData:',
    ],
  ])('%s', async (_, body, words) => {
    const { file } = await after(await wordOf(body), set('class', '8º B'));
    expect(await wordsIn(file)).toContain(words);
  });
  it('is written at the top of every page too, by its name or line by line', async () => {
    const before = await wordOf(text('1) Um?', '____'), {
      parts: ofMerge(text('Turma: 7º A', 'Prova'), ''),
    });
    const { file } = await after(before, set('class', '8º B'));
    expect(await linesOfHeads(file)).toEqual([
      ['header1.1', 'Turma: 8º B'],
      ['header1.2', 'Prova'],
    ]);
    const made = (await editPages(before, [
      { at: 'header1.2', text: 'Prova final', after: false },
      { at: 'header1.2', text: '2º trimestre', after: true },
    ])) as Blob;
    const next = await made.arrayBuffer();
    expect((await linesOfHeads(next)).map(([, words]) => words)).toEqual([
      'Turma: 7º A',
      'Prova final',
      '2º trimestre',
    ]);
    expect(await partOf(next, DOCUMENT)).toBe(await partOf(before, DOCUMENT));
  });

  /** Nobody has this name. */
  const NAME = 'FULANA DE TESTE';
  const MERGED = [
    line(
      box(
        line(
          run('DISCENTE: ', BOLD) +
            merged('DISCENTE', NAME, '<w:i/>') +
            run('   TURMA: ') +
            merged('TURMA', '7º A'),
        ) + text('VALOR: 10,0'),
      ),
    ),
    text('', `1) Um?`, '____'),
  ].join('');
  const holding = async (file: ArrayBuffer) => {
    const parts = await Promise.all(
      filesIn(file).map(async ({ name, text: read }) =>
        (await read()).includes(NAME) ? [name] : [],
      ),
    );
    return parts.flat();
  };
  it('keeps nothing of a student for somebody else, also where nobody sees it', async () => {
    const before = await wordOf(MERGED, {
      parts: ofMerge(line(run('Aluno: ') + merged('NOME', NAME)), NAME),
    });
    expect(await holding(before)).toEqual([
      'word/header1.xml',
      'docProps/core.xml',
      'docProps/app.xml',
      'docProps/thumbnail.xml',
      DOCUMENT,
    ]);
    expect(await headOfWord(before)).toContainEqual({
      name: 'class',
      value: '7º A',
      isMerged: true,
    });
    const { file, cleaned } = await after(before, { do: 'clean' });
    expect(await holding(file)).toEqual([]);
    expect(cleaned).toBe(5);
    expect((await wordsIn(file))[0]).toBe(`DISCENTE: ${'_'.repeat(30)}   TURMA: ${'_'.repeat(6)}`);
    const xml = await partOf(file, DOCUMENT);
    expect(xml).not.toMatch(/fldChar|instrText/u);
    expect(xml).toContain('<w:rPr><w:i/></w:rPr><w:t xml:space="preserve">____');
    // The list goes, with what links to it, and what is of the school stays.
    expect(await partOf(file, 'word/settings.xml')).not.toContain('mailMerge');
    expect(await partOf(file, 'word/settings.xml')).toContain('defaultTabStop');
    expect(await partOf(file, 'word/_rels/settings.xml.rels')).toMatch(
      /^(?!.*turma\.xlsx).*Modelo\.dotx/su,
    );
    expect(await partOf(file, 'docProps/core.xml')).toContain('Professor Modelo');
    expect(filesIn(file).map(({ name }) => name)).not.toContain('word/recipientData.xml');
  });
  it('has a class written over the one of the list, which is a field no more', async () => {
    const { file } = await after(await wordOf(MERGED), set('class', '8º B'));
    expect((await wordsIn(file))[0]).toBe(`DISCENTE: ${NAME}   TURMA: 8º B`);
    const xml = await partOf(file, DOCUMENT);
    expect(xml.match(/MERGEFIELD \w+/gu)).toEqual(['MERGEFIELD DISCENTE', 'MERGEFIELD DISCENTE']);
  });
  it.each([
    ['TURMA: 7º A Nº: ____ NOTA: ____', 'TURMA: 8º B Nº: ____ NOTA: ____'],
    ['TURMA: 7º A DATA: ___/___', 'TURMA: 8º B DATA: ___/___'],
    ['Turma: 7º A 1º Bimestre: ok', 'Turma: 8º B 1º Bimestre: ok'],
    ['Turma: 7º A Nota final: ____', 'Turma: 8º B Nota final: ____'],
  ])('leaves what has a name of its own: %s', async (before, words) => {
    const { file } = await after(await wordOf(text(before, '1) Um?')), set('class', '8º B'));
    expect((await wordsIn(file))[0]).toBe(words);
  });
  it('is not written over the cell beside it that has another name', async () => {
    const before = await wordOf(table(['Turma:', 'Bimestre: 1º'], ['NOTA', '9']) + text('1) Um?'));
    const { file } = await after(before, set('class', '8º B'));
    expect((await wordsIn(file)).slice(0, 2)).toEqual(['Turma: 8º B', 'Bimestre: 1º']);
  });
  const BLANK = '_'.repeat(30);
  it.each([
    [
      'each of them in a line',
      text(`Nome: ${NAME}   Nome: ${NAME}`, `Nome: ____  Aluno: ${NAME} Nº: 12`),
      [`Nome: ${BLANK}   Nome: ${BLANK}`, `Nome: ____  Aluno: ${BLANK} Nº: 12`],
    ],
    ['by its longer name', text(`Nome completo: ${NAME}`), [`Nome completo: ${BLANK}`]],
    ['in a cell, without a sign', table(['NOME', NAME]), ['NOME', BLANK]],
    [
      'and not of the school, nor of who is greeted',
      text('Nome da escola: Modelo', 'Nome do professor: Modelo', 'Caro(a) aluno(a): leia.'),
      ['Nome da escola: Modelo', 'Nome do professor: Modelo', 'Caro(a) aluno(a): leia.'],
    ],
  ])('has no name of a student: %s', async (_, body, words) => {
    const { file } = await after(await wordOf(body + text('1) Um?')), { do: 'clean' });
    expect([await holding(file), (await wordsIn(file)).slice(0, -1)]).toEqual([[], words]);
  });
  it('has none in what was taken out of it, in its other copy nor in its own properties', async () => {
    const gone = `<w:del w:id="9" w:author="x"><w:r><w:delText>${NAME}</w:delText></w:r></w:del>`;
    const field = merged('NOME', 'x').replace('<w:r><w:fldChar w:fldCharType="end"/>', `${gone}$&`);
    const custom =
      '<Properties xmlns:vt="t"><property name="Aluno"><vt:lpwstr>' +
      `${NAME}</vt:lpwstr></property></Properties>`;
    const inBox = text(`Nome: ${NAME}`, '1) Um?', '____', '2) Dois?', '____');
    const before = await wordOf(
      line(run('Nome: ') + gone) + line(run('Mãe: ') + field) + line(box(inBox, 60)),
      { parts: { 'docProps/custom.xml': custom } },
    );
    const second = (await questionsOfWord(before)).find(({ number }) => number === 2)!.at;
    const { file } = await after(before, { do: 'take', questions: [second] }, { do: 'clean' });
    expect(await holding(file)).toEqual([]);
    // What went out of the box went out of both of its copies.
    expect(await partOf(file, DOCUMENT)).not.toContain('Dois?');
  });
  it('has none in a field that is worked out from another one of the list', async () => {
    const mark = (kind: string) => `<w:r><w:fldChar w:fldCharType="${kind}"/></w:r>`;
    const code = (words: string) => `<w:r><w:instrText>${words}</w:instrText></w:r>`;
    const inside = [
      ...[mark('begin'), code(' IF '), merged('NOME', NAME), code(' = "" "" "')],
      ...[merged('NOME', NAME), code('" '), mark('separate'), run(NAME), mark('end')],
    ].join('');
    const page = `${mark('begin')}${code(' PAGE ')}${mark('separate')}${run('1')}${mark('end')}`;
    const { file } = await after(
      await wordOf(line(run('Para: ') + inside) + line(run('Página ') + page) + text('1) Um?')),
      { do: 'clean' },
    );
    expect(await holding(file)).toEqual([]);
    expect(await wordsIn(file)).toEqual([`Para: ${BLANK}`, 'Página 1', '1) Um?']);
    expect((await partOf(file, DOCUMENT)).match(/instrText>([^<]+)/gu)).toEqual([
      'instrText> PAGE ',
    ]);
  });
  it('has no name that was written by hand either', async () => {
    const byHand = text(
      `Nome: ${NAME}   Turma: 7º A`,
      'Professor: Modelo',
      '1) Quem é o aluno: ele?',
      '____',
    );
    const { file, cleaned } = await after(await wordOf(byHand), { do: 'clean' });
    expect([await holding(file), cleaned]).toEqual([[], 1]);
    expect(await wordsIn(file)).toEqual([
      `Nome: ${'_'.repeat(30)}   Turma: 7º A`,
      'Professor: Modelo',
      '1) Quem é o aluno: ele?',
      '____',
    ]);
  });
});

/** Does it, and proves that Word opens it and that there is a way back. */
async function does(file: ArrayBuffer, ...orders: readonly WordOrderV1[]): Promise<ArrayBuffer> {
  const made = await changeWord(file, orders);
  if (typeof made === 'string') throw new Error(made);
  const next = await made.file.arrayBuffer();
  many += 1;
  keep(`feito-${many}-antes.docx`, file);
  keep(`feito-${many}.docx`, next);
  expect(await faultsIn(next)).toEqual([]);
  const again = await (await goBack(next, made.back))!.arrayBuffer();
  for (const name of [DOCUMENT, 'word/numbering.xml'])
    expect(await partOf(again, name)).toBe(await partOf(file, name));
  return next;
}

describe('a figure', () => {
  const exam = () =>
    wordOf(
      [
        line(box(text('TURMA: 7º A'))),
        text('1) Veja a tirinha:'),
        line(figure('Tirinha', 60, 30), '<w:jc w:val="right"/>'),
        text('____', '', '2) O que pesa mais?'),
        line(run('a) O gato') + floating('Balança', 3, 40, 20)),
        text('b) O rio', '', '3) Fim?', '____'),
      ].join(''),
    );
  /** The words and the figures, in their order. */
  const seen = async (file: ArrayBuffer) =>
    [
      ...(await partOf(file, DOCUMENT)).matchAll(
        /preserve">([^<]+)<|name="((?!Caixa|f\.png)[^"]+)"/gu,
      ),
    ]
      .map(([, words, name]) => words ?? `[${name}]`)
      .filter((one) => !/TURMA|____/u.test(one))
      .join(' ');
  const place = async (file: ArrayBuffer, words: string) =>
    (await linesOfPages(file)).find(([, said]) => said.includes(words))![0];
  it('is known with its size and its question', async () => {
    expect(await figuresOfWord(await exam())).toEqual([
      { figure: 1, at: '4', question: '3', name: 'Tirinha', wide: 60, tall: 30, isBeside: false },
      { figure: 2, at: '8', question: '7', name: 'Balança', wide: 40, tall: 20, isBeside: true },
    ]);
  });
  it('goes out, with its line when there is nothing else in it', async () => {
    const before = await exam();
    const after = await does(
      before,
      { do: 'take-figure', figure: 1 },
      { do: 'take-figure', figure: 2 },
    );
    expect(await seen(after)).toBe(
      '1) Veja a tirinha: 2) O que pesa mais? a) O gato b) O rio 3) Fim?',
    );
    const many = async (file: ArrayBuffer) =>
      (await partOf(file, DOCUMENT)).match(/<w:p[ >]/gu)!.length;
    expect(await many(after)).toBe((await many(before)) - 1);
    const again = [{ do: 'take-figure', figure: 1 }] as const;
    expect(await changeWord(after, again)).toBe('gone');
  });
  it('goes to another line, under it, over it or beside its words', async () => {
    const before = await exam();
    const end = await place(before, '3) Fim?');
    const under = await does(before, { do: 'put-figure', figure: 1, to: 'after', of: end });
    expect(await seen(under)).toBe(
      '1) Veja a tirinha: 2) O que pesa mais? a) O gato [Balança] b) O rio 3) Fim? [Tirinha]',
    );
    // As it was, at the right.
    expect(await partOf(under, DOCUMENT)).toMatch(
      /Fim\?<\/w:t><\/w:r><\/w:p><w:p><w:pPr><w:jc w:val="right"/u,
    );
    const beside = await does(before, {
      do: 'put-figure',
      figure: 1,
      to: 'beside',
      of: end,
      side: 'left',
    });
    expect(await seen(beside)).toMatch(/b\) O rio \[Tirinha\] 3\) Fim\?$/u);
    expect((await figuresOfWord(beside)).map(({ isBeside, wide }) => [isBeside, wide])).toEqual([
      [true, 40],
      [true, 60],
    ]);
    const over = await does(before, { do: 'put-figure', figure: 2, to: 'before', of: end });
    expect(await seen(over)).toMatch(/b\) O rio \[Balança\] 3\) Fim\?$/u);
    expect((await figuresOfWord(over))[1]).toMatchObject({ isBeside: false, wide: 40, tall: 20 });
  });
  it('is changed once in a box of text, which stays as it is, and is not put in itself', async () => {
    const boxed = await wordOf(
      line(box(text('Veja:') + line(figure('Selo', 20, 10)), 60)) + text('Fim'),
    );
    const after = await does(boxed, { do: 'size-figure', figure: 1, by: 1.5 });
    expect((await figuresOfWord(after))[0]).toMatchObject({ wide: 30, tall: 15 });
    expect(await partOf(after, DOCUMENT)).toContain(`<wp:extent cx="${160 * 36_000}"`);
  });
  it('is made larger and smaller with its shape, and no wider than the words', async () => {
    const before = await exam();
    const sizes = async (figure: number, by: number) => {
      const after = await does(before, { do: 'size-figure', figure, by });
      const { wide, tall } = (await figuresOfWord(after))[figure - 1]!;
      const [, cx, cy] = [
        ...(await partOf(after, DOCUMENT)).matchAll(/<a:ext cx="(\d+)" cy="(\d+)"/gu),
      ][figure]!;
      expect([Math.round(Number(cx) / 36_000), Math.round(Number(cy) / 36_000)]).toEqual([
        wide,
        tall,
      ]);
      return [wide, tall];
    };
    expect(await sizes(1, 1.5)).toEqual([90, 45]);
    expect(await sizes(2, 0.5)).toEqual([20, 10]);
    expect(await sizes(1, 10)).toEqual([170, 85]);
    expect(await sizes(1, 0.001)).toEqual([5, 3]);
  });
});

describe('how it looks', () => {
  const xmlOf = (file: ArrayBuffer) => partOf(file, DOCUMENT);
  /** How each piece of the words looks. */
  const looksIn = async (file: ArrayBuffer) =>
    [...(await xmlOf(file)).matchAll(/<w:r>(?:<w:rPr>(.*?)<\/w:rPr>)?<w:t[^>]*>([^<]*)</gu)]
      .filter(([, , words]) => words)
      .map(
        ([, looks = '', words]) =>
          `${words}{${looks.replaceAll(/<w:|\/>/gu, '').replaceAll('"', '')}}`,
      );
  it('changes only in the words that were said, and how they looked stays', async () => {
    const before = await wordOf(
      line(run('O gato ', '<w:i/>') + run('preto dorme', '<w:sz w:val="28"/>')),
    );
    const after = await does(before, {
      do: 'dress',
      lines: ['1'],
      words: 'gato preto',
      looks: { bold: true, color: 'FF0000' },
    });
    expect(await looksIn(after)).toEqual([
      'O {i}',
      'gato {b}{bCs}{i}{color w:val=FF0000}'.replaceAll('}{', ''),
      'preto{b}{bCs}{color w:val=FF0000}{sz w:val=28}'.replaceAll('}{', ''),
      ' dorme{sz w:val=28}',
    ]);
    const nothing = { do: 'dress', lines: ['1'], words: 'cão', looks: { bold: true } } as const;
    expect(await changeWord(before, [nothing])).toBe('gone');
  });
  it('is larger than each of them was, by its style too, with the number that Word draws', async () => {
    const before = await wordOf(listed(run('Um ', '<w:sz w:val="20"/>') + run('dois'), 1));
    const after = await does(before, { do: 'dress', lines: ['1'], looks: { larger: 2 } });
    expect(await looksIn(after)).toEqual([
      'Um {sz w:val=24szCs w:val=24}',
      'dois{sz w:val=28szCs w:val=28}',
    ]);
    expect(await xmlOf(after)).toMatch(/<\/w:numPr><w:rPr><w:sz w:val="28"\/>/u);
    const plain = await does(after, {
      do: 'dress',
      lines: ['1'],
      looks: { size: 12, bold: false, italic: true, underline: true, color: null },
    });
    expect((await looksIn(plain))[0]).toBe(
      'Um {b w:val=0bCs w:val=0iiCscolor w:val=autosz w:val=24szCs w:val=24u w:val=single}',
    );
  });
  it('grows in a box of text only as much as fits in it, the same in both of its copies', async () => {
    const title = 'I ATIVIDADE DE ARTE DO II TRIMESTRE - 6º ANO';
    const grown = async (tall: number, looks: WordLooksV1, more = '') => {
      const before = await wordOf(line(box(line(run(title, '<w:sz w:val="28"/>')), tall)) + more);
      const made = await changeWord(before, [{ do: 'dress', lines: ['2'], looks }]);
      if (typeof made === 'string') throw new Error(made);
      const xml = await xmlOf(await made.file.arrayBuffer());
      const sizes = [...xml.matchAll(/<w:sz w:val="(\d+)"\/>(?:<w:szCs[^>]*>)?<\/w:rPr><w:t/gu)];
      return [made.fit, ...sizes.map(([, half]) => Number(half) / 2)];
    };
    // 160 mm wide: in one line up to 15 points, and the second line has no room.
    const [fit, one, other] = await grown(10, { larger: 6, color: 'FF0000' });
    expect([fit, one]).toEqual(['some', other]);
    expect(one).toBeGreaterThan(14);
    expect(one).toBeLessThan(20);
    expect(await grown(10, { size: 30 })).toEqual([fit, one, other]);
    // With room for it, it is as it was asked; and with none it stays, and so it does when it is made smaller.
    expect(await grown(40, { larger: 6 })).toEqual(['all', 20, 20]);
    expect(await grown(5, { larger: 6 })).toEqual(['none', 14, 14]);
    expect(await grown(5, { larger: -2 })).toEqual(['all', 12, 12]);
  });
  it('goes to a side, with room around it, and to another page and back', async () => {
    const before = await wordOf(
      line(run('Prova'), '<w:spacing w:before="40" w:beforeAutospacing="1"/>') +
        line('<w:r><w:br w:type="page"/></w:r>') +
        text('1) Um?'),
    );
    const after = await does(
      before,
      { do: 'dress', lines: ['1'], looks: { align: 'center', under: 6, tall: 1.5 } },
      { do: 'dress', lines: ['3'], looks: { isOnNewPage: false } },
    );
    expect(await xmlOf(after)).toContain(
      '<w:pPr><w:spacing w:before="40" w:after="120" w:line="360" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr>',
    );
    expect(await xmlOf(after)).not.toContain('w:type="page"');
    const again = await does(after, { do: 'dress', lines: ['2'], looks: { isOnNewPage: true } });
    expect(await xmlOf(again)).toContain('<w:pPr><w:pageBreakBefore/></w:pPr>');
  });
  it('keeps a figure that is over it when it is not on a new page any more', async () => {
    const paper = '<w:r><w:br w:type="page"/></w:r>';
    const before = await wordOf(
      text('1) Um?', '____') + line(figure('Mapa') + paper) + text('2) Dois?', '____'),
    );
    const after = await does(before, { do: 'dress', lines: ['4'], looks: { isOnNewPage: false } });
    expect(await figuresIn(after)).toEqual(['Mapa']);
    expect(await xmlOf(after)).not.toContain('w:type="page"');
  });
  it('is a list that Word marks, without what marked it by hand, and is not one any more', async () => {
    const before = await wordOf(
      text('Materiais:', '- lápis', '- papel', '1) Um?', 'a) sim', 'b) não'),
    );
    const after = await does(
      before,
      { do: 'list', lines: ['2', '3'], kind: 'bullet' },
      { do: 'list', lines: ['5', '6'], kind: 'letter' },
    );
    expect(await wordsIn(after)).toEqual([
      'Materiais:',
      'lápis',
      'papel',
      '1) Um?',
      'a)sim',
      'b)não',
    ]);
    const plain = await does(after, { do: 'list', lines: ['5', '6'], kind: null });
    expect((await wordsIn(plain)).slice(-2)).toEqual(['sim', 'não']);
  });
  it('has its first list in a document that never had one', async () => {
    const whole = await wordOf(text('- lápis'));
    const less = async (name: string, way: RegExp) => (await partOf(whole, name)).replace(way, '');
    const before = await (
      await withParts(
        whole,
        new Map([
          ['word/numbering.xml', null],
          [
            '[Content_Types].xml',
            await less('[Content_Types].xml', /<Override PartName="\/word\/numbering[^>]*>/u),
          ],
          [
            'word/_rels/document.xml.rels',
            await less('word/_rels/document.xml.rels', /<Relationship Id="rId2"[^>]*>/u),
          ],
        ]),
      )
    ).arrayBuffer();
    const made = (await changeWord(before, [
      { do: 'list', lines: ['1'], kind: 'number' },
    ])) as Changed;
    const after = await made.file.arrayBuffer();
    expect(await faultsIn(after)).toEqual([]);
    expect(await wordsIn(after)).toEqual(['1.lápis']);
    const both = (await changeWord(before, [
      { do: 'list', lines: ['1'], kind: 'number' },
      { do: 'clean' },
    ])) as Changed;
    expect(await partOf(await both.file.arrayBuffer(), '[Content_Types].xml')).toContain(
      'PartName="/word/numbering.xml"',
    );
    const names = (file: ArrayBuffer) => filesIn(file).map(({ name }) => name);
    expect(names(await (await goBack(after, made.back))!.arrayBuffer())).toEqual(names(before));
  });
  it('has more lines to write on, or fewer, as the ones there are', async () => {
    const before = await wordOf(
      text('1) Um?', '________', '', '2) Dois?', 'Fim?', '3) Três?', 'a) sim'),
    );
    const shape = async (...orders: readonly WordOrderV1[]) => {
      const words = await wordsIn(await does(before, ...orders));
      return words.map((one) => (/^_+$/u.test(one) ? '_' : one.slice(0, 2))).join(' ');
    };
    expect(await shape({ do: 'rule', question: '1', more: 2 })).toBe('1) _ _ _ 2) Fi 3) a)');
    expect(await shape({ do: 'rule', question: '4', more: 1 })).toBe('1) _ 2) Fi _ 3) a)');
    expect(await shape({ do: 'rule', question: '1', more: -3 })).toBe('1) 2) Fi 3) a)');
    // In a table they stay in the cell of the question.
    const rows = await wordOf(table(['1', 'Quem foi?'], ['2', 'Onde foi?']) + text('Fim'));
    const inCell = await does(rows, { do: 'rule', question: '1', more: 1 });
    expect(
      (await xmlOf(inCell)).match(/Quem foi\?<\/w:t><\/w:r><\/w:p><w:p>.*?<\/w:tc>/u)?.[0],
    ).toContain('underscore');
    // With none to look as, they are as wide as the words.
    const bare = await does(await wordOf(text('1) Um?', '2) Dois?')), {
      do: 'rule',
      question: '1',
      more: 2,
    });
    expect((await xmlOf(bare)).match(/w:leader="underscore" w:pos="9638"/gu)).toHaveLength(2);
    expect((await questionsOfWord(bare)).map(({ isSure }) => isSure)).toEqual([true, true]);
  });
  it('has no figure, and no way to answer, taken for a line to write on', async () => {
    const held = await wordOf(
      text('1) Veja.') + line(run('________') + floating('Mapa')) + text('', '2) Fim?', '____'),
    );
    for (const more of [1, -1])
      expect(await figuresIn(await does(held, { do: 'rule', question: '1', more }))).toEqual([
        'Mapa',
      ]);
    const ways = await wordOf(
      text('1) Qual?') + listed(figure('A'), 4) + listed(figure('B'), 4) + text('2) Fim?', '____'),
    );
    for (const more of [2, -1])
      expect(await figuresIn(await does(ways, { do: 'rule', question: '1', more }))).toEqual([
        'A',
        'B',
      ]);
    const drawn = await wordOf(text('1) Um?') + line(drawnLine('Linha', 150)) + text('2) Fim?'));
    expect(await figuresIn(await does(drawn, { do: 'rule', question: '1', more: 2 }))).toHaveLength(
      3,
    );
  });
  it('is in two columns from the first question on, and in one again', async () => {
    const before = await wordOf(text('ESCOLA', 'Prova', '1) Um?', '____', '2) Dois?', '____'));
    const two = await does(before, { do: 'columns', many: 2 });
    const columns = async (file: ArrayBuffer) =>
      [...(await xmlOf(file)).matchAll(/<w:cols w:num="(\d)"|Prova|Um\?/gu)].map(
        ([all, many]) => many ?? all,
      );
    expect(await columns(two)).toEqual(['Prova', '1', 'Um?', '2']);
    expect(await columns(await does(two, { do: 'columns', many: 1 }))).toEqual([
      'Prova',
      '1',
      'Um?',
      '1',
    ]);
    const boxed = await wordOf(text('Prova') + table(['1', 'Quem?'], ['2', 'Onde?']) + text('Fim'));
    expect(await columns(await does(boxed, { do: 'columns', many: 2 }))).toEqual([
      'Prova',
      '1',
      '2',
    ]);
    // What is wider than a column is as wide as it is.
    const wide = await wordOf(
      [text('Prova', '1) Um?'), line(figure('Mapa', 160, 80)), table(['a', 'b'], ['', ''])].join(
        '',
      ),
    );
    const narrow = await does(wide, { do: 'columns', many: 2 });
    expect((await figuresOfWord(narrow))[0]).toMatchObject({ wide: 79, tall: 39 });
    expect((await xmlOf(narrow)).match(/<w:gridCol w:w="2233"/gu)).toHaveLength(2);
    // Beside the words, it leaves them room; over the first question, all is as it was.
    const sides = await wordOf(
      line(run('ESCOLA') + floating('Faixa', 0, 150, 20)).concat(
        text('1) Um?'),
        line(run('a) Sim') + floating('Mapa', 0, 70, 35)),
      ),
    );
    expect(
      (await figuresOfWord(await does(sides, { do: 'columns', many: 2 }))).map(({ wide }) => wide),
    ).toEqual([150, 43]);
    const school = await wordOf(table(['ESCOLA', 'Turma: 7A']) + text('1) Um?', '____'));
    expect(await columns(await does(school, { do: 'columns', many: 2 }))).toEqual([
      '1',
      'Um?',
      '2',
    ]);
    const edges = await does(before, { do: 'edges', edges: { left: 10, right: 10 } });
    expect(await xmlOf(edges)).toMatch(
      /<w:pgMar w:top="850" w:right="567" w:bottom="850" w:left="567" w:header="708"/u,
    );
  });
});

describe('a table', () => {
  const rowsIn = async (file: ArrayBuffer) =>
    [...(await partOf(file, DOCUMENT)).matchAll(/<w:tr>.*?<\/w:tr>/gsu)].map(([row]) =>
      [...row.matchAll(/<w:tc>.*?<\/w:tc>/gsu)]
        .map(
          ([cell]) =>
            [...cell.matchAll(/preserve">([^<]*)</gu)].map(([, words]) => words).join('') || '·',
        )
        .join(' '),
    );
  const change = async (
    before: ArrayBuffer,
    at: string,
    what: 'row' | 'column',
    to: 'before' | 'after' | 'out',
  ) => {
    const after = await does(before, { do: 'table', at, what, to });
    const wide = [...(await partOf(after, DOCUMENT)).matchAll(/<w:gridCol w:w="(\d+)"/gu)];
    if (wide.length)
      expect(wide.reduce((sum, [, one]) => sum + Number(one), 0)).toBeCloseTo(9000, -1);
    return rowsIn(after);
  };
  it('has one more row or column, beside a cell, or one less', async () => {
    const before = await wordOf(table(['Verbos'], ['a', 'b', 'c'], ['d', 'e', 'f']) + text('Fim'));
    expect(await change(before, '3', 'row', 'after')).toEqual([
      'Verbos',
      'a b c',
      '· · ·',
      'd e f',
    ]);
    expect(await change(before, '3', 'row', 'before')).toEqual([
      'Verbos',
      '· · ·',
      'a b c',
      'd e f',
    ]);
    expect(await change(before, '3', 'row', 'out')).toEqual(['Verbos', 'd e f']);
    expect(await change(before, '3', 'column', 'after')).toEqual(['Verbos', 'a b · c', 'd e · f']);
    expect(await change(before, '2', 'column', 'before')).toEqual([
      '· Verbos',
      '· a b c',
      '· d e f',
    ]);
    expect(await change(before, '3', 'column', 'out')).toEqual(['Verbos', 'a c', 'd f']);
    const none = { do: 'table', at: '8', what: 'row', to: 'out' } as const;
    expect(await changeWord(before, [none])).toBe('gone');
  });
  it('has a blank line, and no table, in the new cell beside one with a table in it', async () => {
    const nested = await wordOf(table([`${table(['x', 'y'])}<w:p/>`, 'b']) + text('Fim'));
    const after = await does(nested, { do: 'table', at: '4', what: 'row', to: 'after' });
    expect((await partOf(after, DOCUMENT)).match(/<w:tbl>/gu)).toHaveLength(2);
  });
  it('goes out with its last row, and cells that are one over some rows go on so', async () => {
    const one = await wordOf(table(['a', 'b']) + text('Fim'));
    expect(await change(one, '1', 'row', 'out')).toEqual([]);
    const merged = (words: string, merge: string) =>
      `<w:tc><w:tcPr><w:tcW w:w="4500" w:type="dxa"/><w:vMerge${merge}/></w:tcPr>${text(words)}</w:tc>`;
    const cell = (words: string) =>
      `<w:tc><w:tcPr><w:tcW w:w="4500" w:type="dxa"/></w:tcPr>${text(words)}</w:tc>`;
    const grid = '<w:tblPr/><w:tblGrid><w:gridCol w:w="4500"/><w:gridCol w:w="4500"/></w:tblGrid>';
    const joined = await wordOf(
      `<w:tbl>${grid}<w:tr>${merged('Dia', ' w:val="restart"')}${cell('a')}</w:tr><w:tr>${merged('', '')}${cell('b')}</w:tr></w:tbl>${text('Fim')}`,
    );
    const merges = async (at: string, to: 'after' | 'out') => {
      const after = await does(joined, { do: 'table', at, what: 'row', to });
      return [...(await partOf(after, DOCUMENT)).matchAll(/<w:vMerge(?: w:val="(\w+)")?\/>/gu)].map(
        ([, how]) => how ?? 'continue',
      );
    };
    expect(await merges('2', 'after')).toEqual(['restart', 'continue', 'continue']);
    expect(await merges('4', 'after')).toEqual(['restart', 'continue']);
    expect(await merges('2', 'out')).toEqual(['restart']);
  });
});

it('a box of text says the same in the two ways it is written', async () => {
  const file = await wordOf(line(box(text('TURMA: 7º A', 'VALOR: 10,0'))));
  const at = (await linesOfPages(file)).find(([, words]) => words.startsWith('TURMA'))![0];
  const made = (await editPages(file, [
    { at, text: 'TURMA: 8º B', after: false },
    { at, text: 'DATA: 15/03', after: true },
  ])) as Blob;
  const xml = await partOf(await made.arrayBuffer(), DOCUMENT);
  expect([xml.match(/8º/gu), xml.match(/7º/gu), xml.match(/DATA: 15/gu)]).toEqual([
    ['8º', '8º'],
    null,
    ['DATA: 15', 'DATA: 15'],
  ]);
});
it('does not go back over what somebody else changed after it', async () => {
  const file = await wordOf(EXAM);
  const made = (await changeWord(file, await ordersFor(file, [{ take: [1] }]))) as Changed;
  const other = (await editPages(await made.file.arrayBuffer(), [
    { at: '9', text: 'x', after: false },
  ])) as Blob;
  expect(await goBack(await other.arrayBuffer(), made.back)).toBeNull();
});
