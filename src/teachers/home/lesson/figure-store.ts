import { calledV1, type FigureFoundV1 } from '../../../../shared/teachers/figures-v1';
import type { CloudItemV1, CloudTrailV1 } from '../../../../shared/teachers/cloud-v1';
import type { FigureV1, LessonSheetV1, MadeV1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { probePhotoSourceV1 } from '../../../../shared/student-photos/source-probe-v1';
import { openPicture } from '../../cloud/robot/light';
import { readContent, under } from '../../cloud/cloud-server';
import { kindOf } from '../../cloud/kinds';
import { nameOf, openedPart, partsIn, type Bytes } from '../../cloud/robot/zip-write';
import { bringFigure } from '../../server';
import { deviceOwner } from '../device';
import { inside } from '../papers/photo';
import { mediaOf, type Figures } from './document';
import { drawnOn } from './drawing';
import { shapesOf, toldOf } from './made';
import { widthOf } from './paper';

/*
 * The pictures of the sheets (BN-DEC-234), each by its mark, the sum of its bytes. They are kept on the device apart from
 * the sheet, where there is room for them: in the page while it is open, and in its own store for when it opens again. One
 * that the browser let go of comes back out of the Word of the sheet, in the Nuvem.
 */
/** Why there is no figure, in plain words. */
export class NoFigure extends Error {}
const LOST = 'Uma figura não está mais neste aparelho. Ponha de novo ou tire da folha.';
const OTHER = 'Esse arquivo não é uma figura que eu consiga abrir. Use JPG ou PNG.';
const HEAVY = 'Essa figura é pesada demais. Use uma menor.';

/** Some browsers have none, and say so only when it is asked for. */
const store = async () => caches.open(`folha-figuras ${deviceOwner()}`);
const addressOf = (mark: string) => `/folha/${mark}`;
/** By their marks: null is of one that is nowhere. */
const known = new Map<string, Bytes | null>();
const addresses = new Map<string, string>();
const hearers = new Set<() => void>();
export const hearFigures = (hearer: () => void) => {
  hearers.add(hearer);
  return () => {
    hearers.delete(hearer);
  };
};
function know(mark: string, bytes: Bytes | null): void {
  known.set(mark, bytes);
  for (const hear of hearers) hear();
}
/** Where the page shows it from; null when it is nowhere, and nothing while nobody knows. */
export function figureAddress(mark: string): string | null | undefined {
  const bytes = known.get(mark);
  if (!bytes) return bytes;
  const address =
    addresses.get(mark) ?? URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' }));
  addresses.set(mark, address);
  return address;
}

async function keep(bytes: Bytes): Promise<string> {
  const sum = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const mark = Array.from(sum.slice(0, 16), (byte) => byte.toString(16).padStart(2, '0')).join('');
  know(mark, bytes);
  // With no room there, it is in the page and in the Nuvem.
  await store()
    .then((kept) => kept.put(addressOf(mark), new Response(bytes)))
    .catch(() => undefined);
  return mark;
}
export const marksIn = (sheet: LessonSheetV1): string[] => [
  ...new Set(sheet.flatMap(({ piece }) => (piece.is === 'figure' ? [piece.mark] : []))),
];
/** As sharp as what is printed, and in more dots than a photo: it is all lines. */
const MADE = { wide: 1600, quality: 0.92 };
/** What the page draws, as a picture. */
async function pictured(made: MadeV1): Promise<Bytes> {
  const canvas = document.createElement('canvas');
  drawnOn(canvas, await shapesOf(made), MADE.wide);
  // At once: `toBlob` may take a second (docs/INTERFACES.md).
  const bytes = atob(inside(canvas.toDataURL('image/jpeg', MADE.quality)));
  canvas.width = 0;
  return Uint8Array.from(bytes, (byte) => byte.codePointAt(0)!);
}
/** The pictures of a sheet, wherever they are: `bring` gives the file of it that is in the Nuvem. */
export async function figuresOf(
  sheet: LessonSheetV1,
  bring: () => Promise<ArrayBuffer | null>,
): Promise<Figures> {
  const marks = marksIn(sheet);
  const lost = () => marks.filter((mark) => !known.get(mark));
  for (const mark of lost()) {
    const kept = await store()
      .then((all) => all.match(addressOf(mark)))
      .catch(() => undefined);
    if (kept) know(mark, new Uint8Array(await kept.arrayBuffer()));
  }
  // What was drawn here is drawn here again.
  for (const { piece } of sheet)
    if (piece.is === 'figure' && piece.made && !known.get(piece.mark))
      know(piece.mark, await pictured(piece.made));
  const gone = lost();
  const file = gone.length ? await bring().catch(() => null) : null;
  const inFile = new Map((file ? partsIn(file) : []).map((part) => [nameOf(part), part]));
  for (const mark of gone) {
    const part = inFile.get(mediaOf(mark));
    if (part) await keep(new Uint8Array(await openedPart(part)));
    else know(mark, null);
  }
  if (lost().length) throw new NoFigure(LOST);
  return new Map(marks.map((mark) => [mark, known.get(mark)!]));
}
/** Whether the page still has to look for one of them, to show it. */
export const isUnseen = (sheet: LessonSheetV1) => marksIn(sheet).some((mark) => !known.has(mark));
/** Lets go of the ones that are in no sheet of this device any more. */
export async function forgetFigures(sheets: readonly LessonSheetV1[]): Promise<void> {
  const used = new Set(sheets.flatMap(marksIn).map(addressOf));
  const all = await store();
  for (const { url } of await all.keys())
    if (!used.has(new URL(url).pathname)) await all.delete(url);
}

/** The photo of the best of phones: what is kept of it is a hundredth of that. */
const MOST_BYTES = 25 * 1024 * 1024;
/** From side to side of the paper, sharp enough in print. */
const DRAWN = { side: 1400, quality: 0.82 };
/** How much of the paper it takes as it begins, in square centimetres: a strip is wide, and a portrait is not tall. What
 * has more written in it is larger. */
const BEGINS = {
  drawing: { area: 42, wide: 16, tall: 9 },
  chart: { area: 62, wide: 16, tall: 9 },
  map: { area: 150, wide: 17, tall: 13 },
} as const;
/** A figure out of a file. It is drawn again on the device: what comes of it has no place, day or phone of the photo
 * written in it, and is light enough for the phone and for the Word. */
export async function figureFrom(file: Blob, alt: string): Promise<FigureV1> {
  if (file.size > MOST_BYTES) throw new NoFigure(HEAVY);
  const opened = await openPicture(await file.arrayBuffer());
  const bytes = await opened?.draw(DRAWN).finally(opened.close);
  if (!bytes) throw new NoFigure(OTHER);
  return figureOf(bytes, alt);
}
async function figureOf(
  bytes: Bytes,
  alt: string,
  begins: (typeof BEGINS)[keyof typeof BEGINS] = BEGINS.drawing,
): Promise<FigureV1> {
  const { width, height } = probePhotoSourceV1(bytes);
  const tall = height / width;
  const wide = widthOf(Math.min(Math.sqrt(begins.area / tall), begins.wide, begins.tall / tall));
  return { is: 'figure', text: '', alt, mark: await keep(bytes), tall, wide };
}
/** One that the page draws, with what it is made of, for it to be changed. */
export async function figureMade(made: MadeV1): Promise<FigureV1> {
  const [bytes, about] = await Promise.all([pictured(made), toldOf(made)]);
  return { ...(await figureOf(bytes, '', BEGINS[made.is])), ...about, made };
}
/** One that was found on the internet, with the page it came from. */
export async function figureOfWeb({ pass, title, page }: FigureFoundV1): Promise<FigureV1> {
  const file = await bringFigure(pass);
  if (!file) throw new NoFigure('Essa figura não veio. Escolha outra.');
  return { ...(await figureFrom(file, title)), source: { page } };
}
/** What a phone or a program calls a picture says nothing of it. */
const SAYS_NOTHING =
  /\d{3}|^(?:img|image|imagem|foto|photo|captura|screenshot|whatsapp|download)/iu;
/** What is seen in a figure, as far as the name of its file says. */
export function altOf(name: string): string {
  const said = name
    .replace(/\.\w+$/u, '')
    .replaceAll(/[_-]+/gu, ' ')
    .trim();
  return SAYS_NOTHING.test(said) ? '' : calledV1(said);
}
/** One of the pictures that the teacher has in the Nuvem. What this browser does not open, or is too heavy for it,
 * Microsoft draws. */
export async function figureInCloud({
  item,
  from,
}: {
  item: CloudItemV1;
  from: CloudTrailV1;
}): Promise<FigureV1> {
  if (kindOf(item).id !== 'picture') throw new NoFigure(`“${item.name}” não é uma imagem.`);
  const bring = async (how: 'file' | 'picture') =>
    figureFrom(new Blob([await readContent(under(from, item.id), how)]), altOf(item.name));
  if (item.size > MOST_BYTES) return bring('picture');
  return bring('file').catch((cause: unknown) => {
    if (cause instanceof NoFigure) return bring('picture');
    throw cause;
  });
}
