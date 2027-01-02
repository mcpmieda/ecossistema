import type { CloudEditV1, WordOrderV1 } from '../../../../shared/teachers/cloud-v1';
import { ABOUT, cleanAbout, cleanWords } from './cleaning';
import { hasFigure } from './drawn';
import { bringHome, sectionOf } from './figures';
import { headIn, setHead, type HeadField } from './heading';
import { column, edge, ruleUnder } from './layout';
import { dress, enlist, sizesIn, type Fit, type Sizes } from './looks';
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
  isOfHead,
  pairUp,
  placesOf,
  textOf,
  withPages,
  writeIn,
  type Line,
  type Page,
  type PageProblem,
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
type Drawn = Extract<WordOrderV1, { do: 'put-figure' | 'size-figure' | 'take-figure' }>;
/** `gone`: one of the places is not there, or is not what was asked for: a question, a name over the exam, a table;
 * `tied`: it is in a table, or in a field, that it cannot go out of. */
export type { WordProblem } from './moving';
export type Changed = Pick<Told, 'notices' | 'card'> & {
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
  /** Whether the letters are as large as it was asked. */
  readonly fit: Fit;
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
/** All that is done to a document: also its words, which come first. */
export type WordWork =
  WordOrderV1 | { readonly do: 'write'; readonly edits: readonly CloudEditV1[] };
type Write = Exclude<WordWork, Carried>;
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
  fit: Fit = 'all';
  hasListed = false;
  private readonly figures: readonly Element[];
  private readonly boxes: ReturnType<typeof boxesIn>;
  private readonly sizes: Sizes;
  /** The lines of the file as it was given, and the ones that were written in it. */
  private readonly places: Map<string, Element>;
  private ends: ReadonlyMap<Element, Element> = new Map();

  constructor(
    public open: Open,
    private readonly page: Page,
    private readonly beside: Beside,
  ) {
    this.places = new Map([...placesOf([page]), ...placesOf(beside.heads)]);
    this.figures = figuresIn(page.xml);
    this.boxes = boxesIn(page.xml);
    this.sizes = sizesIn(beside.styles);
  }
  /** Where a question ends, when the paper does not tell it. */
  knows(ends: readonly { readonly first: string; readonly last: string }[]): void {
    const unsure = new Set(
      this.open.exam.flat().flatMap(({ start, isSure }) => (isSure ? [] : [start])),
    );
    this.ends = new Map(
      ends.flatMap((one) => {
        const [first, last] = [this.lineAt(one.first), this.lineAt(one.last)];
        return first && last && unsure.has(first) ? [[first, last] as const] : [];
      }),
    );
    if (this.ends.size) this.open = look(this.open, this.ends);
  }
  /** A line by its place, when it is still there. */
  private readonly lineAt = (at: string) => {
    const line = this.places.get(at);
    return line?.isConnected ? line : undefined;
  };
  private linesAt(places: readonly string[]): Element[] | null {
    const lines = places.map(this.lineAt);
    return lines.every((one) => one !== undefined) ? lines : null;
  }
  /** Does it, and tells what does not let it be. */
  does(order: WordWork): WordProblem | PageProblem | null {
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
  private writes(order: Write): WordProblem | PageProblem | null {
    const { xml } = this.page;
    const goneUnless = (isDone: boolean) => (isDone ? null : 'gone');
    switch (order.do) {
      case 'write':
        return writeIn(this.places, order.edits);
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
        const fit = lines && dress(lines, order.looks, order.words, this.sizes);
        if (fit && fit !== 'all') this.fit = fit;
        return goneUnless(!!fit);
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
/** The document with all of this done in it, one after the other, or what does not let it be. The places, and the numbers of
 * the figures, are the ones of the file as it was given; a line that is written in it is called as in `writeIn`. `ends`: the last line of a question, by its first one, for the ones it is not sure of. */
export async function changeWord(
  file: ArrayBuffer,
  orders: readonly WordWork[],
  ends: readonly { readonly first: string; readonly last: string }[] = [],
): Promise<Changed | WordProblem | PageProblem> {
  const [page] = await pagesOf(file);
  if (!page?.name.startsWith('word/')) return 'gone';
  const has = (kind: WordWork['do']) => orders.some((one) => one.do === kind);
  const isOfHeads = has('head') || has('clean') || /"(?:head|foot)er/u.test(JSON.stringify(orders));
  const lists = await listsOf(file);
  // The first list of a document brings with it where they are told of.
  const fresh = !lists && has('list') ? await freshNumbering(file) : [];
  const abouts = has('clean') ? await pagesOf(file, ABOUT) : [];
  const beside = {
    heads: isOfHeads ? await pagesOf(file, HEADS) : [],
    // Each of them once: what is told in one copy would be lost with the other.
    abouts: [...fresh, ...abouts.filter(({ name }) => !fresh.some((one) => one.name === name))],
    styles: has('dress') ? ((await pagesOf(file, STYLES))[0]?.xml ?? null) : null,
  };
  const numbering = lists ?? fresh.find(({ name }) => name === NUMBERING)?.xml ?? null;
  const work = new Work(look({ xml: page.xml, lists: numbering }), page, beside);
  const isWritten = (one: WordWork) => one.do === 'write';
  for (const order of orders.filter(isWritten)) {
    const problem = work.does(order);
    if (problem) return problem;
  }
  work.knows(ends);
  const numbers = new Map(work.open.exam.flat().map(({ start, number }) => [start, number]));
  for (const order of orders.filter((one) => !isWritten(one))) {
    const problem = work.does(order);
    if (problem) return problem;
  }
  const { told, total, cleaned, fit, left } = work;
  const made = await withPages(file, work.pages, work.gone);
  return {
    file: made,
    back: backOf(file, await made.arrayBuffer()),
    numbers: [...(told.at(-1)?.now ?? [])].flatMap(([{ start }, now]) => {
      const was = numbers.get(start);
      return was === undefined || was === now ? [] : [[was, now] as const];
    }),
    notices: told.reduce((all, one) => all + one.notices, 0),
    card: (['odd', 'right'] as const).find((way) => told.some((one) => one.card === way)) ?? null,
    total,
    left,
    cleaned,
    fit,
  };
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
/** What an exam is made of. */
export type Exam = {
  /** All that is in it, for Claude: before the words of a line, the number Word draws and the figures in it. A line with
   * only a figure has no place: nothing is written there. */
  readonly lines: readonly Line[];
  /** Each with all that is of it. */
  readonly questions: readonly WordQuestion[];
  /** Each with the question it is of. */
  readonly figures: readonly WordFigure[];
};
/** An exam with what was changed in it and is not in the file yet: its lines are called as they were, and so are its
 * figures. Null when it is not one of Word, or when it cannot be changed so. */
export async function examOfWord(
  file: ArrayBuffer,
  edits: readonly CloudEditV1[] = [],
): Promise<Exam | null> {
  const [page] = await pagesOf(file);
  if (!page?.name.startsWith('word/')) return null;
  const nodes = figuresIn(page.xml);
  const places = placesOf([page]);
  const own = edits.filter(({ at }) => !isOfHead(at));
  if (own.length && writeIn(places, own)) return null;
  const { xml, paragraphs, marks, exam } = look({ xml: page.xml, lists: await listsOf(file) });
  const names = new Map([...places].map(([at, line]) => [line, at]));
  const called = (one: Element) => names.get(one)!;
  // Where each one is, before any goes to the question it is beside.
  const drawn = nodes
    .map((node, nth) => ({ node, figure: nth + 1 }))
    .filter(({ node }) => node.isConnected)
    .map((one) => ({ ...one, line: around(one.node, 'p')! }));
  for (const part of exam) part.slice(1).forEach((one, at) => bringHome(xml, part[at]!, one));
  const written = linesIn(paragraphs, marks, (index) => called(paragraphs[index]!));
  const all = exam.flat().map((one) => {
    const { blocks, above, number } = one;
    return { ...one, all: [...blocks, ...(isOnlyFor(one, [number]) ? above : [])] };
  });
  const figures = drawn.map(({ node, figure, line }) => {
    const question = all.find((one) => one.all.some((block) => block.contains(node)));
    const of = question ? ` da questão ${question.number}` : '';
    const { wide, tall } = sizeInMm(node);
    return {
      line,
      mark: `figura ${figure}${of}, ${wide}x${tall} mm`,
      figure,
      at: called(line),
      question: question ? called(question.start) : null,
      name: nameOf(node),
      wide,
      tall,
      isBeside: floats(node),
    };
  });
  return {
    lines: paragraphs.flatMap((one, index): Line[] => {
      const text = textOf(one);
      const some = figures.filter(({ line }) => line === one).map(({ mark }) => mark);
      const told = [marks[index], ...some].filter(Boolean).join('; ');
      if (!text.trim()) return some.length ? [['', '', told]] : [];
      return [told ? [called(one), text, told] : [called(one), text]];
    }),
    questions: all.map(({ start, number, blocks, isSure, all: some }) => {
      const places = new Set(
        paragraphs.filter((one) => blocks.some((block) => block.contains(one))).map(called),
      );
      return {
        at: called(start),
        number,
        lines: written.filter(([at]) => places.has(at)),
        hasFigure: some.some(hasFigure),
        isSure,
      };
    }),
    figures: figures.map(({ line: _, mark: __, ...figure }) => figure),
  };
}
/** What is said over an exam, and at the top of every page of it: of which class it is, how much it is worth. */
export async function headOfWord(file: ArrayBuffer): Promise<HeadField[]> {
  const [page] = await pagesOf(file);
  if (!page?.name.startsWith('word/')) return [];
  const open = look({ xml: page.xml, lists: await listsOf(file) });
  return headIn(overOf(open, await pagesOf(file, HEADS)));
}
