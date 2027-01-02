import { z } from 'zod';
import { LESSONS_MOST_V1 } from '../../../../shared/teachers/assistant-v1';
import { CASES_MOST_V1 } from '../../../../shared/teachers/improve-v1';
import {
  GODPARENTS_MOST_V1,
  type TeachersPanelChangeV1,
} from '../../../../shared/teachers/panel-v1';
import { robotVoiceSchemaV1 } from './aloud-v1';
import { askedIdSchemaV1 } from './asked-v1';
import { marksSchemaV1, portalIdSchemaV1 as classId } from './portal-request-v1';

const day = z.iso.date();
const trimester = z.union([z.literal(1), z.literal(2), z.literal(3)]);
const period = z.union([trimester, z.literal(4)]);
const subject = z.string().min(1).max(120);
const godparents = z
  .array(z.guid())
  .max(GODPARENTS_MOST_V1)
  .refine((oids) => new Set(oids).size === oids.length);
const op = <Name extends string, Shape extends z.ZodRawShape>(operation: Name, shape: Shape) =>
  z.object({ operation: z.literal(operation), ...shape }).strict();

export const teachersPanelYearSchemaV1 = z.coerce.number().int().min(2000).max(9999);
/** The trimester whose second assessment is asked for (`?segunda`). */
export const secondAssessmentSchemaV1 = z.coerce.number().pipe(trimester);
/** What of the history of the grades is asked for (`?historico`). */
export const markHistorySchemaV1 = z.object({
  classId: classId.transform(Number).nullable(),
  subject: subject.nullable(),
  teacher: z.guid().nullable(),
  before: z
    .string()
    .regex(/^[1-9]\d{0,17}$/u)
    .nullable(),
});
export const teachersPanelChangeSchemaV1 = z.discriminatedUnion('operation', [
  op('open', { open: z.boolean() }),
  op('access', { oid: z.guid(), access: z.boolean() }),
  op('past-years', { on: z.boolean() }),
  op('since', { year: teachersPanelYearSchemaV1, since: day }),
  op('link', { code: z.string().regex(/^[1-9]\d{0,11}$/u), oid: z.guid().nullable() }),
  op('room', { classId, room: z.number().int().min(1).max(8) }),
  op('godparents', { classId, before: godparents, oids: godparents }),
  op('source', { source: z.enum(['portal', 'planilhas']) }),
  op('term', { term: period, closesOn: day.nullable() }),
  op('release', { classId, subject, term: period, until: day }),
  op('unrelease', { classId, subject, term: period }),
  op('second-assessment', { term: trimester, marks: marksSchemaV1(20_000) }),
  op('resource', { id: z.string().min(1).max(40), active: z.boolean() }),
  op('unbook', { id: z.uuid() }),
  op('notice', { text: z.string().trim().min(1).max(160), until: day }),
  op('unnotice', { id: z.uuid() }),
  op('lessons', {
    before: z.string().max(LESSONS_MOST_V1),
    lessons: z.string().trim().max(LESSONS_MOST_V1),
  }),
  op('solved', {
    ids: z.array(askedIdSchemaV1).min(1).max(CASES_MOST_V1),
    isSolved: z.boolean(),
  }),
  op('assistant', {
    on: z.boolean().optional(),
    grades: z.boolean().optional(),
    bookings: z.boolean().optional(),
    voice: z.boolean().optional(),
    keeps: z.boolean().optional(),
    way: z.enum(['both', 'claude']).optional(),
    ears: z.enum(['browser', 'cloudflare']).optional(),
    model: z.enum(['opus', 'sonnet', 'haiku']).optional(),
    ...robotVoiceSchemaV1.partial().shape,
    perDay: z.int32().min(1).optional(),
    monthLimit: z.number().int().min(0).max(1000).optional(),
  }),
]) satisfies z.ZodType<TeachersPanelChangeV1>;
