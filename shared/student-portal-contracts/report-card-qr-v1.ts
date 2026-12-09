import { z } from 'zod';
import { qrUrlV1 } from './auth-v1';

/** The printed report cards ask for their students' Portal login QR: the active one only, read
 * as it is, never a new one. Students are the Banco's ids; a print never holds more than this. */
export const reportCardQrRequestV1 = z
  .object({
    contractVersion: z.literal(1),
    studentIds: z.array(z.number().int().positive()).min(1).max(200),
  })
  .strict()
  .refine((value) => new Set(value.studentIds).size === value.studentIds.length);

/** A student without an active QR in the Portal is left out: the card goes to paper without it. */
export const reportCardQrResultV1 = z
  .object({
    contractVersion: z.literal(1),
    state: z.literal('ready'),
    cards: z.array(z.object({ studentId: z.number().int().positive(), qr: qrUrlV1 }).strict()),
  })
  .strict();

export type ReportCardQrResultV1 = z.infer<typeof reportCardQrResultV1>;
