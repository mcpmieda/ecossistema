// @vitest-environment node
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { expect, it } from 'vitest';
import { TURNSTILE_ACTION_V1 } from '../../../shared/student-portal-contracts/auth-v1';

it('verifies the check from real Workerd with the native fetch, as the composition builds it', async () => {
  const bundled = await build({
    stdin: {
      contents: `
    import {TurnstileVerifierV1} from './server/student-portal/auth/turnstile-v1';
    export default {async fetch(){
      // No injected fetcher: the composition gives the secret only.
      try {
        return Response.json({passed:await new TurnstileVerifierV1('synthetic-secret').verify('synthetic-token')});
      } catch (error) {
        return Response.json({error:String(error instanceof Error ? error.message : error)},{status:503});
      }
    }};
  `,
      resolveDir: process.cwd(),
      sourcefile: 'turnstile-native-fetch-harness.ts',
      loader: 'ts',
    },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    target: 'es2022',
  });
  const config = JSON.parse(readFileSync('wrangler.student-portal.jsonc', 'utf8'));
  const outgoing: { request: string; fields: string[] }[] = [];
  const runtime = new Miniflare(
    convertV4MiniflareOptions({
      name: 'turnstile-native-fetch-proof',
      modules: true,
      script: bundled.outputFiles[0]!.text,
      compatibilityDate: config.compatibility_date,
      compatibilityFlags: config.compatibility_flags,
      outboundService: async (request) => {
        const url = new URL(request.url);
        outgoing.push({
          request: `${request.method} ${url.host}${url.pathname}`,
          fields: [...new URLSearchParams(await request.text()).keys()].sort(),
        });
        return Response.json({
          success: true,
          hostname: 'aluno.escolaieda.com',
          action: TURNSTILE_ACTION_V1,
        });
      },
    }),
  );
  try {
    const reply = await runtime.dispatchFetch('http://localhost/');
    expect(await reply.json()).toEqual({ passed: true });
    expect(outgoing).toEqual([
      {
        request: 'POST challenges.cloudflare.com/turnstile/v0/siteverify',
        fields: ['response', 'secret'],
      },
    ]);
  } finally {
    await runtime.dispose();
  }
}, 60_000);
