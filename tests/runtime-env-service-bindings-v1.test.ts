// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { validateEnv, type RuntimeEnv } from '../server/env';
import { testEnv } from './fixtures';

type WranglerV1 = {
  vars: Record<string, string>;
  services: { binding: string }[];
  hyperdrive: { binding: string }[];
  ai: { binding: string };
};
const wrangler = JSON.parse(readFileSync('wrangler.jsonc', 'utf8')) as WranglerV1;

describe('runtime env keeps every var and binding of wrangler.jsonc', () => {
  // validateEnv strips any key its schema does not declare: a new var or binding missing from
  // server/env.ts would vanish only in production.
  it('passes each var, service and Hyperdrive binding through validation', () => {
    const bindings = [...wrangler.services, ...wrangler.hyperdrive, wrangler.ai].map(
      ({ binding }) => binding,
    );
    const env = validateEnv({
      ...wrangler.vars,
      ...Object.fromEntries(bindings.map((name) => [name, { name }])),
      SESSION_SECRET: testEnv.SESSION_SECRET,
    } as unknown as RuntimeEnv) as unknown as Record<string, unknown>;
    for (const [name, value] of Object.entries(wrangler.vars)) expect(env[name], name).toBe(value);
    for (const name of bindings) expect(env[name], name).toEqual({ name });
    expect(bindings).toEqual(
      expect.arrayContaining(['PORTAL_SERVICE', 'PUBLIC_DEMO_CONTROL', 'NOTAS_SYNC_SERVICE']),
    );
  });
});
