import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { usePlatformIdentityV1 } from '../src/platform/platform-identity-v1';

const json = (body: unknown) =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('the same identity read again keeps the object shown (A27)', async () => {
  const body = {
    authenticated: true,
    name: 'Pessoa sintética',
    capabilities: ['platform.snapshot.read'],
    identityKey: 'synthetic-identity',
    expiresAt: new Date(Date.now() + 3600_000).toISOString(),
  };
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>(async () => json(body)),
  );
  const { result } = renderHook(() => usePlatformIdentityV1());
  await vi.waitFor(() => expect(result.current.identity?.authenticated).toBe(true));
  const shown = result.current.identity;
  await act(async () => {
    result.current.recheck();
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
  expect(result.current.identity).toBe(shown);
});
