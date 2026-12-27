import { z } from 'zod';
import { studentListEndFitsV1 } from '../../student-portal-contracts/school-calendar-v1';
import { gradebookAcademicYearSchemaV2 as year } from '../academic-year-v2';

/** The school years in the Configurações of the Centro: the list, opening the next one, until when the
 * Coletor reads the student list of one, and removing one. */
export const SCHOOL_YEAR_CONTRACT_VERSION_V1 = 1 as const;
export const SCHOOL_YEAR_ROUTE_V1 = '/api/gradebook/school-years';
export const SCHOOL_YEAR_BODY_BYTES_V1 = 2_048;

const count = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const day = z.iso.date();

export const schoolYearCountsSchemaV1 = z
  .object({
    academicYear: count,
    students: count,
    classes: count,
    teachers: count,
    subjects: count,
    bindings: count,
    offers: count,
    assessments: count,
    grades: count,
    closures: count,
    imports: count,
    diagnostics: count,
    council: count,
    histories: count,
    reconciliation: count,
    attendance: count,
    // Of who only exists in the year; `portal` is what the Portal has of the year itself.
    accounts: count,
    photos: count,
    portal: count,
    totalRows: count,
  })
  .strict();
export type SchoolYearCountsV1 = z.infer<typeof schoolYearCountsSchemaV1>;

const revision = z
  .string()
  .length(64)
  .regex(/^[a-f0-9]{64}$/u);
const phrase = z.string().min(11).max(12);
const request = <Operation extends string>(operation: Operation) =>
  z.object({
    contractVersion: z.literal(SCHOOL_YEAR_CONTRACT_VERSION_V1),
    operation: z.literal(operation),
  });
export const schoolYearRequestSchemaV1 = z.discriminatedUnion('operation', [
  request('list').strict(),
  request('open').extend({ year }).strict(),
  request('save-list-until')
    .extend({ year, listUntil: day })
    .strict()
    .refine((value) => studentListEndFitsV1(value.year, value.listUntil), 'Day of another year'),
  request('preview-removal').extend({ year }).strict(),
  request('remove')
    .extend({
      year,
      previewRevision: revision,
      confirmationPhrase: phrase,
      understandsIrreversible: z.literal(true),
    })
    .strict(),
]);
export type SchoolYearRequestV1 = z.infer<typeof schoolYearRequestSchemaV1>;

const failureState = z.enum([
  'invalid-request',
  'not-authorized',
  'not-found',
  // The year before is still running, or somebody opened this one meanwhile.
  'not-yet',
  'preview-changed',
  'has-grades',
  'open-loans',
  'unavailable',
]);
export type SchoolYearFailureV1 = z.infer<typeof failureState>;

const schoolYearV1 = z
  .object({
    year,
    /** The first and the last school day of a complete calendar; null without one. */
    startsOn: day.nullable(),
    lastDay: day.nullable(),
    started: z.boolean(),
    /** The last day the Coletor reads the year's student list; null for the default
     * (studentListEndV1). */
    listUntil: day.nullable(),
  })
  .strict();
const nextYearV1 = z
  .object({
    year,
    /** From which day it can be opened; null while the newest year has no complete calendar. */
    opensOn: day.nullable(),
    open: z.boolean(),
    /** Students of the newest year still to be checked in the Conciliação. */
    pending: count,
  })
  .strict();

const ready = <Operation extends string>(operation: Operation) =>
  z.object({
    contractVersion: z.literal(SCHOOL_YEAR_CONTRACT_VERSION_V1),
    state: z.literal('ready'),
    operation: z.literal(operation),
  });
export const schoolYearResponseSchemaV1 = z.union([
  z
    .object({
      contractVersion: z.literal(SCHOOL_YEAR_CONTRACT_VERSION_V1),
      state: failureState,
    })
    .strict(),
  // Newest first; `next` is null only before the first year of all.
  ready('list')
    .extend({ years: z.array(schoolYearV1).max(100), next: nextYearV1.nullable() })
    .strict(),
  ready('open').extend({ year }).strict(),
  ready('save-list-until').extend({ year, listUntil: day }).strict(),
  ready('preview-removal')
    .extend({
      year,
      counts: schoolYearCountsSchemaV1,
      previewRevision: revision,
      confirmationPhrase: phrase,
    })
    .strict(),
  // `photoFilesLeft`: photos the Storage did not erase; nothing of the system points at them.
  ready('remove').extend({ year, deletedRows: count, photoFilesLeft: count }).strict(),
]);
export type SchoolYearResponseV1 = z.infer<typeof schoolYearResponseSchemaV1>;

export const removalPhraseV1 = (academicYear: number) => `EXCLUIR ${academicYear}`;
