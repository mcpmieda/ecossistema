import { z } from 'zod';
import type {
  StudentPortalPostgresQueryV1,
  StudentPortalPostgresSqlV1,
} from '../persistence/postgres-persistence-v1';
import { authNowV1 } from '../auth/transaction-v1';
import { SCHOOL_YEAR_SQL_V1 } from '../../gradebook/application/school-year-v1';
import { saveSealCacheV1, type SealCacheWriteV1 } from './seal-cache-v1';
import { countSealsV1, loadSealContextsV1 } from './seals-read-v1';

/**
 * Students counted per minute. The first run after a rule change counts the whole school over a
 * few minutes instead of one long run; afterwards a minute finds only the students whose marks
 * were just prepared.
 */
export const SEAL_WARM_BATCH_V1 = 100;
const staleIdsV1 = z
  .array(z.object({ student_id: z.number().int().positive() }))
  .max(SEAL_WARM_BATCH_V1);

/**
 * The selos brilhantes of the students `select` picks, counted as the ADM read counts them
 * (countSealsV1) in one read-only snapshot; the totals counted afresh are stored after it.
 */
export async function countStudentSealsV1(
  sql: StudentPortalPostgresSqlV1,
  select: (tx: StudentPortalPostgresQueryV1) => Promise<readonly number[]>,
): Promise<ReadonlyMap<number, number | null>> {
  const writes: SealCacheWriteV1[] = [];
  const counts = await sql.begin(async (tx) => {
    await tx.unsafe('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY');
    const now = await authNowV1(tx);
    const ids = await select(tx);
    if (!ids.length) return new Map<number, number | null>();
    const contexts = await loadSealContextsV1(tx, ids, now);
    return countSealsV1(tx, [...contexts.values()], writes);
  });
  if (writes.length) await saveSealCacheV1(sql, writes);
  return counts;
}

/**
 * Minute work (owner decision 10/12/2026): the selos brilhantes of every student whose newest
 * edition was prepared after the stored total, or who has none, are counted and stored, so the ADM
 * filter reads them ready. The cheap first statement reads no academic payload; the counting is the
 * ADM read's own (countSealsV1), which checks each total against the current edition, so a total
 * this pass misses is still counted on read. Returns how many students were looked at.
 */
export async function warmSchoolSealsV1(sql: StudentPortalPostgresSqlV1): Promise<number> {
  let looked = 0;
  await countStudentSealsV1(sql, async (tx) => {
    // A stored total counts the edition its read saw, prepared before it was computed. An
    // edition committed during that read with an earlier prepared_at is not caught here; the
    // read compares the edition itself (fingerprint) and counts it again. A total stored with an
    // expiry comes from the rule that waited for the trimester ends (before 11/12/2026).
    const stale = staleIdsV1.parse(
      await tx.unsafe(
        `SELECT s.student_id FROM student_portal.student_year_v1 s
        JOIN student_portal.account a ON a.id=s.account_id AND NOT a.blocked
        JOIN student_portal.publication_source_head_v2 h ON h.academic_year=s.academic_year
        LEFT JOIN student_portal.seal_count_cache_v1 c ON c.account_id=a.id AND c.academic_year=s.academic_year
        LEFT JOIN LATERAL (SELECT prepared_at FROM student_portal.publication_source_v2
          WHERE academic_year=s.academic_year AND student_id=s.student_id AND generation=h.generation
            AND revision<=h.revision ORDER BY revision DESC LIMIT 1) e ON true
        WHERE s.academic_year=${SCHOOL_YEAR_SQL_V1}
          AND s.class_id IS NOT NULL AND (s.status IS NULL OR s.status IN (1,2,7))
          AND (c.account_id IS NULL OR c.expires_at IS NOT NULL OR e.prepared_at>c.computed_at)
        ORDER BY c.computed_at NULLS FIRST,a.id LIMIT ${SEAL_WARM_BATCH_V1}`,
      ),
    );
    looked = stale.length;
    return stale.map((row) => row.student_id);
  });
  return looked;
}
