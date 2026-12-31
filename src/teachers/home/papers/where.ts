import { apart, soundsOf } from '../sounds';
import type { Grid } from './lists';
import type { Picture } from './photo';

/*
 * Where each line of a photo is, for a light to go to it (BN-DEC-182). Whoever copies the photo and whoever sees where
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
    const [x, y, toX, toY] = where.split(',').map((number) => Number(number) / width);
    if (!x || !y || !toX || !toY) return [];
    return [{ sound: soundOf(name), place: { page, from: { x, y }, to: { x: toX, y: toY } } }];
  });
}
/** The name in a line that was copied, or in the heads of the columns; nothing in what is written over the list. */
const nameIn = (cells: readonly string[]) =>
  cells.length > 1 ? cells.find((cell) => /\p{L}{2}/u.test(cell)) : undefined;

/** What it costs that a line is only in one of them: two that are nothing alike are the same line only between others
 * that are. */
const ALONE = 0.55;
/** The same grid, with where each of its lines is, when it was seen. */
export function placed(grid: Grid, said: string, picture: Picture, page: number): Grid {
  const seen = linesIn(said, picture, page);
  const names = grid.rows.map((cells) => soundOf(nameIn(cells)));
  const far = (row: number, at: number) =>
    names[row] && seen[at]!.sound ? apart(names[row], seen[at]!.sound) : Infinity;
  /** Of so many lines of each, how far they are from each other at the least. */
  const least = [[0, ...seen.map((_, at) => (at + 1) * ALONE)]];
  for (const row of names.keys()) {
    const [before, now] = [least[row]!, [(row + 1) * ALONE]];
    for (const at of seen.keys())
      now.push(Math.min(before[at]! + far(row, at), before[at + 1]! + ALONE, now[at]! + ALONE));
    least.push(now);
  }
  const places = names.map((): Place | undefined => undefined);
  let [row, at] = [names.length - 1, seen.length - 1];
  while (row >= 0 && at >= 0) {
    const own = least[row + 1]![at + 1]!;
    if (own === least[row]![at]! + far(row, at)) {
      places[row] = seen[at]!.place;
      row -= 1;
      at -= 1;
    } else if (own === least[row]![at + 1]! + ALONE) row -= 1;
    else at -= 1;
  }
  return { ...grid, places };
}
