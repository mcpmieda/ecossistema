import type { StudentPortalPostgresSqlV1 } from '../persistence/postgres-persistence-v1';
import { SCHOOL_YEAR_SQL_V1 } from '../../gradebook/application/school-year-v1';
import { saveSealCacheV1, type SealCacheWriteV1 } from './seal-cache-v1';
import { countSealsV1, SEALS_COUNTED_SQL_V1 } from './seals-read-v1';

/**
 * Students counted per minute. The first run after a rule change counts the whole school over a
 * few minutes instead of one long run; afterwards a minute finds only the students whose marks
 * were just prepared.
 */
export const SEAL_WARM_BATCH_V1 = 100;

/** The selos brilhantes of the students `where` picks (countSealsV1); the totals counted afresh are
 * stored before the answer. */
export async function countStudentSealsV1(
  sql: StudentPortalPostgresSqlV1,
  where: string,
  values: readonly unknown[] = [],
) {
  const writes: SealCacheWriteV1[] = [];
  const students = await countSealsV1(sql, where, values, writes);
  if (writes.length) await saveSealCacheV1(sql, writes);
  return students;
}

/**
 * Minute work (owner decision 10/12/2026): the selos brilhantes of every student whose newest
 * edition was prepared after the stored total, or who has none, are counted and stored, so the ADM
 * filter reads them ready. A total this pass misses is still counted on read. Returns how many
 * students were looked at.
 */
export async function warmSchoolSealsV1(sql: StudentPortalPostgresSqlV1): Promise<number> {
  const students = await countStudentSealsV1(
    sql,
    `s.academic_year=${SCHOOL_YEAR_SQL_V1} AND ${SEALS_COUNTED_SQL_V1}
      AND (c.account_id IS NULL OR e.prepared_at>c.computed_at)
    ORDER BY c.computed_at NULLS FIRST,a.id LIMIT ${SEAL_WARM_BATCH_V1}`,
  );
  return students.length;
}
