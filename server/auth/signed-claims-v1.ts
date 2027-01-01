import { z } from 'zod';
import { decodeBase64Url, decodeJson } from './base64url';

const headerSchema = z.object({ alg: z.literal('RS256'), kid: z.string() });
const jwksSchema = z.object({
  keys: z.array(
    z.object({
      kid: z.string(),
      kty: z.string(),
      use: z.string().optional(),
      n: z.string(),
      e: z.string(),
      alg: z.string().optional(),
    }),
  ),
});

/**
 * What an RS256 token says, once its signature is checked with the keys published at `keysUrl`. Who
 * asks still checks the claims: who issued it, for whom and until when.
 */
export async function signedClaimsV1(token: string, keysUrl: string): Promise<unknown> {
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2])
    throw new Error('Malformed ID token');
  const header = headerSchema.parse(decodeJson(parts[0]));
  const jwksResponse = await fetch(keysUrl, { signal: AbortSignal.timeout(8_000) });
  if (!jwksResponse.ok) throw new Error('Unable to load OIDC signing keys');
  const jwks = jwksSchema.parse(await jwksResponse.json());
  const jwk = jwks.keys.find((candidate) => candidate.kid === header.kid);
  if (!jwk) throw new Error('Unknown OIDC signing key');
  const key = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify'],
  );
  const valid = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    Uint8Array.from(decodeBase64Url(parts[2])).buffer,
    new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
  );
  if (!valid) throw new Error('Invalid ID token signature');
  return decodeJson(parts[1]);
}
