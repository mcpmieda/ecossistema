// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest';

/** The admin_session.revoked_v1 table behind a synthetic driver: the real facade (with its 1/0
 * boolean conversion) sits between it and the revocation check. */
const table = vi.hoisted(() => new Set<string>());
vi.mock('postgres', () => ({
  default: () => ({
    unsafe: async (query: string, parameters: readonly unknown[] = []) => {
      const sid = String(parameters[0]);
      if (query.startsWith('INSERT')) table.add(sid);
      // EXISTS answers one boolean row either way; a row of the table answers int4 1.
      const rows = query.includes('EXISTS')
        ? [{ revoked: table.has(sid) }]
        : query.startsWith('SELECT') && table.has(sid)
          ? [{ revoked: 1 }]
          : [];
      return Object.assign(rows, { count: rows.length });
    },
    begin: async () => {
      throw new Error('not used');
    },
    end: async () => undefined,
  }),
}));

import {
  isSessionRevokedV1,
  revokeSessionV1,
  setSessionRevocationPortForTestsV1,
} from '../server/auth/session-revocation-v1';
import { testEnv } from './fixtures';

const env = { ...testEnv, PROD_DB: { connectionString: 'postgres://synthetic' } } as never;
const exp = Math.floor(Date.now() / 1000) + 3600;
const session = (sid: string) => ({
  sid,
  oid: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  authenticatedAt: exp - 3600,
  exp,
});

afterEach(() => {
  table.clear();
  setSessionRevocationPortForTestsV1(undefined);
});

it('SEG-005: "Sair" recorded in the database is read as revoked by another instance', async () => {
  const sid = 'A'.repeat(22);
  await expect(revokeSessionV1(env, sid, exp)).resolves.toBe(true);
  // Another instance: nothing cached, only the database knows.
  setSessionRevocationPortForTestsV1(undefined);
  await expect(isSessionRevokedV1(env, session(sid))).resolves.toBe(true);
});

it('a sid the database does not have is not revoked', async () => {
  table.add('B'.repeat(22));
  await expect(isSessionRevokedV1(env, session('C'.repeat(22)))).resolves.toBe(false);
});
