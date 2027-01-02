import type { Sizes } from './looks';
import { all, around, inside, own } from './nodes';
import { piecesOf, textOf } from './pages';

/*
 * How much fits in a box of text. It is as large as it was drawn, and what does not fit in it is not seen: nothing here
 * draws the letters, so how much they take is told a little over what it is.
 */
/** In points, without the margins inside it. */
export type Room = { readonly wide: number; readonly tall: number };
const [A_POINT, AT_SIDES, AT_TOP] = [12_700, 91_440, 45_720];
const POINTS: Readonly<Record<string, number>> = { pt: 1, in: 72, cm: 28.35, mm: 2.835 };
/** The room in a box; null when it does not tell it. */
export function roomIn(box: Element): Room | null {
  const shape = around(box, 'wsp');
  const size = inside(inside(inside(shape, 'spPr'), 'xfrm'), 'ext');
  if (size) {
    const edges = inside(shape, 'bodyPr');
    const without = (whole: string, usual: number, ...names: readonly string[]) =>
      names.reduce((left, name) => left - Number(own(edges, name) ?? usual), Number(whole)) /
      A_POINT;
    return {
      wide: without(own(size, 'cx') ?? '0', AT_SIDES, 'lIns', 'rIns'),
      tall: without(own(size, 'cy') ?? '0', AT_TOP, 'tIns', 'bIns'),
    };
  }
  // As it was written before 2010.
  const style = own(around(box, 'shape', 'rect', 'roundrect') ?? undefined, 'style') ?? '';
  const [wide, tall] = ['width', 'height'].map((name) => {
    const found = new RegExp(String.raw`(?:^|;)\s*${name}:([\d.]+)(pt|in|cm|mm)`, 'u').exec(style);
    return found ? Number(found[1]) * POINTS[found[2]!]! : 0;
  }) as [number, number];
  if (!wide || !tall) return null;
  return { wide: wide - (2 * AT_SIDES) / A_POINT, tall: tall - (2 * AT_TOP) / A_POINT };
}

/** How wide a letter is for its size, in the wide ones that an exam is written with. */
function wideOf(letter: string): number {
  if (/\s/u.test(letter)) return 0.28;
  if (/[\p{Lu}]/u.test(letter)) return 0.72;
  return 0.56;
}
/** How many lines a paragraph takes, and how large the largest letters in it are. */
function linesOf(paragraph: Element, wide: number, { letters }: Sizes) {
  let [lines, left, word, most] = [1, wide, 0, 0];
  for (const { node, text } of piecesOf(paragraph)) {
    const size = letters(around(node, 'r') ?? paragraph);
    most = Math.max(most, size);
    for (const letter of text) {
      word += wideOf(letter) * size;
      if (/\s/u.test(letter)) {
        left -= word;
        word = 0;
      } else if (word > left) {
        lines += 1;
        // A word longer than the line goes on in the next one.
        if (left === wide) word = wideOf(letter) * size;
        left = wide;
      }
    }
  }
  return { lines, most: most || letters(paragraph) };
}
const [SINGLE, LINE] = [240, 1.2];
/** How tall what is written in a box is. shortcut: the cells of a table in it are told one under the other, and nothing
 * grows there; to tell them apart when somebody misses it. */
export function tallOf(box: Element, wide: number, sizes: Sizes): number {
  const own = all(box, 'p').filter((one) => around(one, 'txbxContent') === box);
  const seen = own.slice(0, own.map((one) => textOf(one).trim() !== '').lastIndexOf(true) + 1);
  return seen.reduce((sum, paragraph, at) => {
    const space = (name: 'before' | 'after' | 'line') => Number(sizes.space(paragraph, name) ?? 0);
    const { lines, most } = linesOf(paragraph, wide, sizes);
    const rule = sizes.space(paragraph, 'lineRule') ?? 'auto';
    const usual = most * LINE;
    const each =
      {
        auto: () => usual * ((space('line') || SINGLE) / SINGLE),
        exact: () => space('line') / 20,
      }[rule] ?? (() => Math.max(usual, space('line') / 20));
    const after = at < seen.length - 1 ? space('after') : 0;
    return sum + lines * each() + (space('before') + after) / 20;
  }, 0);
}
