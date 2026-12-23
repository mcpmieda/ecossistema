import {
  SCHOOL_YEAR_CONTRACT_VERSION_V1,
  SCHOOL_YEAR_ROUTE_V1,
  schoolYearResponseSchemaV1,
  type SchoolYearRequestV1,
  type SchoolYearResponseV1,
} from '../../shared/gradebook-contracts/settings/school-year-contract-v1';
import { notifyLiveChangeV1 } from '../shared/live-data/live-refresh-v1';

const failed = (state: 'not-authorized' | 'unavailable'): SchoolYearResponseV1 => ({
  contractVersion: SCHOOL_YEAR_CONTRACT_VERSION_V1,
  state,
});

export async function requestSchoolYearV1(
  request: SchoolYearRequestV1,
  signal?: AbortSignal,
): Promise<SchoolYearResponseV1> {
  const response = await postSchoolYearV1(request, signal);
  // The year was erased, or may have been (no answer): what the pages kept of it is no longer
  // taken as current.
  if (request.operation === 'remove' && ['ready', 'unavailable'].includes(response.state))
    notifyLiveChangeV1('gradebook');
  return response;
}

async function postSchoolYearV1(
  request: SchoolYearRequestV1,
  signal?: AbortSignal,
): Promise<SchoolYearResponseV1> {
  try {
    const response = await fetch(SCHOOL_YEAR_ROUTE_V1, {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal,
    });
    if (response.status === 401 || response.status === 403) return failed('not-authorized');
    const parsed = schoolYearResponseSchemaV1.safeParse(await response.json());
    return parsed.success ? parsed.data : failed('unavailable');
  } catch {
    // Network failure: the screen must leave "busy" and say nothing was confirmed.
    return failed('unavailable');
  }
}
