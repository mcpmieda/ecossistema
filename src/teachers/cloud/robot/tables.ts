import { numberAt } from './figures';
import { lift } from './lifting';
import {
  all,
  around,
  inside,
  made,
  own,
  putAfter,
  putBefore,
  setValue,
  valueOf,
  withoutIds,
} from './nodes';

/*
 * The rows and the columns of a table: one more, beside the one of a cell and looking as it, or one less. The others share
 * the width of the table, which stays as wide as it was.
 */
const rowsOf = (table: Element) =>
  [...table.children].filter(({ localName }) => localName === 'tr');
const cellsOf = (row: Element) => [...row.children].filter(({ localName }) => localName === 'tc');
const spanOf = (cell: Element) => Number(valueOf(inside(inside(cell, 'tcPr'), 'gridSpan')) ?? 1);
/** The same cell, without what is written in it. */
function blankOf(cell: Element): Element {
  const copyOf = (one: Element | undefined) => (one ? [one.cloneNode(true) as Element] : []);
  const line = copyOf(inside(inside(cell, 'p'), 'pPr'));
  line.flatMap((one) => all(one, 'sectPr')).forEach((one) => one.remove());
  return made(cell, 'tc', {}, [...copyOf(inside(cell, 'tcPr')), made(cell, 'p', {}, line)]);
}
const isGoingOn = (cell: Element | undefined) => {
  const merge = inside(inside(cell, 'tcPr'), 'vMerge');
  return merge !== undefined && valueOf(merge) !== 'restart';
};
/** Which column of the table a cell begins in, with the ones that are wider than one. */
function columnOf(cell: Element): number {
  const row = cell.parentElement!;
  const before = numberAt(inside(inside(row, 'trPr'), 'gridBefore'), 'val');
  const cells = cellsOf(row);
  return before + cells.slice(0, cells.indexOf(cell)).reduce((sum, one) => sum + spanOf(one), 0);
}
const cellAt = (row: Element, column: number) =>
  cellsOf(row).find((cell) => {
    const from = columnOf(cell);
    return from <= column && column < from + spanOf(cell);
  });

/** A row beside the one of a cell. */
function addRow(row: Element, isAfter: boolean): void {
  const next = isAfter ? row.nextElementSibling : row;
  const fresh = row.cloneNode(false) as Element;
  withoutIds(fresh);
  for (const one of row.children) {
    if (one.localName !== 'tc') {
      if (one.localName === 'trPr') fresh.appendChild(one.cloneNode(true));
      continue;
    }
    const blank = blankOf(one);
    // In the middle of cells that are one, it is of them too; beside them, it is by itself.
    const under = next?.localName === 'tr' ? cellAt(next, columnOf(one)) : undefined;
    const merge = inside(inside(blank, 'tcPr'), 'vMerge');
    if (!isGoingOn(under)) merge?.remove();
    else if (merge && valueOf(merge) === 'restart') setValue(merge, 'continue');
    fresh.appendChild(blank);
  }
  // A title that is at the top of every page is only one.
  inside(inside(fresh, 'trPr'), 'tblHeader')?.remove();
  (isAfter ? putAfter : putBefore)(row, [fresh]);
}
function takeRow(row: Element): void {
  const next = row.nextElementSibling;
  for (const cell of cellsOf(row)) {
    const merge = inside(inside(cell, 'tcPr'), 'vMerge');
    const under = next?.localName === 'tr' ? cellAt(next, columnOf(cell)) : undefined;
    // The one under it begins them now.
    if (merge && !isGoingOn(cell) && isGoingOn(under))
      setValue(inside(inside(under, 'tcPr'), 'vMerge')!, 'restart');
  }
  lift([row]);
}

function setWidth(node: Element, wide: number): void {
  const { name } = [...node.attributes].find(({ localName }) => localName === 'w')!;
  node.setAttributeNS(node.namespaceURI, name, String(Math.round(wide)));
}
const columnsOf = (table: Element) =>
  [...(inside(table, 'tblGrid')?.children ?? [])].filter(
    ({ localName }) => localName === 'gridCol',
  );
const wideOf = (table: Element) =>
  columnsOf(table).reduce((sum, one) => sum + numberAt(one, 'w'), 0);
/** Gives the columns all of this width, each as much more, or less, as the others. */
function share(table: Element, was: number): void {
  const columns = columnsOf(table);
  const now = wideOf(table);
  if (!was || !now) return;
  const scaled = (node: Element) => setWidth(node, (numberAt(node, 'w') * was) / now);
  columns.forEach(scaled);
  for (const cell of rowsOf(table).flatMap(cellsOf)) {
    const width = inside(inside(cell, 'tcPr'), 'tcW');
    if (width && own(width, 'type') === 'dxa') scaled(width);
  }
}
function widen(cell: Element, by: number): void {
  const looks = inside(cell, 'tcPr');
  const span = inside(looks, 'gridSpan');
  if (span) setValue(span, String(spanOf(cell) + by));
}
type To = 'before' | 'after' | 'out';
const putBeside = (place: Element, fresh: Element, to: To) =>
  (to === 'after' ? putAfter : putBefore)(place, [fresh]);
/** What a row has in a column: one that is over more than it is only wider, or less wide. */
function changeCell(cell: Element, column: number, to: To): void {
  const [from, span] = [columnOf(cell), spanOf(cell)];
  const isInside = to === 'before' ? from < column : column < from + span - 1;
  if (span > 1 && (to === 'out' || isInside)) widen(cell, to === 'out' ? -1 : 1);
  else if (to === 'out') cell.remove();
  else {
    const blank = blankOf(cell);
    inside(inside(blank, 'tcPr'), 'gridSpan')?.remove();
    putBeside(cell, blank, to);
  }
}
function changeColumn(cell: Element, to: To): void {
  const table = around(cell, 'tbl')!;
  const column = columnOf(cell) + (to === 'after' ? spanOf(cell) - 1 : 0);
  const was = wideOf(table);
  const place = columnsOf(table)[column];
  for (const one of rowsOf(table).flatMap((row) => cellAt(row, column) ?? []))
    changeCell(one, column, to);
  if (to === 'out') place?.remove();
  else if (place) putBeside(place, place.cloneNode(true) as Element, to);
  const empty = rowsOf(table).filter((row) => !cellsOf(row).length);
  if (empty.length) lift(empty);
  share(table, was);
}
/** No wider than the words of its page, or of its column. */
export function fitTable(table: Element, most: number): void {
  if (wideOf(table) <= most) return;
  share(table, most);
  // The width of all of it, said apart, would be stronger.
  const whole = inside(inside(table, 'tblPr'), 'tblW');
  if (whole && own(whole, 'type') === 'dxa') setWidth(whole, most);
}
/** One more row, or column, over, under or beside the one of this line, or that one out; false when it is in no table. */
export function changeTable(line: Element, what: 'row' | 'column', to: To): boolean {
  const cell = around(line, 'tc');
  if (!cell) return false;
  const row = cell.parentElement!;
  if (what === 'column') changeColumn(cell, to);
  else if (to === 'out') takeRow(row);
  else addRow(row, to === 'after');
  return true;
}
