import { z } from 'zod';
import { academicVersionSchemaV1 } from '../../../shared/gradebook-contracts/student-portal/academic-revision-v1';
import type {
  StudentPortalPostgresQueryV1,
  StudentPortalPostgresSqlV1,
} from '../persistence/postgres-persistence-v1';
import { publicationDigestV1 } from '../publication/state-v1';
import type { SealContextV1 } from './seal-source-batch-v1';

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
  expiresAt: z.iso.datetime().nullable(),
});
export type SealCacheWriteV1 = z.infer<typeof writeV1>;
type SealCachePlanV1 = {
  write: Omit<SealCacheWriteV1, 'seals'>;
  hit: { seals: number | null } | null;
};
const writesV1 = z.array(writeV1).max(400);
const revisionV1 = academicVersionSchemaV1.nullable();

/**
 * One student's total holds while the newest prepared edition and the class stay the same: a
 * teacher's mark for another student, a policy, a date or a release changes nothing here.
 */
export function sealCacheFingerprintV1(context: SealContextV1, revision: string | null) {
  return {
    fingerprint: publicationDigestV1([
      RULE_VERSION_V1,
      context.account.id,
      context.profile.link.studentId,
      context.policy.classId,
      revision,
    ]),
    expiresAt: null,
  };
}

/**
 * The stored totals with the newest edition of each student, in one statement and without any
 * academic payload. Fresh authorization/policy contexts are mandatory.
 */
export async function readSealCacheV1(
  tx: StudentPortalPostgresQueryV1,
  contexts: readonly SealContextV1[],
) {
  const plans = new Map<number, SealCachePlanV1>();
  if (!contexts.length) return plans;
  const rows = await tx.unsafe(
    `SELECT t.student_id,h.generation||':'||s.revision::text AS revision,
      c.fingerprint,c.seals,c.computed_at,c.expires_at
    FROM jsonb_to_recordset($1::text::jsonb) AS t(account_id uuid,academic_year smallint,student_id integer)
    JOIN student_portal.publication_source_head_v2 h ON h.academic_year=t.academic_year
    LEFT JOIN LATERAL (SELECT revision FROM student_portal.publication_source_v2
      WHERE academic_year=t.academic_year AND student_id=t.student_id AND generation=h.generation
        AND revision<=h.revision ORDER BY revision DESC LIMIT 1) s ON true
    LEFT JOIN student_portal.seal_count_cache_v1 c ON c.account_id=t.account_id AND c.academic_year=t.academic_year`,
    [
      JSON.stringify(
        contexts.map(({ profile: { accountId, link } }) => ({
          account_id: accountId,
          academic_year: link.academicYear,
          student_id: link.studentId,
        })),
      ),
    ],
  );
  const stored = new Map(rows.map((row) => [Number(row.student_id), row]));
  for (const context of contexts) {
    const { accountId, link } = context.profile;
    const row = stored.get(link.studentId);
    // No publication head yet: nothing is prepared, nothing is cached.
    if (!row) continue;
    const revision = revisionV1.safeParse(row.revision ?? null);
    if (!revision.success) continue;
    const { fingerprint, expiresAt } = sealCacheFingerprintV1(context, revision.data);
    const write = {
      accountId,
      academicYear: link.academicYear,
      fingerprint,
      computedAt: context.now.toISOString(),
      expiresAt,
    };
    const instant = (input: unknown) => {
      if (input === null) return null;
      let value;
      if (input instanceof Date) {
        value = input;
      } else if (typeof input === 'string') {
        value = new Date(input);
      } else {
        value = null;
      }
      return value && Number.isFinite(value.getTime()) ? value.toISOString() : undefined;
    };
    const saved =
      row.fingerprint === null || row.fingerprint === undefined
        ? null
        : writeV1.safeParse({
            accountId,
            academicYear: link.academicYear,
            fingerprint: row.fingerprint,
            seals: row.seals,
            computedAt: instant(row.computed_at),
            expiresAt: instant(row.expires_at),
          });
    const hit =
      saved?.success &&
      saved.data.fingerprint === fingerprint &&
      Date.parse(saved.data.computedAt) <= context.now.getTime() &&
      (saved.data.expiresAt === null || Date.parse(saved.data.expiresAt) > context.now.getTime())
        ? { seals: saved.data.seals }
        : null;
    plans.set(link.studentId, { write, hit });
  }
  return plans;
}

/** Called only after the read-only snapshot commits. Cache failures never change a successful response. */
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
      `INSERT INTO student_portal.seal_count_cache_v1(account_id,academic_year,fingerprint,seals,computed_at,expires_at)
      SELECT x.account_id,x.academic_year,x.fingerprint,x.seals,x.computed_at,x.expires_at
      FROM jsonb_to_recordset($1::text::jsonb)
        AS x(account_id uuid,academic_year smallint,fingerprint text,seals integer,computed_at timestamptz,expires_at timestamptz)
      JOIN student_portal.account a ON a.id=x.account_id
      ON CONFLICT(account_id,academic_year) DO UPDATE SET fingerprint=EXCLUDED.fingerprint,seals=EXCLUDED.seals,
        computed_at=EXCLUDED.computed_at,expires_at=EXCLUDED.expires_at
      WHERE seal_count_cache_v1.computed_at<=EXCLUDED.computed_at
        AND (seal_count_cache_v1.fingerprint,seal_count_cache_v1.seals,seal_count_cache_v1.expires_at)
          IS DISTINCT FROM (EXCLUDED.fingerprint,EXCLUDED.seals,EXCLUDED.expires_at)`,
      [
        JSON.stringify(
          [...unique.values()].map((write) => ({
            account_id: write.accountId,
            academic_year: write.academicYear,
            fingerprint: write.fingerprint,
            seals: write.seals,
            computed_at: write.computedAt,
            expires_at: write.expiresAt,
          })),
        ),
      ],
    );
  } catch {
    /* Optional derived data; never log identifiers, SQL, or raw database failures. */
  }
}
