import type { WordOrderV1 } from '../../../../shared/teachers/cloud-v1';
import { drawnIn, isFigure } from './drawn';
import { numberAt, putAtStart, takenOut, wideOf } from './figures';
import { lift } from './lifting';
import { all, around, inside, made, own, putAfter, putBefore, putIn } from './nodes';
import { bothOf, textOf } from './pages';

/*
 * The figures of a document, each by itself: to another place, out of it, larger or smaller. One is in a line, as a very
 * tall letter would be, or floats beside the words.
 */
/** Of a figure: under its paragraphs, over them or beside the words of one of them. */
export type Spot = Pick<Extract<WordOrderV1, { do: 'put-figure' }>, 'to' | 'side'>;

const FIGURES = new Set(['drawing', 'pict', 'object']);
/** A box of text alone is not one, and a figure in it is another. */
const isSeen = (node: Element) => {
  const isInBox = (one: Element) => node.contains(around(one, 'txbxContent'));
  const pictures = [...all(node, 'pic'), ...all(node, 'imagedata')];
  return (
    isFigure(node) && (!all(node, 'txbxContent').length || pictures.some((one) => !isInBox(one)))
  );
};
const seenIn = (place: Document | Element): Element[] =>
  all(place, '*').filter((node) => FIGURES.has(node.localName) && isSeen(node));
/** All of them, in their order, without what is written again for older programs. */
export const figuresIn = (place: Document | Element): Element[] =>
  seenIn(place).filter((node) => !around(node, 'Fallback'));
/** The figure and, in a box of text, the same one as it is written again. */
function alikes(figure: Element): Element[] {
  const [own, other] = bothOf(around(figure, 'p')!);
  const nth = figuresIn(own!).indexOf(figure);
  const again = other && seenIn(other)[nth];
  return again ? [figure, again] : [figure];
}

/** What tells how large it is: in what a figure is measured in and, before 2010, in points. */
const PIECE = 36_000;
const POINT = 12_700;
const SIZES = /(^|;)\s*(width|height):([\d.]+)pt/gu;
const sizeOf = (figure: Element): { wide: number; tall: number } => {
  const extent = all(figure, 'extent')[0];
  if (extent) return { wide: numberAt(extent, 'cx'), tall: numberAt(extent, 'cy') };
  const style = all(figure, 'shape')[0]?.getAttribute('style') ?? '';
  const said = Object.fromEntries(
    [...style.matchAll(SIZES)].map(([, , name, size]) => [name, size]),
  );
  return { wide: Number(said.width ?? 0) * POINT, tall: Number(said.height ?? 0) * POINT };
};
/** In millimetres. */
export const sizeInMm = (figure: Element) => {
  const { wide, tall } = sizeOf(figure);
  return { wide: Math.round(wide / PIECE), tall: Math.round(tall / PIECE) };
};
export const floats = (figure: Element) =>
  all(figure, 'anchor').length > 0 ||
  /position:\s*absolute/u.test(all(figure, 'shape')[0]?.getAttribute('style') ?? '');

const mostIn = (section: Element | undefined) => (wideOf(section) / 20) * POINT;
const LEAST = 5 * PIECE;
function scale(node: Element, names: readonly [string, string], by: number): void {
  for (const name of names)
    node.setAttribute(name, String(Math.round(Number(node.getAttribute(name)) * by)));
}
/** As it is drawn since 2010. */
function scaleShapes(whole: Element, times: number): void {
  const sizes = all(whole, 'graphicData').flatMap(
    (data) => inside(all(data, 'xfrm')[0], 'ext') ?? [],
  );
  for (const size of [...all(whole, 'extent'), ...sizes]) scale(size, ['cx', 'cy'], times);
  // A share of the page would be stronger than these.
  for (const share of [...all(whole, 'sizeRelH'), ...all(whole, 'sizeRelV')]) share.remove();
}
/** As it was drawn before: in a group, only the size of all of it is of the page. */
function scaleStyles(whole: Element, times: number): void {
  const shapes = ['shape', 'group', 'rect'].flatMap((name) => all(whole, name));
  for (const shape of shapes.filter((one) => around(one, 'group') === null)) {
    const style = shape.getAttribute('style')?.replace(SIZES, (_, before, name, size) => {
      const next = (Number(size) * times).toFixed(2);
      return `${before}${name}:${next}pt`;
    });
    if (style) shape.setAttribute('style', style);
  }
}
/** Larger or smaller, so many times, as wide as the words at most; its shape stays. False when nothing tells its size. */
export function resize(figure: Element, by: number, section: Element | undefined): boolean {
  const { wide } = sizeOf(figure);
  if (!wide) return false;
  const most = mostIn(section);
  const times = Math.min(Math.max(by, LEAST / wide), Math.max(most / wide, 1));
  for (const one of alikes(figure)) {
    // Written in two ways itself, and not the box that it may be in.
    const way = one.parentElement?.localName === 'Choice' ? one.parentElement.parentElement : null;
    const whole = way ?? one;
    scaleShapes(whole, times);
    scaleStyles(whole, times);
  }
  return true;
}
/** From this share of the line on, what is beside the words leaves them no room; and the share it then has. */
const [CROWDED, ROOMY] = [0.7, 0.55];
/** No wider than the words of its page, or of its column; beside them, with room for them. */
export function fitFigure(figure: Element, section: Element | undefined): void {
  const share = sizeOf(figure).wide / mostIn(section);
  const isCrowded = floats(figure) && share > CROWDED;
  if (isCrowded || share > 1) resize(figure, (isCrowded ? ROOMY : 1) / share, section);
}

/** A paragraph with nothing else in it goes with its figure. */
function tidyUp(paragraph: Element): void {
  const isBare =
    !textOf(paragraph).trim() && !drawnIn(paragraph).length && !all(paragraph, 'br').length;
  if (isBare) lift([paragraph]);
}
export function takeFigure(figure: Element): void {
  for (const one of alikes(figure)) {
    const paragraph = around(one, 'p')!;
    takenOut(one);
    tidyUp(paragraph);
  }
}

const FLOATS = {
  distT: '0',
  distB: '0',
  distL: '114300',
  distR: '114300',
  simplePos: '0',
  relativeHeight: '251658240',
  behindDoc: '0',
  locked: '0',
  layoutInCell: '1',
  allowOverlap: '1',
};
const SHARED = ['extent', 'effectExtent', 'docPr', 'cNvGraphicFramePr', 'graphic'];
/** One of these in the place of the other, which only tells where it is: what is drawn is the same. */
function changeFrame(
  frame: Element,
  name: 'inline' | 'anchor',
  values: Readonly<Record<string, string>>,
  where: readonly Element[] = [],
): Element {
  const next = made(frame, name);
  for (const [key, value] of Object.entries(values)) next.setAttribute(key, value);
  const shared = SHARED.flatMap((one) => inside(frame, one) ?? []);
  const sizes = shared.filter(({ localName }) => localName.endsWith('xtent'));
  const wrap = name === 'anchor' ? [made(frame, 'wrapSquare')] : [];
  wrap.forEach((one) => one.setAttribute('wrapText', 'bothSides'));
  putIn(next, [...where, ...sizes, ...wrap, ...shared.filter((one) => !sizes.includes(one))]);
  putBefore(frame, [next]);
  frame.remove();
  return next;
}
/** At one of the sides, from the top of its paragraph. */
function beside(frame: Element, side: NonNullable<Spot['side']>): Element {
  const simple = made(frame, 'simplePos');
  simple.setAttribute('x', '0');
  simple.setAttribute('y', '0');
  const place = (name: string, from: string, kind: string, value: string) => {
    const words = made(frame, kind);
    words.textContent = value;
    const node = made(frame, name, {}, [words]);
    node.setAttribute('relativeFrom', from);
    return node;
  };
  return changeFrame(frame, 'anchor', FLOATS, [
    simple,
    place('positionH', 'column', 'align', side),
    place('positionV', 'paragraph', 'posOffset', '0'),
  ]);
}
/** Puts a figure in another place; false when it is of before 2010, and only Word knows how. */
export function putFigure(figure: Element, like: Element, { to, side }: Spot): boolean {
  const frame = all(figure, 'inline')[0] ?? all(figure, 'anchor')[0];
  const old = around(figure, 'p')!;
  if (!frame || figure.contains(like)) return false;
  const looks = inside(old, 'pPr');
  const run = takenOut(figure);
  // Written again for older programs, it would be in another place for them.
  all(run, 'Fallback').forEach((one) => one.remove());
  if (to === 'beside') {
    beside(frame, side ?? 'right');
    putAtStart(like, run);
  } else {
    if (frame.localName === 'anchor')
      changeFrame(frame, 'inline', { distT: '0', distB: '0', distL: '0', distR: '0' });
    const isAlone = !textOf(old).trim() && looks && !side;
    const line = made(like, 'p', {}, [
      isAlone
        ? (looks.cloneNode(true) as Element)
        : made(like, 'pPr', {}, [made(like, 'jc', { val: side ?? 'center' })]),
      run,
    ]);
    all(line, 'sectPr').forEach((one) => one.remove());
    (to === 'before' ? putBefore : putAfter)(like, [line]);
  }
  tidyUp(old);
  return true;
}
export const nameOf = (figure: Element): string =>
  own(all(figure, 'docPr')[0], 'descr') ?? own(all(figure, 'docPr')[0], 'name') ?? '';
