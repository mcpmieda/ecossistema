import { Blob } from 'node:buffer';
import { invented, NOW } from './invented-school';
import {
  degrees,
  PDFDocument,
  PDFString,
  setTextRenderingMode,
  StandardFonts,
  TextRenderingMode,
  type PDFFont,
  type PDFPage,
} from 'pdf-lib';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { utils, write, type WorkSheet } from 'xlsx';
import { zipFilesV1 } from '../../server/gradebook/onedrive-sync/links/zip-package-v1';
import type { Known } from '../../src/teachers/home/answers';
import { cellOf } from '../../src/teachers/home/papers/cells';
import { lineAt, linesOf as linesOfPaper } from '../../src/teachers/home/papers/light';
import type { Grid } from '../../src/teachers/home/papers/lists';
import { openFile } from '../../src/teachers/home/papers/open';
import { readPaper, type Choices, type Paper } from '../../src/teachers/home/papers/paper';
import { gridOf } from '../../src/teachers/home/papers/pictures';
import { placed } from '../../src/teachers/home/papers/where';
import { finderOf } from '../../src/teachers/home/papers/who';
import { zoomOver } from '../../src/teachers/home/papers/zoom';
import { classTerm, openSchool, SCHOOL, type Student } from '../../src/teachers/school';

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
    ['8,5.', 8.5],
  ])('%s is %s', (text, value) => {
    expect(cellOf(text)).toEqual({ is: 'mark', value });
  });
  it.each(['', ' ', '-', '—', '.....', '____'])('nothing in “%s”', (text) => {
    expect(cellOf(text)).toEqual({ is: 'blank' });
  });
  it.each([
    ['1,0 ou 7,0', [1, 7]],
    ['8/10', [8, 10]],
    ['5,5 (rec)', [5.5]],
    ['8,0?', [8]],
    ['85%', [85]],
    ['-7', [7]],
    ['ver', []],
    ['1O', []],
    ['7,', []],
  ])('only the teacher knows what is in %s', (text, marks) => {
    expect(cellOf(text)).toEqual({ is: 'odd', text, marks });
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
  it('is asked when what is shortened, or sounds the same, may be of another', () => {
    const { find: findOther } = finderOf([
      student(1, 'João Paulo Santos'),
      student(2, 'João Pedro Santos Oliveira'),
      student(3, 'Nicolly Ramos'),
      student(4, 'Nicole Matos Ramos'),
    ]);
    const other = (name: string) =>
      findOther(name)
        .students.map(({ number }) => number)
        .sort();
    expect([other('João P. Santos'), other('Nicole Ramos')]).toEqual([
      [1, 2],
      [3, 4],
    ]);
    expect(findOther('João Paulo Santos')).toMatchObject({ isSure: true });
  });
  it('is of nobody when it is another person’s, who may be called almost the same', () => {
    expect(who('Ricardo Nunes')).toBe('?');
    expect(who('Davi Silva Moura')).toBe('?');
    const { like } = finderOf([...some, student(8, 'Miguel Prado')]);
    const called = (name: string) => like(name).map(({ number }) => number);
    expect([
      called('Ricardo Nunes'),
      called('Davi S.'),
      called('Davl M.'),
      called('Migel Costa'),
      called('D. Moura'),
    ]).toEqual([[], [3], [3], [8], []]);
  });
});

const partOf = (paper: Paper) => (paper.is === 'grades' ? paper.part.id : paper.line);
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
  it('are of the assessment written over the list, or on its sheet, and not of the one in sight', () => {
    const plain = [['Nº', 'Aluno', 'Nota'], ...LIST];
    expect(partOf(read([['NOTAS DO SIMULADO - 6º ANO A'], ...plain]))).toBe(SIMULADO);
    expect(partOf(read([['Prova paralela'], ...plain]))).toBe('113');
    expect(partOf(readPaper([grid(plain, 'AV2')], known))).toBe(SIMULADO);
    expect(partOf(read([['Avaliação do 1º trimestre'], ...plain]))).toBe(PROVA);
    const which = 'De qual avaliação são essas notas?';
    expect(partOf(read([['Recuperação'], ...plain]))).toBe(which);
    expect(partOf(read([['Prova e simulado'], ...plain]))).toBe(which);
    const two = [
      ['', '', 'PROVA', 'PROVA', 'SIMULADO', 'SIMULADO'],
      ['Nº', 'Aluno', 'Nota', 'Faltas', 'Nota', 'Faltas'],
      ...linesOf(people, () => ['6,0', '2', '4,0', '1']),
    ];
    const paper = read(two);
    expect(cardsOf(paper)).toEqual(['PROVA', 'SIMULADO']);
    expect(partOf(read(two, { column: 2 }))).toBe(SIMULADO);
  });
  it('are asked when only a piece of what is over them is known', () => {
    const over = (head: string) => partOf(read([['', 'Aluno', head], ...LIST]));
    for (const head of [
      'Prova 2,0',
      'PROVA 12/03',
      'Prova 1º TRI',
      'Nota da prova',
      'NOTA DO 6º ANO A',
    ])
      expect(over(head)).toBe(PROVA);
    for (const head of ['3ª AVALIAÇÃO', 'REC. AV1', 'Avaliação qualitativa', 'Atividade 3', 'M'])
      expect(over(head)).toBe(`De qual avaliação são as notas de “${head}”?`);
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
  it('are of the subject and of the class written over the list, when that is another', () => {
    const [first, ...others] = invented().classes;
    const parts = first!.parts.map((part) => ({ ...part, id: `9${part.id}` }));
    const sciences = { ...first!, id: '9', subject: 'CIÊNCIAS', parts };
    openSchool(invented({ classes: [first!, sciences, ...others] }));
    onTestFinished(() => openSchool(invented()));
    const on = { ...known, grades: { ...known.grades, 9: people } };
    const titled = (title: string) => read([[title], ['', 'Aluno', 'Nota'], ...LIST], {}, on);
    expect(told(titled('CIÊNCIAS - 6º ANO A'))).toBe(
      'Essa lista é de Ciências, e não de Português. Lançar lá?',
    );
    expect(told(titled('PORTUGUÊS - 6º ANO A'))).toEqual(WHOLE);
    // With only first names it could be of either.
    const some = SECOND.students.slice(0, 5).map(({ name }) => [name.split(' ')[0]!, '7,0']);
    expect(told(read([['RECUPERAÇÃO - 8º ANO A'], ...some], {}, on))).toBe(
      'Essa lista é do 8A, e não do 6A. Lançar lá?',
    );
  });
  it('go to the trimester in sight only when they are of it, or when the teacher says so', () => {
    const other = [['3º TRIMESTRE'], ['Nº', 'Aluno', 'Nota'], ...LIST];
    for (const title of ['3º TRIMESTRE', 'TRIMESTRE: 3º', 'Unidade: III', '3.º trimestre'])
      expect(told(read([[title], ...other.slice(1)]))).toBe(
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
      [3, '8/10', [8]],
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
    // From somebody who left to somebody who came, everybody has the number of another.
    const sounds = [
      ...people.slice(0, 5),
      student(6, 'Tales Valverde Dutra'),
      student(7, 'Thalles Sales Valverde'),
      student(8, 'Veio Depois'),
      student(9, 'Zilda Prado'),
    ];
    const names = [...sounds.slice(0, 5).map((one) => one.name), 'Saiu Daqui', 'Tales Valverde'];
    const left = [...names, 'Thalles Valverde', 'Zilda Prado'].map((one, index) => [
      String(index + 1),
      one,
      index === 5 ? '' : '1,0',
    ]);
    const on = { ...known, grades: { ...known.grades, [FIRST.id]: sounds } };
    for (const some of [left, left.slice(0, 7)])
      expect(read(some, {}, on)).toMatchObject({
        doubts: [
          { name: 'Tales Valverde' },
          ...some.slice(7, 8).map(() => ({ name: 'Thalles Valverde' })),
        ],
      });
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
  it('are only of who is in the line, whatever else there is in it', () => {
    // The number in the call after the name is no grade of whoever has none.
    const after = people.map(({ name, number }, index) => [
      `${name} - ${number}`,
      index % 3 ? markAt(index) : '',
    ]);
    const paper = read([['Aluno', 'Prova'], ...after]) as Extract<Paper, { is: 'grades' }>;
    expect(told(paper)).toEqual(WHOLE.filter((_, index) => index % 3));
    expect(paper.unsure[0]).toMatchObject({ text: '1 ?', marks: [1] });
    const texts = LIST.map(([number, name, mark]) => `${number}. ${name}: ${mark}`);
    const cut = (index: number, text: string) => texts[index]!.replace(/[^:]+$/u, ` ${text}`);
    Object.assign(texts, {
      0: cut(0, '8/10'),
      1: cut(1, '5,5 (rec)'),
      2: cut(2, '6,0 pts.'),
      3: cut(3, 'não fez'),
    });
    const line = read(texts.map((text) => [text])) as Extract<Paper, { is: 'grades' }>;
    expect(line.unsure.map(({ student: { number } }) => number)).toEqual([1, 2]);
    expect(told(line).slice(0, 3)).toEqual(['3=6', '4=NF', WHOLE[4]]);
    // A grade before the name, without decimals, looks like the number in the call.
    const before = LIST.map(([, name], index) => [`${index === 2 ? '10' : markAt(index)} ${name}`]);
    expect((read(before) as typeof line).unsure).toMatchObject([{ text: '10 ?', marks: [] }]);
    const noted = LIST.map((one) => [one[0]!, `${one[1]} (transf. 12/05)`, one[2]!]);
    expect(told(read(noted))).toEqual(WHOLE);
    expect(
      told(read([['Prova', 'Aluno'], ...LIST.map(([, name, mark]) => [mark!, name!])])),
    ).toEqual(WHOLE);
  });
  it('are not read when nobody knows of whom they are', () => {
    const other = people.map((_, index) => people[(index + 5) % people.length]!.name);
    const two = LIST.map(([, name, mark], index) => [name!, other[index]!, mark!]);
    expect(told(read([['Aluno', 'Corrigido por', 'Prova'], ...two]))).toMatch(/dois nomes/u);
    const apart = LIST.flatMap(([number, name, mark], index) =>
      index < 6
        ? [
            [number!, name!, ''],
            ['', '', mark!],
          ]
        : [[number!, name!, mark!]],
    );
    expect(told(read(apart))).toMatch(/não estão na linha dos nomes/u);
  });
  it('are of a part of the class when each part has its own', () => {
    const heads = (head: string) => ['Nº', 'Aluno', head];
    const apart = [heads('Prova'), ...LIST.slice(0, 20), heads('Paralela'), ...LIST.slice(20)];
    expect(told(read(apart))).toBe('Achei 2 listas do 6A. Qual delas?');
    // What is written under each student does not make another list of the next one.
    const noted = LIST.flatMap((line) => [
      [...line, ''],
      ['', 'obs.: trouxe a tarefa', '', ''],
    ]);
    noted[0]![3] = '2';
    expect(told(read([['Nº', 'Aluno', 'Prova', 'Faltas'], ...noted]))).toEqual(WHOLE);
    // The second half is a lot shorter, and its grades have no decimals.
    const whole = people.map(({ number, name }) => [
      String(number),
      name,
      String(5 + (number % 4)),
    ]);
    const halves = whole.slice(0, 22).map((line, index) => [...line, ...(whole[22 + index] ?? [])]);
    expect(told(read(halves))).toEqual(people.map(({ number }) => `${number}=${5 + (number % 4)}`));
  });
  it('are of any column that says so, and of a cell seen in two of them only once', () => {
    const heads = ['Nº', 'Aluno', 'PROVA - DATA 12/03', 'PROVA - DATA 12/03', '2ª chamada'];
    const rows = [heads, ...linesOf(people, (index) => [markAt(index), markAt(index), '7,0'])];
    expect(cardsOf(read(rows))).toEqual(['PROVA - DATA 12/03', '2ª chamada']);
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
const DOT =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
type Put = (text: string, x: number, y: number) => void;
async function pdf(draw: (page: PDFPage, line: Put, font: PDFFont) => void) {
  const book = await PDFDocument.create();
  const font = await book.embedFont(StandardFonts.Helvetica);
  const page = book.addPage([595, 842]);
  draw(page, (text, x, y) => page.drawText(text, { x, y, size: 11, font }), font);
  return file(await book.save());
}

const gridsIn = async (one: File) => (await openFile(one)).grids;
/** What a browser draws with, and this page of a test has not: every picture comes out the same. */
const DRAWN = 'data:image/jpeg;base64,/9j/AAAA';
function drawing(): { width: number; height: number }[] {
  const drawn: { width: number; height: number }[] = [];
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    drawImage: () => undefined,
  } as never);
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(function (
    this: HTMLCanvasElement,
  ) {
    drawn.push({ width: this.width, height: this.height });
    return DRAWN;
  });
  onTestFinished(() => void vi.restoreAllMocks());
  return drawn;
}

describe('a workbook', () => {
  it('is read as Excel shows it: with the decimals of each cell, and without what is hidden', async () => {
    const sheet = utils.aoa_to_sheet([
      ['Turma 6A', null, null, null],
      ['Nº', 'Aluno', 'Antiga', 'Nota'],
      // An average of 9,05, as it is kept there.
      [1, 'Alana', 2, 9.049999999999999],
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
    const [first, ...others] = await gridsIn(
      fileOf({ '6A': sheet, Rascunho: hidden }, (book) =>
        Object.assign(book, { Workbook: { Sheets: [{ Hidden: 0 }, { Hidden: 1 }] } }),
      ),
    );
    expect(others).toEqual([]);
    expect(first).toMatchObject({ name: '6A' });
    const texts = first!.rows.map((cells) => cells.filter(Boolean));
    expect(texts[0]).toEqual(['Turma 6A', 'Turma 6A', 'Turma 6A']);
    expect(texts.slice(2)).toEqual([
      ['1', 'Alana', '9.1'],
      ['2', 'Breno', '7,5'],
      ['4', 'Davi', '6'],
    ]);
  });
});

describe('a page of a system that calls itself a workbook', () => {
  it('is read as it is written: "8,0" is eight', async () => {
    const page = `<html><table><tr><td>1</td><td>Alana</td><td>8,0</td></tr></table></html>`;
    const [first] = await gridsIn(file(page, 'notas.xls'));
    expect(first!.rows).toEqual([['1', 'Alana', '8,0']]);
  });
});

describe('a Word document', () => {
  it('has its tables with what is over them, and what is joined in each of its places', async () => {
    const grids = await gridsIn(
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
    const [body, inBox, ...others] = await gridsIn(
      await docx(
        `<w:p><w:r><w:t>Alana</w:t><w:tab/></w:r><w:del><w:r><w:delText>6</w:delText></w:r></w:del><w:ins><w:r><w:t>8,0</w:t></w:r></w:ins></w:p>
        <w:p><w:r><mc:AlternateContent><mc:Choice>${box}</mc:Choice><mc:Fallback>${box}</mc:Fallback></mc:AlternateContent></w:r></w:p>`,
      ),
    );
    expect(body!.rows[0]).toEqual(['Alana\t8,0']);
    expect(inBox!.rows).toEqual([['Davi: 9,0']]);
    expect(others).toEqual([]);
  });
});

describe('a Word document, as teachers make it', () => {
  const read6A = async (body: string, choices: Choices = {}) =>
    readPaper(await gridsIn(await docx(body)), known, choices);
  const struck = (text: string) => `<w:r><w:rPr><w:strike/></w:rPr><w:t>${text}</w:t></w:r>`;
  const table = (lines: readonly string[][], cellAt = (text: string) => cell(text)) =>
    `<w:tbl>${lines.map((line) => row(...line.map((text) => cellAt(text)))).join('')}</w:tbl>`;
  it('has the trimester in a table of its own, over the one with the list', async () => {
    const title = table([['Escola Inventada', '3º TRIMESTRE']]);
    expect(told(await read6A(title + paragraph('') + table(LIST)))).toMatch(/de outro trimestre/u);
  });
  it('has as many tabs as it takes a name to come under the heads', async () => {
    const lines = LIST.map(([, name, mark], index) =>
      [name, '\t'.repeat(index % 2 ? 1 : 3), mark, '\t', index ? '3,0' : ''].join(''),
    );
    const body = ['Aluno\t\t\tAV1\tAV2', ...lines]
      .map((line) => paragraph(line.replaceAll('\t', '</w:t><w:tab/><w:t>')))
      .join('');
    const paper = await read6A(body);
    expect(cardsOf(paper)).toEqual(['AV1', 'AV2']);
    const first = (await read6A(body, { column: 0 })) as Extract<Paper, { is: 'grades' }>;
    expect(told(first)).toEqual(WHOLE.slice(1));
    // Only one of the two grades is there, and nobody knows which.
    expect(first.unsure).toMatchObject([{ text: '5,0 ?', marks: [5] }]);
  });
  it('has cells to be filled in, and grades that were struck out', async () => {
    const field = (inside: string) => `<w:sdt><w:sdtContent>${inside}</w:sdtContent></w:sdt>`;
    const change = (index: number) =>
      [
        `<w:tc><w:p>${struck('1,0')}</w:p></w:tc>`,
        `<w:tc><w:p>${struck('1,0')}<w:r><w:t>5,5</w:t></w:r></w:p></w:tc>`,
        field(cell('6,0')),
      ][index];
    const lines = LIST.map(([number, name, mark], index) =>
      row(cell(number!), cell(name!), change(index) ?? cell(mark!)),
    );
    const paper = (await read6A(`<w:tbl>${lines.join('')}</w:tbl>`)) as Extract<
      Paper,
      { is: 'grades' }
    >;
    expect(told(paper)).toEqual(WHOLE.slice(1));
    expect(paper.unsure).toMatchObject([{ text: '1,0 (riscado)', marks: [1] }]);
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
    const [page] = await gridsIn(await pdf((_, line) => put(line)));
    expect(page!.rows).toEqual(columns);
  });
  it('is read turned, as whoever opens it sees it', async () => {
    const [page] = await gridsIn(
      await pdf((sheet, _, font) => {
        sheet.setRotation(degrees(90));
        put((text, x, y) =>
          sheet.drawText(text, { x: 595 - (y - 300), y: x, size: 11, font, rotate: degrees(90) }),
        );
      }),
    );
    expect(page!.rows).toEqual(columns);
  });
  it('has the heads where a workbook puts them: at the left of each cell, with the numbers at its right', async () => {
    const [page] = await gridsIn(
      await pdf((_, line) => {
        for (const [text, x] of [
          ['Nota', 200] as const,
          ['Faltas', 250] as const,
          ['AV2', 300] as const,
        ])
          line(text, x, 700);
        for (const [index, { name }] of people.slice(0, 12).entries()) {
          line(`${index + 1}`, index > 8 ? 44 : 50, 680 - index * 18);
          line(name, 58, 680 - index * 18);
          line(markAt(index), 230, 680 - index * 18);
          line(`${index % 3}`, 288, 680 - index * 18);
        }
      }),
    );
    // Nobody has the second assessment yet.
    expect(told(readPaper([page!], known))).toEqual(WHOLE.slice(0, 12));
  });
  it('has a name in two lines with its grade halfway, a call to a note, and what was put over it', async () => {
    const book = await PDFDocument.load(
      await (
        await pdf((page, line) => {
          for (const [index, { name, number }] of people.slice(0, 6).entries()) {
            const y = 700 - index * 30;
            const [first, ...others] = name.split(' ');
            line(first!, 80, y + 6);
            line(others.join(' '), 80, y - 6.5);
            line(String(number), 50, y);
            if (index) line(markAt(index), 300, y);
          }
          page.drawText('1', { x: 317, y: 674, size: 7 });
        })
      ).arrayBuffer(),
    );
    const note = { Type: 'Annot', Subtype: 'FreeText', Rect: [298, 697, 330, 710], F: 4 };
    const text = { Contents: PDFString.of('5,0'), DA: PDFString.of('/Helv 11 Tf 0 g') };
    book.getPage(0).node.addAnnot(book.context.register(book.context.obj({ ...note, ...text })));
    const paper = readPaper(await gridsIn(file(await book.save())), known);
    expect(told(paper)).toEqual(WHOLE.slice(0, 6).filter((_, index) => index !== 1));
    expect(paper).toMatchObject({ unsure: [{ text: '5,5*', marks: [5.5] }] });
  });
  describe('of an office scanner', () => {
    /** A page with this over it and, before it or after, what else is there. */
    const photo = async (book: PDFDocument, page: PDFPage) => {
      const picture = await book.embedPng(DOT);
      for (const y of [0, 210, 420, 630])
        page.drawImage(picture, { x: 0, y, width: 595, height: 211 });
    };
    it('has the photo of a page, whatever a program guessed is written in it, and the text of the others', async () => {
      const book = await PDFDocument.create();
      const font = await book.embedFont(StandardFonts.Helvetica);
      const [first, second] = [book.addPage([595, 842]), book.addPage([842, 595])];
      const write = (page: PDFPage) => {
        for (const [index, [number, name, mark]] of LIST.entries())
          page.drawText(`${number} ${name} ${mark}`, {
            x: 50,
            y: 800 - index * 18,
            size: 11,
            font,
          });
      };
      write(first);
      second.pushOperators(setTextRenderingMode(TextRenderingMode.Invisible));
      write(second);
      await photo(book, second);
      const drawn = drawing();
      await rendering();
      const sent = file(await book.save());
      const { grids, pictures, file: kept } = await openFile(sent);
      expect(grids.map(({ rows }) => rows.length)).toEqual([LIST.length]);
      expect(pictures).toMatchObject([{ whole: DRAWN, small: DRAWN }]);
      // As sharp as a photo, and lying down as the page does.
      expect(drawn[0]).toEqual({ width: 2000, height: 1413 });
      expect(kept).toBe(sent);
    });
    it('is not a book', async () => {
      const book = await PDFDocument.create();
      for (let page = 0; page < 7; page += 1) await photo(book, book.addPage([595, 842]));
      drawing();
      await rendering();
      await expect(openFile(file(await book.save()))).rejects.toThrow('páginas demais em foto');
    });
    /** The library draws a page for nobody here. */
    async function rendering() {
      const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
      const book = await PDFDocument.create();
      book.addPage();
      const page = await (await getDocument({ data: await book.save() }).promise).getPage(1);
      vi.spyOn(Object.getPrototypeOf(page) as typeof page, 'render').mockReturnValue({
        promise: Promise.resolve(),
      } as never);
    }
  });
});

describe('a photo', () => {
  const taken = (size = 8) => {
    const bytes = new Uint8Array(size);
    bytes.set([0xff, 0xd8, 0xff, 0xe0]);
    return new File([bytes], 'IMG_1.jpg', { type: 'image/jpeg' });
  };
  const opening = (open: () => Promise<object>) => {
    vi.stubGlobal('createImageBitmap', open);
    onTestFinished(() => void vi.stubGlobal('createImageBitmap', undefined));
  };
  it('is made small on the device, and kept as it was read', async () => {
    const drawn = drawing();
    const close = vi.fn();
    opening(async () => ({ width: 3000, height: 4000, close }));
    // Heavier than any document may be.
    const { grids, pictures, file: kept } = await openFile(taken(12 * 1024 * 1024));
    const small = { width: 825, height: 1100 };
    expect([grids, pictures]).toEqual([[], [{ whole: DRAWN, small: DRAWN, ...small }]]);
    expect(drawn).toEqual([{ width: 1500, height: 2000 }, small]);
    expect(close).toHaveBeenCalledOnce();
    expect([kept.name, kept.type, kept.size]).toEqual(['IMG_1.jpg', 'image/jpeg', 6]);
  });
  it('is refused when the device does not open it, or too heavy', async () => {
    opening(() => Promise.reject(new DOMException('The source image cannot be decoded')));
    await expect(openFile(taken())).rejects.toThrow('Este aparelho não abre essa foto');
    await expect(openFile(taken(25 * 1024 * 1024 + 1))).rejects.toThrow('pesada demais');
  });
  it('is a list as Claude writes it down: a line for each line, and a bar between the columns', () => {
    const lines = LIST.map(([number, name, mark], index) =>
      index ? `${number} | ${name} | ${mark}` : `| ${name} | 1,0 ou 7,0`,
    );
    const paper = readPaper(
      [gridOf(['Turma: 6A', 'Nº | Nome | **Prova**', '---|---|---', ...lines].join('\n'))],
      known,
    ) as Extract<Paper, { is: 'grades' }>;
    expect(paper.part.id).toBe(PROVA);
    expect(told(paper)).toEqual(WHOLE.slice(1));
    expect(paper.unsure).toMatchObject([{ text: '1,0 ou 7,0', marks: [1, 7] }]);
    expect(told(readPaper([gridOf('NADA')], known))).toBe(
      'Não achei uma lista com notas de uma turma sua.',
    );
  });

  describe('has where its lines are', () => {
    const SMALL = { width: 1000, height: 1400, whole: '', small: '' };
    /** The line that comes in this place, from the top. */
    const place = (index: number, page = 0) => ({
      page,
      from: { x: 0.05, y: (100 + index * 40) / 1000 },
      to: { x: 0.95, y: (110 + index * 40) / 1000 },
    });
    const said = (names: readonly string[]) =>
      names
        .map((name, index) => `50,${100 + index * 40},950,${110 + index * 40} | ${name}`)
        .join('\n');
    const PAPER = gridOf(
      [
        'ALANA DE TODOS OS ANOS',
        'Nota | Nº | Nome',
        '7,0 | 1 | Alana Prado',
        'NF | 2 | Breno Lima',
        '5,0 | 3 | Alana Reis',
        ' | 4 | Caio Nunes',
      ].join('\n'),
    );
    it.each([
      ['as they are', said(['Alana', 'Breno', 'Alana', 'Caio']), [0, 1, 2, 3]],
      ['with a name spelled otherwise', said(['ALLANA', 'Brenno', 'Alanna', 'Kaio']), [0, 1, 2, 3]],
      ['without one that was not seen', said(['Alana', 'Alana', 'Caio']), [0, null, 1, 2]],
      [
        'without one that nobody copied',
        said(['Alana', 'Breno', 'Yuri', 'Alana', 'Caio']),
        [0, 1, 3, 4],
      ],
      [
        'among what is no line',
        `Aqui:\n${said(['Alana', 'Breno'])}\n12,30 | Alana`,
        [0, 1, null, null],
      ],
      ['when none was', 'NADA', [null, null, null, null]],
    ])('by the first names, in their order: %s', (_, places, lines) => {
      expect(placed(PAPER, places, SMALL, 0).places).toEqual([
        undefined,
        undefined,
        ...lines.map((index) => (index === null ? undefined : place(index))),
      ]);
    });
    it('each of its student: also who has no grade in it, and who it may be', () => {
      const [first, second] = people as [Student, Student];
      const rows = [
        ['Nº', 'Nome', 'Prova'],
        ['', first.name, ''],
        // Of two of the class.
        ['', 'Breno Lima', '6,0'],
        ...LIST.slice(2),
      ];
      const names = rows.slice(1).map(([, name]) => name!.split(' ')[0]!);
      const paper = readPaper([placed(grid(rows), said(names), SMALL, 1)], known);
      expect(paper).toMatchObject({ is: 'grades', doubts: [{ value: 6, place: place(1, 1) }] });
      const { places } = paper as Extract<Paper, { is: 'grades' }>;
      expect(places.get(first.id)).toEqual(place(0, 1));
      expect(places.has(second.id)).toBe(false);
      expect(places.get(people[5]!.id)).toEqual(place(5, 1));
    });
  });

  it.each([
    ['straight', 0],
    ['tilted', 0.25],
    ['lying down', -Math.PI / 2],
  ])('has a light as long as a line, wherever it lies: %s', (_, turn) => {
    const at = (along: number, down: number) => ({
      x: 0.5 + along * Math.cos(turn) - down * Math.sin(turn),
      y: 0.5 + along * Math.sin(turn) + down * Math.cos(turn),
    });
    const places = new Map(
      ['ana', 'bia', 'caio'].map((id, index) => [
        id,
        { page: 1, from: at(-0.4, index * 0.05), to: at(0.4, index * 0.05) },
      ]),
    );
    const lines = linesOfPaper(places, undefined);
    expect(lines[0]!.turn).toBeCloseTo(turn);
    expect(lines[0]!.tall).toBeCloseTo(0.05);
    const idAt = (along: number, down: number, page = 1) =>
      lineAt(lines, page, at(along, down))?.id;
    expect([idAt(0, 0), idAt(-0.39, 0.05), idAt(0.39, 0.12)]).toEqual(['ana', 'bia', 'caio']);
    expect([idAt(0.5, 0), idAt(0, 0.2), idAt(0, 0, 0)]).toEqual([undefined, undefined, undefined]);
  });

  it('is brought near by two fingers and by a touch, with what is under them kept there', () => {
    const [paper, page] = [document.createElement('div'), document.createElement('span')];
    page.className = 'tp-page';
    paper.appendChild(page);
    // On a phone: a frame of 400 by 300, with a photo as wide as it, and taller.
    Object.defineProperty(paper, 'clientHeight', { value: 300 });
    paper.getBoundingClientRect = () => new DOMRect(0, 100, 400, 300);
    const zoom = () => Number(paper.style.getPropertyValue('--nearer') || 1);
    page.getBoundingClientRect = () =>
      new DOMRect(-paper.scrollLeft, 100 - paper.scrollTop, 400 * zoom(), 600 * zoom());
    const control = new AbortController();
    const touch = zoomOver(paper, control.signal);
    /** So many pixels apart, at the same height, with 150 and 200 between them. */
    const fingers = (name: string, apart?: number) => {
      const ends = apart ? [150 - apart / 2, 150 + apart / 2] : [150];
      const touches = ends.map((clientX) => ({ clientX, clientY: 200 }));
      const event = Object.assign(new Event(name, { cancelable: true }), { touches });
      paper.dispatchEvent(event);
      return event.defaultPrevented;
    };
    // One finger takes the paper somewhere, and two do not take the page.
    expect([fingers('touchstart'), fingers('touchstart', 100)]).toEqual([false, true]);
    fingers('touchmove', 200);
    expect([zoom(), paper.scrollLeft, paper.scrollTop]).toEqual([2, 150, 100]);
    fingers('touchmove', 5000);
    expect(zoom()).toBe(6);
    fingers('touchmove', 1);
    expect(zoom()).toBe(0.5);
    fingers('touchend');
    touch({ clientX: 0, clientY: 100 } as MouseEvent);
    expect(zoom()).toBe(2.2);
    touch({ clientX: 0, clientY: 100 } as MouseEvent);
    expect(zoom()).toBe(1);
    control.abort();
    fingers('touchstart', 100);
    fingers('touchmove', 200);
    expect(zoom()).toBe(1);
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
