import { liveDrainContextV1 } from '../../../shared/student-portal-contracts/live-v1';
import type { PortalCompositionEnvV1 } from './config-v1';
import { portalContextFreshV1 } from './monitoring-v1';

/** Named ADM service capability only; never accepted from a public HTTP route. */
export function allowPortalLiveDrainV1(env: PortalCompositionEnvV1, input: unknown): boolean {
  const parsed = liveDrainContextV1.safeParse(input);
  if (!parsed.success) return false;
  return env.PORTAL_SERVING_ENABLED === 'true' && portalContextFreshV1(env, parsed.data);
}
