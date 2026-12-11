import postgres from 'postgres';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { adminReadCasesV2 } from './read-cases-v2';
import {
  installAdminReadFixtureV2,
  readAccountIdV2,
  readApiV2,
  readContextV2,
  READ_CLASS_V2,
  READ_SCHOOL_V2,
  READ_TENANT_V2,
  resetAdminReadFixtureV2,
} from './read-fixture-v2';
import type { StudentPortalPostgresSqlV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import { portalAdminRpcV1 } from '../../../server/student-portal/composition/admin-v1';
import { portalTestDatabaseUrlV1 } from '../support/postgres-target-v1';

// Never use a production URL or an existing database for the destructive fixture.
const target = portalTestDatabaseUrlV1(
  'The admin-read suite requires the disposable local portal705_test cluster.',
);
const databaseName = 'portal746_read_' + crypto.randomUUID().replaceAll('-', '').slice(0, 12);
if (!/^portal746_read_[a-f0-9]{12}$/u.test(databaseName))
  throw new Error('Invalid disposable database name.');
const cluster = postgres(target.toString(), { max: 1, onnotice: () => undefined });
const clients: ReturnType<typeof postgres>[] = [];
let created = false;
let admin: StudentPortalPostgresSqlV1;
let portal: StudentPortalPostgresSqlV1;
let gradebook: StudentPortalPostgresSqlV1;
let calls = 0;
function connection(role?: string) {
  const url = new URL(target);
  url.pathname = '/' + databaseName;
  if (role) url.username = role;
  return url.toString();
}
function client(role?: string) {
  const sql = postgres(connection(role), { max: 1, onnotice: () => undefined });
  clients.push(sql);
  return sql;
}
function measured(sql: StudentPortalPostgresSqlV1): StudentPortalPostgresSqlV1 {
  return {
    unsafe: async (query, values) => {
      calls++;
      return sql.unsafe(query, values);
    },
    begin: (run) =>
      sql.begin((tx) =>
        run({
          unsafe: async (query, values) => {
            calls++;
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
  admin = owner as unknown as StudentPortalPostgresSqlV1;
  await installAdminReadFixtureV2(
    { exec: (query) => owner.unsafe(query, [], { prepare: false }) },
    admin,
  );
  portal = measured(client('student_portal_app') as unknown as StudentPortalPostgresSqlV1);
  gradebook = client('gradebook_app') as unknown as StudentPortalPostgresSqlV1;
});
afterAll(async () => {
  for (const sql of clients) await sql.end({ timeout: 2 });
  if (created) await cluster.unsafe('DROP DATABASE ' + databaseName);
  await cluster.end({ timeout: 2 });
});
adminReadCasesV2(() => ({
  sql: portal,
  admin,
  gradebook,
  calls: () => calls,
  resetCalls: () => {
    calls = 0;
  },
}));
// Native PostgreSQL only: inserting and removing 5,001 fixtures costs ~25 s; it proves bounded
// correctness, not latency.
it('refuses an oversized overview instead of returning truncated school totals', async () => {
  await resetAdminReadFixtureV2(admin);
  // Open accounts only: closed ones leave the totals (owner decision 10/11/2026).
  await admin.unsafe(`INSERT INTO gradebook.aluno(id,ano,nome)
    SELECT 760000+n,2026,'SYNTHETIC OVERSIZED '||n FROM generate_series(1000,6000) n`);
  await admin.unsafe(`INSERT INTO student_portal.account(id,gradebook_student_id,auth_state,eligibility)
    SELECT ('74600000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid,760000+n,'pending-activation','unresolved'
    FROM generate_series(1000,6000) n`);
  try {
    const response = await readApiV2(portal).query(readContextV2(), {
      contractVersion: 2,
      operation: 'overview',
      scope: READ_SCHOOL_V2,
      page: { limit: 100 },
    });
    expect(response.state).toBe('unavailable');
    expect(response).not.toHaveProperty('counts');
  } finally {
    await admin.unsafe(
      'DELETE FROM student_portal.account WHERE id BETWEEN $1::uuid AND $2::uuid',
      [readAccountIdV2(1000), readAccountIdV2(6000)],
    );
    await admin.unsafe('DELETE FROM gradebook.aluno WHERE id BETWEEN 761000 AND 766000');
  }
}, 90_000);
it('uses the real private RPC composition, restricted role and read-only transaction ordering', async () => {
  const keys = JSON.stringify({ '1': Buffer.alloc(32, 7).toString('base64') });
  const env = {
    PORTAL_ENVIRONMENT: 'production',
    PORTAL_ORIGIN: 'https://aluno.escolaieda.com',
    PORTAL_ADMIN_TENANT_ID: READ_TENANT_V2,
    PORTAL_SERVING_ENABLED: 'true',
    PORTAL_ADMIN_READ: { limit: async () => ({ success: true }) },
    PORTAL_DB: { connectionString: connection('student_portal_app') },
    QR_HMAC_KEYS: keys,
    PASSWORD_PEPPER: keys,
  };
  const result = await portalAdminRpcV1(env, 'query', readContextV2(), {
    contractVersion: 2,
    operation: 'accounts-read',
    scope: READ_CLASS_V2,
    page: { limit: 100 },
  });
  expect(result).toMatchObject({ contractVersion: 2, state: 'accounts-read' });
  await expect(portal.unsafe('SELECT * FROM gradebook.aluno')).rejects.toThrow();
  // A V1 read reaches the API behind the audit wrapper: the Auditoria must be served there too.
  const audit = await portalAdminRpcV1(env, 'query', readContextV2(), {
    contractVersion: 1,
    operation: 'audit',
    scope: READ_SCHOOL_V2,
    page: { limit: 1 },
  });
  expect(audit).toMatchObject({ contractVersion: 1, state: 'audit' });
});
