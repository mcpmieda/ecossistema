import { useSyncExternalStore } from 'react';
import type { LockRequestViewV1 } from '../../shared/platform-lock-v1';
import type { Notice } from './groups-setting-v1';
import { LOCK_FAILURE_TEXT_V1, requestLockV1 } from './lock-client-v1';
import { useSideColumnReaderV1 } from './sidebar-health-v1';

const READ_AFTER_VISIT_MS_V1 = 30_000;

/**
 * What waits for a second person of the Secretaria, for the card of Configurações and the count of
 * the side column; and how many were approved here, so the cards below read their lists again.
 */
let kept: { requests: LockRequestViewV1[] | null; approved: number } = {
  requests: null,
  approved: 0,
};
const listeners = new Set<() => void>();
function change(next: Partial<typeof kept>): void {
  kept = { ...kept, ...next };
  for (const listener of listeners) listener();
}
function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useLockRequestsV1 = () => useSyncExternalStore(subscribe, () => kept.requests);
export const useLockApprovalsV1 = () => useSyncExternalStore(subscribe, () => kept.approved);
export const tellLockApprovedV1 = () => change({ approved: kept.approved + 1 });

const readV1 = async (signal?: AbortSignal) =>
  (await requestLockV1({ operation: 'requests' }, signal)).requests;
export const readLockRequestsV1 = async (signal?: AbortSignal) =>
  change({ requests: await readV1(signal) });

/** A read of the side column that failed leaves what was known. */
const publishV1 = (requests: LockRequestViewV1[] | null) => {
  if (requests) change({ requests });
};
/** The requests somebody else made: the ones this person may answer. Nothing for none. */
export function useLockRequestsCountV1(enabled: boolean, visit: string): number | null {
  useSideColumnReaderV1(readV1, publishV1, { enabled, visit, visitGapMs: READ_AFTER_VISIT_MS_V1 });
  return useLockRequestsV1()?.filter(({ mine }) => !mine).length || null;
}

/** When a change went to a second person: the requests are read again, and this is what to show. */
export function askedNoticeV1(error: unknown): Notice {
  if (!(error instanceof Error && 'state' in error && error.state === 'approval-requested'))
    return null;
  readLockRequestsV1().catch(() => undefined);
  return { tone: 'success', text: LOCK_FAILURE_TEXT_V1['approval-requested'] };
}
