import type { Line } from '../robot/pages';

/*
 * Where each paragraph of a document is in the pages Microsoft draws of it. What is drawn has letters and where each
 * piece of them is, and not of which paragraph: they are followed from one to the next, in the order they are read.
 */
/** Letters as they are drawn, in shares of the page. */
export type Drawn = {
  readonly text: string;
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
};
export type Box = Omit<Drawn, 'text'> & {
  readonly at: string;
  /** How tall its letters are, in shares of the page. */
  readonly letters: number;
};

/** Without accents, signs nor spaces: a ligature, a hyphen of the end of a line or another quote do not matter. */
const plain = (text: string) =>
  text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');

/** How far ahead the next piece is looked for, and from how many letters on: a number of a list is not written in the
 * document, and would be found in any place. */
const AHEAD = 600;
const SURE = { ahead: 4, anywhere: 10 };
/** From so many signs on it is a line to write on. */
const RULED = 4;
/** A paragraph that goes on in the next column, or after a picture, is in more than one box. */
const APART = { across: 0.3, down: 0.09 };

/** Signs with no letter, as the "(" of "(  ) Líquido", are of what is this close beside them. */
const BESIDE = 0.05;

type Found = { readonly at: string; readonly piece: Drawn };
/** The same pieces, with the ones that have no letter in the paragraph of their neighbour. */
function withSigns(pieces: readonly Drawn[], found: readonly (string | null)[]): Found[] {
  const isBeside = (one: Drawn, next: Drawn | undefined) =>
    next !== undefined &&
    Math.abs(one.top + one.height - next.top - next.height) < next.height / 2 &&
    Math.abs(next.left - one.left - one.width) < BESIDE;
  const places = [...found];
  for (let at = pieces.length - 2; at >= 0; at -= 1)
    if (isBeside(pieces[at]!, pieces[at + 1])) places[at] ??= places[at + 1]!;
  return pieces.flatMap((piece, at) => {
    const place = places[at];
    return place && piece.text.trim() ? [{ at: place, piece }] : [];
  });
}
/** Of which paragraph each piece of a page is. */
function follow(lines: readonly Line[], pages: readonly (readonly Drawn[])[]): Found[][] {
  const written = lines.map(([, text]) => plain(text));
  const whole = written.join('');
  const starts: number[] = [];
  let sum = 0;
  for (const { length } of written) {
    starts.push(sum);
    sum += length;
  }
  /** The paragraph that has this letter. */
  const lineAt = (place: number): number => {
    let [low, high] = [0, starts.length - 1];
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      if (starts[middle]! <= place) low = middle;
      else high = middle - 1;
    }
    return low;
  };
  let place = 0;
  /** The last paragraph that was drawn and, of a line to write on, how much of it is still to come. */
  let [line, left] = [-1, 0];
  /** A line to write on has no letters: it is the next one of these after what was just drawn. */
  const ruledIn = (text: string): number => {
    const many = text.match(/_/gu)?.length ?? 0;
    if (many < RULED) return -1;
    const next = left >= many ? line : line + 1;
    const all = lines[next]?.[1].match(/_/gu)?.length ?? 0;
    if (written[next] !== '' || all < RULED) return -1;
    left = (next === line ? left : all) - many;
    line = next;
    return next;
  };
  const findIn = (letters: string): number => {
    if (whole.startsWith(letters, place)) return place;
    const ahead = letters.length >= SURE.ahead ? whole.indexOf(letters, place) : -1;
    if (ahead >= 0 && ahead - place < AHEAD) return ahead;
    return letters.length >= SURE.anywhere ? whole.indexOf(letters) : -1;
  };
  const placeOf = ({ text }: Drawn): string | null => {
    const letters = plain(text);
    const found = letters ? findIn(letters) : -1;
    if (found < 0) {
      const ruled = letters ? -1 : ruledIn(text);
      return ruled < 0 ? null : lines[ruled]![0];
    }
    place = found + letters.length;
    [line, left] = [lineAt(found), 0];
    return lines[line]![0];
  };
  return pages.map((pieces) => withSigns(pieces, pieces.map(placeOf)));
}
function boxesOf(found: readonly Found[]): Box[] {
  const boxes: Box[] = [];
  for (const { at, piece } of found) {
    const last = [...boxes].reverse().find((one) => one.at === at);
    const [right, bottom] = [piece.left + piece.width, piece.top + piece.height];
    const isNear =
      last &&
      piece.top - (last.top + last.height) < APART.down &&
      last.top - bottom < APART.down &&
      piece.left - (last.left + last.width) < APART.across &&
      last.left - right < APART.across;
    if (!isNear) {
      const { left, top, width, height } = piece;
      boxes.push({ at, left, top, width, height, letters: height });
      continue;
    }
    const [left, top] = [Math.min(last.left, piece.left), Math.min(last.top, piece.top)];
    boxes[boxes.indexOf(last)] = {
      ...last,
      left,
      top,
      width: Math.max(last.left + last.width, right) - left,
      height: Math.max(last.top + last.height, bottom) - top,
    };
  }
  return boxes;
}
/** The boxes of each page. In a presentation each page is a slide, whose paragraphs are '3.1', '3.2'… */
export function placesIn(
  lines: readonly Line[],
  pages: readonly (readonly Drawn[])[],
  isSlides: boolean,
): Box[][] {
  if (!isSlides) return follow(lines, pages).map(boxesOf);
  return pages.map((page, index) => {
    const own = lines.filter(([at]) => at.startsWith(`${index + 1}.`));
    return own.length ? boxesOf(follow(own, [page])[0]!) : [];
  });
}
