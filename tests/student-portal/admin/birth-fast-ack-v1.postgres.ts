import postgres from 'postgres';
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, expect, it } from 'vitest';
import type { StudentPortalPostgresSqlV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import {
  installAdminReadFixtureV2,
  readAccountIdV2,
  READ_ACTOR_V2,
  readApiV2,
  readContextV2,
} from './read-fixture-v2';

const target = new URL(process.env.PORTAL_TEST_DATABASE_URL ?? 'http://missing.invalid');
if (
  target.protocol !== 'postgres:' ||
  target.hostname !== '127.0.0.1' ||
  target.pathname !== '/portal705_test' ||
  target.search ||
  target.hash
)
  throw new Error('Birth acknowledgement tests require disposable local PostgreSQL.');
const name = 'portal808_' + crypto.randomUUID().replaceAll('-', '').slice(0, 12);
const cluster = postgres(target.toString(), { max: 1, onnotice: () => undefined });
const clients: ReturnType<typeof postgres>[] = [];
let created = false;
let owner: ReturnType<typeof postgres>;
let sql: StudentPortalPostgresSqlV1;
let peer: StudentPortalPostgresSqlV1;
function connect(role?: string) {
  const url = new URL(target);
  url.pathname = '/' + name;
  if (role) url.username = role;
  const client = postgres(url.toString(), { max: 1, onnotice: () => undefined });
  clients.push(client);
  return client;
}
beforeAll(async () => {
  await cluster.unsafe('CREATE DATABASE ' + name);
  created = true;
  owner = connect();
  await installAdminReadFixtureV2(
    { exec: (text) => owner.unsafe(text, [], { prepare: false }) },
    owner as unknown as StudentPortalPostgresSqlV1,
  );
  await owner.unsafe(
    readFileSync('migrations/student-portal/0011_live_event_outbox_v1.sql', 'utf8'),
    [],
    { prepare: false },
  );
  sql = connect('student_portal_app') as unknown as StudentPortalPostgresSqlV1;
  peer = connect('student_portal_app') as unknown as StudentPortalPostgresSqlV1;
});
afterAll(async () => {
  for (const client of clients) await client.end({ timeout: 2 });
  if (created) await cluster.unsafe('DROP DATABASE ' + name);
  await cluster.end({ timeout: 2 });
});
const birthChangedSqlV1 = `INSERT INTO student_portal.audit_event
  (event_id,occurred_at,actor_id,account_id,scope_json,kind,result,request_id,version,masked_ip)
  VALUES ($1::uuid,statement_timestamp(),$2::uuid,$3::uuid,$4::text::jsonb,'birth-changed','success',$5::uuid,1,NULL)`;
const birthChangedV1 = (eventId: string, index: number) => [
  eventId,
  READ_ACTOR_V2,
  readAccountIdV2(index),
  JSON.stringify({ kind: 'account', academicYear: 2026, accountId: readAccountIdV2(index) }),
  crypto.randomUUID(),
];
async function command(index: number, year: string) {
  const id = readAccountIdV2(index);
  const rows = await owner.unsafe(
    `SELECT a.version::integer AS account_version,COALESCE(b.version,0)::integer AS birth_version
    FROM student_portal.account a LEFT JOIN student_portal.account_access_data b ON b.account_id=a.id WHERE a.id=$1::uuid`,
    [id],
  );
  return {
    contractVersion: 1,
    operation: 'birth-write',
    expectedVersion: rows[0]!.account_version,
    idempotencyKey: crypto.randomUUID(),
    item: {
      action: 'set',
      accountId: id,
      expectedVersion: rows[0]!.birth_version,
      year,
      confirmation: 'unconfirmed-test',
    },
  };
}
// The reconciliation still records 'birth-changed' events; each one notifies admin and student.
it('notifies the admin and the student when a birth change is committed', async () => {
  const eventId = crypto.randomUUID();
  await owner.unsafe(birthChangedSqlV1, birthChangedV1(eventId, 2));
  const notices = await owner.unsafe(
    `SELECT audience,domain,account_id::text AS account_id FROM student_portal.live_event_outbox_v1
    WHERE source_event_id=$1::uuid ORDER BY audience`,
    [eventId],
  );
  expect(notices).toEqual([
    { audience: 'admin', domain: 'portal', account_id: readAccountIdV2(2) },
    { audience: 'student', domain: 'portal', account_id: readAccountIdV2(2) },
  ]);
});
it('rejects retired birth writers and retries through the admin API without changing existing access or notices', async () => {
  const input = await command(2, '2013');
  const snapshot = () =>
    peer.unsafe(
      `SELECT a.version,a.pin_version,b.birth_year,b.version AS birth_version,
    (SELECT count(*)::integer FROM student_portal.live_event_outbox_v1 WHERE account_id=a.id) AS notices
    FROM student_portal.account a LEFT JOIN student_portal.account_access_data b ON b.account_id=a.id
    WHERE a.id=$1::uuid`,
      [readAccountIdV2(2)],
    );
  const before = await snapshot();
  const batch = {
    contractVersion: 1,
    operation: 'birth-batch',
    expectedVersion: input.expectedVersion,
    idempotencyKey: crypto.randomUUID(),
    classId: 746001,
    expectedCount: 1,
    items: [input.item],
    confirmed: true,
  };
  for (const retired of [input, input, batch, batch]) {
    expect(
      await readApiV2(sql).command(
        { ...readContextV2(), capability: 'platform.settings.write' },
        retired,
      ),
    ).toMatchObject({ state: 'invalid-request' });
    expect(await snapshot()).toEqual(before);
  }
});
it('rolls the durable notification back with its source event', async () => {
  const eventId = crypto.randomUUID();
  await expect(
    owner.begin(async (tx) => {
      await tx.unsafe(birthChangedSqlV1, birthChangedV1(eventId, 5));
      throw new Error('synthetic-rollback');
    }),
  ).rejects.toThrow('synthetic-rollback');
  const rows = await owner.unsafe(
    `SELECT
    (SELECT count(*)::integer FROM student_portal.audit_event WHERE event_id=$1::uuid) AS audit_count,
    (SELECT count(*)::integer FROM student_portal.live_event_outbox_v1 WHERE source_event_id=$1::uuid) AS notice_count`,
    [eventId],
  );
  expect(rows).toEqual([{ audit_count: 0, notice_count: 0 }]);
});
