import { PAPER_BYTES_V1 } from '../../../../shared/teachers/paper-v1';
import { filesIn } from './zip';

/*
 * What a file is, by how it begins and not by its name: a video called "notas.pdf" is still a video. What is no
 * paper with grades is refused before anything of it is read.
 */
export type Kind = 'photo' | 'pdf' | 'excel' | 'word';
/** Why a file is not read, in plain words. */
export class NotRead extends Error {}

/** The photo of the best of phones: it is made small on the device, and what leaves is a hundredth of it. */
const PHOTO_BYTES = 25 * 1024 * 1024;
/** A sheet painted to its last line is small until it is open, and then a phone cannot hold it. */
const MOST_OPEN = 60 * 1024 * 1024;
const HEAVY = 'Esse arquivo é pesado demais. Mande só a lista da turma.';
const HEAVY_PHOTO = 'Essa foto é pesada demais. Mande uma menor.';
const OTHER = 'Esse tipo de arquivo eu não leio. Mande uma foto, Excel, Word ou PDF.';
const VIDEO = 'Vídeo eu não leio. Mande uma foto da lista, ou Excel, Word ou PDF.';
export const LOCKED = 'Esse arquivo tem senha. Tire a senha e mande de novo.';
const OLD_WORD = 'Esse Word é do formato antigo. Salve como .docx e mande de novo.';

/** What the first bytes, read as letters, say. An `ftyp` is of a photo of an iPhone or, of anything else, a video. */
const BEGINS: readonly (readonly [
  begins: RegExp,
  is: 'photo' | 'pdf' | 'zip' | 'old' | 'page' | NotRead,
])[] = [
  [/^ÿØÿ|^.PNG|^RIFF.{4}WEBP|^GIF8|^BM/su, 'photo'],
  [/^.{4}ftyp(?:hei|hev|mif|msf|avi)/su, 'photo'],
  [/^.{4}ftyp|^.Eß£|^RIFF.{4}AVI/su, new NotRead(VIDEO)],
  [/%PDF-/u, 'pdf'],
  [/^PK\p{Cc}{2}/u, 'zip'],
  [/^ÐÏ\p{Cc}à/u, 'old'],
  // What many systems export as a workbook, and Excel opens.
  [/^(?:ï»¿)?\s*<(?:!doctype html|html|head|meta|style|body|table|\?xml)\b/iu, 'page'],
];
/** Where a PDF may still begin, after what some programs put before it. */
const HEAD = 1024;

const lettersOf = async (part: Blob) =>
  new TextDecoder('latin1').decode(new Uint8Array(await part.arrayBuffer()));
/** The name of a part of an old file, as it is written there also when it is locked. */
const wide = (name: string) => [...name].map((letter) => `${letter}\0`).join('');
async function insideOld(file: Blob): Promise<Kind> {
  const all = await lettersOf(file);
  if (all.includes(wide('EncryptedPackage'))) throw new NotRead(LOCKED);
  if (all.includes(wide('Workbook')) || all.includes(wide('Book'))) return 'excel';
  throw new NotRead(all.includes(wide('WordDocument')) ? OLD_WORD : OTHER);
}
async function insideZip(file: Blob): Promise<Kind> {
  const files = filesIn(await file.arrayBuffer());
  const has = (part: string) => files.some(({ name }) => name.startsWith(part));
  const kind = (has('word/document') && 'word') || (has('xl/workbook') && 'excel');
  if (!kind) throw new NotRead(OTHER);
  if (files.reduce((all, { size }) => all + size, 0) > MOST_OPEN) throw new NotRead(HEAVY);
  return kind;
}
/** What a file is, when it is one of those that may have a list and is not too heavy for it. */
export async function kindOf(file: Blob): Promise<Kind> {
  const head = await lettersOf(file.slice(0, HEAD));
  const is = BEGINS.find(([begins]) => begins.test(head))?.[1] ?? new NotRead(OTHER);
  if (is instanceof NotRead) throw is;
  if (is === 'photo') {
    if (file.size > PHOTO_BYTES) throw new NotRead(HEAVY_PHOTO);
    return is;
  }
  if (file.size > PAPER_BYTES_V1) throw new NotRead(HEAVY);
  if (is === 'pdf') return is;
  if (is === 'page') return 'excel';
  return is === 'zip' ? insideZip(file) : insideOld(file);
}
