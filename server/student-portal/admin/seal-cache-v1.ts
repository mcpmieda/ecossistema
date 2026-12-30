import { z } from 'zod';
import type { StudentPortalPostgresSqlV1 } from '../persistence/postgres-persistence-v1';
import { publicationDigestV1 } from '../publication/state-v1';
import type { SealStudentV1 } from './school-seals-v1';

// Bump whenever the Self conversion or the shared seal rule changes without a new edition.
// 'school-seals:2' (10/12/2026): every prepared mark, no longer the family's published view.
// 'school-seals:3' (11/12/2026): assessment seals no longer wait for the end of the trimester.
const RULE_VERSION_V1 = 'school-seals:3';
const writeV1 = z.object({
  accountId: z.uuid(),
  academicYear: z.number().int(),
  fingerprint: z.string().regex(/^[a-f0-9]{64}$/u),
  seals: z.number().int().nonnegative().safe().nullable(),
  computedAt: z.iso.datetime(),
});
export type SealCacheWriteV1 = z.infer<typeof writeV1>;
const writesV1 = z.array(writeV1).max(400);

/**
 * One student's total holds while the newest prepared edition and the class stay the same: a
 * teacher's mark for another student, a policy, a date or a release changes nothing here. In a year
 * typed in the teachers' portal it changes with the day a trimester closes, without a new edition.
 */
export const sealCacheFingerprintV1 = (
  student: SealStudentV1,
  revision: string | null,
  closedTerms: number,
) =>
  publicationDigestV1([
    RULE_VERSION_V1,
    student.accountId,
    student.studentId,
    student.classId,
    revision,
    ...(closedTerms ? [closedTerms] : []),
  ]);

/** Cache failures never change a successful response. */
export async function saveSealCacheV1(
  sql: StudentPortalPostgresSqlV1,
  input: readonly SealCacheWriteV1[],
): Promise<void> {
  try {
    const checked = writesV1.safeParse(input);
    if (!checked.success || !checked.data.length) return;
    const unique = new Map<string, SealCacheWriteV1>();
    for (const write of checked.data) {
      const key = `${write.academicYear}:${write.accountId}`;
      const previous = unique.get(key);
      if (!previous || Date.parse(previous.computedAt) <= Date.parse(write.computedAt))
        unique.set(key, write);
    }
    await sql.unsafe(
      `INSERT INTO student_portal.seal_count_cache_v1(account_id,academic_year,fingerprint,seals,computed_at)
      SELECT x.account_id,x.academic_year,x.fingerprint,x.seals,x.computed_at
      FROM jsonb_to_recordset($1::text::jsonb)
        AS x(account_id uuid,academic_year smallint,fingerprint text,seals integer,computed_at timestamptz)
      JOIN student_portal.account a ON a.id=x.account_id
      ON CONFLICT(account_id,academic_year) DO UPDATE SET fingerprint=EXCLUDED.fingerprint,seals=EXCLUDED.seals,
        computed_at=EXCLUDED.computed_at,expires_at=NULL
      WHERE seal_count_cache_v1.computed_at<=EXCLUDED.computed_at
        AND (seal_count_cache_v1.fingerprint,seal_count_cache_v1.seals)
          IS DISTINCT FROM (EXCLUDED.fingerprint,EXCLUDED.seals)`,
      [
        JSON.stringify(
          [...unique.values()].map((write) => ({
            account_id: write.accountId,
            academic_year: write.academicYear,
            fingerprint: write.fingerprint,
            seals: write.seals,
            computed_at: write.computedAt,
          })),
        ),
      ],
    );
  } catch {
    /* Optional derived data; never log identifiers, SQL, or raw database failures. */
  }
}
