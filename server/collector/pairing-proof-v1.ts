import { z } from 'zod';
import { decodeBase64Url } from '../auth/base64url';
import {
  COLLECTOR_AUDIENCE_V1,
  collectorPublicKeyV1,
  collectorKeyThumbprintV1,
  verifyCollectorSignatureV1,
} from './device-proof-v1';
const collectorPairingRequestV1 = z
  .object({
    id: z.string().uuid(),
    publicKey: collectorPublicKeyV1,
    nonce: z.string().regex(/^[A-Za-z0-9_-]{43}$/u),
    issuedAt: z.number().int().positive(),
    expiresAt: z.number().int().positive(),
    signature: z.string().regex(/^[A-Za-z0-9_-]{86}$/u),
  })
  .strict();
export async function verifyCollectorPairingV1(value: unknown, now: number) {
  const input = collectorPairingRequestV1.parse(value),
    thumbprint = await collectorKeyThumbprintV1(input.publicKey);
  if (
    input.issuedAt > now ||
    input.expiresAt <= now ||
    input.expiresAt - input.issuedAt !== 120_000
  )
    throw new Error('pairing-denied');
  const body = new TextEncoder().encode(
    JSON.stringify([
      input.id,
      thumbprint,
      input.nonce,
      COLLECTOR_AUDIENCE_V1,
      'POST',
      '/api/frequency-collector/pairings',
      'collector-pairing',
      input.issuedAt,
      input.expiresAt,
    ]),
  );
  if (!(await verifyCollectorSignatureV1(input.publicKey, body, decodeBase64Url(input.signature))))
    throw new Error('pairing-denied');
  return input;
}
