import { z } from 'zod';

/** Persisted PostgreSQL UUID in canonical shape, without assuming RFC version/variant bits. */
export const studentUidV1 = z.guid().transform((value) => value.toLowerCase());
const academicYear = z.number().int().min(1900).max(9999);
const academicStudentId = z.number().int().positive().max(2_147_483_647);
const STUDENT_IDENTITY_BATCH_LIMIT_V1 = 500;

export const studentIdentityRequestV1 = z.discriminatedUnion('source', [
  z
    .object({
      source: z.literal('gradebook'),
      academicYear,
      studentIds: z.array(academicStudentId).min(1).max(STUDENT_IDENTITY_BATCH_LIMIT_V1),
    })
    .strict(),
  z
    .object({
      source: z.literal('portal'),
      academicYear,
      accountIds: z.array(studentUidV1).min(1).max(STUDENT_IDENTITY_BATCH_LIMIT_V1),
    })
    .strict(),
]);
/** Presentation names preserve the complete authorized report value. */
export const STUDENT_NAME_MAX_LENGTH_V1 = 300;
