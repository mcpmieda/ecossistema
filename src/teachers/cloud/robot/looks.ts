import { all, around, inside, made, own, putFirst, putIn, valueOf } from './nodes';
import { bothOf, piecesOf, replace, textOf } from './pages';

/*
 * How the words of a document look: of some lines, or only of some words in them. What was not asked for stays as it was,
 * and so does how the rest of the line looks.
 */
export type Looks = {
  readonly bold?: boolean;
  readonly italic?: boolean;
  readonly underline?: boolean;
  /** In points, or so many more than each word has. */
  readonly size?: number;
  readonly larger?: number;
  /** As in "FF0000"; null is the one of the document. */
  readonly color?: string | null;
  readonly align?: 'left' | 'center' | 'right' | 'both';
  /** In points, over and under the line; and how many times as tall as its letters it is. */
  readonly over?: number;
  readonly under?: number;
  readonly tall?: number;
  /** It begins on another page. */
  readonly isOnNewPage?: boolean;
};

/** In the order Word asks for, which it takes for broken when it is another. */
const OF_WORDS = (
  'rStyle rFonts b bCs i iCs caps smallCaps strike dstrike outline shadow emboss imprint noProof snapToGrid vanish ' +
  'webHidden color spacing w kern position sz szCs highlight u effect bdr shd fitText vertAlign rtl cs em lang'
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

/** How large the letters are when a run does not say it: by its style, by the one of its line, or in all of the file. */
export type Sizes = (runOrLine: Element) => number;
export function sizesIn(styles: Document | null): Sizes {
  const known = new Map(
    (styles ? all(styles, 'style') : []).map((one) => [own(one, 'styleId') ?? '', one]),
  );
  const sizeIn = (place: Element | undefined) => valueOf(inside(inside(place, 'rPr'), 'sz'));
  const sizeBy = (id: string | undefined, depth = 0): string | undefined => {
    const style = known.get(id ?? '');
    if (!style || depth > 10) return undefined;
    return sizeIn(style) ?? sizeBy(valueOf(inside(style, 'basedOn')), depth + 1);
  };
  const first = styles ? all(styles, 'rPrDefault')[0] : undefined;
  const normal = [...known].find(
    ([, one]) => own(one, 'default') === '1' && own(one, 'type') === 'paragraph',
  )?.[0];
  return (run) => {
    const line = run.localName === 'p' ? run : around(run, 'p');
    const half =
      sizeIn(run) ??
      sizeBy(valueOf(inside(inside(run, 'rPr'), 'rStyle'))) ??
      sizeBy(valueOf(inside(inside(line, 'pPr'), 'pStyle')) ?? normal) ??
      sizeIn(first) ??
      '20';
    return Number(half) / 2;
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
    if (!run || to <= start || from >= stop) continue;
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
/** Tells how some words look. */
function write(looks: Element, asked: Looks, size: number): void {
  const { bold, italic, underline, color, larger } = asked;
  if (bold !== undefined) for (const name of ['b', 'bCs']) tell(looks, name, bold ? ON : OFF);
  if (italic !== undefined) for (const name of ['i', 'iCs']) tell(looks, name, italic ? ON : OFF);
  if (underline !== undefined) tell(looks, 'u', { val: underline ? 'single' : 'none' });
  if (color !== undefined) tell(looks, 'color', { val: color ?? 'auto' });
  const next = asked.size ?? (larger === undefined ? undefined : Math.max(size + larger, 1));
  if (next !== undefined)
    for (const name of ['sz', 'szCs']) tell(looks, name, { val: String(Math.round(next * 2)) });
}
const isOfWords = ({ bold, italic, underline, size, larger, color }: Looks) =>
  [bold, italic, underline, size, larger, color].some((one) => one !== undefined);
const TWENTIETHS = 20;
/** Tells how a line goes in its page. */
function writeLine(paragraph: Element, { align, over, under, tall, isOnNewPage }: Looks): void {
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
  const last = over ? all(over, 'br').filter(isPage).at(-1) : undefined;
  const isBare = over && !textOf(over).trim();
  if (last) {
    last.remove();
    if (isBare && !all(over, 'sectPr').length) over.remove();
  }
  const first = all(paragraph, 'br').find(isPage);
  if (first && !piecesOf(paragraph)[0]?.text.trim()) first.remove();
}
const isOfLine = ({ align, over, under, tall, isOnNewPage }: Looks) =>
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
/** Has some lines look like this or, with `words`, only these ones in them; whether there was something to change. */
export function dress(
  lines: readonly Element[],
  asked: Looks,
  words: string | undefined,
  sizes: Sizes,
): boolean {
  let isDone = false;
  for (const paragraph of lines.flatMap(bothOf)) {
    const text = textOf(paragraph);
    const places = words === undefined ? [[0, text.length] as const] : placesOf(text, words);
    if (!places.length) continue;
    isDone = true;
    if (isOfLine(asked)) writeLine(paragraph, asked);
    if (!isOfWords(asked)) continue;
    for (const [start, stop] of places)
      for (const run of runsAt(paragraph, start, stop)) write(looksOf(run), asked, sizes(run));
    // The number that Word draws looks as the end of its line.
    if (words === undefined) {
      const mark = looksOf(paragraph);
      if (!inside(mark, 'rPr')) tell(mark, 'rPr', {});
      write(inside(mark, 'rPr')!, asked, sizes(paragraph));
    }
  }
  return isDone;
}

/** The ways a list is marked, by the names Word gives them. */
const LISTS = {
  bullet: ['bullet', '•'],
  number: ['decimal', '%1.'],
  letter: ['lowerLetter', '%1)'],
} as const;
export type ListKind = keyof typeof LISTS;
/** What was written by hand to mark them: with what Word draws, they would be marked twice. */
const MARK = /^\s*(?:[-–—•*·]|\(?\s*(?:\d{1,2}|[a-z])\s*[.)])\s+/iu;
/** Makes some lines a list that Word marks, or takes them out of theirs. */
export function enlist(
  lines: readonly Element[],
  kind: ListKind | null,
  numbering: Document | null,
): boolean {
  if (kind && !numbering) return false;
  const list = kind && newList(numbering!, kind);
  for (const paragraph of lines.flatMap(bothOf)) {
    const looks = looksOf(paragraph);
    const number = list
      ? [made(looks, 'ilvl', { val: '0' }), made(looks, 'numId', { val: list })]
      : [];
    const isByStyle = inside(looks, 'pStyle') !== undefined;
    const none = isByStyle ? [made(looks, 'numId', { val: '0' })] : [];
    tell(looks, 'numPr', list || isByStyle ? {} : null, list ? number : none);
    tell(looks, 'ind', list ? { left: '720', hanging: '360' } : null);
    const mark = MARK.exec(textOf(paragraph))?.[0];
    if (list && mark) replace(paragraph, { start: 0, stop: mark.length, put: '' });
  }
  return true;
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
