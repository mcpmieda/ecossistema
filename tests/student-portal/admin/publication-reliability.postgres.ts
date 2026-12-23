import postgres from 'postgres';
import { afterAll, beforeAll, expect, it } from 'vitest';
import {
  accountTransactionV1,
  yearTransactionV1,
} from '../../../server/student-portal/auth/transaction-v1';
import type { StudentPortalPostgresSqlV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import {
  installAdminReadFixtureV2,
  readApiV2,
  readContextV2,
  READ_CLASS_V2,
} from './read-fixture-v2';
import { portalTestDatabaseUrlV1 } from '../support/postgres-target-v1';

// Destructive synthetic fixture: reject every production or non-local target before opening SQL.
const target = portalTestDatabaseUrlV1(
  'Publication reliability requires the disposable local portal705_test cluster.',
);
const databaseName =
  'portal801_publication_' + crypto.randomUUID().replaceAll('-', '').slice(0, 12);
if (!/^portal801_publication_[a-f0-9]{12}$/u.test(databaseName))
  throw new Error('Invalid disposable database name.');
const cluster = postgres(target.toString(), { max: 1, onnotice: () => undefined });
const clients: ReturnType<typeof postgres>[] = [];
let created = false;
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

/** While somebody else is at work: a student (no year) or a writer of the school year. */
async function whileHeld(holder: 'student' | 'year', run: () => Promise<void>) {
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
  const hold = async () => {
    entered();
    await gate;
  };
  const holding =
    holder === 'year' ? yearTransactionV1(peer, 2026, hold) : accountTransactionV1(peer, hold);
  void holding.catch(failed);
  try {
    await acquired;
    await run();
  } finally {
    release();
    await holding;
  }
}

/** An option of the class, saved with the version just read. */
async function saveOption() {
  const read = await readApiV2(portal).query(readContextV2(), {
    contractVersion: 1,
    operation: 'settings',
    scope: READ_CLASS_V2,
    page: { limit: 50 },
  });
  if (read.state !== 'settings') throw new Error(read.state);
  const saved = await readApiV2(portal).command(
    { ...readContextV2(), capability: 'platform.settings.write' },
    {
      contractVersion: 1,
      operation: 'settings-set',
      scope: READ_CLASS_V2,
      value: { showPartials: !read.settings.value.showPartials },
      expectedVersion: read.settings.version,
      idempotencyKey: crypto.randomUUID(),
      acknowledgeImmediateEffect: true,
    },
  );
  return saved.state;
}
it("makes the year's writers go one at a time, and a student's work never holds them", async () => {
  await whileHeld('student', async () => {
    expect(await saveOption()).toBe('committed');
  });
  await whileHeld('year', async () => {
    expect(await saveOption()).toBe('unavailable');
  });
  expect(await saveOption()).toBe('committed');
});
// One snapshot SELECT that does not wait for the lock of the school year.
it.each(['publication', 'settings'] as const)(
  'answers %s even while a writer holds the year',
  async (operation) => {
    await whileHeld('year', async () => {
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
