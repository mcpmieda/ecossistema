import { z } from 'zod';
import type {
  LeversV1,
  ScreenMovesV1,
  ScreenShapeV1,
} from '../../../../shared/teachers/board-v1';

/** What the portal and the closed box say to each other, by a port that only the two of them have. */
export type Opening = {
  drawn: string;
  shape: ScreenShapeV1;
  moves: ScreenMovesV1;
  levers: LeversV1;
  /** By the mark of their place in the drawing. */
  figures: Readonly<Record<string, Blob>>;
  /** By the name of the family. */
  letters: Readonly<Record<string, Blob>>;
};
export type ToBox =
  | ({ do: 'open' } & Opening)
  | { do: 'set'; moves?: ScreenMovesV1; levers?: LeversV1 }
  /** Answered by the port that goes with it. */
  | { do: 'check' }
  | { do: 'picture'; as: 'small' | 'sharp'; width: number; limit: number };

const MANY = 24;
const WORDS = z.string().max(600);
const LEVERS = z
  .record(z.string().max(40), z.number())
  .refine((levers) => Object.keys(levers).length <= MANY);
/** What comes from the box is a stranger's: this much of it, and nothing else. */
export const FROM_BOX = z.discriminatedUnion('is', [
  z.object({
    is: z.literal('ready'),
    levers: z
      .array(
        z.object({
          id: z.string().max(40),
          name: z.string().max(80),
          unit: z.string().max(20),
          from: z.number(),
          to: z.number(),
          start: z.number(),
          step: z.number(),
          taps: z.boolean(),
        }),
      )
      .max(MANY),
  }),
  z.object({ is: z.literal('levers'), levers: LEVERS }),
  z.object({ is: z.literal('broken'), why: WORDS }),
  z.object({ is: z.literal('tired'), stopped: z.boolean() }),
]);
export type FromBox = z.infer<typeof FROM_BOX>;
/** A lever of the screen that is open, for whoever draws it outside or takes it a step further. */
export type PulledLever = Extract<FromBox, { is: 'ready' }>['levers'][number];

export const WRONG = z.array(WORDS).max(40);
const PICTURE_BYTES = 8 * 1024 * 1024;
export const PICTURE = z
  .instanceof(Blob)
  .refine(
    ({ size, type }) =>
      size > 0 && size <= PICTURE_BYTES && /^image\/(?:webp|png|jpeg)$/u.test(type),
  );
