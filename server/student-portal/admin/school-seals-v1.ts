import { z } from 'zod';
import { academicVersionSchemaV1 } from '../../../shared/gradebook-contracts/student-portal/academic-revision-v1';
import { brilliantSealCountV1 } from '../../../shared/student-portal-contracts/brilliant-seal-v1';
import { AcademicStudentReaderPostgresV1, academicToSelfV1 } from '../academic/academic-reader-v1';
import type { SealContextV1 } from './seal-source-batch-v1';

const payloadV1 = z.record(z.string(), z.unknown());

/** The student's newest prepared edition (readLatestSourceBatchV2). */
export type LatestSealSourceV1 = {
  payload_json?: unknown;
  class_id?: unknown;
  revision?: unknown;
};

/**
 * Selos brilhantes for the school (owner decision 10/12/2026): every mark already prepared from
 * the Banco de Notas, counted as soon as a teacher records it, whatever the student may see yet.
 * Same edition reader, same Self conversion and same shared rule as the student's Portal; only the
 * family's publication and visibility gates are left out, because they decide when the student
 * sees the marks, not what the marks are. No date holds a seal back (owner decision 11/12/2026).
 * Null when the student has no edition of the current class.
 */
export function schoolSealCountV1(
  context: SealContextV1,
  latest: LatestSealSourceV1 | undefined,
  reader = new AcademicStudentReaderPostgresV1(),
): number | null {
  if (
    !latest?.revision ||
    latest.payload_json === null ||
    latest.payload_json === undefined ||
    Number(latest.class_id) !== context.policy.classId
  )
    return null;
  const revision = academicVersionSchemaV1.parse(latest.revision);
  const source = reader.projectPreparedSourceV2(context.profile.link, revision, {
    ...payloadV1.parse(latest.payload_json),
    account_id: context.account.id,
    data_version: revision,
  });
  if (!source || source.student.profile.classId !== context.policy.classId) return null;
  const { subjects } = academicToSelfV1(source.student, context.account.id);
  return brilliantSealCountV1(subjects);
}
