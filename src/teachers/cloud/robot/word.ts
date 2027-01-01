import { besideOf, Blocks, hasFigure } from './blocks';
import {
  figuresIn,
  floats,
  nameOf,
  putFigure,
  resize,
  sectionOf,
  sizeInMm,
  takeFigure,
  type Spot,
} from './pictures';
import { ABOUT, cleanAbout, cleanWords } from './cleaning';
import type { Question } from './exam';
import { bringHome } from './figures';
import { headIn, setHead, type HeadField, type HeadName } from './heading';
import { isTied, lift, mayBeBeside } from './lifting';
import { all, around, putAfter, putBefore } from './nodes';
import {
  HEADS,
  linesIn,
  listsOf,
  NUMBERING,
  pagesOf,
  textOf,
  withPages,
  type Line,
  type Page,
} from './pages';
import {
  look,
  settle,
  setTotal,
  sumIn,
  type Done,
  type Open,
  type Told,
  type Total,
} from './settling';
import { backOf, type Back } from './zip-write';

export { goBack } from './zip-write';

export type WordFigure = {
  /** Its place among the figures of the document, from 1. */
  readonly figure: number;
  /** The line that holds it, and the question it is of: null when it is of none. */
  readonly at: string;
  readonly question: string | null;
  /** What it is said to be, by who put it there or by Word. */
  readonly name: string;
  /** In millimetres. */
  readonly wide: number;
  readonly tall: number;
  /** Beside the words, and not in a line of its own. */
  readonly isBeside: boolean;
};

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
  | { readonly do: 'number' }
  /** Some lines out of it, and the figures in them: what was `left`, when it is not wanted either. */
  | { readonly do: 'clear'; readonly lines: readonly string[] }
  /** Of whom it is, of which class, how much it is worth: in every place over the exam that has that name. */
  | { readonly do: 'head'; readonly name: HeadName; readonly value: string }
  /** A figure, by its place among them, to another line: over it, under it, or beside its words. */
  | ({ readonly do: 'put-figure'; readonly figure: number; readonly of: string } & Spot)
  /** So many times as large as it is, with the same shape: 1.5 is half as much again. */
  | { readonly do: 'size-figure'; readonly figure: number; readonly by: number }
  | { readonly do: 'take-figure'; readonly figure: number }
  /** Nothing in it of a student, for it to go to somebody else or to be the beginning of another. */
  | { readonly do: 'clean' };
/** `gone`: one of the places is of no question, or there is no such name over the exam; `tied`: it is in a table, or in a field, that it cannot go out of. */
export type WordProblem = 'gone' | 'tied';
export type Changed = Pick<Told, 'notices' | 'hasCard'> & {
  readonly file: Blob;
  readonly back: Back;
  /** The questions that have another number, in their order. */
  readonly numbers: readonly (readonly [was: number, now: number])[];
  /** How much the exam says it is worth: only when it was the sum of its questions before. */
  readonly total: Total;
  /** The places, in the new file, of what may be of no question by now: a text, or a figure, that was over the ones that
   * went out. */
  readonly left: readonly string[];
  /** How many places had something of a student in them, also where nobody sees it. */
  readonly cleaned: number;
};
export type WordQuestion = {
  readonly at: string;
  readonly number: number;
  /** All the lines that are of it, its first one included. */
  readonly lines: readonly Line[];
  readonly hasFigure: boolean;
  readonly isSure: boolean;
};

const firstOf = ({ above, blocks }: Question, isWithAbove: boolean) =>
  (isWithAbove ? above[0] : undefined) ?? blocks[0]!;
const lastOf = ({ blocks, blanks }: Question) => blanks.at(-1) ?? blocks.at(-1)!;
/** Whether what is over it is for these questions and for no other. */
const isOnlyFor = ({ aboveOf }: Question, numbers: readonly number[]) =>
  aboveOf.length > 0 && aboveOf.every((number) => numbers.includes(number));

function take({ xml, exam }: Open, gone: readonly Question[]): Done | WordProblem {
  const parts = exam.map((part) =>
    part.some((one) => gone.includes(one)) ? part.filter((one) => !gone.includes(one)) : part,
  );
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
  // The last one has no blank lines under it, and is the last no more: it goes with the ones right over it.
  const over = one.above.length ? [] : (previous?.blanks ?? []);
  const blanks = (one.blanks.length ? one.blanks : over).filter((each) => mayBeBeside(each, place));
  const isLast = to === 'after' && !other.blanks.length;
  lift([...blocks, ...blanks]);
  if (to === 'before') putBefore(place, [...blocks, ...blanks]);
  else if (isLast) putAfter(place, [...blanks, ...blocks]);
  else putAfter(place, [...blocks, ...blanks]);
  const both = to === 'before' ? [one, other] : [other, one];
  const parts = exam.map((some) =>
    some.includes(one) || some.includes(other)
      ? some
          .filter((each) => each !== one)
          .flatMap((each): readonly Question[] => (each === other ? both : [each]))
      : some,
  );
  return { parts, left: [] };
}

/** These lines and the blank ones under them; a table, when there is nothing else in it. */
function clear({ paragraphs, marks }: Open, gone: readonly Element[]): WordProblem | null {
  const blocks = new Blocks(paragraphs, marks);
  const wholeOf = (one: Element) => {
    const table = around(one, 'tbl');
    const words = table ? all(table, 'p').filter((each) => blocks.wordsOf(each).trim()) : [];
    return table && words.every((each) => gone.includes(each)) ? table : one;
  };
  const places = [...new Set(gone.map(wholeOf))];
  const blanks = places.flatMap((place) => {
    const under = besideOf(place);
    const after = under.slice(under.indexOf(place) + 1);
    const end = after.findIndex((one) => !blocks.isBlank(one));
    return after.slice(0, end < 0 ? undefined : end);
  });
  const out = [...new Set([...places, ...blanks])];
  if (isTied(out)) return 'tied';
  lift(out);
  return null;
}

type Carried = Extract<WordOrder, { do: 'take' | 'move' | 'number' }>;
function carry(
  open: Open,
  order: Carried,
  lineAt: (at: string) => Element | undefined,
): Done | WordProblem {
  const questionAt = (at: string) => open.exam.flat().find(({ start }) => start === lineAt(at));
  if (order.do === 'number') return { parts: open.exam.map((part) => [...part]), left: [] };
  if (order.do === 'take') {
    const gone = order.questions.map(questionAt);
    return gone.every((one) => one !== undefined) ? take(open, gone) : 'gone';
  }
  const [one, other] = [questionAt(order.question), questionAt(order.of)];
  return one && other ? move(open, one, order.to, other) : 'gone';
}
type Drawn = Extract<WordOrder, { readonly figure: number }>;
/** What is over the questions, and at the top of every page. */
const overOf = ({ paragraphs, exam }: Open, heads: readonly Page[]): Element[] => {
  const start = exam[0]?.[0]?.start;
  return [
    ...paragraphs.slice(0, start ? paragraphs.indexOf(start) : undefined),
    ...heads.flatMap((head) => head.paragraphs),
  ];
};
/** A file while it is changed: its lines, what is at the top of its pages, and what it tells of itself. */
class Work {
  readonly told: Told[] = [];
  /** The parts of it that go out. */
  readonly gone: string[] = [];
  total: Total = null;
  cleaned = 0;

  constructor(
    public open: Open,
    readonly page: Page,
    readonly heads: readonly Page[],
    readonly abouts: readonly Page[],
    private readonly ends: ReadonlyMap<Element, Element>,
  ) {
    this.figures = figuresIn(page.xml);
  }
  private readonly lineAt = (at: string) => this.page.paragraphs[Number(at) - 1];
  private readonly figures: readonly Element[];
  /** Does it, and tells what does not let it be. */
  does(order: WordOrder): WordProblem | null {
    if (['take', 'move', 'number'].includes(order.do)) return this.settles(order as Carried);
    const problem = this.writes(order as Exclude<WordOrder, Carried>);
    this.open = look(this.open, this.ends);
    return problem;
  }
  /** What does not change the number of any question. */
  private writes(order: Exclude<WordOrder, Carried>): WordProblem | null {
    switch (order.do) {
      case 'head':
        return setHead(overOf(this.open, this.heads), order.name, order.value) ? null : 'gone';
      case 'clean': {
        const pages = [this.page, ...this.heads].map(({ xml }) => xml);
        this.cleaned += cleanWords(pages, overOf(this.open, this.heads));
        this.gone.push(...cleanAbout(this.abouts));
        return null;
      }
      case 'clear': {
        const lines = order.lines.map(this.lineAt);
        return lines.every((one) => one !== undefined) ? clear(this.open, lines) : 'gone';
      }
      default:
        return this.draws(order);
    }
  }
  private draws(order: Drawn): WordProblem | null {
    const figure = this.figures[order.figure - 1];
    // It may have gone with its question.
    if (!figure?.isConnected) return 'gone';
    if (order.do === 'take-figure') takeFigure(figure);
    else if (order.do === 'size-figure') resize(figure, order.by, sectionOf(this.page.xml, figure));
    else {
      const line = this.lineAt(order.of);
      if (!line?.isConnected) return 'gone';
      return putFigure(figure, line, order) ? null : 'tied';
    }
    return null;
  }
  private settles(order: Carried): WordProblem | null {
    const sum = sumIn(this.open);
    const done = carry(this.open, order, this.lineAt);
    if (typeof done === 'string') return done;
    this.told.push(settle(this.open, done));
    this.open = look(this.open, this.ends);
    const next = setTotal(this.open, sum);
    if (next) this.total = [this.total?.[0] ?? next[0], next[1]];
    return null;
  }
  /** The places of what may be of no question by now. */
  get left(): string[] {
    const blocks = this.told.flatMap((one) => one.left);
    return this.open.paragraphs.flatMap((one, at) =>
      (textOf(one).trim() || hasFigure(one)) && blocks.some((block) => block.contains(one))
        ? [String(at + 1)]
        : [],
    );
  }
  get pages(): Pick<Page, 'name' | 'xml'>[] {
    const { lists } = this.open;
    const hasCounted = this.told.some((one) => one.hasCounted);
    const own = [this.page, ...this.heads, ...this.abouts];
    return hasCounted && lists ? [...own, { name: NUMBERING, xml: lists }] : own;
  }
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
  const isCleaned = orders.some((one) => one.do === 'clean');
  const heads = isCleaned || orders.some((one) => one.do === 'head');
  const known = new Map(
    [...ends].flatMap(([from, to]) => {
      const [first, last] = [from, to].map((at) => page.paragraphs[Number(at) - 1]);
      return first && last ? [[first, last] as const] : [];
    }),
  );
  const work = new Work(
    look({ xml: page.xml, lists: await listsOf(file) }, known),
    page,
    heads ? await pagesOf(file, HEADS) : [],
    isCleaned ? await pagesOf(file, ABOUT) : [],
    known,
  );
  const numbers = new Map(work.open.exam.flat().map(({ start, number }) => [start, number]));
  for (const order of orders) {
    const problem = work.does(order);
    if (problem) return problem;
  }
  const { told, total, cleaned, left } = work;
  const made = await withPages(file, work.pages, work.gone);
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
    left,
    cleaned,
  };
}

/** The questions of a document, each with all that is of it. */
export async function questionsOfWord(file: ArrayBuffer): Promise<WordQuestion[]> {
  const [page] = await pagesOf(file);
  if (!page?.name.startsWith('word/')) return [];
  const { xml, paragraphs, marks, exam } = look({ xml: page.xml, lists: await listsOf(file) });
  for (const part of exam) part.slice(1).forEach((one, at) => bringHome(xml, part[at]!, one));
  const lines = linesIn(paragraphs, marks, (index) => String(index + 1));
  return exam.flat().map((one) => {
    const { number, start, blocks, above, isSure } = one;
    return {
      at: String(paragraphs.indexOf(start) + 1),
      number,
      lines: lines.filter(([at]) =>
        blocks.some((block) => block.contains(paragraphs[Number(at) - 1]!)),
      ),
      hasFigure: [...blocks, ...(isOnlyFor(one, [number]) ? above : [])].some(hasFigure),
      isSure,
    };
  });
}
/** What is said over an exam, and at the top of every page of it: of which class it is, how much it is worth. */
export async function headOfWord(file: ArrayBuffer): Promise<HeadField[]> {
  const [page] = await pagesOf(file);
  if (!page?.name.startsWith('word/')) return [];
  const open = look({ xml: page.xml, lists: await listsOf(file) });
  return headIn(overOf(open, await pagesOf(file, HEADS)));
}
/** The figures of a document, each with the question it is of. */
export async function figuresOfWord(file: ArrayBuffer): Promise<WordFigure[]> {
  const [page] = await pagesOf(file);
  if (!page?.name.startsWith('word/')) return [];
  const { xml, paragraphs, exam } = look({ xml: page.xml, lists: await listsOf(file) });
  const placeOf = (one: Element) => String(paragraphs.indexOf(one) + 1);
  const all = figuresIn(xml).map((node) => ({ node, at: placeOf(around(node, 'p')!) }));
  for (const part of exam) part.slice(1).forEach((one, at) => bringHome(xml, part[at]!, one));
  return all.map(({ node, at }, nth) => {
    const question = exam
      .flat()
      .find((one) =>
        [...one.blocks, ...(isOnlyFor(one, [one.number]) ? one.above : [])].some((block) =>
          block.contains(node),
        ),
      );
    return {
      figure: nth + 1,
      at,
      question: question ? placeOf(question.start) : null,
      name: nameOf(node),
      ...sizeInMm(node),
      isBeside: floats(node),
    };
  });
}
