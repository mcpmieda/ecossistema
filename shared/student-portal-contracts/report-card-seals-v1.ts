import { z } from 'zod';

/** The report cards show each student's selos brilhantes as the Portal counts them, the count the
 * Painel do Aluno shows. Students are the Banco's ids; one reading never holds more than this. */
export const reportCardSealsRequestV1 = z
  .object({
    contractVersion: z.literal(1),
    studentIds: z.array(z.number().int().positive()).min(1).max(200),
  })
  .strict()
  .refine((value) => new Set(value.studentIds).size === value.studentIds.length);

/** A student without an account in the Portal, or whose count could not be read, is left out: the
 * card shows no count for them. */
export const reportCardSealsResultV1 = z
  .object({
    contractVersion: z.literal(1),
    state: z.literal('ready'),
    seals: z.array(
      z
        .object({ studentId: z.number().int().positive(), seals: z.number().int().nonnegative() })
        .strict(),
    ),
  })
  .strict();
