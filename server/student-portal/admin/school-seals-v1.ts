import { z } from 'zod';
import { academicVersionSchemaV1 } from '../../../shared/gradebook-contracts/student-portal/academic-revision-v1';
import { brilliantSealCountV1 } from '../../../shared/student-portal-contracts/brilliant-seal-v1';
import { settingsValueV1 } from '../../../shared/student-portal-contracts/policy-v1';
import { AcademicStudentReaderPostgresV1, academicToSelfV1 } from '../academic/academic-reader-v1';
import type { publicationContextV1 } from '../publication/self-projection-reader-v1';
import { endedPeriodsV1 } from '../publication/term-closing-self-v1';

type ContextV1 = NonNullable<Awaited<ReturnType<typeof publicationContextV1>>>;
const payloadV1 = z.record(z.string(), z.unknown());

/** The student's newest prepared edition (readClosingSourceBatchV2 / readLatestSourceV2 rows). */
export type LatestSealSourceV1 = {
  payload_json?: unknown;
  class_id?: unknown;
  revision?: unknown;
};

/**
 * The trimester ends that decide the Brilhante assessment seals: the ones already past and the
 * next one to pass, when a stored total stops holding even with the same marks.
 */
export function sealCalendarV1(context: ContextV1) {
  const calendar = settingsValueV1.parse(context.policy.enforcedValue).calendar;
  const ends = [calendar.t1EndsAt, calendar.t2EndsAt, calendar.t3EndsAt];
  const now = context.now.getTime();
  const future = ends
    .map((end) => (end ? Date.parse(end) : Number.NaN))
    .filter((at) => Number.isFinite(at) && at > now);
  return {
    ends,
    ended: endedPeriodsV1(context.policy.enforcedValue, context.now),
    expiresAt: future.length ? new Date(Math.min(...future)).toISOString() : null,
  };
}

/**
 * Selos brilhantes for the school (owner decision 10/12/2026): every mark already prepared from
 * the Banco de Notas, counted as soon as a teacher records it, whatever the student may see yet.
 * Same edition reader, same Self conversion and same shared rule as the student's Portal; only the
 * family's publication and visibility gates are left out, because they decide when the student
 * sees the marks, not what the marks are. The Brilhante assessment seals still wait for the end of
 * their trimester, as in the rule. Null when the student has no edition of the current class.
 */
export function schoolSealCountV1(
  context: ContextV1,
  latest: LatestSealSourceV1 | undefined,
  reader = new AcademicStudentReaderPostgresV1(),
): number | null {
  const link = context.account.link;
  if (
    !link ||
    !latest?.revision ||
    latest.payload_json === null ||
    latest.payload_json === undefined ||
    Number(latest.class_id) !== context.policy.classId
  )
    return null;
  const revision = academicVersionSchemaV1.parse(String(latest.revision));
  const source = reader.projectPreparedSourceV2(link, revision, {
    ...payloadV1.parse(latest.payload_json),
    account_id: context.account.id,
    data_version: revision,
  });
  if (!source || source.student.profile.classId !== context.policy.classId) return null;
  const { subjects } = academicToSelfV1(source.student, context.account.id);
  return brilliantSealCountV1(subjects, sealCalendarV1(context).ended);
}
