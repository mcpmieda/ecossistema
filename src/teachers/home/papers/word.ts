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
const childrenOf = (node: Element, name: string) =>
  [...node.children].filter(({ localName }) => localName === name);
function textOf(node: Element): string {
  if (node.localName === 't') return node.textContent ?? '';
  const inside = [...node.children]
    .filter(({ localName }) => !ASIDE.has(localName))
    .map(textOf)
    .join('');
  return inside + (BREAKS[node.localName] ?? '');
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
      const text = isMore ? (rows.at(-1)?.[row.length] ?? '') : textOf(cell).trim();
      for (let left = numberIn(cell, 'gridSpan') ?? 1; left > 0; left -= 1) row.push(text);
    }
    rows.push(row);
  }
  return rows;
}
/** Each table with the lines before it, which say what it is, and then the lines alone. */
function gridsIn(body: Element): Grid[] {
  const grids: Grid[] = [];
  let lines: string[][] = [];
  const read = (node: Element) => {
    for (const block of node.children) {
      if (block.localName === 'p')
        lines.push(
          textOf(block)
            .split('\t')
            .map((cell) => cell.trim()),
        );
      else if (block.localName === 'tbl') {
        grids.push({ name: '', rows: [...lines, ...rowsOf(block)] });
        lines = [];
      } else read(block);
    }
  };
  read(body);
  return lines.length ? [...grids, { name: '', rows: lines }] : grids;
}
export async function gridsOfWord(bytes: ArrayBuffer): Promise<Grid[]> {
  const text = await filesIn(bytes)
    .find(({ name }) => name === 'word/document.xml')!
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
