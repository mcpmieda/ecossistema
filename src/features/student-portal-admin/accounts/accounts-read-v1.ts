import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useLiveRefreshV1 } from '../../../shared/live-data/use-live-refresh-v1';
import { useRetryReadyV1 } from '../shared/use-retry-ready-v1';
import {
  createLatestPortalRequestV1,
  loadErrorV1,
  type PortalLoadStateV1,
} from '../../student-portal/shared/latest-request-v1';

/** Owning views remain keyed by filters/scope/identity. Background reads never reuse another
 * context's data. Pure reads only; previews and writes must not use this hook.
 */
export function useAccountsReadV1<T>(
  load: (signal: AbortSignal) => Promise<T>,
  active = true,
  intervalMs?: number,
) {
  const [result, setResult] = useState<{ load: typeof load; state: PortalLoadStateV1<T> }>({
    load,
    state: { state: 'idle' },
  });
  const deadline = useRef(0);
  const state: PortalLoadStateV1<T> = result.load === load ? result.state : { state: 'loading' };
  const reader = useMemo(
    () =>
      createLatestPortalRequestV1<T>((next) => {
        const error = loadErrorV1(next);
        deadline.current = error
          ? Date.now() + Math.max(5, error.retryAfterSeconds ?? 0) * 1000
          : 0;
        const show = () => setResult({ load, state: next });
        // A table takes two passes to be drawn: an answer comes in one go, or its table would show
        // empty for a moment and pull up what is under it.
        if (next.state === 'ready' && next.refreshing === undefined) flushSync(show);
        else show();
      }),
    [load],
  );
  useEffect(() => {
    deadline.current = 0;
    void reader.run(load);
    return () => reader.clear();
  }, [reader, load]);
  const retryReady = useRetryReadyV1(loadErrorV1(state) ? deadline.current : 0);
  // An automatic read (the window came back, a failure retry) shows nothing; only a change is drawn.
  useLiveRefreshV1(() => reader.run(load, { background: true, silent: true }), {
    active,
    intervalMs,
    canRefresh: () =>
      Date.now() >= deadline.current &&
      (state.state === 'idle' ||
        (state.state === 'ready' && !state.refreshing) ||
        (state.state === 'error' &&
          ['network-error', 'unavailable', 'rate-limited'].includes(state.error.state))),
  });
  return {
    state,
    refreshing: state.state === 'ready' && Boolean(state.refreshing),
    refreshError: state.state === 'ready' ? state.refreshError : undefined,
    canReload: state.state !== 'loading' && retryReady,
    reload: () => {
      if (Date.now() >= deadline.current)
        void reader.run(load, { background: state.state === 'ready' });
    },
    /** After this view's own confirmed write: neither a failed read's wait nor a background read
     * sent before the write may drop it. */
    reloadNow: () => {
      reader.cancel();
      void reader.run(load, { background: state.state === 'ready' });
    },
    clear: reader.clear,
  };
}
