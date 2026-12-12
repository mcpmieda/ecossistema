import { notifyLiveChangeV1 } from '../../../shared/live-data/live-refresh-v1';
import {
  inspectGradebookImportPersistenceRequestV9,
  isGradebookImportPersistenceResponseV9,
  type GradebookImportPersistenceRequestV9,
  type GradebookImportPersistenceResponseV9,
} from '../../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';

/** Retry-After in whole seconds, 1 s to one day; 60 s when missing or unreadable. */
function retryAfterSecondsV9(raw: string | null) {
  const seconds = raw !== null && /^\d+$/u.test(raw) ? Number(raw) : 60;
  return Number.isFinite(seconds) ? Math.max(1, Math.min(86400, seconds)) : 60;
}

export async function persistGradebookCanonicalImportV9(
  request: GradebookImportPersistenceRequestV9,
): Promise<{ readonly response: GradebookImportPersistenceResponseV9 }> {
  // Serialized once: the same body is measured, validated and sent.
  let body: string;
  try {
    body = JSON.stringify(request);
  } catch {
    throw new Error('Pacote acadêmico canônico inválido.');
  }
  const payloadBytes = new TextEncoder().encode(body).byteLength;
  if (inspectGradebookImportPersistenceRequestV9(request, payloadBytes) !== 'ready')
    throw new Error('Pacote acadêmico canônico inválido.');
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), 120_000);
  try {
    const response = await fetch('/api/gradebook/import-persistence', {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json' },
      body,
    });
    if (response.status === 401 || response.status === 403)
      return { response: { transportVersion: 9, state: 'not-authorized' } };
    if (response.status === 429) {
      const wait = retryAfterSecondsV9(response.headers.get('Retry-After'));
      // A refused request is not committed. The existing queue stops; never repeat this POST here.
      throw new Error(`Muitas solicitações. Aguarde ${wait} segundos antes de tentar novamente.`);
    }
    let value: unknown;
    try {
      value = await response.json();
    } catch {
      throw new Error(`Gravação sem confirmação (HTTP ${response.status}; resposta não JSON).`);
    }
    if (!isGradebookImportPersistenceResponseV9(value)) {
      throw new Error(`Resposta incompatível do Banco de Notas (HTTP ${response.status}).`);
    }
    if (
      !response.ok &&
      !['blocked', 'conflict', 'invalid-request', 'unavailable'].includes(value.state)
    ) {
      throw new Error('Gravação sem confirmação válida.');
    }
    if (value.state === 'applied' || value.state === 'no-changes') notifyLiveChangeV1('gradebook');
    return { response: value };
  } finally {
    globalThis.clearTimeout(timer);
  }
}
