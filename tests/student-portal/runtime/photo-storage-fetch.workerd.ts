import { readFileSync } from 'node:fs';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { afterAll, beforeAll, expect, it } from 'vitest';

// The photo Storage request of server/student-photos/storage-v1.ts in the ADM's pinned Workerd:
// `credentials: 'omit'` and `redirect: 'manual'` are accepted, and no ambient cookie or referrer
// reaches the Storage host. The Storage key travels as an explicit Authorization header.
let runtime: Miniflare;
let worker: Awaited<ReturnType<Miniflare['getWorker']>>;
const observations: { method: string; cookie: string | null; referrer: string | null }[] = [];

beforeAll(async () => {
  const config = JSON.parse(readFileSync('wrangler.jsonc', 'utf8'));
  runtime = new Miniflare(
    convertV4MiniflareOptions({
      cf: false,
      workers: [
        {
          name: 'photo-storage-fetch',
          modules: true,
          compatibilityDate: config.compatibility_date,
          compatibilityFlags: config.compatibility_flags,
          script: `export default { async fetch(request) {
        const input = await request.json();
        const init = { method: input.method, redirect: 'manual', credentials: 'omit',
          signal: request.signal, headers: { apikey: 'synthetic', Authorization: 'Bearer synthetic' },
          ...(input.method === 'POST' ? { body: new Uint8Array([1, 2, 3, 4]).buffer } : {}) };
        try {
          const result = await fetch('https://synthetic.supabase.co/storage/v1/object/student-photos/synthetic.webp', init);
          await result.body?.cancel();
          return Response.json({ status: result.status });
        } catch (error) {
          return Response.json({ error: String(error) }, { status: 500 });
        }
      } }`,
          outboundService: (request) => {
            expect(new URL(request.url).hostname).toBe('synthetic.supabase.co');
            observations.push({
              method: request.method,
              cookie: request.headers.get('Cookie'),
              referrer: request.headers.get('Referer'),
            });
            return new Response(null, { status: 200 });
          },
        },
      ],
    }),
  );
  worker = await runtime.getWorker('photo-storage-fetch');
});
afterAll(async () => {
  await runtime?.dispose();
});

it.each(['GET', 'POST', 'DELETE'])(
  'sends the photo Storage %s request without ambient cookie or referrer',
  async (method) => {
    const before = observations.length;
    const response = await worker.fetch('http://photo-storage.test/', {
      method: 'POST',
      body: JSON.stringify({ method }),
      signal: AbortSignal.timeout(10000),
    });
    const result = await response.json();
    expect(response.status, JSON.stringify(result)).toBe(200);
    expect(result).toEqual({ status: 200 });
    expect(observations.slice(before)).toEqual([{ method, cookie: null, referrer: null }]);
  },
);
