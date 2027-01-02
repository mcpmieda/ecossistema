import {
  besideV1,
  blocksV1,
  FIGURE_PLACES_V1,
  type FigurePlaceV1,
  type FigureV1,
  type LessonSheetV1,
} from '../../../../shared/teachers/lesson-sheet-v1';

const questionIn = (block: LessonSheetV1 | undefined) =>
  block?.find(({ piece }) => piece.is === 'question');
/** With the question before it, or after it, in its place, and each with its figures. */
function questionMoved(sheet: LessonSheetV1, id: number, by: -1 | 1): LessonSheetV1 {
  const blocks = blocksV1(sheet);
  const at = blocks.findIndex((block) => questionIn(block)?.id === id);
  let to = at + by;
  while (blocks[to] && !questionIn(blocks[to])) to += by;
  if (at < 0 || !blocks[to]) return sheet;
  [blocks[at], blocks[to]] = [blocks[to]!, blocks[at]!];
  return blocks.flat();
}
/** Where a figure may be: beside a piece and, when it is a question, in which place of it. */
type Spot = { beside: number; at?: FigurePlaceV1 };
function figureMoved(
  sheet: LessonSheetV1,
  { id, piece }: { id: number; piece: FigureV1 },
  by: -1 | 1,
): LessonSheetV1 {
  const rest = sheet.filter((one) => one.id !== id);
  const blocks = blocksV1(rest);
  const spots = blocks.flatMap((block, index): Spot[] => {
    const question = questionIn(block);
    if (question) return FIGURE_PLACES_V1.map((at) => ({ beside: question.id, at }));
    // Right before a question it is over what is asked there.
    return questionIn(blocks[index + 1]) ? [] : [{ beside: block.at(-1)!.id }];
  });
  const all = blocksV1(sheet);
  const own = all.findIndex((block) => block.some((one) => one.id === id));
  const asked = questionIn(all[own]);
  const next = questionIn(all[own + 1]);
  const before = all[own - 1]?.at(-1);
  const is = ({ beside, at }: Spot) => {
    if (asked) return beside === asked.id && at === piece.at;
    return next ? beside === next.id && at === 'over' : beside === before?.id;
  };
  const to = spots[spots.findIndex(is) + by];
  return to ? besideV1(rest, to.beside, [{ id, piece: { ...piece, at: to.at } }]) : sheet;
}
/** The sheet with a piece one place up, or down. */
export function moved(sheet: LessonSheetV1, id: number, by: -1 | 1): LessonSheetV1 {
  const piece = sheet.find((one) => one.id === id)?.piece;
  return piece?.is === 'figure'
    ? figureMoved(sheet, { id, piece }, by)
    : questionMoved(sheet, id, by);
}
