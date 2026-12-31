import {
  getDocument,
  GlobalWorkerOptions,
  OPS,
  Util,
  type PDFPageProxy,
} from 'pdfjs-dist/legacy/build/pdf.mjs';
import worker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import decoder from 'pdfjs-dist/wasm/jbig2_nowasm_fallback.js?url';
import 'pdfjs-dist/wasm/openjpeg_nowasm_fallback.js?url';
import { LOCKED, NotRead } from './file-kind';
import type { Grid } from './lists';
import type { Opened } from './open';
import { pictureOf, SIDE, type Picture } from './photo';
import { rowsIn, type Piece } from './places';

GlobalWorkerOptions.workerSrc = worker;
/** Where the library finds by itself, by their names, what opens the pictures of an office scanner. */
const DECODERS = decoder.slice(0, decoder.lastIndexOf('/') + 1);

/** The lists of a teacher's classes; a book is something else. */
const PAGES = 40;
/** What was typed in the fields of a form, or put over the page, where it is seen. */
type Note = {
  fieldValue?: unknown;
  subtype?: string;
  contentsObj?: { str: string };
  rect: number[];
};
async function filledIn(page: PDFPageProxy) {
  const notes = (await page.getAnnotations()) as Note[];
  return notes.flatMap(({ fieldValue, subtype, contentsObj, rect: [left, down, right, up] }) => {
    const text = subtype === 'FreeText' ? contentsObj?.str : fieldValue;
    if (typeof text !== 'string') return [];
    const size = up! - down!;
    return [{ str: text, transform: [size, 0, 0, size, left, down], width: right! - left! }];
  });
}
const quarter = Math.PI / 2;
/** Where each piece of text is, read as whoever turns the page to read it. */
async function piecesOf(page: PDFPageProxy): Promise<Piece[]> {
  const { items } = await page.getTextContent();
  const { transform } = page.getViewport({ scale: 1 });
  const placed = [...items, ...(await filledIn(page))].flatMap((item) => {
    if (!('str' in item)) return [];
    const [a, b, c, d, x, y] = Util.transform(transform, item.transform) as number[];
    const turn = (Math.round(Math.atan2(b!, a!) / quarter) + 4) % 4;
    return [{ text: item.str, width: item.width, size: Math.hypot(c!, d!), x: x!, y: y!, turn }];
  });
  const count = (turn: number) => placed.filter((piece) => piece.turn === turn).length;
  const turned = [0, 1, 2, 3].sort((a, b) => count(b) - count(a))[0]!;
  return placed
    .filter(({ turn }) => turn === turned)
    .map(({ text, width, size, x, y }) => {
      const [left, down] = [
        [x, y],
        [y, -x],
        [-x, -y],
        [-y, x],
      ][turned] as [number, number];
      return { text, left, right: left + width, y: down, size };
    });
}

/** With pictures over more of it than this, and fewer letters than these seen over them, a page is the photo of a paper.
 * What a program guessed is in the photo, and wrote where nobody sees it, is not read: a digit of it may be another. */
const [COVERED, LETTERS] = [0.5, 100];
const PICTURES = new Set([
  OPS.paintImageXObject,
  OPS.paintInlineImageXObject,
  OPS.paintImageMaskXObject,
]);
const UNSEEN = 3;
async function isPhoto(page: PDFPageProxy): Promise<boolean> {
  const { fnArray, argsArray } = await page.getOperatorList();
  const { width, height } = page.getViewport({ scale: 1, rotation: 0 });
  let now = [1, 0, 0, 1, 0, 0];
  const before: number[][] = [];
  let [covered, letters, way] = [0, 0, 0];
  for (const [at, operation] of fnArray.entries()) {
    const [first] = (argsArray[at] as unknown[]) ?? [];
    if (operation === OPS.save) before.push(now);
    else if (operation === OPS.restore) now = before.pop() ?? now;
    else if (operation === OPS.transform) now = Util.transform(now, argsArray[at] as number[]);
    else if (operation === OPS.setTextRenderingMode) way = first as number;
    else if (operation === OPS.showText && way !== UNSEEN) letters += (first as unknown[]).length;
    if (!PICTURES.has(operation)) continue;
    const [a, b, c, d] = now as [number, number, number, number];
    const share = Math.abs(a * d - b * c) / (width * height);
    covered += share;
    // What was written before a picture of the page is under it.
    if (share > COVERED) letters = 0;
  }
  return covered > COVERED && letters < LETTERS;
}

async function photographed(page: PDFPageProxy): Promise<Picture> {
  const { width, height } = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: SIDE / Math.max(width, height) });
  const canvas = Object.assign(document.createElement('canvas'), {
    width: Math.round(viewport.width),
    height: Math.round(viewport.height),
  });
  // Drawn to be printed, it does not stop while the page is out of sight.
  await page.render({ canvas, viewport, intent: 'print' }).promise;
  return pictureOf(canvas, canvas);
}

/** A class has one or two pages; of more than this in photos somebody sent a book. */
const PHOTOS = 6;
const MANY = 'Esse PDF tem páginas demais em foto. Mande só as da lista.';
/** The pages of a PDF: of each its lines and columns or, of one that is a photo, the photo. */
export async function pagesOfPdf(bytes: ArrayBuffer): Promise<Omit<Opened, 'file'>> {
  const task = getDocument({ data: bytes, useWasm: false, wasmUrl: DECODERS });
  try {
    const file = await task.promise;
    const [grids, pictures]: [Grid[], Picture[]] = [[], []];
    for (let number = 1; number <= Math.min(file.numPages, PAGES); number += 1) {
      const page = await file.getPage(number);
      if (await isPhoto(page)) {
        if (pictures.length === PHOTOS) throw new NotRead(MANY);
        pictures.push(await photographed(page));
      } else grids.push({ name: '', rows: rowsIn(await piecesOf(page)) });
      page.cleanup();
    }
    return { grids, pictures };
  } catch (cause) {
    throw (cause as Error).name === 'PasswordException' ? new NotRead(LOCKED) : cause;
  } finally {
    void task.destroy();
  }
}
