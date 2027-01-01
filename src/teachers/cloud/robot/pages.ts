import type { CloudEditV1 } from '../../../../shared/teachers/cloud-v1';
import { filesIn } from '../../home/papers/zip';
import { withParts } from './zip-write';

/*
 * What is written in a Word document or in the slides of a presentation, paragraph by paragraph, and the same file
 * with some of it changed. Only the letters that change are touched: the ones around them keep how they look.
 */
export type Line = readonly [at: string, text: string];
type Page = { name: string; xml: Document; paragraphs: Element[] };

const DECLARED = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
/** What was taken away, and what is written again for older programs. */
const ASIDE = 'del, moveFrom, Fallback';
const SLIDE = /^ppt\/slides\/slide(\d+)\.xml$/u;
const WORD = /^word\/document\d*\.xml$/u;

async function pagesOf(file: ArrayBuffer): Promise<Page[]> {
  const inside = filesIn(file);
  const number = (name: string) => Number(SLIDE.exec(name)?.[1] ?? 0);
  const wanted = inside
    .filter(({ name }) => WORD.test(name) || SLIDE.test(name))
    .sort((a, b) => number(a.name) - number(b.name));
  return Promise.all(
    wanted.map(async ({ name, text }) => {
      const xml = new DOMParser().parseFromString(await text(), 'application/xml');
      const paragraphs = [...xml.getElementsByTagNameNS('*', 'p')].filter(
        (one) => !one.closest(ASIDE),
      );
      return { name, xml, paragraphs };
    }),
  );
}
/** What a paragraph is made of: its letters, and the tabs and breaks between them. */
type Piece = { node: Element; text: string; isFixed: boolean };
const FIXED: Readonly<Record<string, string>> = { tab: '\t', br: ' ', cr: ' ' };
function piecesOf(paragraph: Element): Piece[] {
  return [...paragraph.getElementsByTagName('*')].flatMap((node): Piece[] => {
    // A box of text inside it has paragraphs of its own.
    if (paragraphOf(node) !== paragraph || node.closest(ASIDE)) return [];
    if (node.localName === 't') return [{ node, text: node.textContent ?? '', isFixed: false }];
    const text = FIXED[node.localName];
    return text && node.parentElement?.localName === 'r' ? [{ node, text, isFixed: true }] : [];
  });
}
const paragraphOf = (node: Element): Element | null => {
  let above = node.parentElement;
  while (above && above.localName !== 'p') above = above.parentElement;
  return above;
};
const textOf = (paragraph: Element) =>
  piecesOf(paragraph)
    .map(({ text }) => text)
    .join('');
/** '12' in a document, '3.2' in a slide. */
const placeOf = (pages: readonly Page[], page: number, paragraph: number) =>
  SLIDE.test(pages[page]!.name) ? `${page + 1}.${paragraph + 1}` : String(paragraph + 1);

export async function linesOfPages(file: ArrayBuffer): Promise<Line[]> {
  const pages = await pagesOf(file);
  return pages.flatMap(({ paragraphs }, page) =>
    paragraphs.flatMap((paragraph, index): Line[] => {
      const text = textOf(paragraph);
      return text.trim() ? [[placeOf(pages, page, index), text]] : [];
    }),
  );
}

const flat = (text: string) => text.replace(/\s*\n\s*/gu, ' ');
/** Puts a text in the place of another, changing only what is between what both begin and end with. */
function rewrite(paragraph: Element, next: string): void {
  const pieces = piecesOf(paragraph);
  const before = pieces.map(({ text }) => text).join('');
  const after = flat(next);
  if (before === after) return;
  const letters = pieces.filter(({ isFixed }) => !isFixed);
  if (!letters.length) {
    paragraph.appendChild(runLike(paragraph, null, after));
    return;
  }
  let start = 0;
  while (start < Math.min(before.length, after.length) && before[start] === after[start])
    start += 1;
  let end = 0;
  while (
    end < Math.min(before.length, after.length) - start &&
    before[before.length - 1 - end] === after[after.length - 1 - end]
  )
    end += 1;
  const stop = before.length - end;
  let put: string | null = after.slice(start, after.length - end);
  let at = 0;
  for (const [index, piece] of pieces.entries()) {
    const [from, to] = [at, at + piece.text.length];
    at = to;
    const isLast = !pieces.slice(index + 1).some(({ isFixed }) => !isFixed);
    // What only goes in goes with the letters before it.
    const isHere = from < stop && to > start;
    const isWhere = put !== null && !piece.isFixed && (to > start || (to === start && start === stop) || isLast);
    if (!isHere && !isWhere) continue;
    if (piece.isFixed) {
      piece.node.remove();
      continue;
    }
    const left = piece.text.slice(0, Math.max(0, start - from));
    const right = piece.text.slice(Math.max(0, stop - from));
    piece.node.textContent = left + (isWhere ? put! : '') + (stop - from < 0 ? '' : right);
    // Word takes away the spaces at the ends of what does not say that they count.
    if (piece.node.namespaceURI?.includes('wordprocessingml'))
      piece.node.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');
    if (isWhere) put = null;
  }
}
/** Letters that look as the others of a paragraph. */
function runLike(paragraph: Element, like: Element | null, text: string): Element {
  const { ownerDocument: xml, namespaceURI: space, prefix } = paragraph;
  const make = (name: string) => xml.createElementNS(space, prefix ? `${prefix}:${name}` : name);
  const run = make('r');
  const looks = like && [...like.children].find(({ localName }) => localName === 'rPr');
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
  const next = paragraph.cloneNode(false) as Element;
  // The mark that tells one paragraph from another is of that one.
  for (const { name } of [...next.attributes]) if (/paraId|textId/u.test(name)) next.removeAttribute(name);
  const looks = [...paragraph.children].find(({ localName }) => localName === 'pPr');
  if (looks) {
    const own = looks.cloneNode(true) as Element;
    for (const section of [...own.getElementsByTagNameNS('*', 'sectPr')]) section.remove();
    next.appendChild(own);
  }
  const like = [...paragraph.getElementsByTagNameNS('*', 'r')].at(-1) ?? null;
  next.appendChild(runLike(next, like, flat(text)));
  paragraph.parentNode!.insertBefore(next, paragraph.nextSibling);
  return next;
}
/** A cell of a table, and a place of the document that says how its pages are, keep a paragraph, without a word. */
const mustStay = (paragraph: Element) =>
  paragraph.getElementsByTagNameNS('*', 'sectPr').length > 0 ||
  ![...(paragraph.parentElement?.children ?? [])].some(
    (other) => other !== paragraph && other.localName === 'p',
  );

/** The file with these paragraphs changed; null when one of them is not there. */
export async function editPages(
  file: ArrayBuffer,
  edits: readonly CloudEditV1[],
): Promise<Blob | null> {
  const pages = await pagesOf(file);
  const places = new Map(
    pages.flatMap(({ paragraphs }, page) =>
      paragraphs.map(
        (paragraph, index) => [placeOf(pages, page, index), { paragraph, page }] as const,
      ),
    ),
  );
  if (!edits.every(({ at }) => places.has(at))) return null;
  const touched = new Set<number>();
  /** The last one put under each: the next goes under it. */
  const last = new Map<string, Element>();
  const gone: Element[] = [];
  for (const { at, text, after } of edits) {
    const { paragraph, page } = places.get(at)!;
    touched.add(page);
    if (after) last.set(at, under(last.get(at) ?? paragraph, text ?? ''));
    else if (text === null) gone.push(paragraph);
    else rewrite(paragraph, text);
  }
  for (const paragraph of gone) {
    if (mustStay(paragraph)) rewrite(paragraph, '');
    else paragraph.remove();
  }
  const changed = new Map(
    [...touched].map((page) => {
      const { name, xml } = pages[page]!;
      const text = new XMLSerializer().serializeToString(xml);
      return [name, text.startsWith('<?xml') ? text : DECLARED + text] as const;
    }),
  );
  return withParts(file, changed);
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
  const whole = text.replace(/(<w:body>)[\s\S]*?(<w:sectPr)/u, (_, open: string, end: string) => open + body + end);
  return withParts(blank, new Map([[name, whole]]));
}
