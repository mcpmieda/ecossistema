import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { listGradebookImportDiagnosticsAuditV1 } from '../features/gradebook/import/import-diagnostics-client-v1';
import { useLiveRefreshV1 } from '../shared/live-data/use-live-refresh-v1';

/**
 * The count beside the Auditoria tab (and in the Importação's sum in the side column): the current
 * problems of the Banco's year, the same number the Auditoria lists. The Auditoria publishes its own
 * count when it reads; the side column reads it otherwise (on moving between areas or coming back
 * to the window, at most every 30 s; on a change of the Banco; and every five minutes while visible).
 */
type AuditPendingStateV1 = { readonly year: number | null; readonly count: number | null };

const READ_EVERY_MS_V1 = 5 * 60_000;
const READ_AFTER_VISIT_MS_V1 = 30_000;
/** The year the Conciliação and the Portal work on. */
const CURRENT_SCHOOL_YEAR_V1 = 2026;
let state: AuditPendingStateV1 = { year: null, count: null };
const listeners = new Set<() => void>();

function setState(next: AuditPendingStateV1): void {
  if (next.year === state.year && next.count === state.count) return;
  state = next;
  for (const listener of listeners) listener();
}

/** The Banco's year was chosen: the count of another year is no longer shown. */
export function publishAuditYearV1(year: number | null): void {
  if (year !== state.year) setState({ year, count: null });
}

/** The Auditoria (or an import that recorded problems) knows the exact count for the year. */
export function publishAuditPendingV1(year: number, count: number): void {
  if (year === state.year || state.year === null) setState({ year, count });
}

export function auditPendingLabelV1(count: number | null): string | null {
  if (count === null || count === 0) return null;
  return count > 999 ? '999+' : String(count);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAuditPendingCountV1(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => state.count,
    () => state.count,
  );
}

/** Before the Banco has chosen its year (another area opened first), the current school year. */
const readYear = () => state.year ?? CURRENT_SCHOOL_YEAR_V1;

/**
 * The one reader, kept by the side column. Only the year read is followed: the first count of the
 * current year does not read it again (DES-042).
 */
export function useAuditPendingReaderV1(enabled: boolean, visit: string): void {
  const year = useSyncExternalStore(subscribe, readYear, readYear);
  const active = useRef<AbortController | null>(null);
  const last = useRef<{ at: number; year: number } | null>(null);
  /** `gap`: no new read of the same year within it; a change of the Banco and the clock ask none. */
  const read = useCallback(
    async (gap = 0) => {
      const year = readYear();
      if (!enabled || document.visibilityState === 'hidden' || active.current) return;
      if (last.current?.year === year && Date.now() - last.current.at < gap) return;
      const controller = new AbortController();
      active.current = controller;
      try {
        const response = await listGradebookImportDiagnosticsAuditV1(
          { academicYear: year, limit: 1 },
          controller.signal,
        );
        last.current = { at: Date.now(), year };
        if (response.state === 'ready' && response.total !== undefined)
          publishAuditPendingV1(year, response.total);
      } catch {
        // Only a read that ended counts as done: one cut short by a move is read again at once.
        // The count stays as it was; the Auditoria itself shows a failed read.
        if (!controller.signal.aborted) last.current = { at: Date.now(), year };
      } finally {
        if (active.current === controller) active.current = null;
      }
    },
    [enabled],
  );

  useEffect(() => {
    if (!enabled) return undefined;
    void read(READ_AFTER_VISIT_MS_V1);
    const timer = window.setInterval(() => void read(), READ_EVERY_MS_V1);
    const visible = () => void read(READ_AFTER_VISIT_MS_V1);
    document.addEventListener('visibilitychange', visible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', visible);
      active.current?.abort();
      active.current = null;
    };
  }, [enabled, read, visit, year]);

  useLiveRefreshV1(read, { domains: ['gradebook'], enabled });
}
