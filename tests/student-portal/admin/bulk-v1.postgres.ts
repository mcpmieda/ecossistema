import postgres from 'postgres';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { BulkAdminV1 } from '../../../server/student-portal/admin/bulk-v1';
import { QrServiceV1 } from '../../../server/student-portal/auth/qr-service-v1';
import { PortalCryptoV1 } from '../../../server/student-portal/crypto/crypto-v1';
import type {
  StudentPortalPostgresQueryV1,
  StudentPortalPostgresSqlV1,
} from '../../../server/student-portal/persistence/postgres-persistence-v1';
import { installSchoolSchemaV1, registerStudentsV1 } from '../../support/school-database-v1';
import { ACADEMIC_FIXTURE_SQL_V1 } from '../academic/academic-fixture-v1';
import { portalTestDatabaseUrlV1 } from '../support/postgres-target-v1';

const target = portalTestDatabaseUrlV1('Bulk regressions require disposable local PostgreSQL.');
const name = 'portal1102bulk_' + crypto.randomUUID().replaceAll('-', '').slice(0, 12);
const cluster = postgres(target.toString(), { max: 1, onnotice: () => undefined });
const clients: ReturnType<typeof postgres>[] = [];
let created = false;
let owner: ReturnType<typeof postgres>;
let peer: ReturnType<typeof postgres>;
let app: ReturnType<typeof postgres>;
let sql: StudentPortalPostgresSqlV1;
let bulk: BulkAdminV1;
let timeOffset = 0;
const context = {
  actorId: '11111111-1111-4111-8111-111111111111',
  tenantId: '22222222-2222-4222-8222-222222222222',
  requestId: '33333333-3333-4333-8333-333333333333',
  authenticatedAt: new Date().toISOString(),
  capability: 'platform.settings.write' as const,
};
const query = {
  contractVersion: 1,
  operation: 'bulk-preview',
  action: 'block',
  scope: { kind: 'class', academicYear: 2026, classId: 910001 },
  page: { limit: 100 },
} as const;
const cryptography = new PortalCryptoV1(
  new Map([[1, new Uint8Array(32).fill(7)]]),
  new Map([[1, new Uint8Array(32).fill(8)]]),
);
const secret = 'synthetic-native-bulk-key-'.repeat(4);
function client(role?: string, max = 1) {
  const url = new URL(target);
  url.pathname = '/' + name;
  if (role) url.username = role;
  const connection = postgres(url.toString(), {
    max,
    onnotice: () => undefined,
    connection: { lock_timeout: 5000, statement_timeout: 10000 },
  });
  clients.push(connection);
  return connection;
}
function wrap(connection: ReturnType<typeof postgres>): StudentPortalPostgresSqlV1 {
  const run = async <R extends Record<string, unknown>>(
    tx: StudentPortalPostgresQueryV1,
    statement: string,
    parameters?: readonly unknown[],
  ) => {
    const rows = await tx.unsafe<R>(statement, parameters);
    return timeOffset && statement === 'SELECT statement_timestamp() AS now'
      ? ([{ now: new Date(Date.now() + timeOffset) }] as unknown as R[])
      : rows;
  };
  const base = connection as unknown as StudentPortalPostgresSqlV1;
  return {
    unsafe: (statement, parameters) => run(base, statement, parameters),
    begin: (operation) =>
      base.begin((tx) =>
        operation({ unsafe: (statement, parameters) => run(tx, statement, parameters) }),
      ),
  };
}
async function input(action: 'block' | 'qr-regenerate' = 'block') {
  const preview = await bulk.preview(context, { ...query, action });
  const item = preview.items[0]!;
  return {
    contractVersion: 1,
    operation: 'bulk-execute',
    academicYear: 2026,
    action,
    proof: preview.proof,
    accountId: item.accountId,
    expectedVersion: item.version,
    idempotencyKey: crypto.randomUUID(),
    confirmed: true,
  };
}
beforeAll(async () => {
  await cluster.unsafe('CREATE DATABASE ' + name);
  created = true;
  owner = client();
  peer = client();
  const database = {
    exec: (statement: string) => owner.unsafe(statement, [], { prepare: false }),
  };
  await installSchoolSchemaV1(database);
  await database.exec(ACADEMIC_FIXTURE_SQL_V1);
  await registerStudentsV1(database);
  app = client('student_portal_app', 3);
  sql = wrap(app);
  bulk = new BulkAdminV1(sql, secret, new QrServiceV1(sql, cryptography, 1));
}, 30_000);
beforeEach(async () => {
  timeOffset = 0;
  await owner.unsafe(
    `TRUNCATE student_portal.audit_event,student_portal.operation_receipt;
    DELETE FROM student_portal.account;
    INSERT INTO student_portal.account(id,student_uid,auth_state)
      SELECT gen_random_uuid(),student_uid,'active' FROM gradebook.aluno;
    UPDATE gradebook.vinculo SET turma_id=910001;`,
    [],
    { prepare: false },
  );
});
afterAll(async () => {
  for (const connection of clients) await connection.end({ timeout: 2 });
  if (created) await cluster.unsafe('DROP DATABASE ' + name);
  await cluster.end({ timeout: 2 });
});

it.each([2, 3, 4, 5])(
  'leaves status %i (assistido or exit) out of bulk operations',
  async (status) => {
    // Owner decision (26/09/2026): only em curso, especial and estava no are operated on.
    await owner.unsafe('UPDATE gradebook.vinculo SET situacao=$1 WHERE aluno_id=910002', [status], {
      prepare: false,
    });
    try {
      const preview = await bulk.preview(context, query);
      expect(preview.items.map((item) => item.name)).toEqual(['SYNTHETIC ACADEMIC ONE']);
    } finally {
      await owner.unsafe('UPDATE gradebook.vinculo SET situacao=NULL', [], { prepare: false });
    }
  },
);
it('checks CAS after a transfer under the native academic lock', async () => {
  const command = await input();
  let release!: () => void;
  let locked!: () => void;
  const ready = new Promise<void>((resolve) => {
    locked = resolve;
  });
  const hold = new Promise<void>((resolve) => {
    release = resolve;
  });
  const transfer = peer.begin(async (tx) => {
    await tx.unsafe('SELECT pg_advisory_xact_lock(613,2026)');
    await tx.unsafe(
      'UPDATE gradebook.vinculo SET turma_id=910002 WHERE aluno_id=(SELECT student_id FROM student_portal.student_year_v1 WHERE account_id=$1)',
      [command.accountId],
    );
    locked();
    await hold;
  });
  await ready;
  const execution = bulk.execute(context, command);
  release();
  await transfer;
  await expect(execution).rejects.toThrow('scope-conflict');
  expect(
    (
      await owner.unsafe(
        'SELECT blocked,version::integer FROM student_portal.account WHERE id=$1',
        [command.accountId],
      )
    )[0],
  ).toEqual({ blocked: false, version: 0 });
});

it('serializes concurrent exact retries into one mutation and one successful audit', async () => {
  const command = await input();
  const [first, retry] = await Promise.all([
    bulk.execute(context, command),
    bulk.execute(context, command),
  ]);
  expect(first).toEqual(retry);
  expect(
    (
      await owner.unsafe(
        "SELECT count(*)::integer AS count FROM student_portal.audit_event WHERE kind='blocked' AND result='success'",
      )
    )[0]!.count,
  ).toBe(1);
});

it('allows only one distinct concurrent intention for the preview CAS', async () => {
  const first = await input();
  const results = await Promise.allSettled([
    bulk.execute(context, first),
    bulk.execute(context, { ...first, idempotencyKey: crypto.randomUUID() }),
  ]);
  expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
  expect(results.filter((result) => result.status === 'rejected')).toHaveLength(1);
  expect(
    (
      await owner.unsafe('SELECT version::integer FROM student_portal.account WHERE id=$1', [
        first.accountId,
      ])
    )[0]!.version,
  ).toBe(1);
});

it('recovers a lost response after proof expiry and refuses replay after 25 hours without another reset', async () => {
  const command = await input('qr-regenerate');
  const first = await bulk.execute(context, command);
  timeOffset = 6 * 60_000;
  expect(await bulk.execute(context, command)).toEqual(first);
  timeOffset = 25 * 3_600_000;
  await expect(bulk.execute(context, command)).rejects.toThrow('preview-conflict');
  expect(
    (
      await owner.unsafe(
        'SELECT count(*)::integer AS count FROM student_portal.qr_credential WHERE account_id=$1',
        [command.accountId],
      )
    )[0]!.count,
  ).toBe(1);
});

it('answers a retry with the original receipt, never a credential, and refuses it once the account is removed', async () => {
  const command = await input('qr-regenerate');
  const first = await bulk.execute(context, command);
  timeOffset = 6 * 60_000;
  expect(await bulk.execute(context, command)).toEqual(first);
  expect(Object.keys(first)).not.toContain('qr');
  await owner.unsafe('DELETE FROM student_portal.account WHERE id=$1', [command.accountId]);
  for (const idempotencyKey of [command.idempotencyKey, crypto.randomUUID()])
    await expect(bulk.execute(context, { ...command, idempotencyKey })).rejects.toThrow(
      'forbidden',
    );
  expect(
    await owner.unsafe('SELECT 1 FROM student_portal.account WHERE id=$1', [command.accountId]),
  ).toHaveLength(0);
});
