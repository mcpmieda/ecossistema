import {
  YEAR_RESET_CONTRACT_VERSION_V1,
  yearResetRequestSchemaV1,
  yearResetResponseSchemaV1,
  type YearResetRequestV1,
  type YearResetResponseV1,
} from '../../../../shared/gradebook-contracts/settings/year-reset-contract-v1';
import { notifyLiveChangeV1 } from '../../../shared/live-data/live-refresh-v1';

const ENDPOINT = '/api/gradebook/year-reset';

function fallback(state: 'not-authorized' | 'unavailable'): YearResetResponseV1 {
  return { contractVersion: YEAR_RESET_CONTRACT_VERSION_V1, state };
}

export async function requestYearResetV1(
  request: YearResetRequestV1,
  signal?: AbortSignal,
): Promise<YearResetResponseV1> {
  const response = await postYearResetV1(request, signal);
  // The year was erased, or may have been (no answer): what the pages kept of it is no longer
  // taken as current.
  if (
    request.operation === 'execute' &&
    (response.state === 'ready' || response.state === 'unavailable')
  )
    notifyLiveChangeV1('gradebook');
  return response;
}

async function postYearResetV1(
  request: YearResetRequestV1,
  signal?: AbortSignal,
): Promise<YearResetResponseV1> {
  if (!yearResetRequestSchemaV1.safeParse(request).success) {
    return { contractVersion: YEAR_RESET_CONTRACT_VERSION_V1, state: 'invalid-request' };
  }
  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal,
    });
  } catch {
    // Network failure: the screen must leave "busy" and say nothing was confirmed.
    return fallback('unavailable');
  }
  if (response.status === 401 || response.status === 403) return fallback('not-authorized');
  let value: unknown;
  try {
    value = await response.json();
  } catch {
    return fallback('unavailable');
  }
  const parsed = yearResetResponseSchemaV1.safeParse(value);
  return parsed.success ? parsed.data : fallback('unavailable');
}
