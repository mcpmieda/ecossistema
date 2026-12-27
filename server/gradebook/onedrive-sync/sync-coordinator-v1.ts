import { DurableObject } from 'cloudflare:workers';
import {
  schoolClockV1,
  sendAlertEmailV1,
  type AlertEmailBindingV1,
} from '../../platform/alert-email-v1';
import type {
  OneDriveSyncActorV1,
  OneDriveSyncCommandV1,
  OneDriveSyncStatusV1,
} from '../../../shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1';
import { PT_BR_COLLATOR_V1 } from '../../../shared/locale-format-v1';
import {
  DRIVE_SUBSCRIPTION_MAX_MINUTES_V1,
  DeltaResyncRequiredError,
  graphCreateDriveSubscriptionV1,
  graphDeleteSubscriptionV1,
  graphDriveDeltaV1,
  graphDriveIdV1,
  graphFolderWorkbooksV1,
  graphLatestDeltaLinkV1,
  graphRenewSubscriptionV1,
  graphWorkbookItemV1,
  notificationUrlV1,
  type DriveWorkbookV1,
  type GraphAppEnvV1,
} from './graph-drive-v1';
import { graphDriveWebUrlV1 } from './links/graph-links-v1';
import {
  changedSourcesV1,
  chosenOfV1,
  DEFAULT_LINK_SETTINGS_V1,
  expiredLinkLeasesV1,
  expiredLinkResultV1,
  finishLinkRefreshV1,
  LINK_DESTINATION_SETTLE_MS_V1,
  LINK_SOURCE_SETTLE_MS_V1,
  linkFilesByRecentV1,
  linkFilesToStartV1,
  linkTargetOfV1,
  nextLinkWakeV1,
  observedLinkFileV1,
  recalculateOnThisTryV1,
  removedLinkFileV1,
  requestLinkRefreshV1,
  startLinkRefreshV1,
  type LinkFileV1,
  type LinkSettingsV1,
} from './links/link-rules-v1';
import type { LinkRefreshInputV1, LinkRefreshResultV1 } from './links/run-link-refresh-v1';
import { WRITE_QUEUE_DEADLINE_CODE_V1, type ProcessWorkbookInputV1 } from './process-workbook-v1';
import { offerOwnersOfV1, releaseOffersV1, settleOffersV1 } from './offer-owners-v1';
import {
  acknowledgedLinkWriteV1,
  DEFAULT_SYNC_SETTINGS_V1,
  expiredLeasesV1,
  filesToStartV1,
  finishReadingV1,
  INITIAL_SYNC_PARALLEL_V1,
  nextBreakerV1,
  nextParallelV1,
  SYNC_PARALLEL_MAX_V1,
  nextWakeV1,
  editPollUntilV1,
  safetyDeltaIntervalMsV1,
  syncStaleNoticeV1,
  filesByRecentArrivalV1,
  observeFileV1,
  placeFileV1,
  pollWindowV1,
  removedFileExpiredV1,
  schoolDayOfV1,
  readAgainKeepingMemoryV1,
  rereadFileV1,
  startReadingV1,
  type PollWindowV1,
  type ReadResultV1,
  type SchoolDayWindowV1,
  type SyncFileV1,
  type SyncParallelV1,
  type SyncSettingsV1,
} from './sync-rules-v1';

/**
 * The reader is called as a request (not an RPC method): the Worker's placement next to the
 * database applies only to requests, and RPC calls run where the caller is.
 */
export interface SyncReaderV1 {
  fetch(input: string, init: RequestInit): Promise<Response>;
}

const READER_URL_V1 = 'https://notas-sync-reader.internal/ler';
/** The read through the Worker's public address: only a request gets the region placement. */
export const READ_PATH_V1 = '/ler';
const PUBLIC_READ_TIMEOUT_MS_V1 = 170_000;

type ReadEnvV1 = Pick<
  SyncCoordinatorEnvV1,
  'SELF' | 'NOTAS_SYNC_PUBLIC_URL' | 'NOTAS_SYNC_READ_TOKEN'
>;

export async function readFileV1(
  env: ReadEnvV1,
  input: ProcessWorkbookInputV1,
  publicFetch: typeof fetch = fetch,
): Promise<ReadResultV1> {
  const body = JSON.stringify(input);
  if (env.NOTAS_SYNC_PUBLIC_URL && env.NOTAS_SYNC_READ_TOKEN) {
    const response = await publicFetch(`${env.NOTAS_SYNC_PUBLIC_URL}${READ_PATH_V1}`, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(PUBLIC_READ_TIMEOUT_MS_V1),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.NOTAS_SYNC_READ_TOKEN}`,
      },
    });
    if (response.ok) return (await response.json()) as ReadResultV1;
    // Refused before reading (route or secret not there yet): read through SELF instead.
    if (![401, 404, 405].includes(response.status))
      throw new Error(`notas-sync-reader-http-${response.status}`);
    console.error(
      JSON.stringify({ event: 'notas-sync-public-read-refused', status: response.status }),
    );
  }
  // Same limit as the public read: a read that never answers must not hold the alarm.
  const response = await env.SELF.fetch(READER_URL_V1, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    signal: AbortSignal.timeout(PUBLIC_READ_TIMEOUT_MS_V1),
  });
  if (!response.ok) throw new Error(`notas-sync-reader-http-${response.status}`);
  return (await response.json()) as ReadResultV1;
}

const LINKS_URL_V1 = 'https://notas-sync-reader.internal/vinculos';
/** The links refresh through `SELF`: its own invocation (CPU and memory), no database. */
export const LINKS_PATH_V1 = '/vinculos';

async function refreshLinksV1(
  env: Pick<SyncCoordinatorEnvV1, 'SELF'>,
  input: LinkRefreshInputV1,
): Promise<LinkRefreshResultV1> {
  const response = await env.SELF.fetch(LINKS_URL_V1, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(PUBLIC_READ_TIMEOUT_MS_V1),
  });
  if (!response.ok) throw new Error(`notas-sync-links-http-${response.status}`);
  return (await response.json()) as LinkRefreshResultV1;
}

export interface SyncCoordinatorEnvV1 extends GraphAppEnvV1 {
  /** The secretaria's OneDrive site; the folder of each academic year is chosen in the admin panel. */
  NOTAS_SITE_ID: string;
  NOTAS_SYNC_PUBLIC_URL?: string;
  NOTAS_SYNC_CLIENT_STATE?: string;
  /** Secret of `POST /ler` (the read through the public address, next to the database). */
  NOTAS_SYNC_READ_TOKEN?: string;
  NOTAS_MAX_WORKBOOK_BYTES?: string;
  SELF: SyncReaderV1;
  /** The Portal's minute and whether a day is a school day (its calendar) for the 10 s poll. */
  PORTAL_SCHEDULER?: { pollWindow?(day: string): Promise<SchoolDayWindowV1 | null> };
  /** The deployed version this code belongs to (binding `CF_VERSION_METADATA`). */
  CF_VERSION_METADATA?: CodeVersionV1;
  /** Notices to the school's mailbox (restricted sender and recipient). */
  ALERT_EMAIL?: AlertEmailBindingV1;
}

export type SyncControlV1 = OneDriveSyncCommandV1;

type SourceV1 = OneDriveSyncStatusV1['sources'][number];

export type SyncStatusV1 = OneDriveSyncStatusV1;

const META_DEFAULTS_V1 = { settings: DEFAULT_SYNC_SETTINGS_V1 };
const DELTA_INTERVAL_WITHOUT_WEBHOOK_MS = 60_000;
const SUBSCRIPTION_RENEW_BEFORE_MS = 3 * 24 * 60 * 60_000;
const NIGHTLY_UTC_HOUR = 6; // 03:00 at the school (America/Bahia)
/** While reads run, the coordinator looks again this often (a Graph notice is picked up at once). */
const LOOP_TICK_MS = 2_000;
/**
 * While someone is editing (a source workbook changed in the last 25 min on a school day, 10 min
 * otherwise) the folder is asked this often, without waiting for Microsoft's notice; with nothing
 * changing, only the notice and the safety delta.
 */
const POLL_MS = 10_000;
/** Graph notices that arrive together wait this long, so they become a single delta. */
const NOTIFY_DEBOUNCE_MS = 5_000;
/** A write turn not given back in this time is taken over (a reader that died mid-write). */
const WRITE_TURN_MAX_MS = 45_000;
const COLLECTION_NOTICE_MS_V1 = 15 * 60_000;

const sleepV1 = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
const EVENT_LIMIT = 500;
/** The Histórico keeps at most EVENT_LIMIT changes and none older than this (#1513). */
export const EVENT_MAX_AGE_MS_V1 = 30 * 24 * 60 * 60 * 1000;
const DEFAULT_MAX_BYTES = 8 * 1024 * 1024;

/** The workbook size limit (`NOTAS_MAX_WORKBOOK_BYTES`): a positive whole number of bytes, else 8 MiB. */
export function maxWorkbookBytesV1(configured: string | undefined): number {
  const value = Number(configured);
  return Number.isSafeInteger(value) && value > 0 ? value : DEFAULT_MAX_BYTES;
}

/**
 * The single coordinator of the sync. State lives in this object's own SQLite storage
 * (operational status only; grades and the Auditoria stay in PostgreSQL). Reads run in
 * separate Worker invocations through the `SELF` reader, at most `maxParallel` at once.
 */
export class NotasSyncCoordinatorV1 extends DurableObject<SyncCoordinatorEnvV1> {
  /** Reads in flight, each awaited by the alarm that started it (a read left alone can be lost). */
  private readonly inflight = new Set<Promise<void>>();
  /** One database write at a time: reads run side by side, their writes take turns in order. */
  private writer: { token: string; since: number } | null = null;
  private readonly writeQueue: Array<(token: string) => void> = [];

  constructor(ctx: DurableObjectState, env: SyncCoordinatorEnvV1) {
    super(ctx, env);
    // SQLite in a Durable Object is synchronous: the tables exist before any request runs.
    this.ctx.storage.sql.exec(
      `CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, data TEXT NOT NULL)`,
    );
    this.ctx.storage.sql.exec(
      `CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
    );
    this.ctx.storage.sql
      .exec(`CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT,
      at INTEGER NOT NULL, kind TEXT NOT NULL, actor TEXT, detail TEXT NOT NULL)`);
    // Workbooks whose links are kept up to date (#1541).
    this.ctx.storage.sql.exec(
      `CREATE TABLE IF NOT EXISTS links (id TEXT PRIMARY KEY, data TEXT NOT NULL)`,
    );
  }

  // ---- storage helpers -------------------------------------------------------------
  private meta<T>(key: string, fallback: T): T {
    const row = this.ctx.storage.sql
      .exec<{ value: string }>('SELECT value FROM meta WHERE key = ?', key)
      .toArray()[0];
    return row ? (JSON.parse(row.value) as T) : fallback;
  }
  private setMeta(key: string, value: unknown): void {
    this.ctx.storage.sql.exec(
      'INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
      key,
      JSON.stringify(value),
    );
  }
  private files(): SyncFileV1[] {
    return this.ctx.storage.sql
      .exec<{ data: string }>('SELECT data FROM files')
      .toArray()
      .map((row) => JSON.parse(row.data) as SyncFileV1);
  }
  private file(id: string): SyncFileV1 | null {
    const row = this.ctx.storage.sql
      .exec<{ data: string }>('SELECT data FROM files WHERE id = ?', id)
      .toArray()[0];
    return row ? (JSON.parse(row.data) as SyncFileV1) : null;
  }
  private saveFile(file: SyncFileV1): void {
    this.ctx.storage.sql.exec(
      'INSERT INTO files (id, data) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data',
      file.id,
      JSON.stringify(file),
    );
  }
  private linkSettings(): LinkSettingsV1 {
    return this.meta<LinkSettingsV1>('linkSettings', DEFAULT_LINK_SETTINGS_V1);
  }
  private linkFiles(): LinkFileV1[] {
    return this.ctx.storage.sql
      .exec<{ data: string }>('SELECT data FROM links')
      .toArray()
      .map((row) => JSON.parse(row.data) as LinkFileV1);
  }
  private linkFile(id: string): LinkFileV1 | null {
    const row = this.ctx.storage.sql
      .exec<{ data: string }>('SELECT data FROM links WHERE id = ?', id)
      .toArray()[0];
    return row ? (JSON.parse(row.data) as LinkFileV1) : null;
  }
  /** A removed workbook is no longer listed: its record goes once no refresh of it runs. */
  private saveLinkFile(file: LinkFileV1): void {
    if (file.removed && file.state !== 'working') {
      this.ctx.storage.sql.exec('DELETE FROM links WHERE id = ?', file.id);
      return;
    }
    this.ctx.storage.sql.exec(
      'INSERT INTO links (id, data) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data',
      file.id,
      JSON.stringify(file),
    );
  }
  private event(
    kind: string,
    detail: Record<string, unknown> = {},
    actor: string | null = null,
  ): void {
    this.ctx.storage.sql.exec(
      'INSERT INTO events (at, kind, actor, detail) VALUES (?, ?, ?, ?)',
      Date.now(),
      kind,
      actor,
      JSON.stringify(detail),
    );
    this.ctx.storage.sql.exec(
      'DELETE FROM events WHERE id <= (SELECT max(id) FROM events) - ? OR at < ?',
      EVENT_LIMIT,
      Date.now() - EVENT_MAX_AGE_MS_V1,
    );
  }
  private settings(): SyncSettingsV1 {
    // The reads at once are no longer a setting: the sync adjusts them (nextParallelV1).
    // Only the switches: a stored field that no longer exists (the old wait) is left out.
    const stored = this.meta<Partial<SyncSettingsV1>>('settings', {});
    return {
      enabled: stored.enabled ?? META_DEFAULTS_V1.settings.enabled,
      paused: stored.paused ?? META_DEFAULTS_V1.settings.paused,
      maxParallel: this.parallel().limit,
    };
  }
  private parallel(): SyncParallelV1 {
    return this.meta<SyncParallelV1>('parallel', INITIAL_SYNC_PARALLEL_V1);
  }

  // ---- RPC ----------------------------------------------------------------------------
  /**
   * A reader asks for the database and waits its turn, in order. A turn not given back in
   * WRITE_TURN_MAX_MS (a reader that died mid-write) is taken over by the first one waiting
   * (a timed-out wait never leaves a ghost in the line).
   */
  async beginWrite(): Promise<string> {
    if (!this.writer || Date.now() - this.writer.since >= WRITE_TURN_MAX_MS)
      return this.grantWriteV1();
    return new Promise<string>((resolve) => {
      this.writeQueue.push(resolve);
      this.watchWriteTurnV1();
    });
  }

  /** The reader is done: the turn goes straight to the next in line (no one can cut in between). */
  endWrite(token: string): void {
    if (this.writer?.token !== token) return;
    this.writer = null;
    const next = this.writeQueue.shift();
    if (next) next(this.grantWriteV1());
  }

  private grantWriteV1(): string {
    const token = crypto.randomUUID();
    this.writer = { token, since: Date.now() };
    return token;
  }

  /** One timer for the line: when the current turn is overdue, the first in line takes it. */
  private writeWatch: ReturnType<typeof setTimeout> | null = null;
  private watchWriteTurnV1(): void {
    if (this.writeWatch !== null || !this.writer) return;
    const wait = Math.max(0, WRITE_TURN_MAX_MS - (Date.now() - this.writer.since));
    this.writeWatch = setTimeout(() => {
      this.writeWatch = null;
      if (this.writer && Date.now() - this.writer.since < WRITE_TURN_MAX_MS)
        return this.watchWriteTurnV1();
      const next = this.writeQueue.shift();
      if (next) next(this.grantWriteV1());
      else this.writer = null;
      if (this.writeQueue.length > 0) this.watchWriteTurnV1();
    }, wait);
  }

  /** A Graph change notification arrived: look at delta right away. */
  async notify(): Promise<void> {
    this.setMeta('deltaRequested', true);
    // A burst of notices (one save sends several) becomes one look at OneDrive.
    await this.wakeAt(Date.now() + (this.inflight.size > 0 ? 0 : NOTIFY_DEBOUNCE_MS));
  }

  /**
   * Called every minute by the cron: safety-net delta, nightly check, webhook renewal. `caller` is
   * the cron's code version: a deploy does not always restart this object, so when the cron already
   * runs newer code and nothing is being read or written here, the object restarts and the next
   * call finds it on the new code.
   */
  async tick(caller?: CodeVersionV1): Promise<void> {
    if (
      runsOlderCodeV1(this.env.CF_VERSION_METADATA, caller) &&
      this.inflight.size === 0 &&
      this.writer === null
    ) {
      console.log(
        JSON.stringify({
          event: 'notas-sync-coordinator-restart',
          from: this.env.CF_VERSION_METADATA?.id.slice(0, 8),
          to: caller?.id.slice(0, 8),
        }),
      );
      this.ctx.abort('newer-code-deployed');
      return;
    }
    if (!this.settings().enabled) return;
    const now = Date.now();
    await this.noticeStale(now);
    const webhookActive = this.meta<{ id: string } | null>('subscription', null) !== null;
    const lastDelta = this.meta<number | null>('lastDeltaAt', null);
    const interval = webhookActive
      ? safetyDeltaIntervalMsV1(await this.pollWindow(now))
      : DELTA_INTERVAL_WITHOUT_WEBHOOK_MS;
    if (lastDelta === null || now - lastDelta >= interval) this.setMeta('deltaRequested', true);
    const today = new Date(now).toISOString().slice(0, 10);
    if (
      new Date(now).getUTCHours() === NIGHTLY_UTC_HOUR &&
      this.meta<string | null>('nightlyOn', null) !== today
    ) {
      this.setMeta('nightlyRequested', true);
      // Its own mark: a check of the grades asked in the panel does not refresh every link.
      this.setMeta('linksNightly', true);
      this.setMeta('nightlyOn', today);
    }
    await this.ensureSubscription(now);
    // Only something due wakes the alarm now; otherwise the next one stays as scheduled.
    if (
      this.meta('deltaRequested', false) ||
      this.meta('nightlyRequested', false) ||
      this.meta('linksNightly', false)
    )
      await this.wakeAt(now);
    else await this.scheduleNext();
  }

  /** E-mails the school once when the OneDrive stops being read and once when it is read again. */
  private async noticeStale(now: number): Promise<void> {
    const lastDeltaAt = this.meta<number | null>('lastDeltaAt', null);
    const notice = syncStaleNoticeV1({
      paused: this.settings().paused,
      hasSources: Object.keys(this.sources()).length > 0,
      lastDeltaAt,
      noticedAt: this.meta<number | null>('staleNoticedAt', null),
      now,
    });
    if (notice === null || lastDeltaAt === null) return;
    // A send that failed (or no binding) waits an hour before the next try, not one minute.
    const failedAt = this.meta<number | null>('staleNoticeFailedAt', null);
    if (failedAt !== null && now - failedAt < 60 * 60_000) return;
    const sent =
      notice === 'stale'
        ? await sendAlertEmailV1(
            this.env.ALERT_EMAIL,
            'Aviso do sistema: as planilhas de notas não estão sendo lidas',
            [
              `Desde ${schoolClockV1(lastDeltaAt)}, o sistema não consegue ler o OneDrive da secretaria. Enquanto isso durar, as notas lançadas nas planilhas dos professores não chegam ao sistema.`,
              '',
              'No ADM: Banco de notas > Importação > OneDrive.',
              '',
              'Você recebe outro e-mail quando a leitura voltar.',
            ].join('\n'),
          )
        : await sendAlertEmailV1(
            this.env.ALERT_EMAIL,
            'Aviso do sistema: as planilhas de notas voltaram a ser lidas',
            `O sistema voltou a ler o OneDrive da secretaria em ${schoolClockV1(lastDeltaAt)}.`,
          );
    if (!sent) {
      this.setMeta('staleNoticeFailedAt', now);
      return;
    }
    this.setMeta('staleNoticeFailedAt', null);
    this.setMeta('staleNoticedAt', notice === 'stale' ? now : null);
    this.event(notice === 'stale' ? 'stale-notice' : 'stale-notice-back', {});
  }

  async control(command: SyncControlV1, actor: OneDriveSyncActorV1): Promise<SyncStatusV1> {
    const settings = this.settings();
    switch (command.action) {
      case 'add-source':
        this.addSource(
          { itemId: command.itemId, kind: command.kind, path: command.path, year: command.year },
          actor,
        );
        break;
      case 'remove-source':
        this.removeSource(command.itemId);
        break;
      // The cursor kept while off may be too old: start from the current one and list the sources.
      case 'enable':
        this.setMeta('settings', { ...settings, enabled: true });
        this.setMeta('deltaLink', null);
        this.setMeta('deltaRequested', true);
        // Saves made while it was off were not followed.
        this.refreshAllLinks(Date.now());
        break;
      case 'disable':
        this.setMeta('settings', { ...settings, enabled: false });
        break;
      case 'pause':
        this.setMeta('settings', { ...settings, paused: true });
        break;
      case 'resume':
        this.setMeta('settings', { ...settings, paused: false });
        this.setMeta('breakerUntil', null);
        break;
      case 'read-all': {
        // "Conferir tudo agora": every file is read again, whole, even unchanged ones; the result
        // also depends on the Relação and the folder's year.
        const now = Date.now();
        for (const file of this.files()) this.saveFile(rereadFileV1(file, now));
        this.setMeta('nightlyRequested', true);
        break;
      }
      case 'reread-year':
        this.rereadYear(command.year);
        break;
      case 'read-now': {
        const file = this.file(command.fileId);
        if (file && !file.removed && file.state !== 'reading')
          this.saveFile({
            ...file,
            state: 'pending',
            dueAt: Date.now(),
            processedHash: null,
            memory: null,
          });
        break;
      }
      case 'links-on':
      case 'links-off':
      case 'links-add-target':
      case 'links-remove-target':
      case 'links-check-all':
      case 'links-refresh-now':
        this.controlLinks(command, actor);
        break;
    }
    this.event('control', { ...command }, actor.name);
    if (command.action === 'disable') await this.removeSubscription();
    await this.wakeAt(Date.now());
    return this.status();
  }

  /** The links refresh (#1541): switched on/off, its chosen folders/workbooks, a whole check. */
  private controlLinks(
    command: Extract<SyncControlV1, { action: `links-${string}` }>,
    actor: OneDriveSyncActorV1,
  ): void {
    const settings = this.linkSettings();
    const now = Date.now();
    switch (command.action) {
      case 'links-on':
        this.setMeta('linkSettings', { ...settings, enabled: true });
        // Saves made while it was off were not followed.
        this.refreshAllLinks(now);
        break;
      case 'links-off':
        this.setMeta('linkSettings', { ...settings, enabled: false });
        break;
      case 'links-add-target':
        this.setMeta('linkSettings', {
          ...settings,
          targets: {
            ...settings.targets,
            [command.itemId]: {
              itemId: command.itemId,
              kind: command.kind,
              path: command.path,
              setBy: actor.name,
              setAt: now,
            },
          },
        });
        this.setMeta('linksResync', true);
        break;
      case 'links-remove-target': {
        const targets = { ...settings.targets };
        delete targets[command.itemId];
        this.setMeta('linkSettings', { ...settings, targets });
        for (const file of this.linkFiles())
          if (file.targetId === command.itemId) this.saveLinkFile(removedLinkFileV1(file));
        break;
      }
      case 'links-check-all':
        this.refreshAllLinks(now);
        break;
      case 'links-refresh-now': {
        const file = this.linkFile(command.fileId);
        if (file) this.saveLinkFile(requestLinkRefreshV1(file, null, now, 0, true));
        break;
      }
    }
  }

  /** Every workbook with links refreshed whole, now, after its folders are listed again. */
  private refreshAllLinks(now: number): void {
    for (const file of this.linkFiles())
      this.saveLinkFile(requestLinkRefreshV1(file, null, now, 0, true));
    this.setMeta('linksResync', true);
  }

  /**
   * The workbooks of the chosen folders (and the chosen workbooks) join the list; those that left
   * are marked removed. The nightly check also asks every one for a whole refresh. A Graph error
   * keeps the request and waits; the reading of grades does not wait for it.
   */
  private async resyncLinks(now: number): Promise<void> {
    // Taken now: a request made while this listing awaits Graph stays for the next one.
    const everything = this.meta('linksNightly', false);
    this.setMeta('linksResync', false);
    this.setMeta('linksNightly', false);
    const settings = this.linkSettings();
    if (!settings.enabled) return;
    const listed: DriveWorkbookV1[] = [];
    try {
      const driveId = await this.siteDriveId();
      for (const target of Object.values(settings.targets))
        listed.push(...(await this.listSource(driveId, target)));
    } catch (cause) {
      this.setMeta('linksResync', true);
      if (everything) this.setMeta('linksNightly', true);
      this.backOffLinks(now, cause);
      return;
    }
    const present = new Set(listed.map((item) => item.id));
    this.observeLinks(listed, now);
    this.applyLinkListing(present, everything, now);
    this.event('links-listing', { files: present.size, everything });
  }

  /** Workbooks no longer listed leave; the listed ones get a whole refresh when asked. */
  private applyLinkListing(present: ReadonlySet<string>, everything: boolean, now: number): void {
    for (const file of this.linkFiles()) {
      if (present.has(file.id)) {
        if (everything) this.saveLinkFile(requestLinkRefreshV1(file, null, now, 0, true));
      } else if (!file.removed) this.saveLinkFile(removedLinkFileV1(file));
    }
  }

  /** Graph refused or failed: the links wait (Retry-After honoured), the grades go on. */
  private backOffLinks(now: number, cause: unknown): void {
    this.event('graph-error', { status: graphStatusV1(cause), links: true });
    this.setMeta('linksBackoffUntil', now + Math.max(60, graphRetryAfterSecondsV1(cause)) * 1000);
  }

  /**
   * Link destinations and sources in what OneDrive reports: a new workbook of a chosen folder joins
   * the list; a saved source (new content, not the refresh's own write) refreshes the workbooks
   * whose links use it, once its burst of saves settles. True when a source was saved.
   */
  private observeLinks(items: readonly DriveWorkbookV1[], now: number): boolean {
    const settings = this.linkSettings();
    if (!settings.enabled || items.length === 0) return false;
    const files = new Map(this.linkFiles().map((file) => [file.id, file]));
    for (const item of items) {
      const target = linkTargetOfV1(item, settings.targets);
      const next = observedLinkFileV1(files.get(item.id) ?? null, item, target, now);
      if (!next) continue;
      this.saveLinkFile(next);
      files.set(next.id, next);
    }
    return this.observeLinkSources(items, [...files.values()], now);
  }

  /** A saved source refreshes the workbooks whose links use it; true when one was saved. */
  private observeLinkSources(
    items: readonly DriveWorkbookV1[],
    files: readonly LinkFileV1[],
    now: number,
  ): boolean {
    const used = new Set(files.flatMap((file) => file.sources));
    const relevant = items.filter((item) => used.has(item.id));
    if (relevant.length === 0) return false;
    const known = this.meta<Record<string, string | null>>('linkSourceHashes', {});
    const { changed, seen } = changedSourcesV1(
      relevant.map((item) => ({ id: item.id, hash: item.quickXorHash, deleted: item.deleted })),
      known,
      new Map(files.map((file) => [file.id, file.ownHash])),
    );
    this.setMeta('linkSourceHashes', { ...known, ...seen });
    if (changed.length === 0) return false;
    for (const file of files)
      if (file.sources.some((source) => changed.includes(source)))
        this.saveLinkFile(requestLinkRefreshV1(file, changed, now, LINK_SOURCE_SETTLE_MS_V1));
    return true;
  }

  /** Starts the link refreshes that are due; the alarm loop awaits them like the reads. */
  private async startLinkRefreshes(now: number): Promise<void> {
    const sync = this.settings();
    if (!sync.enabled || sync.paused || !this.linkSettings().enabled) return;
    if (now < this.meta('linksBackoffUntil', 0)) return;
    const driveId = this.knownDriveId();
    if (!driveId) return;
    const due = linkFilesToStartV1(this.linkFiles(), now);
    if (due.length === 0) return;
    let webUrl = this.meta<string | null>('driveWebUrl', null);
    if (!webUrl) {
      try {
        webUrl = await graphDriveWebUrlV1(this.env, driveId);
        this.setMeta('driveWebUrl', webUrl);
      } catch (cause) {
        this.backOffLinks(now, cause);
        return;
      }
    }
    const maxBytes = maxWorkbookBytesV1(this.env.NOTAS_MAX_WORKBOOK_BYTES);
    for (const file of due) {
      const lease = crypto.randomUUID();
      this.saveLinkFile(startLinkRefreshV1(file, lease, now));
      const recalculate = recalculateOnThisTryV1(file);
      if (!recalculate)
        this.event('links-recalc-skipped', {
          file: file.name,
          note: 'Nada recalculado: a tentativa anterior não terminou; só o vínculo é atualizado',
        });
      const run = refreshLinksV1(this.env, {
        driveId,
        driveWebUrl: webUrl,
        itemId: file.id,
        maxBytes,
        onlySources: file.changed,
        settleMs: LINK_DESTINATION_SETTLE_MS_V1,
        // Still open since the last try: asked first, before any download.
        probeLockFirst: file.lastOutcome === 'locked',
        recalculate,
        pending: file.pendingLinks ?? null,
      })
        .catch((cause: unknown): LinkRefreshResultV1 => {
          console.error(
            JSON.stringify({
              event: 'notas-sync-links-unreachable',
              error: String(cause).slice(0, 300),
            }),
          );
          return { ...expiredLinkResultV1(), code: 'LINKS-UNREACHABLE' };
        })
        .then((result) => this.finishLinkRefresh(file.id, lease, result))
        .catch((cause: unknown) => {
          console.error(
            JSON.stringify({
              event: 'notas-sync-links-finish-failed',
              error: String(cause).slice(0, 300),
            }),
          );
        })
        .then(() => {
          this.inflight.delete(run);
        });
      this.inflight.add(run);
    }
  }

  private finishLinkRefresh(id: string, lease: string, result: LinkRefreshResultV1): void {
    const file = this.linkFile(id);
    if (!file) return;
    const next = finishLinkRefreshV1(file, lease, result, Date.now());
    if (!next) return;
    this.saveLinkFile(next);
    if (Object.keys(result.sourceHashes).length > 0)
      this.setMeta('linkSourceHashes', {
        ...this.meta<Record<string, string | null>>('linkSourceHashes', {}),
        ...result.sourceHashes,
      });
    // Only giving up goes to the Histórico; each update shows in the workbook's row. Cells the
    // recalculation left as they are go to the Histórico too (audit).
    if (result.outcome === 'written') this.acknowledgeLinkWrite(id, result);
    if (result.outcome === 'written' && result.recalc?.note)
      this.event('links-recalc-skipped', { file: next.name, note: result.recalc.note });
    else if (result.outcome === 'failed' && next.state === 'idle')
      this.event('links-failed', { file: next.name, code: result.code });
    console.log(
      JSON.stringify({
        event: 'notas-sync-links',
        outcome: result.outcome,
        code: result.code,
        ms: result.ms,
        cells: result.changedCells,
        unavailable: result.unavailableLinks,
        recalcCells: result.recalc?.cells ?? null,
        recalcSkipped: result.recalc?.skipped ?? null,
        recalcMismatches: result.recalc?.mismatches ?? null,
      }),
    );
  }

  private acknowledgeLinkWrite(id: string, result: LinkRefreshResultV1): void {
    const next = acknowledgedLinkWriteV1(this.file(id), result);
    if (next) this.saveFile(next);
  }

  /** Its files leave the list (a read in progress ends as removed); grades already written stay. */
  private removeSource(itemId: string): void {
    const sources = this.sources();
    delete sources[itemId];
    this.setMeta('sources', sources);
    this.setMeta('activeYear', latestYearV1(sources));
    for (const file of this.files()) {
      if (file.sourceId !== itemId) continue;
      if (file.state === 'reading')
        this.saveFile({ ...file, removed: true, removedAt: Date.now(), dirty: false });
      else this.ctx.storage.sql.exec('DELETE FROM files WHERE id = ?', file.id);
    }
    // A file may still belong to another source (its folder): the full check finds it again.
    this.setMeta('nightlyRequested', true);
  }

  /** The students of the year changed: its teacher workbooks are read again, whole. */
  private rereadYear(year: number): void {
    const now = Date.now();
    for (const file of this.files()) {
      if (file.year === year && file.workbook !== 'relacao') this.saveFile(rereadFileV1(file, now));
    }
  }

  /** A folder or one workbook of an academic year; the next check lists it whole. */
  private addSource(
    source: Pick<SourceV1, 'itemId' | 'kind' | 'path' | 'year'>,
    actor: OneDriveSyncActorV1,
  ): void {
    const sources = this.sources();
    sources[source.itemId] = { ...source, setBy: actor.name, setAt: Date.now() };
    this.setMeta('sources', sources);
    this.setMeta('activeYear', latestYearV1(sources));
    this.setMeta('nightlyRequested', true);
  }

  /** Every source by Graph id. */
  private sources(): Record<string, SourceV1> {
    return this.meta<Record<string, SourceV1>>('sources', {});
  }

  /** Whether a reading was asked of the Coletor. Kept only as long as a request waits for a
   * computer (COLLECTION_WAIT_MINUTES_V2 in server/attendance/service-v2.ts). */
  collectionNotice(): boolean {
    return this.meta<number>('collectionNoticeUntil', 0) > Date.now();
  }
  setCollectionNotice(waiting: boolean): void {
    this.setMeta('collectionNoticeUntil', waiting ? Date.now() + COLLECTION_NOTICE_MS_V1 : 0);
  }

  status(): SyncStatusV1 {
    const subscription = this.meta<{ id: string; expiresAt: string } | null>('subscription', null);
    const sources = Object.values(this.sources()).sort(
      (a, b) => b.year - a.year || PT_BR_COLLATOR_V1.compare(a.path, b.path),
    );
    return {
      settings: this.settings(),
      activeYear: this.meta<number | null>('activeYear', null),
      sources,
      codeVersion: this.env.CF_VERSION_METADATA?.id.slice(0, 8) ?? null,
      parallelCeiling: SYNC_PARALLEL_MAX_V1,
      breakerUntil: this.meta<number | null>('breakerUntil', null),
      webhook: { active: subscription !== null, expiresAt: subscription?.expiresAt ?? null },
      lastDeltaAt: this.meta<number | null>('lastDeltaAt', null),
      files: filesByRecentArrivalV1(this.files(), PT_BR_COLLATOR_V1.compare).map((file) => ({
        id: file.id,
        name: file.name,
        size: file.size,
        modifiedAt: file.modifiedAt,
        state: file.state,
        removed: file.removed,
        lastOutcome: file.lastOutcome,
        lastCode: file.lastCode,
        lastReadAt: file.lastReadAt,
        lastReadMs: file.lastReadMs,
        lastSavedToWrittenMs: file.lastSavedToWrittenMs,
        lastAppliedAt: file.lastAppliedAt ?? null,
        ...(file.heldStudents ? { heldStudents: file.heldStudents } : {}),
        ...(file.held && Object.keys(file.held).length
          ? { heldOffers: Object.keys(file.held).length }
          : {}),
      })),
      links: this.linksStatus(),
      events: this.ctx.storage.sql
        .exec<{ at: number; kind: string; actor: string | null; detail: string }>(
          'SELECT at, kind, actor, detail FROM events ORDER BY id DESC LIMIT 50',
        )
        .toArray(),
    };
  }

  private linksStatus(): NonNullable<SyncStatusV1['links']> {
    const settings = this.linkSettings();
    return {
      enabled: settings.enabled,
      targets: Object.values(settings.targets).sort((a, b) =>
        PT_BR_COLLATOR_V1.compare(a.path, b.path),
      ),
      files: linkFilesByRecentV1(
        this.linkFiles().filter((file) => !file.removed),
        PT_BR_COLLATOR_V1.compare,
      ).map((file) => ({
        id: file.id,
        name: file.name,
        state: file.state,
        removed: file.removed,
        dueAt: file.dueAt,
        lastOutcome: file.lastOutcome,
        lastCode: file.lastCode,
        lastCheckedAt: file.lastCheckedAt,
        lastWrittenAt: file.lastWrittenAt,
        changedCells: file.changedCells,
        unavailableLinks: file.unavailableLinks,
        sources: file.sources.length,
        recalcCells: file.recalcCells ?? null,
        recalcSkipped: file.recalcSkipped ?? null,
        recalcNote: file.recalcNote ?? null,
      })),
    };
  }

  // ---- alarm: the work loop --------------------------------------------------------
  override async alarm(): Promise<void> {
    const now = Date.now();
    for (const file of expiredLeasesV1(this.files(), now)) {
      await this.finish(file.id, file.lease ?? '', {
        outcome: 'failed',
        code: 'LEASE-EXPIRED',
        readHash: null,
        readMs: 0,
        savedToWrittenMs: null,
      });
    }
    for (const file of expiredLinkLeasesV1(this.linkFiles(), now))
      this.finishLinkRefresh(file.id, file.lease ?? '', expiredLinkResultV1());
    if (this.settings().enabled) {
      await this.lookAtOneDrive(now);
      this.startReads(now);
      await this.startLinkRefreshes(now);
      // The alarm stays while reads run (a read left alone can be lost) and keeps looking at
      // OneDrive meanwhile, so a workbook saved during a batch does not wait for the batch.
      while (this.inflight.size > 0) {
        await Promise.race([...this.inflight, sleepV1(LOOP_TICK_MS)]);
        if (!this.settings().enabled) continue;
        const at = Date.now();
        await this.lookAtOneDrive(at);
        this.startReads(at);
        await this.startLinkRefreshes(at);
      }
    }
    await this.scheduleNext();
  }

  /** While someone is editing, the folder is asked every POLL_MS even without a Microsoft notice. */
  private pollDue(now: number): boolean {
    return (
      this.editPolling(now) && now - (this.meta<number | null>('lastDeltaAt', null) ?? 0) >= POLL_MS
    );
  }

  private editPolling(now: number): boolean {
    const settings = this.settings();
    return (
      settings.enabled &&
      !settings.paused &&
      now < (this.meta<number | null>('editPollUntil', null) ?? 0)
    );
  }

  /** Today's poll window, asked of the Portal once a day (again within the hour if it did not answer). */
  private async pollWindow(now: number): Promise<PollWindowV1> {
    const day = schoolDayOfV1(now);
    const cached = this.meta<PollWindowV1 | null>('pollWindow', null);
    if (cached?.day === day && (cached.retryAfter === null || cached.retryAfter > now))
      return cached;
    const read: SchoolDayWindowV1 | null = await Promise.resolve(
      this.env.PORTAL_SCHEDULER?.pollWindow?.(day),
    ).then(
      (answer) => answer ?? null,
      () => null,
    );
    const window = pollWindowV1(day, read, now);
    this.setMeta('pollWindow', window);
    return window;
  }

  /** Nightly check, a requested delta, or the 10 s poll; Graph errors back off for a minute. */
  private async lookAtOneDrive(now: number): Promise<void> {
    const breakerUntil = this.meta<number | null>('breakerUntil', null);
    const graphAllowed =
      now >= this.meta('graphBackoffUntil', 0) && (breakerUntil === null || breakerUntil <= now);
    if (!graphAllowed) return;
    try {
      // Reads and link refreshes need the drive: resolved before anything else when not kept yet.
      if (this.driveMissing()) await this.siteDriveId();
      if (this.meta('nightlyRequested', false)) {
        await this.fullCheck(now).catch((cause: unknown) => {
          this.setMeta('nightlyRequested', true);
          throw cause;
        });
      } else if (this.meta('deltaRequested', false) || this.pollDue(now))
        await this.deltaCheck(now);
      if (this.linksResyncDue(now)) await this.resyncLinks(now);
    } catch (cause) {
      if (cause instanceof NoFolderConfiguredError) {
        this.setMeta('deltaRequested', false);
        this.setMeta('nightlyRequested', false);
      } else {
        // A listing error only waits (and honours Retry-After); the breaker is for reads that fail.
        this.event('graph-error', { status: graphStatusV1(cause) });
        this.setMeta(
          'graphBackoffUntil',
          now + Math.max(60, graphRetryAfterSecondsV1(cause)) * 1000,
        );
      }
    }
  }

  /** The secretaria's drive (every source lives in it); nothing to look at without a source. */
  private async driveId(): Promise<string> {
    if (Object.keys(this.sources()).length === 0) throw new NoFolderConfiguredError();
    return this.siteDriveId();
  }

  /** The drive as already known (resolved once by siteDriveId). */
  private knownDriveId(): string | null {
    return this.meta<string | null>('driveId', null);
  }

  /**
   * A source or a links folder is chosen but the drive was never kept (the first panel kept it
   * only in the retired `location`): nothing is read or refreshed until it is resolved.
   */
  private driveMissing(): boolean {
    return (
      this.knownDriveId() === null &&
      (Object.keys(this.sources()).length > 0 ||
        Object.keys(this.linkSettings().targets).length > 0)
    );
  }

  private async siteDriveId(): Promise<string> {
    const known = this.knownDriveId();
    if (known) return known;
    const driveId = await graphDriveIdV1(this.env, this.env.NOTAS_SITE_ID);
    this.setMeta('driveId', driveId);
    return driveId;
  }

  /** The links' folders to list again (a change in the panel, the nightly check), unless waiting. */
  private linksResyncDue(now: number): boolean {
    return (
      (this.meta('linksResync', false) || this.meta('linksNightly', false)) &&
      now >= this.meta('linksBackoffUntil', 0)
    );
  }

  /**
   * Changes of the sources' workbooks (anything else in the drive is ignored), tagged with their year.
   * True when a source workbook was saved since last seen (a new date or new content).
   */
  private observe(items: readonly DriveWorkbookV1[], now: number): boolean {
    const sources = this.sources();
    let saved = false;
    for (const item of items) {
      const source = sourceOfV1(item, sources);
      const current = this.file(item.id);
      if (!source && !(item.deleted && current)) continue;
      if (
        source &&
        !item.deleted &&
        (current?.modifiedAt !== item.lastModifiedDateTime || current.hash !== item.quickXorHash)
      )
        saved = true;
      const next = observeFileV1(
        current,
        {
          id: item.id,
          name: item.name,
          size: item.size,
          modifiedAt: item.lastModifiedDateTime,
          hash: item.quickXorHash,
          deleted: item.deleted,
          createdAt: item.createdDateTime ?? null,
        },
        now,
      );
      const file = next ?? current;
      if (!file) continue;
      const placed = placeFileV1(file, source, now);
      const left =
        current && !current.removed && (placed.removed || otherScopeV1(current, placed))
          ? this.leave(current, placed, now)
          : placed;
      if (next || left !== file) this.saveFile(left);
    }
    return saved;
  }

  private async deltaCheck(now: number): Promise<void> {
    const driveId = await this.driveId();
    const link = this.meta<string | null>('deltaLink', null);
    // No cursor yet: list the sources and start from the current cursor, never the whole drive.
    // The first look after the owner rule came lists them too (BN-DEC-072).
    if (link === null || !this.meta('offerOwnersSeeded', false)) {
      await this.resyncSources(now, driveId, false);
      return;
    }
    let delta: Awaited<ReturnType<typeof graphDriveDeltaV1>>;
    try {
      delta = await graphDriveDeltaV1(this.env, link);
    } catch (cause) {
      if (!(cause instanceof DeltaResyncRequiredError)) throw cause;
      // Graph forgot the cursor (410) or it is too old: list the sources from the current one.
      this.event('delta-resync', {});
      this.setMeta('deltaLink', null);
      // Saves of link sources made while the cursor was lost were not followed.
      if (this.linkSettings().enabled) this.refreshAllLinks(now);
      await this.resyncSources(now, driveId, false);
      return;
    }
    // A workbook or a link source saved opens (or extends) the 10 s poll: the next saves, and Excel
    // Online's content written after the date it reports, arrive without waiting for Microsoft's notice.
    const saved = this.observe(delta.changes, now);
    const linkSourceSaved = this.observeLinks(delta.changes, now);
    if (saved || linkSourceSaved)
      this.setMeta('editPollUntil', editPollUntilV1(await this.pollWindow(now), now));
    this.setMeta('deltaLink', delta.deltaLink);
    this.setMeta('deltaRequested', false);
    this.setMeta('lastDeltaAt', now);
  }

  /** Nightly safety net: every source against what was processed, plus a fresh delta cursor. */
  private async fullCheck(now: number): Promise<void> {
    // Taken now: a request made while this check awaits Graph (a source added) stays for the next one.
    this.setMeta('nightlyRequested', false);
    const driveId = await this.driveId();
    await this.resyncSources(now, driveId, true);
  }

  /**
   * Every source listed against what is known, from the drive's current cursor (Graph
   * `token=latest`, taken first so nothing saved meanwhile is lost): a few calls instead of
   * enumerating the whole OneDrive. `nightly` also forgets each file's memory.
   */
  private async resyncSources(now: number, driveId: string, nightly: boolean): Promise<void> {
    const deltaLink = await graphLatestDeltaLinkV1(this.env, driveId);
    const listed: DriveWorkbookV1[] = [];
    for (const source of Object.values(this.sources()))
      listed.push(...(await this.listSource(driveId, source)));
    const present = new Set(listed.map((item) => item.id));
    this.observe(listed, now);
    // Without the cursor, saves of link sources among them are seen here.
    this.observeLinks(listed, now);
    for (const file of this.files()) this.reconcileFile(file, present.has(file.id), now, nightly);
    this.seedOfferOwners(now);
    this.setMeta('deltaLink', deltaLink);
    this.setMeta('deltaRequested', false);
    this.setMeta('lastDeltaAt', now);
    this.event(nightly ? 'full-check' : 'source-listing', { files: listed.length });
  }

  /**
   * A file leaves its folder and year (removed, or seen through another): what it owned goes to the
   * files that held it, which are read again (BN-DEC-072); a removed one that was read has its
   * findings cleared from the Auditoria.
   */
  private leave(before: SyncFileV1, after: SyncFileV1, now: number): SyncFileV1 {
    const { others } = releaseOffersV1(before, this.files(), now);
    for (const other of others) this.saveFile(other);
    return {
      ...after,
      owns: {},
      held: {},
      ...(after.removed && before.lastReadAt !== null
        ? { auditClear: true, dueAt: null, attempts: 0 }
        : {}),
    };
  }

  /** One known file against the source listing: marked removed when it is no longer listed. */
  private reconcileFile(file: SyncFileV1, listed: boolean, now: number, nightly: boolean): void {
    if (!listed && !file.removed) {
      this.saveFile(
        this.leave(
          file,
          {
            ...file,
            removed: true,
            removedAt: now,
            state: file.state === 'reading' ? 'reading' : 'idle',
            dueAt: null,
          },
          now,
        ),
      );
      return;
    }
    if (!nightly) return;
    // Listed as removed for 30 days, then forgotten (grades stay).
    if (removedFileExpiredV1(file, now)) {
      this.ctx.storage.sql.exec('DELETE FROM files WHERE id = ?', file.id);
      return;
    }
    // Once a day the next read of each file writes everything again (memory forgotten). A removed
    // file recorded before removedAt existed gets the date now.
    if (file.memory || (file.removed && file.removedAt == null))
      this.saveFile({
        ...file,
        memory: null,
        ...(file.removed ? { removedAt: file.removedAt ?? now } : {}),
      });
  }

  /**
   * Once, after the owner rule came (BN-DEC-072): every workbook is read again, keeping what was
   * written, so each one registers what it owns; a workbook from before counts from the day it was
   * created (the listing just gave that date), so the original wins over a copy in any order.
   */
  private seedOfferOwners(now: number): void {
    if (this.meta('offerOwnersSeeded', false)) return;
    const files = this.files().filter(
      (file) => !file.removed && file.workbook !== 'relacao' && file.lastReadAt !== null,
    );
    for (const file of files) this.saveFile(readAgainKeepingMemoryV1(file, now));
    this.setMeta('offerOwnersSeeded', true);
    this.event('offer-owners-seeded', { files: files.length });
  }

  /** The workbooks of one source; a folder deleted in OneDrive lists none (its files end up removed). */
  private async listSource(
    driveId: string,
    source: { kind: string; itemId: string },
  ): Promise<DriveWorkbookV1[]> {
    if (source.kind !== 'folder') {
      const workbook = await graphWorkbookItemV1(this.env, driveId, source.itemId);
      return workbook ? [workbook] : [];
    }
    return graphFolderWorkbooksV1(this.env, driveId, source.itemId).catch((cause: unknown) => {
      if (graphStatusV1(cause) === 404) return [];
      throw cause;
    });
  }

  /** Starts every read that may start now; the alarm loop awaits them. */
  private startReads(now: number): void {
    const driveId = this.knownDriveId();
    if (!driveId) return;
    const breakerUntil = this.meta<number | null>('breakerUntil', null);
    const maxBytes = maxWorkbookBytesV1(this.env.NOTAS_MAX_WORKBOOK_BYTES);
    const sources = this.sources();
    const everyFile = this.files();
    const files = everyFile.filter((file) => readableHereV1(file, sources));
    for (const file of filesToStartV1(files, now, this.settings(), breakerUntil)) {
      // Larger than allowed by the listing already: no download, no reader.
      if (!file.removed && file.size > maxBytes) {
        this.saveFile({
          ...file,
          state: 'idle',
          dueAt: null,
          dirty: false,
          lastOutcome: 'too-large',
          lastCode: 'FILE-TOO-LARGE',
          lastReadAt: now,
          lastReadMs: 0,
          processedHash: file.hash,
        });
        continue;
      }
      const lease = crypto.randomUUID();
      this.saveFile(startReadingV1(file, lease, now));
      const input: ProcessWorkbookInputV1 = {
        driveId,
        itemId: file.id,
        name: file.name,
        hash: file.hash,
        modifiedAt: file.modifiedAt,
        maxBytes,
        expectedYear: file.year ?? null,
        memory: file.memory ?? null,
        // A Relação is written only from a source of its own; the write turn is taken only while
        // there is still time to finish before this read times out.
        sourceKind: file.sourceId === undefined ? null : (sources[file.sourceId]?.kind ?? null),
        writeDeadlineAt: now + PUBLIC_READ_TIMEOUT_MS_V1 - WRITE_TURN_MAX_MS,
        // A file out of its folder only has its findings cleared; any other one learns what the
        // other files of its folder own (BN-DEC-072).
        ...(file.removed
          ? { clearAudit: true }
          : { offerOwners: offerOwnersOfV1(file, everyFile, now) }),
      };
      const read = readFileV1(this.env, input)
        .catch((cause: unknown): ReadResultV1 => {
          console.error(
            JSON.stringify({
              event: 'notas-sync-reader-unreachable',
              error: String(cause).slice(0, 300),
            }),
          );
          return {
            outcome: 'failed',
            code: 'READER-UNREACHABLE',
            readHash: null,
            readMs: 0,
            savedToWrittenMs: null,
          };
        })
        .then((result) => this.finish(file.id, lease, result))
        .catch((cause: unknown) => {
          console.error(
            JSON.stringify({
              event: 'notas-sync-finish-failed',
              error: String(cause).slice(0, 300),
            }),
          );
        })
        .then(() => {
          this.inflight.delete(read);
        });
      this.inflight.add(read);
    }
  }

  /**
   * A read that went through settles who owns its classes/subjects (BN-DEC-072): the files it takes
   * them from, or whose grades it wrote by mistake, are read again, and the Histórico says what was
   * held or taken.
   */
  private settled(file: SyncFileV1, result: ReadResultV1, now: number): SyncFileV1 {
    if (file.removed || result.offerKeys === undefined) return file;
    if (result.outcome !== 'applied' && result.outcome !== 'no-changes') return file;
    const settlement = settleOffersV1(file, this.files(), result, now);
    for (const other of settlement.others) this.saveFile(other);
    for (const event of settlement.events) this.event(event.kind, event.detail);
    return settlement.file;
  }

  /**
   * A student held by a name may be a result the phone's Excel saved wrong, not a wrong student: the
   * workbook's links are checked once, and the write that puts them right is read again (BN-DEC-096).
   */
  private verifyHeldNames(id: string, result: ReadResultV1, now: number): void {
    const links = result.heldStudents ? this.linkFile(id) : null;
    if (!links || result.readHash === null || result.readHash === links.ownHash) return;
    this.saveLinkFile(requestLinkRefreshV1(links, null, now, LINK_DESTINATION_SETTLE_MS_V1));
  }

  private async finish(id: string, lease: string, result: ReadResultV1): Promise<void> {
    const file = this.file(id);
    if (!file) return;
    const now = Date.now();
    const finished = finishReadingV1(file, lease, result, now);
    if (!finished) return;
    this.saveFile(this.settled(finished, result, now));
    this.verifyHeldNames(id, result, now);
    const parallel = this.parallel();
    const nextParallel = nextParallelV1(parallel, result);
    if (nextParallel.limit !== parallel.limit || nextParallel.clean !== parallel.clean)
      this.setMeta('parallel', nextParallel);
    if (nextParallel.limit !== parallel.limit)
      this.event('parallel', { from: parallel.limit, to: nextParallel.limit, code: result.code });
    if (result.relationChanged) {
      // New students may have been left out of workbooks read before: the year's are read again.
      const others = this.files().filter(
        (other) =>
          other.id !== id &&
          !other.removed &&
          other.workbook !== 'relacao' &&
          (file.year === undefined || other.year === file.year),
      );
      for (const other of others) this.saveFile(rereadFileV1(other, now));
      this.event('relation-changed', { reread: others.length });
    }
    // Waiting too long for the write turn is not a failure of OneDrive or of the database.
    const breaker =
      result.code === WRITE_QUEUE_DEADLINE_CODE_V1
        ? { consecutiveFailures: this.meta('consecutiveFailures', 0), breakerUntil: null }
        : nextBreakerV1(this.meta('consecutiveFailures', 0), result.outcome, now);
    this.setMeta('consecutiveFailures', breaker.consecutiveFailures);
    if (breaker.breakerUntil !== null) {
      this.setMeta('breakerUntil', breaker.breakerUntil);
      this.event('breaker-open', { until: breaker.breakerUntil });
    }
    console.log(
      JSON.stringify({
        event: 'notas-sync-read',
        outcome: result.outcome,
        code: result.code,
        readMs: Math.round(result.readMs),
        savedToWrittenMs: result.savedToWrittenMs,
      }),
    );
  }

  private async ensureSubscription(now: number): Promise<void> {
    const current = this.meta<{ id: string; expiresAt: string } | null>('subscription', null);
    if (current && Date.parse(current.expiresAt) - now > SUBSCRIPTION_RENEW_BEFORE_MS) return;
    if (
      !this.env.NOTAS_SYNC_PUBLIC_URL ||
      !this.env.NOTAS_SYNC_CLIENT_STATE ||
      Object.keys(this.sources()).length === 0
    )
      return;
    const lastTry = this.meta<number | null>('subscriptionTriedAt', null);
    if (lastTry !== null && now - lastTry < 60 * 60_000) return;
    this.setMeta('subscriptionTriedAt', now);
    const expiresAt = new Date(now + (DRIVE_SUBSCRIPTION_MAX_MINUTES_V1 - 60) * 60_000);
    // Still there: its expiry moves forward; only a vanished one is created again.
    if (
      current &&
      Date.parse(current.expiresAt) > now &&
      (await this.renewSubscription(current.id, expiresAt)) !== 'gone'
    )
      return;
    try {
      const driveId = await this.driveId();
      const created = await graphCreateDriveSubscriptionV1(this.env, {
        driveId,
        notificationUrl: notificationUrlV1(this.env.NOTAS_SYNC_PUBLIC_URL, '/graph/notificacoes'),
        clientState: this.env.NOTAS_SYNC_CLIENT_STATE,
        expiresAt,
      });
      this.setMeta('subscription', { id: created.id, expiresAt: created.expirationDateTime });
      this.event('webhook-subscribed', { expiresAt: created.expirationDateTime });
      if (current) await graphDeleteSubscriptionV1(this.env, current.id).catch(() => undefined);
    } catch (cause) {
      if (current && Date.parse(current.expiresAt) <= now) this.setMeta('subscription', null);
      this.event('webhook-error', { status: graphStatusV1(cause) });
    }
  }

  /** PATCH of the subscription's expiry; 'gone' when Graph no longer knows it (then it is created again). */
  private async renewSubscription(
    id: string,
    expiresAt: Date,
  ): Promise<'renewed' | 'gone' | 'failed'> {
    try {
      const renewed = await graphRenewSubscriptionV1(this.env, id, expiresAt);
      if (renewed === null) return 'gone';
      this.setMeta('subscription', { id, expiresAt: renewed });
      this.event('webhook-renewed', { expiresAt: renewed });
      return 'renewed';
    } catch (cause) {
      this.event('webhook-error', { status: graphStatusV1(cause) });
      return 'failed';
    }
  }

  private async removeSubscription(): Promise<void> {
    const current = this.meta<{ id: string } | null>('subscription', null);
    if (!current) return;
    await graphDeleteSubscriptionV1(this.env, current.id).catch(() => undefined);
    this.setMeta('subscription', null);
  }

  private async wakeAt(moment: number): Promise<void> {
    const scheduled = await this.ctx.storage.getAlarm();
    if (scheduled === null || scheduled > moment) await this.ctx.storage.setAlarm(moment);
  }

  private async scheduleNext(): Promise<void> {
    const now = Date.now();
    const pendingWork =
      this.meta('deltaRequested', false) ||
      this.meta('nightlyRequested', false) ||
      this.driveMissing();
    // Off or paused, waiting files do not wake it (only reads still running do); neither do files
    // startReads would not read (of a source no longer chosen, or before the drive is known: then
    // its resolution wakes it, after any Graph wait).
    const settings = this.settings();
    const active = settings.enabled && !settings.paused;
    const ready = active && this.knownDriveId() !== null;
    const sources = this.sources();
    const files = this.files().filter(
      (file) => file.state === 'reading' || (ready && readableHereV1(file, sources)),
    );
    const breakerUntil = this.meta<number | null>('breakerUntil', null);
    const next = nextWakeV1(files, breakerUntil, now);
    const graphBlockedUntil = Math.max(this.meta('graphBackoffUntil', 0), breakerUntil ?? 0);
    const graphReadyAt = Math.max(now + 5_000, graphBlockedUntil);
    // The poll cannot ask OneDrive before the Graph backoff or the breaker ends.
    const pollAt =
      active && this.editPolling(now)
        ? Math.max(
            now + 1_000,
            (this.meta<number | null>('lastDeltaAt', null) ?? 0) + POLL_MS,
            graphBlockedUntil,
          )
        : null;
    // A link refresh due (or a refresh whose lease may run out) wakes it too, while switched on.
    const linkAt = ready && this.linkSettings().enabled ? nextLinkWakeV1(this.linkFiles()) : null;
    const linksReadyAt = Math.max(now + 1_000, this.meta('linksBackoffUntil', 0));
    const linksResync = this.meta('linksResync', false) || this.meta('linksNightly', false);
    const candidates = [
      next,
      pendingWork && this.settings().enabled ? graphReadyAt : null,
      pollAt,
      linkAt === null ? null : Math.max(linksReadyAt, linkAt),
      linksResync && active ? Math.max(graphReadyAt, linksReadyAt) : null,
    ].filter((value): value is number => value !== null);
    if (candidates.length > 0) await this.wakeAt(Math.min(...candidates));
  }
}

/** Only files of a source still chosen are read. */
function chosenSourceFileV1(file: SyncFileV1, sources: Record<string, SourceV1>): boolean {
  return file.sourceId !== undefined && sources[file.sourceId] !== undefined;
}

/** A file the reads take: of a chosen source, or out of its folder with findings to clear (also
 * when its folder is no longer a source). */
function readableHereV1(file: SyncFileV1, sources: Record<string, SourceV1>): boolean {
  return chosenSourceFileV1(file, sources) || (file.removed && file.auditClear === true);
}

/** Seen through another folder or year than before. */
function otherScopeV1(before: SyncFileV1, after: SyncFileV1): boolean {
  return before.sourceId !== after.sourceId || before.year !== after.year;
}

/** The source a workbook belongs to: itself (a single-file source) or its folder; null for anything else. */
export const sourceOfV1 = (
  item: Pick<DriveWorkbookV1, 'id' | 'parentId'>,
  sources: Record<string, SourceV1>,
): SourceV1 | null => chosenOfV1(item, sources);

/** A deployed code version, as the version-metadata binding gives it. */
export type CodeVersionV1 = { readonly id: string; readonly timestamp: string };

/**
 * True only when the caller's code is a later deploy than this object's: during a rollout an
 * older caller never makes a newer object restart (no restart loop).
 */
export function runsOlderCodeV1(
  own: CodeVersionV1 | undefined,
  caller: CodeVersionV1 | undefined,
): boolean {
  if (!own || !caller || own.id === caller.id) return false;
  const ownAt = Date.parse(own.timestamp);
  const callerAt = Date.parse(caller.timestamp);
  return Number.isFinite(ownAt) && Number.isFinite(callerAt) && callerAt > ownAt;
}

function latestYearV1(sources: Record<string, SourceV1>): number | null {
  const years = Object.values(sources).map((source) => source.year);
  return years.length === 0 ? null : Math.max(...years);
}

/** Nothing to read until an admin chooses a source of an academic year. */
class NoFolderConfiguredError extends Error {
  constructor() {
    super('No OneDrive folder configured');
  }
}

function graphRetryAfterSecondsV1(cause: unknown): number {
  const value =
    typeof cause === 'object' && cause !== null && 'retryAfterSeconds' in cause
      ? Number(cause.retryAfterSeconds)
      : 0;
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function graphStatusV1(cause: unknown): number | null {
  return typeof cause === 'object' && cause !== null && 'status' in cause
    ? Number(cause.status)
    : null;
}
