import {
  getDocument,
  GlobalWorkerOptions,
  OPS,
  Util,
  type PDFPageProxy,
} from 'pdfjs-dist/legacy/build/pdf.mjs';
import worker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import { LOCKED, NotRead } from './file-kind';
import type { Grid } from './lists';
import { rowsIn, type Piece } from './places';

GlobalWorkerOptions.workerSrc = worker;

/** The lists of a teacher's classes; a book is something else. */
const PAGES = 40;
/** What was typed in the fields of a form, where it is seen. */
async function filledIn(page: PDFPageProxy) {
  const fields = (await page.getAnnotations()) as { fieldValue?: unknown; rect: number[] }[];
  return fields.flatMap(({ fieldValue, rect: [left, down, right, up] }) =>
    typeof fieldValue === 'string'
      ? [
          {
            str: fieldValue,
            transform: [up! - down!, 0, 0, up! - down!, left, down],
            width: right! - left!,
          },
        ]
      : [],
  );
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

/** A picture over more of the page than this is a scanned one. Text that a program guessed under it is not read: a digit
 * of it may be another one. */
const SCANNED = 0.5;
const PICTURES = new Set([
  OPS.paintImageXObject,
  OPS.paintInlineImageXObject,
  OPS.paintImageMaskXObject,
]);
async function isScanned(page: PDFPageProxy): Promise<boolean> {
  const { fnArray, argsArray } = await page.getOperatorList();
  const { width, height } = page.getViewport({ scale: 1, rotation: 0 });
  let now = [1, 0, 0, 1, 0, 0];
  const before: number[][] = [];
  return fnArray.some((operation, at) => {
    if (operation === OPS.save) before.push(now);
    else if (operation === OPS.restore) now = before.pop() ?? now;
    else if (operation === OPS.transform) now = Util.transform(now, argsArray[at] as number[]);
    if (!PICTURES.has(operation)) return false;
    const [a, b, c, d] = now as [number, number, number, number];
    return Math.abs(a * d - b * c) > SCANNED * width * height;
  });
}

const PICTURE = 'Esse PDF é uma foto da folha, sem texto. Mande Excel, Word ou PDF com texto.';
/** The pages of a PDF, each with its lines and columns. */
export async function gridsOfPdf(bytes: ArrayBuffer): Promise<Grid[]> {
  const task = getDocument({ data: bytes });
  try {
    const file = await task.promise;
    const grids: Grid[] = [];
    for (let number = 1; number <= Math.min(file.numPages, PAGES); number += 1) {
      const page = await file.getPage(number);
      if (!(await isScanned(page))) grids.push({ name: '', rows: rowsIn(await piecesOf(page)) });
      page.cleanup();
    }
    if (!grids.length) throw new NotRead(PICTURE);
    return grids;
  } catch (cause) {
    throw (cause as Error).name === 'PasswordException' ? new NotRead(LOCKED) : cause;
  } finally {
    void task.destroy();
  }
}
