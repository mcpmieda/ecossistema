import { z } from 'zod';
import { STUDENT_NAME_MAX_LENGTH_V1 } from '../../../shared/student-identity/student-identity-v1';
import {
  auditEventV1,
  type AdminCommandV1,
} from '../../../shared/student-portal-contracts/admin-v1';
import { PORTAL_ORIGIN_V1 } from '../../../shared/student-portal-contracts/core-v1';
import { qrUrlV1 } from '../../../shared/student-portal-contracts/auth-v1';
import type { CryptoPortV1 } from '../../../shared/student-portal-contracts/ports-v1';
import {
  appendAuditEventsV1,
  receiptExpiresAtV1,
  type StudentPortalPostgresSqlV1,
} from '../persistence/postgres-persistence-v1';
import { openAccountsV1 } from '../auth/qr-service-v1';
import { ENROLLED_STUDENT_SQL_V1 } from '../auth/student-years-v1';
import { accountScopeV1, authNowV1, yearTransactionV1 } from '../auth/transaction-v1';
import { accountsScopeVersionV1, adminDigestV1 } from './common-v1';
import { STUDENT_ACCOUNTS_SQL_V1 } from './queries-v1';

type QrBatch = Extract<AdminCommandV1, { operation: 'qr-batch' }>;
type QrBatchRowV1 = Record<string, unknown>;

/** A student not yet active who could not get in with the card: the year of birth is not known. */
const recoveryUnavailableV1 = (row: QrBatchRowV1) =>
  row.auth_state !== 'active' && row.birth_known !== true;

/** A revoked credential (or one missing on a replay) is never silently replaced by a new QR. */
const regenerationRequiredV1 = (row: QrBatchRowV1, replay: boolean) =>
  row.credential_id === null && (row.had_credential || replay);

/** The printed card: the QR, with the name as the chosen mode asks. It lasts for all the years of the
 * student in the school, so it never has a class. */
function qrCardV1(accountId: string, mode: QrBatch['mode'], qr: string, row: QrBatchRowV1) {
  return {
    accountId,
    mode,
    qr,
    ...(mode === 'qr-name'
      ? { name: z.string().min(1).max(STUDENT_NAME_MAX_LENGTH_V1).parse(row.name) }
      : {}),
  };
}

/** One student's card: the active credential, or a new one (created after the batch is checked),
 * and its audit event unless the request is a replay. */
async function issueQrV1(
  context: {
    command: QrBatch;
    cryptoPort: CryptoPortV1;
    keyVersion: number;
    actor: string;
    now: Date;
    replay: boolean;
  },
  id: string,
  row: QrBatchRowV1,
  issued: {
    cards: ReturnType<typeof qrCardV1>[];
    created: { account_id: string; credential_id: string; key_version: number }[];
    audits: z.infer<typeof auditEventV1>[];
  },
) {
  const { command, cryptoPort, keyVersion, actor, now, replay } = context;
  const isNew = row.credential_id === null;
  const credentialId = isNew ? cryptoPort.randomToken(32) : z.string().parse(row.credential_id);
  const version = isNew ? keyVersion : z.number().int().positive().parse(row.key_version);
  const qr = qrUrlV1.parse(
    `${PORTAL_ORIGIN_V1}/access#v1.${credentialId}.${version}.${await cryptoPort.signQr(credentialId, version)}`,
  );
  issued.cards.push(qrCardV1(id, command.mode, qr, row));
  if (isNew)
    issued.created.push({ account_id: id, credential_id: credentialId, key_version: version });
  if (!replay)
    issued.audits.push(
      auditEventV1.parse({
        eventId: crypto.randomUUID(),
        at: now.toISOString(),
        actorId: actor,
        accountId: id,
        scope: accountScopeV1(command.academicYear, id),
        kind: isNew ? 'qr-issued' : 'qr-reprinted',
        result: 'success',
        requestId: command.idempotencyKey,
        version: Number(row.version) + (isNew ? 1 : 0),
        maskedIp: null,
      }),
    );
}

export async function qrBatchV1(
  sql: StudentPortalPostgresSqlV1,
  cryptoPort: CryptoPortV1,
  keyVersion: number,
  actor: string,
  input: QrBatch,
) {
  const command = { ...input, accountIds: input.accountIds.map((id) => id.toLowerCase()) };
  if (new Set(command.accountIds).size !== command.accountIds.length)
    throw new Error('student-portal-batch-invalid-request');
  const digest = adminDigestV1(command);
  return yearTransactionV1(sql, command.academicYear, async (tx, store) => {
    const now = await authNowV1(tx);
    const receiptActor = `qr-batch:${actor}`;
    const receipt = await store.readIdempotency(command.idempotencyKey, receiptActor);
    const replay = receipt !== null && Date.parse(receipt.expiresAt) > now.getTime();
    if (replay && receipt.requestDigest !== digest)
      throw new Error('student-portal-batch-idempotency-conflict');
    const expected = replay ? receipt.version : command.expectedVersion;
    if ((await accountsScopeVersionV1(tx, command.academicYear)) !== expected)
      throw new Error('student-portal-batch-version-conflict');
    await openAccountsV1(tx, command.academicYear, command.accountIds);
    // Same immutable UUID lock order as the persistence port, with one round trip for the whole bounded batch.
    await tx.unsafe(
      `SELECT id FROM student_portal.account
      WHERE id IN (SELECT value::uuid FROM jsonb_array_elements_text($1::text::jsonb)) ORDER BY id FOR UPDATE`,
      [JSON.stringify(command.accountIds)],
    );
    const rows = await tx.unsafe(
      `SELECT a.id,a.version::text,a.auth_state,s.name,q.credential_id,q.key_version,
      EXISTS(SELECT 1 FROM student_portal.student_birth_v1 b WHERE b.student_uid=s.student_uid) AS birth_known,
      EXISTS(SELECT 1 FROM student_portal.qr_credential old WHERE old.account_id=a.id) AS had_credential
      ${STUDENT_ACCOUNTS_SQL_V1} LEFT JOIN student_portal.qr_credential q ON q.account_id=a.id AND q.state='active'
      WHERE s.academic_year=$1 AND s.class_id=$2 AND ${ENROLLED_STUDENT_SQL_V1}
        AND a.id IN (SELECT value::uuid FROM jsonb_array_elements_text($3::text::jsonb))`,
      [command.academicYear, command.classId, JSON.stringify(command.accountIds)],
    );
    if (rows.length !== command.accountIds.length)
      throw new Error('student-portal-batch-forbidden');
    if (rows.some(recoveryUnavailableV1)) throw new Error('student-portal-batch-recovery-conflict');
    if (rows.some((row) => regenerationRequiredV1(row, replay)))
      throw new Error('student-portal-batch-regeneration-required');
    const cards: ReturnType<typeof qrCardV1>[] = [];
    const created: { account_id: string; credential_id: string; key_version: number }[] = [];
    const audits: z.infer<typeof auditEventV1>[] = [];
    for (const id of command.accountIds) {
      await issueQrV1(
        { command, cryptoPort, keyVersion, actor, now, replay },
        id,
        rows.find((item) => item.id === id)!,
        { cards, created, audits },
      );
    }
    if (replay) return { cards, version: receipt.version };
    if (receipt)
      await tx.unsafe(
        'DELETE FROM student_portal.operation_receipt WHERE idempotency_key=$1 AND actor_id=$2',
        [command.idempotencyKey, receiptActor],
      );
    if (created.length) {
      const json = JSON.stringify(created);
      await tx.unsafe(
        `INSERT INTO student_portal.qr_credential(credential_id,account_id,key_version,state)
        SELECT credential_id,account_id,key_version,'active' FROM jsonb_to_recordset($1::text::jsonb)
          AS q(credential_id text,account_id uuid,key_version integer)`,
        [json],
      );
      await tx.unsafe(
        `UPDATE student_portal.account SET version=version+1,updated_at=$2::timestamptz
        WHERE id IN (SELECT account_id FROM jsonb_to_recordset($1::text::jsonb) AS q(account_id uuid))`,
        [json, now.toISOString()],
      );
    }
    await appendAuditEventsV1(tx, audits);
    const version = await accountsScopeVersionV1(tx, command.academicYear);
    await store.saveIdempotency({
      key: command.idempotencyKey,
      actorId: receiptActor,
      requestDigest: digest,
      operationId: crypto.randomUUID(),
      version,
      expiresAt: receiptExpiresAtV1(now),
    });
    return { cards, version };
  });
}
