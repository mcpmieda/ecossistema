import type { WordLooksV1 } from '../../../../shared/teachers/cloud-v1';
import { drawnIn } from './drawn';
import { all, around, inside, made, own, putFirst, putIn, valueOf } from './nodes';
import { roomIn, tallOf } from './boxes';
import { bothOf, piecesOf, replace, textOf } from './pages';

/*
 * How the words of a document look: of some lines, or only of some words in them. What was not asked for stays as it was,
 * and so does how the rest of the line looks.
 */
/** In the order Word asks for, which it takes for broken when it is another. */
const OF_WORDS = (
  'rStyle rFonts b bCs i iCs caps smallCaps strike dstrike outline shadow emboss imprint noProof snapToGrid vanish ' +
  'webHidden color spacing w kern position sz szCs highlight u effect bdr shd fitText vertAlign rtl cs em lang ' +
  'eastAsianLayout specVanish oMath rPrChange'
).split(' ');
const OF_LINE = (
  'pStyle keepNext keepLines pageBreakBefore framePr widowControl numPr suppressLineNumbers pBdr shd tabs ' +
  'suppressAutoHyphens kinsoku wordWrap overflowPunct topLinePunct autoSpaceDE autoSpaceDN bidi adjustRightInd ' +
  'snapToGrid spacing ind contextualSpacing mirrorIndents suppressOverlap jc textDirection textAlignment ' +
  'textboxTightWrap outlineLvl divId cnfStyle rPr sectPr pPrChange'
).split(' ');
/** Where how something looks is told: made, when nothing was. */
export function looksOf(of: Element): Element {
  const name = of.localName === 'p' ? 'pPr' : 'rPr';
  const known = inside(of, name);
  if (known) return known;
  const looks = made(of, name);
  putFirst(of, looks);
  return looks;
}
/** Tells one thing of how it looks, in the place of what was told of it; without values, it is not told any more. */
export function tell(
  looks: Element,
  name: string,
  values: Readonly<Record<string, string>> | null,
  within: readonly Element[] = [],
): void {
  const order = looks.localName === 'pPr' ? OF_LINE : OF_WORDS;
  inside(looks, name)?.remove();
  if (!values) return;
  const place = order.indexOf(name);
  const next = [...looks.children].find(({ localName }) => order.indexOf(localName) > place);
  looks.insertBefore(made(looks, name, values, within), next ?? null);
}

/** What is told of a place or, when it does not say it, by its style, by the one of its line, or in all of the file. */
export type Sizes = {
  /** How large the letters of a run are, or the ones of a whole line. */
  readonly letters: (runOrLine: Element) => number;
  /** How a line is set apart from the others, as Word writes it. */
  readonly space: (
    line: Element,
    name: 'before' | 'after' | 'line' | 'lineRule',
  ) => string | undefined;
};
type Tells = (place: Element | undefined) => string | undefined;
export function sizesIn(styles: Document | null): Sizes {
  const known = new Map(
    (styles ? all(styles, 'style') : []).map((one) => [own(one, 'styleId') ?? '', one]),
  );
  const byStyle = (tells: Tells, id: string | undefined, depth = 0): string | undefined => {
    const style = known.get(id ?? '');
    if (!style || depth > 10) return undefined;
    return tells(style) ?? byStyle(tells, valueOf(inside(style, 'basedOn')), depth + 1);
  };
  const normal = [...known].find(
    ([, one]) => own(one, 'default') === '1' && own(one, 'type') === 'paragraph',
  )?.[0];
  const byLine = (tells: Tells, line: Element | null) =>
    byStyle(tells, valueOf(inside(inside(line, 'pPr'), 'pStyle')) ?? normal);
  const inAll = (tells: Tells, name: string) => tells(styles ? all(styles, name)[0] : undefined);
  const size: Tells = (place) => valueOf(inside(inside(place, 'rPr'), 'sz'));
  return {
    letters: (run) => {
      const half =
        size(run) ??
        byStyle(size, valueOf(inside(inside(run, 'rPr'), 'rStyle'))) ??
        byLine(size, run.localName === 'p' ? run : around(run, 'p')) ??
        inAll(size, 'rPrDefault') ??
        '20';
      return Number(half) / 2;
    },
    space: (line, name) => {
      const space: Tells = (place) => own(inside(inside(place, 'pPr'), 'spacing'), name);
      return space(line) ?? byLine(space, line) ?? inAll(space, 'pPrDefault');
    },
  };
}

/** Has what is from one letter to another in runs of its own, and gives them. */
function runsAt(paragraph: Element, start: number, stop: number): Element[] {
  const runs = new Set<Element>();
  let at = 0;
  for (const { node, text, isFixed } of piecesOf(paragraph)) {
    const [from, to] = [at, at + text.length];
    at = to;
    const run = around(node, 'r');
    // What is in an equation looks as Word has it.
    if (run?.namespaceURI !== paragraph.namespaceURI || to <= start || from >= stop) continue;
    if (!isFixed) cut(node, Math.min(stop, to) - from, Math.max(start, from) - from);
    runs.add(around(node, 'r')!);
  }
  return [...runs];
}
/** Leaves these letters alone in their run, with one before it and one after it for the others. */
function cut(letters: Element, stop: number, start: number): void {
  const text = letters.textContent ?? '';
  const run = around(letters, 'r')!;
  const [before, after] = [text.slice(0, start), text.slice(stop)];
  const nodes = [...run.children].filter(({ localName }) => localName !== 'rPr');
  const at = nodes.indexOf(letters);
  const aside = (words: string, others: readonly Element[], isBefore: boolean) => {
    if (!words && !others.length) return;
    const other = run.cloneNode(false) as Element;
    const looks = inside(run, 'rPr');
    if (looks) putIn(other, [looks.cloneNode(true)]);
    const own = letters.cloneNode(false) as Element;
    own.textContent = words;
    const mine = words ? [own] : [];
    putIn(other, isBefore ? [...others, ...mine] : [...mine, ...others]);
    for (const one of mine) keepSpaces(one);
    run.parentNode!.insertBefore(other, isBefore ? run : run.nextSibling);
  };
  aside(before, nodes.slice(0, at), true);
  aside(after, nodes.slice(at + 1), false);
  letters.textContent = text.slice(start, stop);
  keepSpaces(letters);
}
const keepSpaces = (letters: Element) =>
  letters.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');

const ON = {};
const OFF = { val: '0' };
type Values = Readonly<Record<string, string>>;
/** How large the letters are to be, `less` than that when they were to grow; nothing when it was not asked. */
function nextSize({ size, larger }: WordLooksV1, was: number, less: number): number | undefined {
  const next = size ?? (larger === undefined ? undefined : Math.max(was + larger, 1));
  return next !== undefined && next > was ? Math.max(next - less, was) : next;
}
/** What is told of some words, each by its name; nothing of what was not asked. */
function toldOf(asked: WordLooksV1, was: number, less: number) {
  const { bold, italic, underline, color } = asked;
  const isOn = (one: boolean | undefined) =>
    one === undefined ? undefined : { ...(one ? ON : OFF) };
  const next = nextSize(asked, was, less);
  const half = next === undefined ? undefined : { val: String(Math.round(next * 2)) };
  return {
    b: isOn(bold),
    bCs: isOn(bold),
    i: isOn(italic),
    iCs: isOn(italic),
    u: underline === undefined ? undefined : { val: underline ? 'single' : 'none' },
    color: color === undefined ? undefined : { val: color ?? 'auto' },
    sz: half,
    szCs: half,
  } satisfies Record<string, Values | undefined>;
}
/** Tells how some words look. */
function write(looks: Element, asked: WordLooksV1, size: number, less = 0): void {
  for (const [name, values] of Object.entries(toldOf(asked, size, less)))
    if (values) tell(looks, name, values);
}
const isOfWords = ({ bold, italic, underline, size, larger, color }: WordLooksV1) =>
  [bold, italic, underline, size, larger, color].some((one) => one !== undefined);
const TWENTIETHS = 20;
/** Tells how a line goes in its page. */
function writeLine(
  paragraph: Element,
  { align, over, under, tall, isOnNewPage }: WordLooksV1,
): void {
  const looks = looksOf(paragraph);
  if (align) tell(looks, 'jc', { val: align });
  if (isOnNewPage !== undefined) tell(looks, 'pageBreakBefore', isOnNewPage ? ON : null);
  if (isOnNewPage === false) dropBreak(paragraph);
  const spaces = {
    ...(over !== undefined && { before: String(Math.round(over * TWENTIETHS)) }),
    ...(under !== undefined && { after: String(Math.round(under * TWENTIETHS)) }),
    ...(tall !== undefined && { line: String(Math.round(tall * 240)), lineRule: 'auto' }),
  };
  if (!Object.keys(spaces).length) return;
  const old = Object.fromEntries(
    [...(inside(looks, 'spacing')?.attributes ?? [])]
      // What Word works out by itself would be stronger.
      .filter(({ localName }) => !/Autospacing$|Lines$/u.test(localName))
      .map(({ localName, value }) => [localName, value]),
  );
  tell(looks, 'spacing', { ...old, ...spaces });
}
/** The end of a page that is right over a line, or at its start. */
function dropBreak(paragraph: Element): void {
  const isPage = (one: Element | undefined) => own(one, 'type') === 'page';
  const over = paragraph.previousElementSibling;
  const last = over ? all(over, 'br').reverse().find(isPage) : undefined;
  const isBare = over && !textOf(over).trim() && !drawnIn(over).length;
  if (last) {
    last.remove();
    if (isBare && !all(over, 'sectPr').length) over.remove();
  }
  const first = all(paragraph, 'br').find(isPage);
  if (first && !piecesOf(paragraph)[0]?.text.trim()) first.remove();
}
const isOfLine = ({ align, over, under, tall, isOnNewPage }: WordLooksV1) =>
  [align, over, under, tall, isOnNewPage].some((one) => one !== undefined);

/** Where some words are, whatever their capitals. */
function placesOf(text: string, words: string): (readonly [start: number, stop: number])[] {
  const [whole, wanted] = [text, words].map((one) => one.toLocaleLowerCase('pt-BR')) as [
    string,
    string,
  ];
  const places: [number, number][] = [];
  for (
    let at = whole.indexOf(wanted);
    at >= 0 && wanted;
    at = whole.indexOf(wanted, at + wanted.length)
  )
    places.push([at, at + wanted.length]);
  return places;
}
/** The number that Word draws looks as the end of its line. */
function markOf(paragraph: Element): Element {
  const line = looksOf(paragraph);
  if (!inside(line, 'rPr')) tell(line, 'rPr', {});
  return inside(line, 'rPr')!;
}
/** Whether all the letters are as large as it was asked: in a box of text, which does not grow with them, only as large
 * as they fit in it. */
export type Fit = 'all' | 'some' | 'none';
const HALF = 0.5;
type Place = {
  readonly paragraph: Element;
  readonly some: readonly (readonly [start: number, stop: number])[];
};
/** The two ways a box of text is written look the same. */
const both = (one: Place): Place[] =>
  bothOf(one.paragraph).map((paragraph) => ({ ...one, paragraph }));
/** Has the words of some lines look like this, all of them of one box of text or of none. */
function dressWords(
  places: readonly Place[],
  asked: WordLooksV1,
  isMarked: boolean,
  sizes: Sizes,
): Fit {
  const box = around(places[0]!.paragraph, 'txbxContent');
  const room = box && roomIn(box);
  const tall = () => (box && room ? tallOf(box, room.wide, sizes) : 0);
  // What was there is seen, whatever it seems to take.
  const most = Math.max(room?.tall ?? 0, tall());
  const letters = places
    .flatMap(both)
    .flatMap(({ paragraph, some }) => [
      ...some
        .flatMap(([start, stop]) => runsAt(paragraph, start, stop))
        .map((run) => ({ looks: looksOf(run), was: sizes.letters(run) })),
      ...(isMarked ? [{ looks: markOf(paragraph), was: sizes.letters(paragraph) }] : []),
    ]);
  const grown = Math.max(...letters.map(({ was }) => (nextSize(asked, was, 0) ?? was) - was));
  let less = 0;
  for (const { looks, was } of letters) write(looks, asked, was);
  while (less < grown && tall() > most) {
    less = Math.min(less + HALF, grown);
    for (const { looks, was } of letters) write(looks, asked, was, less);
  }
  if (!less) return 'all';
  return less < grown ? 'some' : 'none';
}
/** Has some lines look like this or, with `words`, only these ones in them; null when there was nothing to change. */
export function dress(
  lines: readonly Element[],
  asked: WordLooksV1,
  words: string | undefined,
  sizes: Sizes,
): Fit | null {
  const places = lines.flatMap((line): Place[] => {
    const text = textOf(line);
    const some = words === undefined ? [[0, text.length] as const] : placesOf(text, words);
    return some.length ? [{ paragraph: line, some }] : [];
  });
  if (!places.length) return null;
  if (isOfLine(asked))
    for (const { paragraph } of places.flatMap(both)) writeLine(paragraph, asked);
  if (!isOfWords(asked)) return 'all';
  const boxes = new Map<Element | null, Place[]>();
  for (const one of places) {
    const box = around(one.paragraph, 'txbxContent');
    boxes.set(box, [...(boxes.get(box) ?? []), one]);
  }
  const fits = new Set(
    [...boxes.values()].map((some) => dressWords(some, asked, words === undefined, sizes)),
  );
  return (['none', 'some'] as const).find((one) => fits.has(one)) ?? 'all';
}

/** The ways a list is marked, by the names Word gives them. */
const LISTS = {
  bullet: ['bullet', '•'],
  number: ['decimal', '%1.'],
  letter: ['lowerLetter', '%1)'],
} as const;
export type ListKind = keyof typeof LISTS;
/** What was written by hand to mark them: with what Word draws, they would be marked twice. */
const MARK = /^\s{0,9}(?:[-–—•*·]|\(?(?:\d{1,2}|[a-z])\s?[.)])\s{1,9}/iu;
/** Makes some lines a list that Word marks, or takes them out of theirs. */
export function enlist(
  lines: readonly Element[],
  kind: ListKind | null,
  numbering: Document | null,
): boolean {
  if (kind && !numbering) return false;
  const list = kind && newList(numbering!, kind);
  for (const paragraph of lines.flatMap(bothOf))
    if (list) putInList(paragraph, list);
    else takeFromList(paragraph);
  return true;
}
function putInList(paragraph: Element, list: string): void {
  const looks = looksOf(paragraph);
  tell(looks, 'numPr', {}, [
    made(looks, 'ilvl', { val: '0' }),
    made(looks, 'numId', { val: list }),
  ]);
  tell(looks, 'ind', { left: '720', hanging: '360' });
  const mark = MARK.exec(textOf(paragraph))?.[0];
  if (mark) replace(paragraph, { start: 0, stop: mark.length, put: '' });
}
function takeFromList(paragraph: Element): void {
  const looks = looksOf(paragraph);
  // A style may have a list of its own, which only stops when it is said to.
  const isByStyle = inside(looks, 'pStyle') !== undefined;
  tell(looks, 'numPr', isByStyle ? {} : null, [made(looks, 'numId', { val: '0' })]);
  tell(looks, 'ind', null);
}
/** A list that begins by itself, whatever others there are. */
function newList(numbering: Document, kind: ListKind): string {
  const root = numbering.documentElement;
  const next = (name: string, id: string) =>
    String(Math.max(0, ...all(numbering, name).map((one) => Number(own(one, id)))) + 1);
  const [shape, list] = [next('abstractNum', 'abstractNumId'), next('num', 'numId')];
  const [format, looks] = LISTS[kind];
  const level = made(root, 'lvl', { ilvl: '0' }, [
    made(root, 'start', { val: '1' }),
    made(root, 'numFmt', { val: format }),
    made(root, 'lvlText', { val: looks }),
    made(root, 'lvlJc', { val: 'left' }),
    made(root, 'pPr', {}, [made(root, 'ind', { left: '720', hanging: '360' })]),
  ]);
  const abstract = made(root, 'abstractNum', { abstractNumId: shape }, [
    made(root, 'multiLevelType', { val: 'singleLevel' }),
    level,
  ]);
  // All the shapes come before all the lists.
  root.insertBefore(abstract, all(numbering, 'num')[0] ?? null);
  const numbered = made(root, 'num', { numId: list }, [
    made(root, 'abstractNumId', { val: shape }),
  ]);
  const last = all(numbering, 'num').at(-1);
  root.insertBefore(numbered, last ? last.nextSibling : null);
  return list;
}
