import { healthDeadlineV1 } from '../../../../shared/health-io-v1';

/** A client deadline for read-only performance requests, including their response body.
 * It releases the UI and aborts fetch; it is not a server-side SQL cancellation guarantee.
 * Never wrap imports, saves or publication commands with this helper.
 */
export const PERFORMANCE_READ_TIMEOUT_V1 = 30_000;
const PERFORMANCE_READ_MAX_CHARS_V1 = 2_000_000;

/** The one transport of the performance reads (V2, V5, V6): no-store, 2 MB cap, 401/403 as
 * not-authorized; `parse` validates the schema and the request/response match. */
export function postPerformanceReadV1<T extends { readonly state: string }>(
  body: unknown,
  parse: (input: unknown) => T | null,
  failure: (state: 'not-authorized' | 'unavailable') => T,
  signal?: AbortSignal,
): Promise<T> {
  return withPerformanceReadDeadlineV1<T>(async (readSignal) => {
    const response = await fetch('/api/gradebook/performance', {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      signal: readSignal,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
    if (response.status === 401 || response.status === 403) return failure('not-authorized');
    if (Number(response.headers.get('content-length')) > PERFORMANCE_READ_MAX_CHARS_V1)
      return failure('unavailable');
    const text = await response.text();
    if (text.length > PERFORMANCE_READ_MAX_CHARS_V1) return failure('unavailable');
    let input: unknown;
    try {
      input = JSON.parse(text);
    } catch {
      return failure('unavailable');
    }
    const value = parse(input);
    if (!value || (!response.ok && value.state === 'ready')) return failure('unavailable');
    return value;
  }, signal);
}

export async function withPerformanceReadDeadlineV1<T>(
  read: (signal: AbortSignal) => Promise<T>,
  parent?: AbortSignal,
): Promise<T> {
  return healthDeadlineV1(
    read,
    PERFORMANCE_READ_TIMEOUT_V1,
    parent,
    new DOMException('A consulta excedeu o prazo de espera.', 'TimeoutError'),
  );
}
