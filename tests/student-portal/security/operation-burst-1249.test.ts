import { expect, it, vi } from 'vitest';
import {
  checkPortalOperationV1,
  PortalRateLimitErrorV1,
  portalRateLimitResponseV1,
} from '../../../server/student-portal/observability/operation-burst-v1';

it('separates accounts and operations without exposing identity, credentials or IP', async () => {
  const limit = vi.fn().mockResolvedValue({ success: true });
  await checkPortalOperationV1({ limit }, 'read', 'account-A');
  await checkPortalOperationV1({ limit }, 'read', 'account-A');
  await checkPortalOperationV1({ limit }, 'read', 'account-B');
  await checkPortalOperationV1({ limit }, 'logout', 'account-A');
  const keys = limit.mock.calls.map(([input]) => input.key);
  expect(keys[0]).toBe(keys[1]);
  expect(new Set(keys).size).toBe(3);
  expect(keys.every((key) => /^[a-f0-9]{64}$/u.test(key))).toBe(true);
  expect(JSON.stringify(keys)).not.toContain('account-');
});
it('keeps missing, throwing and malformed backend responses unavailable, never a fake 429', async () => {
  for (const binding of [
    undefined,
    { limit: vi.fn().mockRejectedValue(new Error('PRIVATE')) },
    { limit: vi.fn().mockResolvedValue({}) },
  ]) {
    await expect(checkPortalOperationV1(binding, 'read', 'A')).rejects.toMatchObject({
      state: 'unavailable',
    });
  }
  const response = portalRateLimitResponseV1(new PortalRateLimitErrorV1('unavailable'));
  expect(response.status).toBe(503);
  expect(response.headers.has('retry-after')).toBe(false);
  expect(await response.json()).toMatchObject({ state: 'unavailable' });
});
it('returns a conservative full configured window and does no implicit retry', async () => {
  const limit = vi.fn().mockResolvedValue({ success: false });
  await expect(checkPortalOperationV1({ limit }, 'read', 'A')).rejects.toMatchObject({
    state: 'rate-limited',
    retryAfterSeconds: 60,
  });
  expect(limit).toHaveBeenCalledTimes(1);
  const response = portalRateLimitResponseV1(new PortalRateLimitErrorV1('rate-limited'));
  expect(response.status).toBe(429);
  expect(response.headers.get('retry-after')).toBe('60');
  expect(await response.json()).toMatchObject({ state: 'rate-limited', retryAfterSeconds: 60 });
});
