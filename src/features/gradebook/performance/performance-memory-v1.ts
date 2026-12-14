import type { PerformanceAnalyticsV6 } from '../../../../shared/gradebook-contracts/performance/performance-analytics-v6';
import type { PerformanceDashboardV5 } from '../../../../shared/gradebook-contracts/performance/performance-dashboard-v5';
import type { PerformanceReadyV2 } from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import {
  RECORDS_ACCESS_V1,
  freshV1,
  knownStampV1,
  readGradesStampV1,
  recordsChangesV1,
} from '../records/student-records-read-v1';

/*
 * The readings of the Desempenho kept in the page's memory (never in the browser's storage): a
 * class and term seen before are on screen at once, and read again only if the data changed. A
 * reading has no stamp of its own, so it is kept with what was known just before it was asked for:
 * the last stamp of the gradebook (the same tables and more; none of the attendance, which the
 * Desempenho does not read) and the changes this browser made to the Banco. A reading asked for
 * with no stamp known is not kept.
 */

/** What is known of the database just before a reading is asked for. */
type BeforeV1 = { readonly stamp: string | null; readonly changes: number };
/** Readings kept for each kind: more than a year's classes in two terms; the oldest goes first. */
const KEPT_LIMIT_V1 = 48;

/** With a stamp already read, known at once (the reading leaves in the same turn as the tap);
 * before the first one, the stamp is read first. When the last answer told nothing ("0") the
 * reading goes at once and is not kept. */
function beforeReadingV1(year: number): BeforeV1 | Promise<BeforeV1> {
  const stamp = knownStampV1(year, 'grades');
  if (stamp === null)
    return readGradesStampV1(year).then((read) => ({ stamp: read, changes: recordsChangesV1() }));
  return { stamp, changes: recordsChangesV1() };
}
/** Asks for the stamp again when the last answer told nothing, so that the next readings are kept
 * (when the person comes back to the window). */
export function askStampAgainV1(year: number): void {
  if (knownStampV1(year, 'grades') === '0') void readGradesStampV1(year);
}

export function createStampedMemoryV1<T>() {
  const kept = new Map<string, { readonly before: BeforeV1; readonly value: T }>();
  return {
    get: (key: string): T | undefined => kept.get(key)?.value,
    /** Keeps the reading asked for when `before` was what was known. */
    keep(key: string, before: BeforeV1, value: T): void {
      kept.delete(key);
      if (before.stamp === null || before.stamp === '0') return;
      kept.set(key, { before, value });
      const oldest = kept.size > KEPT_LIMIT_V1 ? kept.keys().next() : null;
      if (oldest && !oldest.done) kept.delete(oldest.value);
    },
    /** Whether what is kept under the key is still what the database has: the stamp of now is the
     * one it was kept with, and this browser changed nothing since. */
    async current(year: number, key: string): Promise<boolean> {
      const stamp = await readGradesStampV1(year);
      const entry = kept.get(key);
      return (
        entry?.before.stamp != null &&
        entry.before.changes === recordsChangesV1() &&
        freshV1(entry.before.stamp, stamp)
      );
    },
    /** What is kept under the key goes: the server no longer gives that reading. */
    drop(key: string): void {
      kept.delete(key);
    },
    forget: (): void => kept.clear(),
  };
}

type StampedMemoryV1<T> = ReturnType<typeof createStampedMemoryV1<T>>;
type ReadyV1 = { readonly state: 'ready' };
const isReadyV1 = <Ready extends ReadyV1>(response: {
  readonly state: string;
}): response is Ready => response.state === 'ready';

/**
 * A reading through the page's memory. With `remembered` (what the memory has is already on
 * screen) nothing is read while it is still current: the answer is 'current'. Otherwise the
 * reading is made, and kept when it comes ready; an answer that is not ready, unless the server
 * was only unavailable, takes what was kept away. 'dropped' when `alive` says, at any step, that
 * the reading is no longer wanted.
 */
export async function readThroughV1<
  Ready extends ReadyV1,
  Failure extends { readonly state: string },
>(
  memory: StampedMemoryV1<Ready>,
  {
    year,
    key,
    remembered,
  }: { readonly year: number; readonly key: string; readonly remembered: boolean },
  alive: () => boolean,
  read: () => Promise<Ready | Failure>,
): Promise<Ready | Failure | 'current' | 'dropped'> {
  const current = remembered && (await memory.current(year, key));
  if (!alive()) return 'dropped';
  if (current) return 'current';
  const known = beforeReadingV1(year);
  const before = known instanceof Promise ? await known : known;
  if (!alive()) return 'dropped';
  const response = await read();
  if (!alive()) return 'dropped';
  if (isReadyV1<Ready>(response)) memory.keep(key, before, response);
  else if (response.state !== 'unavailable') memory.drop(key);
  return response;
}

export const DASHBOARDS_V1 = createStampedMemoryV1<PerformanceDashboardV5>();
export const ANALYTICS_V1 = createStampedMemoryV1<PerformanceAnalyticsV6>();
/** The detail of a student or of one of its marks, as the panel opened it. */
export const DETAILS_V1 = createStampedMemoryV1<PerformanceReadyV2>();
/** Nothing of the Desempenho kept any more: the server refused a reading (the access was lost). */
export function forgetPerformanceV1(): void {
  DASHBOARDS_V1.forget();
  ANALYTICS_V1.forget();
  DETAILS_V1.forget();
}
// The Ficha's route refusing a reading (the stamp included) is the same access lost.
RECORDS_ACCESS_V1.subscribe(() => {
  if (RECORDS_ACCESS_V1.refused()) forgetPerformanceV1();
});
