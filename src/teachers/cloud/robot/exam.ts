import { besideOf, Blocks, LINES, type Block } from './blocks';
import { all } from './nodes';
import { citedIn } from './notices';
import { listsIn, type Start } from './starts';
import { any } from './ways';

/*
 * An exam as the teacher sees it, and not as a list of paragraphs: each question with all that is of it, from what it
 * asks to its figures, its ways to answer and the lines for it, and the text that is for some of them together.
 */
export type Question = Pick<Start, 'number' | 'start' | 'digits'> & {
  /** All that is of it, one under the other: paragraphs and tables or, in a table, its rows. */
  readonly blocks: readonly Element[];
  /** The blank lines under it. */
  readonly blanks: readonly Element[];
  /** What is over it and is not of the one before: a text, a figure, what to do in the next ones. */
  readonly above: readonly Element[];
  /** Of which questions what is over it says that it is; none when it does not say. */
  readonly aboveOf: readonly number[];
  /** Whether where it ends is known: with nowhere to answer, what is under it may be for the next ones. */
  readonly isSure: boolean;
};
/** Each list of questions by itself: in a second part they may begin again. */
export type Exam = readonly (readonly Question[])[];

/** Of the next questions, whatever their numbers. */
const NEXT_ONES = /pr[óo]xim[ao]s? quest|quest(?:ões|oes|ão|ao) (?:a seguir|abaixo|seguintes?)/iu;
const NEXT_ONE = /pr[óo]xima questão|questão (?:a seguir|abaixo|seguinte)/iu;
const PART = new RegExp(
  String.raw`^\s*${any(
    String.raw`(?:parte|bloco|se[çc][ãa]o)\s+(?:[ivx]+|\d+|[a-d])(?!\p{L})`,
    String.raw`quest(?:ões|oes)\s+(?:objetiv|discursiv|dissertativ|abert|fechad|de m[úu]lt)`,
  )}`,
  'iu',
);
/** What the page ends with, after the last question. */
const CLOSING = new RegExp(
  String.raw`^\W*${any(
    'boa (?:prova|sorte|avalia)|bo[mn]s? (?:desempenho|trabalho|estudo)|sucesso|que deus',
    String.raw`gabarito|cart[ãa]o|folha de resp|refer[êe]ncias|assinatura|fim(?!\p{L})`,
  )}`,
  'iu',
);
/** Where a text came from is of what is over it. */
const SOURCE =
  /^\W*(?:dispon[íi]vel|fonte|acesso|adaptad[oa]|extra[íi]d[oa]|retirad[oa])(?!\p{L})/iu;
const TITLE = /^\W*texto(?!\p{L})/iu;

/** Whether it says that it is for other questions than this one. */
function isOfOthers(text: string, number: number): boolean {
  const cited = citedIn(text).flatMap(({ numbers }) => numbers);
  if (cited.length) return !cited.includes(number) && cited.some((one) => one > number);
  return NEXT_ONES.test(text) || PART.test(text);
}
/** Where what is for the next ones begins. With where to answer still to come, only what is for some of them is so: "use
 * it in the question 5" is of this one. */
const nextIn = (under: readonly Block[], number: number): number =>
  under.findIndex(({ text }, at) => {
    if (!isOfOthers(text, number)) return false;
    const isForSome = citedIn(text).some(({ numbers }) => numbers.length > 1);
    return isForSome || !under.slice(at).some(({ kind }) => kind === 'answer');
  });
const isBare = ({ kind }: Block) => kind === 'blank' || kind === 'break';
/** After the last one, the page goes on with something else after a blank line. */
function lastIn(near: readonly Block[]): number {
  const end = near.findIndex(
    (one, at) => isBare(one) && near.slice(at).find((next) => !isBare(next))?.kind !== 'figure',
  );
  return end < 0 ? near.length : end;
}
/** What is for the next ones may have a title over it. */
function underTitles(near: readonly Block[]): number {
  let end = near.length;
  while (end > 0 && (isBare(near[end - 1]!) || TITLE.test(near[end - 1]!.text))) end -= 1;
  return end;
}
/** How many of the blocks under the first one of a question are of it; `isFilled`, when that one has where to answer. */
function lengthIn(under: readonly Block[], number: number, isFilled: boolean, isLast: boolean) {
  const closes = isLast ? under.findIndex(({ text }) => CLOSING.test(text)) : -1;
  const stop = closes < 0 ? nextIn(under, number) : closes;
  const near = stop < 0 ? under : under.slice(0, stop);
  let end = near.reduce((last, { kind }, at) => (kind === 'answer' ? at + 1 : last), 0);
  if (end > 0 || isFilled) {
    // The last way to answer may be a figure, and not words.
    if (near[end]?.kind === 'figure' && /^\W*[a-e]\W*$/iu.test(near[end - 1]?.text ?? '')) end += 1;
    while (near[end] && SOURCE.test(near[end]!.text)) end += 1;
    return { length: end, isSure: true };
  }
  if (isLast) end = lastIn(near);
  else end = stop < 0 ? near.length : underTitles(near);
  const texts = near.slice(0, end).filter(({ kind }) => kind === 'text');
  return { length: end, isSure: texts.length < 2 || stop >= 0 };
}

/** What is known of all of the questions while each of them is looked at. */
type Around = {
  readonly blocks: Blocks;
  readonly starts: readonly Element[];
  readonly ends: ReadonlyMap<Element, Element>;
};
const holds = ({ starts }: Around, node: Element) => starts.some((start) => node.contains(start));
/** The largest thing that begins with this question and has no other in it: its paragraph, a row, or a whole table. */
function topOf({ blocks, starts }: Around, start: Element): Element {
  let top = start;
  let above = start.parentElement;
  while (above && above.localName !== 'body') {
    const place = above;
    const first = all(place, 'p').find((one) => blocks.wordsOf(one).trim());
    const isOnly = starts.every((one) => one === start || !place.contains(one));
    if (!isOnly || (first ?? start) !== start) break;
    if (['tr', 'tbl', 'p'].includes(place.localName)) top = place;
    above = place.parentElement;
  }
  return top;
}
function questionOf(around: Around, { number, start, digits }: Start): Question {
  const { blocks, ends } = around;
  const top = topOf(around, start);
  const beside = besideOf(top);
  const at = beside.indexOf(top);
  const next = beside.findIndex((one, place) => place > at && holds(around, one));
  const under = beside.slice(at + 1, next < 0 ? undefined : next);
  const end = ends.get(start);
  const last = end ? under.findIndex((one) => one.contains(end)) : -1;
  const lines = top === start ? [] : all(top, 'p').filter((one) => one !== start);
  const isFilled = LINES.test(blocks.wordsOf(start)) || lines.some(blocks.isToAnswer);
  const { length, isSure } =
    last < 0
      ? lengthIn(under.map(blocks.of), number, isFilled, next < 0)
      : { length: last + 1, isSure: true };
  const after = under.slice(length).findIndex((one) => !blocks.isBlank(one));
  return {
    number,
    start,
    digits,
    blocks: [top, ...under.slice(0, length)],
    blanks: under.slice(length, after < 0 ? undefined : length + after),
    above: [],
    aboveOf: [],
    isSure,
  };
}
/** What is over the first question, when it says that it is for it. */
function introOf(around: Around, over: readonly Element[], number: number): readonly Element[] {
  const textAt = (at: number) => around.blocks.of(over[at]!).text;
  const isOfIt = (at: number) => citedIn(textAt(at)).some(({ numbers }) => numbers[0] === number);
  let from = over.length - 1;
  while (from >= 0 && !holds(around, over[from]!) && !isOfIt(from)) from -= 1;
  if (from < 0 || holds(around, over[from]!)) return [];
  while (from > 0 && TITLE.test(textAt(from - 1))) from -= 1;
  return over.slice(from);
}
/** With what is over it, which the questions before it did not take. */
function withAbove(around: Around, one: Question, others: readonly Question[]): Question {
  const beside = besideOf(one.blocks[0]!);
  const over = beside.slice(0, beside.indexOf(one.blocks[0]!));
  const taken = Math.max(
    ...others.map(({ blocks, blanks }) => over.indexOf(blanks.at(-1) ?? blocks.at(-1)!)),
  );
  const above = over.slice(taken + 1);
  const isNext = taken >= 0 && !above.some((block) => holds(around, block));
  const all = (isNext ? above : introOf(around, over, one.number)).map(around.blocks.of);
  const cited = all.flatMap(({ text }) => citedIn(text).flatMap(({ numbers }) => numbers));
  const isOnlyFigure =
    all.some(({ kind }) => kind === 'figure') &&
    all.every(({ kind, text }) => kind !== 'text' || SOURCE.test(text));
  const isOfIt = isOnlyFigure || all.some(({ text }) => NEXT_ONE.test(text));
  return {
    ...one,
    above: all.map(({ node }) => node),
    aboveOf: cited.length || !isOfIt ? cited : [one.number],
  };
}

/** `ends`: the last line of a question, by its first one, when it is known and is not to be worked out. */
export function examIn(
  paragraphs: readonly Element[],
  marks: readonly string[],
  ends: ReadonlyMap<Element, Element> = new Map(),
): Exam {
  const blocks = new Blocks(paragraphs, marks);
  const lists = listsIn(blocks);
  const around = { blocks, starts: lists.flat().map(({ start }) => start), ends };
  const parts = lists.map((list) => list.map((one) => questionOf(around, one)));
  return parts.map((part) => part.map((one) => withAbove(around, one, parts.flat())));
}
