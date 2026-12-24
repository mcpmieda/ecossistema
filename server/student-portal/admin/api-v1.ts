import { removeAccountsV1 } from './accounts-remove-v1';
import {
  readSchoolBellsV1,
  readSchoolCalendarV1,
  setSchoolBellsV1,
  setSchoolCalendarV1,
} from './school-documents-v1';
import { withAuditSqlV1 } from '../observability/audit-context-v1';
import { z } from 'zod';
import {
  adminReadQueryV2,
  type AdminReadResponseV2,
} from '../../../shared/student-portal-contracts/admin-read-v2';
import { readAdminV2 } from './queries-v2';
import { saveSealCacheV1, type SealCacheWriteV1 } from './seal-cache-v1';
import {
  adminCommandV1,
  adminQueryV1,
  adminResponseV1,
  trustedAdminContextV1,
  type AdminQueryV1,
  type AdminResponseV1,
} from '../../../shared/student-portal-contracts/admin-v1';
import type {
  FailureV1,
  PolicyScopeV1,
  ScopeV1,
} from '../../../shared/student-portal-contracts/core-v1';
import type {
  CryptoPortV1,
  PortalAdminEntrypointV1,
  TrustedAdminContextV1,
} from '../../../shared/student-portal-contracts/ports-v1';
import type { StudentPortalPostgresSqlV1 } from '../persistence/postgres-persistence-v1';
import { QrServiceV1 } from '../auth/qr-service-v1';
import { SessionServiceV1 } from '../auth/session-service-v1';
import { PolicyServiceV1 } from '../policies/policy-service-v1';
import { ScopedPublicationServiceV2 } from '../publication/scoped-publication-service-v2';
import { inheritPublicationV1 } from '../publication/publication-inheritance-v1';
import { authNowV1 } from '../auth/transaction-v1';
import { AdminCursorV1 } from './cursor-v1';
import { adminFailureDetailV1, adminFailureStateV1 } from './common-v1';
import { readAdminHealthV1, readAuditV1, readBirthYearV1 } from './queries-v1';
import { qrBatchV1 } from './batches-v1';
import { BulkAdminV1 } from './bulk-v1';

type AdminApiOptionsV1 = {
  tenantId: string;
  cryptoPort: CryptoPortV1;
  qrKeyVersion: number;
  cursorSecret: string;
  scopedPublication?: boolean;
};

/** A shift is a policy level only: the query contract allows it for settings reads alone. */
function plainScopeV1(scope: PolicyScopeV1): ScopeV1 {
  if (scope.kind === 'shift') throw new Error('student-portal-admin-scope-invalid');
  return scope;
}

/** Only the dedicated server-to-server ADM binding may invoke this facade. Shape validation is not authentication. */
export class PortalAdminApiV1 implements PortalAdminEntrypointV1 {
  private readonly cursor: AdminCursorV1;
  constructor(
    private readonly sql: StudentPortalPostgresSqlV1,
    private readonly options: AdminApiOptionsV1,
  ) {
    z.uuid().parse(options.tenantId);
    z.number().int().positive().max(999999).parse(options.qrKeyVersion);
    this.cursor = new AdminCursorV1(options.cursorSecret);
  }
  private context(input: unknown, write: boolean) {
    const parsed = trustedAdminContextV1.safeParse(input);
    if (!parsed.success) return null;
    const value = parsed.data;
    const age = Date.now() - Date.parse(value.authenticatedAt);
    if (
      value.tenantId.toLowerCase() !== this.options.tenantId.toLowerCase() ||
      age < 0 ||
      age > 300_000 ||
      (write && value.capability !== 'platform.settings.write')
    )
      return null;
    return { ...value, actorId: value.actorId.toLowerCase() };
  }
  private failure(requestId: string, state: FailureV1['state']): FailureV1 {
    return { contractVersion: 1, requestId, state };
  }
  async query(
    inputContext: unknown,
    input: unknown,
  ): Promise<AdminResponseV1 | AdminReadResponseV2 | FailureV1> {
    if (
      input === null ||
      typeof input !== 'object' ||
      !('contractVersion' in input) ||
      input.contractVersion !== 2
    )
      return this.queryV1(inputContext, input);
    const context = this.context(inputContext, false);
    if (!context) return this.failure(crypto.randomUUID(), 'forbidden');
    const parsed = adminReadQueryV2.safeParse(input);
    if (!parsed.success) return this.failure(context.requestId, 'invalid-request');
    try {
      const pendingSealWrites: SealCacheWriteV1[] = [];
      const response = await this.sql.begin(async (tx) => {
        await tx.unsafe('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY');
        return readAdminV2(
          tx,
          parsed.data,
          context.actorId,
          context.requestId,
          await authNowV1(tx),
          this.cursor,
          pendingSealWrites,
        );
      });
      if (pendingSealWrites.length) await saveSealCacheV1(this.sql, pendingSealWrites);
      return response;
    } catch (error) {
      const state = adminFailureStateV1(error);
      if (state === 'unavailable')
        console.warn({
          event: 'student-portal-admin-read-failure-v1',
          operation: parsed.data.operation,
          ...adminFailureDetailV1(error),
        });
      return this.failure(context.requestId, state);
    }
  }
  private async queryV1(
    inputContext: unknown,
    input: unknown,
  ): Promise<AdminResponseV1 | FailureV1> {
    const context = this.context(inputContext, false);
    if (!context) return this.failure(crypto.randomUUID(), 'forbidden');
    const parsed = adminQueryV1.safeParse(input);
    if (!parsed.success) return this.failure(context.requestId, 'invalid-request');
    const query = parsed.data;
    if (
      ['audit-detail', 'bulk-preview'].includes(query.operation) &&
      context.capability !== 'platform.settings.write'
    )
      return this.failure(context.requestId, 'forbidden');
    if (!this.queryFieldsAllowed(query)) return this.failure(context.requestId, 'invalid-request');
    try {
      return await this.answerV1(context, query);
    } catch (error) {
      const state = adminFailureStateV1(error);
      // The same sanitized record as the V2 reads: no SQL, parameter or data, only its kind.
      if (state === 'unavailable')
        console.warn({
          event: 'student-portal-admin-read-failure-v1',
          operation: query.operation,
          ...adminFailureDetailV1(error),
        });
      return this.failure(context.requestId, state);
    }
  }
  private async answerV1(
    context: TrustedAdminContextV1,
    query: AdminQueryV1,
  ): Promise<AdminResponseV1 | FailureV1> {
    const base = { contractVersion: 1, requestId: context.requestId, state: query.operation };
    if (query.operation === 'bulk-preview')
      return new BulkAdminV1(
        this.sql,
        this.options.cursorSecret,
        new QrServiceV1(this.sql, this.options.cryptoPort, this.options.qrKeyVersion),
      ).preview(context, query);
    if (query.operation === 'publication') {
      // Publication is scoped V2 only; without it there is no state to show.
      if (!this.options.scopedPublication)
        throw new Error('student-portal-scoped-publication-unavailable');
      return adminResponseV1.parse({
        ...base,
        items: (await new ScopedPublicationServiceV2(this.sql).read(plainScopeV1(query.scope)))
          .items,
      });
    }
    if (query.operation === 'settings') {
      const { settings, schoolAccess } = await new PolicyServiceV1(this.sql).readSnapshot(
        query.scope,
      );
      const told = query.includeSchoolAccess && query.scope.kind !== 'school';
      return adminResponseV1.parse({
        ...base,
        settings: told ? { ...settings, schoolAccess } : settings,
      });
    }
    if (query.operation === 'health')
      return this.sql.begin(async (tx) =>
        adminResponseV1.parse({
          ...base,
          ...(await readAdminHealthV1(tx)),
        }),
      );
    if (['audit', 'audit-detail'].includes(query.operation))
      return this.readAudit(base, query, context.actorId);
    if (query.operation === 'birth-year' && query.scope.kind === 'account')
      return adminResponseV1.parse({
        ...base,
        ...(await readBirthYearV1(this.sql, query.scope.accountId)),
      });
    if (query.scope.kind !== 'school') throw new Error('student-portal-query-forbidden');
    if (query.operation === 'school-calendar')
      return adminResponseV1.parse({
        ...base,
        calendar: await readSchoolCalendarV1(this.sql, query.scope.academicYear),
      });
    if (query.operation === 'school-bells')
      return adminResponseV1.parse({
        ...base,
        bells: await readSchoolBellsV1(this.sql, query.scope.academicYear),
      });
    throw new Error('student-portal-query-invalid-request');
  }
  /** The Auditoria reads only audit_event, which does not depend on the marks: it takes no year
   * lock, so a spreadsheet write holding the year cannot fail it (11/12/2026). The composition
   * serves it through the audit wrapper, which has already queried when this starts: an isolation
   * level can no longer be set here (25001), only the read-only mode, and one SELECT needs no more. */
  private readAudit(base: object, query: AdminQueryV1, actorId: string) {
    return this.sql.begin(async (tx) => {
      await tx.unsafe('SET TRANSACTION READ ONLY');
      return adminResponseV1.parse({
        ...base,
        ...(await readAuditV1(tx, query, actorId, await authNowV1(tx), this.cursor)),
      });
    });
  }
  private queryFieldsAllowed(query: AdminQueryV1) {
    if (query.operation === 'bulk-preview') return true;
    const audit = ['audit', 'audit-detail'].includes(query.operation);
    if (
      !audit &&
      [query.from, query.until, query.event, query.result, query.eventId].some(
        (value) => value !== undefined,
      )
    )
      return false;
    if (query.operation === 'audit' && query.eventId !== undefined) return false;
    return !query.page.cursor || query.operation === 'audit';
  }
  async command(inputContext: unknown, input: unknown): Promise<AdminResponseV1 | FailureV1> {
    const context = this.context(inputContext, true);
    if (!context) return this.failure(crypto.randomUUID(), 'forbidden');
    const parsed = adminCommandV1.safeParse(input);
    if (!parsed.success) return this.failure(context.requestId, 'invalid-request');
    const command = parsed.data;
    const base = { contractVersion: 1, requestId: context.requestId };
    const committed = (result: { operationId: string; version: number }) =>
      adminResponseV1.parse({ ...base, state: 'committed', ...result });
    const sql = withAuditSqlV1(this.sql, context.clientIp ?? null, context);
    try {
      switch (command.operation) {
        case 'bulk-execute':
          return await new BulkAdminV1(
            sql,
            this.options.cursorSecret,
            new QrServiceV1(sql, this.options.cryptoPort, this.options.qrKeyVersion),
          ).execute(context, command);
        case 'publication-inherit':
          if (!this.options.scopedPublication)
            throw new Error('student-portal-scoped-publication-unavailable');
          return committed(await inheritPublicationV1(sql, context.actorId, command));
        case 'qr-issue':
        case 'qr-reprint':
        case 'qr-regenerate':
        case 'password-reset':
        case 'account-reset':
        case 'block': {
          const result = await new QrServiceV1(
            sql,
            this.options.cryptoPort,
            this.options.qrKeyVersion,
          ).command(context.actorId, command);
          return command.operation.startsWith('qr-')
            ? adminResponseV1.parse({
                ...base,
                state: 'qr',
                version: result.version,
                cards: [
                  { accountId: command.accountId.toLowerCase(), mode: 'qr-only', qr: result.qr },
                ],
              })
            : committed(result);
        }
        case 'qr-batch':
          return adminResponseV1.parse({
            ...base,
            state: 'qr',
            ...(await qrBatchV1(
              sql,
              this.options.cryptoPort,
              this.options.qrKeyVersion,
              context.actorId,
              command,
            )),
          });
        case 'sessions-revoke':
          return committed(
            await new SessionServiceV1(sql, this.options.cryptoPort).revoke(
              context.actorId,
              command,
            ),
          );
        case 'settings-set':
        case 'settings-inherit':
          return committed(await new PolicyServiceV1(sql).mutate(context.actorId, command));
        case 'publish':
        case 'publish-update':
        case 'unpublish':
          if (!this.options.scopedPublication)
            throw new Error('student-portal-scoped-publication-unavailable');
          return committed(
            await new ScopedPublicationServiceV2(sql).command(context.actorId, command),
          );
        case 'accounts-remove':
          return committed(await removeAccountsV1(sql, context.actorId, command));
        case 'school-calendar-set':
          return committed(await setSchoolCalendarV1(sql, context.actorId, command));
        case 'school-bells-set':
          return committed(await setSchoolBellsV1(sql, context.actorId, command));
      }
    } catch (error) {
      return this.failure(context.requestId, adminFailureStateV1(error));
    }
  }
}
