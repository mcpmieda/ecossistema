import {
  registrationsRequestSchemaV1,
  registrationsResponseMatchesV1,
  registrationsResponseSchemaV1,
  type RegistrationsRequestV1,
  type RegistrationsResponseV1,
} from '../../../../shared/gradebook-contracts/registrations/registrations-v1';

/** Cadastros. Never throws: a network failure reads as unavailable. */
export async function requestRegistrationsV1(
  input: RegistrationsRequestV1,
  signal?: AbortSignal,
): Promise<RegistrationsResponseV1> {
  const request = registrationsRequestSchemaV1.safeParse(input);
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
    // The largest one names every student of the school ("Reorganizar chamada", in every class).
    if (text.length > 262_144) return { contractVersion: 1, state: 'unavailable' };
    const parsed = registrationsResponseSchemaV1.safeParse(JSON.parse(text));
    if (
      !parsed.success ||
      (parsed.data.state === 'ready' &&
        (!response.ok || !registrationsResponseMatchesV1(request.data, parsed.data)))
    )
      return { contractVersion: 1, state: 'unavailable' };
    return parsed.data;
  } catch {
    return { contractVersion: 1, state: 'unavailable' };
  }
}
