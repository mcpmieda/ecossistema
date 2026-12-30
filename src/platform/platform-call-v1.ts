import { forgetPasswordV1 } from './password-kept-v1';

/**
 * One call to an API of the Centro that answers `{ state: 'ok', ... }` or the state it refused with.
 * `session-ended`: the Centro's sign-in ended (401), so only signing in again helps.
 */
export async function callPlatformV1(
  path: string,
  call: object,
  signal?: AbortSignal,
): Promise<{ ok: true; body: unknown } | { ok: false; state: unknown }> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contractVersion: 1, ...call }),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    return { ok: false, state: 'unavailable' };
  }
  if (response.status === 401) return { ok: false, state: 'session-ended' };
  const body = (await response.json().catch(() => null)) as { state?: unknown } | null;
  if (body?.state === 'sign-in-required') forgetPasswordV1();
  return response.ok && body?.state === 'ok'
    ? { ok: true, body }
    : { ok: false, state: body?.state };
}

/** A refusal known by its text on screen; any other is told as unavailable. */
export const knownRefusalV1 = <S extends string>(
  texts: Readonly<Record<S | 'unavailable', string>>,
  state: unknown,
): S | 'unavailable' =>
  typeof state === 'string' && Object.hasOwn(texts, state) ? (state as S) : 'unavailable';

/**
 * How something that left for Microsoft ended: read once from the address the browser came back to
 * (`#/configuracoes?<param>=`), then removed.
 */
export function takeReturnV1<R extends string>(param: string, results: readonly R[]): R | null {
  const query = new URLSearchParams(window.location.hash.split('?')[1] ?? '');
  const result = results.find((known) => known === query.get(param));
  if (!result) return null;
  query.delete(param);
  const rest = query.toString();
  const search = rest ? `?${rest}` : '';
  window.history.replaceState(
    window.history.state,
    '',
    `${window.location.pathname}${window.location.search}#/configuracoes${search}`,
  );
  // replaceState does not tell the app the address changed, and it would remember the old one.
  setTimeout(() => window.dispatchEvent(new HashChangeEvent('hashchange')), 0);
  return result;
}
