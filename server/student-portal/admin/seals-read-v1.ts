import { z } from 'zod';
import {
  adminReadResponseV2,
  type AdminReadQueryV2,
} from '../../../shared/student-portal-contracts/admin-read-v2';
import { AcademicStudentReaderPostgresV1 } from '../academic/academic-reader-v1';
import { ENROLLED_STUDENT_SQL_V1 } from '../auth/student-years-v1';
import { type StudentPortalPostgresQueryV1 } from '../persistence/postgres-persistence-v1';
import { readLatestSourceBatchV2 } from '../publication/scoped-source-v2';
import { sealContextsBatchV1, type SealContextV1 } from './seal-source-batch-v1';
import { readSealCacheV1, type SealCacheWriteV1 } from './seal-cache-v1';
import { schoolSealCountV1, type LatestSealSourceV1 } from './school-seals-v1';

/** The accounts a school read names: 1 to 400, case-insensitively distinct. */
const selectedAccountIdsV1 = z
  .array(z.uuid())
  .min(1)
  .max(400)
  .transform((ids) => ids.map((id) => id.toLowerCase()))
  .refine((ids) => new Set(ids).size === ids.length);
const studentsV1 = z.array(
  z.object({ account_id: z.uuid(), student_id: z.number().int().positive().safe() }),
);

/** The students of the read, in the school year of the scope: the chosen ones (school), the one
 * record, or the class's enrolled. */
async function sealStudentsV1(tx: StudentPortalPostgresQueryV1, query: AdminReadQueryV2) {
  const { scope } = query;
  if (scope.kind === 'school' && query.accountIds === undefined)
    throw new Error('student-portal-seals-invalid-request');
  const selected = selectedAccountIdsV1.safeParse(
    scope.kind === 'account' ? [scope.accountId] : query.accountIds,
  );
  const rows = studentsV1.parse(
    Array.from(
      await tx.unsafe(
        `SELECT s.account_id,s.student_id FROM student_portal.student_year_v1 s
        WHERE s.academic_year=$1 AND ${
          scope.kind === 'class'
            ? `s.class_id=$2 AND ${ENROLLED_STUDENT_SQL_V1}`
            : 's.account_id IN (SELECT value::uuid FROM jsonb_array_elements_text($2::text::jsonb))'
        } ORDER BY s.account_id LIMIT 401`,
        [
          scope.academicYear,
          scope.kind === 'class' ? scope.classId : JSON.stringify(selected.data ?? []),
        ],
      ),
    ),
  );
  if (rows.length > (scope.kind === 'school' ? 400 : 200))
    throw new Error('student-portal-admin-scope-unavailable');
  return rows;
}

/** The publication contexts of every student, read 200 at a time. */
export async function loadSealContextsV1(
  tx: StudentPortalPostgresQueryV1,
  studentIds: readonly number[],
  now: Date,
) {
  const contexts = new Map<number, SealContextV1>();
  for (let offset = 0; offset < studentIds.length; offset += 200)
    for (const [id, context] of await sealContextsBatchV1(
      tx,
      studentIds.slice(offset, offset + 200),
      now,
    ))
      contexts.set(id, context);
  return contexts;
}

/**
 * The school's count of every student's selos brilhantes, current as soon as a mark is prepared
 * (schoolSealCountV1). Read from the stored totals; a student whose newest edition changed since
 * is counted again here, from that edition, and the new total is stored after
 * the read-only snapshot. Minute work (seal-warm-v1) keeps the totals ready before anyone filters.
 */
export async function readSealsV1(
  tx: StudentPortalPostgresQueryV1,
  query: AdminReadQueryV2,
  requestId: string,
  now: Date,
  pendingCacheWrites: SealCacheWriteV1[],
) {
  const students = await sealStudentsV1(tx, query);
  const contexts = await loadSealContextsV1(
    tx,
    students.map((student) => student.student_id),
    now,
  );
  const counts = await countSealsV1(tx, [...contexts.values()], pendingCacheWrites);
  return adminReadResponseV2.parse({
    contractVersion: 2,
    requestId,
    observedAt: now.toISOString(),
    state: 'seals-read',
    items: students.map((student) => ({
      accountId: student.account_id,
      seals: counts.get(student.student_id) ?? null,
    })),
  });
}

/** Stored totals that still hold, the others counted from the newest edition (queued for storage). */
export async function countSealsV1(
  tx: StudentPortalPostgresQueryV1,
  contexts: readonly SealContextV1[],
  pendingCacheWrites: SealCacheWriteV1[],
) {
  const counts = new Map<number, number | null>();
  const plans = await readSealCacheV1(tx, contexts);
  const misses: SealContextV1[] = [];
  for (const context of contexts) {
    const { studentId } = context.profile.link;
    const hit = plans.get(studentId)?.hit;
    if (hit) counts.set(studentId, hit.seals);
    else misses.push(context);
  }
  if (!misses.length) return counts;
  const latest = new Map<number, LatestSealSourceV1>();
  for (let offset = 0; offset < misses.length; offset += 200)
    for (const row of await readLatestSourceBatchV2(
      tx,
      misses.slice(offset, offset + 200).map((context) => context.profile.link.studentId),
    ))
      latest.set(Number(row.student_id), row);
  const reader = new AcademicStudentReaderPostgresV1();
  for (const context of misses) {
    const { studentId } = context.profile.link;
    let seals: number | null;
    try {
      seals = schoolSealCountV1(context, latest.get(studentId), reader);
    } catch {
      /* An unreadable edition exposes no count, as in the one-account read. */
      seals = null;
    }
    counts.set(studentId, seals);
    const plan = plans.get(studentId);
    if (plan) pendingCacheWrites.push({ ...plan.write, seals });
  }
  return counts;
}
