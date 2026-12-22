import { useCallback, useState, useSyncExternalStore } from 'react';
import { RECONCILIATION_PENDING_CAP_V1 } from '../../shared/student-identity/reconciliation-v1';
import {
  createReconciliationClientV1,
  reconciliationYearV1,
} from '../features/student-portal-admin/shared/reconciliation-client-v1';
import { useBancoYearV1 } from './audit-pending-v1';
import { useSideColumnReaderV1 } from './sidebar-health-v1';

const READ_AFTER_VISIT_MS_V1 = 30_000;

/**
 * How many rows wait in the Conciliação, for the count of its tab and of the Importação in the side
 * column. One reader (the side column) keeps it; the tab only shows it.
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

/** "50+" past the cap the server counts to; nothing for none. */
export function reconciliationPendingLabelV1(value: number | null): string | null {
  if (value === null || value === 0) return null;
  return value > RECONCILIATION_PENDING_CAP_V1
    ? `${RECONCILIATION_PENDING_CAP_V1}+`
    : String(value);
}

export function useReconciliationPendingCountV1(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => count,
    () => count,
  );
}

/** Read while the window is visible, every five minutes and again when one moves between areas
 * (at most every 30 s). */
export function useReconciliationPendingReaderV1(enabled: boolean, visit: string): void {
  const [client] = useState(() => createReconciliationClientV1({ respectRetryAfter: true }));
  const year = useBancoYearV1();
  const read = useCallback(
    async (signal: AbortSignal) => {
      if (year === null) return null;
      const result = await client.request(
        {
          contractVersion: 1,
          academicYear: reconciliationYearV1(year),
          operation: 'pending-count',
        },
        signal,
      );
      return result.state === 'ready' && result.operation === 'pending-count'
        ? result.pending
        : null;
    },
    [client, year],
  );
  useSideColumnReaderV1(read, publish, { enabled, visit, visitGapMs: READ_AFTER_VISIT_MS_V1 });
}
