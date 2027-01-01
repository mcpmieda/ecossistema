// @vitest-environment jsdom
import { Blob as NodeBlob } from 'node:buffer';
import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { read, utils, write } from 'xlsx';
import { zipFilesV1 } from '../../server/gradebook/onedrive-sync/links/zip-package-v1';
import type { CloudEditV1, CloudItemV1 } from '../../shared/teachers/cloud-v1';
import { workbookOf } from '../../src/teachers/cloud/robot/cells';
import { mayBeOfFiles, orderIn } from '../../src/teachers/cloud/robot/orders';
import { documentOf } from '../../src/teachers/cloud/robot/pages';
import { editWords, readWords } from '../../src/teachers/cloud/robot/words';
import { filesIn } from '../../src/teachers/home/papers/zip';

// The one of the test's page does not open what is packed, as a browser's does.
vi.stubGlobal('Blob', NodeBlob);

const item = (name: string, kind: CloudItemV1['kind'] = 'file'): CloudItemV1 => ({
  id: name,
  name,
  kind,
  children: null,
  size: 1000,
  changedAt: '2027-01-01T12:00:00Z',
  changedBy: null,
  version: 'v1',
  web: null,
  program: null,
  canChange: true,
});
const bytesOf = async (blob: Blob) => blob.arrayBuffer();
const asset = (name: string) => {
  const file = readFileSync(`src/teachers/cloud/assets/${name}`);
  return file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer;
};
/** For a program of the Office to open them, where there is one. */
const keep = async (name: string, file: ArrayBuffer) =>
  process.env.NUVEM_ARQUIVOS &&
  writeFileSync(`${process.env.NUVEM_ARQUIVOS}/${name}`, Buffer.from(file));
const edit = (at: string, text: string | null, after = false): CloudEditV1 => ({ at, text, after });
async function linesIn(name: string, file: ArrayBuffer) {
  const { lines } = await readWords(item(name), async () => file);
  return Object.fromEntries(lines);
}
const change = async (name: string, file: ArrayBuffer, ...edits: CloudEditV1[]) =>
  bytesOf(await editWords(item(name), file, edits));
const partOf = (file: ArrayBuffer, name: string) =>
  filesIn(file)
    .find((one) => one.name === name)!
    .text();

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const word = (body: string) =>
  zipFilesV1(
    (async function* () {
      const bytes = (text: string) => new TextEncoder().encode(text);
      yield ['word/styles.xml', bytes('<estilos/>')] as const;
      const open = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${W}>`;
      yield [
        'word/document.xml',
        bytes(`${open}<w:body>${body}<w:sectPr/></w:body></w:document>`),
      ] as const;
    })(),
  );

describe('a Word document changed by the robot', () => {
  const run = (text: string, looks = '') =>
    `<w:r>${looks && `<w:rPr>${looks}</w:rPr>`}<w:t xml:space="preserve">${text}</w:t></w:r>`;
  const BODY = [
    `<w:p><w:pPr><w:jc w:val="center"/></w:pPr>${run('Prova de ')}${run('Português', '<w:b/>')}${run(' do 7A')}</w:p>`,
    '<w:p/>',
    `<w:p>${run('Nome:')}<w:r><w:tab/></w:r>${run('Data: 15/03')}</w:p>`,
    `<w:tbl><w:tr><w:tc><w:p>${run('Questão 1')}</w:p></w:tc><w:tc><w:p>${run('2,0')}</w:p></w:tc></w:tr></w:tbl>`,
  ].join('');

  it('keeps how everything else looks, and only the letters that change are others', async () => {
    const before = await bytesOf(new Blob([(await word(BODY)) as never]));
    expect(await linesIn('a.docx', before)).toEqual({
      1: 'Prova de Português do 7A',
      3: 'Nome:\tData: 15/03',
      4: 'Questão 1',
      5: '2,0',
    });
    const after = await change(
      'a.docx',
      before,
      edit('1', 'Prova final de Português do 7B'),
      edit('3', 'Nome:\tData: 16/03'),
      edit('5', null),
      edit('4', 'Bônus', true),
      edit('4', 'Extra', true),
    );
    const text = await partOf(after, 'word/document.xml');
    expect(text).toContain('<w:b/></w:rPr><w:t xml:space="preserve">Português</w:t>');
    expect(text).toContain('<w:t xml:space="preserve">Prova final de </w:t>');
    expect(text).toContain('<w:tab/>');
    // The only paragraph of a cell stays, without a word.
    expect(text.match(/<w:tc>/gu)).toHaveLength(2);
    expect(Object.values(await linesIn('a.docx', after))).toEqual([
      'Prova final de Português do 7B',
      'Nome:\tData: 16/03',
      'Questão 1',
      'Bônus',
      'Extra',
    ]);
    expect(await partOf(after, 'word/styles.xml')).toBe('<estilos/>');
  });
  it('changes nothing when one of the places is not there', async () => {
    const before = await bytesOf(new Blob([(await word(BODY)) as never]));
    await expect(change('a.docx', before, edit('1', 'x'), edit('40', 'y'))).rejects.toThrow(
      'não achei esse lugar',
    );
  });
  it('is made from a blank one, with its titles and its lists', async () => {
    const made = await bytesOf(
      await documentOf(asset('novo.docx'), ['# Reunião <geral>', 'Dia 15 & 16', '- Notas']),
    );
    expect(Object.values(await linesIn('a.docx', made))).toEqual([
      'Reunião <geral>',
      'Dia 15 & 16',
      'Notas',
    ]);
    const text = await partOf(made, 'word/document.xml');
    expect(text).toContain('w:val="Heading1"');
    expect(text).toContain('w:val="ListBullet"');
    expect(text).toContain('<w:sectPr');
    await keep('novo.docx', made);
    await keep(
      'mudado.docx',
      await change('a.docx', made, edit('2', 'Dia 17'), edit('3', 'Saída', true)),
    );
  });
});

describe('a workbook changed by the robot', () => {
  const book = () => {
    const sheet = utils.aoa_to_sheet([
      ['Turma', 'Entregaram', 'Dia'],
      ['6A', 18, null],
      ['6B', 20, null],
      ['Total', null, null],
    ]);
    sheet.C2 = { t: 'n', v: 46_100, z: 'dd/mm/yyyy' };
    sheet.B4 = { t: 'n', v: 38, f: 'SUM(B2:B3)' };
    const whole = utils.book_new();
    utils.book_append_sheet(whole, sheet, 'Entregas do 1º');
    return write(whole, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
  };
  it('has numbers, words, days and new lines in their places, and is worked out again', async () => {
    expect(await linesIn('a.xlsx', book())).toMatchObject({
      'Entregas do 1º!B2': '18',
      'Entregas do 1º!B4': '38 (fórmula)',
    });
    const after = await change(
      'a.xlsx',
      book(),
      edit('Entregas do 1º!B2', '19,5'),
      edit('Entregas do 1º!C2', '20/03/2027'),
      edit('Entregas do 1º!A3', 'Sexto <B>'),
      edit('Entregas do 1º!A6', '7A'),
      edit('Entregas do 1º!C3', null),
    );
    const sheet = read(new Uint8Array(after), { type: 'array' }).Sheets['Entregas do 1º']!;
    expect([sheet.B2, sheet.A3, sheet.A6].map((cell: { v: unknown }) => cell.v)).toEqual([
      19.5,
      'Sexto <B>',
      '7A',
    ]);
    expect((sheet.C2 as { w: string }).w).toBe('20/03/2027');
    expect((sheet.B4 as { f: string }).f).toBe('SUM(B2:B3)');
    expect(await partOf(after, 'xl/workbook.xml')).toContain('fullCalcOnLoad="1"');
    await keep('mudado.xlsx', after);
  });
  it('never has a formula written over, nor a place that is not there', async () => {
    await expect(change('a.xlsx', book(), edit('Entregas do 1º!B4', '40'))).rejects.toThrow(
      'tem uma fórmula',
    );
    for (const at of ['Outra!A1', 'Entregas do 1º!4', 'A1'])
      await expect(change('a.xlsx', book(), edit(at, 'x'))).rejects.toThrow('não achei esse lugar');
  });
  it('is made with its columns', async () => {
    const made = await bytesOf(
      await workbookOf(asset('novo.xlsx'), ['Nome | Nota', 'Lista | 8,5']),
    );
    expect(Object.values(await linesIn('a.xlsx', made))).toEqual(['Nome', 'Nota', 'Lista', '8.5']);
    await keep('novo.xlsx', made);
  });
});

it('a text goes line by line, and a file that is only read stays as it is', async () => {
  const text = await bytesOf(new Blob(['um\r\ndois\r\n\r\nquatro']) as never);
  const after = await change('a.txt', text, edit('2', null), edit('4', 'cinco', true));
  expect(new TextDecoder().decode(after)).toBe('um\r\n\r\nquatro\r\ncinco');
  await expect(change('a.xls', text, edit('1', 'x'))).rejects.toThrow('salve como .xlsx');
  await expect(readWords(item('a.exe'), async () => text)).rejects.toThrow('tipo que eu não leio');
  await expect(readWords(item('a.docx'), async () => text)).rejects.toThrow('não abriu para mim');
  const cut = await readWords(item('a.txt'), async () => text, 7);
  expect([cut.lines.map(([, line]) => line), cut.isCut]).toEqual([['um', 'dois'], true]);
});

describe('what the page understands by itself', () => {
  const LIST = [
    item('Provas', 'folder'),
    item('Planos de aula', 'folder'),
    item('AVALIAÇÃO DO 3º TRIMESTRE.docx'),
    item('Lista de livros.docx'),
    item('Lista de livros 7º ano.docx'),
    item('Literatura de cordel.pptx'),
    item('Semana 1.docx'),
    item('Semana 2.docx'),
  ];
  it.each([
    ['abre a pasta provas', { do: 'open', n: 1 }],
    ['robô, me mostra a lista de livros', { do: 'open', n: 4 }],
    ['éee abre aí a avaliação', { do: 'open', n: 3 }],
    ['baixa o cordel', { do: 'save', n: [6] }],
    ['exclui a literatura de cordel', { do: 'drop', n: [6] }],
    ['cadê a prova do 7B?', { do: 'find', text: 'prova do 7b' }],
    ['procura gabarito', { do: 'find', text: 'gabarito' }],
    ['cria uma pasta chamada Férias de Julho', { do: 'folder', name: 'Férias de Julho' }],
    ['cria uma pasta prova e gabarito', { do: 'folder', name: 'Prova e gabarito' }],
    ['abre a lixeira', { do: 'go', to: 'bin' }],
    ['volta pra pasta de cima', { do: 'go', to: 'up' }],
    ['compartilhados', { do: 'go', to: 'shared' }],
    ['o que tem aqui?', { do: 'say', line: '2 pastas e 6 arquivos aqui.' }],
  ])('%s', (text, order) => {
    expect(orderIn(text, LIST)).toMatchObject(order);
  });
  /** With the list of books open, and a folder the school shows to all. */
  const HAND = { picked: [4], everybody: ['NUVEM DOS PROFESSORES'] };
  it.each([
    ['abre aí aquela pasta de todo mundo por favor', { do: 'go', to: 'everybody' }],
    ['o que tem na nuvem dos professores?', { do: 'go', to: 'everybody', of: 0 }],
    ['então, é... manda esse documento aqui pra pasta de todo mundo', { do: 'give', n: [4] }],
    ['envia o cordel pros outros professores', { do: 'give', n: [6] }],
    ['manda para todos o arquivo avaliação', { do: 'give', n: [3] }],
    ['me baixa a pasta de provas inteirinha', { do: 'save', n: [1] }],
    ['quero baixar todos os arquivos dessa pasta', { do: 'save', n: [] }],
    ['o que foi que eu joguei fora ontem', { do: 'dropped', when: 'yesterday' }],
    ['quais são os arquivos que estão na lixeira', { do: 'dropped', when: '' }],
    ['apaguei um arquivo sem querer', { do: 'restore', name: '' }],
    ['traz a prova do 7A de volta', { do: 'restore', name: 'prova do 7a' }],
    ['recupera pra mim o arquivo dos recados', { do: 'restore', name: 'recados' }],
    ['quem mandou esse arquivo?', { do: 'who', n: 4 }],
    ['quanto tempo fica na lixeira?', { do: 'say', line: expect.stringContaining('30 dias') }],
    ['quem vê a nuvem dos professores?', { do: 'say', line: expect.stringContaining('Todos') }],
    [
      'como faço pra baixar uma pasta inteira',
      { do: 'say', line: expect.stringContaining('1 GB') },
    ],
  ])('of everybody, of a whole folder and of the bin: %s', (text, order) => {
    expect(orderIn(text, LIST, HAND)).toEqual(order);
  });
  it.each([
    'manda esse arquivo para a Helena',
    'traz as notas do 7A',
    'coloca nota 8 pra todos',
    'dá 2 pontos para todos os alunos',
    'quem faltou ontem?',
  ])('takes nothing like it for that: %s', (text) => {
    expect(orderIn(text, LIST, HAND)).toBeNull();
  });
  it('opens the file beside the one that is open, and none past the end', () => {
    const from = (n: number, text: string) => orderIn(text, LIST, { ...HAND, picked: [n] });
    for (const said of ['próxima', 'ok, próxima', 'passa pra próxima da pasta', 'abre o seguinte'])
      expect([said, from(4, said)]).toEqual([said, { do: 'open', n: 5 }]);
    expect(from(4, 'volta pra anterior')).toEqual({ do: 'open', n: 3 });
    // A folder is no file, and with nothing open there is none beside it.
    expect(from(3, 'anterior')).toMatchObject({ do: 'say' });
    expect(from(8, 'próximo arquivo')).toMatchObject({ do: 'say' });
    expect(orderIn('próxima', LIST)).toBeNull();
  });
  it('finds them by what their names tell, as the school writes them', () => {
    const SCHOOL = [
      'AVALIAÇÃO DE HISTÓRIA DO I TRIMESTRE - 6º ANO',
      'AVALIAÇÃO DE HISTÓRIA DO I TRIMESTRE - 9º ANO prova 1',
      'AVALIAÇÃO DE HISTÓRIA DO I TRIMESTRE - 9º ANO prova 2',
      'AVALIAÇÃO PARALELA DE HISTÓRIA DO I TRIMESTRE - 9º ANO',
      'I ATIVIDADE DE HISTÓRIA DO I TRIMESTRE – 7º ANO A',
      'I ATIVIDADE DE HISTÓRIA DO I TRIMESTRE – 7º ANO C (ADAPTADA)',
      'II ATIVIDADE DE HISTÓRIA DO I TRIMESTRE – 7º ANO A',
      'II ATIVIDADE DE HISTÓRIA DO I TRIMESTRE – 8º ANO',
    ].map((name) => item(`${name}.docx`));
    const found = (text: string, picked: number[] = []) => {
      const order = orderIn(text, SCHOOL, { picked, everybody: [] });
      if (order?.do === 'ask')
        return order.choices.map((one) => SCHOOL.findIndex(({ name }) => one.endsWith(name)) + 1);
      return order && 'n' in order ? order.n : order;
    };
    expect(found('abre a prova do sexto')).toBe(1);
    // Of two it asks, and the paralela is none of them.
    expect(found('abre a avaliação do 9º')).toEqual([2, 3]);
    expect(found('abre a paralela do nono')).toBe(4);
    expect(found('abre a segunda atividade do oitavo')).toBe(8);
    expect(found('apaga a II atividade do 7o')).toEqual([7]);
    expect(found('abre a primeira atividade do 7C')).toBe(6);
    // The one with nothing else in its name opens, and to delete one it asks.
    expect(found('abre a I atividade do 7º')).toBe(5);
    expect(found('apaga a I atividade do 7º')).toEqual([5, 6]);
    for (const said of [
      'abre a I atividade do 8º',
      'abre a prova do 6º do 2º tri',
      'abre a recuperação do 9º',
    ])
      expect([said, found(said)]).toEqual([said, null]);
    const subjects = ['ARTE', 'ÉTICA E CIDADANIA'].map((one) =>
      item(`AVALIAÇÃO DE ${one} - 6º ANO.docx`),
    );
    expect(orderIn('abre a prova do sexto', subjects)).toMatchObject({ do: 'ask' });
    // Only what it is, with a folder of them there.
    const all = [item('ATIVIDADES 2027', 'folder'), ...SCHOOL];
    expect(orderIn('abre a pasta atividades', all)).toEqual({ do: 'open', n: 1 });
    // The one after it of the same year, and the same one of another.
    expect(found('próxima', [5])).toBe(7);
    expect(found('agora a do oitavo', [7])).toBe(8);
    expect(found('agora a do sexto', [7])).toBeNull();
    expect(found('abre a prova do sexto', [5])).toBe(1);
  });
  it('asks which one, among a few', () => {
    expect(orderIn('abre a semana', LIST)).toEqual({
      do: 'ask',
      line: 'Qual deles?',
      choices: ['Abrir Semana 1.docx', 'Abrir Semana 2.docx'],
    });
  });
  it.each([
    'apaga tudo',
    'exclui a prova e a lista',
    'muda a data da prova pro dia 15',
    'abre a prova do 9C',
    'junta as duas listas numa pasta',
    'quem está abaixo da média no 7A?',
    'não abre a pasta provas',
    // Of two things, and with the name of a test.
    'cria pasta Poetas e põe a lista de livros dentro',
    'cria a pasta Poetas e joga a avaliação lá',
    'recuperação do 7º: 4 páginas, quero numa folha frente e verso',
  ])('leaves to Claude: %s', (text) => {
    expect(orderIn(text, LIST)).toBeNull();
  });
  it('tells what may be of the files from what is of the classes', () => {
    expect(mayBeOfFiles('abre a prova do 9C', LIST)).toBe(true);
    expect(mayBeOfFiles('mostra as notas do 7A', LIST)).toBe(false);
    expect(mayBeOfFiles('quem está abaixo da média no 7A?', LIST)).toBe(false);
  });
});
