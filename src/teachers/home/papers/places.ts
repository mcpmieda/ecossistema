import { cellOf } from './cells';

/*
 * A page of a PDF says only where each piece of text is. The lines and the columns are found by the places, so that a
 * grade that is missing does not pull the next one to its column.
 */
export type Piece = { text: string; left: number; right: number; y: number; size: number };
type Span = Pick<Piece, 'left' | 'right'>;
type Cell = Span & Pick<Piece, 'text' | 'size'>;

/** Pieces nearer than this share of their height are in one line, or one cell: a name that takes two lines has its grade
 * halfway between them. */
const SAME_LINE = 0.7;
const SAME_CELL = 0.6;
/** A number so much smaller than the one before it calls a note at the foot of the page. */
const SMALL = 0.75;
function linesOf(pieces: readonly Piece[]): Cell[][] {
  const lines: Piece[][] = [];
  for (const piece of pieces.filter(({ text }) => text.trim()).sort((a, b) => a.y - b.y)) {
    const last = lines.at(-1);
    if (last && piece.y - last[0]!.y < SAME_LINE * Math.max(piece.size, last[0]!.size))
      last.push(piece);
    else lines.push([piece]);
  }
  return lines.map((line) => {
    const cells: Cell[] = [];
    for (const { text, left, right, size } of line.sort((a, b) => a.left - b.left)) {
      const last = cells.at(-1);
      const gap = last ? left - last.right : Infinity;
      if (!last || gap > SAME_CELL * size) {
        cells.push({ text, left, right, size });
        continue;
      }
      const isCall = size < SMALL * last.size && /^\d+$/u.test(text.trim());
      const space = gap > 0.12 * size ? ' ' : '';
      last.text += isCall ? '*' : space + text;
      last.right = Math.max(last.right, right);
    }
    return cells;
  });
}

/** How far apart two of them are: less than nothing when one is over the other. */
const gapOf = (one: Span, other: Span) =>
  Math.max(one.left, other.left) - Math.min(one.right, other.right);
const isOver = (one: Span, other: Span) => gapOf(one, other) < 0;
const isMark = ({ text }: Cell) => cellOf(text).is === 'mark';
/** The lines of somebody, with a name and a grade or a number in the call, say where the columns are. */
const isOfSomebody = (cells: readonly Cell[]) =>
  cells.some(({ text }) => /\p{L}{3}/u.test(text)) && cells.some(isMark);
/** Where some cells are, one beside the other. */
function spansOf(cells: readonly Span[]): Span[] {
  const spans: Span[] = [];
  for (const { left, right } of [...cells].sort((a, b) => a.left - b.left)) {
    const last = spans.at(-1);
    if (last && left < last.right) last.right = Math.max(last.right, right);
    else spans.push({ left, right });
  }
  return spans;
}
/** The columns of a page: of the numbers, of the names, which go only as far as the next numbers however long one of them
 * is, and of what is written right over them where nobody has anything yet. */
function columnsIn(lines: readonly Cell[][]): Span[] {
  const people = lines.filter(isOfSomebody);
  if (!people.length) return [];
  const numbers = spansOf(people.flat().filter(isMark));
  const texts = people.flat().filter((cell) => !isMark(cell));
  const isApart = (cell: Cell) =>
    !numbers.some((span) => isOver(cell, span) && cell.left > span.left - 2 * cell.size);
  const names = spansOf(texts.filter(isApart));
  // "10. Ana" is one piece where "9." and "Bia" are two: the number is of the column of the names.
  const isWithNames = (span: Span) =>
    texts.some(
      (cell) =>
        isOver(cell, span) && names.some((name) => span.left < name.left && isOver(cell, name)),
    );
  const [counts, grades] = [
    numbers.filter(isWithNames),
    numbers.filter((span) => !isWithNames(span)),
  ];
  const columns = spansOf([
    ...names,
    ...counts,
    ...texts.filter((cell) => counts.some((span) => isOver(cell, span))),
  ]).map(({ left, right }) => ({
    left,
    right: Math.min(right, ...grades.map((span) => span.left).filter((from) => from > left)),
  }));
  const all = [...columns, ...grades];
  const heads = lines[lines.indexOf(people[0]!) - 1] ?? [];
  return [...all, ...heads.filter((cell) => !all.some((span) => isOver(cell, span)))]
    .map(({ left, right }) => ({ left, right }))
    .sort((a, b) => a.left - b.left);
}
/** The lines of a page as rows, with each cell in its column. */
export function rowsIn(pieces: readonly Piece[]): string[][] {
  const lines = linesOf(pieces);
  const columns = columnsIn(lines);
  // With no columns, each line is read whole: "1. Ana Clara ....... 8,0".
  if (!columns.length)
    return lines.map((cells) => [cells.map(({ text }) => text.trim()).join(' ')]);
  const nearest = (cell: Cell) =>
    columns.reduce(
      (best, span) => (gapOf(cell, span) < gapOf(cell, best) ? span : best),
      columns[0]!,
    );
  /** The columns a cell is over: a title may be of many, and what somebody has is of one. */
  const placesOf = (cell: Cell, isOne: boolean) => {
    const over = columns.filter((span) => isOver(cell, span));
    if (!over.length) return [nearest(cell)];
    if (!isOne) return over;
    return over.slice(isMark(cell) ? -1 : 0).slice(0, 1);
  };
  return lines.map((cells) => {
    const isOne = isOfSomebody(cells);
    const placed = cells.map((cell) => ({ text: cell.text.trim(), over: placesOf(cell, isOne) }));
    return columns.map((column) =>
      placed
        .filter(({ over }) => over.includes(column))
        .map(({ text }) => text)
        .join(' '),
    );
  });
}
