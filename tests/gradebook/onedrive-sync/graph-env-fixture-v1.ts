import type { GraphAppEnvV1 } from '../../../server/gradebook/onedrive-sync/graph-drive-v1';

async function buildSyntheticGraphEnvV1(): Promise<GraphAppEnvV1> {
  const pair = await crypto.subtle.generateKey(
    {
      name: 'RSASSA-PKCS1-v1_5',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['sign', 'verify'],
  );
  const base64 = Buffer.from(
    new Uint8Array(await crypto.subtle.exportKey('pkcs8', pair.privateKey)),
  ).toString('base64');
  return {
    TENANT_ID: '00000000-0000-4000-8000-000000000001',
    GRAPH_CLIENT_ID: '00000000-0000-4000-8000-000000000002',
    GRAPH_CREDENTIAL_A: JSON.stringify({
      privateKeyPkcs8: `-----BEGIN PRIVATE KEY-----\n${base64}\n-----END PRIVATE KEY-----`,
      certificateThumbprint: 'synthetic-thumbprint-value',
      keyId: crypto.randomUUID(),
      createdAt: '2026-01-01T00:00:00.000Z',
    }),
  };
}

// The mocks never verify the signature, so one RSA key per test file is enough.
let cached: Promise<GraphAppEnvV1> | null = null;
export const syntheticGraphEnvV1 = () => (cached ??= buildSyntheticGraphEnvV1());
