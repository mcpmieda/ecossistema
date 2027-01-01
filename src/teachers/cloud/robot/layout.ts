import { Blocks } from './blocks';
import type { Question } from './exam';
import { sectionOf, wideOf } from './figures';
import { all, inside, made, own, putAfter, putBefore, withoutIds } from './nodes';
import { textOf } from './pages';
import { figuresIn, fitFigure } from './pictures';
import type { Open } from './settling';
import { fitTable } from './tables';
import { looksOf, tell } from './looks';
import { lift } from './lifting';

/*
 * How much room an exam has: the lines to write on under a question, one or two columns, and the edges of the pages.
 */
/** Only a line to write on, and no word. */
const isLine = (blocks: Blocks, one: Element) =>
  one.localName === 'p' && blocks.isToAnswer(one) && !/[\p{L}\d]/u.test(textOf(one));
/** One as wide as the words, whatever the letters are: a tab that goes to the end of the line, and is drawn. */
function freshLine(like: Element, section: Element | undefined): Element {
  const line = made(like, 'p', {}, [made(like, 'r', {}, [made(like, 'tab')])]);
  const pos = String(Math.round(wideOf(section)));
  tell(looksOf(line), 'tabs', {}, [made(like, 'tab', { val: 'right', leader: 'underscore', pos })]);
  return line;
}
const copyOf = (line: Element): Element => {
  const copy = withoutIds(line.cloneNode(true) as Element);
  all(copy, 'sectPr').forEach((one) => one.remove());
  return copy;
};
/** So many more lines to write on under a question, or so many fewer. */
export function ruleUnder(
  { xml, paragraphs, marks, exam }: Open,
  question: Question,
  more: number,
): void {
  const blocks = new Blocks(paragraphs, marks);
  const wordsOf = (block: Element) => (block.localName === 'p' ? [block] : all(block, 'p'));
  const linesOf = (one: Question) =>
    one.blocks.flatMap(wordsOf).filter((each) => isLine(blocks, each));
  const lines = linesOf(question);
  const gone = more < 0 ? lines.slice(Math.max(lines.length + more, 0)) : [];
  if (gone.length) lift(gone);
  if (more <= 0) return;
  // As the ones it has or, without any, as the ones of another question.
  const like = lines.at(-1) ?? exam.flat().flatMap(linesOf)[0];
  const end = question.blocks.at(-1)!;
  // Between the rows of a table there is no line: it goes in the last cell.
  const last = lines.at(-1) ?? (end.localName === 'tr' ? wordsOf(end).at(-1)! : end);
  const section = sectionOf(xml, last);
  const fresh = Array.from({ length: more }, () =>
    like ? copyOf(like) : freshLine(question.start, section),
  );
  putAfter(last, fresh);
}

const sectionsOf = (xml: Document) => all(xml, 'sectPr');
/** In the order Word asks for. */
const OF_SECTION = (
  'headerReference footerReference footnotePr endnotePr type pgSz pgMar paperSrc pgBorders lnNumType pgNumType cols ' +
  'formProt vAlign noEndnote titlePg textDirection bidi rtlGutter docGrid printerSettings sectPrChange'
).split(' ');
function tellSection(
  section: Element,
  name: string,
  values: Readonly<Record<string, string>>,
): void {
  const old = inside(section, name);
  if (old && name !== 'cols') {
    for (const [key, value] of Object.entries(values))
      old.setAttributeNS(old.namespaceURI, old.prefix ? `${old.prefix}:${key}` : key, value);
    return;
  }
  old?.remove();
  const place = OF_SECTION.indexOf(name);
  const next = [...section.children].find(({ localName }) => OF_SECTION.indexOf(localName) > place);
  section.insertBefore(made(section, name, values), next ?? null);
}
const columnsOf = (section: Element) => Number(own(inside(section, 'cols'), 'num') ?? 1);
/** What is right in the document, and not in a table of it, that has this. */
const wholeOf = (node: Element): Element => {
  let whole = node;
  while (whole.parentElement && whole.parentElement.localName !== 'body')
    whole = whole.parentElement;
  return whole;
};
/** The questions in so many columns, and what is over them as it was; false when there is no page to change. */
export function column(xml: Document, question: Element | undefined, many: number): boolean {
  const first = question && wholeOf(question);
  const last = sectionsOf(xml).at(-1);
  if (!last) return false;
  const values = { num: String(many), space: '708' };
  const start = first && sectionOf(xml, first);
  // To one of them again, it is so everywhere.
  const own = sectionsOf(xml).slice(start && many > 1 ? sectionsOf(xml).indexOf(start) : 0);
  const over = first && start && many > 1 && columnsOf(start) < 2 ? overOf(first, start) : [];
  if (over.some((one) => textOf(one).trim() || all(one, 'drawing').length)) {
    // A section is told of at its end: in a paragraph of its own, right over the first question.
    const before = start!.cloneNode(true) as Element;
    const looks = made(first!, 'pPr', {}, [
      made(first!, 'spacing', { before: '0', after: '0', line: '20', lineRule: 'exact' }),
      before,
    ]);
    putBefore(first!, [made(first!, 'p', {}, [looks])]);
    tellSection(start!, 'type', { val: 'continuous' });
    // It is of the first page only once.
    for (const name of ['titlePg', 'pgNumType']) inside(start!, name)?.remove();
  }
  for (const section of own) tellSection(section, 'cols', values);
  fit(xml);
  return true;
}
/** What is wider than its page, or than its column, by now. */
function fit(xml: Document): void {
  for (const table of all(xml, 'tbl'))
    if (table.parentElement?.localName === 'body') fitTable(table, wideOf(sectionOf(xml, table)));
  for (const figure of figuresIn(xml)) fitFigure(figure, sectionOf(xml, figure));
}
/** What is beside the first question and over it, from where its section begins. */
function overOf(first: Element, start: Element): Element[] {
  const over: Element[] = [];
  for (let one = first.previousElementSibling; one; one = one.previousElementSibling) {
    if (all(one, 'sectPr').some((section) => section !== start)) break;
    over.push(one);
  }
  return over;
}

export type Edges = Partial<Readonly<Record<'top' | 'right' | 'bottom' | 'left', number>>>;
const MM = 1440 / 25.4;
/** How far from the edges of the paper the words are, in millimetres: only the ones that were said. */
export function edge(xml: Document, edges: Edges): boolean {
  const values = Object.fromEntries(
    Object.entries(edges).map(([side, mm]) => [side, String(Math.round(mm * MM))]),
  );
  for (const section of sectionsOf(xml)) tellSection(section, 'pgMar', values);
  fit(xml);
  return sectionsOf(xml).length > 0;
}
