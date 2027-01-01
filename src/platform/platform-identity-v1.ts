import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { z } from 'zod';
import { PLATFORM_CAPABILITIES, type PlatformCapability } from '../../shared/platform-contract';

export type PlatformIdentityV1 = {
  authenticated: boolean;
  name?: string;
  roles?: string[];
  capabilities?: PlatformCapability[];
  identityKey?: string;
  expiresAt?: string;
};
const identityResponse = z.discriminatedUnion('authenticated', [
  z.object({ authenticated: z.literal(false) }),
  z.object({
    authenticated: z.literal(true),
    name: z.string().optional(),
    roles: z.array(z.string()).optional(),
    capabilities: z.array(z.enum(PLATFORM_CAPABILITIES)),
    identityKey: z.string().min(1).max(160).optional(),
    expiresAt: z.iso.datetime({ offset: true }).optional(),
  }),
]);
const FORBIDDEN = Symbol('identity-forbidden');
/** How long before the known end of the session the server is asked again. */
const ASK_BEFORE_END_MS_V1 = 30_000;
/** How often it is asked with the Centro on screen: whoever lost the account does not go on looking. */
const ASK_ON_SCREEN_EVERY_MS_V1 = 30_000;
const isCurrent = (identity: PlatformIdentityV1 | null) =>
  identity?.authenticated === true &&
  (identity.expiresAt === undefined || Date.parse(identity.expiresAt) > Date.now());

/** The last identity the server confirmed in this tab, so a reload opens the Centro at once and
 * asks /api/me behind it. Kept in the tab only, like its views: a new tab, or the next person at a
 * shared computer, waits for the server. Only what the screen shows and opens with (name, roles,
 * capabilities, the end of the session): the server still authorizes every reading, and whatever
 * takes the identity off the screen (a refused session, an anonymous answer, a sign-out) erases it. */
const KEPT_KEY_V1 = 'platform-identity-v1';
function keptIdentityV1(): PlatformIdentityV1 | null {
  try {
    const stored = window.sessionStorage.getItem(KEPT_KEY_V1);
    const parsed = stored === null ? null : identityResponse.safeParse(JSON.parse(stored));
    return parsed?.success && isCurrent(parsed.data) ? parsed.data : null;
  } catch {
    // Blocked storage or a malformed entry: the Centro waits for /api/me, as on a first visit.
    return null;
  }
}
function keepIdentityV1(identity: PlatformIdentityV1 | null) {
  try {
    if (identity?.authenticated)
      window.sessionStorage.setItem(KEPT_KEY_V1, JSON.stringify(identity));
    else window.sessionStorage.removeItem(KEPT_KEY_V1);
  } catch {
    // Without storage the next opening simply waits for /api/me.
  }
}
/** Erases the kept identity: the person signs out. */
export const forgetIdentityV1 = () => keepIdentityV1(null);

/** Existing /api/me identity, not a new session or permission system. The last confirmed identity
 * opens the Centro while /api/me is asked; background failure preserves only an unexpired
 * identity; confirmed denial clears it.
 */
export function usePlatformIdentityV1() {
  const [identity, setIdentity] = useState<PlatformIdentityV1 | null>(keptIdentityV1);
  const [accessError, setAccessError] = useState(false);
  const known = useRef<PlatformIdentityV1 | null>(identity);
  const active = useRef<AbortController | null>(null);
  const generation = useRef(0);
  const lastAt = useRef(-Infinity);
  const mounted = useRef(false);
  const stop = useCallback(() => {
    generation.current++;
    active.current?.abort();
    active.current = null;
  }, []);
  const refresh = useCallback(
    async (force = false) => {
      if (!mounted.current || (!force && (active.current || Date.now() - lastAt.current < 10_000)))
        return;
      stop();
      lastAt.current = Date.now();
      const current = generation.current;
      const controller = new AbortController();
      active.current = controller;
      // It ends with the caller's too. By hand: AbortSignal.any only exists from Safari 17.4, and without it
      // the Centro never opened on an older iPhone.
      const ending = new AbortController();
      const { signal } = ending;
      const deadline = setTimeout(() => ending.abort(), 15_000);
      controller.signal.addEventListener('abort', () => ending.abort(), { once: true });
      if (!isCurrent(known.current)) {
        known.current = null;
        setIdentity(null);
      }
      setAccessError(false);
      let onAbort: (() => void) | undefined;
      try {
        // Race the complete body read too, even if a mock/transport ignores cancellation.
        const result = await Promise.race([
          (async () => {
            const response = await fetch('/api/me', {
              credentials: 'same-origin',
              cache: 'no-store',
              redirect: 'error',
              signal,
            });
            signal.throwIfAborted();
            if (response.status === 401) return { authenticated: false } as const;
            if (response.status === 403) throw FORBIDDEN;
            if (!response.ok) throw new Error('identity-unavailable');
            return identityResponse.parse(await response.json());
          })(),
          new Promise<never>((_resolve, reject) => {
            onAbort = () => reject(new DOMException('Identity read cancelled', 'AbortError'));
            signal.addEventListener('abort', onAbort, { once: true });
            if (signal.aborted) onAbort();
          }),
        ]);
        signal.throwIfAborted();
        if (!mounted.current || current !== generation.current) return;
        if (result.authenticated && result.expiresAt && Date.parse(result.expiresAt) <= Date.now())
          throw FORBIDDEN;
        keepIdentityV1(result);
        // The same identity keeps the object already shown, so the Centro does not render again.
        if (JSON.stringify(known.current) === JSON.stringify(result)) return;
        known.current = result;
        setIdentity(result);
      } catch (error) {
        if (controller.signal.aborted || !mounted.current || current !== generation.current) return;
        if (error === FORBIDDEN || !isCurrent(known.current)) {
          forgetIdentityV1();
          known.current = null;
          setIdentity(null);
          setAccessError(true);
        }
      } finally {
        clearTimeout(deadline);
        if (onAbort) signal.removeEventListener('abort', onAbort);
        if (active.current === controller) active.current = null;
      }
    },
    [stop],
  );
  useEffect(() => {
    mounted.current = true;
    const focus = () => {
      if (document.visibilityState !== 'hidden' && navigator.onLine !== false) void refresh();
    };
    let hidden = false;
    const hide = () => {
      hidden = true;
      stop();
      known.current = null;
      flushSync(() => {
        setIdentity(null);
        setAccessError(false);
      });
    };
    // The ordinary pageshow of the first load must not ask again: it cancelled the first /api/me,
    // and a cancelled request is what made the second one fail on a cold server (shared-flight-v1).
    const show = (event: PageTransitionEvent) => {
      if (!hidden && !event.persisted) return;
      hidden = false;
      if (document.visibilityState !== 'hidden') void refresh(true);
    };
    window.addEventListener('focus', focus);
    window.addEventListener('online', focus);
    window.addEventListener('pagehide', hide);
    window.addEventListener('pageshow', show);
    document.addEventListener('visibilitychange', focus);
    const onScreen = setInterval(focus, ASK_ON_SCREEN_EVERY_MS_V1);
    void refresh(true);
    return () => {
      mounted.current = false;
      stop();
      clearInterval(onScreen);
      window.removeEventListener('focus', focus);
      window.removeEventListener('online', focus);
      window.removeEventListener('pagehide', hide);
      window.removeEventListener('pageshow', show);
      document.removeEventListener('visibilitychange', focus);
    };
  }, [refresh, stop]);
  // A little before the known end the server is asked again: a session made longer meanwhile (in
  // Configurações, in this tab or another) moves the end and the Centro stays on screen; the end
  // itself still takes it away.
  useEffect(() => {
    if (!identity?.authenticated || !identity.expiresAt) return;
    const end = Date.parse(identity.expiresAt);
    let timer: ReturnType<typeof setTimeout>;
    let asked = false;
    const check = () => {
      const left = end - Date.now();
      if (left <= 0) {
        void refresh(true);
        return;
      }
      if (!asked && left <= ASK_BEFORE_END_MS_V1) {
        asked = true;
        // One already on its way answers it: asking again would cancel it.
        if (!active.current) void refresh(true);
      }
      const next = asked ? left : left - ASK_BEFORE_END_MS_V1;
      timer = setTimeout(check, Math.min(next, 2147483647));
    };
    check();
    return () => clearTimeout(timer);
  }, [identity, refresh]);
  const recheck = useCallback(() => {
    void refresh(true);
  }, [refresh]);
  return { identity, accessError, retry: recheck, recheck };
}
