import { cellOf } from './cells';

/*
 * A page of a PDF says only where each piece of text is. The lines and the columns are found by the places, so that a
 * grade that is missing does not pull the next one to its column.
 */
export type Piece = { text: string; left: number; right: number; y: number; size: number };
type Cell = Pick<Piece, 'text' | 'left' | 'right'>;

/** Pieces nearer than this share of their height are in one line, or one cell. */
const SAME_LINE = 0.5;
const SAME_CELL = 0.6;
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
        cells.push({ text, left, right });
        continue;
      }
      last.text += (gap > 0.12 * size ? ' ' : '') + text;
      last.right = Math.max(last.right, right);
    }
    return cells;
  });
}

const middle = ({ left, right }: Omit<Cell, 'text'>) => (left + right) / 2;
const isOver = (one: Omit<Cell, 'text'>, other: Omit<Cell, 'text'>) =>
  Math.min(one.right, other.right) > Math.max(one.left, other.left);
/** The lines of somebody, with a name and a grade or a number in the call, say where the columns are. */
const isOfSomebody = (cells: readonly Cell[]) =>
  cells.some(({ text }) => /\p{L}{3}/u.test(text)) &&
  cells.some(({ text }) => cellOf(text).is === 'mark');
/** The lines of a page as rows, with each cell in its column. */
export function rowsIn(pieces: readonly Piece[]): string[][] {
  const lines = linesOf(pieces);
  const columns: { left: number; right: number }[] = [];
  const all = lines.filter(isOfSomebody).flat();
  for (const { left, right } of all.sort((a, b) => a.left - b.left)) {
    const last = columns.at(-1);
    if (last && left < last.right) last.right = Math.max(last.right, right);
    else columns.push({ left, right });
  }
  // With no columns, each line is read whole: "1. Ana Clara ....... 8,0".
  if (!columns.length)
    return lines.map((cells) => [cells.map(({ text }) => text.trim()).join(' ')]);
  /** What is over a column, or nearer to it than to the one beside. */
  const reach = (at: number) => {
    const [before, own, after] = [columns[at - 1], columns[at]!, columns[at + 1]];
    return {
      left: before ? (before.right + own.left) / 2 : -Infinity,
      right: after ? (own.right + after.left) / 2 : Infinity,
    };
  };
  return lines.map((cells) =>
    columns.map((column, at) => {
      const near = reach(at);
      return cells
        .filter((cell) => {
          const place = middle(cell);
          return isOver(cell, column) || (place >= near.left && place < near.right);
        })
        .map(({ text }) => text.trim())
        .join(' ');
    }),
  );
}
