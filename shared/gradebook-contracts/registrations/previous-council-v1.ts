import { z } from 'zod';

/*
 * Who the previous year's Conselho approved (BN-DEC-070), as Cadastros and the count of its tab read
 * it: a student is marked "Aprovado no conselho anterior" (true), "Não aprovado no conselho anterior"
 * (false) or not yet registered (null). Only the active students of a class count (no FOI PARA, no
 * transfers).
 */
const id = z.number().int().min(1).max(2_147_483_647);
const count = z.number().int().min(0).max(100_000);
const label = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine((value) => !value.includes('\0'));

export const previousCouncilClassSchemaV1 = z
  .object({ id, label, name: label, total: count, registered: count })
  .strict()
  .refine((item) => item.registered <= item.total);
export type PreviousCouncilClassV1 = z.infer<typeof previousCouncilClassSchemaV1>;

export const previousCouncilStudentSchemaV1 = z
  .object({
    id,
    number: z.number().int().min(1).max(32_767),
    name: label,
    value: z.boolean().nullable(),
    /** The mark is what the year before says (from 2027 on), not one made by hand: nothing here
     * takes it back, and the other mark corrects it. */
    inherited: z.boolean(),
  })
  .strict();
export type PreviousCouncilStudentV1 = z.infer<typeof previousCouncilStudentSchemaV1>;
