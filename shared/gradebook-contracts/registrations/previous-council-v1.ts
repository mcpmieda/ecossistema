import { z } from 'zod';
import { gradebookAcademicYearSchemaV2 as year } from '../academic-year-v2';
import { RELATIONAL_COUNCIL_LIMITS_V3 } from '../council/relational-council-v3';

/*
 * Cadastros (BN-DEC-070): who the previous year's Conselho approved. A student is marked
 * "Aprovado no conselho anterior" (true), "Não aprovado no conselho anterior" (false) or not yet
 * registered (null). Only the active students of a class count (no FOI PARA, no transfers).
 */
const id = z.number().int().min(1).max(2_147_483_647);
const count = z.number().int().min(0).max(100_000);
const label = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine((value) => !value.includes('\0'));
const value = z.boolean().nullable();

export const previousCouncilRequestSchemaV1 = z.discriminatedUnion('operation', [
  z.object({ contractVersion: z.literal(1), operation: z.literal('classes'), year }).strict(),
  z
    .object({ contractVersion: z.literal(1), operation: z.literal('students'), year, classId: id })
    .strict(),
  z
    .object({
      contractVersion: z.literal(1),
      operation: z.literal('save'),
      year,
      studentId: id,
      value,
    })
    .strict(),
  // The whole class at once: every active student gets the mark (or loses it, with null).
  z
    .object({
      contractVersion: z.literal(1),
      operation: z.literal('save-class'),
      year,
      classId: id,
      value,
    })
    .strict(),
]);
export type PreviousCouncilRequestV1 = z.infer<typeof previousCouncilRequestSchemaV1>;

const classes = z
  .object({
    contractVersion: z.literal(1),
    state: z.literal('ready'),
    operation: z.literal('classes'),
    year,
    classes: z
      .array(
        z
          .object({ id, label, name: label, total: count, registered: count })
          .strict()
          .refine((item) => item.registered <= item.total),
      )
      .max(RELATIONAL_COUNCIL_LIMITS_V3.classes),
  })
  .strict();
const roster = z
  .array(z.object({ id, name: label, value }).strict())
  .max(RELATIONAL_COUNCIL_LIMITS_V3.students);
const students = z
  .object({
    contractVersion: z.literal(1),
    state: z.literal('ready'),
    operation: z.literal('students'),
    year,
    classId: id,
    students: roster,
  })
  .strict();
/** The class as it reads after the write. */
const savedClass = z
  .object({
    contractVersion: z.literal(1),
    state: z.literal('ready'),
    operation: z.literal('save-class'),
    year,
    classId: id,
    students: roster,
  })
  .strict();
const saved = z
  .object({
    contractVersion: z.literal(1),
    state: z.literal('ready'),
    operation: z.literal('save'),
    year,
    studentId: id,
    value,
  })
  .strict();
const failure = z
  .object({
    contractVersion: z.literal(1),
    state: z.enum([
      'invalid-request',
      'not-authorized',
      'not-found',
      'unavailable',
      'scope-too-large',
    ]),
  })
  .strict();
export const previousCouncilResponseSchemaV1 = z.union([
  classes,
  students,
  saved,
  savedClass,
  failure,
]);
export type PreviousCouncilResponseV1 = z.infer<typeof previousCouncilResponseSchemaV1>;
export type PreviousCouncilFailureV1 = z.infer<typeof failure>['state'];
export type PreviousCouncilClassV1 = z.infer<typeof classes>['classes'][number];
export type PreviousCouncilStudentV1 = z.infer<typeof students>['students'][number];

/** Whether an answer is the one asked for: same operation, year and class or student. */
export function previousCouncilResponseMatchesV1(
  request: PreviousCouncilRequestV1,
  response: PreviousCouncilResponseV1,
): boolean {
  if (response.state !== 'ready') return true;
  if (response.operation !== request.operation || response.year !== request.year) return false;
  if (
    (request.operation === 'students' && response.operation === 'students') ||
    (request.operation === 'save-class' && response.operation === 'save-class')
  )
    return response.classId === request.classId;
  if (request.operation === 'save' && response.operation === 'save')
    return response.studentId === request.studentId;
  return true;
}
