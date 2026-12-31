import { sessionCookieTokenV1 } from '../../server/student-portal/http/auth/handler-v1';
import { SESSION_COOKIE_V1 } from '../../shared/student-portal-contracts/auth-v1';
import { limitAdminOperationV1 } from '../../server/student-portal/composition/admin-rate-limit-v1';
import { checkPortalOperationV1 } from '../../server/student-portal/observability/operation-burst-v1';
import { WorkerEntrypoint } from 'cloudflare:workers';
import { serveObservedPortalSelfV1 } from '../../server/student-portal/composition/observed-self-v1';
import { portalAdminRpcV1 } from '../../server/student-portal/composition/admin-v1';
import { portalReportCardQrRpcV1 } from '../../server/student-portal/composition/report-card-qr-v1';
import { portalReportCardSealsRpcV1 } from '../../server/student-portal/composition/report-card-seals-v1';
import { portalMonitoringRpcV1 } from '../../server/student-portal/composition/monitoring-v1';
import {
  portalHistoryRpcV1,
  portalHistoryScheduledV1,
} from '../../server/student-portal/composition/health-history-v1';
import {
  portalSchedulerWatchV1,
  type PortalSchedulerWatchV1,
} from '../../server/student-portal/observability/health-history-v1';
import { noticePortalSchedulerV1 } from '../../server/student-portal/composition/scheduler-notice-v1';
import { sendAlertEmailV1, type AlertEmailBindingV1 } from '../../server/platform/alert-email-v1';
import {
  portalSignalsRpcV1,
  portalSignalsScheduledV1,
} from '../../server/student-portal/composition/signals-v1';
import { portalCapacityRpcV1 } from '../../server/student-portal/composition/capacity-v1';
import { portalHealthReviewRpcV1 } from '../../server/student-portal/composition/health-review-v1';
import { portalScheduledV1 } from '../../server/student-portal/composition/scheduled-v1';
import { portalSealsScheduledV1 } from '../../server/student-portal/composition/seals-scheduled-v1';
import {
  readSchoolDayWindowV1,
  type SchoolDayWindowV1,
} from '../../server/student-portal/composition/poll-window-v1';
import { backupPhotosV1, backupTablesV1 } from '../../server/student-portal/composition/backup-v1';
import type { TableCopyV1 } from '../../server/backup/table-copy-v1';
import { portalDatabaseV1 } from '../../server/student-portal/composition/database-v1';
import type { PortalCompositionEnvV1 } from '../../server/student-portal/composition/config-v1';
import { allowPortalLiveDrainV1 } from '../../server/student-portal/composition/live-drain-v1';
import { dispatchPortalLiveEventsV1 } from '../../server/student-portal/live/live-outbox-v1';
import { portalOnTestYearV1 } from '../../server/platform/test-year-v1';
import { TEST_YEAR_HEADER_V1, TEST_YEAR_PARAMETER_V1 } from '../../shared/test-year-v1';
type PortalEnvV1 = PortalWorkerEnv &
  PortalCompositionEnvV1 & {
    /** 'notas-onedrive-sync': that Worker runs the minute's work next to the database; the cron here rests. */
    readonly PORTAL_SCHEDULER?: string;
    /** Notices to the school's mailbox (production only; restricted sender and recipient). */
    readonly ALERT_EMAIL?: AlertEmailBindingV1;
  };

/** The school or, for a request of the Centro that says so, its test year (BN-DEC-187). */
const envForV1 = (env: PortalEnvV1, context: unknown): PortalEnvV1 =>
  (context as { testYear?: unknown } | null)?.testYear === true ? portalOnTestYearV1(env) : env;

/** The minute's scheduled work (retention, live outbox, health history, signals and seal totals). */
async function scheduledWorkV1(env: PortalEnvV1, scheduledTime: number): Promise<void> {
  await Promise.all([
    portalScheduledV1(env, scheduledTime),
    dispatchPortalLiveEventsV1(env).catch(() => 0),
    portalHistoryScheduledV1(env, scheduledTime),
    portalSignalsScheduledV1(env, scheduledTime),
    portalSealsScheduledV1(env),
  ]);
}

const selfMayEnqueueLiveV1 = (request: Request, response: Response): boolean => {
  if (request.method !== 'POST' || response.status !== 200) return false;
  const path = new URL(request.url).pathname;
  if (path === '/api/student/auth/logout') return sessionCookieTokenV1(request) !== '';
  if (path !== '/api/student/auth/activate') return false;
  const cookie = response.headers.get('Set-Cookie') ?? '';
  return (
    cookie.startsWith(`${SESSION_COOKIE_V1.name}=`) &&
    /^[A-Za-z0-9_-]{43};/u.test(cookie.slice(SESSION_COOKIE_V1.name.length + 1))
  );
};
/** The student's own requests; the default fetch (reached only by tests) serves the same. */
async function servePortalSelfV1(
  request: Request,
  env: PortalWorkerEnv & PortalCompositionEnvV1,
  ctx: Pick<ExecutionContext, 'waitUntil'>,
): Promise<Response> {
  const response = await serveObservedPortalSelfV1(request, env, (promise) =>
    ctx.waitUntil(promise),
  );
  if (selfMayEnqueueLiveV1(request, response))
    ctx.waitUntil(dispatchPortalLiveEventsV1(env).catch(() => undefined));
  return response;
}
export class PortalSelfEntrypoint extends WorkerEntrypoint<
  PortalWorkerEnv & PortalCompositionEnvV1
> {
  override fetch(request: Request): Promise<Response> {
    const isInTestYear =
      request.headers.has(TEST_YEAR_HEADER_V1) ||
      new URL(request.url).searchParams.has(TEST_YEAR_PARAMETER_V1);
    return servePortalSelfV1(
      request,
      isInTestYear ? portalOnTestYearV1(this.env) : this.env,
      this.ctx,
    );
  }
}
export class PortalAdminEntrypoint extends WorkerEntrypoint<PortalEnvV1> {
  async limitOperation(context: unknown, operation: unknown) {
    return limitAdminOperationV1(this.env, context, operation);
  }
  /** The Centro's notices to the Secretaria (accounts and who administers): it has no sender. */
  async noticeSecretaria(subject: unknown, text: unknown): Promise<boolean> {
    if (typeof subject !== 'string' || typeof text !== 'string') return false;
    return sendAlertEmailV1(this.env.ALERT_EMAIL, subject.slice(0, 150), text.slice(0, 2000));
  }
  /** A phone joining the Conselho ao vivo: joins from one address within a minute. */
  async limitCouncilJoin(peer: unknown): Promise<boolean> {
    if (typeof peer !== 'string' || !peer || peer.length > 64) return false;
    return checkPortalOperationV1(this.env.COUNCIL_JOIN, 'council-join', peer).then(
      () => true,
      () => false,
    );
  }
  async drainLive(context: unknown): Promise<boolean> {
    if (!allowPortalLiveDrainV1(this.env, context)) return false;
    this.ctx.waitUntil(
      dispatchPortalLiveEventsV1(envForV1(this.env, context)).catch(() => undefined),
    );
    return true;
  }
  async monitoring(context: unknown) {
    return portalMonitoringRpcV1(this.env, context);
  }
  async monitoringHistory(context: unknown, before: unknown) {
    return portalHistoryRpcV1(this.env, context, before);
  }
  async monitoringSignals(context: unknown, before: unknown) {
    return portalSignalsRpcV1(this.env, context, before);
  }
  async monitoringCapacity(context: unknown) {
    return portalCapacityRpcV1(this.env, context);
  }
  async monitoringReview(context: unknown) {
    return portalHealthReviewRpcV1(this.env, context);
  }
  async query(context: unknown, request: unknown) {
    return portalAdminRpcV1(envForV1(this.env, context), 'query', context, request);
  }
  /** The Banco's printed report cards: the students' active QR, read only. */
  async reportCardQrs(context: unknown, request: unknown) {
    return portalReportCardQrRpcV1(envForV1(this.env, context), context, request);
  }
  /** The Banco's report cards: the students' selos brilhantes, as the Painel do Aluno counts them. */
  async reportCardSeals(context: unknown, request: unknown) {
    return portalReportCardSealsRpcV1(envForV1(this.env, context), context, request);
  }
  async command(context: unknown, request: unknown) {
    const env = envForV1(this.env, context);
    const result = await portalAdminRpcV1(env, 'command', context, request);
    if (['committed', 'qr'].includes(result.state))
      this.ctx.waitUntil(dispatchPortalLiveEventsV1(env).catch(() => undefined));
    return result;
  }
}
/**
 * The minute's work, asked by the notas-onedrive-sync Worker from a request placed in São Paulo
 * (next to the database): a cron runs wherever Cloudflare starts it and placement does not apply.
 * Bound only to that Worker, which also gets here what it copies of the Portal every night.
 */
export class PortalSchedulerEntrypoint extends WorkerEntrypoint<PortalEnvV1> {
  async run(scheduledTime: unknown): Promise<boolean> {
    if (typeof scheduledTime !== 'number' || !Number.isFinite(scheduledTime)) return false;
    await scheduledWorkV1(this.env, scheduledTime);
    return true;
  }

  /** Whether the day is a school day (calendar) for the OneDrive 10 s poll; null when unreadable. */
  async pollWindow(day: unknown): Promise<SchoolDayWindowV1 | null> {
    if (typeof day !== 'string') return null;
    return readSchoolDayWindowV1(this.env, day).catch(() => null);
  }

  /** The Portal's tables and the files of the photos, for the school's copy in R2. */
  backupTables(): Promise<TableCopyV1[]> {
    return backupTablesV1(this.env);
  }

  backupPhotos(paths: unknown): Promise<(Uint8Array | null)[]> {
    return backupPhotosV1(this.env, paths);
  }
}

/**
 * Safety net for the minute run by notas-onedrive-sync: every 5 minutes the Portal's own cron looks
 * at the last health samples that run writes (portalSchedulerWatchV1); when the last is older than
 * 12 minutes (that Worker stopped, lost its binding or slowed its cron), the cron here runs the
 * minute. An unreadable database counts as late, with nothing to report by e-mail.
 */
async function schedulerWatchV1(env: PortalEnvV1): Promise<PortalSchedulerWatchV1> {
  try {
    return await portalDatabaseV1(env, 'cleanup', portalSchedulerWatchV1);
  } catch {
    return { late: true, minutesSinceLast: null, minutesBetweenLastTwo: null };
  }
}
// No admin RPC on the default/self capability.
export default {
  fetch: (request, env, ctx) => servePortalSelfV1(request, env, ctx),
  async scheduled(controller, env) {
    if (env.PORTAL_SCHEDULER === 'notas-onedrive-sync') {
      // This cron runs every 5 min (2-59/5) only as the safety net of the minute run by notas-onedrive-sync.
      const watch = await schedulerWatchV1(env);
      await noticePortalSchedulerV1(env.ALERT_EMAIL, watch, Date.now());
      if (!watch.late) return;
      console.error(JSON.stringify({ event: 'portal-scheduler-fallback' }));
      // The work due at the last multiple of 5 min: the health sample, the signals, the cleanups and
      // the midnight pruning all run on those minutes, never on the 2nd/7th.
      await scheduledWorkV1(env, Math.floor(controller.scheduledTime / 300_000) * 300_000);
      return;
    }
    await scheduledWorkV1(env, controller.scheduledTime);
  },
} satisfies ExportedHandler<PortalEnvV1>;

export { PortalLiveUpdatesV1 } from '../../server/student-portal/live/live-updates-v1';
export { CouncilRoomV1 } from '../../server/gradebook/council-live/room-object-v1';
