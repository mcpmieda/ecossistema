// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import {
  cloudflareClientIpV1,
  withAuditSqlV1,
} from '../../../server/student-portal/observability/audit-context-v1';
import {
  cleanupPortalV1,
  PORTAL_CLEANUP_EVERY_MINUTES_V1,
} from '../../../server/student-portal/maintenance/retention-v1';
import { portalMaintenanceHealthV1 } from '../../../server/student-portal/observability/maintenance-health-v1';
import { type StudentPortalPostgresSqlV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import { storeTransactionV1 } from '../support/store-transaction-v1';
import { roleSqlV1, schoolDatabaseV1 } from '../../support/school-database-v1';

let pg: PGlite;
let sql: StudentPortalPostgresSqlV1;
const actor = '11111111-1111-4111-8111-111111111111';
beforeAll(async () => {
  pg = await schoolDatabaseV1();
  sql = roleSqlV1(pg, 'student_portal_app');
}, 60_000);
afterAll(async () => {
  await pg?.close();
});
const event = () =>
  ({
    eventId: crypto.randomUUID(),
    at: new Date().toISOString(),
    actorId: actor,
    accountId: null,
    scope: { kind: 'school', academicYear: 2026 },
    kind: 'settings-changed',
    result: 'success',
    requestId: crypto.randomUUID(),
    version: 1,
    maskedIp: null,
  }) as const;

it('does not treat a client header without incoming Cloudflare metadata as audit authority', () => {
  const request = new Request('https://admin.escolaieda.com/api/student-portal/admin/command', {
    headers: { 'cf-connecting-ip': '192.0.2.10', 'x-forwarded-for': '198.51.100.1' },
  });
  expect(cloudflareClientIpV1(request)).toBeNull();
  Object.defineProperty(request, 'cf', { value: { colo: 'TEST' } });
  expect(cloudflareClientIpV1(request)).toBe('192.0.2.10');
  request.headers.set('cf-connecting-ip', '192.0.2.10, 198.51.100.1');
  expect(cloudflareClientIpV1(request)).toBeNull();
});

it('writes IPv4/IPv6 atomically, masks host bits, and never leaks SET LOCAL to the next transaction', async () => {
  for (const [ip, mask] of [
    ['192.0.2.10', '192.0.2.0/24'],
    ['2001:db8:abcd:1234::1', '2001:db8:abcd::/48'],
  ]) {
    const value = event();
    await storeTransactionV1(withAuditSqlV1(sql, ip!), (tx) => tx.appendAudit(value));
    const rows = await pg.query(
      'SELECT host(raw_ip) AS ip,masked_ip,extract(epoch FROM ip_expires_at-occurred_at)::integer AS seconds FROM student_portal.audit_event WHERE event_id=$1',
      [value.eventId],
    );
    expect(rows.rows[0]).toEqual({ ip, masked_ip: mask, seconds: 90 * 86400 });
  }
  const clean = event();
  await storeTransactionV1(sql, (tx) => tx.appendAudit(clean));
  expect(
    (
      await pg.query(
        'SELECT raw_ip,ip_expires_at FROM student_portal.audit_event WHERE event_id=$1',
        [clean.eventId],
      )
    ).rows[0],
  ).toEqual({ raw_ip: null, ip_expires_at: null });
  const failed = event();
  await expect(
    storeTransactionV1(withAuditSqlV1(sql, '192.0.2.50'), async (tx) => {
      await tx.appendAudit(failed);
      throw new Error('synthetic-rollback');
    }),
  ).rejects.toThrow('synthetic-rollback');
  expect(
    (
      await pg.query('SELECT event_id FROM student_portal.audit_event WHERE event_id=$1', [
        failed.eventId,
      ])
    ).rows,
  ).toHaveLength(0);
  expect(() => withAuditSqlV1(sql, '192.0.2.1/24')).toThrow();
});

it('bounds physical retention and repeats safely without deleting current audit metadata', async () => {
  await pg.exec('TRUNCATE student_portal.audit_event');
  for (let i = 0; i < 3; i++) {
    const value = event();
    await storeTransactionV1(withAuditSqlV1(sql, '192.0.2.10'), (tx) => tx.appendAudit(value));
  }
  await pg.exec(
    "UPDATE student_portal.audit_event SET occurred_at=statement_timestamp()-interval '91 days',ip_expires_at=statement_timestamp()-interval '1 day'",
  );
  expect((await cleanupPortalV1(sql, 2)).rawIp).toBe(2);
  expect((await cleanupPortalV1(sql, 2)).rawIp).toBe(1);
  expect((await cleanupPortalV1(sql, 2)).rawIp).toBe(0);
  expect((await pg.query('SELECT event_id FROM student_portal.audit_event')).rows).toHaveLength(3);
  await pg.exec(
    "UPDATE student_portal.audit_event SET occurred_at=statement_timestamp()-interval '13 months'",
  );
  expect((await cleanupPortalV1(sql, 2)).audit).toBe(2);
  expect((await cleanupPortalV1(sql, 2)).audit).toBe(1);
  expect((await cleanupPortalV1(sql, 2)).audit).toBe(0);
  await expect(cleanupPortalV1(sql, 101)).rejects.toThrow();
});

it('what expires waits for the next cleanup without an alarm, and asks for it once cleanups fail to come', async () => {
  await pg.exec('TRUNCATE student_portal.audit_event');
  await storeTransactionV1(withAuditSqlV1(sql, '192.0.2.10'), (tx) => tx.appendAudit(event()));
  const expiredFor = async (minutes: number) => {
    await pg.query(
      `UPDATE student_portal.audit_event SET occurred_at=statement_timestamp()-interval '90 days'-$1*interval '1 minute',
        ip_expires_at=statement_timestamp()-$1*interval '1 minute'`,
      [minutes],
    );
    const { status, expiredIp } = await portalMaintenanceHealthV1(sql);
    return [status, expiredIp];
  };
  const every = PORTAL_CLEANUP_EVERY_MINUTES_V1;
  // The minute itself takes some seconds, and the wait is as long as the interval.
  expect(await expiredFor(1)).toEqual(['normal', 0]);
  expect(await expiredFor(every + 1)).toEqual(['normal', 0]);
  expect(await expiredFor(2 * every)).toEqual(['attention', 1]);
  expect(await expiredFor(3 * every)).toEqual(['attention', 1]);
  expect(await expiredFor(4 * every)).toEqual(['intervention', 1]);
  // The events of a year ago, whose IP left long before, wait the same way.
  const yearOld = async (minutes: number) => {
    await pg.query(
      `UPDATE student_portal.audit_event SET raw_ip=NULL,ip_expires_at=NULL,
        occurred_at=statement_timestamp()-interval '12 months'-$1*interval '1 minute'`,
      [minutes],
    );
    const { status, expiredAudit } = await portalMaintenanceHealthV1(sql);
    return [status, expiredAudit];
  };
  expect(await yearOld(every + 1)).toEqual(['normal', 0]);
  expect(await yearOld(2 * every)).toEqual(['attention', 1]);
});

it('removes Portal entries 5 months after the login only once they are revoked or expired', async () => {
  const account = crypto.randomUUID();
  await pg.query(
    `WITH person AS (INSERT INTO gradebook.student_identity(id) VALUES ($1) RETURNING id)
    INSERT INTO student_portal.account(id,student_uid,auth_state) SELECT id,id,'active' FROM person`,
    [account],
  );
  const session = async (created: string, expires: string, revoked: boolean) => {
    const id = crypto.randomUUID();
    await pg.query(
      `INSERT INTO student_portal.session(id,account_id,token_hash,security_version,created_at,expires_at,revoked_at,persistent)
      VALUES ($1,$2,$3,0,statement_timestamp()-$4::interval,statement_timestamp()+$5::interval,
        CASE WHEN $6::boolean THEN statement_timestamp() END,true)`,
      [id, account, crypto.randomUUID(), created, expires, revoked],
    );
    return id;
  };
  await session('6 months', '-5 months', false);
  await session('6 months', '6 months', true);
  const kept = [
    await session('6 months', '6 months', false),
    await session('4 months', '-3 months', false),
  ].sort();
  expect((await cleanupPortalV1(sql, 1)).sessions).toBe(1);
  expect((await cleanupPortalV1(sql, 100)).sessions).toBe(1);
  expect((await cleanupPortalV1(sql, 100)).sessions).toBe(0);
  expect(
    (await pg.query<{ id: string }>('SELECT id FROM student_portal.session ORDER BY id')).rows.map(
      (row) => row.id,
    ),
  ).toEqual(kept);
});
