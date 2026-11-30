import {
  performanceAnalyticsRequestSchemaV6,
  performanceAnalyticsResponseSchemaV6,
  performanceAnalyticsMatchesV6,
  type PerformanceAnalyticsRequestV6,
  type PerformanceAnalyticsResponseV6,
} from '../../../../shared/gradebook-contracts/performance/performance-analytics-v6';
import { postPerformanceReadV1 } from './performance-read-deadline-v1';

export async function requestPerformanceAnalyticsV6(
  request: PerformanceAnalyticsRequestV6,
  signal?: AbortSignal,
): Promise<PerformanceAnalyticsResponseV6> {
  if (!performanceAnalyticsRequestSchemaV6.safeParse(request).success)
    return { transportVersion: 6, state: 'invalid-request' };
  return postPerformanceReadV1<PerformanceAnalyticsResponseV6>(
    request,
    (input) => {
      const parsed = performanceAnalyticsResponseSchemaV6.safeParse(input);
      return parsed.success && performanceAnalyticsMatchesV6(request, parsed.data)
        ? parsed.data
        : null;
    },
    (state) => ({ transportVersion: 6, state }),
    signal,
  );
}
