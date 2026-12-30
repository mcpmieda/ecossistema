import { z } from 'zod';
import type {
  MarkV1,
  RecoveryMarkV1,
  TeachersPortalChangeV1,
} from '../../../../shared/teachers/portal-v1';

const day = z.iso.date();
const id = z.string().regex(/^[1-9]\d{0,9}$/u);
export const portalIdSchemaV1 = id;
const term = z.union([z.literal(1), z.literal(2), z.literal(3)]);
/** Two decimals at most: a grade is kept in thousandths. */
const points = z
  .number()
  .min(0)
  .max(1000)
  .refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6);
const mark: z.ZodType<MarkV1> = z.union([points, z.literal('NF'), z.null()]);
/** Some grades, each once: the second time would be measured against what the first replaced. */
export const marksSchemaV1 = (most: number) =>
  z
    .array(z.object({ part: id, student: id, from: mark, to: mark }).strict())
    .min(1)
    .max(most)
    .refine(
      (marks) => new Set(marks.map((item) => `${item.part} ${item.student}`)).size === marks.length,
    );
const recovery: z.ZodType<RecoveryMarkV1> = z.union([points, z.literal('NC'), z.null()]);
const name = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[^\p{Cc}]+$/u);
const also = z.array(id).max(60);
const op = <Name extends string, Shape extends z.ZodRawShape>(operation: Name, shape: Shape) =>
  z.object({ operation: z.literal(operation), ...shape }).strict();

export const teachersPortalChangeSchemaV1 = z.discriminatedUnion('operation', [
  op('marks', { id, marks: marksSchemaV1(600) }),
  op('activity', {
    id,
    also,
    part: id.nullable(),
    term,
    name,
    max: points.refine((value) => value > 0),
    from: day.nullable(),
    to: day.nullable(),
  }),
  op('drop-activity', { id, part: id }),
  op('assessments', { id, also, term, first: points.refine((value) => value > 0) }),
  op('recoveries', {
    id,
    marks: z
      .array(z.object({ student: id, term, from: recovery, to: recovery }).strict())
      .min(1)
      .max(150)
      .refine(
        (marks) =>
          new Set(marks.map((item) => `${item.student} ${item.term}`)).size === marks.length,
      ),
  }),
  op('settle', { id, student: id }),
  op('unsettle', { id, student: id }),
  op('seats', { id, seats: z.array(id.nullable()).max(80) }),
  op('book', {
    id,
    resource: z.string().min(1).max(40),
    day,
    lesson: z.number().int().min(1).max(8),
  }),
  op('unbook', { booking: z.uuid() }),
  op('reminders', {
    reminders: z
      .array(z.object({ text: z.string().trim().min(1).max(60), done: z.boolean() }).strict())
      .max(20),
  }),
]) satisfies z.ZodType<TeachersPortalChangeV1>;
export const teacherAccountSchemaV1 = z.guid();
