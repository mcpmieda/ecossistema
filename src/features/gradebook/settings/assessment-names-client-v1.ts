import {
  assessmentNamesRequestSchemaV1,
  assessmentNamesResponseSchemaV1,
  type AssessmentNamesRequestV1,
  type AssessmentNamesResponseV1,
} from '../../../../shared/gradebook-contracts/settings/assessment-names-v1';
import { createStampedMemoryV1, readThroughV1 } from '../performance/performance-memory-v1';

type SettingsV1 = Extract<AssessmentNamesResponseV1, { state: 'ready' }>;
const UNAVAILABLE_V1 = { contractVersion: 1, state: 'unavailable' } as const;
/** The settings of each year kept in the page's memory with the gradebook's stamp known before
 * they were read: the parts of Configurações that show them (the names, the limits, the rule) ask
 * together and get one reading, and it is made again only when the data changed. */
const SETTINGS_V1 = createStampedMemoryV1<SettingsV1>();
const ON_THEIR_WAY_V1 = new Map<number, Promise<AssessmentNamesResponseV1>>();
/** Nothing of the settings kept any more (tests start from nothing). */
export function forgetYearSettingsV1(): void {
  SETTINGS_V1.forget();
  ON_THEIR_WAY_V1.clear();
}
function readSettingsV1(year: number): Promise<AssessmentNamesResponseV1> {
  const asked = ON_THEIR_WAY_V1.get(year);
  if (asked) return asked;
  const key = String(year);
  const kept = SETTINGS_V1.get(key);
  const reading = readThroughV1<SettingsV1, AssessmentNamesResponseV1>(
    SETTINGS_V1,
    { year, key, remembered: kept !== undefined },
    () => true,
    () => sendV1({ contractVersion: 1, operation: 'read', year }).catch(() => UNAVAILABLE_V1),
  )
    .then((read) => {
      if (read === 'current' && kept) return kept;
      return typeof read === 'string' ? UNAVAILABLE_V1 : read;
    })
    .finally(() => ON_THEIR_WAY_V1.delete(year));
  ON_THEIR_WAY_V1.set(year, reading);
  return reading;
}

export async function requestAssessmentNamesV1(
  input: AssessmentNamesRequestV1,
  signal?: AbortSignal,
): Promise<AssessmentNamesResponseV1> {
  const request = assessmentNamesRequestSchemaV1.safeParse(input);
  if (!request.success) return { contractVersion: 1, state: 'invalid-request' };
  return request.data.operation === 'read'
    ? readSettingsV1(request.data.year)
    : sendV1(request.data, signal);
}

async function sendV1(
  input: AssessmentNamesRequestV1,
  signal?: AbortSignal,
): Promise<AssessmentNamesResponseV1> {
  const request = { data: input };
  const response = await fetch('/api/gradebook/assessment-names', {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request.data),
  });
  if (response.status === 401 || response.status === 403)
    return { contractVersion: 1, state: 'not-authorized' };
  const text = await response.text();
  if (text.length > 16_384) return { contractVersion: 1, state: 'unavailable' };
  try {
    const parsed = assessmentNamesResponseSchemaV1.safeParse(JSON.parse(text));
    if (
      !parsed.success ||
      (parsed.data.state === 'ready' && (!response.ok || parsed.data.year !== request.data.year))
    )
      return { contractVersion: 1, state: 'unavailable' };
    return parsed.data;
  } catch {
    return { contractVersion: 1, state: 'unavailable' };
  }
}
