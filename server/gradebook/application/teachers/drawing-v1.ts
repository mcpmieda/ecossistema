import { z } from 'zod';
import type { DrawAskV1, DrawingV1, DrawnV1 } from '../../../../shared/teachers/drawing-v1';
import { LESSON_TEXT_V1 } from '../../../../shared/teachers/lesson-sheet-v1';
import type { GradebookPostgresTransactionalPortV1 } from '../../persistence/postgres/postgres-database-v1';
import { payAskV1 } from './asks-v1';
import { takeTurnV1, withNamesV1 } from './assistant-v1';
import { DRAWING_RULES_V1 } from './drawing-rules-v1';
import { drawingReaderV1, drawingSchemaV1 } from './drawing-shapes-v1';
import { aboutV1, marksInV1, writtenV1 } from './lesson-sheet-v1';
import type { PortalPersonV1 } from './portal-v1';

/*
 * A drawing for the sheet of a lesson (BN-DEC-234): Claude says its shapes, a line each, and only what is one of them goes
 * to the page, which draws it. Of the school it is told the year and the subject, and no name of a student.
 */
/** Twice as long as the largest one takes. */
const WHOLE_MS = 60_000;

export const drawAskSchemaV1 = z
  .object({
    text: z.string().trim().min(1).max(2000),
    isSpoken: z.boolean(),
    about: z
      .string()
      .regex(/^[1-9]\d{0,9}$/u)
      .nullable(),
    beside: z.string().trim().max(LESSON_TEXT_V1),
    drawing: drawingSchemaV1.nullable(),
  })
  .strict() satisfies z.ZodType<DrawAskV1>;
/** As much as the largest drawing takes. */
export const DRAW_MOST_V1 = 200_000;

/** Each shape by its number, as Claude wrote it. */
const shownV1 = ({ w, h, shapes }: DrawingV1, mask: (text: string) => string) =>
  [
    JSON.stringify({ is: 'paper', w, h }),
    ...shapes.map((shape, at) => `${at + 1}. ${JSON.stringify(withNamesV1(shape, mask))}`),
  ].join('\n');
/** Draws what was asked, or changes the drawing that is there: one more of today's requests, and what it cost. */
export async function drawV1(
  database: GradebookPostgresTransactionalPortV1,
  apiKey: string | undefined,
  person: PortalPersonV1,
  { text, isSpoken, about, beside, drawing: there }: DrawAskV1,
): Promise<DrawnV1> {
  if (!apiKey) return { state: 'off' };
  const turn = await takeTurnV1(database, person, about);
  if ('state' in turn)
    return turn.state === 'over' ? { state: 'over', until: turn.left.until } : { state: 'off' };
  const { all, inFile, back } = marksInV1(turn);
  const request = [
    aboutV1(turn.taught, about),
    beside && `A questão em que o desenho entra:\n${inFile(beside)}`,
    there && `O desenho que está na folha:\n${shownV1(there, inFile)}`,
    `Pedido do professor:\n${all(isSpoken)(text)}`,
  ];
  const reader = drawingReaderV1(there);
  const { micros, end } = await writtenV1(
    apiKey,
    turn.model,
    { rules: DRAWING_RULES_V1, request: request.filter(Boolean).join('\n\n') },
    reader.onLine,
    AbortSignal.timeout(WHOLE_MS),
  );
  await payAskV1(database, person.oid, micros);
  const photo = reader.photo();
  if (photo) return withNamesV1({ state: 'photo', ...photo, cost: micros } as const, back);
  const drawing = reader.drawing();
  // Half a drawing is none.
  if (end !== 'end_turn' || !drawing.shapes.length) return { state: 'away' };
  return withNamesV1({ state: 'drawn', drawing, ...reader.end(), cost: micros } as const, back);
}
