import {
  CLOUD_EDIT_BYTES_V1,
  CLOUD_TEXT_V1,
  type CloudEditV1,
  type CloudItemV1,
  type CloudReadV1,
} from '../../../../shared/teachers/cloud-v1';
import { endOf } from '../kinds';
import { withFigures } from './arranging';
import type { Line } from './pages';
import { linesOfText, plainTextOf } from './plain-text';

/*
 * What is written in a file of the teacher, for the robot to answer or to change it. All of it is done on the page:
 * the school only keeps the file, and Claude only sees the lines.
 */
export const WORDS = new Set(['docx', 'docm', 'pptx', 'pptm']);
/** Where there is more to change than what is written: an exam, with its questions and figures. */
export const isWord = ({ name }: Pick<CloudItemV1, 'name'>) =>
  ['docx', 'docm'].includes(endOf(name));
export const CELLS = new Set(['xlsx', 'xlsm']);
const ONLY_READ = new Set(['xls', 'xlsb', 'ods', 'pdf']);
const PLAIN = new Set(['txt', 'md', 'csv']);

/** Of before 2007: nothing here opens them to write, and their own program turns them into the ones of now. */
const OLD: Readonly<Record<string, string>> = {
  doc: 'do Word antigo',
  xls: 'do Excel antigo',
  ppt: 'do PowerPoint antigo',
};
export const isOld = ({ name }: Pick<CloudItemV1, 'name'>) => endOf(name) in OLD;
/** Why a file is not changed here, when it is for what it is. */
export function whyNotWritten({ name }: Pick<CloudItemV1, 'name'>): string {
  const old = OLD[endOf(name)];
  return old
    ? `é ${old} (.${endOf(name)}): abra no programa dele e salve como .${endOf(name)}x`
    : 'é de um tipo que eu só leio';
}
export const ONLY_ITS_OWN = 'está num formato de texto que só o programa dele abre';
export class NotReadable extends Error {}
export const canWrite = ({ name }: Pick<CloudItemV1, 'name'>) =>
  [WORDS, CELLS, PLAIN].some((ends) => ends.has(endOf(name)));
export const isCells = ({ name }: Pick<CloudItemV1, 'name'>) =>
  CELLS.has(endOf(name)) || ['xls', 'xlsb', 'ods'].includes(endOf(name));

async function linesOf(end: string, bytes: ArrayBuffer): Promise<Line[]> {
  if (WORDS.has(end)) {
    const { linesOfPages, linesOfHeads } = await import('./pages');
    const lines = await linesOfPages(bytes);
    if (!isWord({ name: `.${end}` })) return lines;
    const exam = await (await import('./word')).examOfWord(bytes);
    return [...(await linesOfHeads(bytes)), ...withFigures(lines, exam)];
  }
  if (end === 'pdf') {
    const { grids } = await (await import('../../home/papers/pdf')).pagesOfPdf(bytes);
    if (!grids.length)
      throw new NotReadable('é uma foto, e não consigo ler o que está nela por aqui');
    return grids
      .flatMap(({ rows }) => rows)
      .map((row, index) => [String(index + 1), row.filter(Boolean).join('  ')] as const);
  }
  if (PLAIN.has(end)) {
    const plain = plainTextOf(bytes);
    if (!plain) throw new NotReadable(ONLY_ITS_OWN);
    return linesOfText(plain.text);
  }
  return (await import('./cells')).linesOfCells(bytes);
}
export const canRead = ({ name, kind }: Pick<CloudItemV1, 'name' | 'kind'>) =>
  kind === 'file' && [WORDS, CELLS, ONLY_READ, PLAIN].some((ends) => ends.has(endOf(name)));
/** As many of the lines as go. */
export function fitting(all: readonly Line[], room: number): Pick<CloudReadV1, 'lines' | 'isCut'> {
  const lines: Line[] = [];
  let left = room;
  for (const line of all.filter(([, text, mark]) => text.trim() || mark)) {
    left -= line[1].length;
    if (left < 0) break;
    lines.push(line);
  }
  return { lines, isCut: left < 0 };
}
/** What is written in a file, as much of it as goes. */
export async function readWords(
  item: CloudItemV1,
  bring: () => Promise<ArrayBuffer>,
  room = CLOUD_TEXT_V1,
): Promise<CloudReadV1> {
  const end = endOf(item.name);
  if (!canRead(item)) throw new NotReadable('é de um tipo que eu não leio');
  if (item.size > CLOUD_EDIT_BYTES_V1) throw new NotReadable('é grande demais para eu ler');
  let all: Line[];
  try {
    all = await linesOf(end, await bring());
  } catch (cause) {
    if (cause instanceof NotReadable || (cause as Error).name === 'CloudError') throw cause;
    throw new NotReadable('não abriu para mim: pode ter senha ou estar com defeito');
  }
  return { name: item.name, isCells: isCells(item), ...fitting(all, room) };
}

export const CANNOT = {
  gone: 'não achei esse lugar no arquivo',
  formula: 'essa célula tem uma fórmula, e nela eu não mexo',
  equation: 'esse trecho tem uma equação, e nela só se mexe no Word',
  head: 'não achei esse nome no cabeçalho',
  tied: 'isso está preso numa tabela ou num campo, e só sai pelo Word',
};
/** The file with the changes, ready to go over the one there is. */
export async function editWords(
  item: CloudItemV1,
  bytes: ArrayBuffer,
  edits: readonly CloudEditV1[],
): Promise<Blob> {
  const end = endOf(item.name);
  if (WORDS.has(end)) {
    const made = await (await import('./pages')).editPages(bytes, edits);
    if (typeof made === 'string') throw new NotReadable(CANNOT[made]);
    return made;
  }
  if (CELLS.has(end)) {
    const made = await (await import('./cells')).editCells(bytes, edits);
    if (typeof made === 'string') throw new NotReadable(CANNOT[made]);
    return made;
  }
  if (!PLAIN.has(end)) throw new NotReadable(whyNotWritten(item));
  const plain = plainTextOf(bytes);
  if (!plain) throw new NotReadable(ONLY_ITS_OWN);
  const { text, written } = plain;
  const lines: (string | null)[][] = linesOfText(text).map(([, line]) => [line]);
  for (const { at, text: next, after } of edits) {
    const line = lines[Number(at) - 1];
    if (!line) throw new NotReadable(CANNOT.gone);
    if (after) line.push(next ?? '');
    else line[0] = next;
  }
  const kept = lines.flat().filter((line): line is string => line !== null);
  return written(kept.join(text.includes('\r\n') ? '\r\n' : '\n'));
}
