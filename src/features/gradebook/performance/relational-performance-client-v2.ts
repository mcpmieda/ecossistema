import {
  performanceRequestSchemaV2,
  performanceResponseSchemaV2,
  performanceResponseMatchesV2,
  type PerformanceRequestV2,
  type PerformanceResponseV2,
} from '../../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { postPerformanceReadV1 } from './performance-read-deadline-v1';

export async function requestRelationalPerformanceV2(
  request: PerformanceRequestV2,
  signal?: AbortSignal,
): Promise<PerformanceResponseV2> {
  if (!performanceRequestSchemaV2.safeParse(request).success)
    return { transportVersion: 2, state: 'invalid-request' };
  return postPerformanceReadV1<PerformanceResponseV2>(
    request,
    (input) => {
      const parsed = performanceResponseSchemaV2.safeParse(input);
      return parsed.success && performanceResponseMatchesV2(request, parsed.data)
        ? parsed.data
        : null;
    },
    (state) => ({ transportVersion: 2, state }),
    signal,
  );
}
