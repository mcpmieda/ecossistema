import { webcrypto } from 'node:crypto';

/** An invented issuer: signs RS256 tokens, and answers with the keys that check them. */
export async function tokenIssuerV1() {
  const key = await webcrypto.subtle.generateKey(
    {
      name: 'RSASSA-PKCS1-v1_5',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['sign', 'verify'],
  );
  const publicKey = await webcrypto.subtle.exportKey('jwk', key.publicKey);
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');
  return {
    keys: () => Response.json({ keys: [{ ...publicKey, kid: 'synthetic-key' }] }),
    async sign(claims: object) {
      const unsigned = `${encode({ alg: 'RS256', kid: 'synthetic-key' })}.${encode(claims)}`;
      const signature = await webcrypto.subtle.sign(
        'RSASSA-PKCS1-v1_5',
        key.privateKey,
        new TextEncoder().encode(unsigned),
      );
      return `${unsigned}.${Buffer.from(signature).toString('base64url')}`;
    },
  };
}
