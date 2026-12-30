import { z } from 'zod';
import {
  adminReadResponseV2,
  type AdminReadQueryV2,
} from '../../../shared/student-portal-contracts/admin-read-v2';
import { AcademicStudentReaderPostgresV1 } from '../academic/academic-reader-v1';
import { ENROLLED_STUDENT_SQL_V1 } from '../auth/student-years-v1';
import { type StudentPortalPostgresQueryV1 } from '../persistence/postgres-persistence-v1';
import { readLatestSourceBatchV2 } from '../publication/scoped-source-v2';
import { sealCacheFingerprintV1, type SealCacheWriteV1 } from './seal-cache-v1';
import { schoolSealCountV1, type LatestSealSourceV1 } from './school-seals-v1';

/** The accounts a school read names: 1 to 400, case-insensitively distinct. */
const selectedAccountIdsV1 = z
  .array(z.uuid())
  .min(1)
  .max(400)
  .transform((ids) => ids.map((id) => id.toLowerCase()))
  .refine((ids) => new Set(ids).size === ids.length);

/** Whose seals are counted: an account that is not blocked, a class of the year and a year with
 * prepared marks. Over the statement of `countSealsV1`. */
export const SEALS_COUNTED_SQL_V1 =
  '(NOT a.blocked AND h.academic_year IS NOT NULL AND s.class_id IS NOT NULL AND (s.status IS NULL OR s.status IN (1,2,7)))';
const rowsV1 = z.array(
  z.object({
    account_id: z.uuid(),
    academic_year: z.number().int(),
    student_id: z.number().int().positive().safe(),
    class_id: z.number().int().positive().safe().nullable(),
    counted: z.boolean().nullable(),
    revision: z.string().nullable(),
    fingerprint: z.string().nullable(),
    seals: z.number().int().nonnegative().safe().nullable(),
    closed_terms: z.number().int().nullable(),
    now: z.coerce.date(),
  }),
);
const revisionOfV1 = (latest: LatestSealSourceV1 | undefined) =>
  typeof latest?.revision === 'string' ? latest.revision : null;

/**
 * The selos brilhantes of the students `where` picks (over `student_year_v1 s`, the account `a`, the
 * year's prepared marks `h`, the newest edition `e` and the stored total `c`), current as soon as a mark
 * is prepared (schoolSealCountV1). One statement brings the stored totals with what each one depends on;
 * a student whose newest edition changed since is counted again here, from that edition, and the new
 * total is queued for storage. Null: not counted, or an edition that cannot be read.
 */
export async function countSealsV1(
  tx: StudentPortalPostgresQueryV1,
  where: string,
  values: readonly unknown[],
  pendingCacheWrites: SealCacheWriteV1[],
) {
  const rows = rowsV1.parse(
    Array.from(
      await tx.unsafe(
        `SELECT s.account_id,s.academic_year,s.student_id,s.class_id,${SEALS_COUNTED_SQL_V1} AS counted,
          h.generation||':'||e.revision::text AS revision,c.fingerprint,c.seals,y.closed_terms,
          statement_timestamp() AS now
        FROM student_portal.student_year_v1 s
        LEFT JOIN student_portal.academic_year_policy_v1 y ON y.academic_year=s.academic_year
        LEFT JOIN student_portal.account a ON a.id=s.account_id
        LEFT JOIN student_portal.publication_source_head_v2 h ON h.academic_year=s.academic_year
        LEFT JOIN LATERAL (SELECT revision,prepared_at FROM student_portal.publication_source_v2
          WHERE academic_year=s.academic_year AND student_id=s.student_id AND generation=h.generation
            AND revision<=h.revision ORDER BY revision DESC LIMIT 1) e ON true
        LEFT JOIN student_portal.seal_count_cache_v1 c ON c.account_id=a.id AND c.academic_year=s.academic_year
        WHERE ${where}`,
        [...values],
      ),
    ),
  );
  const students = rows.map((row) => ({
    accountId: row.account_id,
    academicYear: row.academic_year,
    studentId: row.student_id,
    seals: null as number | null,
  }));
  const misses = rows.flatMap((row, index) => {
    if (!row.counted || row.class_id === null) return [];
    const student = students[index]!;
    const counted = { ...student, classId: row.class_id };
    const fingerprint = sealCacheFingerprintV1(counted, row.revision, row.closed_terms ?? 0);
    if (row.fingerprint !== fingerprint) return [{ row, student, counted, fingerprint }];
    student.seals = row.seals;
    return [];
  });
  const latest = new Map<number, LatestSealSourceV1>();
  for (let offset = 0; offset < misses.length; offset += 200)
    for (const row of await readLatestSourceBatchV2(
      tx,
      misses.slice(offset, offset + 200).map(({ student }) => student.studentId),
    ))
      latest.set(Number(row.student_id), row);
  const reader = new AcademicStudentReaderPostgresV1();
  for (const { row, student, counted, fingerprint } of misses) {
    const edition = latest.get(student.studentId);
    try {
      student.seals = schoolSealCountV1(counted, edition, reader);
    } catch {
      /* An unreadable edition exposes no count, as in the one-account read. */
    }
    // An edition prepared between the two statements is counted, but its total is left to the next
    // read: stored with the clock of the first, it would look older than the edition for good.
    if (revisionOfV1(edition) === row.revision)
      pendingCacheWrites.push({
        accountId: student.accountId,
        academicYear: student.academicYear,
        fingerprint,
        seals: student.seals,
        computedAt: row.now.toISOString(),
      });
  }
  return students;
}

/** The school's count for the Painel do Aluno, in the school year of the scope: the chosen accounts
 * (school), the one record, or the class's enrolled. Minute work (seal-warm-v1) keeps the totals ready
 * before anyone filters. */
export async function readSealsV1(
  tx: StudentPortalPostgresQueryV1,
  query: AdminReadQueryV2,
  requestId: string,
  now: Date,
  pendingCacheWrites: SealCacheWriteV1[],
) {
  const { scope } = query;
  if (scope.kind === 'school' && query.accountIds === undefined)
    throw new Error('student-portal-seals-invalid-request');
  const selected = selectedAccountIdsV1.safeParse(
    scope.kind === 'account' ? [scope.accountId] : query.accountIds,
  );
  const students = await countSealsV1(
    tx,
    `s.academic_year=$1 AND ${
      scope.kind === 'class'
        ? `s.class_id=$2 AND ${ENROLLED_STUDENT_SQL_V1}`
        : 's.account_id IN (SELECT value::uuid FROM jsonb_array_elements_text($2::text::jsonb))'
    } ORDER BY s.account_id LIMIT 401`,
    [
      scope.academicYear,
      scope.kind === 'class' ? scope.classId : JSON.stringify(selected.data ?? []),
    ],
    pendingCacheWrites,
  );
  if (students.length > (scope.kind === 'school' ? 400 : 200))
    throw new Error('student-portal-admin-scope-unavailable');
  return adminReadResponseV2.parse({
    contractVersion: 2,
    requestId,
    observedAt: now.toISOString(),
    state: 'seals-read',
    items: students.map(({ accountId, seals }) => ({ accountId, seals })),
  });
}
