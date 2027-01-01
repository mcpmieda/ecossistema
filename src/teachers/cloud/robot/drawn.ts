import { all, around, inside, own } from './nodes';

/*
 * What is drawn in a document, and what for. Not all of it is a figure of a question: there are lines to write on, and
 * what is behind the page, or around it, which is of no question.
 */
const DRAWN = ['drawing', 'pict', 'object'];
/** In what a drawing is measured in: three millimetres, three centimetres and a little less than half a page. */
const [THIN, LONG, TALL] = [108_000, 1_080_000, 5_000_000];
/** All that is drawn there, without what is written again for older programs. */
export const drawnIn = (block: Element): Element[] =>
  DRAWN.flatMap((name) => all(block, name)).filter((node) => !around(node, 'Fallback'));
const sizeOf = (node: Element) => {
  const extent = all(node, 'extent')[0];
  return extent && { wide: Number(own(extent, 'cx')), tall: Number(own(extent, 'cy')) };
};
/** Only lines, and nothing that is seen or read in them. */
function isOfLines(node: Element): boolean {
  if (all(node, 'pic').length || all(node, 'imagedata').length || all(node, 'txbxContent').length)
    return false;
  const shapes = all(node, 'prstGeom').map((one) => own(one, 'prst') ?? '');
  if (shapes.length) return shapes.every((one) => /^(?:line|straightConnector1)$/u.test(one));
  return (
    all(node, 'line').length > 0 ||
    Boolean(own(all(node, 'shape')[0], 'type')?.endsWith('_x0000_t32'))
  );
}
/** A line to write on: one that stands is between two columns. */
export function isLine(node: Element): boolean {
  const size = sizeOf(node);
  if (size && size.wide < size.tall) return false;
  const isFlat = size !== undefined && size.tall <= THIN && size.wide >= LONG;
  return isOfLines(node) || (isFlat && !all(node, 'pic').length);
}
/** Put over the page, and not among the words, which do not go around it. */
const isOverPage = (node: Element) =>
  all(node, 'wrapNone').length > 0 ||
  all(node, 'positionV').some((one) => /^(?:page|margin)$/u.test(own(one, 'relativeFrom') ?? ''));
/** Behind the words, or around all of the page. */
export function isBackdrop(node: Element): boolean {
  const size = sizeOf(node);
  const isBehind = all(node, 'anchor').some((one) =>
    ['1', 'true'].includes(own(one, 'behindDoc') ?? ''),
  );
  if (isBehind || !size) return isBehind;
  return (size.tall >= TALL && isOverPage(node)) || (isOfLines(node) && !isLine(node));
}
export const isFigure = (node: Element) => !isLine(node) && !isBackdrop(node);
export const hasFigure = (block: Element) => drawnIn(block).some(isFigure);
/** Drawn beside what is over its paragraph, and not under it. */
export const isDrawnUp = (block: Element) =>
  all(block, 'anchor').some((node) => {
    const place = inside(node, 'positionV');
    const offset = Number(inside(place, 'posOffset')?.textContent ?? 0);
    return own(place, 'relativeFrom') === 'paragraph' && offset + (sizeOf(node)?.tall ?? 0) / 2 < 0;
  });
