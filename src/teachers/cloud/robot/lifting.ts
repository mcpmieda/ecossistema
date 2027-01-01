import { drawnIn, isBackdrop } from './drawn';
import { takenOut } from './figures';
import { all, around, inside, made, own, putBefore, putIn } from './nodes';

/*
 * Takes some of the blocks of a document out of it, whole, and leaves it as one that Word opens: what begins in them and
 * ends somewhere else stays, and so does what tells how the pages are.
 */
const PAIRED = /^(.+)(Start|End)$/u;
type End = { readonly node: Element; readonly pair: string };
/** Where something begins or ends, as a bookmark or a comment does. */
const endsIn = (block: Element): End[] =>
  [block, ...block.getElementsByTagName('*')].flatMap((node) => {
    const [, what, side] = PAIRED.exec(node.localName) ?? [];
    const id = own(node, 'id');
    return what && id
      ? [{ node, pair: [what, id, side === 'Start' ? 'End' : 'Start'].join() }]
      : [];
  });
const keyOf = ({ node }: End) => {
  const [, what, side] = PAIRED.exec(node.localName)!;
  return [what, own(node, 'id'), side].join();
};
/** A field is worked out from where it begins to where it ends: half of it is nothing. */
export const isTied = (blocks: readonly Element[]): boolean => {
  const kinds = blocks
    .flatMap((block) => all(block, 'fldChar'))
    .map((one) => own(one, 'fldCharType'));
  const many = (kind: string) => kinds.filter((one) => one === kind).length;
  return many('begin') !== many('end');
};
/** As low as a line may be. */
const LOW = { before: '0', after: '0', line: '20', lineRule: 'exact' };
/** What tells how the pages before it are, and what is drawn behind them, stays in a paragraph of its own. */
function keepPage(block: Element): void {
  if (block.localName !== 'p') return;
  const sections = all(block, 'sectPr').slice(0, 1);
  const drawn = drawnIn(block).filter((one) => isBackdrop(one) && around(one, 'p') === block);
  if (!sections.length && !drawn.length) return;
  const looks = made(block, 'pPr', {}, [made(block, 'spacing', LOW), ...sections]);
  putBefore(block, [made(block, 'p', {}, [looks, ...drawn.map(takenOut)])]);
}
/** A cell, or a box of text, ends with a paragraph, and a table has a row: with nothing left, they are filled or go. */
function tidy(place: Element): void {
  const { localName, parentElement: above } = place;
  if (['tc', 'txbxContent'].includes(localName)) {
    const last = [...place.children].at(-1);
    if (last?.localName !== 'p') putIn(place, [made(place, 'p')]);
  } else if (localName === 'tbl' && !inside(place, 'tr')) {
    place.remove();
    if (above) tidy(above);
  } else if (localName === 'sdtContent' && !place.children.length && above) {
    const around = above.parentElement;
    above.remove();
    if (around) tidy(around);
  }
}
/** Takes them out, one under the other. */
export function lift(blocks: readonly Element[]): void {
  const ends = blocks.flatMap(endsIn);
  const here = new Set(ends.map(keyOf));
  const [first] = blocks;
  // In a table, what goes between the rows is of the table.
  for (const { node, pair } of ends) if (!here.has(pair)) putBefore(first!, [node]);
  blocks.forEach(keepPage);
  const places = new Set(blocks.map((block) => block.parentElement!));
  blocks.forEach((block) => block.remove());
  places.forEach(tidy);
}
/** Whether a block may go beside another: a row only goes with the rows of its table. */
export const mayBeBeside = (block: Element, other: Element): boolean =>
  block.localName === 'tr' || other.localName === 'tr'
    ? around(block, 'tbl') === around(other, 'tbl') && block.localName === other.localName
    : true;
