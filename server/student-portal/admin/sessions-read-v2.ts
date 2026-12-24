import { z } from 'zod';
import {
  adminReadResponseV2,
  type AdminReadQueryV2,
} from '../../../shared/student-portal-contracts/admin-read-v2';
import type { StudentPortalPostgresQueryV1 } from '../persistence/postgres-persistence-v1';
import { accountsScopeVersionV1, adminInstantV1 } from './common-v1';
import { sessionAccountsSqlV1 } from '../auth/session-service-v1';
import { ENROLLED_STUDENT_SQL_V1 } from '../auth/student-years-v1';
import { STUDENT_ACCOUNTS_SQL_V1 } from './queries-v1';
import {
  ADMIN_ACCOUNT_FIELDS_V2,
  accountReadContextV2,
  readSharedRulesV1,
} from './account-read-context-v2';
import { createPolicyResolutionMemoV1 } from '../policies/policy-service-v1';
import type { AdminCursorV1 } from './cursor-v1';
import { accessEndV1, sessionTokenEndV1 } from '../policies/calendar-v1';

type SessionContextV2 = Awaited<ReturnType<typeof accountReadContextV2>>;
// Built once: a schema created for each session costs more than the validation it performs.
const sessionIdV2 = z.uuid();
const sessionPersistentV2 = z.boolean();
type SessionItemV2 = Extract<
  ReturnType<typeof adminReadResponseV2.parse>,
  { state: 'sessions-read' }
>['items'][number];
type SessionViewV2 = AdminReadQueryV2['sessionView'];
type SessionPositionV2 = { id: string; at: string };

/** The accounts listed: the enrolled ones. What `sessions-revoke` reaches (sessionAccountsSqlV1) also
 * covers a class's assistido students and, for the school, who is in no class of the year. */
function listedAccountsSqlV2(scope: AdminReadQueryV2['scope']) {
  const values: unknown[] = [scope.academicYear];
  const where = ['s.academic_year=$1', ENROLLED_STUDENT_SQL_V1];
  if (scope.kind === 'account') where.push(`s.account_id=$${values.push(scope.accountId)}::uuid`);
  if (scope.kind === 'class') where.push(`s.class_id=$${values.push(scope.classId)}`);
  return {
    predicate: `a.id IN (SELECT s.account_id FROM student_portal.student_year_v1 s WHERE ${where.join(' AND ')})`,
    values,
  };
}

async function sessionVersionV2(
  tx: StudentPortalPostgresQueryV1,
  query: AdminReadQueryV2,
  accountVersion: unknown,
) {
  return query.scope.kind === 'account'
    ? Number(accountVersion)
    : accountsScopeVersionV1(tx, query.scope.academicYear);
}

async function readSessionWindowV2(
  tx: StudentPortalPostgresQueryV1,
  predicate: string,
  values: readonly unknown[],
  position: SessionPositionV2 | null,
  limit: number,
  view: SessionViewV2,
  now: Date,
) {
  const n = values.length;
  const alive = `(ss.revoked_at IS NULL AND ss.expires_at>$${n + 4}::timestamptz)`;
  // The history reads first who ended, newest first; a session still alive only shows there without
  // access, so those come after (a century back) and the valid ones never fill its first pages.
  const at =
    view === 'history'
      ? `CASE WHEN ${alive} THEN ss.created_at-interval '100 years' ELSE ss.created_at END`
      : 'ss.created_at';
  return tx.unsafe(
    `SELECT ss.id,ss.account_id,ss.security_version::text,
      ss.created_at,ss.expires_at,ss.revoked_at,ss.persistent,
      to_char((${at}) AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS cursor_at
     FROM student_portal.account a JOIN student_portal.session ss ON ss.account_id=a.id
     WHERE ${predicate} AND ($${n + 1}::uuid IS NULL
       OR (${at},ss.id)<($${n + 2}::text::timestamptz,$${n + 1}::uuid))
     AND ${view === 'active' ? alive : `$${n + 4}::timestamptz IS NOT NULL`}
     ORDER BY ${at} DESC,ss.id DESC LIMIT $${n + 3}`,
    [...values, position?.id ?? null, position?.at ?? null, limit + 1, now.toISOString()],
  );
}

async function loadSessionContextsV2(
  tx: StudentPortalPostgresQueryV1,
  academicYear: number,
  rows: readonly Record<string, unknown>[],
  contexts: Map<string, SessionContextV2>,
  now: Date,
  withRules: Awaited<ReturnType<typeof readSharedRulesV1>>,
) {
  const ids = [...new Set(rows.map((row) => sessionIdV2.parse(row.account_id)))].filter(
    (id) => !contexts.has(id),
  );
  if (!ids.length) return;
  const accounts = await tx.unsafe(
    `SELECT ${ADMIN_ACCOUNT_FIELDS_V2} ${STUDENT_ACCOUNTS_SQL_V1}
     WHERE s.academic_year=$1 AND a.id IN (SELECT value::uuid FROM jsonb_array_elements_text($2::text::jsonb))`,
    [academicYear, JSON.stringify(ids)],
  );
  const policies = createPolicyResolutionMemoV1();
  for (const account of accounts) {
    const context = await accountReadContextV2(withRules(account), now, policies);
    contexts.set(context.item.accountId, context);
  }
}

function sessionMatchesViewV2(view: SessionViewV2, item: SessionItemV2) {
  if (!view) return true;
  return view === 'active' ? item.validity === 'valid' : item.validity !== 'valid';
}

function effectiveSessionExpiryV2(
  expiresAt: string,
  created: number,
  persistent: boolean,
  context: SessionContextV2,
  now: Date,
) {
  const { policy } = context;
  if (!policy) return null;
  const end = accessEndV1(policy.enforcedValue, now);
  if (end === Number.NEGATIVE_INFINITY) return null;
  const tokenEnd = sessionTokenEndV1(
    policy.enforcedValue,
    created,
    Date.parse(expiresAt),
    persistent,
  );
  return new Date(Math.min(tokenEnd, end)).toISOString();
}

function sessionValidityV2(
  row: Record<string, unknown>,
  context: SessionContextV2,
  expiresAt: string,
  effectiveExpiresAt: string | null,
  revokedAt: string | null,
  now: Date,
): SessionItemV2['validity'] {
  if (revokedAt) return 'revoked';
  if (Date.parse(effectiveExpiresAt ?? expiresAt) <= now.getTime()) return 'expired';
  const current =
    context.item.access.accessPermitted &&
    context.item.state === 'active' &&
    Number(row.security_version) === context.securityVersion;
  return current ? 'valid' : 'unavailable';
}

/** A page of the list after `position`. Filtered feeds scan bounded windows, not every session in
 * the school: the position advances over inspected rows, even when none match this window. */
async function readSessionPageV2(
  tx: StudentPortalPostgresQueryV1,
  query: AdminReadQueryV2,
  position: SessionPositionV2 | null,
  now: Date,
  withRules: Awaited<ReturnType<typeof readSharedRulesV1>>,
) {
  const { predicate, values } = listedAccountsSqlV2(query.scope);
  const contexts = new Map<string, SessionContextV2>();
  const items: SessionItemV2[] = [];
  let more = true;
  let scanned = 0;
  const budget = query.sessionView ? 500 : query.page.limit;
  while (more && scanned < budget && items.length < query.page.limit) {
    const limit = Math.min(query.sessionView ? 100 : query.page.limit, budget - scanned);
    const candidates = await readSessionWindowV2(
      tx,
      predicate,
      values,
      position,
      limit,
      query.sessionView,
      now,
    );
    const selected = candidates.slice(0, limit);
    await loadSessionContextsV2(tx, query.scope.academicYear, selected, contexts, now, withRules);
    let seen = 0;
    for (const row of selected) {
      seen += 1;
      position = { id: sessionIdV2.parse(row.id), at: z.string().parse(row.cursor_at) };
      const mapped = mapSession(row, contexts, now);
      if (sessionMatchesViewV2(query.sessionView, mapped)) items.push(mapped);
      if (items.length === query.page.limit) break;
    }
    scanned += seen;
    more = seen < candidates.length;
  }
  return { items, next: more ? position : null };
}

/** One repeatable-read snapshot. <=100 returned sessions. Filtered feeds scan <=500 rows;
 * <=100 policy contexts per SQL batch, no per-session queries.
 * The list shows the enrolled students; the revocable total and the version follow
 * SessionServiceV1.revocationScope, including ambiguity, and count what the revocation changes
 * (sessions neither revoked nor past their stored expiry).
 * No tokens, hashes, credentials, audit IP or birth data cross this boundary.
 */
export async function readSessionsV2(
  tx: StudentPortalPostgresQueryV1,
  query: AdminReadQueryV2,
  actor: string,
  requestId: string,
  now: Date,
  cursor: AdminCursorV1,
) {
  const after = await cursor.read(query, actor, now);
  if (after && !after.at) throw new Error('student-portal-cursor-invalid-request');
  const revocation = sessionAccountsSqlV1(query.scope);
  const [totals, withRules] = await Promise.all([
    tx.unsafe(
      `SELECT count(ss.id) FILTER (WHERE ss.revoked_at IS NULL
      AND ss.expires_at>$${revocation.values.length + 1}::timestamptz)::integer AS revocable_count,
    COALESCE(max(a.version),0)::text AS account_version
    FROM student_portal.account a LEFT JOIN student_portal.session ss ON ss.account_id=a.id
    WHERE ${revocation.predicate}`,
      [...revocation.values, now.toISOString()],
    ),
    readSharedRulesV1(tx, query.scope.academicYear),
  ]);
  const version = await sessionVersionV2(tx, query, totals[0]!.account_version);
  const start = after ? { id: after.id, at: after.at! } : null;
  const { items, next } = await readSessionPageV2(tx, query, start, now, withRules);
  return adminReadResponseV2.parse({
    contractVersion: 2,
    requestId,
    state: 'sessions-read',
    scope: query.scope,
    observedAt: now.toISOString(),
    version,
    revocableCount: totals[0]!.revocable_count,
    ...(query.sessionView ? { sessionView: query.sessionView } : {}),
    items,
    nextCursor: next ? await cursor.next(query, actor, now, next.id, next.at) : null,
  });
}

function mapSession(
  row: Record<string, unknown>,
  contexts: Map<string, SessionContextV2>,
  now: Date,
): SessionItemV2 {
  const accountId = sessionIdV2.parse(row.account_id);
  const context = contexts.get(accountId);
  if (!context) throw new Error('student-portal-admin-scope-unavailable');
  const expiresAt = adminInstantV1(row.expires_at);
  const createdAt = adminInstantV1(row.created_at);
  const created = Date.parse(createdAt);
  const persistent = sessionPersistentV2.parse(row.persistent);
  const effectiveExpiresAt = effectiveSessionExpiryV2(expiresAt, created, persistent, context, now);
  const revokedAt = row.revoked_at === null ? null : adminInstantV1(row.revoked_at);
  return {
    sessionId: sessionIdV2.parse(row.id),
    accountId,
    name: context.item.name,
    classLabel: context.item.classLabel,
    classId: context.item.classId,
    accountVersion: context.item.version,
    createdAt,
    expiresAt,
    effectiveExpiresAt,
    revokedAt,
    persistent,
    validity: sessionValidityV2(row, context, expiresAt, effectiveExpiresAt, revokedAt, now),
  };
}
