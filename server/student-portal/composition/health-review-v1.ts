import {
  emptyHealthReviewV1,
  isHealthReviewV1,
  type HealthReviewV1,
} from '../../../shared/health-review-v1';
import { readHealthReviewV1 } from '../observability/health-review-v1';
import { cacheForV1, createSampleCacheV1 } from './capacity-v1';
import { portalDatabaseV1 } from './database-v1';
import { assertPortalMonitoringContextV1 } from './monitoring-v1';
import type { PortalCompositionEnvV1 } from './config-v1';
export const createHealthReviewCacheV1 = (now = Date.now) =>
  createSampleCacheV1<HealthReviewV1>(
    isHealthReviewV1,
    (review, at) => {
      const age = at - Date.parse(review.generatedAt);
      return review.state === 'ok' && age >= 0 && age < 60_000;
    },
    now,
  );
const caches = new WeakMap<object, Map<string, ReturnType<typeof createHealthReviewCacheV1>>>();
export async function portalHealthReviewRpcV1(
  env: PortalCompositionEnvV1,
  context: unknown,
): Promise<HealthReviewV1> {
  assertPortalMonitoringContextV1(env, context);
  if (!env.PORTAL_DB) return emptyHealthReviewV1('unconfigured');
  const cache = cacheForV1(caches, env, env.PORTAL_DB, () => createHealthReviewCacheV1());
  try {
    return await cache(() => portalDatabaseV1(env, 'admin-query', readHealthReviewV1));
  } catch {
    return emptyHealthReviewV1('unavailable');
  }
}
