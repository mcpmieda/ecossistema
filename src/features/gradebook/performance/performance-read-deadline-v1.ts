import { healthDeadlineV1 } from '../../../../shared/health-io-v1';

/** A client deadline for read-only performance requests, including their response body.
 * It releases the UI and aborts fetch; it is not a server-side SQL cancellation guarantee.
 * Never wrap imports, saves or publication commands with this helper.
 */
export const PERFORMANCE_READ_TIMEOUT_V1 = 30_000;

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
