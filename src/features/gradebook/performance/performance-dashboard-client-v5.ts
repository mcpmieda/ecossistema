import {
  performanceDashboardRequestSchemaV5,
  performanceDashboardResponseSchemaV5,
  performanceDashboardMatchesV5,
  type PerformanceDashboardRequestV5,
  type PerformanceDashboardResponseV5,
} from '../../../../shared/gradebook-contracts/performance/performance-dashboard-v5';
import { postPerformanceReadV1 } from './performance-read-deadline-v1';

export async function requestPerformanceDashboardV5(
  request: PerformanceDashboardRequestV5,
  signal?: AbortSignal,
): Promise<PerformanceDashboardResponseV5> {
  if (!performanceDashboardRequestSchemaV5.safeParse(request).success)
    return { transportVersion: 5, state: 'invalid-request' };
  return postPerformanceReadV1<PerformanceDashboardResponseV5>(
    request,
    (input) => {
      const parsed = performanceDashboardResponseSchemaV5.safeParse(input);
      return parsed.success && performanceDashboardMatchesV5(request, parsed.data)
        ? parsed.data
        : null;
    },
    (state) => ({ transportVersion: 5, state }),
    signal,
  );
}
