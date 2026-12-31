import type { RuntimeEnv } from '../env';
import { requireAuth, AuthenticationError, SESSION_COOKIE } from '../auth/session';
import { AuthorizationError } from '../auth/roles';
import { graphCredentials, webCredentials } from '../auth/technical-identity';
import { capabilitiesForSession, requireCapability } from '../auth/capabilities';
import {
  centroApiRequestAllowedV1,
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  withSecurityHeaders,
} from '../http/security';
import type { TrustedAdminContextV1 } from '../../shared/student-portal-contracts/ports-v1';
import { healthDeadlineV1, readHealthJsonV1 } from '../../shared/health-io-v1';
import { isPlainRecordV1 } from '../../shared/plain-record-v1';
import {
  emptyPortalHistoryV1,
  isHistoryRequestV1,
  isPortalHistoryV1,
} from '../../shared/system-health-history-v1';
import { emptyPortalSignalsV1, isPortalSignalsPageV1 } from '../../shared/portal-signals-v1';
import {
  CAPACITY_ROUTE_V1,
  emptyPortalCapacityV1,
  isPortalCapacitySampleV1,
} from '../../shared/portal-capacity-v1';
import {
  HEALTH_REVIEW_ROUTE_V1,
  emptyHealthReviewV1,
  isHealthReviewV1,
} from '../../shared/health-review-v1';
import {
  PROVIDER_HEALTH_ROUTE_V1,
  isPublicProviderHealthV1,
} from '../../shared/public-provider-health-v1';
import { accountsIdentityV1 } from './accounts/accounts-graph-v1';
import { readPublicProviderHealthV1 } from './system-health-providers-v1';
import { collectSystemHealthV1, createSystemHealthCacheV1 } from './system-health-source-v1';
type MonitorBindingV1 = {
  monitoring(context: TrustedAdminContextV1): Promise<unknown>;
  monitoringHistory?(context: TrustedAdminContextV1, before: string | null): Promise<unknown>;
  monitoringSignals?(context: TrustedAdminContextV1, before: string | null): Promise<unknown>;
  monitoringCapacity?(context: TrustedAdminContextV1): Promise<unknown>;
  monitoringReview?(context: TrustedAdminContextV1): Promise<unknown>;
};
const snapshotPaths = new Set([
  '/api/platform/system-health',
  CAPACITY_ROUTE_V1,
  HEALTH_REVIEW_ROUTE_V1,
  PROVIDER_HEALTH_ROUTE_V1,
]);
const caches = new WeakMap<object, Map<string, ReturnType<typeof createSystemHealthCacheV1>>>();
const absentBindingCacheKey = {};
const reply = (value: unknown, status = 200) =>
  withSecurityHeaders(Response.json(value, { status }), true);
function guardedRequestV1(request: Request, env: RuntimeEnv): void {
  enforceOfficialOrigin(request, env);
  enforceWriteOrigin(request, env);
  if (!centroApiRequestAllowedV1(request, env)) throw new HttpError(403, 'health-forbidden');
  if (request.method !== 'POST') throw new HttpError(405, 'health-method');
  const copies = (request.headers.get('cookie') ?? '')
    .split(';')
    .filter((part) => part.trim().startsWith(`${SESSION_COOKIE}=`)).length;
  if (copies !== 1) throw new AuthenticationError();
}
function snapshotCacheV1(key: object, env: RuntimeEnv) {
  let group = caches.get(key);
  if (!group) {
    group = new Map();
    caches.set(key, group);
  }
  const name = `${env.TENANT_ID}|${env.OFFICIAL_ORIGIN}|${env.RUNTIME_ENVIRONMENT ?? 'production'}`;
  let cache = group.get(name);
  if (!cache) {
    if (group.size >= 4) group.clear();
    cache = createSystemHealthCacheV1();
    group.set(name, cache);
  }
  return cache;
}
async function boundedBodyV1(request: Request, paged: boolean): Promise<unknown> {
  if (
    request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json'
  )
    throw new HttpError(415, 'health-content-type');
  try {
    return await healthDeadlineV1(
      (signal) =>
        readHealthJsonV1(
          new Response(request.body, { headers: request.headers }),
          signal,
          paged ? 128 : 64,
        ),
      2000,
    );
  } catch {
    throw new HttpError(400, 'health-invalid-body');
  }
}
/**
 * One monitoring read of the Portal: its empty value when the binding lacks the method, otherwise
 * the read within 3 s, checked. `read` calls the method on the binding itself: on a Workers RPC
 * stub, a method taken off it (or `.call`) becomes a remote call to a method named "call".
 */
async function monitorReplyV1(
  read: (() => Promise<unknown>) | null,
  empty: unknown,
  valid: (value: unknown) => boolean,
): Promise<Response> {
  if (!read) return reply(empty);
  const snapshot = await healthDeadlineV1(read, 3000);
  if (!valid(snapshot)) throw new Error('health-monitor-unavailable');
  return reply(snapshot);
}
/** Every certificate is made for this long (entra-maintenance.yml and docs/infra/CONTAS.md). */
const CERTIFICATE_MS_V1 = 180 * 86_400_000;
/**
 * When the first of the school's keys at Microsoft ends: the sign-in's, the one that reads accounts
 * and groups, and the one that changes accounts, each by its newest slot, which is the one used.
 * Null where they are not set (a local run).
 */
function microsoftKeysUntilV1(env: RuntimeEnv): string | null {
  try {
    const accounts = accountsIdentityV1(env);
    const newest = [webCredentials(env), graphCredentials(env)]
      .concat(accounts ? [graphCredentials(accounts)] : [])
      .map(([credential]) => Date.parse(credential!.createdAt));
    return new Date(Math.min(...newest) + CERTIFICATE_MS_V1).toISOString();
  } catch {
    return null;
  }
}
async function currentReplyV1(
  path: string,
  binding: MonitorBindingV1 | undefined,
  context: TrustedAdminContextV1,
  env: RuntimeEnv,
  asksKeys: boolean,
): Promise<Response> {
  if (path === CAPACITY_ROUTE_V1)
    return monitorReplyV1(
      typeof binding?.monitoringCapacity === 'function'
        ? () => binding.monitoringCapacity!(context)
        : null,
      emptyPortalCapacityV1('unconfigured'),
      isPortalCapacitySampleV1,
    );
  if (path === HEALTH_REVIEW_ROUTE_V1)
    return monitorReplyV1(
      typeof binding?.monitoringReview === 'function'
        ? () => binding.monitoringReview!(context)
        : null,
      emptyHealthReviewV1('unconfigured'),
      isHealthReviewV1,
    );
  if (path === PROVIDER_HEALTH_ROUTE_V1) {
    const data = await readPublicProviderHealthV1();
    if (!isPublicProviderHealthV1(data)) throw new Error('health-providers-unavailable');
    return reply(data);
  }
  // Auth is checked on EVERY call, including cache hits. Only anonymous aggregates are cached.
  const cache = snapshotCacheV1(binding ?? absentBindingCacheKey, env);
  const snapshot = await cache(() =>
    collectSystemHealthV1({
      production: (env.RUNTIME_ENVIRONMENT ?? 'production') === 'production',
      readPortal:
        binding && typeof binding.monitoring === 'function'
          ? () => binding.monitoring(context)
          : undefined,
    }),
  );
  return reply(
    asksKeys ? { ...snapshot, microsoftKeysUntil: microsoftKeysUntilV1(env) } : snapshot,
  );
}
/** The history or signals page the Portal monitor answers, or an empty one without it. */
async function pageReplyV1(
  history: boolean,
  binding: MonitorBindingV1 | undefined,
  context: TrustedAdminContextV1,
  body: unknown,
): Promise<Response> {
  if (!isHistoryRequestV1(body)) throw new HttpError(400, 'health-invalid-body');
  const before = body.before;
  if (history)
    return monitorReplyV1(
      typeof binding?.monitoringHistory === 'function'
        ? () => binding.monitoringHistory!(context, before)
        : null,
      emptyPortalHistoryV1('unconfigured'),
      isPortalHistoryV1,
    );
  return monitorReplyV1(
    typeof binding?.monitoringSignals === 'function'
      ? () => binding.monitoringSignals!(context, before)
      : null,
    emptyPortalSignalsV1('unconfigured'),
    isPortalSignalsPageV1,
  );
}

function errorReplyV1(error: unknown): Response {
  if (error instanceof AuthenticationError) return reply({ state: 'unauthenticated' }, 401);
  if (error instanceof AuthorizationError) return reply({ state: 'forbidden' }, 403);
  if (error instanceof HttpError) return reply({ state: 'invalid-request' }, error.status);
  return reply({ state: 'unavailable' }, 503);
}

export async function handleSystemHealthRequestV1(
  request: Request,
  env: RuntimeEnv,
): Promise<Response | null> {
  const path = new URL(request.url).pathname;
  const history = path === '/api/platform/system-health/history',
    signals = path === '/api/platform/system-health/signals';
  if (!history && !signals && !snapshotPaths.has(path)) return null;
  try {
    guardedRequestV1(request, env);
    const session = await requireAuth(request, env),
      capabilities = capabilitiesForSession(session);
    requireCapability(capabilities, 'area.saude');
    const body = await boundedBodyV1(request, history || signals);
    if (session.exp <= Math.floor(Date.now() / 1000)) throw new AuthenticationError();
    const context: TrustedAdminContextV1 = {
      actorId: session.oid,
      tenantId: env.TENANT_ID,
      requestId: crypto.randomUUID(),
      authenticatedAt: new Date().toISOString(),
      capability: 'platform.settings.read',
    };
    const binding = env.PORTAL_SERVICE as unknown as MonitorBindingV1 | undefined;
    if (history || signals) return await pageReplyV1(history, binding, context, body);
    const asksKeys = isPlainRecordV1(body) && body.keys === true;
    if (!isPlainRecordV1(body) || Object.keys(body).length !== (asksKeys ? 1 : 0))
      throw new HttpError(400, 'health-invalid-body');
    return await currentReplyV1(path, binding, context, env, asksKeys);
  } catch (error) {
    return errorReplyV1(error);
  }
}
