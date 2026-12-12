import { useEffect, useRef } from 'react';
import { subscribeLiveRefreshV1, type LiveRefreshSubscriptionV1 } from './live-refresh-v1';
import { useLiveRefreshScopeV1 } from './live-refresh-scope-v1';

/** Readers own scope, authorization, cancellation and dirty fields. Pausing a workspace
 * retains its subscription/cooldown and does not interrupt any write or destroy its state.
 */
export function useLiveRefreshV1(
  refresh: () => void | Promise<unknown>,
  options: {
    enabled?: boolean;
    /** Retains cooldown while a mounted consumer is temporarily hidden. */
    active?: boolean;
    canRefresh?: () => boolean;
    /** First wait after a failed read; it doubles at each failure in a row. */
    intervalMs?: number;
  } = {},
) {
  const scopeActive = useLiveRefreshScopeV1();
  const active = scopeActive && options.active !== false;
  const current = useRef({ refresh, canRefresh: options.canRefresh, active });
  const subscription = useRef<LiveRefreshSubscriptionV1 | null>(null);
  useEffect(() => {
    current.current = { refresh, canRefresh: options.canRefresh, active };
  });
  // Runs before installing a new subscription: readers that already re-fetch on enable
  // do not receive another initial request. Retained hidden readers resume through the clock.
  useEffect(() => {
    subscription.current?.resume();
  }, [active]);
  const enabled = options.enabled !== false;
  const interval = options.intervalMs;
  useEffect(() => {
    if (!enabled) return;
    const control = subscribeLiveRefreshV1({
      intervalMs: interval,
      refresh: () => current.current.refresh(),
      canRefresh: () => current.current.canRefresh?.() ?? true,
      isActive: () => current.current.active,
    });
    subscription.current = control;
    return () => {
      if (subscription.current === control) subscription.current = null;
      control();
    };
  }, [enabled, interval]);
}
