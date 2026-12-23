import { vi } from 'vitest';
import type { PortalCompositionEnvV1 } from '../../../server/student-portal/composition/config-v1';
import type * as OperationBurstV1 from '../../../server/student-portal/observability/operation-burst-v1';
import type { PolicyValueV1 } from '../../../server/student-portal/policies/calendar-v1';
import { initialPolicyDefaultsV1 } from '../policies/policy-defaults-fixture';

export const COMPOSITION_ACCOUNT_V1 = '11111111-1111-4111-8111-111111111111';
export const COMPOSITION_SESSION_V1 = '22222222-2222-4222-8222-222222222222';
export const COMPOSITION_ENV_V1 = {
  PORTAL_ENVIRONMENT: 'production',
  PORTAL_ORIGIN: 'https://aluno.escolaieda.com',
  PORTAL_ADMIN_TENANT_ID: COMPOSITION_ACCOUNT_V1,
  PORTAL_SERVING_ENABLED: 'true',
} satisfies PortalCompositionEnvV1;

/** State of the mocked session, database and limiter that each composition test arranges. */
export const compositionMocksV1 = {
  unsafe:
    vi.fn<(query: string, values?: readonly unknown[]) => Promise<Record<string, unknown>[]>>(),
  /** The student's enforced policy: the access on, and what each test shows (showFrequency…). */
  policy: { ...initialPolicyDefaultsV1(), accessEnabled: true } as PolicyValueV1,
  /** The SessionServiceV1 snapshot flag: a read is read-only, a confirmation is not. */
  snapshots: [] as boolean[],
  expiresAt: '2026-10-22T13:00:00.000Z',
  limit: null as null | 'rate-limited' | 'unavailable',
};

export const configModuleV1 = { portalKeysV1: () => ({ cryptoPort: {} }) };
export const databaseModuleV1 = {
  portalDatabaseV1: async (
    _env: unknown,
    _operation: unknown,
    run: (sql: unknown) => Promise<unknown>,
  ) => run({}),
};
export const handlerModuleV1 = { sessionCookieTokenV1: () => 'a'.repeat(43) };
export async function operationBurstModuleV1(
  importOriginal: () => Promise<typeof OperationBurstV1>,
) {
  const actual = await importOriginal();
  return {
    ...actual,
    checkPortalOperationV1: async () => {
      if (compositionMocksV1.limit)
        throw new actual.PortalRateLimitErrorV1(compositionMocksV1.limit);
    },
  };
}
export const sessionServiceModuleV1 = {
  SessionServiceV1: class {
    constructor(_sql: unknown, _crypto: unknown, _ip: unknown, snapshot: boolean) {
      compositionMocksV1.snapshots.push(snapshot);
    }
    async withAuthorized<T>(
      _token: string,
      operation: (
        context: {
          account: { id: string };
          student: { academicYear: 2026 };
          startsOn: null;
          policy: { enforcedValue: PolicyValueV1 };
          now: Date;
        },
        tx: { unsafe: typeof compositionMocksV1.unsafe },
        session: { id: string; expiresAt: string; persistent: boolean },
      ) => Promise<T>,
    ) {
      return operation(
        {
          account: { id: COMPOSITION_ACCOUNT_V1 },
          student: { academicYear: 2026 },
          startsOn: null,
          policy: { enforcedValue: compositionMocksV1.policy },
          now: new Date(),
        },
        { unsafe: compositionMocksV1.unsafe },
        { id: COMPOSITION_SESSION_V1, expiresAt: compositionMocksV1.expiresAt, persistent: false },
      );
    }
  },
};
