import {
  CAPACITY_CACHE_MS_V1,
  capacitySampleFreshV1,
  emptyPortalCapacityV1,
  isPortalCapacitySampleV1,
  type PortalCapacitySampleV1,
} from '../../../shared/portal-capacity-v1';
import { joinFlightV1 } from '../../http/shared-flight-v1';
import { readPortalCapacityV1 } from '../observability/capacity-v1';
import { assertPortalMonitoringContextV1 } from './monitoring-v1';
import { portalDatabaseV1 } from './database-v1';
import type { PortalCompositionEnvV1 } from './config-v1';

const PENDING_SHARE_MS_V1 = 3_000;

/** Best-effort per-isolate cache of one monitoring sample; no new storage, credentials or shared
 * service. Never restamps an observation or keeps an unavailable result as a sample. A read started
 * by another request is joined only briefly: it belongs to that request and never settles here
 * if that request is cancelled. */
export function createSampleCacheV1<T>(
  valid: (value: unknown) => value is T,
  fresh: (value: T, now: number) => boolean,
  now = Date.now,
) {
  let cached: T | null = null;
  let pending: Promise<T> | null = null;
  let pendingSince = 0;
  const read = (load: () => Promise<T>) =>
    Promise.resolve()
      .then(load)
      .then((value) => {
        if (!valid(value)) throw new Error('sample-invalid');
        if (fresh(value, now())) cached = value;
        return value;
      });
  return async (load: () => Promise<T>): Promise<T> => {
    if (cached && fresh(cached, now())) return cached;
    if (pending && now() - pendingSince < PENDING_SHARE_MS_V1)
      return joinFlightV1(pending, PENDING_SHARE_MS_V1 - (now() - pendingSince), () => read(load));
    cached = null;
    pendingSince = now();
    const task = read(load);
    pending = task;
    try {
      return await task;
    } finally {
      if (pending === task) pending = null;
    }
  };
}

/** One cache per database binding, environment and tenant, never more than four per binding. */
export function cacheForV1<C>(
  caches: WeakMap<object, Map<string, C>>,
  env: PortalCompositionEnvV1,
  binding: object,
  create: () => C,
): C {
  let group = caches.get(binding);
  if (!group) {
    group = new Map();
    caches.set(binding, group);
  }
  const key = `${env.PORTAL_ENVIRONMENT}|${env.PORTAL_ADMIN_TENANT_ID?.toLowerCase()}`;
  let cache = group.get(key);
  if (!cache) {
    if (group.size >= 4) group.clear();
    cache = create();
    group.set(key, cache);
  }
  return cache;
}

export const createCapacityCacheV1 = (now = Date.now) =>
  createSampleCacheV1<PortalCapacitySampleV1>(
    isPortalCapacitySampleV1,
    (sample, at) =>
      sample.state === 'ok' && capacitySampleFreshV1(sample, at, CAPACITY_CACHE_MS_V1),
    now,
  );
const caches = new WeakMap<object, Map<string, ReturnType<typeof createCapacityCacheV1>>>();
export async function portalCapacityRpcV1(
  env: PortalCompositionEnvV1,
  input: unknown,
): Promise<PortalCapacitySampleV1> {
  // Authorization precedes even cache hits and missing-binding responses.
  assertPortalMonitoringContextV1(env, input);
  if (!env.PORTAL_DB) return emptyPortalCapacityV1('unconfigured');
  try {
    return await cacheForV1(caches, env, env.PORTAL_DB, () => createCapacityCacheV1())(() =>
      portalDatabaseV1(env, 'admin-query', readPortalCapacityV1),
    );
  } catch {
    return emptyPortalCapacityV1('unavailable');
  }
}
