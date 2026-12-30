import { z } from 'zod';
import { gradebookAcademicYearSchemaV2 as year } from '../academic-year-v2';
import { MOST_ACTIVITIES_V1, yearPointsProblemsV1, yearPointsSchemaV1 } from './year-points-v1';

const ASSESSMENT_NAME_KEYS_V1 = ['1:1', '1:2', '2:1', '2:2', '3:1', '3:2'] as const;
const name = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .refine(
    (value) =>
      !Array.from(value).some((char) => {
        const code = char.codePointAt(0) ?? 0;
        return code < 32 || code === 127;
      }),
    'Invalid assessment label',
  );
export const assessmentNamesSchemaV1 = z
  .object({
    '1:1': name.optional(),
    '1:2': name.optional(),
    '2:1': name.optional(),
    '2:2': name.optional(),
    '3:1': name.optional(),
    '3:2': name.optional(),
  })
  .strict();
export type AssessmentNamesV1 = z.infer<typeof assessmentNamesSchemaV1>;
const version = z.number().int().nonnegative().safe();
/** Reprovado pelo regimento: how many trimester recoveries fail a student; 0, no such rule. */
const regimentLimit = z.number().int().min(0).max(999);
/** Disciplinas abaixo do mínimo após a recuperação que ainda vão ao Conselho; 0, sem limite. */
const councilLimit = z.number().int().min(0).max(999);
const term = z.union([z.literal(1), z.literal(2), z.literal(3)]);
/** The activities the school leaves ready: with a name, a maximum or both, one in each place. */
const activities = z
  .array(
    z
      .object({
        term,
        position: z.number().int().min(1).max(MOST_ACTIVITIES_V1),
        name: name.nullable(),
        maximumMilli: z.number().int().positive().max(1_000_000).nullable(),
      })
      .strict()
      .refine((value) => value.name !== null || value.maximumMilli !== null, 'Empty activity'),
  )
  .max(3 * MOST_ACTIVITIES_V1)
  .refine(
    (values) =>
      new Set(values.map((item) => `${item.term}:${item.position}`)).size === values.length,
    'Two activities in one place',
  );
export const assessmentNamesRequestSchemaV1 = z.discriminatedUnion('operation', [
  z.object({ contractVersion: z.literal(1), operation: z.literal('read'), year }).strict(),
  z
    .object({
      contractVersion: z.literal(1),
      operation: z.literal('save'),
      year,
      expectedVersion: version,
      names: assessmentNamesSchemaV1,
    })
    .strict(),
  z
    .object({
      contractVersion: z.literal(1),
      operation: z.literal('save-regiment'),
      year,
      regimentLimit,
    })
    .strict(),
  z
    .object({
      contractVersion: z.literal(1),
      operation: z.literal('save-council-limit'),
      year,
      councilLimit,
    })
    .strict(),
  z
    .object({
      contractVersion: z.literal(1),
      operation: z.literal('save-previous-council-rule'),
      year,
      previousCouncilRule: z.boolean(),
    })
    .strict(),
  z
    .object({
      contractVersion: z.literal(1),
      operation: z.literal('save-points'),
      year,
      points: yearPointsSchemaV1,
      assessmentsBySchool: z.boolean(),
      activities,
    })
    .strict()
    .refine((value) => !yearPointsProblemsV1(value.points, value.activities).length, 'Points'),
]);
export const assessmentNamesResponseSchemaV1 = z.union([
  z
    .object({
      contractVersion: z.literal(1),
      state: z.literal('ready'),
      year,
      version,
      names: assessmentNamesSchemaV1,
      regimentLimit,
      councilLimit,
      previousCouncilRule: z.boolean(),
      points: yearPointsSchemaV1,
      /** Whether what each assessment is worth is the school's, for every class. Otherwise each teacher
       * says it, in each class's subject, within what the two are worth together. */
      assessmentsBySchool: z.boolean(),
      activities,
      /** Whether the grades of the year are typed in the site: the points of a year of workbooks are
       * its workbooks'. */
      gradesOnSite: z.boolean(),
      /** Whether the year already has a grade, which other points calculate again. */
      graded: z.boolean(),
    })
    .strict(),
  z
    .object({
      contractVersion: z.literal(1),
      state: z.enum(['invalid-request', 'not-authorized', 'not-found', 'conflict', 'unavailable']),
      /** With `conflict`: a grade or an activity of the trimester is already above what the points
       * would give it. */
      term: term.optional(),
    })
    .strict(),
]);
export type AssessmentNamesRequestV1 = z.infer<typeof assessmentNamesRequestSchemaV1>;
export type AssessmentNamesResponseV1 = z.infer<typeof assessmentNamesResponseSchemaV1>;
export type AssessmentNamesReadyV1 = Extract<AssessmentNamesResponseV1, { state: 'ready' }>;

/** Labels never change an instrument's identity or its academic calculation. */
export function assessmentLabelV1(
  slot: number,
  term: number,
  names: AssessmentNamesV1 = {},
  sourceLabel?: string | null,
): string {
  const key = `${term}:${slot}` as keyof AssessmentNamesV1;
  if ((slot === 1 || slot === 2) && names[key]) return names[key]!;
  if (sourceLabel?.trim()) return sourceLabel.trim();
  if (slot === 1) {
    return 'Avaliação 1';
  }
  if (slot === 2) {
    return 'Avaliação 2';
  }
  if (slot === 3) {
    return 'Prova paralela';
  }
  return `Atividade ${slot - 10}`;
}

export function sameAssessmentNamesV1(left: AssessmentNamesV1, right: AssessmentNamesV1): boolean {
  return ASSESSMENT_NAME_KEYS_V1.every((key) => left[key] === right[key]);
}
