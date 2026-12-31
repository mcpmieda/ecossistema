import { plainV1 as plain } from '../../../../shared/teachers/names-v1';
import { SUBJECTS } from '../../subjects';
import { cellOf } from './cells';
import type { Place } from './where';
import type { Finder } from './who';

/*
 * Where the lists are in a sheet, a table, a page or a photo, whatever it came from: the lines of somebody, what is
 * beside each name and what is written over it.
 */
/** Rows of cells, each as it is read by whoever opens it, and where it is, in a photo. */
export type Grid = {
  name: string;
  rows: readonly (readonly string[])[];
  places?: readonly (Place | undefined)[];
};
/** The cells are as many in every line of a list. A grade in a line of nobody has no name. */
export type Line = {
  number: number | null;
  name: string;
  cells: readonly string[];
  place?: Place | undefined;
};
export type List = {
  /** What is written over it, and the name of its sheet. */
  title: string;
  /** What is over each column, from the nearest up. */
  heads: readonly (readonly string[])[];
  lines: readonly Line[];
  /** Two names come before each grade, and nobody knows of which of them it is. */
  isOfTwo: boolean;
};

const told = (cell = '') => cell.trim() !== '';
const isGrade = (cell: string) => cellOf(cell).is === 'mark';
const isNumber = (cell = '') => /^\d{1,3}\s*[.)ºª°]?$/u.test(cell.trim());

/** A cell with a name, and what is with it there: "1. Ana Clara .... 8,0". `hasRest` is with anything else. */
type Piece = {
  number: number | null;
  name: string;
  after: string[];
  isGradeFirst: boolean;
  hasRest: boolean;
};
const NUMBER = /^(\d{1,3})(?: ?[.)\-–:ºª°]+ ?| )(?=\p{L})/u;
const GRADE_FIRST = /^(\d{1,3}[.,]\d{1,2}) ?[-–:]? ?(?=\p{L})/u;
/** A grade at the end. "F", which may also begin a surname, only after a mark of its own. */
const GRADES_LAST = [
  /(?<=[\s.…_\-–—=:>→|(])(\d{1,3}(?: ?[.,] ?\d{1,3})?)\)?$/u,
  /(?<=[\s.…_\-–—=:>→|(])(n\/?f|faltou|falta|n[ãa]o (?:fez|veio))\)?$/iu,
  /(?<=[.…_\-–—=:>→|] ?)(f)$/iu,
];
const UNITS = /(?<=\d) ?(?:pts?|pontos?)?\.?$/u;
/** What is written by the name and is not of it: "(novato)". */
const BESIDE = /\([^)]*\)?/gu;
/** Without what leads from a name to its grade. */
const LEADS = new Set(' .…_-–—=:>→|(');
function nameOnly(text: string): string {
  let end = text.length;
  while (end > 0 && LEADS.has(text[end - 1]!)) end -= 1;
  return text.slice(0, end);
}
function pieceOf(cell: string): Piece {
  const after: string[] = [];
  let name = cell.replace(/\s+/gu, ' ').trim().replace(UNITS, '');
  const before = GRADE_FIRST.exec(name);
  if (before) name = name.slice(before[0].length);
  const [counted, digits] = NUMBER.exec(name) ?? [''];
  name = name.slice(counted.length);
  for (;;) {
    const last = GRADES_LAST.map((grade) => grade.exec(name)).find((found) => found !== null);
    if (!last || !/\p{L}/u.test(name.slice(0, last.index))) break;
    after.unshift(last[1]!);
    name = nameOnly(name.slice(0, last.index));
  }
  const alone = name.replace(BESIDE, ' ');
  // Anything else with a number, "8/10", is of the grade as well; and "5,5 (rec)" is not only a grade.
  const at = alone.search(/\d/u);
  if (at >= 0) after.unshift(alone.slice(at).trim() + (name === alone ? '' : ' (…)'));
  if (before) after.unshift(before[1]!);
  return {
    number: digits ? Number(digits) : null,
    name: nameOnly(at < 0 ? alone : alone.slice(0, at)).replace(/ {2,}/gu, ' '),
    after,
    isGradeFirst: before !== null,
    hasRest: at >= 0,
  };
}

/** What closes a list, or is over it: none is somebody. */
const NOBODY = new Set(
  `total totais soma media medias maior menor aprovados reprovados aluno alunos aluna nome nomes turma professor
  professora prof escola colegio disciplina componente data valor nota notas observacao observacoes obs assinatura
  trimestre unidade etapa bimestre semestre periodo ano serie turno sala avaliacao prova simulado trabalho atividade
  ${Object.values(SUBJECTS)
    .map(({ name }) => /[a-z]+/u.exec(plain(name))![0])
    .join(' ')}`.split(/\s+/u),
);
const isName = (name: string) =>
  /\p{L}{2}/u.test(name) &&
  !/\d/u.test(name) &&
  !NOBODY.has(/[a-z]+/u.exec(plain(name))?.[0] ?? '');

/** The columns with the names: one or, with the list in two halves side by side, more. In each of the others at least
 * half of what is written is somebody. */
function namesIn(pieces: readonly (readonly Piece[])[], everyone: Finder): number[] {
  const [known, all]: [number[], number[]] = [[], []];
  for (const row of pieces)
    for (const [at, { name }] of row.entries()) {
      if (!isName(name)) continue;
      all[at] = (all[at] ?? 0) + 1;
      if (everyone.has(name)) known[at] = (known[at] ?? 0) + 1;
    }
  const most = Math.max(0, ...known.filter(Boolean));
  const names = [...known.keys()].filter((at) => {
    const own = known[at] ?? 0;
    return own > 1 && (own === most || own >= all[at]! / 2);
  });
  // A name in a cell over many columns of the sheet is seen in each of them.
  const isAgain = (at: number) =>
    pieces.filter((row) => row[at]?.name && row[at].name === row[at + 1]?.name).length > most / 2;
  return names.filter((at) => !isAgain(at));
}
/** Whether a column only counts the lines, one after the other: it is the number in the call. */
function isCount(rows: Grid['rows'], at: number): boolean {
  const numbers = rows.flatMap((cells) =>
    isNumber(cells[at]) ? Number.parseInt(cells[at]!, 10) : [],
  );
  const steps = numbers.slice(1).filter((number, index) => number === numbers[index]! + 1).length;
  return numbers.length > 1 && steps >= (numbers.length - 1) / 2;
}
/** The columns of some names: the one they are in, and where theirs begin and end. */
type Half = { at: number; from: number; to: number; isOfTwo: boolean };
function halvesIn(rows: Grid['rows'], names: readonly number[]): Half[] {
  const wide = Math.max(0, ...rows.map(({ length }) => length));
  const halves = names.map((at, index) => {
    const next = names[index + 1];
    const to = next === undefined ? wide : next - Number(isCount(rows, next - 1));
    return { at, from: index ? names[index - 1]! + 1 : 0, to, isOfTwo: false };
  });
  // Names with nothing between them share what comes after the last one.
  const isAlone = ({ at, to }: Half, index: number) => index < halves.length - 1 && to === at + 1;
  const twos = halves.map((half, index) => isAlone(half, index));
  return halves
    .map((half, index) => ({ ...half, isOfTwo: index > 0 && twos[index - 1]! }))
    .filter((_, index) => !twos[index]);
}

type Row = { row: number; line: Line };
type Found = { row: number; number: number | null; piece: Piece; beside: string[] };
/** A name that did not fit its column goes on in the next line, and what is beside it is in either of them: only where
 * each line has its number, or "Eduarda", without a grade, would be the rest of the Maria before her. */
function unwrapped(found: readonly Found[], everyone: Finder): Found[] {
  if (found.filter(({ number }) => number !== null).length < found.length / 2) return [...found];
  const isBare = ({ number, piece, beside }: Found) =>
    number === null && !piece.after.length && !beside.some(told);
  const lines: Found[] = [];
  for (const line of found) {
    const last = lines.at(-1);
    const name = `${last?.piece.name} ${line.piece.name}`;
    const isOne = last && line.row - last.row < 3 && (isBare(line) || isBare(last));
    if (isOne && everyone.has(name)) {
      const own = isBare(last) ? line : last;
      lines[lines.length - 1] = { ...own, row: line.row, piece: { ...own.piece, name } };
    } else lines.push(line);
  }
  return lines;
}
/** What was in the cell of a name, when there are columns, may be of the first one that is blank. With none, all of the
 * grades are in it, and with fewer than the others nobody knows which of them is missing. */
function cellsOf({ piece: { after }, beside }: Found, inside: number, hasColumns: boolean) {
  const left = after.length ? `${after.join(' ')} ?` : '';
  if (hasColumns) {
    const blank = beside.findIndex((cell) => !cell);
    return beside.map((cell, at) => (at === blank ? left : cell));
  }
  const all = after.length === inside || !after.length ? after : [left];
  return Array.from({ length: inside }, (_, index) => all[index] ?? '');
}
const range = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from) }, (_, index) => from + index);
/** The columns with what somebody has: after the names or, when nobody has a grade there, before them, where a number
 * without decimals may be anything. */
function columnsOf(rows: Grid['rows'], found: readonly Found[], { at, from, to }: Half): number[] {
  const after = range(at + 1, to);
  const hasGrade = (columns: readonly number[]) =>
    found.some(({ row }) => columns.some((column) => isGrade(rows[row]![column] ?? '')));
  if (hasGrade(after) || found.some(({ piece }) => piece.after.length)) return after;
  const before = range(from, at).filter((column) =>
    found.some(({ row }) => /\d[.,]\d/u.test(rows[row]![column] ?? '')),
  );
  return hasGrade(before) ? before : after;
}
/** The lines of a half, the columns of the sheet its cells are of and, without any, how many grades each name has. */
function linesOf(
  rows: Grid['rows'],
  pieces: readonly (readonly Piece[])[],
  everyone: Finder,
  half: Half,
): { lines: Row[]; columns: number[] | null } {
  const { at, from } = half;
  const named = rows.flatMap((cells, row): Found[] => {
    const piece = pieces[row]![at];
    if (!piece || !isName(piece.name)) return [];
    const beside = (cells[at + 1] ?? '').trim();
    const counted = cells.slice(from, at).reverse().find(isNumber);
    const number = piece.number ?? (counted ? Number.parseInt(counted, 10) : null);
    // The surnames may have a column of their own.
    const whole = `${piece.name} ${beside}`.trim();
    const name = isName(beside) && everyone.has(whole) ? whole : piece.name;
    return [{ row, number, piece: { ...piece, name }, beside: [] }];
  });
  const columns = columnsOf(rows, named, half);
  const besideOf = (row: number) => columns.map((column) => (rows[row]![column] ?? '').trim());
  // "10 Camila" is no number in the call where the others are "8,5 Alana".
  const isGradeFirst = named.some(({ piece }) => piece.isGradeFirst);
  const own = named.map(({ row, number, piece, ...line }): Found => {
    const isLost = isGradeFirst && !piece.isGradeFirst && piece.number !== null;
    const after = isLost ? [...piece.after, `${number} ?`] : piece.after;
    return { ...line, row, number, piece: { ...piece, after }, beside: besideOf(row) };
  });
  const found = unwrapped(own, everyone).filter(
    ({ number, piece, beside }) =>
      everyone.has(piece.name) ||
      (!piece.hasRest && (number !== null || [...piece.after, ...beside].some(isGrade))),
  );
  const hasColumns = found.some(({ beside }) => beside.some(isGrade));
  const inside = Math.max(0, ...found.map(({ piece }) => piece.after.length));
  const lines = found.map((one): Row => ({
    row: one.row,
    line: {
      number: one.number,
      name: one.piece.name,
      cells: cellsOf(one, inside, hasColumns),
    },
  }));
  if (!hasColumns) return { lines, columns: null };
  // A grade between them where there is no name.
  const [first, last] = [lines[0]!.row, lines.at(-1)!.row];
  const nobody = range(first, last).flatMap((row): Row[] => {
    const cells = besideOf(row);
    const isLine = rows[row]!.slice(from, at + 1).some((cell) => told(cell) && !isNumber(cell));
    return !isLine && cells.some(isGrade) ? [{ row, line: { number: null, name: '', cells } }] : [];
  });
  return { lines: [...lines, ...nobody].sort((a, b) => a.row - b.row), columns };
}

/** From how far over a list its columns may still be named. */
const HEADS = 6;
/** What is over each column, the nearest first: not how much it is worth, nor what is over the names too, which is of
 * the whole list. With the grades beside each name in one cell, it is so over them as well. */
function headsIn(over: Grid['rows'], at: number, columns: number[] | null, inside: number) {
  const near = over.slice(-HEADS).reverse();
  if (columns)
    return columns.map((column) =>
      near.flatMap((row) => {
        const text = (row[column] ?? '').trim();
        return text && !isGrade(text) && text !== row[at]?.trim() ? [text] : [];
      }),
    );
  const words = (near[0]?.[at] ?? '').split(/[\t|]+|\s{2,}/u).filter(told);
  const own = words.length > inside ? words.slice(-inside) : [];
  return range(0, inside).map((index) => own.slice(index, index + 1));
}
/** Which columns make each one of a list: not the ones where nobody has anything, and a head with the grades beside it,
 * when they fell apart in the page. */
function joinedIn(lists: readonly Pick<List, 'heads' | 'lines'>[]): number[][] {
  const lines = lists.flatMap((list) => list.lines);
  const isHead = (at: number) => lists.some(({ heads }) => heads[at]?.length);
  const isFull = (at: number) => lines.some(({ cells }) => cells[at]);
  const isOne = (one: readonly number[], other: readonly number[]) =>
    one.some(isHead) !== other.some(isHead) &&
    lines.every(({ cells }) => ![one, other].every((some) => some.some((at) => cells[at])));
  const groups: number[][] = [];
  for (const at of lists[0]?.heads.keys() ?? []) {
    if (!isHead(at) && !isFull(at)) continue;
    const last = groups.at(-1);
    if (last && isOne(last, [at])) last.push(at);
    else groups.push([at]);
  }
  return groups.filter((group) => group.some(isFull));
}
/** A list with the columns that some of the sheet make. */
const withColumns = ({ heads, lines, ...list }: List, groups: readonly (readonly number[])[]) => ({
  ...list,
  heads: groups.map((group) => group.flatMap((at) => heads[at]!)),
  lines: lines.map(({ cells, ...line }) => ({
    ...line,
    cells: groups.map((group) => group.map((at) => cells[at]).find(Boolean) ?? ''),
  })),
});
/** The lists of a grid. Anything else written between two lines ends one, and is over the next. */
export function listsIn({ name: sheet, rows, places }: Grid, everyone: Finder): List[] {
  const pieces = rows.map((cells) => cells.map(pieceOf));
  return halvesIn(rows, namesIn(pieces, everyone)).flatMap((half) => {
    const { lines, columns } = linesOf(rows, pieces, everyone, half);
    const lists: (List & { lines: Line[] })[] = [];
    let last = -1;
    for (const { row, line } of lines) {
      const over = rows.slice(last + 1, row).filter((cells) => cells.some(told));
      const texts = new Set([sheet, ...over.flat().map((text) => text.trim())]);
      if (!lists.length || over.length)
        lists.push({
          title: [...texts].filter(Boolean).join(' '),
          heads: headsIn(over, half.at, columns, line.cells.length),
          lines: [],
          isOfTwo: half.isOfTwo,
        });
      lists.at(-1)!.lines.push({ ...line, place: places?.[row] });
      last = row;
    }
    const groups = joinedIn(lists);
    return lists.map((list) => withColumns(list, groups));
  });
}
