import type { Exam } from './exam';
import { all, around, inside, putIn, setValue, valueOf } from './nodes';
import { lift } from './lifting';
import { replace, rewrite, textOf } from './pages';

/*
 * Where the answers of an exam are marked: a table, or some lines, with the number of each question. Its numbers stay
 * where they are, and what is answered goes with the question it is of.
 */
type Slot = {
  readonly number: number;
  /** The cell, or the line, that has the number. */
  readonly place: Element;
  /** What goes with the question: the cells for its answer, or the place itself when it has both. */
  readonly holds: readonly Element[];
};
/** A number alone, or with an answer or the place for one: "03", "Questão 3", "3 - B", "3) ____", "3 (A) (B) (C)". */
const SLOT = /^\s*(?:quest(?:ão|ao)\s*)?(\d{1,2})((?:[\s.)(–—:_-]|[a-evf](?!\p{L}))*)$/iu;
const LEAST = 3;
const numberIn = (node: Element) => {
  const [, number, answer] = SLOT.exec(wordsOf(node)) ?? [];
  return number ? { number: Number(number), isWhole: /[a-z_(]/iu.test(answer!) } : null;
};
const paragraphsIn = (node: Element) => (node.localName === 'p' ? [node] : all(node, 'p'));
const wordsOf = (node: Element) => paragraphsIn(node).map(textOf).join(' ');
const rowsOf = (table: Element) =>
  [...table.children]
    .filter(({ localName }) => localName === 'tr')
    .map((row) => [...row.children].filter(({ localName }) => localName === 'tc'));

function slotsOf(table: Element): Slot[] {
  const rows = rowsOf(table).map((row) => row.map((cell) => ({ cell, said: numberIn(cell) })));
  // One number after another: what is answered is under each of them, and not beside it.
  const isAcross = rows.some((row) => row.some(({ said }, at) => said && row[at + 1]?.said));
  /** What is beside a number, or under it, goes up to where there are other numbers, also in a row that has none there. */
  const isOfNumbers = (across: number) => rows.some((row) => row[across]?.said);
  const upTo = (end: number) => (end < 0 ? undefined : end);
  const underOf = (down: number, across: number) => {
    const under = rows.slice(down + 1);
    const end = under.findIndex((row) => !row[across] || row.some(({ said }) => said));
    return under.slice(0, upTo(end)).map((row) => row[across]!);
  };
  const besideOf = (down: number, across: number) => {
    const row = rows[down]!;
    const end = row.findIndex((_, place) => place > across && isOfNumbers(place));
    return row.slice(across + 1, upTo(end));
  };
  return rows.flatMap((row, down) =>
    row.flatMap(({ cell, said }, across): Slot[] => {
      if (!said) return [];
      const line = (isAcross ? underOf : besideOf)(down, across).map((one) => one.cell);
      return [{ number: said.number, place: cell, holds: said.isWhole ? [cell] : line }];
    }),
  );
}
/** Lines with a number and its answer, one under the other. */
function linesOf(paragraphs: readonly Element[]): Slot[][] {
  const runs: Slot[][] = [[]];
  for (const paragraph of paragraphs) {
    const said = around(paragraph, 'tbl') ? null : numberIn(paragraph);
    const last = runs.at(-1)!;
    if (said?.isWhole && said.number === (last.at(-1)?.number ?? 0) + 1)
      last.push({ number: said.number, place: paragraph, holds: [paragraph] });
    else if (last.length && textOf(paragraph).trim()) runs.push([]);
  }
  return runs;
}
/** The ones of an exam, out of its questions; also the ones that are written again for older programs. */
export function cardsIn(xml: Document, paragraphs: readonly Element[], exam: Exam): Slot[][] {
  const blocks = exam.flat().flatMap((one) => one.blocks);
  const isOut = (node: Element) =>
    !blocks.some((block) => block.contains(node) || node.contains(block));
  const numbers = new Set(exam.flat().map(({ number }) => number));
  return [
    ...all(xml, 'tbl').filter(isOut).map(slotsOf),
    ...linesOf(paragraphs.filter(isOut)),
  ].filter((slots) => {
    const own = new Set(slots.map(({ number }) => number));
    const [least, most] = [Math.min(...own), Math.max(...own)];
    return (
      own.size >= LEAST &&
      own.size === slots.length &&
      most - least === own.size - 1 &&
      [...own].every((number) => numbers.has(number))
    );
  });
}

const contentOf = (node: Element) =>
  [...node.children].filter(({ localName }) => localName !== 'tcPr');
function setNumber({ place }: Slot, number: number, isPadded: boolean): void {
  const mark = paragraphsIn(place).find((one) => /\d/u.test(textOf(one)))!;
  const start = textOf(mark).search(/\d/u);
  const was = /^\d+/u.exec(textOf(mark).slice(start))![0];
  const put = String(number).padStart(isPadded ? 2 : 1, '0');
  if (put !== was) replace(mark, { start, stop: start + was.length, put });
}
/** Takes out the last columns of a table, when it is these cells that are in them; a title over all of them stays. */
function takeColumns(table: Element, cells: ReadonlySet<Element>): boolean {
  const ends = rowsOf(table).map((row) => row.filter((cell) => cells.has(cell)));
  const many = Math.max(...ends.map(({ length }) => length));
  const titles = rowsOf(table).map((row, at) => (ends[at]!.length ? null : spanOf(row.at(-1)!)));
  const areLast = ends.every((end, at) =>
    end.length
      ? end.length === many && !end.at(-1)!.nextElementSibling
      : Number(valueOf(titles[at] ?? undefined)) > many,
  );
  if (!areLast) return false;
  for (const title of titles) if (title) setValue(title, String(Number(valueOf(title)) - many));
  const columns = [...(inside(table, 'tblGrid')?.children ?? [])];
  for (const one of [...ends.flat(), ...columns.slice(-many)]) one.remove();
  return true;
}
const spanOf = (cell: Element) => inside(inside(cell, 'tcPr'), 'gridSpan') ?? null;
/** Takes out places that are of no question by now: their rows, their columns or, where others are beside them, only what
 * is in them. */
function takeOut(gone: readonly Slot[]): void {
  const cells = new Set(gone.flatMap(({ place, holds }) => [place, ...holds]));
  const table = around(gone[0]!.place, 'tbl');
  if (!table) return cells.forEach((line) => line.remove());
  const rows = all(table, 'tr').filter((row) =>
    [...row.children].every((cell) => cell.localName !== 'tc' || cells.has(cell)),
  );
  if (rows.length) lift(rows);
  const left = new Set([...cells].filter((cell) => table.contains(cell)));
  if (left.size && !takeColumns(table, left))
    for (const cell of left) paragraphsIn(cell).forEach((one) => rewrite(one, ''));
}
/** Puts in a card the numbers the questions have now: `odd`, when its places are not alike, and it is as it was. */
export function cardAgain(
  slots: readonly Slot[],
  now: ReadonlyMap<number, number | null>,
): 'same' | 'right' | 'odd' {
  const places = [...slots].sort((one, other) => one.number - other.number);
  const numberOf = ({ number }: Slot) => now.get(number) ?? Infinity;
  // The ones of no question go to the end, and out of it.
  const order = [...places].sort((one, other) => numberOf(one) - numberOf(other) || 0);
  const isLike = places.every(({ holds }) => holds.length === places[0]!.holds.length);
  if (places.every((one) => numberOf(one) === one.number)) return 'same';
  if (!isLike) return 'odd';
  const isPadded = places.some(({ place }) => /^\D*0\d/u.test(wordsOf(place)));
  const contents = order.map(({ holds }) => holds.map(contentOf));
  for (const [at, { holds }] of places.entries())
    if (order[at] !== places[at]) holds.forEach((hold, nth) => putIn(hold, contents[at]![nth]!));
  const left = order.filter((one) => numberOf(one) !== Infinity);
  for (const [at, one] of left.entries()) setNumber(places[at]!, numberOf(one), isPadded);
  if (left.length < places.length) takeOut(places.slice(left.length));
  return 'right';
}
/** Whether a table is one of an exam with so many questions: it has the number of each of them, and no words. */
export function isCard(table: Element, many: number): boolean {
  const numbers = slotsOf(table).map(({ number }) => number);
  const isBare = rowsOf(table)
    .flat()
    .every((cell) => !/\p{L}{2}/u.test(wordsOf(cell)));
  return isBare && many >= LEAST && numbers.length === many && Math.max(...numbers) === many;
}
