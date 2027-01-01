import { isFigure } from './drawn';
import type { Question } from './exam';
import { all, around, inside, made, own, putAfter, putFirst } from './nodes';
import { textOf } from './pages';

/*
 * A figure that floats beside the words is of one paragraph in the document, and may be drawn beside another: the one of
 * a question may be held by the last line of the question before it. Here each one is given to the question it is beside.
 */
// shortcut: how tall the words are is worked out and not measured, and the figures of before 2010 (VML) stay with the
// paragraph that holds them, until one of them shows up beside another.
const LINE = 190_000;
/** How wide a letter of 12 points is, in the twentieths of a point that a page is measured in. */
const LETTER = 110;
const WIDE = 9000;
export const numberAt = (node: Element | undefined, name: string) => Number(own(node, name) ?? 0);

/** How wide the words of a page, or of a column of it, are, in the twentieths of a point that it is measured in. */
export function wideOf(section: Element | undefined): number {
  const [page, edges] = [inside(section, 'pgSz'), inside(section, 'pgMar')];
  const wide = numberAt(page, 'w') - numberAt(edges, 'left') - numberAt(edges, 'right');
  const columns = inside(section, 'cols');
  const many = numberAt(columns, 'num') || 1;
  const between = Number(own(columns, 'space') ?? 720) * (many - 1);
  return ((wide > 0 ? wide : WIDE) - between) / many;
}
/** What tells how the page of something is: it comes after it. */
export const sectionOf = (xml: Document, node: Element): Element | undefined =>
  all(xml, 'sectPr').find(
    (one) => node.compareDocumentPosition(one) & Node.DOCUMENT_POSITION_FOLLOWING,
  );
/** How many letters a line of the document has. */
const lettersOf = (xml: Document) => wideOf(all(xml, 'sectPr').at(-1)) / LETTER;
function heightOf(block: Element, letters: number): number {
  const sum = (some: readonly Element[], wide = letters) =>
    some.reduce((all, one) => all + heightOf(one, wide), 0);
  if (block.localName === 'tbl') return sum(all(block, 'tr'));
  if (block.localName === 'tr') {
    const cells = [...block.children].filter(({ localName }) => localName === 'tc');
    return Math.max(...cells.map((one) => sum([...one.children], letters / cells.length)), LINE);
  }
  if (block.localName !== 'p') return 0;
  const figures = all(block, 'inline').map((one) => numberAt(inside(one, 'extent'), 'cy'));
  return Math.max(Math.ceil(textOf(block).length / letters), 1) * LINE + Math.max(0, ...figures);
}

type Floating = { readonly node: Element; readonly offset: Element; readonly middle: number };
/** The ones of a paragraph that go up and down with it, and where their middle is from its top. */
const floatingIn = (block: Element): Floating[] =>
  all(block, 'anchor').flatMap((node) => {
    const place = inside(node, 'positionV');
    const offset = inside(place, 'posOffset');
    const isOfPage = !isFigure(around(node, 'drawing') ?? node);
    if (!offset || isOfPage || own(place, 'relativeFrom') !== 'paragraph') return [];
    return [
      {
        node,
        offset,
        middle: Number(offset.textContent) + numberAt(inside(node, 'extent'), 'cy') / 2,
      },
    ];
  });
/** Takes it out of among the words, for it to go to another paragraph. */
export function takenOut(node: Element): Element {
  const run = around(node, 'r')!;
  let figure = node;
  while (figure.parentElement !== run) figure = figure.parentElement!;
  const alone = made(run, 'r', {}, [figure]);
  const looks = inside(run, 'rPr');
  if (looks) putFirst(alone, looks.cloneNode(true));
  if ([...run.children].every((one) => one === looks)) run.remove();
  return alone;
}
/** Has another paragraph hold it, so much under its top. */
function hold(paragraph: Element, { node, offset }: Floating, under: number): void {
  offset.textContent = String(Math.max(0, Math.round(under)));
  putAtStart(paragraph, takenOut(node));
}
export function putAtStart(paragraph: Element, run: Element): void {
  const looks = inside(paragraph, 'pPr');
  if (looks) putAfter(looks, [run]);
  else putFirst(paragraph, run);
}

/** Gives each floating figure of two questions, one after the other, to the one it is beside. */
export function bringHome(xml: Document, before: Question, after: Question): void {
  const letters = lettersOf(xml);
  const blocks = [...before.blocks, ...before.blanks, ...after.above];
  let under = 0;
  // From the start of the next one up: how far each paragraph is from it.
  for (const block of [...blocks].reverse()) {
    under += heightOf(block, letters);
    for (const one of block.localName === 'p' ? floatingIn(block) : [])
      if (one.middle > under + LINE) hold(after.start, one, Number(one.offset.textContent) - under);
  }
  for (const one of floatingIn(after.start))
    if (one.middle < -LINE) hold(before.start, one, under + Number(one.offset.textContent));
}
