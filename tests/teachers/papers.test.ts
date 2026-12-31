import { Blob } from 'node:buffer';
import { NOW } from './invented-school';
import { degrees, PDFDocument, StandardFonts, type PDFFont, type PDFPage } from 'pdf-lib';
import { describe, expect, it, vi } from 'vitest';
import { utils, write, type WorkSheet } from 'xlsx';
import { zipFilesV1 } from '../../server/gradebook/onedrive-sync/links/zip-package-v1';
import type { Known } from '../../src/teachers/home/answers';
import { cellOf } from '../../src/teachers/home/papers/cells';
import type { Grid } from '../../src/teachers/home/papers/lists';
import { openFile } from '../../src/teachers/home/papers/open';
import { readPaper, type Choices, type Paper } from '../../src/teachers/home/papers/paper';
import { finderOf } from '../../src/teachers/home/papers/who';
import { classTerm, SCHOOL, type Student } from '../../src/teachers/school';

// The page asks the site for it, and here it is in the disk.
vi.mock('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url', async () => {
  const { pathToFileURL } = await import('node:url');
  return {
    default: pathToFileURL('node_modules/pdfjs-dist/legacy/build/pdf.worker.min.mjs').href,
  };
});

// The one of the test's page does not open what is packed, as a browser's does.
vi.stubGlobal('Blob', Blob);

const [FIRST, SECOND] = SCHOOL.classes as [(typeof SCHOOL.classes)[0], (typeof SCHOOL.classes)[0]];
const [CADERNO, PROVA, SIMULADO] = ['114', '111', '112'];
const termOf = (id: string) =>
  classTerm(SCHOOL.terms[0]!, SCHOOL.classes.find((one) => one.id === id)!.parts);
/** On the page of the 6A, at its Prova. */
const known: Known = {
  grades: Object.fromEntries(SCHOOL.classes.map(({ id, students }) => [id, students])),
  termOf,
  group: FIRST,
  inSight: true,
  now: NOW,
  booked: [],
  partOf: ({ id }) => termOf(id).parts.find(({ kind }) => kind === 'primeira'),
};
const people = FIRST.students;
const student = (number: number, name: string): Student => ({
  id: `s${number}`,
  number,
  name,
  sex: 'F',
  absences: 0,
  marks: {},
});
/** Everybody in a class with a grade each, from 5,0 up. */
const linesOf = (students: readonly Student[], marks: (index: number) => string[]) =>
  students.map(({ number, name }, index) => [String(number), name, ...marks(index)]);
const markAt = (index: number) => (5 + (index % 9) / 2).toFixed(1).replace('.', ',');
const LIST = linesOf(people, (index) => [markAt(index)]);
const grid = (rows: string[][], name = ''): Grid => ({ name, rows });
const read = (rows: string[][], choices: Choices = {}, on = known) =>
  readPaper([grid(rows)], on, choices);
/** The grades of a paper as "number=grade", or what it says instead. */
const told = (paper: Paper) =>
  paper.is === 'grades'
    ? paper.marks.map(({ student: { number }, value }) => `${number}=${value}`)
    : paper.line;
const cardsOf = (paper: Paper) => (paper.is === 'ask' ? paper.cards.map(({ label }) => label) : []);
const WHOLE = people.map(({ number }, index) => `${number}=${5 + (index % 9) / 2}`);

describe('what is in the place of a grade', () => {
  it.each([
    ['7,5', 7.5],
    ['7.5', 7.5],
    [' 7 , 5 ', 7.5],
    ['7½', 7.5],
    ['08', 8],
    ['10,0 pts', 10],
    ['8,3333', 8.33],
    ['n/f', 'NF'],
    ['F', 'NF'],
    ['Faltou', 'NF'],
    ['não fez', 'NF'],
  ])('%s is %s', (text, value) => {
    expect(cellOf(text)).toEqual({ is: 'mark', value });
  });
  it.each(['', ' ', '-', '—', '.....', '____'])('nothing in “%s”', (text) => {
    expect(cellOf(text)).toEqual({ is: 'blank' });
  });
  it.each(['8/10', '#DIV/0!', 'ver', '8,0?', '85%', '-7', '1O', '10/8/26', '7,'])(
    'only the teacher knows what is in %s',
    (text) => {
      expect(cellOf(text)).toEqual({ is: 'odd', text, marks: [] });
    },
  );
  it('may be either of two', () => {
    expect(cellOf('1,0 ou 7,0')).toEqual({ is: 'odd', text: '1,0 ou 7,0', marks: [1, 7] });
  });
});

describe('whose a name in a list is', () => {
  const some = [
    student(1, 'Ana Clara Ribeiro Souza'),
    student(2, 'Ana Clara Ribeiro Souza Lima'),
    student(3, 'Davi Rocha'),
    student(4, 'Eduarda Prado'),
    student(5, 'João Pedro dos Santos'),
    student(6, 'Maria Eduarda Costa'),
    student(7, 'Thalita D’Ávila Reis'),
  ];
  const { find } = finderOf(some);
  const who = (name: string) => {
    const { students, isSure } = find(name);
    return `${students.map(({ number }) => number).join()}${isSure ? '' : '?'}`;
  };
  it.each([
    ['ANA CLARA RIBEIRO SOUZA', '1'],
    ['Ana Clara R. Souza Lima', '2'],
    ['ROCHA, Davi', '3'],
    ['João Pedro Santos (novato)', '5'],
    ['J. Pedro', '5'],
    ['Mª Eduarda', '6'],
    ['Maria Eduarda Cos', '6'],
    ['Talita Davila', '7?'],
    ['Talita Ávila', '7'],
  ])('%s is %s', (name, numbers) => {
    expect(who(name)).toBe(numbers);
  });
  it('is asked when it is of two, when a letter is another or when it is a second name', () => {
    expect(who('Ana Clara')).toBe('1,2?');
    expect(who('Davl Rocha')).toBe('3?');
    expect(who('Pedro')).toBe('5?');
    expect(who('Eduarda')).toBe('4,6?');
  });
  it('is of nobody when it is another person’s', () => {
    expect(who('Ricardo Nunes')).toBe('?');
    expect(who('Davi Silva Moura')).toBe('?');
  });
});

describe('the grades of a paper', () => {
  it('go each to whom it is of, and to the assessment in sight', () => {
    const paper = read([['Turma: 6º ano A'], ['Nº', 'Aluno', 'Nota'], ...LIST]);
    expect(told(paper)).toEqual(WHOLE);
    expect(paper).toMatchObject({ target: { label: '6A' }, part: { id: PROVA }, lost: [] });
  });
  it('are of the assessment that is over them, however it is shortened', () => {
    for (const [head, id] of [
      ['Caderno', CADERNO],
      ['AV2', SIMULADO],
      ['1ª AVAL.', PROVA],
      ['SIMULADO (5,0)', SIMULADO],
    ] as const)
      expect(read([['', 'Aluno', head], ...LIST])).toMatchObject({ part: { id } });
  });
  it('are asked of what they are when nobody here knows it', () => {
    const rows = [['', 'Aluno', 'Redação'], ...LIST];
    const paper = read(rows);
    expect(told(paper)).toBe('De qual avaliação são as notas de “Redação”?');
    expect(cardsOf(paper)).toEqual(['Caderno', 'Prova', 'Simulado', 'Paralela']);
    expect(read(rows, { part: SIMULADO })).toMatchObject({ is: 'grades', part: { id: SIMULADO } });
  });
  it('are of the column the teacher says, when there is more than one', () => {
    const rows = [
      ['Nº', 'Aluno', 'AV1', 'AV2', 'Faltas', 'Total'],
      ...linesOf(people, (index) => [markAt(index), '4,0', '3', '9,0']),
    ];
    const paper = read(rows);
    expect(told(paper)).toBe('Qual coluna eu lanço?');
    expect(cardsOf(paper)).toEqual(['AV1', 'AV2', 'Total']);
    const { choice } = (paper as Extract<Paper, { is: 'ask' }>).cards[1]!;
    const chosen = read(rows, choice);
    expect(chosen).toMatchObject({ part: { id: SIMULADO } });
    expect(new Set(told(chosen))).toEqual(new Set(people.map(({ number }) => `${number}=4`)));
  });
  it('wait for the teacher when the list is of another class, and take the open one of many', () => {
    const [first, last] = [
      ['Ricardo', 'Sílvia', 'Tomás', 'Úrsula'],
      ['Nunes', 'Peixoto', 'Viana', 'Dias', 'Rocha', 'Matos'],
    ];
    const others = SECOND.students.map((one, index) => ({
      ...one,
      name: `${first[index % 4]} ${last[index % 6]} ${last[(index >> 2) % 6]}`,
    }));
    const on: Known = { ...known, grades: { ...known.grades, [SECOND.id]: others } };
    const rows = linesOf(others, () => ['8,0']);
    const paper = read(rows, {}, on);
    expect(told(paper)).toBe('Essa lista é do 8A, e não do 6A. Lançar lá?');
    expect(cardsOf(paper)).toEqual(['8A']);
    expect(read(rows, { group: SECOND.id }, on)).toMatchObject({ target: { label: '8A' } });
    const both = [grid(LIST, '6A'), grid(rows, '8A')];
    expect(told(readPaper(both, on))).toEqual(WHOLE);
    // On a page of every class, the list says which one it is of.
    const today = { ...on, inSight: false };
    expect(read(rows, {}, today)).toMatchObject({ is: 'grades', target: { label: '8A' } });
    expect(told(readPaper(both, today))).toBe('De qual turma é para lançar?');
    expect(cardsOf(readPaper(both, today))).toEqual(['6A', '8A']);
  });
  it('go to the trimester in sight only when they are of it, or when the teacher says so', () => {
    const other = [['3º TRIMESTRE'], ['Nº', 'Aluno', 'Nota'], ...LIST];
    expect(told(read(other))).toBe(
      'Essa lista é de outro trimestre. Lançar no 1º trimestre, que está na tela?',
    );
    expect(told(read(other, { isHere: true }))).toEqual(WHOLE);
    const year = [
      ['', '', '1º TRIMESTRE', '2º TRIMESTRE'],
      ['Nº', 'Aluno', 'AV1', 'AV1'],
      ...linesOf(people, (index) => [markAt(index), '1,0']),
    ];
    expect(told(read(year))).toEqual(WHOLE);
  });
  it('are not of a class with few of the names, unless the teacher says so', () => {
    const rows = [
      ...LIST.slice(0, 6),
      ...['Ricardo Nunes', 'Sílvia Prates', 'Tomás Viana', 'Úrsula Dias'].map((name) => [
        '',
        name,
        '9,0',
      ]),
    ];
    expect(told(read(rows))).toBe('Só 6 dos 10 nomes dessa lista são do 6A. É essa turma mesmo?');
    const paper = read(rows, { group: FIRST.id });
    expect(told(paper)).toEqual(WHOLE.slice(0, 6));
    expect(paper).toMatchObject({
      lost: ['Ricardo Nunes', 'Sílvia Prates', 'Tomás Viana', 'Úrsula Dias'],
    });
  });
  it('are asked when they are not clear, and never guessed', () => {
    const rows = LIST.map((line) => [...line]);
    rows[2]![2] = '8/10';
    // The same student twice, with another grade.
    rows.push(['', people[4]!.name, '1,0']);
    // Two have this first name, and only one of them has a line.
    rows[8]![1] = people[8]!.name.split(' ')[0]!;
    rows[0]![1] = people[0]!.name.split(' ')[0]!;
    const paper = read(rows) as Extract<Paper, { is: 'grades' }>;
    expect(
      paper.unsure.map(({ student: { number }, text, marks }) => [number, text, marks]),
    ).toEqual([
      [3, '8/10', []],
      [5, '7,0 ou 1,0', [7, 1]],
    ]);
    expect(told(paper)).not.toContain('3=8');
    expect(told(paper).length + paper.unsure.length + paper.doubts.length).toBe(people.length);
  });
  it('take the number in the call to say which of two it is only when it is right in all the others', () => {
    const [name] = people[0]!.name.split(' ');
    const both = people.filter((one) => one.name.startsWith(`${name} `));
    const rows = LIST.map((line, index) =>
      both.includes(people[index]!) ? [line[0]!, name!, line[2]!] : line,
    );
    expect(told(read(rows))).toEqual(expect.arrayContaining(WHOLE));
    const old = rows.map(([number, ...line], index) => [
      String(Number(number) + Number(index > 9)),
      ...line,
    ]);
    const paper = read(old) as Extract<Paper, { is: 'grades' }>;
    expect(paper.doubts).toHaveLength(both.length);
    expect(paper.doubts[0]).toMatchObject({ name, students: both });
  });
  it('are found with the list in two halves, in two pages or with each line in one cell', () => {
    const [left, right] = [LIST.slice(0, 14), LIST.slice(14)];
    const halves = left.map((line, index) => [...line, '', ...(right[index] ?? ['', '', ''])]);
    expect(told(read([['Nº', 'Aluno', 'Nota', '', 'Nº', 'Aluno', 'Nota'], ...halves]))).toEqual(
      WHOLE,
    );
    const head = [['Escola Inventada'], ['Nº', 'Aluno', 'Nota']];
    const pages = [grid([...head, ...left]), grid([...head, ...right])];
    expect(told(readPaper(pages, known))).toEqual(WHOLE);
    for (const line of [
      ([number, name, mark]: string[]) => `${number}. ${name} ........ ${mark}`,
      ([number, name, mark]: string[]) => `${number} - ${name} = ${mark}`,
      ([, name, mark]: string[]) => `${name}: ${mark}`,
      ([, name, mark]: string[]) => `${mark} ${name}`,
    ])
      expect(told(read(LIST.map((one) => [line(one)])))).toEqual(WHOLE);
  });
  it('are none in a list of who came, in one with no grade, in a list of prices and in a letter', () => {
    const nobody = 'Achei 28 alunos do 6A, mas nenhuma nota ao lado.';
    expect(told(read(linesOf(people, (index) => [index % 3 ? '' : 'F'])))).toBe(nobody);
    expect(told(read(linesOf(people, () => ['(75) 90000-0000'])))).toBe(nobody);
    const none = 'Não achei uma lista com notas de uma turma sua.';
    expect(
      told(
        read([
          ['1', 'Arroz 5 kg', '25,90'],
          ['2', 'Feijão', '8,50'],
        ]),
      ),
    ).toBe(none);
    expect(told(read([['Prezados pais, no dia 8 haverá reunião às 7,5 h.']]))).toBe(none);
  });
});

/** A file as it comes from the device, whatever its name says. */
const file = (bytes: Uint8Array | string, name = 'notas') => new File([bytes as BlobPart], name);
const fileOf = (sheets: Record<string, WorkSheet>, change?: (book: object) => void) => {
  const book = utils.book_new();
  for (const [name, sheet] of Object.entries(sheets)) utils.book_append_sheet(book, sheet, name);
  change?.(book);
  return file(new Uint8Array(write(book, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer));
};
const docx = async (body: string) =>
  file(
    await zipFilesV1(
      (async function* () {
        const text = `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"><w:body>${body}</w:body></w:document>`;
        yield ['word/document.xml', new TextEncoder().encode(text)] as const;
      })(),
    ),
  );
const paragraph = (text: string) => `<w:p><w:r><w:t>${text}</w:t></w:r></w:p>`;
const cell = (text: string, more = '') => `<w:tc><w:tcPr>${more}</w:tcPr>${paragraph(text)}</w:tc>`;
const row = (...cells: string[]) => `<w:tr>${cells.join('')}</w:tr>`;
type Put = (text: string, x: number, y: number) => void;
async function pdf(draw: (page: PDFPage, line: Put, font: PDFFont) => void) {
  const book = await PDFDocument.create();
  const font = await book.embedFont(StandardFonts.Helvetica);
  const page = book.addPage([595, 842]);
  draw(page, (text, x, y) => page.drawText(text, { x, y, size: 11, font }), font);
  return file(await book.save());
}

describe('a workbook', () => {
  it('is read as Excel shows it: with the decimals of each cell, and without what is hidden', async () => {
    const sheet = utils.aoa_to_sheet([
      ['Turma 6A', null, null, null],
      ['Nº', 'Aluno', 'Antiga', 'Nota'],
      [1, 'Alana', 2, 8.3333],
      [2, 'Breno', 2, '7,5'],
      [3, 'Saiu', 2, 1],
      [4, 'Davi', 2, 6],
    ]);
    sheet.D3.z = '0.0';
    Object.assign(sheet, {
      '!merges': [utils.decode_range('A1:D1'), utils.decode_range('D4:D4')],
      '!cols': [{}, {}, { hidden: true }, {}],
      '!rows': [{}, {}, {}, {}, { hidden: true }, {}],
    });
    const hidden = utils.aoa_to_sheet([['Rascunho', 1]]);
    const [first, ...others] = await openFile(
      fileOf({ '6A': sheet, Rascunho: hidden }, (book) =>
        Object.assign(book, { Workbook: { Sheets: [{ Hidden: 0 }, { Hidden: 1 }] } }),
      ),
    );
    expect(others).toEqual([]);
    expect(first).toMatchObject({ name: '6A' });
    const texts = first!.rows.map((cells) => cells.filter(Boolean));
    expect(texts[0]).toEqual(['Turma 6A', 'Turma 6A', 'Turma 6A']);
    expect(texts.slice(2)).toEqual([
      ['1', 'Alana', '8.3'],
      ['2', 'Breno', '7,5'],
      ['4', 'Davi', '6'],
    ]);
  });
});

describe('a Word document', () => {
  it('has its tables with what is over them, and what is joined in each of its places', async () => {
    const grids = await openFile(
      await docx(
        [
          paragraph('Turma: 6A'),
          '<w:tbl>',
          row(cell('Notas do 6A', '<w:gridSpan w:val="3"/>')),
          row(cell('1'), cell('Alana'), cell('8,0', '<w:vMerge w:val="restart"/>')),
          row(cell('2'), cell('Breno'), cell('', '<w:vMerge/>')),
          '</w:tbl>',
          paragraph('Fim'),
        ].join(''),
      ),
    );
    expect(grids.map(({ rows }) => rows)).toEqual([
      [
        ['Turma: 6A'],
        ['Notas do 6A', 'Notas do 6A', 'Notas do 6A'],
        ['1', 'Alana', '8,0'],
        ['2', 'Breno', '8,0'],
      ],
      [['Fim']],
    ]);
  });
  it('has what was put in and not what was taken away, and a box of text once', async () => {
    const box = `<w:txbxContent>${paragraph('Davi: 9,0')}</w:txbxContent>`;
    const [body, inBox, ...others] = await openFile(
      await docx(
        `<w:p><w:r><w:t>Alana</w:t><w:tab/></w:r><w:del><w:r><w:delText>6</w:delText></w:r></w:del><w:ins><w:r><w:t>8,0</w:t></w:r></w:ins></w:p>
        <w:p><w:r><mc:AlternateContent><mc:Choice>${box}</mc:Choice><mc:Fallback>${box}</mc:Fallback></mc:AlternateContent></w:r></w:p>`,
      ),
    );
    expect(body!.rows[0]).toEqual(['Alana', '8,0']);
    expect(inBox!.rows).toEqual([['Davi: 9,0']]);
    expect(others).toEqual([]);
  });
});

describe('a PDF', () => {
  const lines = [
    ['1', 'Alana Barreto', '8,0', '7,0'],
    // Without the first grade, the second one stays in its own column.
    ['2', 'Breno Moura', '', '6,5'],
    ['10', 'Camila Esteves', '10,0', ''],
  ];
  const put = (line: Put) => {
    line('AV1', 300, 700);
    line('AV2', 380, 700);
    for (const [index, [number, name, one, two]] of lines.entries()) {
      const y = 680 - index * 18;
      line(number!, 50, y);
      line(name!, 80, y);
      if (one) line(one, 302, y);
      if (two) line(two, 382, y);
    }
  };
  const columns = [['', '', 'AV1', 'AV2'], ...lines];
  it('has each grade in its column, by where it is in the page', async () => {
    const [page] = await openFile(await pdf((_, line) => put(line)));
    expect(page!.rows).toEqual(columns);
  });
  it('is read turned, as whoever opens it sees it', async () => {
    const [page] = await openFile(
      await pdf((sheet, _, font) => {
        sheet.setRotation(degrees(90));
        put((text, x, y) =>
          sheet.drawText(text, { x: 595 - (y - 300), y: x, size: 11, font, rotate: degrees(90) }),
        );
      }),
    );
    expect(page!.rows).toEqual(columns);
  });
  it('is not read when it is only a photo of the paper', async () => {
    const book = await PDFDocument.create();
    const picture = await book.embedPng(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    );
    book.addPage([595, 842]).drawImage(picture, { x: 0, y: 0, width: 595, height: 842 });
    await expect(openFile(file(await book.save()))).rejects.toThrow('Esse PDF é uma foto');
  });
});

describe('a file that is not a list', () => {
  const latin = (text: string) => Uint8Array.from(text, (letter) => letter.codePointAt(0)!);
  const old = (part: string) =>
    latin(`\u00d0\u00cf\u0011\u00e0${[...part].map((letter) => `${letter}\0`).join('')}`);
  const zip = (name: string) =>
    zipFilesV1(
      (async function* () {
        yield [name, new Uint8Array(8)] as const;
      })(),
    );
  it.each([
    ['a video', latin('\0\0\0\u0018ftypmp42'), 'Vídeo eu não leio'],
    ['a photo', latin('\u00ff\u00d8\u00ff\u00e0'), 'Foto eu ainda não leio'],
    ['a print of the screen', latin('\u0089PNG\r\n'), 'Foto eu ainda não leio'],
    ['the photo of an iPhone', latin('\0\0\0\u0018ftypheic'), 'Foto eu ainda não leio'],
    ['a text', latin('Alana 8,0'), 'Esse tipo de arquivo eu não leio'],
    ['nothing', new Uint8Array(), 'Esse tipo de arquivo eu não leio'],
    ['one with a password', old('EncryptedPackage'), 'Esse arquivo tem senha'],
    ['an old Word', old('WordDocument'), 'Esse Word é do formato antigo'],
    ['half a file', latin('PK\u0003\u0004'), 'Não consegui abrir esse arquivo'],
  ])('is refused as what it is, whatever its name: %s', async (_, bytes, why) => {
    await expect(openFile(file(bytes, 'notas.xlsx'))).rejects.toThrow(why);
  });
  it('is refused when it is a slide, or too heavy', async () => {
    await expect(openFile(file(await zip('ppt/slide1.xml')))).rejects.toThrow('não leio');
    const heavy = new Uint8Array(10 * 1024 * 1024 + 1);
    heavy.set(latin('%PDF-1.7'));
    await expect(openFile(file(heavy))).rejects.toThrow('pesado demais');
  });
});
