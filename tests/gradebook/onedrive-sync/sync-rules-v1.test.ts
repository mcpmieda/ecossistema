// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SYNC_SETTINGS_V1,
  SYNC_BREAKER_FAILURES_V1,
  SYNC_BREAKER_PAUSE_MS_V1,
  SYNC_LEASE_MS_V1,
  expiredLeasesV1,
  filesToStartV1,
  finishReadingV1,
  nextBreakerV1,
  nextWakeV1,
  observeFileV1,
  placeFileV1,
  readAgainKeepingMemoryV1,
  REMOVED_FILE_KEPT_MS_V1,
  removedFileExpiredV1,
  startReadingV1,
  type ObservedFileV1,
  type ReadResultV1,
  type SyncFileV1,
} from '../../../server/gradebook/onedrive-sync/sync-rules-v1';
import {
  editPollUntilV1,
  pollWindowV1,
  safetyDeltaIntervalMsV1,
  schoolDayOfV1,
  SYNC_STALE_NOTICE_MS_V1,
  syncStaleNoticeV1,
} from '../../../server/gradebook/onedrive-sync/sync-rules-v1';

const on = { ...DEFAULT_SYNC_SETTINGS_V1, enabled: true };
const seen = (
  id: string,
  hash: string | null = `h-${id}`,
  extra: Partial<ObservedFileV1> = {},
): ObservedFileV1 => ({
  id,
  name: `${id}.xlsb`,
  size: 10,
  modifiedAt: '2026-11-13T10:00:00.000Z',
  hash,
  deleted: false,
  ...extra,
});
const done = (outcome: ReadResultV1['outcome'], readHash: string | null = 'h-a'): ReadResultV1 => ({
  outcome,
  code: null,
  readHash,
  readMs: 1,
  savedToWrittenMs: null,
});
function pending(id: string, now = 0): SyncFileV1 {
  return observeFileV1(null, seen(id), now)!;
}

describe('Notas sync rules', () => {
  it('a new or changed file becomes pending, due at once', () => {
    expect(pending('a', 1000)).toMatchObject({ state: 'pending', dueAt: 1000 });
  });

  it('a file identical to the last processed one is skipped without a read', () => {
    const processed = {
      ...pending('a'),
      state: 'idle' as const,
      processedHash: 'h-a',
      dueAt: null,
    };
    expect(observeFileV1(processed, seen('a'), 5)).toMatchObject({
      state: 'idle',
      dueAt: null,
    });
  });

  it('a later save of a file still waiting keeps it due at once', () => {
    const first = observeFileV1(null, seen('a', 'h1'), 0)!;
    expect(observeFileV1(first, seen('a', 'h2'), 4000)).toMatchObject({
      state: 'pending',
      dueAt: 4000,
    });
  });

  it('a save during a read marks the file dirty; it is read again right after', () => {
    const reading = startReadingV1(pending('a'), 'lease-1', 0);
    const dirty = observeFileV1(reading, seen('a', 'h-new'), 10)!;
    expect(dirty).toMatchObject({ state: 'reading', dirty: true, lease: 'lease-1' });
    expect(finishReadingV1(dirty, 'lease-1', done('applied', 'h-a'), 20)).toMatchObject({
      state: 'pending',
      dueAt: 20,
      dirty: false,
      processedHash: 'h-a',
    });
  });

  it('a repeated notice of the same save during its read is not a change (issue #1450, 14)', () => {
    const reading = startReadingV1(
      { ...pending('a'), hash: 'h-a', processedHash: 'h-old' },
      'lease-1',
      0,
    );
    expect(observeFileV1(reading, seen('a', 'h-a'), 10)).toMatchObject({
      state: 'reading',
      dirty: false,
    });
    expect(observeFileV1(reading, seen('a', 'h-b'), 10)).toMatchObject({
      state: 'reading',
      dirty: true,
    });
  });

  it('never runs two reads of one file and respects the parallel limit', () => {
    const files = ['a', 'b', 'c'].map((id) => pending(id));
    const started = filesToStartV1(files, 0, { ...on, maxParallel: 2 }, null);
    expect(started.map((file) => file.id)).toEqual(['a', 'b']);
    const after = [
      startReadingV1(files[0]!, 'l1', 0),
      startReadingV1(files[1]!, 'l2', 0),
      files[2]!,
    ];
    expect(filesToStartV1(after, 0, { ...on, maxParallel: 2 }, null)).toEqual([]);
  });

  it('starts nothing when disabled, paused or tripped', () => {
    const files = [pending('a')];
    expect(filesToStartV1(files, 0, DEFAULT_SYNC_SETTINGS_V1, null)).toEqual([]);
    expect(filesToStartV1(files, 0, { ...on, paused: true }, null)).toEqual([]);
    expect(filesToStartV1(files, 0, on, 1000)).toEqual([]);
    expect(filesToStartV1(files, 2000, on, 1000)).toHaveLength(1);
  });

  it('ignores a finish with a stale lease', () => {
    const reading = startReadingV1(pending('a'), 'current', 0);
    expect(finishReadingV1(reading, 'old', done('applied'), 1)).toBeNull();
  });

  it('retries transient failures with growing delays and keeps the processed hash', () => {
    let file = startReadingV1(pending('a'), 'l', 0);
    file = finishReadingV1(file, 'l', done('failed', null), 100)!;
    expect(file).toMatchObject({
      state: 'pending',
      dueAt: 100 + 60_000,
      attempts: 1,
      processedHash: null,
    });
    file = finishReadingV1(startReadingV1(file, 'l2', 200), 'l2', done('failed', null), 300)!;
    expect(file).toMatchObject({ dueAt: 300 + 5 * 60_000, attempts: 2 });
  });

  it('does not retry deterministic results (blocked, unreadable) until the file changes', () => {
    const blocked = finishReadingV1(startReadingV1(pending('a'), 'l', 0), 'l', done('blocked'), 1)!;
    expect(blocked).toMatchObject({ state: 'idle', processedHash: 'h-a', lastOutcome: 'blocked' });
    expect(observeFileV1(blocked, seen('a'), 2)).toMatchObject({ state: 'idle' });
    expect(observeFileV1(blocked, seen('a', 'h-fixed'), 3)).toMatchObject({ state: 'pending' });
  });

  it('a deleted file is only marked removed, never read', () => {
    const removed = observeFileV1(pending('a'), seen('a', null, { deleted: true }), 0)!;
    expect(removed).toMatchObject({ removed: true, state: 'idle' });
    expect(filesToStartV1([removed], 0, on, null)).toEqual([]);
    expect(observeFileV1(null, seen('x', null, { deleted: true }), 0)).toBeNull();
  });

  it('a removed file stays listed for 30 days, then its record can go (audit BD-013)', () => {
    const removed = observeFileV1(pending('a'), seen('a', null, { deleted: true }), 100)!;
    expect(removed.removedAt).toBe(100);
    // A repeated notice keeps the first date; coming back clears it.
    expect(observeFileV1(removed, seen('a', null, { deleted: true }), 200)!.removedAt).toBe(100);
    expect(observeFileV1(removed, seen('a'), 200)).toMatchObject({
      removed: false,
      removedAt: null,
    });
    const kept = 100 + REMOVED_FILE_KEPT_MS_V1;
    expect(removedFileExpiredV1(removed, kept - 1)).toBe(false);
    expect(removedFileExpiredV1(removed, kept)).toBe(true);
    // Never during a read, never a file still listed, never a record without the date.
    expect(removedFileExpiredV1({ ...removed, state: 'reading' }, kept)).toBe(false);
    expect(removedFileExpiredV1({ ...removed, removed: false }, kept)).toBe(false);
    expect(removedFileExpiredV1({ ...removed, removedAt: undefined }, kept)).toBe(false);
  });

  it('reclaims reads whose lease expired', () => {
    const reading = startReadingV1(pending('a'), 'l', 0);
    expect(expiredLeasesV1([reading], SYNC_LEASE_MS_V1 - 1)).toEqual([]);
    expect(expiredLeasesV1([reading], SYNC_LEASE_MS_V1)).toHaveLength(1);
  });

  it('trips the breaker after consecutive failures and resets on success', () => {
    let state = { consecutiveFailures: 0, breakerUntil: null as number | null };
    for (let index = 1; index < SYNC_BREAKER_FAILURES_V1; index++) {
      state = nextBreakerV1(state.consecutiveFailures, 'failed', 0);
      expect(state.breakerUntil).toBeNull();
    }
    expect(nextBreakerV1(state.consecutiveFailures, 'failed', 10).breakerUntil).toBe(
      10 + SYNC_BREAKER_PAUSE_MS_V1,
    );
    expect(nextBreakerV1(3, 'blocked', 10)).toEqual({ consecutiveFailures: 0, breakerUntil: null });
  });

  it('wakes at the earliest due read, lease end or breaker end', () => {
    const due = { ...pending('a'), dueAt: 500 };
    const reading = startReadingV1(pending('b'), 'l', 100);
    expect(nextWakeV1([due, reading], null, 0)).toBe(500);
    expect(nextWakeV1([], 300, 0)).toBe(300);
    expect(nextWakeV1([], null, 0)).toBeNull();
  });

  it('wakes only for what may start: not before the breaker ends, never for a removed file (audit BUG-012)', () => {
    const now = 1_000_000;
    const overdue = { ...pending('a'), dueAt: now - 60_000 };
    const breakerUntil = now + 14 * 60_000;
    expect(filesToStartV1([overdue], now, on, breakerUntil)).toEqual([]);
    expect(nextWakeV1([overdue], breakerUntil, now)).toBe(breakerUntil);
    // A read still running keeps its lease end even while tripped.
    const reading = startReadingV1(pending('b'), 'l', now);
    expect(nextWakeV1([overdue, reading], breakerUntil, now)).toBe(now + SYNC_LEASE_MS_V1);
    const removed = { ...overdue, removed: true };
    expect(filesToStartV1([removed], now, on, null)).toEqual([]);
    expect(nextWakeV1([removed], null, now)).toBeNull();
    // Once the breaker is over, the overdue read wakes it at once.
    expect(nextWakeV1([overdue], now - 1, now)).toBe(now);
  });

  it('a Relação left ignored inside a folder is read again only when it comes through another source (audit DES-020)', () => {
    const folder = { itemId: 'folder', year: 2026 };
    const ignored: SyncFileV1 = {
      ...pending('r'),
      state: 'idle',
      dueAt: null,
      processedHash: 'h-r',
      lastOutcome: 'ignored',
      sourceId: 'folder',
      year: 2026,
    };
    expect(placeFileV1(ignored, folder, 10)).toBe(ignored);
    expect(placeFileV1(ignored, { itemId: 'r', year: 2026 }, 10)).toMatchObject({
      state: 'pending',
      processedHash: null,
      sourceId: 'r',
    });
    expect(placeFileV1(ignored, { itemId: 'folder', year: 2027 }, 10)).toMatchObject({
      state: 'pending',
      year: 2027,
    });
  });
});

describe('10 s poll while someone edits (owner decision 15/11/2026)', () => {
  const at = (iso: string) => Date.parse(iso);
  it('lasts 25 min after a save on school days and 10 min otherwise; the safety delta is 15 min or 1 h', () => {
    const now = at('2026-11-16T12:00:00-03:00');
    expect(schoolDayOfV1(at('2026-11-17T01:00:00Z'))).toBe('2026-11-16');
    const day = pollWindowV1('2026-11-16', { schoolDay: true, source: 'calendar' }, now);
    expect(editPollUntilV1(day, now)).toBe(now + 25 * 60_000);
    expect(safetyDeltaIntervalMsV1(day)).toBe(15 * 60_000);
    const holiday = pollWindowV1('2026-11-16', { schoolDay: false, source: 'calendar' }, now);
    expect(editPollUntilV1(holiday, now)).toBe(now + 10 * 60_000);
    expect(safetyDeltaIntervalMsV1(holiday)).toBe(60 * 60_000);
    expect(day.retryAfter).toBeNull();
  });
  it('without the Portal answer, weekdays and asks again within the hour', () => {
    const now = at('2026-11-15T12:00:00-03:00');
    const sunday = pollWindowV1('2026-11-15', null, now);
    expect(sunday).toMatchObject({
      schoolDay: false,
      source: 'weekday-fallback',
      retryAfter: now + 3_600_000,
    });
    expect(pollWindowV1('2026-11-16', null, now)).toMatchObject({ schoolDay: true });
  });
});

describe('e-mail when the OneDrive stops being read', () => {
  const hour = 60 * 60_000;
  const base = { paused: false, hasSources: true, lastDeltaAt: 0, noticedAt: null, now: 0 };

  it('reports once after 6 hours without a successful look, never before', () => {
    expect(syncStaleNoticeV1({ ...base, now: SYNC_STALE_NOTICE_MS_V1 })).toBeNull();
    expect(syncStaleNoticeV1({ ...base, now: SYNC_STALE_NOTICE_MS_V1 + 1 })).toBe('stale');
    // Already reported: no repeat while it lasts.
    expect(syncStaleNoticeV1({ ...base, noticedAt: 7 * hour, now: 30 * hour })).toBeNull();
  });

  it('reports the return once, only when the OneDrive was read after the notice', () => {
    expect(
      syncStaleNoticeV1({ ...base, lastDeltaAt: 8 * hour, noticedAt: 7 * hour, now: 8 * hour }),
    ).toBe('back');
    expect(
      syncStaleNoticeV1({ ...base, lastDeltaAt: 0, noticedAt: 7 * hour, now: 7 * hour }),
    ).toBeNull();
  });

  it('says nothing when the operator paused it, chose no source, or it never read', () => {
    const late = { ...base, now: 30 * hour };
    expect(syncStaleNoticeV1({ ...late, paused: true })).toBeNull();
    expect(syncStaleNoticeV1({ ...late, hasSources: false })).toBeNull();
    expect(syncStaleNoticeV1({ ...late, lastDeltaAt: null })).toBeNull();
  });

  it('6 hours is beyond the slowest safety look, so a quiet holiday is never reported', () => {
    const holiday = { schoolDay: false } as Parameters<typeof safetyDeltaIntervalMsV1>[0];
    expect(SYNC_STALE_NOTICE_MS_V1).toBeGreaterThan(3 * safetyDeltaIntervalMsV1(holiday));
  });
});

describe('a file out of its folder has its Auditoria findings cleared (BN-DEC-072)', () => {
  const removed = (extra: Partial<SyncFileV1> = {}): SyncFileV1 => ({
    ...observeFileV1(null, seen('x'), 0)!,
    removed: true,
    removedAt: 0,
    state: 'idle',
    dueAt: null,
    auditClear: true,
    lastReadAt: 0,
    ...extra,
  });
  const cleared: ReadResultV1 = {
    outcome: 'no-changes',
    code: 'AUDIT-CLEARED',
    readHash: null,
    readMs: 1,
    savedToWrittenMs: null,
    cleared: true,
  };

  it('starts a clear for a removed file, never a read of it otherwise', () => {
    expect(filesToStartV1([removed()], 10, on, null).map((file) => file.id)).toEqual(['x']);
    expect(filesToStartV1([removed({ auditClear: false })], 10, on, null)).toEqual([]);
    expect(filesToStartV1([removed({ dueAt: 20 })], 10, on, null)).toEqual([]);
  });

  it('is done once cleared, and tried again a while after a failure', () => {
    const reading = startReadingV1(removed(), 'L', 0);
    expect(finishReadingV1(reading, 'L', cleared, 5)).toMatchObject({
      auditClear: false,
      state: 'idle',
      dueAt: null,
    });
    const failed = finishReadingV1(
      reading,
      'L',
      { ...cleared, outcome: 'failed', code: 'DATABASE-WRITE', cleared: undefined },
      5,
    )!;
    expect(failed).toMatchObject({ auditClear: true, state: 'idle' });
    expect(failed.dueAt).toBeGreaterThan(5);
    // A read that was running when it left does not count as the clear: it follows a minute later.
    const running = finishReadingV1(
      reading,
      'L',
      { ...cleared, outcome: 'applied', code: null, cleared: undefined },
      5,
    )!;
    expect(running).toMatchObject({ auditClear: true, dueAt: 5 + 60_000, attempts: 1 });
  });

  it('never clears in a loop: a reader that does not answer with the clear waits longer each time', () => {
    const other = { ...cleared, outcome: 'unreadable' as const, code: null, cleared: undefined };
    let file = removed();
    const waits: number[] = [];
    for (let at = 0; at < 4; at += 1) {
      file = finishReadingV1(startReadingV1(file, 'L', at), 'L', other, at)!;
      waits.push(file.dueAt! - at);
    }
    expect(waits).toEqual([60_000, 300_000, 900_000, 900_000]);
    expect(file.auditClear).toBe(true);
  });

  it('forgets the clear when the file comes back to its folder (its read writes the findings again)', () => {
    const back = observeFileV1(removed(), seen('x', 'h-new'), 10)!;
    expect(back).toMatchObject({ removed: false, auditClear: false, state: 'pending' });
  });

  it('wakes the coordinator for the clear and keeps the record until it is done', () => {
    expect(nextWakeV1([removed({ dueAt: 50 })], null, 10)).toBe(50);
    const old = removed({ removedAt: 0 });
    expect(removedFileExpiredV1(old, REMOVED_FILE_KEPT_MS_V1 + 1)).toBe(false);
    expect(removedFileExpiredV1({ ...old, auditClear: false }, REMOVED_FILE_KEPT_MS_V1 + 1)).toBe(
      true,
    );
  });
});

describe('read again keeping what was written (BN-DEC-072)', () => {
  it('reads soon without forgetting the memory, and repeats a read in progress', () => {
    const memory = { audit: 'a', offers: { k: 'v' } };
    const idle = { ...observeFileV1(null, seen('x'), 0)!, state: 'idle' as const, memory };
    expect(readAgainKeepingMemoryV1(idle, 7)).toMatchObject({
      state: 'pending',
      dueAt: 7,
      processedHash: null,
      memory,
    });
    expect(readAgainKeepingMemoryV1(startReadingV1(idle, 'L', 0), 7)).toMatchObject({
      state: 'reading',
      dirty: true,
      memory,
    });
    expect(readAgainKeepingMemoryV1({ ...idle, removed: true }, 7)).toMatchObject({
      state: 'idle',
    });
  });

  it('keeps when a file was created, and starts a new one with nothing owned', () => {
    const fresh = observeFileV1(
      null,
      seen('x', 'h', { createdAt: '2026-01-02T00:00:00.000Z' }),
      0,
    )!;
    expect(fresh).toMatchObject({ createdAt: '2026-01-02T00:00:00.000Z', owns: {} });
    const again = observeFileV1(fresh, seen('x', 'h2'), 1)!;
    expect(again.createdAt).toBe('2026-01-02T00:00:00.000Z');
  });
});
