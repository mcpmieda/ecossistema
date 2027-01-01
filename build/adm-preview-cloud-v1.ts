import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { PGlite } from '@electric-sql/pglite';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import sharp from 'sharp';
import * as XLSX from 'xlsx';
import type { memoryDriveV1 } from '../server/gradebook/application/teachers/cloud/memory-drive-v1';
import {
  readZipEntryV1,
  readZipPackageV1,
  rewriteZipPackageV1,
} from '../server/gradebook/onedrive-sync/links/zip-package-v1';

/*
 * The invented OneDrive of the preview: the folder of each teacher, with files of every kind and names as long as
 * the real ones, and what the school and the others sent.
 */
type Bytes = Uint8Array<ArrayBuffer>;
const ROOT = path.resolve(import.meta.dirname, '..');
const asset = async (name: string): Promise<Bytes> =>
  new Uint8Array(await readFile(path.join(ROOT, 'src/teachers', name)));

const LINES = [
  'Leia o texto com atenção antes de responder.',
  '1. Explique, com suas palavras, o que o autor quis dizer no segundo parágrafo.',
  '2. Dê um exemplo de como isso aparece no lugar onde você mora.',
  '3. Marque a alternativa correta e diga por que as outras estão erradas.',
];
async function invitedPdf(title: string, pages: number): Promise<Bytes> {
  const file = await PDFDocument.create();
  const [bold, font] = [
    await file.embedFont(StandardFonts.HelveticaBold),
    await file.embedFont(StandardFonts.Helvetica),
  ];
  for (let number = 1; number <= pages; number += 1) {
    const page = file.addPage([595, 842]);
    page.drawRectangle({ x: 0, y: 780, width: 595, height: 62, color: rgb(0.13, 0.16, 0.55) });
    page.drawText(title, { x: 42, y: 802, size: 20, font: bold, color: rgb(1, 1, 1) });
    for (const [index, line] of [...LINES, ...LINES].entries())
      page.drawText(line, { x: 42, y: 730 - index * 62, size: 12, font });
    page.drawText(`${number} / ${pages}`, { x: 290, y: 24, size: 9, font });
  }
  return new Uint8Array(await file.save());
}
const WORD = 'word/document.xml';
/** An exam as a teacher writes one: a title, a table on the top, bold words in the middle and lines to answer. */
const EXAM = `<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="32"/></w:rPr><w:t>AVALIAÇÃO DE LÍNGUA PORTUGUESA</w:t></w:r></w:p>
<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:t xml:space="preserve">Professora Helena, </w:t></w:r><w:r><w:rPr><w:b/></w:rPr><w:t>3º trimestre</w:t></w:r></w:p>
<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/></w:tblPr><w:tr><w:tc><w:p><w:r><w:t>Aluno:</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Turma: 7º A</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Data: 12/03/2027</w:t></w:r></w:p></w:tc></w:tr></w:tbl>
<w:p><w:r><w:t xml:space="preserve">1. Leia o texto com atenção e responda: </w:t></w:r><w:r><w:rPr><w:b/></w:rPr><w:t>o que o autor quis dizer</w:t></w:r><w:r><w:t xml:space="preserve"> no segundo parágrafo?</w:t></w:r></w:p>
<w:p><w:r><w:t>_______________________________________________</w:t></w:r></w:p>
<w:p><w:r><w:t>2. Dê um exemplo de como isso aparece no lugar onde você mora.</w:t></w:r></w:p>
<w:p><w:r><w:t>_______________________________________________</w:t></w:r></w:p>
<w:p><w:r><w:t>3. Marque a alternativa correta (questão dissertativa):</w:t></w:r></w:p>
<w:p><w:r><w:t>a) O cordel nasceu no Nordeste.</w:t></w:r></w:p>
<w:p><w:r><w:t>b) O cordel não tem rima.</w:t></w:r></w:p>
<w:p><w:r><w:t>Entregar até sexta-feira. Boa prova!</w:t></w:r></w:p>`;
async function examOf(blank: Bytes): Promise<Bytes> {
  const pack = readZipPackageV1(blank);
  const was = new TextDecoder().decode((await readZipEntryV1(pack, WORD))!);
  const now = was.replace(
    /(<w:body>)[\s\S]*?(<w:sectPr)/u,
    (_, open: string, end: string) => open + EXAM + end,
  );
  const made = await rewriteZipPackageV1(pack, new Map([[WORD, new TextEncoder().encode(now)]]));
  return new Uint8Array(made);
}
/** What is written in a document, as Microsoft would draw it: a line for each paragraph. */
async function drawn(bytes: Bytes): Promise<Bytes> {
  const xml = await readZipEntryV1(readZipPackageV1(bytes), WORD).catch(() => null);
  if (!xml) return invitedPdf('Atividade avaliativa', 3);
  const lines = [...new TextDecoder().decode(xml).matchAll(/<w:p[ >][\s\S]*?<\/w:p>/gu)].map(
    ([one]) => [...one.matchAll(/<w:t[^>]*>([^<]*)</gu)].map(([, text]) => text).join(''),
  );
  const file = await PDFDocument.create();
  const font = await file.embedFont(StandardFonts.Helvetica);
  const page = file.addPage([595, 842]);
  for (const [index, line] of lines.entries())
    page.drawText(line.replace(/[^\u0020-\u00ff]/gu, ' '), {
      x: 48,
      y: 790 - index * 30,
      size: index ? 11.5 : 15,
      font,
    });
  return new Uint8Array(await file.save());
}
/** As Microsoft draws the first page of a file. */
async function firstPage(title: string, colour: string, isWide: boolean): Promise<Bytes> {
  const [width, height] = isWide ? [320, 200] : [220, 300];
  const lines = Array.from({ length: isWide ? 5 : 11 }, (_, index) => {
    const long = width - 60 - ((index * 37) % 70);
    return `<rect x="24" y="${78 + index * 19}" width="${long}" height="6" rx="3" fill="#d5d9e6"/>`;
  });
  const drawn = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect width="100%" height="100%" fill="#fff"/><rect width="100%" height="12" fill="${colour}"/>
    <text x="24" y="52" font-family="Arial" font-size="17" font-weight="700" fill="#17193f">${title}</text>${lines.join('')}</svg>`;
  return new Uint8Array(await sharp(Buffer.from(drawn)).webp().toBuffer());
}

const DAY = 86_400_000;
const ago = (days: number) => new Date(Date.now() - days * DAY).toISOString();

export async function inventedCloudV1(make: typeof memoryDriveV1, pg: PGlite) {
  const pictures = new Map<string, Bytes>();
  const drive = make({
    picture: (name, bytes) => {
      if (/\.(?:jpe?g|png|webp)$/iu.test(name)) return { type: 'image/webp', bytes: bytes.buffer };
      const drawn = pictures.get(name);
      return drawn ? { type: 'image/webp', bytes: drawn.buffer } : null;
    },
    pdf: drawn,
  });
  const [blankWord, blankDeck] = [
    await examOf(await asset('cloud/assets/novo.docx')),
    await asset('cloud/assets/novo.pptx'),
  ];
  const book = XLSX.utils.book_new();
  const sheet = XLSX.utils.aoa_to_sheet([
    ['Turma', 'Atividade', 'Entregaram', 'Faltam'],
    ['6A', 'Maquete do relevo', 18, 4],
    ['6B', 'Maquete do relevo', 20, 2],
    ['7A', 'Cordel', 15, 7],
  ]);
  XLSX.utils.book_append_sheet(book, sheet, 'Entregas');
  const workbook = new Uint8Array(
    XLSX.write(book, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer,
  );
  const COLOURS: Record<string, string> = {
    docx: '#2b579a',
    xlsx: '#217346',
    pptx: '#c43e1c',
    pdf: '#c5283a',
  };
  const document = async (
    folder: string,
    name: string,
    days: number,
    bytes?: Bytes,
    by?: string,
  ) => {
    const end = name.split('.').at(-1)!;
    const title = name.slice(0, 20).replaceAll('&', 'e');
    pictures.set(
      name,
      await firstPage(title, COLOURS[end] ?? '#4a4e70', end === 'pptx' || end === 'xlsx'),
    );
    const content: Record<string, Bytes> = { docx: blankWord, xlsx: workbook, pptx: blankDeck };
    return drive.add(folder, name, {
      bytes: bytes ?? content[end] ?? new TextEncoder().encode(name),
      changedAt: ago(days),
      changedBy: by ?? 'HELENA DUARTE',
    });
  };
  const root = drive.add(null, 'PASTA DOS PROFESSORES');
  drive.add(root, 'PROFESSORES ANTIGOS');
  drive.add(null, 'CONTROLE DE NOTAS');
  const administration = drive.add(null, 'PEDAGÓGICO');
  const models = drive.add(administration, 'MODELOS DA ESCOLA');
  await document(models, 'Plano de aula 2027.docx', 9, undefined, 'SECRETARIA');
  await document(
    models,
    'Calendário letivo 2027.pdf',
    12,
    await invitedPdf('Calendário letivo', 1),
    'SECRETARIA',
  );
  // Where every teacher also puts things: two of Helena's, and one of a colleague beside them.
  const everybody = drive.add(administration, 'NUVEM DOS PROFESSORES');
  const projects = drive.add(everybody, 'DOCUMENTOS E PROJETOS', { changedAt: ago(200) });
  drive.add(everybody, 'APOSTILAS', { changedAt: ago(200) });
  await document(
    projects,
    'Projeto Água 2026.pdf',
    190,
    await invitedPdf('Projeto', 2),
    'SECRETARIA',
  );
  const byHelena = await document(everybody, 'Jogos para o 6º ano.docx', 2, undefined, 'Portal');
  const byMarcos = await document(everybody, 'Gincana de matemática.pptx', 4, undefined, 'Portal');
  const hers = drive.add(everybody, 'Feira de ciências', { changedAt: ago(1) });
  const inside = await document(hers, 'Cartaz da feira.docx', 1, undefined, 'Portal');
  const people = ['HELENA', 'MARCOS', 'RAFAEL', 'OTÁVIO', 'RENATA', 'BEATRIZ', 'FONTES'];
  const folders = new Map(people.map((name) => [name, drive.add(root, name)]));
  const helena = folders.get('HELENA')!;
  drive.things.get(helena)!.people = ['helena.duarte@escola.example'];
  drive.things.get(folders.get('MARCOS')!)!.people = ['marcos.tavares@escola.example'];

  const exams = drive.add(helena, 'Provas', { changedAt: ago(1) });
  const plans = drive.add(helena, 'Planos de aula', { changedAt: ago(3) });
  const photos = drive.add(helena, 'Fotos da feira de ciências', { changedAt: ago(20) });
  drive.add(helena, 'Projeto de leitura do 3º trimestre com as turmas da manhã', {
    changedAt: ago(31),
  });
  for (const [index, term] of ['1º trimestre', '2º trimestre', '3º trimestre'].entries()) {
    const folder = drive.add(exams, term, { changedAt: ago(index + 1) });
    for (const group of ['6A', '6B', '7A', '7B'])
      await document(folder, `Prova de Português ${group}.docx`, index * 30 + 2);
    await document(folder, 'Gabarito.pdf', index * 30 + 2, await invitedPdf('Gabarito', 1));
  }
  for (const week of [1, 2, 3, 4, 5, 6]) await document(plans, `Semana ${week}.docx`, week * 7);
  const subjects = [
    'ciencias',
    'arte',
    'geografia',
    'historia',
    'matematica',
    'portugues',
    'ingles',
    'redacao',
  ];
  for (const [index, subject] of subjects.entries())
    drive.add(photos, `IMG_20260${index + 1}14.jpg`, {
      bytes: await asset(`assets/materia-${subject}.webp`),
      changedAt: ago(20 + index),
      changedBy: 'HELENA DUARTE',
    });
  await document(
    helena,
    'AVALIAÇÃO DO 3º TRIMESTRE - LÍNGUA PORTUGUESA - VERSÃO FINAL CORRIGIDA.docx',
    0,
  );
  await document(helena, 'Entregas das turmas.xlsx', 1);
  await document(helena, 'Literatura de cordel.pptx', 2);
  await document(helena, 'Texto de apoio.pdf', 4, await invitedPdf('Texto de apoio', 12));
  drive.add(helena, 'Cartaz da mostra.jpg', {
    bytes: await asset('assets/escola-tarde.webp'),
    changedAt: ago(6),
    changedBy: 'HELENA DUARTE',
  });
  drive.add(helena, 'Recados.txt', {
    bytes: new TextEncoder().encode('Levar os cordéis do 7A.\nPedir o projetor para quinta.\n'),
    changedAt: ago(8),
    changedBy: 'HELENA DUARTE',
  });
  await document(helena, 'Lista de livros.docx', 45);
  const marcos = folders.get('MARCOS')!;
  const shared = await document(marcos, 'Jogos de frações.pptx', 5, undefined, 'MARCOS TAVARES');
  const { rows } = await pg.query<{ oid: string; nome: string }>(
    'SELECT oid::text,nome FROM gradebook.professor_conta',
  );
  const oid = (name: string) => rows.find(({ nome }) => nome.startsWith(name))!.oid;
  // Shared in the OneDrive itself: a folder of the school and a file of a colleague.
  const books = drive.add(administration, 'LIVROS DIDÁTICOS', { changedAt: ago(40) });
  drive.things.get(books)!.people = ['helena.duarte@escola.example'];
  await document(books, 'Português 7º ano.pdf', 40, await invitedPdf('Livro', 3), 'SECRETARIA');
  const project = await document(
    marcos,
    'Projeto interdisciplinar.docx',
    3,
    undefined,
    'MARCOS TAVARES',
  );
  drive.things.get(project)!.people = [
    'marcos.tavares@escola.example',
    'helena.duarte@escola.example',
  ];
  await pg.exec(`
    DELETE FROM gradebook.nuvem_indice;
    UPDATE gradebook.nuvem_leitura SET proximo=NULL,lidos=0,pronta_em=NULL,vez_ate=NULL;
    DELETE FROM gradebook.nuvem_envio; DELETE FROM gradebook.nuvem_lixeira; DELETE FROM gradebook.nuvem_mudanca;
    DELETE FROM gradebook.nuvem_de_todos;
    DELETE FROM gradebook.nuvem_professor;
    UPDATE gradebook.painel_professores SET nuvem=true,nuvem_pasta='${root}';
    INSERT INTO gradebook.nuvem_professor(oid,pasta) VALUES ('${oid('Helena')}','${helena}'),('${oid('Marcos')}','${marcos}');
    INSERT INTO gradebook.nuvem_envio(de,para,item,trilha,nome,pasta) VALUES
      ('${oid('Marcos')}','${oid('Helena')}','${shared}','${shared}','Jogos de frações.pptx',false),
      (NULL,NULL,'${everybody}','','NUVEM DOS PROFESSORES',true),
      (NULL,NULL,'${models}','','MODELOS DA ESCOLA',true);
    INSERT INTO gradebook.nuvem_de_todos(item,oid) VALUES ('${byHelena}','${oid('Helena')}'),
      ('${hers}','${oid('Helena')}'),('${inside}','${oid('Helena')}'),('${byMarcos}','${oid('Marcos')}');`);
  return drive;
}
