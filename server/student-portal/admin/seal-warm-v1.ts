import { z } from 'zod';
import type {
  StudentPortalPostgresQueryV1,
  StudentPortalPostgresSqlV1,
} from '../persistence/postgres-persistence-v1';
import { authNowV1 } from '../auth/transaction-v1';
import { sealContextsBatchV1 } from './seal-source-batch-v1';
import { saveSealCacheV1, type SealCacheWriteV1 } from './seal-cache-v1';
import { countSealsV1 } from './seals-read-v1';

/**
 * Students counted per minute. The first run after a rule change counts the whole school over a
 * few minutes instead of one long run; afterwards a minute finds only the students whose marks
 * were just prepared.
 */
export const SEAL_WARM_BATCH_V1 = 100;
const staleIdsV1 = z.array(z.object({ id: z.uuid() })).max(SEAL_WARM_BATCH_V1);

/**
 * Minute work (owner decision 10/12/2026): the selos brilhantes of every student whose newest
 * edition was prepared after the stored total, whose total expired at a trimester end, or who has
 * none, are counted and stored, so the ADM filter reads them ready. The cheap first statement
 * reads no academic payload; the counting is the ADM read's own (countSealsV1), which checks each
 * total against the current edition, so a total this pass misses is still counted on read.
 * Returns how many students were looked at.
 */
/**
 * The selos brilhantes of the accounts `select` picks, counted as the ADM read counts them
 * (countSealsV1) in one read-only snapshot; the totals counted afresh are stored after it.
 */
export async function countAccountSealsV1(
  sql: StudentPortalPostgresSqlV1,
  select: (tx: StudentPortalPostgresQueryV1) => Promise<readonly string[]>,
): Promise<ReadonlyMap<string, number | null>> {
  const writes: SealCacheWriteV1[] = [];
  const counts = await sql.begin(async (tx) => {
    await tx.unsafe('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY');
    const now = await authNowV1(tx);
    const ids = await select(tx);
    if (!ids.length) return new Map<string, number | null>();
    const contexts = await sealContextsBatchV1(tx, [...ids], now);
    return countSealsV1(tx, [...contexts.values()], writes);
  });
  if (writes.length) await saveSealCacheV1(sql, writes);
  return counts;
}

export async function warmSchoolSealsV1(sql: StudentPortalPostgresSqlV1): Promise<number> {
  let looked = 0;
  await countAccountSealsV1(sql, async (tx) => {
    // A stored total counts the edition its read saw, prepared before it was computed. An
    // edition committed during that read with an earlier prepared_at is not caught here; the
    // read compares the edition itself (fingerprint) and counts it again. A total stored with an
    // expiry comes from the rule that waited for the trimester ends (before 11/12/2026).
    const stale = staleIdsV1.parse(
      await tx.unsafe(
        `SELECT a.id FROM student_portal.account a
        CROSS JOIN student_portal.publication_source_head_v2 h
        LEFT JOIN student_portal.seal_count_cache_v1 c ON c.account_id=a.id
        LEFT JOIN LATERAL (SELECT prepared_at FROM student_portal.publication_source_v2
          WHERE academic_year=2026 AND student_id=a.gradebook_student_id AND generation=h.generation
            AND revision<=h.revision ORDER BY revision DESC LIMIT 1) s ON true
        WHERE h.academic_year=2026 AND a.academic_year=2026 AND a.closed_at IS NULL AND NOT a.blocked
          AND a.eligibility='eligible' AND a.gradebook_student_id IS NOT NULL
          AND (c.account_id IS NULL OR c.expires_at IS NOT NULL OR s.prepared_at>c.computed_at)
        ORDER BY c.computed_at NULLS FIRST,a.id LIMIT ${SEAL_WARM_BATCH_V1}`,
      ),
    );
    looked = stale.length;
    return stale.map((row) => row.id);
  });
  return looked;
}
