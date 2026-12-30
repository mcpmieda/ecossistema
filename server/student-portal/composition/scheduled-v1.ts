import { cleanupPortalLiveEventsV1 } from '../live/live-outbox-v1';
import { cleanupPortalV1 } from '../maintenance/retention-v1';
import type { PortalCompositionEnvV1 } from './config-v1';
import { portalDatabaseV1 } from './database-v1';

/** The retention cleanups run every this many minutes (the scheduled minute itself runs every minute). */
export const PORTAL_CLEANUP_EVERY_MINUTES_V1 = 10;

/** The pruning runs on the hour: each grade typed in the teachers' portal leaves an edition behind, of
 * some 7 KB, and a day of the end of a trimester has thousands (docs/infra/LIMITES.md). */
const PORTAL_PRUNE_EVERY_MINUTES_V1 = 60;
/** The most pruning batches of one run (500 editions each): what is left waits for the next one. The
 * busiest day of 2026 prepared 3 688 editions (11/12/2026). */
export const PORTAL_PRUNE_MAX_BATCHES_V1 = 40;

/** Retention is the only scheduled work (privacy, reconciliation leftovers and publication editions
 * no target can reach); scoped releases are read on demand. */
export async function portalScheduledV1(
  env: PortalCompositionEnvV1,
  scheduledTime?: number,
): Promise<void> {
  if (env.PORTAL_ENVIRONMENT !== 'production' || env.PORTAL_SERVING_ENABLED !== 'true') return;
  // The minute the cron was due, not when this run started: the request that carries the run or
  // the connection may push it past the hour and skip the pruning.
  const minute = Math.floor((scheduledTime ?? Date.now()) / 60_000);
  // The retention finds almost nothing from one minute to the next: every 10 min is enough.
  if (minute % PORTAL_CLEANUP_EVERY_MINUTES_V1 !== 0) return;
  try {
    await portalDatabaseV1(env, 'cleanup', async (sql) => {
      // Each family is its own single-statement transaction; sent together they share the round
      // trips to the database, and a failure does not suppress unrelated retention.
      const results = await Promise.allSettled(
        [
          () => cleanupPortalLiveEventsV1(sql),
          () => cleanupPortalV1(sql),
          () => sql.unsafe('SELECT student_portal.cleanup_reconciliation_pending_v1(100)'),
        ].map(async (cleanup) => cleanup()),
      );
      let failed = results.some((result) => result.status === 'rejected');
      // Editions no publication target can reach any more. The pruning holds the year lock, so it
      // runs in bounded batches (student-portal 0049): each call is its own short transaction, with
      // the lock free between them, until nothing is left to remove.
      if (minute % PORTAL_PRUNE_EVERY_MINUTES_V1 === 0) {
        try {
          for (let batch = 0; batch < PORTAL_PRUNE_MAX_BATCHES_V1; batch++) {
            const rows = await sql.begin((tx) =>
              Promise.resolve(tx.unsafe('SELECT student_portal.prune_publication_source_v1()')),
            );
            // Anything that is not a positive count (no row, not a number) ends the run.
            const removed = Number(rows[0]?.prune_publication_source_v1) || 0;
            if (removed <= 0) break;
          }
        } catch {
          failed = true;
        }
      }
      if (failed) throw new Error('student-portal-cleanup-unavailable');
    });
  } catch {
    /* The connection wrapper already emitted sanitized unavailable. */
  }
}
