import { warmSchoolSealsV1 } from '../admin/seal-warm-v1';
import type { PortalCompositionEnvV1 } from './config-v1';
import { portalDatabaseV1 } from './database-v1';

/**
 * Every minute: the selos brilhantes of the students whose marks were just prepared, counted and
 * stored for the ADM (seal-warm-v1). Derived data only; a failure leaves the read path to count.
 */
export async function portalSealsScheduledV1(env: PortalCompositionEnvV1): Promise<void> {
  if (env.PORTAL_ENVIRONMENT !== 'production' || env.PORTAL_SERVING_ENABLED !== 'true') return;
  try {
    // Scheduled derived-data maintenance, measured with the other scheduled work.
    await portalDatabaseV1(env, 'cleanup', warmSchoolSealsV1);
  } catch {
    /* The connection wrapper already emitted sanitized unavailable. */
  }
}
