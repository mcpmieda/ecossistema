import { z } from 'zod';
import {
  accountFromRowV1,
  type StudentPortalPostgresQueryV1,
} from '../persistence/postgres-persistence-v1';
import { accountScopeV1 } from '../auth/transaction-v1';
import {
  createPolicyResolutionMemoV1,
  resolvePolicySnapshotRowsV1,
} from '../policies/policy-service-v1';
import {
  publicationContextFromRowsV1,
  PUBLICATION_PROFILE_SQL_V1,
} from '../publication/self-projection-reader-v1';
import { STUDENT_SETTINGS_SQL_V1 } from './account-read-context-v2';

/** A student with an account, in one school year: what the seals are counted for. */
export type SealContextV1 = NonNullable<ReturnType<typeof publicationContextFromRowsV1>>;
// Built once: a schema created for each student costs more than the validation it performs.
const studentIdsV1 = z.array(z.number().int().positive().safe()).min(1).max(200);
const studentV1 = z.object({
  academic_year: z.number().int(),
  student_id: z.number().int().positive(),
});

/** Only previously selected student IDs enter this read-only request-local snapshot. */
export async function sealContextsBatchV1(
  tx: StudentPortalPostgresQueryV1,
  input: readonly number[],
  now: Date,
) {
  const rows = await tx.unsafe(
    `SELECT a.id,a.student_uid,a.auth_state,a.blocked,a.version,a.security_version,a.version::text AS account_version,
      s.academic_year,s.student_id,s.class_id,s.shift,true AS resolved,${PUBLICATION_PROFILE_SQL_V1},
      ${STUDENT_SETTINGS_SQL_V1} AS settings_rows
    FROM student_portal.student_year_v1 s JOIN student_portal.account a ON a.id=s.account_id
    WHERE s.student_id IN (SELECT value::integer FROM jsonb_array_elements_text($1::text::jsonb))
      AND s.class_id IS NOT NULL AND (s.status IS NULL OR s.status IN (1,2,7)) AND NOT a.blocked`,
    [JSON.stringify(studentIdsV1.parse(input))],
  );
  const contexts = new Map<number, SealContextV1>();
  const policies = createPolicyResolutionMemoV1();
  for (const row of rows) {
    const account = accountFromRowV1(row);
    const student = studentV1.parse(row);
    const link = { academicYear: student.academic_year, studentId: student.student_id };
    const policy = await resolvePolicySnapshotRowsV1(
      accountScopeV1(link.academicYear, account.id),
      [row],
      policies,
    );
    const context = publicationContextFromRowsV1({ account, student: link, policy, now }, [row]);
    if (context) contexts.set(link.studentId, context);
  }
  return contexts;
}
