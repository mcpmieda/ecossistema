import type { CloudEditV1 } from '../../../../shared/teachers/cloud-v1';
import { filesIn } from '../../home/papers/zip';
import { all, around, inside, withoutIds } from './nodes';
import { marksOf } from './numbering';
import { withParts } from './zip-write';

/*
 * What is written in a Word document or in the slides of a presentation, paragraph by paragraph, and the same file
 * with some of it changed. Only the letters that change are touched: the ones around them keep how they look.
 */
/** `mark`: the number Word draws before it, which is not written in it. */
export type Line = readonly [at: string, text: string, mark?: string];
export type Page = { name: string; xml: Document; paragraphs: Element[] };

const DECLARED = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
/** What was taken away, and what is written again for older programs. */
const ASIDE = new Set(['del', 'moveFrom', 'Fallback']);
const SLIDE = /^ppt\/slides\/slide(\d+)\.xml$/u;
const WORD = /^word\/document\d*\.xml$/u;
/** What is drawn at the top, or at the foot, of every page of a document. */
export const HEADS = /^word\/(header|footer)(\d*)\.xml$/u;

const openedIn = async (one: { text: () => Promise<string> }) =>
  new DOMParser().parseFromString(await one.text(), 'application/xml');
/** In their order, without what was taken away. */
export const paragraphsOf = (xml: Document) =>
  all(xml, 'p').filter((paragraph) => !around(paragraph, ...ASIDE));
export async function pagesOf(file: ArrayBuffer, way?: RegExp): Promise<Page[]> {
  const parts = filesIn(file);
  const number = (name: string) => Number(SLIDE.exec(name)?.[1] ?? 0);
  const wanted = parts
    .filter(({ name }) => way?.test(name) ?? (WORD.test(name) || SLIDE.test(name)))
    .sort((a, b) => number(a.name) - number(b.name));
  return Promise.all(
    wanted.map(async (one) => {
      const xml = await openedIn(one);
      return { name: one.name, xml, paragraphs: paragraphsOf(xml) };
    }),
  );
}
export const NUMBERING = 'word/numbering.xml';
/** How the lists of a document are numbered, when it has any. */
export async function listsOf(file: ArrayBuffer): Promise<Document | null> {
  const numbering = filesIn(file).find(({ name }) => name === NUMBERING);
  return numbering ? openedIn(numbering) : null;
}
/** Where the lists of a document are told of, for one that has none yet: with what links to it, and what it is. */
export async function freshNumbering(file: ArrayBuffer): Promise<Page[]> {
  const beside = await pagesOf(
    file,
    /^(?:\[Content_Types\]\.xml|word\/_rels\/document\.xml\.rels)$/u,
  );
  const [types, links] = [/^\[/u, /rels$/u].map((way) => beside.find(({ name }) => way.test(name)));
  if (!types || !links) return [];
  const put = (page: Page, name: string, values: Readonly<Record<string, string>>) => {
    const root = page.xml.documentElement;
    const node = page.xml.createElementNS(root.namespaceURI, name);
    for (const [key, value] of Object.entries(values)) node.setAttribute(key, value);
    root.appendChild(node);
  };
  put(types, 'Override', {
    PartName: `/${NUMBERING}`,
    ContentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml',
  });
  const ids = new Set(all(links.xml, 'Relationship').map((one) => one.getAttribute('Id')));
  let nth = ids.size + 1;
  while (ids.has(`rId${nth}`)) nth += 1;
  put(links, 'Relationship', {
    Id: `rId${nth}`,
    Type: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering',
    Target: 'numbering.xml',
  });
  const xml = new DOMParser().parseFromString(
    '<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"/>',
    'application/xml',
  );
  return [types, links, { name: NUMBERING, xml, paragraphs: [] }];
}
/** What a paragraph is made of: its letters, and the tabs and breaks between them. */
type Piece = { node: Element; text: string; isFixed: boolean };
const FIXED: Readonly<Record<string, string>> = { tab: '\t', br: ' ', cr: ' ' };
/** What has none of them: a box of text inside it has paragraphs of its own, and the rest tells how it looks. */
const WORDLESS = new Set([...ASIDE, 'p', 'pPr', 'rPr']);
export function piecesOf(place: Element, pieces: Piece[] = []): Piece[] {
  for (let node = place.firstElementChild; node; node = node.nextElementSibling) {
    const { localName } = node;
    const text = place.localName === 'r' ? FIXED[localName] : undefined;
    if (localName === 't')
      pieces.push({ node, text: node.textContent ?? '', isFixed: isOfEquation(node) });
    else if (text) pieces.push({ node, text, isFixed: true });
    else if (!WORDLESS.has(localName)) piecesOf(node, pieces);
  }
  return pieces;
}
/** What is in an equation is not words: taken apart, it would not be one any more. */
const isOfEquation = (node: Element) => node.namespaceURI?.endsWith('/math') === true;
export const textOf = (paragraph: Element) =>
  piecesOf(paragraph)
    .map(({ text }) => text)
    .join('');
/** '12' in a document, 'header1.2' at the top of its pages, '3.2' in a slide. */
const placeOf = (pages: readonly Page[], page: number, paragraph: number) => {
  const { name } = pages[page]!;
  const [, where, number] = HEADS.exec(name) ?? [];
  if (where) return `${where}${number}.${paragraph + 1}`;
  return SLIDE.test(name) ? `${page + 1}.${paragraph + 1}` : String(paragraph + 1);
};

/** What is written in some paragraphs, with the numbers Word draws before them. */
export const linesIn = (
  paragraphs: readonly Element[],
  marks: readonly string[],
  placeAt: (index: number) => string,
): Line[] =>
  paragraphs.flatMap((paragraph, index): Line[] => {
    const text = textOf(paragraph);
    if (!text.trim()) return [];
    return [marks[index] ? [placeAt(index), text, marks[index]] : [placeAt(index), text]];
  });
export async function linesOfPages(file: ArrayBuffer): Promise<Line[]> {
  const pages = await pagesOf(file);
  const lists = await listsOf(file);
  return pages.flatMap(({ paragraphs }, page) =>
    linesIn(paragraphs, lists ? marksOf(paragraphs, lists) : [], (index) =>
      placeOf(pages, page, index),
    ),
  );
}

/** What is written at the top and at the foot of every page, which is not among the lines of the document. */
export async function linesOfHeads(file: ArrayBuffer): Promise<Line[]> {
  const pages = await pagesOf(file, HEADS);
  return pages.flatMap(({ paragraphs }, page) =>
    linesIn(paragraphs, [], (index) => placeOf(pages, page, index)),
  );
}

const flat = (text: string) => {
  const lines = text.split('\n');
  if (lines.length === 1) return text;
  return lines
    .map((line) => line.trim())
    .filter(Boolean)
    .join(' ');
};
/** From where to where, in the letters of before, something else is now. */
export type Change = { start: number; stop: number; put: string };
/** More words than these in a paragraph, and it is changed as a whole. */
const WORDS = 1200;
/** How many words each pair of endings of the two texts has in common. */
function inCommon(old: readonly string[], next: readonly string[]): readonly Uint16Array[] {
  const common = Array.from({ length: old.length + 1 }, () => new Uint16Array(next.length + 1));
  for (let i = old.length - 1; i >= 0; i -= 1)
    for (let j = next.length - 1; j >= 0; j -= 1)
      common[i]![j] =
        old[i] === next[j]
          ? common[i + 1]![j + 1]! + 1
          : Math.max(common[i + 1]![j]!, common[i]![j + 1]!);
  return common;
}
/** What changed from one text to the other, word by word. */
export function changesBetween(before: string, after: string): Change[] {
  const [old, next] = [before, after].map((text) => text.split(/(\s+)/u)) as [string[], string[]];
  if (Math.max(old.length, next.length) > WORDS)
    return [{ start: 0, stop: before.length, put: after }];
  const common = inCommon(old, next);
  const changes: Change[] = [];
  let [i, j, at] = [0, 0, 0];
  let isSame = true;
  while (i < old.length || j < next.length) {
    const [was, now] = [old[i], next[j]];
    if (was === now) {
      isSame = true;
      at += was!.length;
      i += 1;
      j += 1;
      continue;
    }
    if (isSame) changes.push({ start: at, stop: at, put: '' });
    isSame = false;
    const open = changes.at(-1)!;
    // Past the end of one of them, all that is left is of the other.
    const goes =
      now === undefined || (was !== undefined && common[i + 1]![j]! >= common[i]![j + 1]!);
    if (goes) {
      at += was!.length;
      open.stop = at;
      i += 1;
    } else {
      open.put += now;
      j += 1;
    }
  }
  return changes;
}
/** Puts a text in the place of another, and only the words that changed are others; false when one of them is of an
 * equation. */
export function rewrite(paragraph: Element, next: string): boolean {
  const before = textOf(paragraph);
  const after = flat(next);
  if (!piecesOf(paragraph).some(({ isFixed }) => !isFixed)) {
    if (after) paragraph.appendChild(runLike(paragraph, null, after));
    return true;
  }
  const changes = changesBetween(before, after);
  let at = 0;
  for (const { node, text } of piecesOf(paragraph)) {
    const [from, to] = [at, at + text.length];
    at = to;
    if (isOfEquation(node) && changes.some(({ start, stop }) => start < to && stop > from))
      return false;
  }
  // From the last one, so that the places of the others stay where they are.
  for (const change of changes.reverse()) replace(paragraph, change);
  return true;
}
export function replace(paragraph: Element, { start, stop, put }: Change): void {
  let at = 0;
  const pieces = piecesOf(paragraph).map((piece) => {
    const from = at;
    at += piece.text.length;
    return { ...piece, from, to: at };
  });
  const letters = pieces.filter(({ isFixed }) => !isFixed);
  // What only goes in goes with the letters before it.
  const where =
    letters.find(({ from, to }) => start < to && start >= from && stop > start) ??
    [...letters].reverse().find(({ from }) => from <= start) ??
    letters[0]!;
  for (const piece of pieces) {
    const isCut = piece.from < stop && piece.to > start;
    if (piece.isFixed) {
      if (isCut) piece.node.remove();
      continue;
    }
    if (!isCut && piece !== where) continue;
    const [left, right] = [start - piece.from, stop - piece.from].map((cut) =>
      Math.min(Math.max(cut, 0), piece.text.length),
    ) as [number, number];
    piece.node.textContent =
      piece.text.slice(0, left) + (piece === where ? put : '') + piece.text.slice(right);
    // Word takes away the spaces at the ends of what does not say that they count.
    if (piece.node.namespaceURI?.includes('wordprocessingml'))
      piece.node.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');
  }
}
/** Letters that look as the others of a paragraph. */
function runLike(paragraph: Element, like: Element | null, text: string): Element {
  const { ownerDocument: xml, namespaceURI: space, prefix } = paragraph;
  const make = (name: string) => xml.createElementNS(space, prefix ? `${prefix}:${name}` : name);
  const run = make('r');
  const looks = inside(like, 'rPr');
  if (looks) run.appendChild(looks.cloneNode(true));
  const letters = make('t');
  letters.textContent = text;
  if (space?.includes('wordprocessingml'))
    letters.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');
  run.appendChild(letters);
  return run;
}
/** A paragraph that looks as another one, under it. */
function under(paragraph: Element, text: string): Element {
  const next = withoutIds(paragraph.cloneNode(false) as Element);
  const looks = inside(paragraph, 'pPr');
  if (looks) {
    const own = looks.cloneNode(true) as Element;
    all(own, 'sectPr').forEach((section) => section.remove());
    next.appendChild(own);
  }
  const like = all(paragraph, 'r').at(-1) ?? null;
  next.appendChild(runLike(next, like, flat(text)));
  paragraph.parentNode!.insertBefore(next, paragraph.nextSibling);
  return next;
}
/** A paragraph and, in a box of text, the same one as it is written again for older programs: both are to say the same. */
export function bothOf(paragraph: Element): Element[] {
  const box = around(paragraph, 'Choice');
  const [one, other] = [box, inside(box?.parentElement, 'Fallback')].map((way) =>
    way ? all(way, 'p') : [],
  ) as [Element[], Element[]];
  return one.length && one.length === other.length
    ? [paragraph, other[one.indexOf(paragraph)]!]
    : [paragraph];
}
type Box = readonly [one: Element, other: Element];
const shapeOf = (box: Element) =>
  [
    all(box, 'p').length,
    all(box, 'tc').length,
    ...all(box, 't').map((one) => one.textContent),
  ].join('|');
const isAlike = ([one, other]: Box) => shapeOf(one) === shapeOf(other);
/** The boxes of text that say the same in the two ways they are written. */
export const boxesIn = (xml: Document): Box[] =>
  all(xml, 'AlternateContent').flatMap((both) => {
    const [one, other] = ['Choice', 'Fallback'].map((name) => {
      const way = inside(both, name);
      return way ? all(way, 'txbxContent') : [];
    }) as [Element[], Element[]];
    const pairs = one.map((box, nth) => [box, other[nth]!] as const);
    return one.length === other.length ? pairs.filter(isAlike) : [];
  });
/** Has them say the same again, after something went in or out of one of them. */
export function pairUp(boxes: readonly Box[]): void {
  for (const box of boxes.filter((each) => !isAlike(each))) {
    const [one, other] = box;
    [...other.children].forEach((old) => old.remove());
    for (const next of one.children) other.appendChild(withoutIds(next.cloneNode(true) as Element));
  }
}
/** A cell of a table, and a place of the document that says how its pages are, keep a paragraph, without a word. */
const mustStay = (paragraph: Element) =>
  all(paragraph, 'sectPr').length > 0 ||
  ![...(paragraph.parentElement?.children ?? [])].some(
    (other) => other !== paragraph && other.localName === 'p',
  );

export type PageProblem = 'gone' | 'equation';
/** The paragraphs of a file by the places they have: '12', 'header1.2'. */
export const placesOf = (pages: readonly Page[]): Map<string, Element> =>
  new Map(
    pages.flatMap(({ paragraphs }, page) =>
      paragraphs.map((paragraph, index) => [placeOf(pages, page, index), paragraph] as const),
    ),
  );
/** Whether it is a place at the top or at the foot of the pages. */
export const isOfHead = (at: string) => /^(?:head|foot)er/u.test(at);
/** Puts some lines under one, each called by it: '12+1' is the first under '12'. */
function writeUnder(places: Map<string, Element>, at: string, lines: readonly string[]): void {
  const own = places.get(at)!;
  for (const one of bothOf(own)) {
    let last = one;
    for (const [nth, text] of lines.entries()) {
      last = under(last, text);
      const name = `${at}+${nth + 1}`;
      if (one === own && !places.has(name)) places.set(name, last);
    }
  }
}
/** Has a line say this or, with null, go out, unless its place keeps one; whether it could be. */
function writeOver(paragraph: Element, text: string | null): boolean {
  if (text !== null || mustStay(paragraph)) return rewrite(paragraph, text ?? '');
  paragraph.remove();
  return true;
}
/** Changes these paragraphs, or tells what does not let them be: one is not there, or it is an equation. */
export function writeIn(
  places: Map<string, Element>,
  edits: readonly CloudEditV1[],
): PageProblem | null {
  if (!edits.every(({ at }) => places.get(at)?.isConnected)) return 'gone';
  const fresh = edits.filter(({ after }) => after);
  for (const at of new Set(fresh.map((one) => one.at)))
    writeUnder(
      places,
      at,
      fresh.filter((one) => one.at === at).map(({ text }) => text ?? ''),
    );
  const changed = edits.filter(({ after }) => !after);
  // What goes out is the last: whether its place keeps a line is of the ones that stay.
  const isDone = [
    ...changed.filter(({ text }) => text !== null),
    ...changed.filter(({ text }) => text === null),
  ].every(({ at, text }) => bothOf(places.get(at)!).every((one) => writeOver(one, text)));
  return isDone ? null : 'equation';
}
/** The file with these paragraphs changed. */
export async function editPages(
  file: ArrayBuffer,
  edits: readonly CloudEditV1[],
): Promise<Blob | PageProblem> {
  const heads = edits.some(({ at }) => isOfHead(at)) ? await pagesOf(file, HEADS) : [];
  const pages = [...(await pagesOf(file)), ...heads];
  const places = placesOf(pages);
  const changed = new Set(edits.map(({ at }) => places.get(at)?.ownerDocument));
  const problem = writeIn(places, edits);
  return (
    problem ??
    withPages(
      file,
      pages.filter(({ xml }) => changed.has(xml)),
    )
  );
}
/** The file with these of its pages as they are now, and without some of its parts. */
export function withPages(
  file: ArrayBuffer,
  pages: readonly Pick<Page, 'name' | 'xml'>[],
  gone: readonly string[] = [],
): Promise<Blob> {
  const changed = pages.map(({ name, xml }) => {
    const text = new XMLSerializer().serializeToString(xml);
    return [name, text.startsWith('<?xml') ? text : DECLARED + text] as const;
  });
  return withParts(file, new Map([...changed, ...gone.map((name) => [name, null] as const)]));
}

/** A new document with these lines: "# " begins a title, and "- " an item of a list. */
export async function documentOf(blank: ArrayBuffer, lines: readonly string[]): Promise<Blob> {
  const name = 'word/document.xml';
  const text = await filesIn(blank)
    .find((one) => one.name === name)!
    .text();
  const safe = (words: string) =>
    words.replace(/[&<>]/gu, (sign) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[sign]!);
  const body = lines
    .map((line) => {
      const [, mark, words] = /^(#{1,3} |- )?(.*)$/su.exec(line)!;
      const style = mark?.startsWith('#') ? `Heading${mark.length - 1}` : mark && 'ListBullet';
      const looks = style ? `<w:pPr><w:pStyle w:val="${style}"/></w:pPr>` : '';
      return `<w:p>${looks}<w:r><w:t xml:space="preserve">${safe(words!)}</w:t></w:r></w:p>`;
    })
    .join('');
  const whole = text.replace(
    /(<w:body>)[\s\S]*?(<w:sectPr)/u,
    (_, open: string, end: string) => open + body + end,
  );
  return withParts(blank, new Map([[name, whole]]));
}
