import { drawnIn, hasFigure, isLine } from './drawn';
import { all, around, inside, own, valueOf } from './nodes';
import { textOf } from './pages';
import { any } from './ways';

/*
 * What a document has, one thing under the other: paragraphs, tables and the rows of a table, and what each of them is for
 * in an exam.
 */
/** Of an answer: "a)", "B    ", "( )", "II –", and the lines to write on. */
const ANSWERS = new RegExp(
  String.raw`^\s*${any(
    String.raw`\(?\s*[a-z]\s*\)`,
    String.raw`[a-f](?:\s*[.–—-](?=\s|$)|\s{3}|\t)`,
    String.raw`[bcdf]\s{2}`,
    String.raw`[([]\s*[vfx]?\s*[)\]]`,
    String.raw`[ivx]+\s*[).–—-](?=\s|$)`,
    String.raw`[\s._…-]{4,}$`,
  )}`,
  'iu',
);
export const LINES = /_{4,}|\.{8,}/u;
/** Of whoever answers, and of no question. */
const ABOUT =
  /^\W*(?:nome|alun[oa]|discente|docente|professora?|turma|data|s[ée]rie|escola|assinatura)(?!\p{L})/iu;
/** A line to write on that is drawn, and not written: under the paragraph, under its blanks, or up to where a tab goes. */
const isRuled = (paragraph: Element) =>
  all(paragraph, 'pBdr').some(
    (borders) => inside(borders, 'bottom') ?? inside(borders, 'between'),
  ) ||
  all(paragraph, 'tab').some((tab) => ['underscore', 'dot'].includes(own(tab, 'leader') ?? '')) ||
  all(paragraph, 'u').some((line) => {
    const run = valueOf(line) === 'none' ? null : around(line, 'r');
    return run !== null && (run.textContent!.length > 3 || all(run, 'tab').length > 0);
  });
/** What is of the page and of no question: where it, or a column, ends, how the pages are, what is behind them. */
const isBreak = (block: Element) =>
  all(block, 'sectPr').length > 0 ||
  drawnIn(block).length > 0 ||
  all(block, 'br').some((one) => ['page', 'column'].includes(own(one, 'type') ?? ''));

export type Block = {
  readonly node: Element;
  readonly text: string;
  /** The number, or the letter, that Word draws before it. */
  readonly mark: string;
  readonly kind: 'blank' | 'break' | 'answer' | 'figure' | 'text';
};
/** How many of the cells of a table are to be written in, for it to be where a question is answered. */
const TO_FILL = 1 / 3;

/** What goes one under the other in a place, also what a control of the document wraps. */
const flowIn = (place: Element, names: readonly string[]): Element[] =>
  [...place.children].flatMap((one) => {
    if (one.localName === 'sdt') return flowIn(inside(one, 'sdtContent') ?? one, names);
    return names.includes(one.localName) ? [one] : [];
  });
const PARAGRAPHS = ['p', 'tbl'];
/** All that is beside a block, from the first to the last. */
export function besideOf(block: Element): Element[] {
  let place = block.parentElement!;
  while (['sdt', 'sdtContent'].includes(place.localName)) place = place.parentElement!;
  return flowIn(place, block.localName === 'tr' ? ['tr'] : PARAGRAPHS);
}

/** The paragraphs of a document, with the numbers Word draws before them, and what each thing in it is. */
export class Blocks {
  private readonly texts: ReadonlyMap<Element, string>;
  private readonly marks: ReadonlyMap<Element, string>;
  private readonly known = new Map<Element, Block>();

  constructor(
    readonly paragraphs: readonly Element[],
    marks: readonly string[],
  ) {
    this.texts = new Map(paragraphs.map((one) => [one, textOf(one)]));
    this.marks = new Map(paragraphs.map((one, at) => [one, marks[at] ?? '']));
  }
  wordsOf = (paragraph: Element): string => this.texts.get(paragraph) ?? '';
  markOf = (paragraph: Element): string => this.marks.get(paragraph) ?? '';
  of = (node: Element): Block => {
    const known = this.known.get(node);
    if (known) return known;
    const within = node.localName === 'p' ? [node] : all(node, 'p');
    const text = within.map(this.wordsOf).join('\n');
    const kind = node.localName === 'p' ? this.kindOf(node, text) : this.kindOfTable(node);
    const block = { node, text, mark: this.markOf(node), kind };
    this.known.set(node, block);
    return block;
  };
  isToAnswer = (node: Element): boolean => this.of(node).kind === 'answer';
  isBlank = (node: Element): boolean => this.of(node).kind === 'blank';
  private kindOf(paragraph: Element, text: string): Block['kind'] {
    if (ANSWERS.test(this.markOf(paragraph) || text)) return 'answer';
    if (LINES.test(text) && !ABOUT.test(text)) return 'answer';
    if (text.trim()) return 'text';
    if (hasFigure(paragraph)) return 'figure';
    if (isRuled(paragraph) || drawnIn(paragraph).some(isLine)) return 'answer';
    return isBreak(paragraph) ? 'break' : 'blank';
  }
  private kindOfTable(table: Element): Block['kind'] {
    const cells = all(table, 'tc').map((cell) => flowIn(cell, PARAGRAPHS).map(this.of));
    const open = cells.filter((cell) => cell.every(({ kind }) => kind !== 'text'));
    return open.length > cells.length * TO_FILL ? 'answer' : 'text';
  }
}
