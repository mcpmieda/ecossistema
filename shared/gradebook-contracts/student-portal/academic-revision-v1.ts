import { z } from 'zod';
import { portalYearV1 } from '../../student-portal-contracts/core-v1';

export const portalAcademicLinkSchemaV1 = z
  .object({
    academicYear: portalYearV1,
    studentId: z.number().int().positive().safe(),
  })
  .strict();
// Durable generation + counter: never reset/reuse a version after reset or restore.
export const academicVersionSchemaV1 = z.string().regex(/^[a-f0-9]{32}:[1-9]\d{0,19}$/u);
export type PortalAcademicLinkV1 = z.infer<typeof portalAcademicLinkSchemaV1>;
