// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { getGraphToken, GraphError, graphRequest } from '../server/graph/client';
import { graphRetryAfterMsV1 } from '../server/graph/request-policy-v1';
import { testEnv } from './fixtures';

async function validRotatedCredential(createdAt: string) {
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
  return JSON.stringify({
    privateKeyPkcs8: `-----BEGIN PRIVATE KEY-----\n${base64}\n-----END PRIVATE KEY-----`,
    certificateThumbprint: 'synthetic-thumbprint-value',
    keyId: crypto.randomUUID(),
    createdAt,
  });
}

describe('Graph client resilience', () => {
  it('falls back when the newest credential parses but cannot sign an assertion', async () => {
    const env = {
      ...testEnv,
      GRAPH_CREDENTIAL_A: JSON.stringify({
        privateKeyPkcs8: 'x'.repeat(256),
        certificateThumbprint: 'synthetic-thumbprint-value',
        keyId: crypto.randomUUID(),
        createdAt: '2026-02-01T00:00:00.000Z',
      }),
      GRAPH_CREDENTIAL_B: await validRotatedCredential('2026-01-01T00:00:00.000Z'),
    };
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json({ access_token: 'synthetic-token', expires_in: 3600 }));
    await expect(
      getGraphToken(env, { fetch: fetchMock, sleep: async () => undefined }),
    ).resolves.toBe('synthetic-token');
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock.mock.calls[0]![1]?.redirect).toBe('manual');
  });
  it('returns JSON and ETag on success', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        new Response(JSON.stringify({ ok: true }), { status: 200, headers: { ETag: '"1"' } }),
      );
    const result = await graphRequest<{ ok: boolean }>({
      env: testEnv,
      path: '/x',
      token: 'token',
      dependencies: { fetch: fetchMock, sleep: async () => undefined },
    });
    expect(result.data.ok).toBe(true);
    expect(result.etag).toBe('"1"');
    expect(fetchMock.mock.calls[0]![1]?.redirect).toBe('manual');
  });
  it('fails closed without following a Graph redirect', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        new Response(null, { status: 302, headers: { Location: 'https://foreign.invalid/' } }),
      );
    await expect(
      graphRequest({
        env: testEnv,
        path: '/x',
        token: 'token',
        dependencies: { fetch: fetchMock, sleep: async () => undefined },
      }),
    ).rejects.toBeInstanceOf(GraphError);
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock.mock.calls[0]![1]?.redirect).toBe('manual');
  });
  it('sends If-Match for controlled updates', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 }));
    await graphRequest({
      env: testEnv,
      path: '/x',
      method: 'PATCH',
      body: { x: 1 },
      etag: '"4"',
      token: 'token',
      dependencies: { fetch: fetchMock, sleep: async () => undefined },
    });
    expect(new Headers(fetchMock.mock.calls[0]![1]?.headers).get('If-Match')).toBe('"4"');
  });
  it('surfaces 412 conflicts without retry', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response('{}', { status: 412 }));
    await expect(
      graphRequest({
        env: testEnv,
        path: '/x',
        token: 'token',
        dependencies: { fetch: fetchMock, sleep: async () => undefined },
      }),
    ).rejects.toBeInstanceOf(GraphError);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it('retries 429 without an infinite loop', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response('{}', { status: 429, headers: { 'Retry-After': '0' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    const sleep = vi.fn(async (_milliseconds: number) => undefined);
    await graphRequest({
      env: testEnv,
      path: '/x',
      token: 'token',
      dependencies: { fetch: fetchMock, sleep },
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(sleep).toHaveBeenCalledTimes(1);
  });
  it('respects Retry-After', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response('{}', { status: 429, headers: { 'Retry-After': '2' } }))
      .mockResolvedValueOnce(new Response('{}', { status: 200 }));
    const sleep = vi.fn(async (_milliseconds: number) => undefined);
    await graphRequest({
      env: testEnv,
      path: '/x',
      token: 'token',
      dependencies: { fetch: fetchMock, sleep },
    });
    expect(sleep.mock.calls[0]![0]).toBeGreaterThanOrEqual(2000);
  });
  it('stops after five transient failures', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response('{}', { status: 503 }));
    await expect(
      graphRequest({
        env: testEnv,
        path: '/x',
        token: 'token',
        dependencies: { fetch: fetchMock, sleep: async () => undefined },
      }),
    ).rejects.toBeInstanceOf(GraphError);
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });
});

const json = (value: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(value), { status, headers });
const input = { env: testEnv, path: '/sites/example/lists', token: 'synthetic-token' };

describe('Graph production backoff and intent #806', () => {
  it.each(['60', 'Tue, 15 Sep 2026 12:01:00 GMT'])(
    'does not shorten Retry-After %s or hold the interface open',
    async (header) => {
      const fetch = vi
        .fn<typeof globalThis.fetch>()
        .mockResolvedValue(json({}, 429, { 'Retry-After': header }));
      const sleep = vi.fn(async () => undefined);
      await expect(
        graphRequest({
          ...input,
          dependencies: { fetch, sleep, now: () => Date.parse('2026-09-15T12:00:00Z') },
        }),
      ).rejects.toMatchObject({ status: 429, retryAfterSeconds: 60 });
      expect(fetch).toHaveBeenCalledOnce();
      expect(sleep).not.toHaveBeenCalled();
    },
  );
  it('parses seconds, HTTP dates and malformed Retry-After without negative sleeps', () => {
    const now = Date.parse('2026-09-15T12:00:00Z');
    expect(graphRetryAfterMsV1('15', now)).toBe(15_000);
    expect(graphRetryAfterMsV1('Tue, 15 Sep 2026 12:00:02 GMT', now)).toBe(2000);
    expect(graphRetryAfterMsV1('Tue, 15 Sep 2026 11:00:00 GMT', now)).toBe(0);
    expect(graphRetryAfterMsV1('unknown', now)).toBeUndefined();
  });
  it.each(['POST', 'PATCH', 'DELETE'] as const)(
    'does not replay ambiguous %s server failures',
    async (method) => {
      const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(json({}, 503));
      await expect(
        graphRequest({
          ...input,
          method,
          body: { name: 'SYNTHETIC' },
          dependencies: { fetch, sleep: async () => undefined },
        }),
      ).rejects.toBeInstanceOf(GraphError);
      expect(fetch).toHaveBeenCalledOnce();
    },
  );
  it('recovers a pure read once the transient connection returns', async () => {
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockRejectedValueOnce(new TypeError('synthetic offline'))
      .mockResolvedValueOnce(json({ value: [1] }));
    expect(
      (await graphRequest({ ...input, dependencies: { fetch, sleep: async () => undefined } }))
        .data,
    ).toEqual({ value: [1] });
    expect(fetch).toHaveBeenCalledTimes(2);
  });
  it('keeps a rejected write byte-identical when retrying a short explicit 429', async () => {
    const body = { version: 1 };
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(json({}, 429, { 'Retry-After': '1' }))
      .mockResolvedValueOnce(json({ ok: true }));
    await graphRequest({
      ...input,
      method: 'PATCH',
      body,
      etag: '"1"',
      dependencies: {
        fetch,
        sleep: async () => {
          body.version = 2;
        },
      },
    });
    expect(fetch.mock.calls[0]![1]?.body).toBe(fetch.mock.calls[1]![1]?.body);
    expect(new Headers(fetch.mock.calls[1]![1]?.headers).get('If-Match')).toBe('"1"');
  });
  it('cancels before replay and never retries an authorization denial', async () => {
    const controller = new AbortController();
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(json({}, 503));
    await expect(
      graphRequest({
        ...input,
        signal: controller.signal,
        dependencies: {
          fetch,
          sleep: async () => {
            controller.abort();
          },
        },
      }),
    ).rejects.toMatchObject({ name: 'AbortError' });
    expect(fetch).toHaveBeenCalledOnce();
    const denied = vi.fn<typeof globalThis.fetch>().mockResolvedValue(json({}, 403));
    await expect(
      graphRequest({ ...input, dependencies: { fetch: denied, sleep: async () => undefined } }),
    ).rejects.toMatchObject({ status: 403 });
    expect(denied).toHaveBeenCalledOnce();
  });
});
