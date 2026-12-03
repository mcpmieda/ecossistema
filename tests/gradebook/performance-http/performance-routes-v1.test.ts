// @vitest-environment node
import { describe, expect, it } from 'vitest';
import type { RuntimeEnv } from '../../../server/env';
import { createPerformanceRequestHandlerV1 } from '../../../server/gradebook/http/performance-routes-v1';

const ORIGIN = 'https://preview.pages.dev';
const env = { OFFICIAL_ORIGIN: ORIGIN } as RuntimeEnv;
function request(body: unknown): Request {
  return new Request(`${ORIGIN}/api/gradebook/performance`, {
    method: 'POST',
    headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

function handler() {
  return createPerformanceRequestHandlerV1({ async authorizeRequest() {} });
}
async function json(response: Response): Promise<Record<string, unknown>> {
  return (await response.json()) as Record<string, unknown>;
}
describe('Performance HTTP dispatch', () => {
  it('mantém dispatch explícito e gate fail-closed para transportes V2 a V6', async () => {
    const route = handler();
    const down = () => Promise.reject(new Error('synthetic-database-down'));
    const unavailableDatabase = {
      ...env,
      GRADEBOOK_DATABASE: { query: down, executeNative: down, transaction: down },
    } as RuntimeEnv;
    const validCurrentRequests = [
      { transportVersion: 2, operation: 'classes', year: 2026, offset: 0, limit: 100 },
      {
        transportVersion: 3,
        operation: 'analysis',
        year: 2026,
        classId: 10,
        period: 1,
        mode: 'regular',
        statuses: [null, 7],
        lens: 'result',
        offerId: null,
      },
      {
        transportVersion: 4,
        operation: 'term-comparison',
        year: 2026,
        classId: 10,
        period: 3,
        referencePeriod: 1,
        mode: 'regular',
        statuses: [null, 7],
        lens: 'result',
        offerId: null,
      },
      {
        transportVersion: 5,
        operation: 'dashboard',
        year: 2026,
        classId: 10,
        period: 1,
        referencePeriod: null,
        mode: 'regular',
        statuses: [null, 7],
        lens: 'result',
        offerId: null,
      },
      {
        transportVersion: 6,
        operation: 'analytics',
        year: 2026,
        classId: 10,
        period: 1,
      },
    ] as const;

    for (const value of validCurrentRequests) {
      for (const current of [env, unavailableDatabase]) {
        const response = await route(request(value), current);
        expect(response?.status).toBe(503);
        expect(await json(response as Response)).toEqual({
          transportVersion: value.transportVersion,
          state: 'unavailable',
        });
      }
    }

    for (const transportVersion of [2, 3, 4, 5, 6] as const) {
      const response = await route(request({ transportVersion }), unavailableDatabase);
      expect(response?.status).toBe(400);
      expect(await json(response as Response)).toEqual({
        transportVersion,
        state: 'invalid-request',
      });
    }
  });
});
