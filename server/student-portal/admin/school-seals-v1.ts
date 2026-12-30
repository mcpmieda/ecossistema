import { z } from 'zod';
import { academicVersionSchemaV1 } from '../../../shared/gradebook-contracts/student-portal/academic-revision-v1';
import { brilliantSealCountV1 } from '../../../shared/student-portal-contracts/brilliant-seal-v1';
import { AcademicStudentReaderPostgresV1, academicToSelfV1 } from '../academic/academic-reader-v1';

const payloadV1 = z.record(z.string(), z.unknown());

/** A student with an account, in one school year: what the seals are counted for. */
export type SealStudentV1 = Readonly<{
  accountId: string;
  academicYear: number;
  studentId: number;
  classId: number;
}>;
/** The student's newest prepared edition (readLatestSourceBatchV2). */
export type LatestSealSourceV1 = {
  payload_json?: unknown;
  year_points?: unknown;
  closed_terms?: unknown;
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
  { accountId, academicYear, studentId, classId }: SealStudentV1,
  latest: LatestSealSourceV1 | undefined,
  reader = new AcademicStudentReaderPostgresV1(),
): number | null {
  if (
    !latest?.revision ||
    latest.payload_json === null ||
    latest.payload_json === undefined ||
    Number(latest.class_id) !== classId
  )
    return null;
  const revision = academicVersionSchemaV1.parse(latest.revision);
  const source = reader.projectPreparedSourceV2({ academicYear, studentId }, revision, {
    ...payloadV1.parse(latest.payload_json),
    year_points: latest.year_points,
    closed_terms: latest.closed_terms,
    account_id: accountId,
    data_version: revision,
  });
  if (source?.student.profile.classId !== classId) return null;
  const { subjects } = academicToSelfV1(source.student, accountId);
  return brilliantSealCountV1(subjects);
}
