import { apart, soundsOf } from '../sounds';
import type { Grid } from './lists';
import type { Picture } from './photo';

/*
 * Where each line of a photo is, for a light to go to it (BN-DEC-183). Whoever copies the photo and whoever sees where
 * its lines are are asked at the same time, each of only one thing: what one says is put beside what the other does by
 * the first names, in their order.
 */
type Point = Readonly<{ x: number; y: number }>;
/** From one end of a line to the other, in widths of its photo; `page` is which of the photos. */
export type Place = Readonly<{ page: number; from: Point; to: Point }>;
type Seen = { sound: string; place: Place };

const soundOf = (name = '') => soundsOf(name.trim().split(/\s/u)[0]!);
/** What is said of a photo, "x1,y1,x2,y2 | Ana" for each line, in pixels of the small one. */
function linesIn(said: string, { width }: Picture, page: number): Seen[] {
  return said.split('\n').flatMap((line) => {
    const [where = '', name] = line.split('|');
    const ends = where.split(',').map((number) => Number(number) / width);
    if (ends.length < 4 || ends.some((end) => Number.isNaN(end))) return [];
    const [x, y, toX, toY] = ends as [number, number, number, number];
    return [{ sound: soundOf(name), place: { page, from: { x, y }, to: { x: toX, y: toY } } }];
  });
}
/** Of a line that was copied. The name is what has more letters in it, for before it there may be an "NF"; and what is
 * written over the list has no columns, and is no line. */
function soundIn(cells: readonly string[]): string | undefined {
  if (cells.length < 2) return undefined;
  const lettersOf = (cell: string) => cell.replaceAll(/\P{L}/gu, '').length;
  return soundOf(cells.reduce((a, b) => (lettersOf(b) > lettersOf(a) ? b : a), ''));
}

/** What it costs that a line is only in one of them: two that are nothing alike are the same line only between others
 * that are. */
const ALONE = 0.55;
/** The same grid, with where each of its lines is, when it was seen. */
export function placed(grid: Grid, said: string, picture: Picture, page: number): Grid {
  const seen = linesIn(said, picture, page);
  const names = grid.rows.map((cells) => soundIn(cells));
  const far = (row: number, at: number) =>
    names[row] === undefined ? Infinity : apart(names[row], seen[at]!.sound);
  /** Of so many lines of each, how far they are from each other at the least. */
  const least = [[0, ...seen.map((_, at) => (at + 1) * ALONE)]];
  /** With these two as the same line, or with only one of them. */
  const waysTo = (row: number, at: number) =>
    [
      least[row]![at]! + far(row, at),
      least[row]![at + 1]! + ALONE,
      least[row + 1]![at]! + ALONE,
    ] as const;
  for (const row of names.keys()) {
    least.push([(row + 1) * ALONE]);
    for (const at of seen.keys()) least[row + 1]!.push(Math.min(...waysTo(row, at)));
  }
  const places = names.map((): Place | undefined => undefined);
  let [row, at] = [names.length - 1, seen.length - 1];
  while (row >= 0 && at >= 0) {
    const [same, copied, found] = waysTo(row, at);
    if (same <= Math.min(copied, found)) {
      places[row] = seen[at]!.place;
      row -= 1;
      at -= 1;
    } else if (copied <= found) row -= 1;
    else at -= 1;
  }
  return { ...grid, places };
}
