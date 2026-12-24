import { portalMaintenanceHealthV1 } from '../observability/maintenance-health-v1';
import { z } from 'zod';
import {
  AUDIT_DECISIONS_V1,
  auditDetailV1,
  auditEventV1,
  type AdminQueryV1,
} from '../../../shared/student-portal-contracts/admin-v1';
import type { StudentPortalPostgresQueryV1 } from '../persistence/postgres-persistence-v1';
import { adminInstantV1 } from './common-v1';
import type { AdminCursorV1 } from './cursor-v1';

/** The students of a school year, each with the account when there is one. Who has none reads as an
 * account not opened yet, under the id it will have (student_year_v1). */
export const STUDENT_ACCOUNTS_SQL_V1 = `FROM student_portal.student_year_v1 s
  LEFT JOIN student_portal.account a ON a.id=s.account_id`;
export const studentNameOrderSqlV1 = (value: string) =>
  `translate(lower(${value}),'áàâãäéèêëíìîïóòôõöúùûüç','aaaaaeeeeiiiiooooouuuuc') COLLATE "C"`;

/** The PIN of a student's first access. */
export async function readBirthYearV1(tx: StudentPortalPostgresQueryV1, accountId: string) {
  const [row] = await tx.unsafe(
    `SELECT birth_year::text AS year FROM student_portal.student_birth_v1
    WHERE student_uid=COALESCE((SELECT student_uid FROM student_portal.account WHERE id=$1::uuid),$1::uuid)`,
    [accountId],
  );
  return { year: row?.year ?? null };
}

/** A stored detail that no longer fits the contract is left out rather than failing the list, and
 * what a decision changed goes only to a page that asks for it. */
function auditDetailOfV1(value: unknown, includeChanges: boolean) {
  const parsed = auditDetailV1.safeParse(value);
  if (!parsed.success) return {};
  const { data } = parsed;
  if (!includeChanges)
    for (const key of ['period', 'changed', 'inherited'] as const) delete data[key];
  return Object.keys(data).length ? { detail: data } : {};
}

/** The audit filters in bind order: 12 months, the scope (an account in every year, as its card,
 * password and block are; a class through the event's own class or its student's), the chosen
 * filters, and the page cursor. */
function auditPredicatesV1(
  query: AdminQueryV1,
  after: Awaited<ReturnType<AdminCursorV1['read']>>,
  bind: (value: unknown) => string,
) {
  const predicates: string[] = ["e.occurred_at>statement_timestamp()-interval '12 months'"];
  if (query.scope.kind === 'account')
    predicates.push(`e.account_id=${bind(query.scope.accountId)}::uuid`);
  else predicates.push(`e.scope_json->>'academicYear'=${bind(String(query.scope.academicYear))}`);
  if (query.scope.kind === 'class') {
    const classParam = bind(query.scope.classId);
    // With entities the event carries the student's class; otherwise it is found through the account.
    const inClass = query.includeEntities
      ? `e.subject_class_id=${classParam}::integer`
      : `e.account_id IN (SELECT s.account_id FROM student_portal.student_year_v1 s
        WHERE s.class_id=${classParam}::integer)`;
    predicates.push(`((e.scope_json->>'kind'='class' AND e.scope_json->>'classId'=${classParam}::text)
      OR ${inClass}
      OR (e.kind=ANY(ARRAY['${AUDIT_DECISIONS_V1.join("','")}']) AND (e.scope_json->>'kind'='school'
        OR (e.scope_json->>'kind'='shift' AND e.scope_json->>'shift'=(SELECT c.shift
          FROM student_portal.academic_class_v1 c WHERE c.class_id=${classParam}::integer
          AND c.academic_year=${bind(query.scope.academicYear)}::integer)))))`);
  }
  if (query.from) predicates.push(`e.occurred_at>=${bind(query.from)}::text::timestamptz`);
  if (query.until) predicates.push(`e.occurred_at<=${bind(query.until)}::text::timestamptz`);
  if (query.event) predicates.push(`e.kind=${bind(query.event)}`);
  if (query.result) predicates.push(`e.result=${bind(query.result)}`);
  if (query.eventId) predicates.push(`e.event_id=${bind(query.eventId)}::uuid`);
  // Keep microseconds as text through postgres.js; its timestamp serializer otherwise truncates to JS milliseconds.
  if (after)
    predicates.push(
      `(e.occurred_at,e.event_id)<(${bind(after.at)}::text::timestamptz,${bind(after.id)}::uuid)`,
    );
  return predicates;
}

export async function readAuditV1(
  tx: StudentPortalPostgresQueryV1,
  query: AdminQueryV1,
  actor: string,
  now: Date,
  cursor: AdminCursorV1,
) {
  const after = await cursor.read(query, actor, now);
  if (after && !after.at) throw new Error('student-portal-cursor-invalid-request');
  const parameters: unknown[] = [];
  const bind = (value: unknown) => {
    parameters.push(value);
    return `$${parameters.length}`;
  };
  const predicates = auditPredicatesV1(query, after, bind);
  // The IP is shown only in the detail, and only while it is still kept (90 days at most).
  const ipColumns =
    query.operation === 'audit-detail'
      ? `,
    CASE WHEN e.ip_expires_at>statement_timestamp() AND e.occurred_at>statement_timestamp()-interval '90 days' THEN host(e.raw_ip) ELSE NULL END AS ip,
    CASE WHEN e.ip_expires_at>statement_timestamp() AND e.occurred_at>statement_timestamp()-interval '90 days'
      THEN LEAST(e.ip_expires_at,e.occurred_at+interval '90 days') ELSE NULL END AS ip_expires_at`
      : '';
  const rows = await tx.unsafe(
    `SELECT e.event_id,e.occurred_at,to_char(e.occurred_at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS cursor_at,e.actor_id,e.account_id,e.scope_json,e.kind,e.result,
    e.request_id,e.version::text,e.masked_ip,e.detail_json ${query.includeEntities ? ',e.actor_name,e.subject_name,e.subject_class_id,e.subject_class_label' : ''} ${ipColumns}
    FROM student_portal.audit_event e WHERE ${predicates.join(' AND ')} ORDER BY e.occurred_at DESC,e.event_id DESC
    LIMIT ${bind(query.operation === 'audit-detail' ? 1 : query.page.limit + 1)}`,
    parameters,
  );
  const event = (row: Record<string, unknown>) =>
    auditEventV1.parse({
      eventId: row.event_id,
      at: adminInstantV1(row.occurred_at),
      actorId: row.actor_id,
      accountId: row.account_id,
      scope: row.scope_json,
      kind: row.kind,
      result: row.result,
      requestId: row.request_id,
      version: Number(row.version),
      maskedIp: row.masked_ip,
      ...auditDetailOfV1(row.detail_json, query.includeChanges === true),
      ...(query.includeEntities
        ? {
            entities: {
              actorName: row.actor_name,
              subjectName: row.subject_name,
              classId: row.subject_class_id,
              classLabel: row.subject_class_label,
            },
          }
        : {}),
    });
  if (query.operation === 'audit-detail') {
    if (rows.length !== 1) throw new Error('student-portal-audit-forbidden');
    return {
      ...(query.includeReadContext ? { observedAt: now.toISOString() } : {}),
      event: event(rows[0]!),
      ip: rows[0]!.ip,
      ipExpiresAt: rows[0]!.ip_expires_at === null ? null : adminInstantV1(rows[0]!.ip_expires_at),
    };
  }
  const selected = rows.slice(0, query.page.limit);
  const last = selected.at(-1);
  return {
    items: selected.map(event),
    nextCursor:
      rows.length > query.page.limit
        ? await cursor.next(
            query,
            actor,
            now,
            z.uuid().parse(last!.event_id),
            z.string().parse(last!.cursor_at),
          )
        : null,
  };
}

export async function readAdminHealthV1(tx: StudentPortalPostgresQueryV1) {
  return { status: (await portalMaintenanceHealthV1(tx)).status };
}
