import { useCallback, useState, useSyncExternalStore } from 'react';
import {
  RECONCILIATION_PENDING_CAP_V1,
  type ReconciliationResponseV1,
} from '../../shared/student-identity/reconciliation-v1';
import {
  createReconciliationClientV1,
  reconciliationYearV1,
  type ReconciliationClientV1,
} from '../features/student-portal-admin/shared/reconciliation-client-v1';
import { bancoYearV1, useBancoYearV1 } from './banco-year-v1';
import { useSideColumnReaderV1 } from './sidebar-health-v1';

const READ_AFTER_VISIT_MS_V1 = 30_000;

type PendingV1 = Extract<ReconciliationResponseV1, { operation: 'pending-count' }>;
type LaterV1 = NonNullable<PendingV1['later']>;
const NO_LATER_V1: LaterV1 = [];

/**
 * How many rows wait in the Conciliação, for the count of its tab and of the Importação in the side
 * column: of the Banco's year and of the ones after it, which the page also names. One reader (the
 * side column) keeps it, and who changes it asks for it again; the others only show it.
 */
let pending: PendingV1 | null = null;
const listeners = new Set<() => void>();

function publish(next: PendingV1 | null): void {
  if (JSON.stringify(next) === JSON.stringify(pending)) return;
  pending = next;
  for (const listener of listeners) listener();
}
const totalV1 = () =>
  pending && (pending.later ?? []).reduce((sum, year) => sum + year.pending, pending.pending);
const laterV1 = () => pending?.later ?? NO_LATER_V1;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** "50+" past the cap the server counts to; nothing for none. */
export function reconciliationPendingLabelV1(value: number | null): string | null {
  if (value === null || value === 0) return null;
  return value > RECONCILIATION_PENDING_CAP_V1
    ? `${RECONCILIATION_PENDING_CAP_V1}+`
    : String(value);
}

export function useReconciliationPendingCountV1(): number | null {
  return useSyncExternalStore(subscribe, totalV1, totalV1);
}

/** The years after the Banco's with rows to settle. */
export const useLaterPendingV1 = () => useSyncExternalStore(subscribe, laterV1, laterV1);

async function countV1(
  client: ReconciliationClientV1,
  year: number,
  signal?: AbortSignal,
): Promise<PendingV1 | null> {
  const result = await client.request(
    { contractVersion: 1, academicYear: reconciliationYearV1(year), operation: 'pending-count' },
    signal,
  );
  return result.state === 'ready' && result.operation === 'pending-count' ? result : null;
}

/** Counted again at once by who changed it: one decision may settle more than one row. */
export async function recountReconciliationPendingV1(
  client: ReconciliationClientV1,
): Promise<void> {
  const year = bancoYearV1();
  if (year === null) return;
  const next = await countV1(client, year).catch(() => null);
  // Another year has its own count, which the side column reads.
  if (year === bancoYearV1()) publish(next);
}

/** Read while the window is visible, every five minutes and again when one moves between areas
 * (at most every 30 s). */
export function useReconciliationPendingReaderV1(enabled: boolean, visit: string): void {
  const [client] = useState(() => createReconciliationClientV1({ respectRetryAfter: true }));
  const year = useBancoYearV1();
  const read = useCallback(
    async (signal: AbortSignal) => (year === null ? null : countV1(client, year, signal)),
    [client, year],
  );
  useSideColumnReaderV1(read, publish, { enabled, visit, visitGapMs: READ_AFTER_VISIT_MS_V1 });
}
