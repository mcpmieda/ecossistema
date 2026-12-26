import { z } from 'zod';
import { gradebookAcademicYearSchemaV2 as year } from '../academic-year-v2';
import {
  RELATIONAL_COUNCIL_LIMITS_V3,
  relationalCouncilComponentSchemaV3,
} from '../council/relational-council-v3';

/**
 * The Ficha: the year of every student of a class on one sheet each. The marks and the situation
 * are the ones the Conselho and Desempenho read (the one calculation); the enrolment data is what
 * the Smecel report last brought, and the attendance is the year as the Portal counts it. Personal
 * data: only for the sheet, never in a log.
 */
const id = z.number().int().min(1).max(2_147_483_647);
const label = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine((value) => !value.includes('\0'));
const line = label.nullable();
const count = z.number().int().min(0).max(100_000);
const months = z.array(count.nullable()).length(12);
const milli = z.number().int().min(0).max(1_000_000);

export const studentRecordsRequestSchemaV1 = z
  .object({
    contractVersion: z.literal(1),
    year,
    classId: id,
    /** Asks for the gradebook's stamp with the sheets: a page from before it never takes it. */
    grades: z.literal(true).optional(),
    /** Asks for the totals the Conselho raised (`councilTotals` of a student): a page from before
     * them never takes them. */
    councilTotals: z.literal(true).optional(),
  })
  .strict();
export type StudentRecordsRequestV1 = z.infer<typeof studentRecordsRequestSchemaV1>;

/** How much the data the Ficha reads has been written to: when it is the same as at a reading,
 * nothing that reading used has changed since (it may grow without a change that matters). The
 * sheets' stamp counts every table they read; the roster's (`grades`) the gradebook's alone, not
 * the attendance the diary collectors write all through a school day. */
const stamp = z.string().regex(/^\d{1,30}$/u);
export const studentRecordsStampRequestSchemaV1 = z
  .object({ contractVersion: z.literal(1), year, operation: z.literal('stamp') })
  .strict();

const profile = z
  .object({
    birthDate: z.iso.date().nullable(),
    /** City and state of birth. */
    birthPlace: line,
    filiation: z.array(label).max(2),
    address: line,
  })
  .strict();
const frequency = z
  .object({
    /** The year day by day, one letter a day from `first` (yearDaysV1): what the Conselho's phones
     * draw. Optional: a server older than the page leaves it out. */
    days: z
      .object({
        first: z.string().regex(/^\d{4}-\d{2}-\d{2}$/u),
        days: z
          .string()
          .max(400)
          .regex(/^[osaj.-]*$/u),
      })
      .strict()
      .nullable()
      .optional(),
    lessons: count,
    absences: count,
    /** January to December; null for a month with no lesson or not known in full. */
    months,
    /** The absences of each term, first to third (the terms' dates are the ones marked in the
     * Portal's calendar); null for a term not started, not marked or not known in full. */
    terms: z.array(count.nullable()).length(3),
    /** The subjects of the class's timetable, named as the components are: the absences of each
     * month whose every absence has its subject by the class's current timetable (null otherwise),
     * and the year's absences once every month is given. */
    subjects: z
      .array(
        z
          .object({
            subject: label,
            months,
            absences: count.nullable(),
          })
          .strict(),
      )
      .max(RELATIONAL_COUNCIL_LIMITS_V3.offers),
  })
  .strict();
const student = z
  .object({
    id,
    name: label,
    number: z.number().int().min(1).max(32767),
    /** The year's result in words, a Conselho decision in force before the calculated one. */
    situation: label,
    /** What the class roll says of the student besides the result, on a line under it: the class the
     * student was in ("Estava no 6B"); null otherwise. A transfer, a death or a dropping out is the
     * result itself. */
    enrollment: line,
    components: z
      .array(relationalCouncilComponentSchemaV3)
      .max(RELATIONAL_COUNCIL_LIMITS_V3.offers),
    /** The components whose total of the year the Conselho raised to the minimum by approving the
     * student, each with that total. Only for who asks (`councilTotals`), and only with some. */
    councilTotals: z
      .array(z.object({ offerId: id, valueMilli: milli.positive() }).strict())
      .min(1)
      .max(RELATIONAL_COUNCIL_LIMITS_V3.offers)
      .optional(),
    /** Null: the Smecel report brought nothing for the student. */
    profile: profile.nullable(),
    /** Null: no attendance known in full for the year. */
    frequency: frequency.nullable(),
  })
  .strict();
export type StudentRecordV1 = z.infer<typeof student>;

const failureState = z.enum([
  'invalid-request',
  'not-authorized',
  'not-found',
  'unavailable',
  'scope-too-large',
]);
export type StudentRecordsFailureV1 = z.infer<typeof failureState>;
export const studentRecordsStampResponseSchemaV1 = z.union([
  z.object({ contractVersion: z.literal(1), state: failureState }).strict(),
  z
    .object({
      contractVersion: z.literal(1),
      state: z.literal('stamp'),
      /** The sheets'. */
      stamp,
      /** The roster's and the Desempenho's. */
      grades: stamp,
    })
    .strict(),
]);
export type StudentRecordsStampResponseV1 = z.infer<typeof studentRecordsStampResponseSchemaV1>;

/** The roster of a class: who its students are and the situation the Ficha gives each one, without
 * the marks, the enrolment data or the attendance. What the lists and the year's summary read, in a
 * fraction of the sheets' time. */
export const studentRecordsRosterRequestSchemaV1 = z
  .object({ contractVersion: z.literal(1), year, classId: id, operation: z.literal('roster') })
  .strict();
const classGroup = z.object({ id, label, name: label }).strict();
const rosterStudents = z
  .array(z.object({ id, name: label, situation: label }).strict())
  .max(RELATIONAL_COUNCIL_LIMITS_V3.students);
export const studentRecordsRosterResponseSchemaV1 = z.union([
  z.object({ contractVersion: z.literal(1), state: failureState }).strict(),
  z
    .object({
      contractVersion: z.literal(1),
      state: z.literal('roster'),
      year,
      /** The gradebook's stamp (`grades`), taken before this reading. */
      stamp,
      classGroup,
      students: rosterStudents,
    })
    .strict(),
]);
export type StudentRecordsRosterResponseV1 = z.infer<typeof studentRecordsRosterResponseSchemaV1>;
export type StudentRecordsRosterV1 = Extract<StudentRecordsRosterResponseV1, { state: 'roster' }>;
/** The roster of every class of the year in one reading. A class that could not be answered is left
 * out, and its own roster tells why. */
export const studentRecordsRostersRequestSchemaV1 = z
  .object({ contractVersion: z.literal(1), year, operation: z.literal('rosters') })
  .strict();
export const studentRecordsRostersResponseSchemaV1 = z.union([
  z.object({ contractVersion: z.literal(1), state: failureState }).strict(),
  z
    .object({
      contractVersion: z.literal(1),
      state: z.literal('rosters'),
      year,
      /** As the roster's. */
      stamp,
      classes: z
        .array(z.object({ classGroup, students: rosterStudents }).strict())
        .max(RELATIONAL_COUNCIL_LIMITS_V3.classes),
    })
    .strict(),
]);
export type StudentRecordsRostersResponseV1 = z.infer<typeof studentRecordsRostersResponseSchemaV1>;
/** The disciplinary records of a class's students (the Smecel's "Ocorrências"), newest first: what
 * the Conselho's phones show. Only who has some is in it. Personal data: never in a log.
 * `unlinked` asks also who of the class has records that cannot be known. */
export const studentIncidentsRequestSchemaV1 = z
  .object({
    contractVersion: z.literal(1),
    year,
    classId: id,
    operation: z.literal('incidents'),
    unlinked: z.literal(true).optional(),
  })
  .strict();
const incident = z
  .object({
    /** "ADVERTÊNCIA", "SUSPENSÃO", "OUTRAS": as the Smecel says it. */
    kind: label,
    date: z.iso.date(),
    /** The school days of a suspension; null where the Smecel leaves it blank. */
    days: z.number().int().min(0).max(366).nullable(),
    description: z
      .string()
      .min(1)
      .max(8000)
      .refine((value) => !value.includes('\0')),
  })
  .strict();
export type StudentIncidentV1 = z.infer<typeof incident>;
export const studentIncidentsResponseSchemaV1 = z.union([
  z.object({ contractVersion: z.literal(1), state: failureState }).strict(),
  z
    .object({
      contractVersion: z.literal(1),
      state: z.literal('incidents'),
      year,
      classId: id,
      students: z
        .array(z.object({ id, incidents: z.array(incident).min(1).max(500) }).strict())
        .max(RELATIONAL_COUNCIL_LIMITS_V3.students),
      // Only when asked: who of the class has no link to the Smecel's records in the Conciliação,
      // or a record whose link no longer holds. Their records are not known, which is not "none".
      unlinked: z.array(id).max(RELATIONAL_COUNCIL_LIMITS_V3.students).optional(),
    })
    .strict(),
]);
export type StudentIncidentsResponseV1 = z.infer<typeof studentIncidentsResponseSchemaV1>;
export const studentRecordsResponseSchemaV1 = z.union([
  z.object({ contractVersion: z.literal(1), state: failureState }).strict(),
  z
    .object({
      contractVersion: z.literal(1),
      state: z.literal('ready'),
      year,
      /** The stamp taken before this reading: a later one that differs may mean newer data. */
      stamp,
      /** The gradebook's stamp (`grades`), taken with `stamp`: whether the marks changed since,
       * apart from the attendance. Only when asked for. */
      grades: stamp.optional(),
      // The full name ("6º ANO A") goes on the sheet.
      classGroup,
      /** The most a term is worth and the least that passes it, first to third. */
      regime: z.array(z.object({ maximumMilli: milli, minimumMilli: milli }).strict()).length(3),
      /** The school days of the calendar marked in the ADM; null when there is none. */
      schoolDays: count.nullable(),
      students: z.array(student).max(RELATIONAL_COUNCIL_LIMITS_V3.students),
    })
    .strict(),
]);
export type StudentRecordsResponseV1 = z.infer<typeof studentRecordsResponseSchemaV1>;
export type StudentRecordsReadyV1 = Extract<StudentRecordsResponseV1, { state: 'ready' }>;

export function studentRecordsResponseMatchesV1(
  request: StudentRecordsRequestV1,
  response: StudentRecordsResponseV1,
): boolean {
  return (
    response.state !== 'ready' ||
    (response.year === request.year &&
      response.classGroup.id === request.classId &&
      new Set(response.students.map((item) => item.id)).size === response.students.length &&
      (request.councilTotals === true ||
        response.students.every((item) => item.councilTotals === undefined)))
  );
}
