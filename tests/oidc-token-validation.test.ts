// @vitest-environment node
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { verifyIdToken } from '../server/auth/oidc';
import { testEnv } from './fixtures';
import { tokenIssuerV1 } from './support/signed-token-v1';

let microsoft: Awaited<ReturnType<typeof tokenIssuerV1>>;
beforeAll(async () => {
  microsoft = await tokenIssuerV1();
});
afterEach(() => vi.unstubAllGlobals());

it.each([
  { nonce: 'expected', exp: 2001, nbf: 2060, error: null },
  { nonce: 'different', exp: 2001, nbf: 2000, error: 'Invalid token nonce' },
  { nonce: 'expected', exp: 2000, nbf: 2000, error: 'Expired ID token' },
  { nonce: 'expected', exp: 3000, nbf: 2061, error: 'ID token not yet valid' },
])('keeps signed-token validation boundaries: $error', async ({ nonce, exp, nbf, error }) => {
  const token = await microsoft.sign({
    aud: testEnv.WEB_CLIENT_ID,
    iss: `https://login.microsoftonline.com/${testEnv.TENANT_ID}/v2.0`,
    tid: testEnv.TENANT_ID,
    oid: '33333333-3333-4333-8333-333333333333',
    name: 'Synthetic actor',
    nonce,
    exp,
    nbf,
  });
  const keys = vi.fn(async () => microsoft.keys());
  vi.stubGlobal('fetch', keys);
  const result = verifyIdToken(token, testEnv, 'expected', 2000);
  if (error) await expect(result).rejects.toThrow(error);
  else await expect(result).resolves.toMatchObject({ nonce: 'expected', exp: 2001, nbf: 2060 });
  expect(keys).toHaveBeenCalledExactlyOnceWith(
    `https://login.microsoftonline.com/${testEnv.TENANT_ID}/discovery/v2.0/keys`,
    expect.anything(),
  );
});
