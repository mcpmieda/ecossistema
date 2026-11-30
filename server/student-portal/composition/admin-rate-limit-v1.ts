import { z } from 'zod';
import { trustedAdminContextV1 } from '../../../shared/student-portal-contracts/admin-v1';
import type { FailureV1 } from '../../../shared/student-portal-contracts/core-v1';
import type {
  AdminOperationV1,
  TrustedAdminContextV1,
} from '../../../shared/student-portal-contracts/ports-v1';
import {
  checkPortalOperationV1,
  PortalRateLimitErrorV1,
} from '../observability/operation-burst-v1';
import { portalFailureV1 } from '../runtime/http-v1';
import type { PortalCompositionEnvV1 } from './config-v1';
import { portalContextFreshV1 } from './monitoring-v1';

const operationSchema = z.enum(['read', 'import', 'write', 'export', 'live', 'revoke']);
const bindings = {
  read: 'PORTAL_ADMIN_READ',
  import: 'PORTAL_ADMIN_IMPORT',
  write: 'PORTAL_ADMIN_WRITE',
  export: 'PORTAL_ADMIN_EXPORT',
  live: 'PORTAL_ADMIN_LIVE',
  revoke: 'PORTAL_ADMIN_REVOKE',
} as const;

/** Only the named, privately bound ADM entrypoint exposes this RPC. No database is opened. */
export async function limitAdminOperationV1(
  env: PortalCompositionEnvV1,
  context: unknown,
  operation: unknown,
): Promise<FailureV1 | null> {
  const trusted = trustedAdminContextV1.safeParse(context);
  const family = operationSchema.safeParse(operation);
  if (!trusted.success || !family.success) return portalFailureV1('forbidden');
  if (!portalContextFreshV1(env, trusted.data, ['production', 'local']))
    return { ...portalFailureV1('forbidden'), requestId: trusted.data.requestId };
  return limitTrustedOperationV1(env, trusted.data, family.data);
}

/** The per-actor budget of a context its caller has already validated. */
export async function limitTrustedOperationV1(
  env: PortalCompositionEnvV1,
  trusted: TrustedAdminContextV1,
  family: AdminOperationV1,
): Promise<FailureV1 | null> {
  const fail = (state: FailureV1['state'], retryAfterSeconds?: number): FailureV1 => ({
    ...portalFailureV1(state),
    requestId: trusted.requestId,
    ...(retryAfterSeconds === undefined ? {} : { retryAfterSeconds }),
  });
  try {
    const subject = `${trusted.tenantId.toLowerCase()}:${trusted.actorId.toLowerCase()}`;
    await checkPortalOperationV1(env[bindings[family]], `admin-${family}`, subject);
    return null;
  } catch (error) {
    if (error instanceof PortalRateLimitErrorV1) return fail(error.state, error.retryAfterSeconds);
    return fail('unavailable', 60);
  }
}

export function adminCommandOperationV1(operation: string): AdminOperationV1 {
  if (operation === 'sessions-revoke') return 'revoke';
  if (operation === 'qr-reprint' || operation === 'qr-batch') return 'export';
  return 'write';
}
