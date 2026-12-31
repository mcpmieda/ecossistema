import { plainV1 as plain } from '../../../../shared/teachers/names-v1';
import { cellOf } from './cells';
import type { Finder } from './who';

/*
 * Where the lists are in a sheet, a table, a page or a photo, whatever it came from: the lines of somebody, what is
 * beside each name and what is written over it.
 */
/** Rows of cells, each as it is read by whoever opens it. */
export type Grid = { name: string; rows: readonly (readonly string[])[] };
/** The cells are as many in every line of a list. */
export type Line = { number: number | null; name: string; cells: readonly string[] };
export type List = {
  /** What is written over it, and the name of its sheet. */
  title: string;
  /** What is over each column, from the nearest up. */
  heads: readonly (readonly string[])[];
  lines: readonly Line[];
};

/** A cell with a name, and what is with it there: "1. Ana Clara .... 8,0". */
type Piece = { number: number | null; name: string; after: string[] };
const NUMBER = /^(\d{1,3})(?:\s*[.)\-–:ºª°]+\s*|\s+)(?=\p{L})/u;
const GRADE_FIRST = /^(\d{1,3}[.,]\d{1,2})\s*[-–:]?\s*(?=\p{L})/u;
/** A grade at the end. "F", which may also begin a surname, only after a mark of its own. */
const GRADES_LAST = [
  /[\s.…_\-–—=:>→|(]+(\d{1,3}(?:\s?[.,]\s?\d{1,3})?)\)?$/u,
  /[\s.…_\-–—=:>→|(]+(n\/?f|faltou|falta)\)?$/iu,
  /\s?[.…_\-–—=:>→|]+\s*(f)$/iu,
];
function pieceOf(cell: string): Piece {
  const after: string[] = [];
  let name = cell.replace(/\s+/gu, ' ').trim();
  const before = GRADE_FIRST.exec(name);
  if (before) name = name.slice(before[0].length);
  const [counted, digits] = NUMBER.exec(name) ?? [''];
  name = name.slice(counted.length);
  for (;;) {
    const last = GRADES_LAST.map((grade) => grade.exec(name)).find((found) => found !== null);
    if (!last || !/\p{L}/u.test(name.slice(0, last.index))) break;
    after.unshift(last[1]!);
    name = name.slice(0, last.index);
  }
  if (before) after.unshift(before[1]!);
  return {
    number: digits ? Number(digits) : null,
    name: name.replace(/[\s.…_\-–—=:>→|]+$/u, ''),
    after,
  };
}

/** What closes a list, or is over it: none is somebody. */
const NOBODY = new Set(
  `total totais soma media medias maior menor aprovados reprovados aluno alunos aluna nome nomes turma professor
  professora escola disciplina data valor nota notas observacao observacoes assinatura matematica portugues`.split(
    /\s+/u,
  ),
);
const isName = (name: string) =>
  /\p{L}{2}/u.test(name) &&
  !/\d/u.test(name) &&
  !NOBODY.has(/[a-z]+/u.exec(plain(name))?.[0] ?? '');
const isNumber = (cell = '') => /^\d{1,3}\s*[.)ºª°]?$/u.test(cell.trim());
const isGrade = (cell: string) => cellOf(cell).is === 'mark';
const told = (cell: string) => cell.trim() !== '';

/** The columns with the names: one or, with the list in two halves side by side, more. */
function namesIn(pieces: readonly (readonly Piece[])[], everyone: Finder): number[] {
  const counts: number[] = [];
  for (const row of pieces)
    for (const [at, { name }] of row.entries())
      if (isName(name) && everyone.has(name)) counts[at] = (counts[at] ?? 0) + 1;
  const most = Math.max(0, ...counts.filter(Boolean));
  return [...counts.keys()].filter((at) => (counts[at] ?? 0) >= Math.max(2, most / 3));
}

/** The columns of some names: the one they are in, and where theirs begin and end. */
type Half = { at: number; from: number; to: number };
type Row = { row: number; line: Line };
type Found = { row: number; number: number | null; piece: Piece; beside: string[] };
/** A name that did not fit its column goes on in the next line, which has nothing else in it: only where each line has
 * its number, or "Eduarda", without a grade, would be the rest of the Maria before her. */
function unwrapped(found: readonly Found[], everyone: Finder): Found[] {
  if (found.filter(({ number }) => number !== null).length < found.length / 2) return [...found];
  const lines: Found[] = [];
  for (const line of found) {
    const { row, number, piece, beside } = line;
    const last = lines.at(-1);
    const isRest = number === null && !piece.after.length && !beside.some(told);
    const whole = `${last?.piece.name} ${piece.name}`;
    if (last && isRest && row - last.row < 3 && everyone.has(whole))
      lines[lines.length - 1] = { ...last, row, piece: { ...last.piece, name: whole } };
    else lines.push(line);
  }
  return lines;
}
/** What was in the cell of a name goes to the columns, when there are some: there it is of the first that is blank. With
 * none, all of the grades are in it, and with fewer than the others nobody knows which of them is missing. */
function cellsOf({ piece: { after }, beside }: Found, inside: number, hasColumns: boolean) {
  if (hasColumns) {
    const left = [...after];
    return beside.map((cell) => (cell ? cell : (left.shift() ?? '')));
  }
  const isWhole = after.length === inside || !after.length;
  const all = isWhole ? after : [`${after.join(' ')} ?`];
  return Array.from({ length: inside }, (_, index) => all[index] ?? '');
}
/** The lines of a half, and whether its grades are in columns of their own. */
function linesOf(
  rows: Grid['rows'],
  pieces: readonly (readonly Piece[])[],
  everyone: Finder,
  { at, from, to }: Half,
): { hasColumns: boolean; lines: Row[] } {
  const named = rows.flatMap((cells, row): Found[] => {
    const piece = pieces[row]![at];
    if (!piece || !isName(piece.name)) return [];
    const beside = Array.from({ length: to - at - 1 }, (_, index) =>
      (cells[at + 1 + index] ?? '').trim(),
    );
    const counted = cells.slice(from, at).filter(isNumber).at(-1);
    const number = piece.number ?? (counted ? Number.parseInt(counted, 10) : null);
    // The surnames may have a column of their own.
    const whole = `${piece.name} ${beside[0] ?? ''}`.trim();
    const name = isName(beside[0] ?? '') && everyone.has(whole) ? whole : piece.name;
    return [{ row, number, piece: { ...piece, name }, beside }];
  });
  const found = unwrapped(named, everyone).filter(
    ({ number, piece, beside }) =>
      number !== null || everyone.has(piece.name) || [...piece.after, ...beside].some(isGrade),
  );
  const hasColumns = found.some(({ beside }) => beside.some(isGrade));
  const inside = Math.max(0, ...found.map(({ piece }) => piece.after.length));
  return {
    hasColumns,
    lines: found.map((one) => ({
      row: one.row,
      line: {
        number: one.number,
        name: one.piece.name,
        cells: cellsOf(one, inside, hasColumns),
      },
    })),
  };
}

/** From how far over a list its columns may still be named. */
const HEADS = 6;
/** What is over each column, the nearest first: not how much it is worth, nor what is over the names too, which is of
 * the whole list. */
function headsIn(over: Grid['rows'], { at, to }: Half): string[][] {
  const near = over.slice(-HEADS).reverse();
  return Array.from({ length: to - at - 1 }, (_, index) =>
    near.flatMap((row) => {
      const text = (row[at + 1 + index] ?? '').trim();
      return text && !isGrade(text) && text !== row[at]?.trim() ? [text] : [];
    }),
  );
}
/** Two columns of a page that are one: a line has something only in one of them, and only one of them has a name. */
const isOne = ({ heads, lines }: List, at: number) =>
  heads[at]!.length > 0 !== (heads[at + 1]?.length ?? 0) > 0 &&
  at + 1 < heads.length &&
  lines.every(({ cells }) => !cells[at] || !cells[at + 1]);
function mended(list: List): List {
  const at = list.heads.findIndex((_, index) => isOne(list, index));
  if (at < 0) return list;
  const { heads, lines } = list;
  return mended({
    ...list,
    heads: [...heads.slice(0, at), [...heads[at]!, ...heads[at + 1]!], ...heads.slice(at + 2)],
    lines: lines.map(({ cells, ...line }) => ({
      ...line,
      cells: [...cells.slice(0, at), cells[at]! || cells[at + 1]!, ...cells.slice(at + 2)],
    })),
  });
}
/** Without the columns that only leave a space between two others. */
function packed({ title, heads, lines }: List): List {
  const isUsed = heads.map((head, at) => head.length > 0 || lines.some(({ cells }) => cells[at]));
  const used = <Of>(all: readonly Of[]) => all.filter((_, at) => isUsed[at]);
  return {
    title,
    heads: used(heads),
    lines: lines.map((line) => ({ ...line, cells: used(line.cells) })),
  };
}
/** The lists of a grid. Anything else written between two lines ends one, and is over the next. */
export function listsIn({ name: sheet, rows }: Grid, everyone: Finder): List[] {
  const pieces = rows.map((cells) => cells.map(pieceOf));
  const names = namesIn(pieces, everyone);
  const wide = Math.max(0, ...rows.map(({ length }) => length));
  return names.flatMap((at, index) => {
    const next = names[index + 1];
    // The number in the call of the next half is before its name.
    const isCounted = rows.filter((cells) => isNumber(cells[next! - 1])).length > 1;
    const to = next === undefined ? wide : next - Number(isCounted);
    const half = { at, from: index ? names[index - 1]! + 1 : 0, to };
    const { hasColumns, lines } = linesOf(rows, pieces, everyone, half);
    const lists: (List & { lines: Line[] })[] = [];
    let last = -1;
    for (const { row, line } of lines) {
      const over = rows.slice(last + 1, row).filter((cells) => cells.some(told));
      const texts = new Set([sheet, ...over.flat().map((text) => text.trim())]);
      if (!lists.length || over.length)
        lists.push({
          title: [...texts].filter(Boolean).join(' '),
          heads: hasColumns ? headsIn(over, half) : line.cells.map(() => []),
          lines: [],
        });
      lists.at(-1)!.lines.push(line);
      last = row;
    }
    return lists.map((list) => mended(packed(list)));
  });
}
