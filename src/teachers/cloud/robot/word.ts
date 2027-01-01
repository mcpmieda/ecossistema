import { ABOUT, cleanAbout, cleanWords } from './cleaning';
import { hasFigure } from './drawn';
import { bringHome, sectionOf } from './figures';
import { headIn, setHead, type HeadField, type HeadName } from './heading';
import { column, edge, ruleUnder, type Edges } from './layout';
import { dress, enlist, sizesIn, type ListKind, type Looks, type Sizes } from './looks';
import { carry, clear, isOnlyFor, type Carried, type WordProblem } from './moving';
import { around } from './nodes';
import {
  boxesIn,
  freshNumbering,
  HEADS,
  linesIn,
  listsOf,
  NUMBERING,
  pagesOf,
  pairUp,
  textOf,
  withPages,
  type Line,
  type Page,
} from './pages';
import {
  figuresIn,
  fitFigure,
  floats,
  nameOf,
  putFigure,
  resize,
  sizeInMm,
  takeFigure,
  type Spot,
} from './pictures';
import { look, settle, setTotal, sumIn, type Open, type Told, type Total } from './settling';
import { changeTable } from './tables';
import { backOf, type Back } from './zip-write';

export { goBack } from './zip-write';

/*
 * What is done to a Word document beyond its words: a question is taken out or goes to another place with all that is of
 * it, and the numbers, what is said of them, where the answers are marked and the sum are put right. Each change tells how
 * to go back on it.
 */
/** Questions and lines are called by their places, as `questionsOfWord` and the lines of the document give them: a question
 * by its first line. */
export type WordOrder =
  | Carried
  /** Some lines out of it, and the figures in them: what was `left`, when it is not wanted either. */
  | { readonly do: 'clear'; readonly lines: readonly string[] }
  /** Of whom it is, of which class, how much it is worth: in every place over the exam that has that name. */
  | { readonly do: 'head'; readonly name: HeadName; readonly value: string }
  /** Nothing in it of a student, for it to go to somebody else or to be the beginning of another. */
  | { readonly do: 'clean' }
  | Drawn
  /** How some lines look or, with `words`, only these in them. */
  | {
      readonly do: 'dress';
      readonly lines: readonly string[];
      readonly words?: string;
      readonly looks: Looks;
    }
  /** Lines that Word marks one by one, or that it does not mark any more. */
  | { readonly do: 'list'; readonly lines: readonly string[]; readonly kind: ListKind | null }
  /** So many more lines to write on under a question, or fewer: -2. */
  | { readonly do: 'rule'; readonly question: string; readonly more: number }
  | { readonly do: 'columns'; readonly many: 1 | 2 }
  /** In millimetres, only the ones that change. */
  | { readonly do: 'edges'; readonly edges: Edges }
  /** One more beside the cell of this line, or that one out. */
  | {
      readonly do: 'table';
      readonly at: string;
      readonly what: 'row' | 'column';
      readonly to: 'before' | 'after' | 'out';
    };
type Drawn =
  /** A figure, by its place among them, to another line: over it, under it, or beside its words. */
  | ({ readonly do: 'put-figure'; readonly figure: number; readonly of: string } & Spot)
  /** So many times as large as it is, with the same shape: 1.5 is half as much again. */
  | { readonly do: 'size-figure'; readonly figure: number; readonly by: number }
  | { readonly do: 'take-figure'; readonly figure: number };
/** `gone`: one of the places is not there, or is not what was asked for: a question, a name over the exam, a table;
 * `tied`: it is in a table, or in a field, that it cannot go out of. */
export type { WordProblem } from './moving';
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

const STYLES = /^word\/styles\.xml$/u;
/** What is over the questions, and at the top of every page. */
const overOf = ({ paragraphs, exam }: Open, heads: readonly Page[]): Element[] => {
  const start = exam[0]?.[0]?.start;
  return [
    ...paragraphs.slice(0, start ? paragraphs.indexOf(start) : undefined),
    ...heads.flatMap((head) => head.paragraphs),
  ];
};
type Write = Exclude<WordOrder, Carried>;
/** What a file has beside its lines: only what the orders are of is read. */
type Beside = {
  /** What is at the top and at the foot of its pages. */
  readonly heads: readonly Page[];
  /** What it tells of itself. */
  readonly abouts: readonly Page[];
  readonly styles: Document | null;
};
/** A file while it is changed. */
class Work {
  readonly told: Told[] = [];
  /** The parts of it that go out. */
  readonly gone: string[] = [];
  total: Total = null;
  cleaned = 0;
  hasListed = false;
  private readonly figures: readonly Element[];
  private readonly boxes: ReturnType<typeof boxesIn>;
  private readonly sizes: Sizes;

  constructor(
    public open: Open,
    private readonly page: Page,
    private readonly beside: Beside,
    private readonly ends: ReadonlyMap<Element, Element>,
  ) {
    this.figures = figuresIn(page.xml);
    this.boxes = boxesIn(page.xml);
    this.sizes = sizesIn(beside.styles);
  }
  /** A line of the file as it was given, when it is still there. */
  private readonly lineAt = (at: string) => {
    const line = this.page.paragraphs[Number(at) - 1];
    return line?.isConnected ? line : undefined;
  };
  private linesAt(places: readonly string[]): Element[] | null {
    const lines = places.map(this.lineAt);
    return lines.every((one) => one !== undefined) ? lines : null;
  }
  /** Does it, and tells what does not let it be. */
  does(order: WordOrder): WordProblem | null {
    if (order.do === 'take' || order.do === 'move' || order.do === 'number')
      return this.settles(order);
    const problem = this.writes(order);
    pairUp(this.boxes);
    this.open = look(this.open, this.ends);
    return problem;
  }
  private get over() {
    return overOf(this.open, this.beside.heads);
  }
  /** What does not change the number of any question. */
  private writes(order: Write): WordProblem | null {
    const { xml } = this.page;
    const goneUnless = (isDone: boolean) => (isDone ? null : 'gone');
    switch (order.do) {
      case 'head':
        return goneUnless(setHead(this.over, order.name, order.value) > 0);
      case 'clean': {
        const pages = [this.page, ...this.beside.heads].map((one) => one.xml);
        this.cleaned += cleanWords(pages, this.over);
        this.gone.push(...cleanAbout(this.beside.abouts));
        return null;
      }
      case 'clear': {
        const lines = this.linesAt(order.lines);
        return lines ? clear(this.open, lines) : 'gone';
      }
      case 'dress': {
        const lines = this.linesAt(order.lines);
        return goneUnless(!!lines && dress(lines, order.looks, order.words, this.sizes));
      }
      case 'list': {
        const lines = this.linesAt(order.lines);
        this.hasListed = true;
        return goneUnless(!!lines && enlist(lines, order.kind, this.open.lists));
      }
      case 'rule':
        return this.rules(order.question, order.more);
      case 'columns': {
        const first = this.open.exam[0]?.[0];
        return goneUnless(column(xml, first && (first.above[0] ?? first.blocks[0]), order.many));
      }
      case 'edges':
        return goneUnless(edge(xml, order.edges));
      case 'table': {
        const line = this.lineAt(order.at);
        return goneUnless(!!line && changeTable(line, order.what, order.to));
      }
      default:
        return this.draws(order);
    }
  }
  private rules(at: string, more: number): WordProblem | null {
    const all = this.open.exam.flat();
    const one = all.find(({ start }) => start === this.lineAt(at));
    if (!one) return 'gone';
    ruleUnder(this.open, one, more);
    return null;
  }
  private draws(order: Drawn): WordProblem | null {
    const figure = this.figures[order.figure - 1];
    // It may have gone with its question.
    if (!figure?.isConnected) return 'gone';
    if (order.do === 'take-figure') {
      takeFigure(figure);
      return null;
    }
    if (order.do === 'size-figure')
      return resize(figure, order.by, sectionOf(this.page.xml, figure)) ? null : 'tied';
    const line = this.lineAt(order.of);
    if (!line) return 'gone';
    if (!putFigure(figure, line, order)) return 'tied';
    if (order.to === 'beside') fitFigure(figure, sectionOf(this.page.xml, figure));
    return null;
  }
  private settles(order: Carried): WordProblem | null {
    const sum = sumIn(this.open);
    const done = carry(this.open, order, this.lineAt);
    if (typeof done === 'string') return done;
    this.told.push(settle(this.open, done));
    pairUp(this.boxes);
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
    const isCounted = this.hasListed || this.told.some((one) => one.hasCounted);
    const own = [this.page, ...this.beside.heads, ...this.beside.abouts];
    return isCounted && lists ? [...own, { name: NUMBERING, xml: lists }] : own;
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
  const has = (kind: WordOrder['do']) => orders.some((one) => one.do === kind);
  const known = new Map(
    [...ends].flatMap(([from, to]) => {
      const [first, last] = [from, to].map((at) => page.paragraphs[Number(at) - 1]);
      return first && last ? [[first, last] as const] : [];
    }),
  );
  const lists = await listsOf(file);
  // The first list of a document brings with it where they are told of.
  const fresh = !lists && has('list') ? await freshNumbering(file) : [];
  const abouts = has('clean') ? await pagesOf(file, ABOUT) : [];
  const beside = {
    heads: has('head') || has('clean') ? await pagesOf(file, HEADS) : [],
    // Each of them once: what is told in one copy would be lost with the other.
    abouts: [...fresh, ...abouts.filter(({ name }) => !fresh.some((one) => one.name === name))],
    styles: has('dress') ? ((await pagesOf(file, STYLES))[0]?.xml ?? null) : null,
  };
  const numbering = lists ?? fresh.find(({ name }) => name === NUMBERING)?.xml ?? null;
  const work = new Work(look({ xml: page.xml, lists: numbering }, known), page, beside, known);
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
