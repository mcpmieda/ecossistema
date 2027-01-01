import { read, utils, type CellObject, type WorkSheet } from 'xlsx';
import type { CloudEditV1 } from '../../../../shared/teachers/cloud-v1';
import { filesIn } from '../../home/papers/zip';
import type { Line } from './pages';
import { withParts } from './zip-write';

/*
 * What is written in a workbook, cell by cell, and the same workbook with some cells changed. A cell with a formula is
 * read and never written; what depends on a changed one is worked out again by Excel as it opens.
 */
/** As far as a sheet of a teacher goes. */
const [ROWS, COLUMNS] = [600, 60];
const textOf = (cell: CellObject | undefined): string =>
  cell?.w ?? (cell?.v === undefined ? '' : String(cell.v));
function linesOfSheet(name: string, sheet: WorkSheet): Line[] {
  const { s: from, e: to } = utils.decode_range(sheet['!ref']!);
  const lines: Line[] = [];
  for (let r = from.r; r <= to.r; r += 1)
    for (let c = from.c; c <= Math.min(to.c, COLUMNS); c += 1) {
      const at = utils.encode_cell({ r, c });
      const cell = sheet[at] as CellObject | undefined;
      const text = textOf(cell);
      if (text.trim()) lines.push([`${name}!${at}`, cell?.f ? `${text} (fórmula)` : text]);
    }
  return lines;
}
export function linesOfCells(file: ArrayBuffer): Line[] {
  const book = read(new Uint8Array(file), { type: 'array', sheetRows: ROWS, cellNF: true });
  const states = book.Workbook?.Sheets ?? [];
  return book.SheetNames.flatMap((name, index) => {
    const sheet = book.Sheets[name];
    return sheet?.['!ref'] && !states[index]?.Hidden ? linesOfSheet(name, sheet) : [];
  });
}

const HAS_FORMULA = 'formula';
export type CellProblem = typeof HAS_FORMULA | 'gone';
const NUMBER = /^-?\d{1,15}(?:[.,]\d+)?$/u;
const DATE = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/u;
/** The day as Excel counts them. */
const serial = (text: string): string | null => {
  const [, day, month, year] = DATE.exec(text) ?? [];
  return day
    ? String(
        Math.round(Date.UTC(Number(year), Number(month) - 1, Number(day)) / 86_400_000) + 25_569,
      )
    : null;
};
const inside = (node: Element, name: string) =>
  [...node.children].find(({ localName }) => localName === name);

/** Puts a value in a cell, which keeps how it looks; a place without one gets it. */
function write(sheet: Document, at: string, text: string | null): CellProblem | null {
  const space = sheet.documentElement.namespaceURI;
  const data = sheet.getElementsByTagNameNS('*', 'sheetData')[0]!;
  const { r, c } = utils.decode_cell(at);
  const numberOf = (row: Element) => Number(row.getAttribute('r'));
  let row = [...data.children].find((one) => numberOf(one) === r + 1);
  if (!row) {
    row = sheet.createElementNS(space, 'row');
    row.setAttribute('r', String(r + 1));
    data.insertBefore(row, [...data.children].find((one) => numberOf(one) > r + 1) ?? null);
  }
  const columnOf = (cell: Element) => utils.decode_cell(cell.getAttribute('r')!).c;
  let cell = [...row.children].find((one) => columnOf(one) === c);
  if (cell && inside(cell, 'f')) return HAS_FORMULA;
  const isNew = !cell;
  if (!cell) {
    cell = sheet.createElementNS(space, 'c');
    cell.setAttribute('r', at);
    // As the one above it, which is of the same column.
    const above = [...data.getElementsByTagNameNS('*', 'c')].find(
      (one) => one.getAttribute('r') === utils.encode_cell({ r: r - 1, c }),
    );
    const looks = above?.getAttribute('s');
    if (looks) cell.setAttribute('s', looks);
    row.insertBefore(cell, [...row.children].find((one) => columnOf(one) > c) ?? null);
    // How far the sheet goes is worked out again by whoever opens it.
    sheet.getElementsByTagNameNS('*', 'dimension')[0]?.remove();
  }
  const wasNumber = !isNew && !cell.hasAttribute('t') && inside(cell, 'v') !== undefined;
  cell.replaceChildren();
  cell.removeAttribute('t');
  if (text === null || text === '') return null;
  const day = wasNumber ? serial(text) : null;
  const number = NUMBER.test(text) ? text.replace(',', '.') : day;
  if (number !== null) {
    const value = sheet.createElementNS(space, 'v');
    value.textContent = number;
    cell.appendChild(value);
    return null;
  }
  cell.setAttribute('t', 'inlineStr');
  const [is, letters] = [sheet.createElementNS(space, 'is'), sheet.createElementNS(space, 't')];
  letters.textContent = text;
  letters.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');
  is.appendChild(letters);
  cell.appendChild(is);
  return null;
}

const BOOK = 'xl/workbook.xml';
/** What comes before the line that says how the workbook is worked out. */
const BEFORE_CALC = ['definedNames', 'externalReferences', 'functionGroups', 'sheets'];
function workOutAgain(book: Document): void {
  const [found] = book.getElementsByTagNameNS('*', 'calcPr');
  const calc = found ?? book.createElementNS(book.documentElement.namespaceURI, 'calcPr');
  calc.setAttribute('fullCalcOnLoad', '1');
  if (found) return;
  const after = BEFORE_CALC.flatMap((name) => inside(book.documentElement, name) ?? [])[0];
  after?.parentNode!.insertBefore(calc, after.nextSibling);
}
const DECLARED = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const written = (xml: Document) => {
  const text = new XMLSerializer().serializeToString(xml);
  return text.startsWith('<?xml') ? text : DECLARED + text;
};

/** The workbook with these cells changed, or what does not let them be. */
export async function editCells(
  file: ArrayBuffer,
  edits: readonly CloudEditV1[],
): Promise<Blob | CellProblem> {
  const files = filesIn(file);
  const open = async (name: string) => {
    const found = files.find((one) => one.name === name);
    return found && new DOMParser().parseFromString(await found.text(), 'application/xml');
  };
  const [book, links] = [await open(BOOK), await open('xl/_rels/workbook.xml.rels')];
  if (!book || !links) return 'gone';
  /** Where each sheet is, by its name. */
  const places = new Map(
    [...book.getElementsByTagNameNS('*', 'sheet')].map((sheet) => {
      const id = [...sheet.attributes].find(({ localName }) => localName === 'id')?.value;
      const link = [...links.getElementsByTagNameNS('*', 'Relationship')].find(
        (one) => one.getAttribute('Id') === id,
      );
      const target = link?.getAttribute('Target') ?? '';
      return [
        sheet.getAttribute('name')!,
        target.startsWith('/') ? target.slice(1) : `xl/${target}`,
      ] as const;
    }),
  );
  const sheets = new Map<string, Document>();
  for (const { at, text } of edits) {
    const cut = at.lastIndexOf('!');
    const [name, cell] = [at.slice(0, cut), at.slice(cut + 1).toUpperCase()];
    const path = places.get(name);
    const sheet = path && (sheets.get(path) ?? (await open(path)));
    if (!path || !sheet || !/^[A-Z]{1,3}[1-9]\d{0,6}$/u.test(cell)) return 'gone';
    sheets.set(path, sheet);
    const problem = write(sheet, cell, text);
    if (problem) return problem;
  }
  workOutAgain(book);
  return withParts(
    file,
    new Map([
      [BOOK, written(book)],
      ...[...sheets].map(([path, sheet]) => [path, written(sheet)] as const),
    ]),
  );
}
/** A new workbook with these lines, their columns apart by a bar. */
export async function workbookOf(blank: ArrayBuffer, lines: readonly string[]): Promise<Blob> {
  const name = read(new Uint8Array(blank), { type: 'array', bookSheets: true }).SheetNames[0]!;
  const edits = lines.flatMap((line, r) =>
    line.split('|').map((text, c) => ({
      at: `${name}!${utils.encode_cell({ r, c })}`,
      text: text.trim(),
      after: false,
    })),
  );
  const made = edits.length ? await editCells(blank, edits) : new Blob([blank]);
  if (typeof made === 'string') throw new Error(made);
  return made;
}
