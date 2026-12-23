// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  portalStoreV1,
  type StudentPortalPostgresSqlV1,
} from '../../../server/student-portal/persistence/postgres-persistence-v1';
import {
  roleSqlV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedStudentV1,
  seedYearV1,
} from '../../support/school-database-v1';
import { storeTransactionV1 } from '../support/store-transaction-v1';

let pg: PGlite;
let sql: StudentPortalPostgresSqlV1;
let studentUid: string;
const ACCOUNT = '11111111-1111-4111-8111-111111111111';
const ACCOUNT_TWO = '22222222-2222-4222-8222-222222222222';
/** From the clock, never fixed dates: the database refuses a proof used before it was created. */
const after = (milliseconds: number) => new Date(Date.now() + milliseconds).toISOString();
const newSession = (tokenHash: string) => ({
  id: crypto.randomUUID(),
  accountId: ACCOUNT,
  tokenHash,
  securityVersion: 0,
  expiresAt: after(86_400_000),
  revokedAt: null,
  persistent: true,
});

async function session(hash: string) {
  return (
    await pg.query<{ account_id: string; persistent: boolean; revoked_at: Date | null }>(
      'SELECT account_id,persistent,revoked_at FROM student_portal.session WHERE token_hash=$1',
      [hash],
    )
  ).rows[0];
}

beforeAll(async () => {
  pg = await schoolDatabaseV1();
  sql = roleSqlV1(pg, 'student_portal_app');
  await seedYearV1(pg, 2026, schoolDayV1(-200));
  studentUid = await seedStudentV1(pg, 1, { 2026: null }, 2012);
  await pg.query(
    "INSERT INTO student_portal.account(id,student_uid,auth_state) VALUES ($1,$2,'pending-activation')",
    [ACCOUNT, studentUid],
  );
}, 30_000);

afterAll(async () => {
  await pg?.close();
});

describe('Student Portal store over PostgreSQL', () => {
  it('orders the writers of a school year and waits for one being removed, any of them', async () => {
    const locks = await sql.begin(async (tx) => {
      await portalStoreV1(tx).lockAcademicYear(2026);
      return tx.unsafe(
        "SELECT classid::integer,objid::integer,mode FROM pg_locks WHERE locktype='advisory' ORDER BY objid",
      );
    });
    expect([...locks]).toEqual([
      { classid: 613, objid: 0, mode: 'ShareLock' },
      { classid: 613, objid: 2026, mode: 'ExclusiveLock' },
    ]);
  });

  it("reads the student's year of birth, verifiers, challenge and opaque session hashes", async () => {
    await storeTransactionV1(sql, async (tx) => {
      expect(await tx.readBirthYear(studentUid)).toBe('2012');
      expect(await tx.readBirthYear(ACCOUNT)).toBeNull();
    });

    const verifier = {
      algorithm: 'synthetic-kdf',
      parameters: { cost: 1 },
      salt: 'synthetic-salt',
      pepperVersion: 1,
      digest: 'synthetic-digest',
    };
    await storeTransactionV1(sql, async (tx) => {
      await tx.saveCredentials({
        accountId: ACCOUNT,
        credentialId: 'A'.repeat(32),
        keyVersion: 1,
        state: 'active',
        password: verifier,
      });
      await tx.saveChallenge({
        tokenHash: 'challenge-hash',
        accountId: ACCOUNT,
        securityVersion: 0,
        expiresAt: after(86_400_000),
        consumedAt: null,
      });
      await tx.saveSession(newSession('session-hash'));
    });
    expect(await storeTransactionV1(sql, async (tx) => tx.readCredentials(ACCOUNT))).toMatchObject({
      credentialId: 'A'.repeat(32),
      password: verifier,
    });
    expect(await session('session-hash')).toMatchObject({
      account_id: ACCOUNT,
      persistent: true,
      revoked_at: null,
    });
    // Once, and only for the account's security as it was when the proof was given.
    const consume = (securityVersion: number, now: string) =>
      storeTransactionV1(sql, async (tx) =>
        tx.consumeChallenge('challenge-hash', securityVersion, now),
      );
    expect(await consume(1, after(60_000))).toBe(false);
    expect(await consume(0, after(60_000))).toBe(true);
    expect(await consume(0, after(61_000))).toBe(false);
  });

  it('rolls back an account and its session as one PostgreSQL transaction', async () => {
    const before = await storeTransactionV1(sql, async (tx) => tx.findAccount(ACCOUNT));
    await expect(
      storeTransactionV1(sql, async (tx) => {
        expect(await tx.compareAndSetAccount({ ...before!, state: 'active', version: 1 }, 0)).toBe(
          true,
        );
        await tx.saveSession(newSession('rolled-back-hash'));
        throw new Error('synthetic-rollback');
      }),
    ).rejects.toThrow('synthetic-rollback');
    expect(await storeTransactionV1(sql, async (tx) => tx.findAccount(ACCOUNT))).toEqual(before);
    expect(await session('rolled-back-hash')).toBeUndefined();
  });

  it('locks several accounts in one sorted statement and refuses an unsorted list', async () => {
    await expect(
      storeTransactionV1(sql, async (tx) => {
        await tx.lockAccounts([]);
        await tx.lockAccounts([ACCOUNT, ACCOUNT_TWO]);
        return 'locked';
      }),
    ).resolves.toBe('locked');
    await expect(
      storeTransactionV1(sql, async (tx) => tx.lockAccounts([ACCOUNT_TWO, ACCOUNT])),
    ).rejects.toThrow('student-portal-account-lock-order');
  });

  it('updates account state with CAS but refuses a stale version', async () => {
    const current = await storeTransactionV1(sql, async (tx) => tx.findAccount(ACCOUNT));
    expect(current).toEqual({
      id: ACCOUNT,
      studentUid,
      state: 'pending-activation',
      blocked: false,
      version: 0,
      securityVersion: 0,
    });
    const updated = {
      ...current!,
      state: 'active' as const,
      blocked: true,
      version: 1,
      securityVersion: 1,
    };
    expect(await storeTransactionV1(sql, async (tx) => tx.compareAndSetAccount(updated, 0))).toBe(
      true,
    );
    expect(
      await storeTransactionV1(sql, async (tx) =>
        tx.compareAndSetAccount({ ...updated, version: 2 }, 0),
      ),
    ).toBe(false);
  });

  it('stores idempotency receipts and append-only audit events without secrets', async () => {
    const key = '44444444-4444-4444-8444-444444444444';
    await storeTransactionV1(sql, async (tx) => {
      await tx.saveIdempotency({
        key,
        actorId: ACCOUNT,
        requestDigest: 'a'.repeat(64),
        operationId: '55555555-5555-4555-8555-555555555555',
        version: 1,
        // After the database's own now (created_at): a past date fails the expiry check.
        expiresAt: '2099-12-01T12:00:00.000Z',
      });
      await tx.appendAudit({
        eventId: '66666666-6666-4666-8666-666666666666',
        at: '2026-11-01T12:00:00.000Z',
        actorId: ACCOUNT,
        accountId: ACCOUNT,
        scope: { kind: 'account', academicYear: 2026, accountId: ACCOUNT },
        kind: 'blocked',
        result: 'success',
        requestId: '77777777-7777-4777-8777-777777777777',
        version: 1,
        maskedIp: null,
      });
    });
    expect(
      await storeTransactionV1(sql, async (tx) => tx.readIdempotency(key, ACCOUNT)),
    ).toMatchObject({ key, requestDigest: 'a'.repeat(64), version: 1 });
    expect(
      (
        await pg.query(
          `SELECT kind,result,raw_ip FROM student_portal.audit_event WHERE event_id='66666666-6666-4666-8666-666666666666'`,
        )
      ).rows,
    ).toEqual([{ kind: 'blocked', result: 'success', raw_ip: null }]);
  });

  it('revokes one session or all that are still open, once', async () => {
    const [one, other] = [newSession('one-hash'), newSession('other-hash')];
    const revoke = (revokedAt: string, sessionId?: string) =>
      storeTransactionV1(sql, async (tx) => tx.revokeSessions(ACCOUNT, revokedAt, sessionId));
    await storeTransactionV1(sql, async (tx) => {
      await tx.saveSession(one);
      await tx.saveSession(other);
    });
    const first = after(1000);
    expect(await revoke(first, one.id)).toBe(1);
    expect((await session('one-hash'))?.revoked_at?.toISOString()).toBe(first);
    expect((await session('other-hash'))?.revoked_at).toBeNull();
    // The one of the test above and the other: the first keeps the moment it was revoked.
    expect(await revoke(after(2000))).toBe(2);
    expect((await session('one-hash'))?.revoked_at?.toISOString()).toBe(first);
    expect(await revoke(after(3000))).toBe(0);
  });
});
