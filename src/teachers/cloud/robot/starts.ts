import type { Blocks } from './blocks';
import { hasFigure } from './drawn';
import { all, around, inside, valueOf } from './nodes';

/*
 * Where the questions of an exam begin. Their numbers are written in many ways, and much that is numbered is not of them:
 * the instructions, a list in a question, the class, the time.
 */
const NAME = 'quest(?:ão|ao)|pergunta|exerc[íi]cio';
/** "Questão 3", "3ª questão"; "3.", "3)", "03 –", "04 _", and not "3,5" nor "10:30"; "3 Leia", which may be something else. */
const MARKS = [
  new RegExp(String.raw`^\s*(?:${NAME})(?:\s{0,3}n?[.º°o]{1,3})?\s{0,3}(\d{1,2})(?!\d)`, 'diu'),
  new RegExp(String.raw`^\s*(\d{1,2})\s*[ªºa°]\s*(?:${NAME})`, 'diu'),
  /^\s*(\d{1,2})\s{0,3}[ºª°]?\s{0,3}([.:–—-](?!\d)|\))/du,
  /^\s*(\d{1,2})\s*(_)(?!\s*_)/du,
  /^\s*(\d{1,2})\s+(?=[\p{Lu}"“])/du,
  /^\s*(\d{1,2})\s*$/du,
];
/** From here on, only as one of a list; the last one, only in a cell beside what it asks. */
const WEAK = MARKS.length - 2;
const isBesideWords = (paragraph: Element) =>
  /\p{L}{3}/u.test(around(paragraph, 'tc')?.nextElementSibling?.textContent ?? '');
/** What is only a place for an answer, or an answer: "1- ____", "2) B", and is not a question. */
const isOnlyAnswer = (words: string) =>
  words.trim() !== '' && /^(?:[a-fv]|_*)$/iu.test(words.replaceAll(/[\s().]/gu, ''));

/** A paragraph that may begin a question. */
export type Start = {
  readonly number: number;
  readonly start: Element;
  /** Where its number is in its letters: null when it is Word that draws it. */
  readonly digits: readonly [from: number, to: number] | null;
  /** Its place among the paragraphs. */
  readonly at: number;
  readonly isWeak: boolean;
  /** How it looks: the ones of a list look alike. */
  readonly way: string;
  readonly isBold: boolean;
  /** It is surely one: there is where to answer under it, or how much it is worth. */
  readonly isAsked: boolean;
  /** Which of the lists that go on without a break it is in: one that begins again in a question is of it. */
  readonly run: number;
};
const WORTH = /\d[.,]\d+\s*(?:\)|\/|ponto|pt)|\d\s*pontos?(?!\p{L})/iu;
const isBold = (paragraph: Element) => {
  const first = all(paragraph, 'r').find((run) => run.textContent?.trim());
  const bold = inside(inside(first, 'rPr'), 'b');
  return bold !== undefined && !['0', 'false'].includes(valueOf(bold) ?? '');
};
const markIn = (words: string) => {
  const nth = MARKS.findIndex((one) => one.test(words));
  const found = MARKS[nth]?.exec(words);
  return found ? { nth, found } : null;
};
/** The one that Word numbers: with nothing in it, its number is drawn by itself. */
function countedIn(blocks: Blocks, start: Element) {
  const mark = markIn(blocks.markOf(start));
  if (!mark) return null;
  const list = valueOf(inside(inside(inside(start, 'pPr'), 'numPr'), 'numId'));
  const isWeak = mark.nth >= WEAK || !(blocks.wordsOf(start).trim() || hasFigure(start));
  return { number: Number(mark.found[1]), digits: null, isWeak, way: `list ${list}` };
}
function writtenIn(blocks: Blocks, start: Element) {
  const text = blocks.wordsOf(start);
  const mark = markIn(text);
  if (!mark || (mark.nth > WEAK && !isBesideWords(start))) return null;
  const { nth, found } = mark;
  if (nth > 1 && isOnlyAnswer(text.slice(found[0].length))) return null;
  const way = `${nth}${found[2] ?? ''}`;
  return { number: Number(found[1]), digits: found.indices![1]!, isWeak: nth >= WEAK, way };
}
function startIn(blocks: Blocks, start: Element, at: number): Start | null {
  const mark = (blocks.markOf(start) ? countedIn : writtenIn)(blocks, start);
  if (!mark) return null;
  const way = `${mark.way} ${start.parentElement?.localName}`;
  const isAsked = WORTH.test(blocks.wordsOf(start));
  return { ...mark, way, start, at, isBold: isBold(start), isAsked, run: 0 };
}
/** How well one goes after another, with what it costs to leave out the ones between them; nothing when it does not. */
function follows(before: Start, next: Start, over: number, isBeside: boolean): number | null {
  const looks = (before.way === next.way ? 1 : 0) + (before.isBold === next.isBold ? 0.3 : 0);
  const step = next.number - before.number;
  if (step === 1) return looks + 1 - over;
  // One that was given the number of another, or some that were taken out by hand.
  if (step === 0) return isBeside ? looks - 2.5 : null;
  return step > 1 && step < 5 ? looks - step - over : null;
}
const worthOf = ({ isWeak, isAsked }: Start) => (isWeak ? 0.2 : 2) + (isAsked ? 1.5 : 0);
/** What it costs to leave out the ones between two: little for a whole list, and much for a piece of one. */
function costOf(
  between: readonly Start[],
  runs: ReadonlyMap<number, readonly Start[]>,
  way: string,
): number {
  return [...new Set(between.map(({ run }) => run))].reduce((sum, run) => {
    const all = runs.get(run)!;
    const here = all.filter((one) => one.way === way && between.includes(one));
    if (here.length === all.length && all[0]!.number === 1 && all.length > 1) return sum + 1;
    return sum + here.reduce((cost, { isAsked }) => cost + (isAsked ? 3 : 0.5), 0);
  }, 0);
}
/** How good the best list that ends in each of them is, and which one comes before it there. */
type Best = { readonly score: number; readonly from: number };
/** How far back the one before another is looked for. */
const BACK = 40;
function bestTo(
  some: readonly Start[],
  runs: ReadonlyMap<number, readonly Start[]>,
  best: readonly Best[],
  at: number,
): Best {
  const one = some[at]!;
  let most = { score: worthOf(one) + (one.number === 1 ? 1 : 0), from: -1 };
  for (let from = at - 1; from >= Math.max(0, at - BACK); from -= 1) {
    const over = costOf(some.slice(from + 1, at), runs, one.way);
    const step = follows(some[from]!, one, over, from === at - 1) ?? -Infinity;
    const score = best[from]!.score + step + worthOf(one);
    if (score > most.score) most = { score, from };
  }
  return most;
}
/** The best list there is among them: the one that goes on for longer, in order and looking alike. */
function listIn(some: readonly Start[]): Start[] {
  const runs = new Map<number, Start[]>();
  for (const one of some) runs.set(one.run, [...(runs.get(one.run) ?? []), one]);
  const best: Best[] = [];
  for (const at of some.keys()) best.push(bestTo(some, runs, best, at));
  const most = Math.max(...best.map(({ score }) => score));
  const list: Start[] = [];
  for (let at = best.findIndex(({ score }) => score === most); at >= 0; at = best[at]!.from)
    list.unshift(some[at]!);
  return list;
}

/** "Numere:", "Relacione as colunas": a list is of it. */
const LISTS = /:\s*$|(?:numere|relacione|associe|ligue|ordene|correspond|colunas?)/iu;
/** Each with the list it goes on in, and without the ones of a list that is right under what asks for it. */
function inRuns(blocks: Blocks, some: readonly Start[]): Start[] {
  const all: Start[] = [];
  let isInside = false;
  for (const [nth, one] of some.entries()) {
    const before = some[nth - 1];
    const isNext = before !== undefined && before.at === one.at - 1;
    const goesOn =
      before !== undefined && before.way === one.way && one.number === before.number + 1;
    isInside = isInside
      ? isNext && goesOn
      : isNext && one.number === 1 && LISTS.test(blocks.wordsOf(before.start));
    if (!isInside) all.push({ ...one, run: runOf(all.at(-1), one) });
  }
  return all;
}
const runOf = (before: Start | undefined, one: Start): number => {
  if (!before) return 0;
  const goesOn = before.way === one.way && one.number === before.number + 1;
  return goesOn ? before.run : before.run + 1;
};
/** Whether there is where to answer under some of them: instructions are numbered too. */
const isAnswered = (blocks: Blocks, list: readonly Start[], until: number) =>
  blocks.paragraphs
    .slice(list[0]!.at, until)
    .some((one) => blocks.isToAnswer(one) && !list.some(({ start }) => start === one));
/** The lists of questions: the best one and, before and after it, the ones of the other parts of the exam. */
export function listsIn(blocks: Blocks): Start[][] {
  const { paragraphs } = blocks;
  const found = paragraphs.flatMap((one, at) => startIn(blocks, one, at) ?? []);
  const some = inRuns(blocks, found).map((one, nth, every): Start => {
    const under = paragraphs.slice(one.at + 1, every[nth + 1]?.at);
    return { ...one, isAsked: one.isAsked || under.some(blocks.isToAnswer) };
  });
  const isPart = (list: readonly Start[], to: number, beside: Start) => {
    const isAfter = beside.at < list[0]!.at;
    if (isAfter && list[0]!.way === beside.way) return true;
    return !list[0]!.isWeak && isAnswered(blocks, list, isAfter ? to : list.at(-1)!.at);
  };
  const within = (from: number, to: number, beside: Start | null): Start[][] => {
    const here = some.filter(({ at }) => at >= from && at < to);
    if (!here.length) return [];
    const list = listIn(here);
    const [first, last] = [list[0]!, list.at(-1)!];
    return [
      ...within(from, first.at, first),
      ...(!beside || isPart(list, to, beside) ? [list] : []),
      ...within(last.at + 1, to, last),
    ];
  };
  return within(0, paragraphs.length, null);
}
