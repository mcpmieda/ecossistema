import { cellOf } from './cells';
import type { Grid } from './lists';
import { filesIn } from './zip';

/*
 * The tables and the lines of a Word document, read from the file itself.
 */
/** What was taken away, what is written again for older programs, and what has a place of its own. */
const ASIDE = new Set([
  'del',
  'moveFrom',
  'Fallback',
  'txbxContent',
  'tbl',
  'pPr',
  'rPr',
  'instrText',
]);
const BREAKS: Readonly<Record<string, string>> = { tab: '\t', br: ' ', cr: ' ', p: ' ' };
/** What only goes around a line or a cell: a field to be filled in, or what somebody put in. */
const AROUND = new Set(['sdt', 'sdtContent', 'customXml', 'ins', 'moveTo']);
const childrenOf = (node: Element, name: string): Element[] =>
  [...node.children].flatMap((child) => {
    if (child.localName === name) return [child];
    return AROUND.has(child.localName) ? childrenOf(child, name) : [];
  });
const isOff = ({ value }: Attr) => /^(?:0|false|off)$/u.test(value);
const isStruck = (run: Element) =>
  childrenOf(run, 'rPr')
    .flatMap(({ children }) => [...children])
    .some(
      ({ localName, attributes }) => /^d?strike$/u.test(localName) && ![...attributes].some(isOff),
    );
/** Around what is struck out, until it is known whether there is anything else beside it. */
const STRUCK = '\u0336';
function textOf(node: Element): string {
  if (node.localName === 't') return node.textContent ?? '';
  const inside = [...node.children]
    .filter(({ localName }) => !ASIDE.has(localName))
    .map(textOf)
    .join('');
  if (node.localName === 'r' && isStruck(node)) return STRUCK + inside + STRUCK;
  return inside + (BREAKS[node.localName] ?? '');
}
/** What is written in a cell or in a line. A grade that was struck out goes away with another one beside it; alone,
 * only the teacher knows what it is worth. */
function writtenIn(node: Element): string {
  const parts = textOf(node).split(STRUCK);
  const [left, struck] = [0, 1].map((side) => parts.filter((_, at) => at % 2 === side).join(''));
  return left!.trim() || (struck!.trim() && `${struck!.trim()} (riscado)`);
}
const numberIn = (cell: Element, name: string) => {
  const [found] = cell.getElementsByTagNameNS('*', name);
  return found && Number([...found.attributes].find(({ localName }) => localName === 'val')?.value);
};
/** The rows of a table. A cell over many columns, or lines, is seen in each of them. */
function rowsOf(table: Element): string[][] {
  const rows: string[][] = [];
  for (const line of childrenOf(table, 'tr')) {
    const row: string[] = Array.from({ length: numberIn(line, 'gridBefore') ?? 0 }, () => '');
    for (const cell of childrenOf(line, 'tc')) {
      const [merge] = cell.getElementsByTagNameNS('*', 'vMerge');
      const isMore = merge && ![...merge.attributes].some(({ value }) => value === 'restart');
      const text = isMore ? (rows.at(-1)?.[row.length] ?? '') : writtenIn(cell);
      for (let left = numberIn(cell, 'gridSpan') ?? 1; left > 0; left -= 1) row.push(text);
    }
    rows.push(row);
  }
  return rows;
}
/** Up to this many lines, and with no grade, a table only says what the next one is. */
const FEW = 5;
const isTitle = (rows: readonly string[][]) =>
  rows.length <= FEW && rows.flat().every((cell) => cellOf(cell).is !== 'mark');
/** Each table with what is written before it, which says what it is, and then the lines alone. What a line has between
 * its tabs stays in one cell: a shorter name takes more of them to come to the same place. */
function gridsIn(body: Element): Grid[] {
  const grids: Grid[] = [];
  let lines: string[][] = [];
  const read = (node: Element) => {
    for (const block of node.children) {
      if (block.localName === 'p') lines.push([writtenIn(block)]);
      else if (block.localName === 'tbl') {
        const rows = rowsOf(block);
        grids.push({ name: '', rows: [...lines, ...rows] });
        lines = isTitle(rows)
          ? [...lines, ...rows.map((cells) => [[...new Set(cells)].join(' ')])]
          : [];
      } else read(block);
    }
  };
  read(body);
  return lines.length ? [...grids, { name: '', rows: lines }] : grids;
}
export async function gridsOfWord(bytes: ArrayBuffer): Promise<Grid[]> {
  const text = await filesIn(bytes)
    .find(({ name }) => /^word\/document\d*\.xml$/u.test(name))!
    .text();
  const page = new DOMParser().parseFromString(text, 'application/xml');
  const all = (name: string) => [...page.getElementsByTagNameNS('*', name)];
  const isOnce = (node: Element) => !node.closest('Fallback');
  // A box of text, or a table inside another one, is read as a page of its own.
  const apart = [
    ...all('txbxContent').filter(isOnce),
    ...all('tc').filter((cell) => childrenOf(cell, 'tbl').length),
  ];
  return [...all('body'), ...apart].flatMap(gridsIn);
}
