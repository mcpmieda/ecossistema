import type { DrawAskV1 } from '../../../../shared/teachers/drawing-v1';
import {
  blocksV1,
  type FigureV1,
  type LessonSheetV1,
} from '../../../../shared/teachers/lesson-sheet-v1';
import { askDrawing } from '../../server';
import { figureMade, NoFigure } from './figure-store';
import type { Picking } from './use-lesson';

/** What was asked is better with a photo, which these words look for. */
export class BetterPhoto extends NoFigure {
  constructor(
    line: string,
    readonly find: string,
    readonly cost: number,
  ) {
    super(line);
  }
}
const OVER = {
  day: 'Os pedidos de hoje acabaram. Amanhã tem mais.',
  month: 'Os pedidos da escola acabaram neste mês.',
} as const;
const WHY = {
  off: 'A escola desligou a inteligência artificial por aqui.',
  away: 'Não consegui desenhar agora. Tente de novo.',
  offline: 'Sem conexão. Tente de novo.',
} as const;
/** What is asked where the figure goes, with its alternatives: the drawing is of it, and does not answer it. */
function askedAt(sheet: LessonSheetV1, beside: number | null): string {
  const block = blocksV1(sheet).find((some) => some.some(({ id }) => id === beside));
  const piece = block?.find((one) => one.piece.is === 'question')?.piece;
  return piece?.is === 'question' ? [piece.text, ...piece.options].join('\n') : '';
}
/** Has Claude draw what goes there, or change the drawing that is there. */
export async function drawFor(
  { sheet, about }: { sheet: LessonSheetV1; about: string | null },
  { beside, instead }: Pick<Picking, 'beside' | 'instead'>,
  said: Pick<DrawAskV1, 'text' | 'isSpoken'>,
  signal: AbortSignal,
): Promise<{ figure: FigureV1; line: string; cost: number }> {
  const old = sheet.find(({ id }) => id === instead)?.piece;
  const made = old?.is === 'figure' ? old.made : undefined;
  const drawing = made?.is === 'drawing' ? { w: made.w, h: made.h, shapes: made.shapes } : null;
  const asked = { ...said, about, beside: askedAt(sheet, instead ?? beside), drawing };
  const drawn = await askDrawing(asked, signal);
  if (drawn.state === 'photo') throw new BetterPhoto(drawn.line, drawn.find, drawn.cost);
  if (drawn.state === 'over') throw new NoFigure(OVER[drawn.until]);
  if (drawn.state !== 'drawn') throw new NoFigure(WHY[drawn.state]);
  const { alt, line, cost } = drawn;
  const figure = await figureMade({ is: 'drawing', ...drawn.drawing });
  return { figure: { ...figure, alt }, line, cost };
}
