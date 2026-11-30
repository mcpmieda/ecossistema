import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import type { PublicProviderHealthV1 } from '../../../shared/public-provider-health-v1';

// The ADM runtime refuses `redirect: 'error'` before any subrequest (audit BUG-014): the real
// collector runs here, with only the providers' status pages replaced by a fixture.
let runtime: Miniflare;
let upstreamStatus = 200;
const outgoing: string[] = [];

beforeAll(async () => {
  const bundled = await build({
    stdin: {
      contents: `
        import { collectPublicProviderHealthV1 } from './server/platform/system-health-providers-v1';
        export default { async fetch() {
          return Response.json(await collectPublicProviderHealthV1());
        } };
      `,
      resolveDir: process.cwd(),
      sourcefile: 'public-provider-health-harness.ts',
      loader: 'ts',
    },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'browser',
    target: 'es2022',
  });
  const config = JSON.parse(readFileSync('wrangler.jsonc', 'utf8'));
  runtime = new Miniflare(
    convertV4MiniflareOptions({
      name: 'public-provider-health-harness',
      modules: true,
      script: bundled.outputFiles[0]!.text,
      compatibilityDate: config.compatibility_date,
      compatibilityFlags: config.compatibility_flags,
      outboundService: async (request) => {
        outgoing.push(request.url);
        if (upstreamStatus === 302)
          return new Response(null, {
            status: 302,
            headers: { location: 'https://redirect.invalid/should-not-be-requested' },
          });
        return Response.json({
          page: { updated_at: '2026-09-01T00:00:00.000Z' },
          status: { indicator: 'none' },
        });
      },
    }),
  );
});
beforeEach(() => {
  upstreamStatus = 200;
  outgoing.length = 0;
});
afterAll(async () => {
  await runtime?.dispose();
});

async function collect() {
  const response = await runtime.dispatchFetch('https://admin.escolaieda.com/providers-fixture');
  expect(response.status).toBe(200);
  return (await response.json()) as PublicProviderHealthV1;
}

it('reads both public status pages in the ADM runtime', async () => {
  const health = await collect();
  expect(health.providers.map((provider) => [provider.state, provider.indicator])).toEqual([
    ['ok', 'none'],
    ['ok', 'none'],
  ]);
  expect(outgoing).toHaveLength(2);
});

it('answers a redirect as unavailable without following it', async () => {
  upstreamStatus = 302;
  const health = await collect();
  expect(health.providers.every((provider) => provider.state === 'unavailable')).toBe(true);
  expect(outgoing.some((url) => url.startsWith('https://redirect.invalid'))).toBe(false);
});
