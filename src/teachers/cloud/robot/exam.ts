import { all, around, inside, own, valueOf } from './nodes';
import { citedIn } from './notices';
import { textOf } from './pages';
import { any } from './ways';

/*
 * An exam as the teacher sees it, and not as a list of paragraphs: each question with all that is of it, from what it
 * asks to its figures, its ways to answer and the lines for it, and the text that is for some of them together.
 */
export type Question = {
  readonly number: number;
  /** Its first line, and where its number is in the letters of it: null when it is Word that draws it. */
  readonly start: Element;
  readonly digits: readonly [from: number, to: number] | null;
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

const NAME = 'quest(?:ão|ao)|pergunta|exerc[íi]cio';
/** "Questão 3", "3ª questão"; "3.", "3)", "03 –", "04 _", and not "3,5" nor "10:30"; "3 Leia", which may be something else. */
const MARKS = [
  new RegExp(String.raw`^\s*(?:${NAME})\s*(?:n?[.º°o]*\s*)(\d{1,2})(?!\d)()`, 'diu'),
  new RegExp(String.raw`^\s*(\d{1,2})\s*[ªa]\s*(?:${NAME})()`, 'diu'),
  /^\s*(\d{1,2})\s*[ºª°]?\s*([.:–—-](?!\d)|\))/du,
  /^\s*(\d{1,2})\s*(_)(?!\s*_)/du,
  /^\s*(\d{1,2})()\s+(?=[\p{Lu}"“])/du,
  /^\s*(\d{1,2})()\s*$/du,
];
/** From here on, only as one of a list; the last one, only in a cell beside what it asks. */
const WEAK = MARKS.length - 2;
const isBesideWords = (paragraph: Element) =>
  /\p{L}{3}/u.test(around(paragraph, 'tc')?.nextElementSibling?.textContent ?? '');
/** What is only a place for an answer, or an answer: "1- ____", "2) B", and is not a question. */
const ONLY_ANSWER = /^[\s(]*(?:[a-e]|[vf]|_[\s_]*)?[\s).]*$/iu;

/** A paragraph that may begin a question. */
type Start = Pick<Question, 'number' | 'start' | 'digits'> & {
  readonly at: number;
  readonly isWeak: boolean;
  /** How it looks: the ones of a list look alike. */
  readonly way: string;
  readonly isBold: boolean;
  /** It is surely one: there is where to answer under it, or how much it is worth. */
  readonly isAsked: boolean;
};
const WORTH = /\d[.,]\d+\s*(?:\)|\/|ponto|pt)|\d\s*pontos?(?!\p{L})/iu;
const isBold = (paragraph: Element) => {
  const first = all(paragraph, 'r').find((run) => run.textContent?.trim());
  const bold = inside(inside(first, 'rPr'), 'b');
  return bold !== undefined && !['0', 'false'].includes(valueOf(bold) ?? '');
};
function startIn(start: Element, text: string, mark: string, at: number): Start | null {
  const words = mark || text;
  const nth = MARKS.findIndex((one) => one.test(words));
  const found = MARKS[nth]?.exec(words);
  if (!found) return null;
  if (!mark && nth > WEAK && !isBesideWords(start)) return null;
  const rest = words.slice(found[0].length);
  if (!mark && nth > 1 && rest.trim() && ONLY_ANSWER.test(rest)) return null;
  const list = valueOf(inside(inside(inside(start, 'pPr'), 'numPr'), 'numId'));
  return {
    number: Number(found[1]),
    start,
    digits: mark ? null : found.indices![1]!,
    at,
    isWeak: nth >= WEAK || (mark !== '' && !text.trim() && !hasFigure(start)),
    way: [mark ? `list ${list}` : nth + found[2]!, start.parentElement?.localName].join(' '),
    isBold: isBold(start),
    isAsked: WORTH.test(text),
  };
}
/** How well one goes after another, over so many that look like it and are left out; nothing when it does not. */
function follows(before: Start, next: Start, over: number): number | null {
  const looks = (before.way === next.way ? 1 : 0) + (before.isBold === next.isBold ? 0.3 : 0);
  const step = next.number - before.number;
  if (step === 1) return looks + 1 - over * 3;
  // One that was given the number of another, or some that were taken out by hand.
  if (step === 0) return over ? null : looks - 2.5;
  return step > 1 && step < 5 ? looks - step - over * 3 : null;
}
const worthOf = ({ isWeak, isAsked }: Start) => (isWeak ? 0.2 : 2) + (isAsked ? 1.5 : 0);
/** The best list there is among them: the one that goes on for longer, in order and looking alike. */
function listIn(some: readonly Start[]): Start[] {
  const best = some.map((one) => ({ score: worthOf(one) + (one.number === 1 ? 1 : 0), from: -1 }));
  for (const [at, one] of some.entries()) {
    let over = 0;
    for (let from = at - 1; from >= 0; from -= 1) {
      const before = some[from]!;
      const step = follows(before, one, over);
      const score = step === null ? 0 : best[from]!.score + step + worthOf(one);
      if (score > best[at]!.score) best[at] = { score, from };
      if (before.way === one.way && before.isAsked) over += 1;
    }
  }
  const most = Math.max(...best.map(({ score }) => score));
  const list: Start[] = [];
  for (let at = best.findIndex(({ score }) => score === most); at >= 0; at = best[at]!.from)
    list.unshift(some[at]!);
  return list;
}

const FIGURES = ['drawing', 'pict', 'object'];
export const hasFigure = (block: Element) => FIGURES.some((name) => all(block, name).length > 0);
/** Of an answer: "a)", "B    ", "( )", "II –", and the lines to write on. */
const ANSWERS = new RegExp(
  String.raw`^\s*${any(
    String.raw`\(?\s*[a-z]\s*\)`,
    String.raw`[a-f](?:\s*[.–—-](?=\s|$)|\s{2}|\t)`,
    String.raw`[([]\s*[vfx]?\s*[)\]]`,
    String.raw`[ivx]+\s*[).–—-](?=\s|$)`,
    String.raw`[\s._…-]{4,}$`,
  )}`,
  'iu',
);
const LINES = /_{4,}|\.{8,}/u;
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
/** What a page or a column ends at, or what tells how the pages before it are. */
const isBreak = (block: Element) =>
  all(block, 'sectPr').length > 0 ||
  all(block, 'br').some((one) => ['page', 'column'].includes(own(one, 'type') ?? ''));

type Block = {
  readonly node: Element;
  readonly text: string;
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

/** Of the next questions, whatever their numbers. */
const NEXT_ONES = /pr[óo]xim[ao]s? quest|quest(?:ões|oes|ão|ao) (?:a seguir|abaixo|seguintes?)/iu;
const NEXT_ONE = /(?:pr[óo]xima questão|questão (?:a seguir|abaixo|seguinte))/iu;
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
/** How many of the blocks under the first one of a question are of it; `isFilled`, when that one has where to answer. */
function lengthIn(under: readonly Block[], number: number, isFilled: boolean, isLast: boolean) {
  const stop = under.findIndex(
    ({ text }) => isOfOthers(text, number) || (isLast && CLOSING.test(text)),
  );
  const near = stop < 0 ? under : under.slice(0, stop);
  const isOfIt = ({ kind }: Block) => kind !== 'blank' && kind !== 'break';
  let end = near.reduce((last, { kind }, at) => (kind === 'answer' ? at + 1 : last), 0);
  if (end > 0 || isFilled) {
    // The last way to answer may be a figure, and not words.
    if (near[end]?.kind === 'figure' && /^\W*[a-e]\W*$/iu.test(near[end - 1]?.text ?? '')) end += 1;
    while (near[end] && SOURCE.test(near[end]!.text)) end += 1;
    return { length: end, isSure: true };
  }
  const isBare = ({ kind }: Block) => kind === 'blank' || kind === 'break';
  // After the last one the page goes on with something else, after a blank line.
  end = isLast
    ? near.findIndex((one, at) => isBare(one) && near.slice(at).find(isOfIt)?.kind !== 'figure')
    : near.length;
  if (end < 0) end = near.length;
  // What is for the next ones may have a title over it.
  if (stop >= 0 && !isLast)
    while (end > 0 && (isBare(near[end - 1]!) || TITLE.test(near[end - 1]!.text))) end -= 1;
  const texts = near.slice(0, end).filter(({ kind }) => kind === 'text');
  return { length: end, isSure: texts.length < 2 || stop >= 0 };
}

/** `ends`: the last line of a question, by its first one, when it is known and is not to be worked out. */
export function examIn(
  paragraphs: readonly Element[],
  marks: readonly string[],
  ends: ReadonlyMap<Element, Element> = new Map(),
): Exam {
  const texts = new Map(paragraphs.map((one) => [one, textOf(one)]));
  const markOf = new Map(paragraphs.map((one, at) => [one, marks[at] ?? '']));
  const kinds = new Map<Element, Block>();
  const kindOf = (node: Element, text: string): Block['kind'] => {
    if (node.localName !== 'p') {
      const cells = all(node, 'tc').map((cell) => flowIn(cell, PARAGRAPHS).map(blockOf));
      const open = cells.filter((cell) => cell.every(({ kind }) => kind !== 'text'));
      return open.length > cells.length * TO_FILL ? 'answer' : 'text';
    }
    if (ANSWERS.test(markOf.get(node) || text) || LINES.test(text)) return 'answer';
    if (text.trim()) return 'text';
    if (hasFigure(node)) return 'figure';
    if (isRuled(node)) return 'answer';
    return isBreak(node) ? 'break' : 'blank';
  };
  const blockOf = (node: Element): Block => {
    const known = kinds.get(node);
    if (known) return known;
    const within = node.localName === 'p' ? [node] : all(node, 'p');
    const text = within.map((one) => texts.get(one) ?? '').join('\n');
    const block = { node, text, kind: kindOf(node, text) };
    kinds.set(node, block);
    return block;
  };

  const isToAnswer = (one: Element) => blockOf(one).kind === 'answer';
  const some = paragraphs
    .flatMap((one, at) => startIn(one, texts.get(one)!, markOf.get(one)!, at) ?? [])
    .map((one, nth, every): Start => {
      const under = paragraphs.slice(one.at + 1, every[nth + 1]?.at);
      return { ...one, isAsked: one.isAsked || under.some(isToAnswer) };
    });
  /** Whether there is where to answer under them: instructions are numbered too. */
  const isAnswered = (list: readonly Start[], until: number) =>
    paragraphs
      .slice(list[0]!.at, until)
      .some((one) => isToAnswer(one) && !list.some(({ start }) => start === one));
  /** The best list and, before and after it, the ones of the other parts of the exam. */
  const listsOf = (from: number, to: number, beside?: Start): Start[][] => {
    const here = some.filter(({ at }) => at >= from && at < to);
    if (!here.length) return [];
    const list = listIn(here);
    const [first, last] = [list[0]!, list.at(-1)!];
    const isAfter = beside !== undefined && beside.at < from;
    const isPart =
      !beside ||
      (isAfter && first.way === beside.way) ||
      (!first.isWeak && isAnswered(list, isAfter ? to : last.at));
    return [
      ...listsOf(from, first.at, first),
      ...(isPart ? [list] : []),
      ...listsOf(last.at + 1, to, last),
    ];
  };
  const lists = listsOf(0, paragraphs.length);
  const starts = lists.flat().map(({ start }) => start);

  /** The largest thing that begins with this question and has no other in it: its paragraph, a row, or a whole table. */
  const topOf = (start: Element): Element => {
    let top = start;
    let above = start.parentElement;
    while (above && above.localName !== 'body') {
      const has = starts.filter((one) => above!.contains(one)).length;
      const first = all(above, 'p').find((one) => texts.get(one)?.trim());
      if (has > 1 || (first ?? start) !== start) break;
      if (['tr', 'tbl', 'p'].includes(above.localName)) top = above;
      above = above.parentElement;
    }
    return top;
  };
  const tops = new Map(starts.map((start) => [start, topOf(start)]));
  const holds = (node: Element) => starts.some((start) => node.contains(start));
  const isBlank = (node: Element) => blockOf(node).kind === 'blank';

  /** What is over the first question, when it says that it is for it. */
  const introOf = (beside: readonly Element[], at: number, number: number): Element[] => {
    let from = at - 1;
    const isOfIt = (one: Element) =>
      citedIn(blockOf(one).text).some(({ numbers }) => numbers[0] === number);
    while (from >= 0 && !holds(beside[from]!) && !isOfIt(beside[from]!)) from -= 1;
    if (from < 0 || holds(beside[from]!)) return [];
    while (from > 0 && TITLE.test(blockOf(beside[from - 1]!).text)) from -= 1;
    return beside.slice(from, at);
  };
  const questionOf = ({ number, start, digits }: Start): Question => {
    const top = tops.get(start)!;
    const beside = besideOf(top);
    const at = beside.indexOf(top);
    const next = beside.findIndex((one, place) => place > at && holds(one));
    const under = beside.slice(at + 1, next < 0 ? undefined : next);
    const lines = top === start ? [] : all(top, 'p').filter((one) => one !== start);
    const isFilled = LINES.test(texts.get(start)!) || lines.some(isToAnswer);
    const end = ends.get(start);
    const last = end ? under.findIndex((one) => one.contains(end)) : -1;
    const { length, isSure } =
      last < 0
        ? lengthIn(under.map(blockOf), number, isFilled, next < 0)
        : { length: last + 1, isSure: true };
    const after = under.slice(length).findIndex((one) => !isBlank(one));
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
  };
  const whole = lists.map((list) => list.map(questionOf));
  const every = whole.flat();
  const withAbove = (one: Question): Question => {
    const beside = besideOf(one.blocks[0]!);
    const at = beside.indexOf(one.blocks[0]!);
    const before = every.find(({ blocks, blanks }) => {
      const last = blanks.at(-1) ?? blocks.at(-1)!;
      const from = beside.indexOf(last);
      return from >= 0 && from < at && !beside.slice(from + 1, at).some(holds);
    });
    const from = before && beside.indexOf(before.blanks.at(-1) ?? before.blocks.at(-1)!) + 1;
    const above = from === undefined ? introOf(beside, at, one.number) : beside.slice(from, at);
    const words = above.map(blockOf);
    const cited = words.flatMap(({ text }) => citedIn(text).flatMap(({ numbers }) => numbers));
    const isOnlyFigure =
      words.some(({ kind }) => kind === 'figure') &&
      words.every(({ kind, text }) => kind !== 'text' || SOURCE.test(text));
    const isOfIt = isOnlyFigure || words.some(({ text }) => NEXT_ONE.test(text));
    return { ...one, above, aboveOf: cited.length || !isOfIt ? cited : [one.number] };
  };
  return whole.map((list) => list.map(withAbove));
}
