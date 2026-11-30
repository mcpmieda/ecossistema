import { readFileSync } from 'node:fs';
import postgres from 'postgres';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { authTransactionV1 } from '../../../server/student-portal/auth/transaction-v1';
import type { StudentPortalPostgresSqlV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import {
  installAdminReadFixtureV2,
  readApiV2,
  readContextV2,
  READ_CLASS_V2,
} from './read-fixture-v2';

// Destructive synthetic fixture: reject every production or non-local target before opening SQL.
const target = new URL(process.env.PORTAL_TEST_DATABASE_URL ?? 'http://invalid');
if (
  target.protocol !== 'postgres:' ||
  target.hostname !== '127.0.0.1' ||
  target.pathname !== '/portal705_test' ||
  target.search ||
  target.hash
)
  throw new Error('Publication reliability requires the disposable local portal705_test cluster.');
const databaseName =
  'portal801_publication_' + crypto.randomUUID().replaceAll('-', '').slice(0, 12);
if (!/^portal801_publication_[a-f0-9]{12}$/u.test(databaseName))
  throw new Error('Invalid disposable database name.');
const cluster = postgres(target.toString(), { max: 1, onnotice: () => undefined });
const clients: ReturnType<typeof postgres>[] = [];
let created = false;
let ownerSql: ReturnType<typeof postgres>;
let portal: StudentPortalPostgresSqlV1;
let peer: StudentPortalPostgresSqlV1;
const queries: { query: string; values: readonly unknown[] }[] = [];
function client(role?: string) {
  const url = new URL(target);
  url.pathname = '/' + databaseName;
  if (role) url.username = role;
  const sql = postgres(url.toString(), {
    max: 1,
    onnotice: () => undefined,
    connection: { lock_timeout: 250, statement_timeout: 5000 },
  });
  clients.push(sql);
  return sql;
}
function measured(sql: StudentPortalPostgresSqlV1): StudentPortalPostgresSqlV1 {
  return {
    unsafe: async (query, values) => {
      queries.push({ query, values: values ?? [] });
      return sql.unsafe(query, values);
    },
    begin: (run) =>
      sql.begin((tx) =>
        run({
          unsafe: async (query, values) => {
            queries.push({ query, values: values ?? [] });
            return tx.unsafe(query, values);
          },
        }),
      ),
  };
}
beforeAll(async () => {
  await cluster.unsafe('CREATE DATABASE ' + databaseName);
  created = true;
  const owner = client();
  ownerSql = owner;
  await installAdminReadFixtureV2(
    { exec: (query) => owner.unsafe(query, [], { prepare: false }) },
    owner as unknown as StudentPortalPostgresSqlV1,
  );
  portal = measured(client('student_portal_app') as unknown as StudentPortalPostgresSqlV1);
  peer = client('student_portal_app') as unknown as StudentPortalPostgresSqlV1;
});
afterAll(async () => {
  for (const sql of clients) await sql.end({ timeout: 2 });
  if (created) await cluster.unsafe('DROP DATABASE ' + databaseName);
  await cluster.end({ timeout: 2 });
});

async function withYearHeld(mode: 'shared' | 'exclusive', run: () => Promise<void>) {
  let release!: () => void;
  let entered!: () => void;
  let failed!: (error: unknown) => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const acquired = new Promise<void>((resolve, reject) => {
    entered = resolve;
    failed = reject;
  });
  const holding = authTransactionV1(
    peer,
    async () => {
      entered();
      await gate;
    },
    mode,
  );
  void holding.catch(failed);
  try {
    await acquired;
    await run();
  } finally {
    release();
    await holding;
  }
}

it('allows the settings query with scoped publication off while another account holds a shared year', async () => {
  await withYearHeld('shared', async () => {
    const result = await readApiV2(portal).query(readContextV2(), {
      contractVersion: 1,
      operation: 'settings',
      scope: READ_CLASS_V2,
      page: { limit: 50 },
    });
    expect(result.state).toBe('settings');
  });
});
it('keeps writer/reset barriers for the fallback reader (scoped publication off)', async () => {
  await withYearHeld('exclusive', async () => {
    const result = await readApiV2(portal).query(readContextV2(), {
      contractVersion: 1,
      operation: 'settings',
      scope: READ_CLASS_V2,
      page: { limit: 50 },
    });
    expect(result.state).toBe('unavailable');
  });
});
// Production reads publication and settings with scoped publication on (scoped-v2): one snapshot
// SELECT that does not wait for the academic-year lock. Last: it installs 0008 and 0013.
it.each(['publication', 'settings'] as const)(
  'answers %s with scoped publication on even while the year is held exclusively',
  async (operation) => {
    if (operation === 'publication') {
      for (const name of ['0008_atomic_publication_v2.sql', '0013_publication_inheritance_v1.sql'])
        await ownerSql.unsafe(readFileSync('migrations/student-portal/' + name, 'utf8'), [], {
          prepare: false,
        });
      await ownerSql.unsafe('UPDATE student_portal.publication_control_v2 SET enabled=true');
    }
    await withYearHeld('exclusive', async () => {
      const result = await readApiV2(portal, { scopedPublication: true }).query(readContextV2(), {
        contractVersion: 1,
        operation,
        scope: READ_CLASS_V2,
        page: { limit: 50 },
      });
      expect(result.state).toBe(operation);
    });
  },
);
