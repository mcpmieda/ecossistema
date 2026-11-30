// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  configureProductionHyperdriveV1,
  hyperdriveExitCodeV1,
  hyperdrivePatchV1,
} from '../scripts/hyperdrive-production-v1';

const accountId = 'a'.repeat(32);
const token = 'synthetic-test-token';
const gradebook = '476b417597c84b4c994bd36f1a65cb70';
const portal = '46ac2fcb25ad4ad5b5662d536ccd968a';
const collector = '74fa00272a0b420582ccb5e55be6356f';
const roles = {
  gradebook: 'gradebook_app',
  portal: 'student_portal_app',
  collector: 'collector_runtime',
};
type Target = keyof typeof roles;
const nameFor = (url: unknown): Target => {
  const id = String(url).split('/').at(-1);
  if (id === gradebook) return 'gradebook';
  return id === portal ? 'portal' : 'collector';
};
const response = (result: unknown, status = 200) =>
  new Response(JSON.stringify({ success: status === 200, result }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
function stored(name: Target, limit: number, disabled: boolean) {
  return {
    origin: {
      user: roles[name],
      host: 'synthetic.invalid',
      database: 'synthetic',
    },
    origin_connection_limit: limit,
    caching: { disabled },
  };
}
describe('production Hyperdrive safety and capacity #806', () => {
  it('changes only the cache flag and upper origin pool budget', () => {
    expect(hyperdrivePatchV1('gradebook', stored('gradebook', 50, false))).toEqual({
      caching: { disabled: true },
      origin_connection_limit: 20,
    });
    expect(hyperdrivePatchV1('portal', stored('portal', 10, false))).toEqual({
      caching: { disabled: true },
      origin_connection_limit: 8,
    });
    expect(hyperdrivePatchV1('portal', stored('portal', 5, true))).toEqual({
      caching: { disabled: true },
      origin_connection_limit: 5,
    });
    expect(() => hyperdrivePatchV1('portal', stored('gradebook', 10, false))).toThrow('Unexpected');
    expect(() => hyperdrivePatchV1('portal', { origin: { user: 'student_portal_app' } })).toThrow(
      'Unknown',
    );
  });
  it('does not write already compliant settings', async () => {
    const fetcher = vi.fn<typeof fetch>(async (url, init) => {
      expect(init?.method).toBeUndefined();
      const limits = { gradebook: 20, portal: 8, collector: 5 };
      return response(stored(nameFor(url), limits[nameFor(url)], true));
    });
    const result = await configureProductionHyperdriveV1({
      accountId,
      token,
      apply: true,
      fetcher,
    });
    expect(result).toEqual([
      { name: 'gradebook', state: 'verified', cacheDisabled: true, originConnections: 20 },
      { name: 'portal', state: 'verified', cacheDisabled: true, originConnections: 8 },
      { name: 'collector', state: 'verified', cacheDisabled: true, originConnections: 5 },
    ]);
    expect(fetcher).toHaveBeenCalledTimes(3);
    expect(hyperdriveExitCodeV1(result)).toBe(0);
  });
  it('verifies each successful patch with an independent GET and never includes origin secrets', async () => {
    const configs = new Map([
      [gradebook, stored('gradebook', 50, false)],
      [portal, stored('portal', 10, false)],
      [collector, stored('collector', 5, true)],
    ]);
    const writes: unknown[] = [];
    const fetcher = vi.fn<typeof fetch>(async (raw, init) => {
      const url = new URL(String(raw));
      expect(url.origin).toBe('https://api.cloudflare.com');
      expect(init?.redirect).toBe('error');
      const id = url.pathname.split('/').at(-1)!;
      const value = configs.get(id)!;
      if (init?.method === 'PATCH') {
        const patch = JSON.parse(String(init.body)) as {
          caching: { disabled: boolean };
          origin_connection_limit: number;
        };
        writes.push(patch);
        configs.set(id, { ...value, ...patch });
        return response({ accepted: true });
      }
      return response(value);
    });
    const result = await configureProductionHyperdriveV1({
      accountId,
      token,
      apply: true,
      fetcher,
    });
    expect(result.map((item) => item.state)).toEqual(['updated', 'updated', 'verified']);
    expect(fetcher).toHaveBeenCalledTimes(7);
    expect(writes).toEqual([
      { caching: { disabled: true }, origin_connection_limit: 20 },
      { caching: { disabled: true }, origin_connection_limit: 8 },
    ]);
    expect(JSON.stringify(result)).not.toContain(token);
    expect(JSON.stringify(result)).not.toContain('synthetic.invalid');
  });
  it('stops at permission denial without searching for a bypass or changing another resource', async () => {
    const fetcher = vi.fn<typeof fetch>(async () => response({}, 403));
    const result = await configureProductionHyperdriveV1({
      accountId,
      token,
      apply: true,
      fetcher,
    });
    expect(result.map((item) => item.state)).toEqual([
      'permission-required',
      'permission-required',
      'permission-required',
    ]);
    expect(fetcher).toHaveBeenCalledTimes(3);
    expect(fetcher.mock.calls.every(([, init]) => init?.method === undefined)).toBe(true);
  });
  it('does not claim a PATCH response proved the final state', async () => {
    const fetcher = vi.fn<typeof fetch>(async (url, init) =>
      init?.method === 'PATCH'
        ? response({ accepted: true })
        : response(
            {
              gradebook: stored('gradebook', 50, false),
              portal: stored('portal', 10, false),
              collector: stored('collector', 5, true),
            }[nameFor(url)],
          ),
    );
    const result = await configureProductionHyperdriveV1({
      accountId,
      token,
      apply: true,
      fetcher,
    });
    expect(result.map((item) => item.state)).toEqual(['unavailable', 'unavailable', 'verified']);
  });
  it('only verifies the collector: a drifted pool or cache is reported, never patched', async () => {
    const fetcher = vi.fn<typeof fetch>(async (url) => {
      const name = nameFor(url);
      return response(name === 'collector' ? stored(name, 10, false) : stored(name, 5, true));
    });
    const result = await configureProductionHyperdriveV1({
      accountId,
      token,
      apply: true,
      fetcher,
    });
    expect(result.at(-1)).toEqual({
      name: 'collector',
      state: 'drift',
      cacheDisabled: false,
      originConnections: 10,
    });
    expect(fetcher.mock.calls.some(([, init]) => init?.method === 'PATCH')).toBe(false);
    expect(hyperdriveExitCodeV1(result)).toBe(0);
  });
  it('reports drift without --apply instead of calling it an outage', async () => {
    const fetcher = vi.fn<typeof fetch>(async (url) => response(stored(nameFor(url), 50, false)));
    const result = await configureProductionHyperdriveV1({
      accountId,
      token,
      apply: false,
      fetcher,
    });
    expect(result.map((item) => item.state)).toEqual(['drift', 'drift', 'drift']);
    expect(fetcher).toHaveBeenCalledTimes(3);
  });
  it('blocks the deploy only when an origin is not the least-privilege role', async () => {
    const wrongRole = vi.fn<typeof fetch>(async (url) => {
      const name = nameFor(url);
      const value = stored(name, name === 'collector' ? 5 : 8, true);
      if (name === 'portal') value.origin.user = 'postgres';
      return response(value);
    });
    const blocked = await configureProductionHyperdriveV1({
      accountId,
      token,
      apply: true,
      fetcher: wrongRole,
    });
    expect(blocked[1]).toEqual({ name: 'portal', state: 'unexpected-origin' });
    expect(hyperdriveExitCodeV1(blocked)).toBe(1);
    expect(wrongRole.mock.calls.some(([, init]) => init?.method === 'PATCH')).toBe(false);

    const lowLimit = vi.fn<typeof fetch>(async (url) => response(stored(nameFor(url), 3, true)));
    const warned = await configureProductionHyperdriveV1({
      accountId,
      token,
      apply: true,
      fetcher: lowLimit,
    });
    expect(warned.map((item) => item.state)).toEqual([
      'unexpected-limit',
      'unexpected-limit',
      'unexpected-limit',
    ]);
    expect(hyperdriveExitCodeV1(warned)).toBe(0);
  });
});

describe('only the least-privilege Hyperdrives are bound (issue #1426, 36 and 37)', () => {
  it('every wrangler file binds a known Hyperdrive and no D1 database', async () => {
    const { readdirSync, readFileSync } = await import('node:fs');
    // ADM and notes Worker (gradebook_app), Portal (student_portal_app), collector (collector_runtime).
    const known = new Set([gradebook, portal, collector]);
    const files = readdirSync('.').filter((name) => /^wrangler(\..+)?\.jsonc$/u.test(name));
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      for (const [, block] of text.matchAll(/"hyperdrive"\s*:\s*\[([^\]]*)\]/gu))
        for (const [, id] of block!.matchAll(/"id"\s*:\s*"([^"]+)"/gu))
          expect(known.has(id!), `${file}: ${id}`).toBe(true);
      expect(text, file).not.toContain('d1_databases');
    }
  });
});
