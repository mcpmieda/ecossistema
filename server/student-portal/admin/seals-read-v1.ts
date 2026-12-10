import { z } from 'zod';
import {
  adminReadResponseV2,
  type AdminReadQueryV2,
} from '../../../shared/student-portal-contracts/admin-read-v2';
import { AcademicStudentReaderPostgresV1 } from '../academic/academic-reader-v1';
import { type StudentPortalPostgresQueryV1 } from '../persistence/postgres-persistence-v1';
import { publicationContextV1 } from '../publication/self-projection-reader-v1';
import { readClosingSourceBatchV2 } from '../publication/scoped-source-v2';
import { ACCOUNT_JOIN_V1, ENROLLED_ACCOUNT_SQL_V1 } from './queries-v1';
import { sealContextsBatchV1 } from './seal-source-batch-v1';
import { readSealCacheV1, type SealCacheWriteV1 } from './seal-cache-v1';
import { schoolSealCountV1, type LatestSealSourceV1 } from './school-seals-v1';

const accountIdV1 = z.uuid();
/** The accounts a school read names: 1 to 400, case-insensitively distinct. */
const selectedAccountIdsV1 = z
  .array(z.uuid())
  .min(1)
  .max(400)
  .transform((ids) => ids.map((id) => id.toLowerCase()))
  .refine((ids) => new Set(ids).size === ids.length);

type SealContextV1 = NonNullable<Awaited<ReturnType<typeof publicationContextV1>>>;

/** The accounts of the read: the chosen ones (school), the one record, or the class's enrolled. */
async function sealRowsV1(tx: StudentPortalPostgresQueryV1, query: AdminReadQueryV2) {
  const selectedIds = 'accountIds' in query ? query.accountIds : undefined;
  if (query.scope.kind === 'school' && selectedIds === undefined)
    throw new Error('student-portal-seals-invalid-request');
  let rows;
  if (query.scope.kind === 'school') {
    rows = selectedAccountIdsV1.parse(selectedIds).map((id) => ({ id: id.toLowerCase() }));
  } else if (query.scope.kind === 'account') {
    rows = [{ id: query.scope.accountId.toLowerCase() }];
  } else {
    rows = await tx.unsafe(
      `SELECT a.id ${ACCOUNT_JOIN_V1} WHERE a.academic_year=2026
            AND ${ENROLLED_ACCOUNT_SQL_V1} AND b.class_id=$1 ORDER BY a.id LIMIT 201`,
      [query.scope.classId],
    );
  }
  if (rows.length > (query.scope.kind === 'school' ? 400 : 200))
    throw new Error('student-portal-admin-scope-unavailable');
  return rows;
}

/** The publication contexts of every account, read 200 at a time. */
async function loadSealContextsV1(
  tx: StudentPortalPostgresQueryV1,
  rows: readonly Readonly<Record<string, unknown>>[],
  cacheTime: Date,
) {
  const contexts = new Map<string, SealContextV1>();
  for (let offset = 0; offset < rows.length; offset += 200) {
    const loaded = await sealContextsBatchV1(
      tx,
      rows.slice(offset, offset + 200).map((row) => accountIdV1.parse(row.id)),
      cacheTime,
    );
    for (const [id, context] of loaded) contexts.set(id, context);
  }
  return contexts;
}

/** The newest prepared edition of each context, read 200 at a time (only for the misses). */
async function latestSourcesV1(tx: StudentPortalPostgresQueryV1, contexts: SealContextV1[]) {
  const latest = new Map<string, LatestSealSourceV1>();
  for (let offset = 0; offset < contexts.length; offset += 200) {
    const rows = await readClosingSourceBatchV2(
      tx,
      contexts.slice(offset, offset + 200).map((context) => ({
        accountId: context.account.id,
        studentId: context.account.link!.studentId,
        classId: context.policy.classId!,
      })),
    );
    for (const row of rows) latest.set(accountIdV1.parse(row.account_id), row);
  }
  return latest;
}

/**
 * The school's count of every student's selos brilhantes, current as soon as a mark is prepared
 * (schoolSealCountV1). Read from the stored totals; a student whose newest edition or trimester
 * ends changed since is counted again here, from that edition, and the new total is stored after
 * the read-only snapshot. Minute work (seal-warm-v1) keeps the totals ready before anyone filters.
 */
export async function readSealsV1(
  tx: StudentPortalPostgresQueryV1,
  query: AdminReadQueryV2,
  requestId: string,
  now: Date,
  pendingCacheWrites: SealCacheWriteV1[],
) {
  const rows = await sealRowsV1(tx, query);
  const contexts = await loadSealContextsV1(tx, rows, now);
  const counts = await countSealsV1(tx, [...contexts.values()], pendingCacheWrites);
  const items = rows.map((row) => {
    const accountId = accountIdV1.parse(row.id);
    return { accountId, seals: counts.get(accountId) ?? null };
  });
  return sealsResponseV1(requestId, now, items);
}

/** Stored totals that still hold, the others counted from the newest edition (queued for storage). */
export async function countSealsV1(
  tx: StudentPortalPostgresQueryV1,
  contexts: readonly SealContextV1[],
  pendingCacheWrites: SealCacheWriteV1[],
) {
  const counts = new Map<string, number | null>();
  const plans = await readSealCacheV1(tx, contexts);
  const misses = contexts.filter((context) => !plans.get(context.account.id)?.hit);
  for (const context of contexts) {
    const hit = plans.get(context.account.id)?.hit;
    if (hit) counts.set(context.account.id, hit.seals);
  }
  if (!misses.length) return counts;
  const latest = await latestSourcesV1(tx, misses);
  const reader = new AcademicStudentReaderPostgresV1();
  for (const context of misses) {
    let seals: number | null;
    try {
      seals = schoolSealCountV1(context, latest.get(context.account.id), reader);
    } catch {
      /* An unreadable edition exposes no count, as in the one-account read. */
      seals = null;
    }
    counts.set(context.account.id, seals);
    const plan = plans.get(context.account.id);
    if (plan) pendingCacheWrites.push({ ...plan.write, seals });
  }
  return counts;
}

function sealsResponseV1(
  requestId: string,
  now: Date,
  items: { accountId: string; seals: number | null }[],
) {
  return adminReadResponseV2.parse({
    contractVersion: 2,
    requestId,
    observedAt: now.toISOString(),
    state: 'seals-read',
    items,
  });
}
