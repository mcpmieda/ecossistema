import { createHash } from 'node:crypto';
import { z } from 'zod';
import { seal, unseal } from '../../auth/sealed';
import {
  BULK_REQUEST_MAX_BYTES_V1,
  bulkActionV1,
  bulkCursorV1,
  bulkExecuteCommandV1,
  bulkExecuteResponseV1,
  bulkPreviewQueryV1,
  bulkPreviewResponseV1,
  bulkProofTokenV1,
  bulkScopeV1,
  type BulkExecuteCommandV1,
} from '../../../shared/student-portal-contracts/bulk-v1';
import { portalIdV1, versionV1 } from '../../../shared/student-portal-contracts/core-v1';
import { trustedAdminContextV1 } from '../../../shared/student-portal-contracts/admin-v1';
import type { TrustedAdminContextV1 } from '../../../shared/student-portal-contracts/ports-v1';
import type { StudentPortalPostgresSqlV1 } from '../persistence/postgres-persistence-v1';
import type { QrServiceV1 } from '../auth/qr-service-v1';
import { ENROLLED_STUDENT_SQL_V1 } from '../auth/student-years-v1';
import { accountScopeV1, authNowV1, yearTransactionV1 } from '../auth/transaction-v1';
import { accountsScopeVersionV1 } from './common-v1';

const TTL = 300_000;
const proofItemV1 = z
  .object({
    accountId: portalIdV1,
    version: versionV1,
    classId: z.number().int().positive().safe(),
  })
  .strict();
const proofV1 = z
  .object({
    v: z.literal(1),
    domain: z.literal('student-portal-bulk-proof-v1'),
    actor: portalIdV1,
    action: bulkActionV1,
    scope: bulkScopeV1,
    scopeVersion: versionV1,
    created: z.number().int().positive(),
    expires: z.number().int().positive(),
    items: z.array(proofItemV1).max(100),
  })
  .strict();
const cursorV1 = z
  .object({
    v: z.literal(1),
    domain: z.literal('student-portal-bulk-cursor-v1'),
    actor: portalIdV1,
    action: bulkActionV1,
    scope: bulkScopeV1,
    scopeVersion: versionV1,
    created: z.number().int().positive(),
    expires: z.number().int().positive(),
    last: portalIdV1,
    limit: z.number().int().min(1).max(100),
  })
  .strict();
const auditKinds = {
  'qr-regenerate': 'qr-regenerated',
  'password-reset': 'password-reset',
  'account-reset': 'account-reset',
  block: 'blocked',
} as const;
const digest = (value: string) => createHash('sha256').update(value).digest('hex');
function boundedInput(input: unknown) {
  const body = JSON.stringify(input);
  if (
    typeof body !== 'string' ||
    new TextEncoder().encode(body).byteLength > BULK_REQUEST_MAX_BYTES_V1
  )
    throw new Error('student-portal-bulk-invalid-request');
  return input;
}
function sameScope(a: z.infer<typeof bulkScopeV1>, b: z.infer<typeof bulkScopeV1>) {
  return a.academicYear === b.academicYear && a.classId === b.classId;
}

/** Why a student cannot take the bulk action: already blocked, or no way to recover the account. */
function ineligibilityV1(action: string, row: Readonly<Record<string, unknown>>) {
  if (action === 'block') return row.blocked ? 'already-blocked' : null;
  const recoveryNeeded = action !== 'qr-regenerate' || row.auth_state !== 'active';
  return recoveryNeeded && !row.recovery_ready ? 'recovery-unavailable' : null;
}

/** Administrative primitive. The RPC boundary verifies tenant and capability before invoking it. */
export class BulkAdminV1 {
  private readonly secret: string;
  constructor(
    private readonly sql: StudentPortalPostgresSqlV1,
    secret: string,
    private readonly qr: Pick<QrServiceV1, 'command'>,
  ) {
    if (secret.length < 43) throw new Error('student-portal-bulk-key-unavailable');
    this.secret = `student-portal-bulk-v1:${secret}`;
  }
  private context(input: TrustedAdminContextV1) {
    const context = trustedAdminContextV1.parse(input);
    if (context.capability !== 'platform.settings.write')
      throw new Error('student-portal-bulk-forbidden');
    return { ...context, actorId: context.actorId.toLowerCase() };
  }

  async preview(inputContext: TrustedAdminContextV1, input: unknown) {
    const context = this.context(inputContext);
    const query = bulkPreviewQueryV1.parse(boundedInput(input));
    return this.sql.begin(async (tx) => {
      await tx.unsafe('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY');
      const now = await authNowV1(tx);
      const scopeVersion = await accountsScopeVersionV1(tx, query.scope.academicYear);
      let last: string | null = null;
      let created = now.getTime();
      let expires = created + TTL;
      if (query.page.cursor) {
        const parsed = cursorV1.safeParse(
          await unseal(query.page.cursor, this.secret, 'portal-bulk-cursor'),
        );
        if (
          !parsed.success ||
          parsed.data.actor !== context.actorId ||
          parsed.data.action !== query.action ||
          !sameScope(parsed.data.scope, query.scope) ||
          parsed.data.limit !== query.page.limit ||
          parsed.data.expires <= now.getTime() ||
          parsed.data.created > now.getTime() ||
          parsed.data.expires - parsed.data.created !== TTL
        )
          throw new Error('student-portal-bulk-invalid-request');
        if (parsed.data.scopeVersion !== scopeVersion)
          throw new Error('student-portal-bulk-version-conflict');
        last = parsed.data.last;
        created = parsed.data.created;
        expires = parsed.data.expires;
      }
      // Who has no card yet ("Sem cartão" in the list) has nothing to block, reset or replace.
      const parameters = [query.scope.academicYear, query.scope.classId];
      const students = `FROM student_portal.student_year_v1 s JOIN student_portal.account a ON a.id=s.account_id
        WHERE s.academic_year=$1 AND s.class_id=$2 AND ${ENROLLED_STUDENT_SQL_V1}
          AND (a.auth_state<>'pending-activation' OR EXISTS(SELECT 1 FROM student_portal.qr_credential q
            WHERE q.account_id=a.id AND q.state='active'))`;
      const count = await tx.unsafe(`SELECT count(*)::text AS total ${students}`, parameters);
      const rows = await tx.unsafe(
        `SELECT a.id,a.version::text,s.class_id,s.name,s.class_name AS class_label,a.auth_state,a.blocked,
          EXISTS(SELECT 1 FROM student_portal.student_birth_v1 b WHERE b.student_uid=s.student_uid) AS recovery_ready
        ${students} AND ($3::uuid IS NULL OR a.id>$3::uuid) ORDER BY a.id LIMIT $4`,
        [...parameters, last, query.page.limit + 1],
      );
      const items = rows.slice(0, query.page.limit).map((row) => ({
        accountId: portalIdV1.parse(row.id),
        version: versionV1.parse(Number(row.version)),
        classId: z.number().int().positive().safe().parse(row.class_id),
        name: row.name,
        classLabel: row.class_label,
        ineligibility: ineligibilityV1(query.action, row),
      }));
      const proof = bulkProofTokenV1.parse(
        await seal(
          proofV1.parse({
            v: 1,
            domain: 'student-portal-bulk-proof-v1',
            actor: context.actorId,
            action: query.action,
            scope: query.scope,
            scopeVersion,
            created,
            expires,
            items: items.map(({ accountId, version, classId }) => ({
              accountId,
              version,
              classId,
            })),
          }),
          this.secret,
          'portal-bulk-proof',
        ),
      );
      const nextCursor =
        rows.length > query.page.limit
          ? bulkCursorV1.parse(
              await seal(
                cursorV1.parse({
                  v: 1,
                  domain: 'student-portal-bulk-cursor-v1',
                  actor: context.actorId,
                  action: query.action,
                  scope: query.scope,
                  scopeVersion,
                  created,
                  expires,
                  limit: query.page.limit,
                  last: items.at(-1)!.accountId,
                }),
                this.secret,
                'portal-bulk-cursor',
              ),
            )
          : null;
      return bulkPreviewResponseV1.parse({
        contractVersion: 1,
        state: 'bulk-preview',
        requestId: context.requestId,
        action: query.action,
        scope: query.scope,
        scopeVersion,
        totalCount: Number(count[0]?.total),
        items,
        proof,
        createdAt: new Date(created).toISOString(),
        expiresAt: new Date(expires).toISOString(),
        nextCursor,
      });
    });
  }

  private async recordFailure(
    context: TrustedAdminContextV1,
    command: BulkExecuteCommandV1,
    error: unknown,
  ) {
    const { academicYear } = command;
    try {
      await yearTransactionV1(this.sql, academicYear, async (tx, store) => {
        await store.lockAccounts([command.accountId]);
        const account = await store.findAccount(command.accountId);
        const now = await authNowV1(tx);
        await store.appendAudit({
          eventId: crypto.randomUUID(),
          at: now.toISOString(),
          actorId: context.actorId,
          accountId: account?.id ?? null,
          scope: account
            ? accountScopeV1(academicYear, account.id)
            : { kind: 'school', academicYear },
          kind: auditKinds[command.action],
          result:
            error instanceof Error &&
            /-(?:forbidden|conflict|invalid-request)$/u.test(error.message)
              ? 'denied'
              : 'failed',
          requestId: context.requestId,
          version: account?.version ?? 0,
          maskedIp: null,
        });
      });
    } catch {
      throw new Error('student-portal-bulk-audit-unavailable');
    }
  }

  async execute(inputContext: TrustedAdminContextV1, input: unknown) {
    const context = this.context(inputContext);
    const command = bulkExecuteCommandV1.parse(boundedInput(input));
    try {
      const parsed = proofV1.safeParse(
        await unseal(command.proof, this.secret, 'portal-bulk-proof'),
      );
      if (
        !parsed.success ||
        parsed.data.actor !== context.actorId ||
        parsed.data.action !== command.action ||
        parsed.data.expires - parsed.data.created !== TTL
      )
        throw new Error('student-portal-bulk-forbidden');
      const proof = parsed.data;
      const item = proof.items.find(
        (entry) => entry.accountId.toLowerCase() === command.accountId.toLowerCase(),
      );
      if (
        !item ||
        item.version !== command.expectedVersion ||
        proof.scope.classId !== item.classId ||
        proof.scope.academicYear !== command.academicYear
      )
        throw new Error('student-portal-bulk-forbidden');
      // Expiry is checked by the mutation after receipt lookup, preserving retries of unknown responses.
      const result = await this.qr.command(
        context.actorId,
        {
          contractVersion: 1,
          operation: command.action,
          academicYear: command.academicYear,
          accountId: item.accountId,
          expectedVersion: command.expectedVersion,
          idempotencyKey: command.idempotencyKey,
          confirmed: true,
          ...(command.action === 'block' ? { blocked: true } : {}),
        },
        {
          expectedScope: proof.scope,
          proofExpiresAt: new Date(proof.expires).toISOString(),
          proofDigest: digest(command.proof),
        },
      );
      return bulkExecuteResponseV1.parse({
        contractVersion: 1,
        state: 'committed',
        requestId: context.requestId,
        operationId: result.operationId,
        version: result.version,
      });
    } catch (error) {
      await this.recordFailure(context, command, error);
      throw error;
    }
  }
}
