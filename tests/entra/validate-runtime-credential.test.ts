// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ExactRuntimeCredentialError,
  validateExactRuntimeCredential,
} from '../../scripts/entra/validate-runtime-credential';
import type { RuntimeEnv } from '../../server/env';
import { webCredentials } from '../../server/auth/technical-identity';

async function credential(createdAt: string) {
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
  const bytes = new Uint8Array(await crypto.subtle.exportKey('pkcs8', pair.privateKey));
  const base64 = Buffer.from(bytes).toString('base64');
  const keyId = crypto.randomUUID();
  return {
    keyId,
    serialized: JSON.stringify({
      privateKeyPkcs8: `-----BEGIN PRIVATE KEY-----\n${base64}\n-----END PRIVATE KEY-----`,
      certificateThumbprint: 'synthetic-thumbprint-value',
      keyId,
      createdAt,
    }),
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('exact runtime credential validation', () => {
  it.each([
    ['Web', '78185e20-c824-4acc-9ccd-41b9f7509a6f'],
    ['Graph', '7d565352-1f77-4a7c-a4a4-4ae1b55b5c0c'],
  ])('proves the %s credential only by the token Entra issues for it', async (_, clientId) => {
    const candidate = await credential('2026-09-19T13:00:00.000Z');
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json({ access_token: 'token', expires_in: 3600 }));
    vi.stubGlobal('fetch', fetchMock);

    const result = await validateExactRuntimeCredential({
      tenantId: 'f04e0fa3-b8dc-4f77-be3c-7dfda0635188',
      clientId,
      serializedCredential: candidate.serialized,
    });

    expect(result).toEqual({ status: 'ok' });
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it.each([
    '2026-09-19T13:00:00.000Z',
    '2026-09-19T13:00:00Z',
    '2026-09-19T13:00:00.123456Z',
    '2024-02-29T00:00:00Z',
    '2026-09-19T13:00:00+00:00',
    '2026-09-19T13:00Z',
    '2026-09-19 13:00:00Z',
    '2026-02-30T00:00:00Z',
    '2026-09-19T24:00:00Z',
    'Nov 25 2026',
  ])('accepts createdAt %s exactly when the production runtime parser does', async (createdAt) => {
    const candidate = await credential(createdAt);
    const env = { WEB_CREDENTIAL_A: candidate.serialized } as unknown as RuntimeEnv;
    let runtimeAccepts = true;
    try {
      webCredentials(env, 'A');
    } catch {
      runtimeAccepts = false;
    }
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json({ access_token: 'token', expires_in: 3600 }));
    const validation = validateExactRuntimeCredential({
      tenantId: 'f04e0fa3-b8dc-4f77-be3c-7dfda0635188',
      clientId: '78185e20-c824-4acc-9ccd-41b9f7509a6f',
      serializedCredential: candidate.serialized,
      fetcher,
    });
    if (runtimeAccepts) await expect(validation).resolves.toEqual({ status: 'ok' });
    else await expect(validation).rejects.toMatchObject({ kind: 'credential' });
  });

  it('surfaces only status and AADSTS code for a rejected certificate', async () => {
    const candidate = await credential('2026-09-19T13:00:00.000Z');
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      Response.json(
        {
          error: 'invalid_client',
          error_description: 'SENSITIVE PROVIDER DETAIL MUST NOT LEAK',
          error_codes: [700027],
          trace_id: 'sensitive-trace',
        },
        { status: 401 },
      ),
    );

    try {
      await validateExactRuntimeCredential({
        tenantId: 'f04e0fa3-b8dc-4f77-be3c-7dfda0635188',
        clientId: '78185e20-c824-4acc-9ccd-41b9f7509a6f',
        serializedCredential: candidate.serialized,
        fetcher: fetchMock,
      });
      throw new Error('expected failure');
    } catch (error) {
      expect(error).toBeInstanceOf(ExactRuntimeCredentialError);
      expect(error).toMatchObject({ httpStatus: 401, aadstsCode: 700027 });
      expect(String(error)).not.toContain('SENSITIVE');
      expect(String(error)).not.toContain('sensitive-trace');
    }
  });

  it('does not expose an identity-provider body when it is not JSON', async () => {
    const candidate = await credential('2026-09-19T13:00:00.000Z');
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('PRIVATE FAILURE BODY', { status: 503 }));

    await expect(
      validateExactRuntimeCredential({
        tenantId: 'f04e0fa3-b8dc-4f77-be3c-7dfda0635188',
        clientId: '7d565352-1f77-4a7c-a4a4-4ae1b55b5c0c',
        serializedCredential: candidate.serialized,
        fetcher: fetchMock,
      }),
    ).rejects.toMatchObject({ httpStatus: 503, aadstsCode: null });
  });
});
