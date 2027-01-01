import { cardAgain, cardsIn } from './card';
import { examIn, hasFigure, type Exam, type Question } from './exam';
import { bringHome } from './figures';
import { isTied, lift, mayBeBeside } from './lifting';
import { sumOf } from './mistakes';
import { toldAgain } from './notices';
import { countFrom, marksOf } from './numbering';
import {
  bothOf,
  linesIn,
  listsOf,
  NUMBERING,
  pagesOf,
  paragraphsOf,
  replace,
  rewrite,
  textOf,
  withPages,
  type Line,
} from './pages';
import { backOf, goBack, type Back } from './zip-write';

/*
 * What is done to a Word document beyond its words: a question is taken out or goes to another place with all that is of
 * it, and the numbers, what is said of them, where the answers are marked and the sum are put right. Each change tells how
 * to go back on it.
 */
/** Questions are called by the place of their first line, as `questionsOfWord` and the lines of the document give it. */
export type WordOrder =
  | { readonly do: 'take'; readonly questions: readonly string[] }
  | {
      readonly do: 'move';
      readonly question: string;
      readonly to: 'before' | 'after';
      readonly of: string;
    }
  /** One after the other, each where it is. */
  | { readonly do: 'number' };
/** `gone`: one of the places is of no question; `tied`: it is in a table, or in a field, that it cannot go out of. */
export type WordProblem = 'gone' | 'tied';
export type Changed = {
  readonly file: Blob;
  readonly back: Back;
  /** The questions that have another number, in their order. */
  readonly numbers: readonly (readonly [was: number, now: number])[];
  /** How many lines that speak of them by their numbers were put right. */
  readonly notices: number;
  /** Where the answers are marked was put right. */
  readonly hasCard: boolean;
  /** How much the exam says it is worth: only when it was the sum of its questions before. */
  readonly total: readonly [was: string, now: string] | null;
  /** The places, in the new file, of what may be of no question by now: a text that was over the ones that went out. */
  readonly left: readonly string[];
};
export type WordQuestion = {
  readonly at: string;
  readonly number: number;
  /** All the lines that are of it, its first one included. */
  readonly lines: readonly Line[];
  readonly hasFigure: boolean;
  readonly isSure: boolean;
};
export { goBack };

/** A document that is open, as it is by now. */
type Open = {
  readonly xml: Document;
  readonly lists: Document | null;
  paragraphs: Element[];
  marks: string[];
  exam: Exam;
};
function look(
  { xml, lists }: Pick<Open, 'xml' | 'lists'>,
  ends?: ReadonlyMap<Element, Element>,
): Open {
  const paragraphs = paragraphsOf(xml);
  const marks = lists ? marksOf(paragraphs, lists) : [];
  return { xml, lists, paragraphs, marks, exam: examIn(paragraphs, marks, ends) };
}

const firstOf = ({ above, blocks }: Question, isWithAbove: boolean) =>
  (isWithAbove ? above[0] : undefined) ?? blocks[0]!;
const lastOf = ({ blocks, blanks }: Question) => blanks.at(-1) ?? blocks.at(-1)!;
/** Whether what is over it is for these questions and for no other. */
const isOnlyFor = ({ aboveOf }: Question, numbers: readonly number[]) =>
  aboveOf.length > 0 && aboveOf.every((number) => numbers.includes(number));

type Done = {
  /** The parts of the exam, with the questions in the order they are in now. */
  readonly parts: readonly (readonly Question[])[];
  /** What may be of no question by now. */
  readonly left: readonly Element[];
};
function take({ xml, exam }: Open, gone: readonly Question[]): Done | WordProblem {
  const parts = exam.map((part) => part.filter((one) => !gone.includes(one)));
  for (const part of exam)
    for (const [at, one] of part.entries()) {
      const next = part[at + 1];
      if (next && gone.includes(one) !== gone.includes(next)) bringHome(xml, one, next);
    }
  const left: Element[] = [];
  for (const one of gone) {
    const part = exam.find((some) => some.includes(one))!;
    const numbers = part.filter((other) => gone.includes(other)).map(({ number }) => number);
    const isAlone = isOnlyFor(one, numbers);
    if (!isAlone && !one.aboveOf.length) left.push(...one.above);
    const blocks = [...(isAlone ? one.above : []), ...one.blocks];
    if (isTied(blocks)) return 'tied';
    lift([...blocks, ...one.blanks]);
  }
  return { parts, left };
}
function move(
  { xml, exam }: Open,
  one: Question,
  to: 'before' | 'after',
  other: Question,
): Done | WordProblem {
  const part = exam.find((some) => some.includes(one))!;
  const at = part.indexOf(one);
  const [previous, next] = [part[at - 1], part[at + 1]];
  const isNext = other === (to === 'before' ? next : previous);
  if (one === other || isNext) return { parts: exam, left: [] };
  if (previous) bringHome(xml, previous, one);
  if (next) bringHome(xml, one, next);
  const isAlone = isOnlyFor(one, [one.number]);
  const blocks = [...(isAlone ? one.above : []), ...one.blocks];
  if (isTied(blocks)) return 'tied';
  // What is over the other is for it: this one goes over that too, unless it is for both.
  const isOver = !other.aboveOf.includes(one.number);
  const place = to === 'before' ? firstOf(other, isOver) : lastOf(other);
  if (!blocks.every((block) => mayBeBeside(block, place))) return 'tied';
  // The last one has no blank lines under it, and is the last no more: it goes with the ones of the one before it.
  const blanks = one.blanks.length ? one.blanks : (previous?.blanks ?? []);
  const isLast = to === 'after' && !other.blanks.length;
  lift([...blocks, ...blanks]);
  if (to === 'before') place.before(...blocks, ...blanks);
  else if (isLast) place.after(...blanks, ...blocks);
  else place.after(...blocks, ...blanks);
  const parts = exam.map((some) =>
    some.flatMap((each) => {
      if (each === one) return [];
      if (each !== other) return [each];
      return to === 'before' ? [one, other] : [other, one];
    }),
  );
  return { parts, left: [] };
}

type Now = ReadonlyMap<Question, number>;
const padded = (number: number, isLong: boolean) => String(number).padStart(isLong ? 2 : 1, '0');
/** Writes the numbers that are written, each as it was. */
function writeNumbers(part: readonly Question[], now: Now): void {
  const wrote = ({ start, digits }: Question) => (digits ? textOf(start).slice(...digits) : '');
  const isLong = part.some((one) => wrote(one).startsWith('0'));
  for (const one of part) {
    const [number, was] = [now.get(one)!, wrote(one)];
    if (!was || number === one.number) continue;
    const [start, stop] = one.digits!;
    const put = padded(number, was.startsWith('0') || (was.length > 1 && isLong));
    for (const each of bothOf(one.start)) replace(each, { start, stop, put });
  }
}
/** Has Word count again from where it would draw another number; whether it did. */
function countAgain({ xml, lists }: Open, questions: readonly Question[], now: Now): boolean {
  if (!lists) return false;
  const paragraphs = paragraphsOf(xml);
  let marks = marksOf(paragraphs, lists);
  let hasCounted = false;
  for (const one of questions.filter(({ digits }) => !digits)) {
    const at = paragraphs.indexOf(one.start);
    if (Number(/\d+/u.exec(marks[at]!)?.[0]) === now.get(one)) continue;
    countFrom(paragraphs.slice(at), now.get(one)!, lists);
    marks = marksOf(paragraphs, lists);
    hasCounted = true;
  }
  return hasCounted;
}

const amountIn = (words: string) => Number(words.replace(',', '.'));
/** How much all of it is worth, and how much each question is, when it is the same for all of them. */
const TOTAL =
  /((?:valor|vale(?:ndo)?|total|soma)[^\d\n]{0,20})(\d{1,3}(?:[.,]\d{1,3})?)(?![\d%])/giu;
const EACH =
  /cada\s[^\d\n]{0,30}(\d{1,2}(?:[.,]\d{1,3})?)|(\d{1,2}(?:[.,]\d{1,3})?)[^\d\n]{0,12}\scada(?!\p{L})/iu;
/** What is written out of the questions. */
function outOf({ paragraphs, exam }: Open): Element[] {
  const blocks = exam.flat().flatMap((one) => one.blocks);
  return paragraphs.filter((one) => !blocks.some((block) => block.contains(one)));
}
function sumIn(open: Open): number | null {
  const starts = new Map(open.exam.flat().map((one) => [one.start, one]));
  // Only the questions begin with a number there: a list in one of them is not of others.
  const lines = linesIn(open.paragraphs, [], String).map(([at, text]): Line => {
    const one = starts.get(open.paragraphs[Number(at)]!);
    return [at, one ? `${one.number}. ${text.slice(one.digits?.[1])}` : `· ${text}`];
  });
  const { sum, silent = [] } = sumOf(lines) ?? {};
  if (sum !== undefined) return silent.length ? null : sum;
  const each = outOf(open).flatMap((one) => EACH.exec(textOf(one))?.slice(1).find(Boolean) ?? []);
  return each.length === 1 ? amountIn(each[0]!) * open.exam.flat().length : null;
}
/** The total the exam says, when it was the sum of its questions and is not any more. */
function setTotal(open: Open, sum: number | null): Changed['total'] {
  const next = sum === null ? null : sumIn(open);
  if (next === null || next === sum) return null;
  let total: Changed['total'] = null;
  for (const one of outOf(open).filter((each) => !EACH.test(textOf(each)))) {
    const text = textOf(one).replaceAll(TOTAL, (whole, before: string, was: string) => {
      if (amountIn(was) !== sum) return whole;
      const [, sign = ',', after = ''] = /([.,])(\d+)/u.exec(was) ?? [];
      const least = String(next).split('.')[1]?.length ?? 0;
      const now = next.toFixed(Math.max(after.length, least)).replace('.', sign);
      total = [was, now];
      return before + now;
    });
    if (text !== textOf(one)) bothOf(one).forEach((each) => rewrite(each, text));
  }
  return total;
}

type Told = Pick<Changed, 'notices' | 'hasCard'> & {
  readonly now: Now;
  readonly left: readonly Element[];
  readonly hasCounted: boolean;
};
/** Puts right what is said of the questions by the numbers they had. */
function settle(open: Open, { parts, left }: Done): Told {
  const { xml, exam } = open;
  const now = new Map(
    parts.flatMap((part, nth) => part.map((one, at) => [one, exam[nth]![0]!.number + at] as const)),
  );
  // With two of the same number, what is said is of the first.
  const maps = exam.map(
    (part) => new Map([...part].reverse().map((one) => [one.number, now.get(one) ?? null])),
  );
  const paragraphs = paragraphsOf(xml);
  const cards = cardsIn(xml, paragraphs, exam);
  const hasCard = cards
    .map((slots) => {
      const map = maps.find((one) => slots.every(({ number }) => one.has(number)));
      return map !== undefined && cardAgain(slots, map);
    })
    .includes(true);
  const places = cards.flat().map(({ place }) => place);
  const partOf = (paragraph: Element) =>
    exam.findIndex((part) =>
      part.some((one) => [...one.above, ...one.blocks].some((block) => block.contains(paragraph))),
    );
  const digits = new Map(exam.flat().map((one) => [one.start, one.digits?.[1]]));
  const count = [exam.flat().length, now.size] as const;
  const lost: Element[] = [];
  let notices = 0;
  for (const one of paragraphs) {
    const text = textOf(one);
    if (!/quest|pergunta/iu.test(text) || places.some((place) => place.contains(one))) continue;
    const map = maps.length === 1 ? maps[0] : maps[partOf(one)];
    const told = toldAgain(text, { now: map ?? new Map(), count }, digits.get(one) ?? 0);
    if (told.lost) lost.push(one);
    if (told.text === text) continue;
    notices += 1;
    bothOf(one).forEach((each) => rewrite(each, told.text));
  }
  parts.forEach((part) => writeNumbers(part, now));
  const hasCounted = countAgain(open, parts.flat(), now);
  return { now, notices, hasCard, hasCounted, left: [...left, ...lost] };
}

function carry(open: Open, order: WordOrder, startAt: (at: string) => Element | undefined) {
  const questionAt = (at: string) => open.exam.flat().find(({ start }) => start === startAt(at));
  if (order.do === 'number') return { parts: open.exam, left: [] };
  if (order.do === 'take') {
    const gone = order.questions.map(questionAt);
    return gone.every((one) => one !== undefined) ? take(open, gone) : 'gone';
  }
  const [one, other] = [questionAt(order.question), questionAt(order.of)];
  return one && other ? move(open, one, order.to, other) : 'gone';
}
/** The document with all of this done in it, one after the other, or what does not let it be. The places are the ones of
 * the file as it was given. `ends`: the last line of a question that was not sure of it, by its first one. */
export async function changeWord(
  file: ArrayBuffer,
  orders: readonly WordOrder[],
  ends: ReadonlyMap<string, string> = new Map(),
): Promise<Changed | WordProblem> {
  const [page] = await pagesOf(file);
  if (!page?.name.startsWith('word/')) return 'gone';
  const lists = await listsOf(file);
  const { paragraphs } = page;
  const lineAt = (at: string) => paragraphs[Number(at) - 1];
  const known = new Map(
    [...ends].flatMap(([from, to]) => {
      const [first, last] = [lineAt(from), lineAt(to)];
      return first && last ? [[first, last] as const] : [];
    }),
  );
  let open = look({ xml: page.xml, lists }, known);
  const { exam } = open;
  const numbers = new Map(exam.flat().map(({ start, number }) => [start, number]));
  const told: Told[] = [];
  let total: Changed['total'] = null;
  for (const order of orders) {
    const sum = sumIn(open);
    const done = carry(open, order, lineAt);
    if (typeof done === 'string') return done;
    told.push(settle(open, done));
    open = look(open, known);
    const next = setTotal(open, sum);
    if (next) total = [total?.[0] ?? next[0], next[1]];
  }
  const made = await withPages(file, [
    page,
    ...(lists && told.some(({ hasCounted }) => hasCounted)
      ? [{ name: NUMBERING, xml: lists }]
      : []),
  ]);
  const places = new Map(open.paragraphs.map((one, at) => [one, String(at + 1)]));
  const left = told.flatMap((one) => one.left);
  return {
    file: made,
    back: backOf(file, await made.arrayBuffer()),
    numbers: [...(told.at(-1)?.now ?? [])].flatMap(([{ start }, now]) => {
      const was = numbers.get(start);
      return was === undefined || was === now ? [] : [[was, now] as const];
    }),
    notices: told.reduce((all, one) => all + one.notices, 0),
    hasCard: told.some((one) => one.hasCard),
    total,
    left: open.paragraphs
      .filter((one) => textOf(one).trim() && left.some((block) => block.contains(one)))
      .map((one) => places.get(one)!),
  };
}

/** The questions of a document, each with all that is of it. */
export async function questionsOfWord(file: ArrayBuffer): Promise<WordQuestion[]> {
  const [page] = await pagesOf(file);
  if (!page?.name.startsWith('word/')) return [];
  const { xml, paragraphs, marks, exam } = look({ xml: page.xml, lists: await listsOf(file) });
  for (const part of exam) part.slice(1).forEach((one, at) => bringHome(xml, part[at]!, one));
  const lines = linesIn(paragraphs, marks, (index) => String(index + 1));
  return exam.flat().map(({ number, start, blocks, isSure }) => ({
    at: String(paragraphs.indexOf(start) + 1),
    number,
    lines: lines.filter(([at]) =>
      blocks.some((block) => block.contains(paragraphs[Number(at) - 1]!)),
    ),
    hasFigure: blocks.some(hasFigure),
    isSure,
  }));
}
