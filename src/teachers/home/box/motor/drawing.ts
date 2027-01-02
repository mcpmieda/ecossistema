import type { ScreenShapeV1 } from '../../../../../shared/teachers/board-v1';
import { HIDDEN, type Change } from './hand';
import { fit, SVG } from './words';

/** What a drawing may be made of: anything else is taken out before it is shown. */
const PIECES =
  /^(?:svg|g|defs|symbol|use|title|desc|style|path|rect|circle|ellipse|line|polyline|polygon|text|tspan|textPath|image|linearGradient|radialGradient|stop|pattern|clipPath|mask|marker|filter|fe[A-Z]\w*)$/u;
const CHANGES = 3000;
const LETTERS = 60_000;

const OURS = `.${HIDDEN}{opacity:0!important;visibility:hidden!important}
.tela-surge{transition:opacity .4s,visibility .4s}
.tela-pega{cursor:grab;touch-action:none}
.tela-toca{cursor:pointer}
.tela-pega:focus-visible,.tela-toca:focus-visible{outline:6px solid #2f6bff;outline-offset:6px}
.tela-medindo *{transition:none!important}
.tela-sem-letra text{visibility:hidden!important}`;

/** One of ours, in the drawing. */
export function made<Piece extends SVGElement = SVGElement>(
  name: string,
  attributes: Readonly<Record<string, string | number>>,
  ...inside: readonly SVGElement[]
): Piece {
  const piece = document.createElementNS(SVG, name) as Piece;
  for (const [attribute, value] of Object.entries(attributes))
    piece.setAttribute(attribute, `${value}`);
  piece.append(...inside);
  return piece;
}

/** The drawing and its program, out of what Claude wrote. */
export function partsOf(drawn: string): { svg: SVGSVGElement; program: string } {
  const page = new DOMParser().parseFromString(drawn, 'text/html');
  const svg = page.querySelector('svg');
  if (!svg) throw new Error('Não há um <svg> na tela');
  const program = page.querySelector('script[type="tela"]')?.textContent ?? '';
  clean(svg);
  const style = made('style', {});
  style.textContent = OURS;
  svg.prepend(style);
  // It takes the room it is given.
  svg.removeAttribute('width');
  svg.removeAttribute('height');
  return { svg: document.adoptNode(svg), program };
}
function clean(piece: Element): void {
  for (const one of piece.querySelectorAll('*'))
    if (one.namespaceURI !== SVG || !PIECES.test(one.localName)) one.remove();
}

/** Puts the figures in their places, and says which ones did not come. */
export function placeFigures(svg: SVGSVGElement, figures: Readonly<Record<string, Blob>>) {
  const urls: string[] = [];
  const missing: string[] = [];
  for (const place of svg.querySelectorAll<SVGImageElement>('image[data-figura]')) {
    const figure = figures[place.dataset.figura!];
    if (!figure) {
      missing.push(`A figura "${place.dataset.figura}" não veio com a tela`);
      continue;
    }
    const url = URL.createObjectURL(figure);
    urls.push(url);
    place.setAttribute('href', url);
  }
  return { missing, forget: () => urls.forEach((url) => URL.revokeObjectURL(url)) };
}

const DOES: Record<Change[1], (piece: SVGElement, name: string, value: string | null) => void> = {
  attribute: (piece, name, value) =>
    value === null ? piece.removeAttribute(name) : piece.setAttribute(name, value),
  style: (piece, name, value) => piece.style.setProperty(name, value),
  class: (piece, name, value) => {
    piece.classList.toggle(name, value !== null);
    if (name === HIDDEN) piece.classList.add('tela-surge');
  },
  text: (piece, _, value) => {
    piece.textContent = value;
  },
  inside: (piece, _, value) => {
    piece.innerHTML = value!;
    clean(piece);
  },
};
const WRITES = new Set<Change[1]>(['text', 'inside']);

/** Does what the program asked for, and says which pieces there are not. */
export function change(
  svg: SVGSVGElement,
  shape: ScreenShapeV1,
  changes: readonly Change[],
): string[] {
  if (changes.length > CHANGES || changes.some(([, , , value]) => (value?.length ?? 0) > LETTERS))
    throw new Error('O programa da tela muda coisas demais de uma vez');
  const written = new Set<SVGTextElement>();
  const missing: string[] = [];
  for (const [on, kind, name, value] of changes) {
    const piece = svg.querySelector<SVGElement>(on);
    if (!piece) {
      missing.push(`O desenho não tem ${on}, que o programa usa`);
      continue;
    }
    DOES[kind](piece, name, value);
    if (!WRITES.has(kind)) continue;
    const around = piece.closest('text');
    for (const text of around ? [around] : piece.querySelectorAll('text')) written.add(text);
  }
  for (const text of written) fit(svg, text, shape);
  return missing;
}
