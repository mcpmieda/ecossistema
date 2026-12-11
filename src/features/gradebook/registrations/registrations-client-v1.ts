import {
  previousCouncilRequestSchemaV1,
  previousCouncilResponseMatchesV1,
  previousCouncilResponseSchemaV1,
  type PreviousCouncilRequestV1,
  type PreviousCouncilResponseV1,
} from '../../../../shared/gradebook-contracts/registrations/previous-council-v1';

/** Cadastros (BN-DEC-070). Never throws: a network failure reads as unavailable. */
export async function requestRegistrationsV1(
  input: PreviousCouncilRequestV1,
  signal?: AbortSignal,
): Promise<PreviousCouncilResponseV1> {
  const request = previousCouncilRequestSchemaV1.safeParse(input);
  if (!request.success) return { contractVersion: 1, state: 'invalid-request' };
  try {
    const response = await fetch('/api/gradebook/registrations', {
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
    if (text.length > 65_536) return { contractVersion: 1, state: 'unavailable' };
    const parsed = previousCouncilResponseSchemaV1.safeParse(JSON.parse(text));
    if (
      !parsed.success ||
      (parsed.data.state === 'ready' &&
        (!response.ok || !previousCouncilResponseMatchesV1(request.data, parsed.data)))
    )
      return { contractVersion: 1, state: 'unavailable' };
    return parsed.data;
  } catch {
    return { contractVersion: 1, state: 'unavailable' };
  }
}
