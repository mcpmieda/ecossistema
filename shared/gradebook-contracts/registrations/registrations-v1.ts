import { z } from 'zod';
import { gradebookAcademicYearSchemaV2 as year } from '../academic-year-v2';
import { RELATIONAL_COUNCIL_LIMITS_V3 } from '../council/relational-council-v3';
import {
  previousCouncilClassSchemaV1,
  previousCouncilStudentSchemaV1,
} from './previous-council-v1';

/*
 * Cadastros: who the previous year's Conselho approved, class by class; who is "Não reprova" or
 * Assistido; and the roll call of a class, on paper and in "Reorganizar chamada".
 */
const { id, number, name, value, inherited } = previousCouncilStudentSchemaV1.shape;
/** What the school marks on a student: 1, "Não reprova"; 2, Assistido (gradebook.vinculo.situacao). */
const schoolMark = z.union([z.literal(1), z.literal(2)]);
export type SchoolMarkV1 = z.infer<typeof schoolMark>;
/** Asks for who is marked too, each with the `mark`: neither goes to the Conselho, so the list of the
 * previous one leaves them out. */
const marked = z.literal(true).optional();
const digest = z.string().regex(/^[a-f0-9]{64}$/u);

/** Operations that only read; the ADM limiter and the service both use this list. */
export const REGISTRATIONS_READ_OPERATIONS_V1 = [
  'classes',
  'students',
  'roll',
  'reorganize-preview',
] as const;

export const registrationsRequestSchemaV1 = z.discriminatedUnion('operation', [
  z.object({ contractVersion: z.literal(1), operation: z.literal('classes'), year }).strict(),
  z
    .object({
      contractVersion: z.literal(1),
      operation: z.literal('students'),
      year,
      classId: id,
      marked,
    })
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
  // The whole class at once: every active student reads the mark (or, with null, loses the one made
  // by hand).
  z
    .object({
      contractVersion: z.literal(1),
      operation: z.literal('save-class'),
      year,
      classId: id,
      value,
      marked,
    })
    .strict(),
  // Marks a student of the class "Não reprova" or Assistido, or takes the mark back (null): from 2027
  // on, when no Relação says it.
  z
    .object({
      contractVersion: z.literal(1),
      operation: z.literal('mark'),
      year,
      studentId: id,
      mark: schoolMark.nullable(),
    })
    .strict(),
  // The class as it goes to paper: who is in the classroom, by number.
  z
    .object({ contractVersion: z.literal(1), operation: z.literal('roll'), year, classId: id })
    .strict(),
  // Who changes number if the roll call of the class, or of every class of the year (null), is put
  // in alphabetical order again.
  z
    .object({
      contractVersion: z.literal(1),
      operation: z.literal('reorganize-preview'),
      year,
      classId: id.nullable(),
    })
    .strict(),
  // Does it, as long as it still changes what the preview (`digest`) showed.
  z
    .object({
      contractVersion: z.literal(1),
      operation: z.literal('reorganize'),
      year,
      classId: id.nullable(),
      digest,
    })
    .strict(),
]);
export type RegistrationsRequestV1 = z.infer<typeof registrationsRequestSchemaV1>;

const classes = z
  .object({
    contractVersion: z.literal(1),
    state: z.literal('ready'),
    operation: z.literal('classes'),
    year,
    /** Whether "Reorganizar chamada" is offered: from 2027 on, until a workbook of grades is read
     * (it finds each student by the number). */
    reorganizable: z.boolean(),
    classes: z.array(previousCouncilClassSchemaV1).max(RELATIONAL_COUNCIL_LIMITS_V3.classes),
  })
  .strict();
const student = previousCouncilStudentSchemaV1.extend({ mark: schoolMark.optional() }).strict();
export type RegistrationsStudentV1 = z.infer<typeof student>;
const roster = z.array(student).max(RELATIONAL_COUNCIL_LIMITS_V3.students);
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
/** The student's class as it reads after the mark, who is marked included. */
const markedStudent = z
  .object({
    contractVersion: z.literal(1),
    state: z.literal('ready'),
    operation: z.literal('mark'),
    year,
    studentId: id,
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
    /** The mark as it reads after the write: one taken back leaves the one of the year before. */
    value,
    inherited,
  })
  .strict();
const roll = z
  .object({
    contractVersion: z.literal(1),
    state: z.literal('ready'),
    operation: z.literal('roll'),
    year,
    classId: id,
    students: z
      .array(z.object({ number, name }).strict())
      .max(RELATIONAL_COUNCIL_LIMITS_V3.students),
  })
  .strict();
/** Only who changes number, class by class in the order of the page; none when the roll call is
 * already in order. */
const reorganizePreview = z
  .object({
    contractVersion: z.literal(1),
    state: z.literal('ready'),
    operation: z.literal('reorganize-preview'),
    year,
    classId: id.nullable(),
    digest,
    classes: z
      .array(
        z
          .object({
            id,
            name,
            changes: z.array(z.object({ name, from: number, to: number }).strict()).min(1),
          })
          .strict(),
      )
      .max(RELATIONAL_COUNCIL_LIMITS_V3.classes),
  })
  .strict();
const reorganized = z
  .object({
    contractVersion: z.literal(1),
    state: z.literal('ready'),
    operation: z.literal('reorganize'),
    year,
    classId: id.nullable(),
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
      /** The roll call changed since its preview. */
      'conflict',
    ]),
  })
  .strict();
export const registrationsResponseSchemaV1 = z.union([
  classes,
  students,
  saved,
  savedClass,
  markedStudent,
  roll,
  reorganizePreview,
  reorganized,
  failure,
]);
export type RegistrationsResponseV1 = z.infer<typeof registrationsResponseSchemaV1>;
export type RegistrationsFailureV1 = z.infer<typeof failure>['state'];

/** Whether an answer is the one asked for: same operation, year and class or student. */
export function registrationsResponseMatchesV1(
  request: RegistrationsRequestV1,
  response: RegistrationsResponseV1,
): boolean {
  if (response.state !== 'ready') return true;
  if (response.operation !== request.operation || response.year !== request.year) return false;
  if ('classId' in request) return 'classId' in response && response.classId === request.classId;
  if ('studentId' in request)
    return 'studentId' in response && response.studentId === request.studentId;
  return true;
}
