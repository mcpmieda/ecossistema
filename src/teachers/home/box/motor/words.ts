import type { ScreenShapeV1 } from '../../../../../shared/teachers/board-v1';
import { SCREEN_LETTERS_V1, SCREEN_SIZES_V1 } from '../../../../../shared/teachers/board-v1';

export const SVG = 'http://www.w3.org/2000/svg';
const LINE = 1.2;
const EDGE = 16;
let pen: CanvasRenderingContext2D;

/** How many times larger than written a piece is shown: it may be inside others. */
export function scaleOf(svg: SVGSVGElement, piece: SVGGraphicsElement): DOMMatrix {
  const [whole, own] = [svg.getScreenCTM(), piece.getScreenCTM()];
  return whole && own ? whole.inverse().multiply(own) : new DOMMatrix();
}
export const timesOf = ({ a, b, c, d }: DOMMatrix) => Math.sqrt(Math.abs(a * d - b * c));

/** Broken in lines no wider than this. */
function linesOf(words: readonly string[], width: number): string[] {
  const lines: string[] = [];
  for (const word of words) {
    const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && pen.measureText(longer).width <= width) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}
function write(text: SVGTextElement, lines: readonly string[]): void {
  const x = text.getAttribute('x') ?? '0';
  text.replaceChildren(
    ...lines.map((line, index) => {
      const part = document.createElementNS(SVG, 'tspan');
      part.setAttribute('x', x);
      if (index) part.setAttribute('dy', `${LINE}em`);
      part.textContent = line;
      return part;
    }),
  );
}

/** The room a line has until the edge of the screen, from where it is anchored. */
function roomOf(text: SVGTextElement, anchor: string, wide: number): number {
  const x = Number(text.getAttribute('x') ?? 0);
  const [before, after] = [x - EDGE, wide - EDGE - x];
  if (anchor === 'end') return before;
  return anchor === 'middle' ? 2 * Math.min(before, after) : after;
}

/**
 * Makes a text fit before anybody has to draw it again: `data-largura` breaks it in lines, `data-altura` is as tall as
 * they may be together, and one without them ends before the edge of the screen. The letters shrink only until they are
 * still read from the back of the room.
 */
export function fit(svg: SVGSVGElement, text: SVGTextElement, shape: ScreenShapeV1): void {
  pen ??= document.createElement('canvas').getContext('2d')!;
  text.style.removeProperty('font-size');
  const { fontStyle, fontWeight, fontSize, fontFamily, textAnchor } = getComputedStyle(text);
  const own = scaleOf(svg, text);
  const asked = Number.parseFloat(fontSize);
  const least = Math.min(asked, SCREEN_LETTERS_V1[shape] / (timesOf(own) || 1));
  const wide = Number(text.dataset.largura);
  const tall = Number(text.dataset.altura) || Infinity;
  // One that has words of its own in other colours is never broken by us.
  const isPlain = [...text.children].every((part) => part.getAttribute('x') !== null && wide);
  const words = (text.textContent ?? '').trim().split(/\s+/u);
  const measure = (size: number) => {
    pen.font = `${fontStyle} ${fontWeight} ${size}px ${fontFamily}`;
  };
  if (!wide || !isPlain) {
    if (own.b || own.c) return;
    const room = wide || roomOf(text, textAnchor, SCREEN_SIZES_V1[shape].width);
    const long = text.getComputedTextLength();
    if (long > room && room > 0)
      text.style.fontSize = `${Math.max(least, (asked * room) / long)}px`;
    return;
  }
  let size = asked;
  let lines: string[];
  for (;;) {
    measure(size);
    lines = linesOf(words, wide);
    const fits =
      lines.length * size * LINE <= tall &&
      lines.every((line) => pen.measureText(line).width <= wide);
    if (fits || size <= least) break;
    size = Math.max(least, size * 0.95);
  }
  if (size !== asked) text.style.fontSize = `${size}px`;
  write(text, lines);
}
