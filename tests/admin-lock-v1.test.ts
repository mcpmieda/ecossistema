// @vitest-environment node
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  endSessionsOfV1,
  isSessionRevokedV1,
  revokeSessionV1,
  setSessionRevocationPortForTestsV1,
  takeOnceV1,
} from '../server/auth/session-revocation-v1';
import { lockRequestsV1, type HeldChangeV1 } from '../server/platform/lock/lock-requests-v1';
import { testEnv } from './fixtures';

/** The real facade over a real PostgreSQL: only the driver is this one. */
const database = vi.hoisted(() => ({
  run: async (_query: string, _parameters: readonly unknown[]): Promise<{ rows: unknown[] }> => ({
    rows: [],
  }),
}));
vi.mock('postgres', () => ({
  default: () => ({
    unsafe: async (query: string, parameters: readonly unknown[] = []) => {
      const { rows } = await database.run(query, parameters);
      return Object.assign([...rows], { count: rows.length });
    },
    begin: async () => {
      throw new Error('not used');
    },
    end: async () => undefined,
  }),
}));

const env = { ...testEnv, PROD_DB: { connectionString: 'postgres://synthetic' } } as never;
const ANA = { oid: '10000000-0000-4000-8000-0000000000a1', name: 'Ana Secretaria' };
const BIA = { oid: '10000000-0000-4000-8000-0000000000b2', name: 'Bia Secretaria' };

describe('#1744 the lock in the database', () => {
  const TABLE = 'admin_access.lock_request_v1';
  const pg = new PGlite();
  const requests = lockRequestsV1(env);
  const held: HeldChangeV1 = {
    change: 'add-member',
    input: { contractVersion: 1, operation: 'add-member', groupId: 'g', email: 'c@escola.example' },
    subject: 'Carla Nova (c@escola.example)',
    detail: null,
  };
  const as = async <T>(role: string, work: () => Promise<T>): Promise<T> => {
    await pg.exec(`SET ROLE ${role}`);
    try {
      return await work();
    } finally {
      await pg.exec('RESET ROLE');
    }
  };
  /** The one request waiting. */
  const onlyId = async () => (await requests.waiting(BIA))[0]!.id;

  beforeAll(async () => {
    const sql = (file: string) => readFileSync(`migrations/${file}`, 'utf8');
    await pg.exec('CREATE ROLE gradebook_app; CREATE ROLE student_portal_app; CREATE ROLE anon;');
    await pg.exec(sql('admin-access/0001_area_grant_v1.sql'));
    await pg.exec(sql('admin-session/0001_revoked_session_v1.sql'));
    // Supabase's scheduler: here it only keeps what it was asked to run.
    await pg.exec(`CREATE SCHEMA cron; CREATE TABLE cron.job(name text, schedule text, command text);
      CREATE FUNCTION cron.schedule(text, text, text) RETURNS void LANGUAGE sql
        AS 'INSERT INTO cron.job VALUES ($1, $2, $3)';`);
    await pg.exec(sql('admin-access/0008_account_history_v1.sql'));
    await pg.exec(sql('admin-access/0009_lock_request_v1.sql'));
    database.run = (query, parameters) =>
      as('gradebook_app', () => pg.query(query, [...parameters]));
  });
  afterAll(() => pg.close());

  it('keeps a change once, as it was asked, and only somebody else approves it', async () => {
    expect(await requests.add(held, ANA)).toBe(true);
    // Asked again, by whoever it is, it is the same request.
    expect(await requests.add(held, ANA)).toBe(false);
    expect(await requests.add(held, BIA)).toBe(false);
    const seen = { askedBy: ANA.name, change: held.change, subject: held.subject, detail: null };
    expect(await requests.waiting(ANA)).toMatchObject([{ ...seen, mine: true }]);
    expect(await requests.waiting(BIA)).toMatchObject([{ ...seen, mine: false }]);

    const id = await onlyId();
    expect(await requests.answer(id, true, ANA)).toBeNull();
    expect(await requests.answer(id, true, BIA)).toEqual({
      ...held,
      askedBy: ANA.name,
      answer: 'approved',
    });
    expect(await requests.waiting(BIA)).toEqual([]);
    expect(await requests.answer(id, true, BIA)).toBeNull();

    // The change failed: it waits again, and somebody refuses it.
    await requests.reopen(id);
    expect(await onlyId()).toBe(id);
    expect(await requests.answer(id, false, BIA)).toMatchObject({ answer: 'refused' });
    await requests.reopen(id);
    expect(await requests.waiting(BIA)).toEqual([]);
  });

  it('whoever asked gives up, and nobody answers after three days', async () => {
    expect(await requests.add(held, ANA)).toBe(true);
    expect(await requests.answer(await onlyId(), false, ANA)).toMatchObject({
      answer: 'withdrawn',
    });
    expect(await requests.add(held, ANA)).toBe(true);
    const id = await onlyId();
    await pg.exec(`UPDATE ${TABLE} SET asked_at = now() - interval '73 hours' WHERE id = '${id}'`);
    expect(await requests.waiting(BIA)).toEqual([]);
    expect(await requests.answer(id, true, BIA)).toBeNull();
    expect(await requests.add(held, ANA)).toBe(true);
    await requests.answer(await onlyId(), false, BIA);
  });

  it('tells the approver of an account that is new, or had its password or MFA changed', async () => {
    const person = '20000000-0000-4000-8000-000000000001';
    const isFresh = async () => (await requests.waiting(BIA)).map((request) => request.isFresh);
    const change = (action: string, outcome: string, days: number) =>
      pg.exec(`TRUNCATE admin_access.account_change_v1;
        INSERT INTO admin_access.account_change_v1
          (at, actor_oid, actor_name, action, account_id, account, outcome)
        VALUES (now() - interval '${days} days', '${ANA.oid}', 'Ana', '${action}', '${person}',
          'c@escola.example', '${outcome}')`);
    // By the person of a group, by the account of a change, and with nobody yet.
    await requests.add({ ...held, input: { personId: person } }, ANA);
    await requests.add({ ...held, change: 'edit', input: { accountId: person } }, ANA);
    await requests.add({ ...held, change: 'create', input: { name: 'x' } }, ANA);
    expect(await isFresh()).toEqual([false, false, false]);
    for (const action of ['create', 'reset-password', 'reset-mfa']) {
      await change(action, 'done', 6);
      expect(await isFresh()).toEqual([true, true, false]);
    }
    for (const [action, outcome, days] of [
      ['reset-password', 'failed', 1],
      ['reset-password', 'done', 8],
      ['disable', 'done', 1],
    ] as const) {
      await change(action, outcome, days);
      expect(await isFresh()).toEqual([false, false, false]);
    }
    for (const { id } of await requests.waiting(BIA)) await requests.answer(id, false, BIA);
  });

  it('the database itself asks for two people, and keeps what was asked as it was', async () => {
    await requests.add(held, ANA);
    const approve = (by: string) =>
      `UPDATE ${TABLE} SET answer = 'approved', answered_at = now(), answered_by_oid = '${by}',
         answered_by = 'x' WHERE answer IS NULL`;
    await expect(pg.exec(approve(ANA.oid))).rejects.toThrow(/two_people/u);
    const app = (statement: string) => as('gradebook_app', () => pg.exec(statement));
    for (const statement of [
      `DELETE FROM ${TABLE}`,
      `UPDATE ${TABLE} SET input = '{}'`,
      `UPDATE ${TABLE} SET asked_by_oid = '${BIA.oid}'`,
    ])
      await expect(app(statement)).rejects.toThrow(/permission denied/u);
    for (const role of ['student_portal_app', 'anon'])
      await expect(as(role, () => pg.exec(`SELECT 1 FROM ${TABLE}`))).rejects.toThrow(
        /permission denied/u,
      );
    await requests.answer(await onlyId(), false, BIA);
  });

  it('lasts five months', async () => {
    const count = async () =>
      (await pg.query<{ n: number }>(`SELECT count(*)::int AS n FROM ${TABLE}`)).rows[0]!.n;
    const before = await count();
    await pg.exec(`UPDATE ${TABLE} SET asked_at = now() - interval '5 months 1 day'
      WHERE id = (SELECT id FROM ${TABLE} LIMIT 1)`);
    const { rows } = await pg.query<{ command: string }>(
      "SELECT command FROM cron.job WHERE name LIKE '%lock-request%'",
    );
    expect(rows).toHaveLength(1);
    await pg.exec(rows[0]!.command);
    expect(await count()).toBe(before - 1);
  });

  it('ends every session a person had, by the hour each began, and nobody else’s', async () => {
    const now = Math.floor(Date.now() / 1000);
    /** Asked by another instance, that knows nothing yet. */
    const isOut = (sid: string, oid: string, authenticatedAt: number) => {
      setSessionRevocationPortForTestsV1(undefined);
      return isSessionRevokedV1(env, {
        sid: sid.repeat(22),
        oid,
        authenticatedAt,
        exp: now + 3600,
      });
    };
    expect(await isOut('a', ANA.oid, now - 60)).toBe(false);
    // The second time, the last hour is the one that counts.
    for (const oid of [ANA.oid, ANA.oid.toUpperCase()]) await endSessionsOfV1(env, oid);
    expect(await isOut('a', ANA.oid, now - 60)).toBe(true);
    expect(await isOut('b', ANA.oid, now + 60)).toBe(false);
    expect(await isOut('c', BIA.oid, now - 60)).toBe(false);
    // Kept for as long as the longest session could last.
    const { rows } = await pg.query(
      `SELECT expires_at > now() + interval '29 days' AS lasts FROM admin_session.revoked_v1`,
    );
    expect(rows).toEqual([{ lasts: true }]);
  });

  it('a password typed for one change serves once, on every instance', async () => {
    const id = 'P'.repeat(22);
    const exp = Math.floor(Date.now() / 1000) + 600;
    expect(await takeOnceV1(env, id, exp)).toBe(true);
    expect(await takeOnceV1(env, id, exp)).toBe(false);
    // Used ids leave with the ended sessions, once nothing could use them.
    await pg.exec(`UPDATE admin_session.revoked_v1 SET expires_at = now() - interval '1 second'`);
    await revokeSessionV1(env, 'S'.repeat(22), exp);
    const { rows } = await pg.query('SELECT sid FROM admin_session.revoked_v1');
    expect(rows).toEqual([{ sid: 'S'.repeat(22) }]);
    // Without a database nobody can tell whether it was used: it does not serve.
    await expect(takeOnceV1(testEnv as never, id, exp)).rejects.toThrow();
  });
});
