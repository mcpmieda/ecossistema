import { schoolIsoDateV1 } from '../../../shared/locale-format-v1';
import type { LinkRefreshResultV1 } from './links/run-link-refresh-v1';

/**
 * Pure rules of the Notas OneDrive sync. The coordinator (a Durable Object) stores this state
 * and applies these functions; nothing here touches Graph, the database or the clock.
 *
 * Per file: one read at a time. A save that arrives while the file is being read marks it
 * dirty, and the file is read again right after. A file whose content hash equals the last
 * processed one is skipped without download.
 */
export type SyncFileStateV1 = 'idle' | 'pending' | 'reading';

export type SyncOutcomeV1 =
  | 'applied' // grades written
  | 'no-changes' // read and audited; nothing new to write
  | 'blocked' // audit errors: not written, diagnostics recorded in the Auditoria
  | 'rejected' // the persistence service refused it (conflict, invalid, review)
  | 'unreadable' // not a teacher workbook the import recognizes
  | 'ignored' // a file the sync never writes (e.g. the master Relação)
  | 'too-large'
  | 'failed'; // transient: Graph, network or database

export type SyncFileV1 = {
  readonly id: string;
  readonly name: string;
  readonly size: number;
  readonly modifiedAt: string;
  readonly hash: string | null;
  readonly processedHash: string | null;
  readonly state: SyncFileStateV1;
  readonly dirty: boolean;
  readonly dueAt: number | null;
  readonly lease: string | null;
  readonly leaseUntil: number | null;
  readonly attempts: number;
  readonly lastOutcome: SyncOutcomeV1 | null;
  readonly lastCode: string | null;
  readonly lastReadAt: number | null;
  readonly lastReadMs: number | null;
  readonly lastSavedToWrittenMs: number | null;
  /** When grades of this file last went into the Banco (absent in older records). */
  readonly lastAppliedAt?: number | null;
  /** Read again because the Relação changed, not because the teacher saved: no save-to-write time. */
  readonly rereading?: boolean;
  readonly removed: boolean;
  /** When it left its folder (absent in older records); the record goes REMOVED_FILE_KEPT_MS_V1 later. */
  readonly removedAt?: number | null;
  /** What was last written for this file, so an unchanged part is not written again. */
  readonly memory?: SyncMemoryV1 | null;
  /** The source (folder or workbook) this file was seen through, and that source's academic year. */
  readonly sourceId?: string;
  readonly year?: number;
  /** Read again from scratch when the read in progress ends (the Relação changed meanwhile). */
  readonly forget?: boolean;
  /** What the last read recognised: a teacher grade workbook or the Relação. */
  readonly workbook?: 'notas' | 'relacao';
  /** Students the last read held (name or Relação check), 0 or absent when none. */
  readonly heldStudents?: number;
  /** When the file was created in OneDrive (Graph createdDateTime; absent in older records). */
  readonly createdAt?: string | null;
  /**
   * The classes/subjects this file owns in its source and year (BN-DEC-072): key → since when
   * (ms). Absent in a record from before the rule; a file seen after it starts with none.
   */
  readonly owns?: Readonly<Record<string, number>>;
  /** What its last read held because another file owns it: key → that file's name. */
  readonly held?: Readonly<Record<string, string>>;
  /** Removed from its folder: its findings in the Auditoria are still to be cleared. */
  readonly auditClear?: boolean;
};

/**
 * Fingerprints of the last successful write of a file: its Auditoria and each class/subject
 * (plus the request header). Cleared by "ler agora" and by the nightly check (full write).
 */
export type SyncMemoryV1 = {
  readonly audit: string | null;
  readonly offers: Readonly<Record<string, string>>;
};

export type SyncSettingsV1 = {
  readonly enabled: boolean;
  readonly paused: boolean;
  readonly maxParallel: number;
};

/** Most reads at once. Each read runs in its own Worker invocation; the Banco takes one write at a time. */
export const SYNC_PARALLEL_MAX_V1 = 6;
export const DEFAULT_SYNC_SETTINGS_V1: SyncSettingsV1 = {
  enabled: false,
  paused: false,
  maxParallel: SYNC_PARALLEL_MAX_V1,
};

/**
 * The reads allowed at once, set by the sync itself: a read that shows congestion (the write turn
 * ran out, the database, OneDrive or the reader did not answer in time, a read lost its lease or
 * took over a minute) halves it; a run of clean reads as long as the limit adds one, up to
 * SYNC_PARALLEL_MAX_V1.
 */
export type SyncParallelV1 = { readonly limit: number; readonly clean: number };
export const INITIAL_SYNC_PARALLEL_V1: SyncParallelV1 = { limit: SYNC_PARALLEL_MAX_V1, clean: 0 };
const CONGESTION_CODES_V1: ReadonlySet<string> = new Set([
  'WRITE-QUEUE-DEADLINE',
  'DATABASE-UNAVAILABLE',
  'DATABASE-WRITE',
  'READER-UNREACHABLE',
  'LEASE-EXPIRED',
  'GRAPH-DOWNLOAD',
]);
const SLOW_READ_MS_V1 = 60_000;

export function nextParallelV1(
  current: SyncParallelV1,
  result: Pick<ReadResultV1, 'outcome' | 'code' | 'readMs'>,
): SyncParallelV1 {
  const limit = Math.min(Math.max(Math.round(current.limit) || 1, 1), SYNC_PARALLEL_MAX_V1);
  const congested =
    result.outcome === 'failed' ||
    (result.code !== null && CONGESTION_CODES_V1.has(result.code)) ||
    result.readMs > SLOW_READ_MS_V1;
  if (congested) return { limit: Math.max(1, Math.floor(limit / 2)), clean: 0 };
  if (limit >= SYNC_PARALLEL_MAX_V1) return { limit, clean: 0 };
  const clean = current.clean + 1;
  return clean >= limit ? { limit: limit + 1, clean: 0 } : { limit, clean };
}
export const SYNC_LEASE_MS_V1 = 3 * 60_000;
export const SYNC_BREAKER_FAILURES_V1 = 5;
export const SYNC_BREAKER_PAUSE_MS_V1 = 15 * 60_000;
const RETRY_DELAYS_MS_V1 = [60_000, 5 * 60_000, 15 * 60_000] as const;

export type ObservedFileV1 = {
  readonly id: string;
  readonly name: string;
  readonly size: number;
  readonly modifiedAt: string;
  readonly hash: string | null;
  readonly deleted: boolean;
  readonly createdAt?: string | null;
};

export function newSyncFileV1(observed: ObservedFileV1): SyncFileV1 {
  return {
    id: observed.id,
    name: observed.name,
    size: observed.size,
    modifiedAt: observed.modifiedAt,
    hash: observed.hash,
    processedHash: null,
    state: 'idle',
    dirty: false,
    dueAt: null,
    lease: null,
    leaseUntil: null,
    attempts: 0,
    lastOutcome: null,
    lastCode: null,
    lastReadAt: null,
    lastReadMs: null,
    lastSavedToWrittenMs: null,
    removed: false,
    createdAt: observed.createdAt ?? null,
    // Seen after the owner rule: it owns only what it is the first to launch (BN-DEC-072).
    owns: {},
  };
}

/**
 * A change seen by delta, the folder listing or the nightly check. Deleting a file never
 * deletes grades: the file is only marked removed.
 */
export function observeFileV1(
  current: SyncFileV1 | null,
  observed: ObservedFileV1,
  now: number,
): SyncFileV1 | null {
  if (observed.deleted)
    return current
      ? {
          ...current,
          removed: true,
          removedAt: current.removedAt ?? now,
          state: current.state === 'reading' ? 'reading' : 'idle',
          dueAt: null,
          dirty: false,
        }
      : null;
  const base = current ?? newSyncFileV1(observed);
  const updated: SyncFileV1 = {
    ...base,
    name: observed.name,
    size: observed.size,
    modifiedAt: observed.modifiedAt,
    hash: observed.hash,
    removed: false,
    removedAt: null,
    createdAt: observed.createdAt ?? base.createdAt ?? null,
    // Back in its folder before its findings were cleared: its next read writes them again.
    ...(base.auditClear ? { auditClear: false } : {}),
  };
  const unchanged = observed.hash !== null && observed.hash === base.processedHash;
  if (unchanged && base.state !== 'reading') return { ...updated, state: 'idle', dueAt: null };
  // During a read, the hash being read is `base.hash`: a repeated notice of that same save is not a
  // change. Without a hash it is taken as a change.
  if (base.state === 'reading') {
    const sameAsReading = observed.hash !== null && observed.hash === base.hash;
    return { ...updated, dirty: base.dirty || !sameAsReading };
  }
  return {
    ...updated,
    state: 'pending',
    dueAt: Math.max(now, base.state === 'pending' ? (base.dueAt ?? now) : now),
    attempts: 0,
  };
}

/** A file removed from its folder stays listed ("Removido da pasta") this long, like the Histórico. */
export const REMOVED_FILE_KEPT_MS_V1 = 30 * 24 * 60 * 60 * 1000;

/**
 * The record of a removed file can go: grades already written stay, and a file that comes back is
 * read whole. Never during a read; a record older than removedAt waits until it gets the date.
 */
export function removedFileExpiredV1(file: SyncFileV1, now: number): boolean {
  return (
    file.removed &&
    file.state !== 'reading' &&
    !file.auditClear &&
    file.removedAt != null &&
    file.removedAt <= now - REMOVED_FILE_KEPT_MS_V1
  );
}

/** A removed file whose Auditoria findings are due to be cleared (a read of its own, no download). */
export const auditClearDueV1 = (file: SyncFileV1, now: number) =>
  file.removed && file.auditClear === true && file.state === 'idle' && (file.dueAt ?? 0) <= now;

/**
 * Files to start now, oldest due first, within the parallel limit; none while paused or tripped.
 * A removed file starts only to clear its findings in the Auditoria.
 */
export function filesToStartV1(
  files: readonly SyncFileV1[],
  now: number,
  settings: SyncSettingsV1,
  breakerUntil: number | null,
): SyncFileV1[] {
  if (!settings.enabled || settings.paused || (breakerUntil !== null && breakerUntil > now))
    return [];
  const reading = files.filter(
    (file) => file.state === 'reading' && (file.leaseUntil ?? 0) > now,
  ).length;
  const free = Math.max(0, settings.maxParallel - reading);
  return files
    .filter(
      (file) =>
        (file.state === 'pending' && !file.removed && (file.dueAt ?? 0) <= now) ||
        auditClearDueV1(file, now),
    )
    .sort((a, b) => (a.dueAt ?? 0) - (b.dueAt ?? 0) || a.id.localeCompare(b.id))
    .slice(0, free);
}

export function startReadingV1(file: SyncFileV1, lease: string, now: number): SyncFileV1 {
  return { ...file, state: 'reading', dirty: false, lease, leaseUntil: now + SYNC_LEASE_MS_V1 };
}

/** A read whose worker never reported back is retried, as a transient failure. */
export function expiredLeasesV1(files: readonly SyncFileV1[], now: number): SyncFileV1[] {
  return files.filter((file) => file.state === 'reading' && (file.leaseUntil ?? 0) <= now);
}

export type ReadResultV1 = {
  readonly outcome: SyncOutcomeV1;
  readonly code: string | null;
  readonly readHash: string | null;
  readonly readMs: number;
  readonly savedToWrittenMs: number | null;
  /** The new memory after this read; absent when the read did not change it. */
  readonly memory?: SyncMemoryV1 | null;
  /** A Relação was written with changes: the year's teacher workbooks are read again. */
  readonly relationChanged?: boolean;
  /** What the read recognised, when it got that far. */
  readonly workbook?: 'notas' | 'relacao';
  /** Students held by the Relação checks (rule 14 and students missing from the Relação). */
  readonly heldStudents?: number;
  /** The classes/subjects of the workbook (keys of BN-DEC-072), held ones included. */
  readonly offerKeys?: readonly string[];
  /** Those not launched because another file owns them. */
  readonly heldOffers?: readonly string[];
  /** Those launched because this file takes them from another (asked for in the read). */
  readonly takenOffers?: readonly string[];
  /** The read only cleared the Auditoria findings of a removed file. */
  readonly cleared?: boolean;
};

/**
 * A read of a file out of its folder ended: its findings cleared, or still to clear a while after
 * any read that did not clear them, longer each time (a reader that never answers with the clear
 * does not run in a loop).
 */
function finishRemovedV1(
  finished: SyncFileV1,
  file: SyncFileV1,
  result: ReadResultV1,
  now: number,
): SyncFileV1 {
  const clearing = file.auditClear === true && !result.cleared;
  const tries = clearing ? file.attempts + 1 : 0;
  const delay = RETRY_DELAYS_MS_V1[Math.min(Math.max(tries, 1), RETRY_DELAYS_MS_V1.length) - 1]!;
  return {
    ...finished,
    attempts: tries,
    ...(result.cleared ? { auditClear: false } : {}),
    state: 'idle',
    dirty: false,
    dueAt: clearing ? now + delay : null,
  };
}

/** Applies a finished read. Returns null when the lease is stale (another read owns the file). */
export function finishReadingV1(
  file: SyncFileV1,
  lease: string,
  result: ReadResultV1,
  now: number,
): SyncFileV1 | null {
  if (file.state !== 'reading' || file.lease !== lease) return null;
  const transient = result.outcome === 'failed';
  const attempts = transient ? file.attempts + 1 : 0;
  const memory = result.memory === undefined ? (file.memory ?? null) : result.memory;
  const finished: SyncFileV1 = {
    ...file,
    lease: null,
    leaseUntil: null,
    attempts,
    lastOutcome: result.outcome,
    lastCode: result.code,
    lastReadAt: now,
    lastReadMs: result.readMs,
    // The arrival of grades and its time from the teacher's save go together: both change only
    // when grades went in; a read caused by the Relação has no save to count from.
    ...(result.outcome === 'applied'
      ? {
          lastAppliedAt: now,
          lastSavedToWrittenMs: file.rereading ? null : result.savedToWrittenMs,
        }
      : {}),
    // A reread asked during this read (forget) applies to the next one.
    ...(transient ? {} : { rereading: Boolean(file.forget) }),
    processedHash: transient ? file.processedHash : (result.readHash ?? file.processedHash),
    memory: file.forget ? null : memory,
    ...(file.forget ? { processedHash: null, forget: false } : {}),
    ...(result.workbook ? { workbook: result.workbook } : {}),
    ...(result.heldStudents === undefined ? {} : { heldStudents: result.heldStudents }),
  };
  if (file.removed) return finishRemovedV1(finished, file, result, now);
  // Saved again while it was read: read again right away.
  if (file.dirty) return { ...finished, state: 'pending', dirty: false, dueAt: now };
  if (transient) {
    const delay = RETRY_DELAYS_MS_V1[Math.min(attempts - 1, RETRY_DELAYS_MS_V1.length - 1)]!;
    return { ...finished, state: 'pending', dueAt: now + delay };
  }
  return { ...finished, state: 'idle', dirty: false, dueAt: null };
}

/**
 * Read again soon with what was written kept (BN-DEC-072): an owner that left gives its classes to
 * this one, or the first reading under the owner rule. Only what changed, or was held, is written.
 */
export function readAgainKeepingMemoryV1(file: SyncFileV1, now: number): SyncFileV1 {
  if (file.removed) return file;
  if (file.state === 'reading') return { ...file, dirty: true, rereading: true };
  return {
    ...file,
    processedHash: null,
    state: 'pending',
    dueAt: now,
    attempts: 0,
    rereading: true,
  };
}

/**
 * The students of the year changed: a workbook read before may have left some out, so it is read
 * again, whole (memory forgotten). A read in progress is repeated when it ends.
 */
export function rereadFileV1(file: SyncFileV1, now: number): SyncFileV1 {
  if (file.removed) return file;
  if (file.state === 'reading') return { ...file, dirty: true, forget: true, rereading: true };
  return {
    ...file,
    memory: null,
    processedHash: null,
    state: 'pending',
    dueAt: now,
    attempts: 0,
    rereading: true,
  };
}

/**
 * The refresh's own save changed only what the links keep, not the cells the grades are read
 * from: a workbook of the grades already read at the version written over is not read again.
 * A save that recalculated cells did change them (#1541): it is read as any other save.
 * Returns the file to store, or null when nothing changes.
 */
export function acknowledgedLinkWriteV1(
  file: SyncFileV1 | null,
  result: LinkRefreshResultV1,
): SyncFileV1 | null {
  if (result.recalc && result.recalc.cells > 0) return null;
  const before = result.seen?.hash ?? null;
  const after = result.written?.hash ?? null;
  if (!before || !after) return null;
  if (!file || file.removed || file.state !== 'idle') return null;
  if (file.hash !== before || file.processedHash !== before) return null;
  return {
    ...file,
    hash: after,
    processedHash: after,
    modifiedAt: result.written?.modifiedAt ?? file.modifiedAt,
  };
}

/**
 * Ties a file to its source and that source's year. A file whose year changed (the source's year
 * was corrected) is read again whole, and so is one left `ignored` (a Relação inside a folder) when
 * it now comes through another source (the Relação chosen as a source of its own); an `ignored`
 * file seen again through the same source would only be ignored again.
 */
export function placeFileV1(
  file: SyncFileV1,
  source: { readonly itemId: string; readonly year: number } | null,
  now: number,
): SyncFileV1 {
  if (!source) return file;
  const yearChanged = file.year !== undefined && file.year !== source.year;
  const sourceChanged = file.sourceId !== source.itemId;
  const kept =
    yearChanged || (file.lastOutcome === 'ignored' && sourceChanged)
      ? rereadFileV1(file, now)
      : file;
  if (kept === file && !sourceChanged && file.year === source.year) return file;
  return { ...kept, sourceId: source.itemId, year: source.year };
}

/** Whether a day is a school day, as the Portal knows it (its calendar). */
export type SchoolDayWindowV1 = {
  readonly schoolDay: boolean;
  readonly source: string;
};

/** Whether `day` is a school day (calendar of the Portal). */
export type PollWindowV1 = {
  readonly day: string;
  readonly schoolDay: boolean;
  readonly source: string;
  readonly retryAfter: number | null;
};

/** The school's day (SCHOOL_TIME_ZONE_V1) of an instant. */
export function schoolDayOfV1(now: number): string {
  return schoolIsoDateV1(new Date(now));
}

/**
 * The poll window of `day` from what the Portal answered; without an answer (Portal unreachable),
 * Monday to Friday, asked again within the hour.
 */
export function pollWindowV1(
  day: string,
  read: SchoolDayWindowV1 | null,
  now: number,
): PollWindowV1 {
  if (read) return { day, schoolDay: read.schoolDay, source: read.source, retryAfter: null };
  // The weekday of a calendar date does not depend on the time zone.
  const weekday = new Date(`${day}T12:00:00Z`).getUTCDay();
  return {
    day,
    schoolDay: weekday >= 1 && weekday <= 5,
    source: 'weekday-fallback',
    retryAfter: now + 60 * 60_000,
  };
}

/**
 * After a workbook of a source changes, the folder is asked every 10 s for this long after the last
 * change, so the next saves of someone editing do not wait for Microsoft's notice; with nothing
 * changing nothing is asked (25 min on school days, 10 min otherwise).
 */
export const EDIT_POLL_SCHOOL_DAY_MS_V1 = 25 * 60_000;
export const EDIT_POLL_OTHER_DAY_MS_V1 = 10 * 60_000;

export function editPollUntilV1(window: PollWindowV1, now: number): number {
  return now + (window.schoolDay ? EDIT_POLL_SCHOOL_DAY_MS_V1 : EDIT_POLL_OTHER_DAY_MS_V1);
}

/** With Microsoft's notice on, the safety delta in case a notice is lost: 15 min on school days, 1 h otherwise. */
export function safetyDeltaIntervalMsV1(window: PollWindowV1): number {
  return window.schoolDay ? 15 * 60_000 : 60 * 60_000;
}

/** Consecutive transient failures across files trip the breaker for a while. */
export function nextBreakerV1(
  consecutiveFailures: number,
  outcome: SyncOutcomeV1,
  now: number,
): { readonly consecutiveFailures: number; readonly breakerUntil: number | null } {
  if (outcome !== 'failed') return { consecutiveFailures: 0, breakerUntil: null };
  const failures = consecutiveFailures + 1;
  return failures >= SYNC_BREAKER_FAILURES_V1
    ? { consecutiveFailures: 0, breakerUntil: now + SYNC_BREAKER_PAUSE_MS_V1 }
    : { consecutiveFailures: failures, breakerUntil: null };
}

/**
 * The OneDrive not read this long is reported by e-mail. A successful look (delta or listing) comes
 * at least every hour even on days without school, so 6 hours means it fails, not that it rests.
 */
export const SYNC_STALE_NOTICE_MS_V1 = 6 * 60 * 60_000;

/**
 * One notice when the OneDrive stops being read, and one when it is read again after that notice.
 * Paused, without sources or never read: nothing to report (those are the operator's choices).
 */
export function syncStaleNoticeV1(input: {
  readonly paused: boolean;
  readonly hasSources: boolean;
  readonly lastDeltaAt: number | null;
  readonly noticedAt: number | null;
  readonly now: number;
}): 'stale' | 'back' | null {
  const { lastDeltaAt, noticedAt } = input;
  const stale =
    !input.paused &&
    input.hasSources &&
    lastDeltaAt !== null &&
    input.now - lastDeltaAt > SYNC_STALE_NOTICE_MS_V1;
  if (stale && noticedAt === null) return 'stale';
  if (!stale && noticedAt !== null && lastDeltaAt !== null && lastDeltaAt > noticedAt)
    return 'back';
  return null;
}

/**
 * When a file needs the coordinator: the end of its read's lease, or its due read under the same
 * gates as filesToStartV1 (a removed file is never read; while the breaker is open nothing starts
 * before it closes, and its end is a moment of its own).
 */
function wakeMomentsV1(file: SyncFileV1, tripped: boolean): number[] {
  if (file.state === 'reading' && file.leaseUntil !== null) return [file.leaseUntil];
  if (file.removed && file.auditClear && file.state === 'idle' && !tripped)
    return [file.dueAt ?? 0];
  if (file.state === 'pending' && !file.removed && file.dueAt !== null && !tripped)
    return [file.dueAt];
  return [];
}

/** The earliest moment the coordinator must wake up again. */
export function nextWakeV1(
  files: readonly SyncFileV1[],
  breakerUntil: number | null,
  now: number,
): number | null {
  const trippedUntil = breakerUntil !== null && breakerUntil > now ? breakerUntil : null;
  const moments = files.flatMap((file) => wakeMomentsV1(file, trippedUntil !== null));
  if (trippedUntil !== null) moments.push(trippedUntil);
  return moments.length === 0 ? null : Math.max(now, Math.min(...moments));
}

/**
 * The Planilhas list (#1513): the notes that arrived last come first, by the date the row shows
 * (notes arrived, otherwise last read); a sheet never read goes last, by name.
 */
export function filesByRecentArrivalV1<
  T extends Pick<SyncFileV1, 'name' | 'lastReadAt' | 'lastAppliedAt'>,
>(files: readonly T[], compareNames: (left: string, right: string) => number): T[] {
  const shown = (file: T) => file.lastAppliedAt ?? file.lastReadAt ?? null;
  return [...files].sort((left, right) => {
    const a = shown(left),
      b = shown(right);
    if (a !== b) {
      if (a === null) return 1;
      if (b === null) return -1;
      return b - a;
    }
    return compareNames(left.name, right.name);
  });
}
