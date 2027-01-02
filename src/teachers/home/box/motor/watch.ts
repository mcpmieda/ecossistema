import {
  SCREEN_LETTERS_V1,
  SCREEN_SIZES_V1,
  type ScreenShapeV1,
} from '../../../../../shared/teachers/board-v1';
import { scaleOf, timesOf } from './words';

/** The picture that the contrast is measured in. */
export const LOOKED_AT = 1000;
const LEAST_CONTRAST = 3;
const FINGER = 60;

type Box = { left: number; top: number; right: number; bottom: number };
const boxOf = (svg: SVGSVGElement, piece: SVGGraphicsElement): Box => {
  const { x, y, width, height } = piece.getBBox();
  const own = scaleOf(svg, piece);
  const corners = [
    [x, y],
    [x + width, y],
    [x, y + height],
    [x + width, y + height],
  ].map(([cornerX, cornerY]) => new DOMPoint(cornerX, cornerY).matrixTransform(own));
  const [xs, ys] = [corners.map((corner) => corner.x), corners.map((corner) => corner.y)];
  return {
    left: Math.min(...xs),
    top: Math.min(...ys),
    right: Math.max(...xs),
    bottom: Math.max(...ys),
  };
};
function isSeen(svg: SVGSVGElement, piece: Element): boolean {
  for (let one: Element | null = piece; one && one !== svg.parentElement; one = one.parentElement) {
    const { display, visibility, opacity } = getComputedStyle(one);
    if (display === 'none' || visibility !== 'visible' || Number(opacity) < 0.05) return false;
  }
  return !piece.closest('defs,symbol,clipPath,mask,pattern,marker');
}
const textsOf = (svg: SVGSVGElement) =>
  [...svg.querySelectorAll('text')].filter((text) => text.textContent?.trim() && isSeen(svg, text));
/** How the one who drew it knows which one it is. */
function nameOf(text: SVGTextElement): string {
  const words = [...text.childNodes].map((part) => part.textContent).join(' ');
  const said = `"${words.replaceAll(/\s+/gu, ' ').trim().slice(0, 60)}"`;
  return text.id ? `${said} (#${text.id})` : said;
}

const SIDES = {
  left: 'pela esquerda',
  right: 'pela direita',
  top: 'por cima',
  bottom: 'por baixo',
} as const;
function outside(box: Box, shape: ScreenShapeV1): string | null {
  const { width, height } = SCREEN_SIZES_V1[shape];
  const past = {
    left: -box.left,
    right: box.right - width,
    top: -box.top,
    bottom: box.bottom - height,
  };
  const [side, far] = Object.entries(past).reduce((most, one) => (one[1] > most[1] ? one : most));
  return far > 2 ? `sai da tela ${SIDES[side as keyof Box]} (${Math.ceil(far)} px)` : null;
}
/** What the letters take of their box: above and below them it is air. */
const inked = ({ left, top, right, bottom }: Box): Box => {
  const air = (bottom - top) * 0.2;
  return { left: left + 2, right: right - 2, top: top + air, bottom: bottom - air };
};
const meet = (one: Box, other: Box) =>
  one.left < other.right &&
  other.left < one.right &&
  one.top < other.bottom &&
  other.top < one.bottom;

/** What is wrong with the texts as the drawing is now, in words that say what to change. */
export function wrongTexts(svg: SVGSVGElement, shape: ScreenShapeV1): string[] {
  const least = SCREEN_LETTERS_V1[shape];
  const all = textsOf(svg).map((text) => ({
    text,
    name: nameOf(text),
    box: boxOf(svg, text),
  }));
  const wrong: string[] = [];
  all.forEach(({ text, name, box }, index) => {
    const past = outside(box, shape);
    if (past) wrong.push(`O texto ${name} ${past}`);
    const size =
      Number.parseFloat(getComputedStyle(text).fontSize) * timesOf(scaleOf(svg, text));
    if (size < least - 0.5)
      wrong.push(`O texto ${name} está com letra de ${Math.round(size)}; o menor é ${least}`);
    for (const other of all.slice(index + 1))
      // The same words twice are a shadow.
      if (
        other.text.textContent !== text.textContent &&
        meet(inked(box), inked(other.box))
      )
        wrong.push(`O texto ${name} está em cima do texto ${other.name}`);
  });
  return wrong;
}

/** What a finger has to take and cannot. */
export const wrongGrabs = (svg: SVGSVGElement, grabs: readonly string[]): string[] =>
  grabs.flatMap((on) => {
    const piece = svg.querySelector<SVGGraphicsElement>(on);
    if (!piece) return [`O desenho não tem ${on}, que o programa usa`];
    const { left, right, top, bottom } = boxOf(svg, piece);
    return isSeen(svg, piece) && Math.max(right - left, bottom - top) < FINGER
      ? [`${on} é pequeno demais para o dedo: faça com ${FINGER} px ou mais`]
      : [];
  });

const light = (pixels: Uint8ClampedArray, at: number): number => {
  const [red, green, blue] = [0, 1, 2].map((part) => {
    const value = pixels[at + part]! / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red! + 0.7152 * green! + 0.0722 * blue!;
};
const contrast = (one: number, other: number) =>
  (Math.max(one, other) + 0.05) / (Math.min(one, other) + 0.05);

/** The same drawing with its words and without them: what changes between the two is the words, and how much it changes is
 * how well they are read, whatever is behind them. */
export function unreadTexts(
  svg: SVGSVGElement,
  written: HTMLCanvasElement,
  blank: HTMLCanvasElement,
  shape: ScreenShapeV1,
): string[] {
  const times = written.width / SCREEN_SIZES_V1[shape].width;
  const pixelsIn = (canvas: HTMLCanvasElement, [x, y, width, height]: [number, number, number, number]) =>
    canvas.getContext('2d')!.getImageData(x, y, width, height).data;
  return textsOf(svg).flatMap((text) => {
    const { left, top, right, bottom } = boxOf(svg, text);
    const [x, y] = [Math.max(0, Math.floor(left * times)), Math.max(0, Math.floor(top * times))];
    const width = Math.min(written.width, Math.ceil(right * times)) - x;
    const height = Math.min(written.height, Math.ceil(bottom * times)) - y;
    if (width < 1 || height < 1) return [];
    const [ink, paper] = [
      pixelsIn(written, [x, y, width, height]),
      pixelsIn(blank, [x, y, width, height]),
    ];
    const read: number[] = [];
    for (let at = 0; at < ink.length; at += 4)
      if (Math.abs(ink[at]! - paper[at]!) + Math.abs(ink[at + 1]! - paper[at + 1]!) + Math.abs(ink[at + 2]! - paper[at + 2]!) > 24)
        read.push(contrast(light(ink, at), light(paper, at)));
    if (read.length < width * height * 0.01)
      return [`O texto ${nameOf(text)} não aparece: está atrás de um desenho ou da cor do fundo`];
    // The edge of a letter is half of each colour: the middle of it tells.
    const well = read.sort((one, other) => one - other)[Math.floor(read.length * 0.85)]!;
    return well < LEAST_CONTRAST
      ? [
          `O texto ${nameOf(text)} tem pouco contraste com o fundo (${well.toFixed(1)}; o mínimo é ${LEAST_CONTRAST})`,
        ]
      : [];
  });
}
