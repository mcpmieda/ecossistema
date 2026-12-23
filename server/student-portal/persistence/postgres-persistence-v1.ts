import { AUDIT_IP_MASK_V1, AUDIT_IP_SOURCE_V1 } from '../observability/audit-context-v1';
import { PortalYearErrorV1 } from '../runtime/http-v1';
import { accountStateV1 } from '../../../shared/student-portal-contracts/core-v1';
import { auditEventV1 } from '../../../shared/student-portal-contracts/admin-v1';
import type {
  AccountRecordV1,
  AttemptRecordV1,
  ChallengeRecordV1,
  CredentialRecordV1,
  IdempotencyRecordV1,
  PortalTransactionV1,
  SessionRecordV1,
  VerifierV1,
} from '../../../shared/student-portal-contracts/ports-v1';

type SqlRowV1 = Record<string, unknown>;

export interface StudentPortalPostgresResultV1<
  Row extends SqlRowV1 = SqlRowV1,
> extends ReadonlyArray<Row> {
  readonly count?: number | null;
}

export interface StudentPortalPostgresQueryV1 {
  unsafe<Row extends SqlRowV1 = SqlRowV1>(
    query: string,
    parameters?: readonly unknown[],
  ): PromiseLike<StudentPortalPostgresResultV1<Row>>;
}

export interface StudentPortalPostgresSqlV1 extends StudentPortalPostgresQueryV1 {
  begin<T>(operation: (sql: StudentPortalPostgresQueryV1) => Promise<T>): Promise<T>;
}

async function rows<Row extends SqlRowV1>(
  sql: StudentPortalPostgresQueryV1,
  query: string,
  parameters: readonly unknown[] = [],
): Promise<readonly Row[]> {
  return Array.from(await sql.unsafe<Row>(query, parameters));
}

function integer(value: unknown, field: string): number {
  let parsed;
  if (typeof value === 'bigint') {
    parsed = Number(value);
  } else if (typeof value === 'string') {
    parsed = Number(value);
  } else {
    parsed = value;
  }
  if (typeof parsed !== 'number' || !Number.isSafeInteger(parsed))
    throw new Error(`student-portal-invalid-${field}`);
  return parsed;
}

function text(value: unknown, field: string): string {
  if (typeof value !== 'string') throw new Error(`student-portal-invalid-${field}`);
  return value;
}

function booleanValue(value: unknown, field: string): boolean {
  if (typeof value === 'boolean') return value;
  if (value === 0 || value === '0') return false;
  if (value === 1 || value === '1') return true;
  throw new Error(`student-portal-invalid-${field}`);
}

function instant(value: unknown, field: string): string {
  const date = value instanceof Date ? value : new Date(text(value, field));
  if (Number.isNaN(date.getTime())) throw new Error(`student-portal-invalid-${field}`);
  return date.toISOString();
}

function nullableInstant(value: unknown, field: string): string | null {
  return value === null || value === undefined ? null : instant(value, field);
}

function json(value: unknown, field: string): unknown {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value) as unknown;
  } catch {
    throw new Error(`student-portal-invalid-${field}`);
  }
}

function verifier(value: unknown, field: string): VerifierV1 | null {
  if (value === null || value === undefined) return null;
  const parsed = json(value, field);
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`student-portal-invalid-${field}`);
  }
  const record = parsed as Record<string, unknown>;
  const parameters = record.parameters;
  if (parameters === null || typeof parameters !== 'object' || Array.isArray(parameters)) {
    throw new Error(`student-portal-invalid-${field}-parameters`);
  }
  const normalizedParameters: Record<string, number> = {};
  for (const [key, parameter] of Object.entries(parameters as Record<string, unknown>)) {
    if (typeof parameter !== 'number' || !Number.isFinite(parameter)) {
      throw new TypeError(`student-portal-invalid-${field}-parameter`);
    }
    normalizedParameters[key] = parameter;
  }
  return {
    algorithm: text(record.algorithm, `${field}-algorithm`),
    parameters: normalizedParameters,
    salt: text(record.salt, `${field}-salt`),
    pepperVersion: integer(record.pepperVersion, `${field}-pepper-version`),
    digest: text(record.digest, `${field}-digest`),
  };
}

export function accountFromRowV1(row: SqlRowV1): AccountRecordV1 {
  return {
    id: text(row.id, 'account-id'),
    studentUid: text(row.student_uid, 'student-uid'),
    state: accountStateV1.parse(text(row.auth_state, 'account-state')),
    blocked: booleanValue(row.blocked, 'blocked'),
    version: integer(row.version, 'account-version'),
    securityVersion: integer(row.security_version, 'security-version'),
  };
}

/** Many audit events in one statement, with the request's IP context, as appendAudit writes one. */
export async function appendAuditEventsV1(
  sql: StudentPortalPostgresQueryV1,
  events: readonly Parameters<typeof auditEventV1.parse>[0][],
): Promise<void> {
  if (events.length === 0) return;
  const parsed = events.map((event) => auditEventV1.parse(event));
  await rows(
    sql,
    `INSERT INTO student_portal.audit_event(event_id,occurred_at,actor_id,account_id,scope_json,kind,result,request_id,version,masked_ip,raw_ip,ip_expires_at)
    SELECT event_id,occurred_at,actor_id,account_id,scope_json,kind,result,request_id,version,
      COALESCE(${AUDIT_IP_MASK_V1},masked_ip),client_ip,CASE WHEN client_ip IS NOT NULL THEN occurred_at+interval '90 days' END
      FROM jsonb_to_recordset($1::text::jsonb) AS e(event_id uuid,occurred_at timestamptz,actor_id uuid,account_id uuid,
        scope_json jsonb,kind text,result text,request_id uuid,version bigint,masked_ip text) CROSS JOIN ${AUDIT_IP_SOURCE_V1}`,
    [
      JSON.stringify(
        parsed.map((event) => ({
          event_id: event.eventId,
          occurred_at: event.at,
          actor_id: event.actorId,
          account_id: event.accountId,
          scope_json: event.scope,
          kind: event.kind,
          result: event.result,
          request_id: event.requestId,
          version: event.version,
          masked_ip: event.maskedIp,
        })),
      ),
    ],
  );
}

class StudentPortalTransaction implements PortalTransactionV1 {
  constructor(private readonly sql: StudentPortalPostgresQueryV1) {}

  async lockAcademicYear(year: number): Promise<void> {
    await rows(this.sql, 'SELECT pg_advisory_xact_lock_shared($1,$2)', [613, 0]);
    await rows(this.sql, 'SELECT pg_advisory_xact_lock($1,$2)', [613, year]);
    // Nothing is written, or told in the audit, under a year the school has not created.
    const [open] = await rows(
      this.sql,
      'SELECT 1 FROM student_portal.school_year_v1 WHERE academic_year=$1',
      [year],
    );
    if (!open) throw new PortalYearErrorV1();
    await rows(
      this.sql,
      'SELECT academic_year FROM student_portal.academic_revision WHERE academic_year=$1 FOR UPDATE',
      [year],
    );
  }

  async lockAccounts(accountIdsSorted: readonly string[]): Promise<void> {
    const sorted = [...accountIdsSorted].sort((left, right) => left.localeCompare(right));
    if (sorted.some((value, index) => value !== accountIdsSorted[index])) {
      throw new Error('student-portal-account-lock-order');
    }
    if (sorted.length === 0) return;
    // One round trip; ORDER BY runs below the row locks, so they are taken in uuid order, which is
    // the same as this sorted lowercase text. JSON, not a JS array (see integerArrayLiteralV1).
    await rows(
      this.sql,
      `SELECT a.id FROM student_portal.account a
         JOIN jsonb_array_elements_text($1::text::jsonb) x(id) ON a.id=x.id::uuid
        ORDER BY a.id FOR UPDATE OF a`,
      [JSON.stringify(sorted)],
    );
  }

  async findAccount(id: string): Promise<AccountRecordV1 | null> {
    const result = await rows(
      this.sql,
      `SELECT id,student_uid,auth_state,blocked,version,security_version
         FROM student_portal.account WHERE id=$1::uuid`,
      [id],
    );
    return result[0] ? accountFromRowV1(result[0]) : null;
  }

  async compareAndSetAccount(record: AccountRecordV1, expectedVersion: number): Promise<boolean> {
    const result = await rows(
      this.sql,
      `UPDATE student_portal.account
          SET auth_state=$1,blocked=$2,version=$3,security_version=$4,updated_at=now()
        WHERE id=$5::uuid AND version=$6
        RETURNING id`,
      [
        record.state,
        record.blocked,
        record.version,
        record.securityVersion,
        record.id,
        expectedVersion,
      ],
    );
    return Boolean(result[0]);
  }

  async saveSession(record: SessionRecordV1): Promise<void> {
    await rows(
      this.sql,
      `INSERT INTO student_portal.session
         (id,account_id,token_hash,security_version,expires_at,revoked_at,persistent)
       VALUES ($1::uuid,$2::uuid,$3,$4,$5::timestamptz,$6::timestamptz,$7)`,
      [
        record.id,
        record.accountId,
        record.tokenHash,
        record.securityVersion,
        record.expiresAt,
        record.revokedAt,
        record.persistent,
      ],
    );
  }

  async revokeSessions(accountId: string, revokedAt: string, sessionId?: string): Promise<number> {
    const result = await rows(
      this.sql,
      `UPDATE student_portal.session SET revoked_at=$1::timestamptz
        WHERE account_id=$2::uuid AND ($3::uuid IS NULL OR id=$3::uuid)
          AND revoked_at IS NULL AND expires_at>$1::timestamptz
        RETURNING id`,
      [revokedAt, accountId, sessionId ?? null],
    );
    return result.length;
  }

  async consumeChallenge(hash: string, securityVersion: number, now: string): Promise<boolean> {
    const result = await rows(
      this.sql,
      `UPDATE student_portal.auth_challenge
          SET consumed_at=$1::timestamptz
        WHERE token_hash=$2 AND security_version=$3
          AND consumed_at IS NULL AND expires_at>$1::timestamptz
        RETURNING token_hash`,
      [now, hash, securityVersion],
    );
    return Boolean(result[0]);
  }

  async saveChallenge(record: ChallengeRecordV1): Promise<void> {
    await rows(
      this.sql,
      `INSERT INTO student_portal.auth_challenge
         (token_hash,account_id,security_version,expires_at,consumed_at)
       VALUES ($1,$2::uuid,$3,$4::timestamptz,$5::timestamptz)`,
      [
        record.tokenHash,
        record.accountId,
        record.securityVersion,
        record.expiresAt,
        record.consumedAt,
      ],
    );
  }

  async readCredentials(accountId: string): Promise<CredentialRecordV1 | null> {
    const result = await rows(
      this.sql,
      `SELECT q.account_id,q.credential_id,q.key_version,q.state,p.password_verifier
         FROM student_portal.qr_credential q
         LEFT JOIN student_portal.password_credential p ON p.account_id=q.account_id
        WHERE q.account_id=$1::uuid
        ORDER BY CASE WHEN q.state='active' THEN 0 ELSE 1 END,q.issued_at DESC
        LIMIT 1`,
      [accountId],
    );
    const row = result[0];
    if (!row) return null;
    return {
      accountId: text(row.account_id, 'account-id'),
      credentialId: text(row.credential_id, 'credential-id'),
      keyVersion: integer(row.key_version, 'key-version'),
      state: text(row.state, 'credential-state') === 'active' ? 'active' : 'revoked',
      password: verifier(row.password_verifier, 'password-verifier'),
    };
  }

  async saveCredentials(record: CredentialRecordV1): Promise<void> {
    if (record.state === 'active') {
      await rows(
        this.sql,
        `UPDATE student_portal.qr_credential SET state='revoked',revoked_at=now()
          WHERE account_id=$1::uuid AND state='active' AND credential_id<>$2`,
        [record.accountId, record.credentialId],
      );
    }
    await rows(
      this.sql,
      `INSERT INTO student_portal.qr_credential
         (credential_id,account_id,key_version,state,revoked_at)
       VALUES ($1,$2::uuid,$3,$4,CASE WHEN $4='revoked' THEN now() ELSE NULL END)
       ON CONFLICT (credential_id) DO UPDATE
         SET key_version=EXCLUDED.key_version,state=EXCLUDED.state,
             revoked_at=CASE WHEN EXCLUDED.state='revoked' THEN COALESCE(student_portal.qr_credential.revoked_at,now()) ELSE NULL END
       WHERE student_portal.qr_credential.account_id=EXCLUDED.account_id`,
      [record.credentialId, record.accountId, record.keyVersion, record.state],
    );
    await rows(
      this.sql,
      `INSERT INTO student_portal.password_credential(account_id,password_verifier)
       VALUES ($1::uuid,$2::text::jsonb)
       ON CONFLICT (account_id) DO UPDATE
         SET password_verifier=EXCLUDED.password_verifier,updated_at=now()`,
      [record.accountId, record.password === null ? null : JSON.stringify(record.password)],
    );
  }

  async readBirthYear(studentUid: string): Promise<string | null> {
    const [row] = await rows(
      this.sql,
      'SELECT birth_year FROM student_portal.student_birth_v1 WHERE student_uid=$1::uuid',
      [studentUid],
    );
    return row ? String(integer(row.birth_year, 'birth-year')) : null;
  }

  async readAttempts(accountId: string): Promise<AttemptRecordV1 | null> {
    const result = await rows(
      this.sql,
      `SELECT account_id,failures,window_started_at,blocked_until,version
         FROM student_portal.auth_attempt WHERE account_id=$1::uuid`,
      [accountId],
    );
    const row = result[0];
    return row
      ? {
          accountId: text(row.account_id, 'account-id'),
          failures: integer(row.failures, 'failures'),
          windowStartedAt: instant(row.window_started_at, 'window-started-at'),
          blockedUntil: nullableInstant(row.blocked_until, 'blocked-until'),
          version: integer(row.version, 'attempt-version'),
        }
      : null;
  }

  async saveAttempts(record: AttemptRecordV1): Promise<void> {
    await rows(
      this.sql,
      `INSERT INTO student_portal.auth_attempt(account_id,failures,window_started_at,blocked_until,version)
       VALUES ($1::uuid,$2,$3::timestamptz,$4::timestamptz,$5)
       ON CONFLICT (account_id) DO UPDATE SET
         failures=EXCLUDED.failures,window_started_at=EXCLUDED.window_started_at,
         blocked_until=EXCLUDED.blocked_until,version=EXCLUDED.version`,
      [
        record.accountId,
        record.failures,
        record.windowStartedAt,
        record.blockedUntil,
        record.version,
      ],
    );
  }

  async readIdempotency(key: string, actorId: string): Promise<IdempotencyRecordV1 | null> {
    const result = await rows(
      this.sql,
      `SELECT idempotency_key,actor_id,request_digest,operation_id,version,expires_at
         FROM student_portal.operation_receipt
        WHERE idempotency_key=$1 AND actor_id=$2`,
      [key, actorId],
    );
    const row = result[0];
    return row
      ? {
          key: text(row.idempotency_key, 'idempotency-key'),
          actorId: text(row.actor_id, 'actor-id'),
          requestDigest: text(row.request_digest, 'request-digest'),
          operationId: text(row.operation_id, 'operation-id'),
          version: integer(row.version, 'receipt-version'),
          expiresAt: instant(row.expires_at, 'receipt-expires-at'),
        }
      : null;
  }

  async saveIdempotency(record: IdempotencyRecordV1): Promise<void> {
    await rows(
      this.sql,
      `INSERT INTO student_portal.operation_receipt
         (idempotency_key,actor_id,request_digest,operation_id,version,expires_at)
       VALUES ($1,$2,$3,$4::uuid,$5,$6::timestamptz)
       ON CONFLICT (idempotency_key,actor_id) DO NOTHING`,
      [
        record.key,
        record.actorId,
        record.requestDigest,
        record.operationId,
        record.version,
        record.expiresAt,
      ],
    );
  }

  async appendAudit(event: Parameters<typeof auditEventV1.parse>[0]): Promise<void> {
    const parsed = auditEventV1.parse(event);
    // detail_json (migration 0023) is written only when there is a detail to keep.
    const detail =
      parsed.detail && Object.keys(parsed.detail).length ? JSON.stringify(parsed.detail) : null;
    await rows(
      this.sql,
      `INSERT INTO student_portal.audit_event
         (event_id,occurred_at,actor_id,account_id,scope_json,kind,result,request_id,version,masked_ip,raw_ip,ip_expires_at${detail ? ',detail_json' : ''})
       SELECT $1::uuid,$2::text::timestamptz,$3::uuid,$4::uuid,$5::text::jsonb,$6,$7,$8::uuid,$9,
         COALESCE(${AUDIT_IP_MASK_V1},$10),client_ip,
         CASE WHEN client_ip IS NOT NULL THEN $2::text::timestamptz+interval '90 days' END${detail ? ',$11::text::jsonb' : ''} FROM ${AUDIT_IP_SOURCE_V1}`,
      [
        parsed.eventId,
        parsed.at,
        parsed.actorId,
        parsed.accountId,
        JSON.stringify(parsed.scope),
        parsed.kind,
        parsed.result,
        parsed.requestId,
        parsed.version,
        parsed.maskedIp,
        ...(detail ? [detail] : []),
      ],
    );
  }
}

/** The store over a transaction the caller already holds (no new transaction or savepoint). */
export const portalStoreV1 = (tx: StudentPortalPostgresQueryV1): PortalTransactionV1 =>
  new StudentPortalTransaction(tx);

/** An open transaction seen as a StudentPortalPostgresSqlV1: `begin` runs inline, no savepoint. */
export const boundSqlV1 = (tx: StudentPortalPostgresQueryV1): StudentPortalPostgresSqlV1 => ({
  unsafe: (query, parameters) => tx.unsafe(query, parameters),
  begin: (operation) => operation(tx),
});

/** Until when an operation receipt answers a retry of the same request: one day. */
export const receiptExpiresAtV1 = (now: Date) => new Date(now.getTime() + 86_400_000).toISOString();

/** The stored answer to a retried command, or null when the command must run: no receipt, or an
 * expired one (removed so the key can be used again). Another request under the key is refused. */
export async function replayReceiptV1(
  tx: StudentPortalPostgresQueryV1,
  store: PortalTransactionV1,
  key: string,
  actor: string,
  digest: string,
  now: Date,
  conflict: string,
): Promise<{ operationId: string; version: number } | null> {
  const receipt = await store.readIdempotency(key, actor);
  if (!receipt) return null;
  if (Date.parse(receipt.expiresAt) <= now.getTime()) {
    await tx.unsafe(
      'DELETE FROM student_portal.operation_receipt WHERE idempotency_key=$1 AND actor_id=$2',
      [key, actor],
    );
    return null;
  }
  if (receipt.requestDigest !== digest) throw new Error(conflict);
  return { operationId: receipt.operationId, version: receipt.version };
}
