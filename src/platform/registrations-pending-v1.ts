import { useCallback, useSyncExternalStore } from 'react';
import type { PreviousCouncilClassV1 } from '../../shared/gradebook-contracts/registrations/previous-council-v1';
import { requestRegistrationsV1 } from '../features/gradebook/registrations/registrations-client-v1';
import { useSideColumnReaderV1 } from './sidebar-health-v1';

const READ_AFTER_VISIT_MS_V1 = 30_000;
/** The year the Cadastros work on, as the Conciliação's count reads it. */
const CURRENT_SCHOOL_YEAR_V1 = 2026;

/**
 * How many active students of the year still have no mark of the previous year's Conselho in
 * Cadastros, for the count of its tab: a student who joins later shows up there. The side column
 * reads it; the Cadastros publishes it again as it reads and marks.
 */
let count: number | null = null;
const listeners = new Set<() => void>();

function publish(next: number | null): void {
  if (next === count) return;
  count = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const pendingOfV1 = (classes: readonly Pick<PreviousCouncilClassV1, 'total' | 'registered'>[]) =>
  classes.reduce((sum, item) => sum + item.total - item.registered, 0);

/** The Cadastros' own classes, as it reads them and after each mark: only those of the year the
 * count is of (another year chosen in the Banco leaves it as the side column read it). */
export function publishRegistrationsPendingV1(
  year: number,
  classes: readonly Pick<PreviousCouncilClassV1, 'total' | 'registered'>[],
): void {
  if (year === CURRENT_SCHOOL_YEAR_V1) publish(pendingOfV1(classes));
}

/** Nothing for none. */
export function registrationsPendingLabelV1(value: number | null): string | null {
  if (value === null || value === 0) return null;
  return value > 999 ? '999+' : String(value);
}

export function useRegistrationsPendingCountV1(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => count,
    () => count,
  );
}

/** Read while the window is visible, every five minutes and again when one moves between areas
 * (at most every 30 s). */
export function useRegistrationsPendingReaderV1(enabled: boolean, visit: string): void {
  const read = useCallback(async (signal: AbortSignal) => {
    const response = await requestRegistrationsV1(
      { contractVersion: 1, operation: 'classes', year: CURRENT_SCHOOL_YEAR_V1 },
      signal,
    );
    return response.state === 'ready' && response.operation === 'classes'
      ? pendingOfV1(response.classes)
      : null;
  }, []);
  useSideColumnReaderV1(read, publish, { enabled, visit, visitGapMs: READ_AFTER_VISIT_MS_V1 });
}
