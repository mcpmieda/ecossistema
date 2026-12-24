// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PortalAdminApiV1 } from '../../../server/student-portal/admin/api-v1';
import { PortalCryptoV1 } from '../../../server/student-portal/crypto/crypto-v1';
import {
  openPortalV1,
  roleSqlV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedMarksV1,
  seedStudentV1,
  seedYearV1,
} from '../../support/school-database-v1';

/** The Painel do Aluno of two school years over the whole schema, under the Portal's own role. */
const ACTOR = '11111111-1111-4111-8111-111111111111';
const TENANT = '22222222-2222-4222-8222-222222222222';
let pg: PGlite;
let api: PortalAdminApiV1;
const context = () => ({
  actorId: ACTOR,
  tenantId: TENANT,
  requestId: crypto.randomUUID(),
  authenticatedAt: new Date().toISOString(),
  capability: 'platform.settings.write' as const,
});
const query = (input: object) => api.query(context(), { page: {}, ...input });
const command = (input: object) =>
  api.command(context(), {
    contractVersion: 1,
    idempotencyKey: crypto.randomUUID(),
    ...input,
  });
const accounts = async (academicYear: number) => {
  const read = await query({
    contractVersion: 2,
    operation: 'accounts-read',
    scope: { kind: 'class', academicYear, classId: academicYear },
  });
  if (read.state !== 'accounts-read') throw new Error(read.state);
  return read;
};
const removable = async () => {
  const read = await query({
    contractVersion: 2,
    operation: 'removable-accounts',
    scope: { kind: 'school', academicYear: 2026 },
  });
  if (read.state !== 'removable-accounts') throw new Error(read.state);
  return read;
};

let continues: string;
let finished: string;
let failed: string;
let left: string;
let noBirth: string;
beforeAll(async () => {
  pg = await schoolDatabaseV1();
  api = new PortalAdminApiV1(roleSqlV1(pg, 'student_portal_app'), {
    scopedPublication: true,
    tenantId: TENANT,
    cursorSecret: 'synthetic-cursor-secret-'.repeat(4),
    cryptoPort: new PortalCryptoV1(
      new Map([[1, new Uint8Array(32).fill(7)]]),
      new Map([[1, new Uint8Array(32).fill(8)]]),
    ),
    qrKeyVersion: 1,
  });
  await seedYearV1(pg, 2026, schoolDayV1(-300));
  await openPortalV1(pg, 2026);
  await seedYearV1(pg, 2027, schoolDayV1(30));
  continues = await seedStudentV1(pg, 1, { 2026: null, 2027: null });
  // A special student is approved without marks.
  finished = await seedStudentV1(pg, 2, { 2026: 1 });
  failed = await seedStudentV1(pg, 3, { 2026: null });
  left = await seedStudentV1(pg, 4, { 2026: 4 });
  noBirth = await seedStudentV1(pg, 5, { 2026: null, 2027: null }, null);
  await seedMarksV1(pg, 2026, 12);
}, 60_000);
afterAll(async () => {
  await pg?.close();
});

describe('the class list and the first cards', () => {
  it('lists everybody in the class, with or without a card, and never who left', async () => {
    const { items } = await accounts(2026);
    expect(items.map((item) => [item.accountId, item.state, item.version])).toEqual([
      [continues, null, 0],
      [finished, null, 0],
      [failed, null, 0],
      [noBirth, null, 0],
    ]);
    expect(items[0]).toMatchObject({
      name: 'ESTUDANTE INVENTADO 1',
      link: { academicYear: 2026, studentId: 20260001 },
      firstAccess: { state: 'qr-missing', qrIssued: false, recoveryReady: true },
      access: { state: 'resolved', enabled: true, accessPermitted: false },
    });
    expect(items[3]!.firstAccess.state).toBe('birth-missing');
    expect(
      await query({
        contractVersion: 2,
        operation: 'overview',
        scope: { kind: 'school', academicYear: 2026 },
      }),
    ).toMatchObject({ counts: { accounts: 4, withoutCard: 4, active: 0 } });
  });

  it('prints a class at once, creating the accounts, with only the name on the card', async () => {
    const batch = (accountIds: string[], expectedVersion: number) =>
      command({
        operation: 'qr-batch',
        academicYear: 2026,
        classId: 2026,
        accountIds,
        expectedVersion,
        confirmed: true,
      });
    const { scopeVersion } = await accounts(2026);
    // Who has no birth year could not get in with the card, so nobody of that batch gets one.
    expect(await batch([continues, noBirth], scopeVersion)).toMatchObject({ state: 'conflict' });
    expect((await pg.query('SELECT id FROM student_portal.account')).rows).toEqual([]);
    expect(await batch([left], scopeVersion)).toMatchObject({ state: 'forbidden' });

    const printed = await batch([continues, finished, failed], scopeVersion);
    expect(printed).toMatchObject({
      state: 'qr',
      cards: [
        { accountId: continues, mode: 'qr-name', name: 'ESTUDANTE INVENTADO 1' },
        { accountId: finished, mode: 'qr-name' },
        { accountId: failed, mode: 'qr-name' },
      ],
    });
    expect(JSON.stringify(printed)).not.toContain('6º ANO A');
    expect(
      (
        await pg.query(
          'SELECT id::text,student_uid::text,auth_state FROM student_portal.account ORDER BY id',
        )
      ).rows,
    ).toEqual(
      [continues, finished, failed].map((id) => ({
        id,
        student_uid: id,
        auth_state: 'pending-activation',
      })),
    );
  });

  it('shows as without a card who only has the account the Portal of before opened', async () => {
    await pg.query(
      "INSERT INTO student_portal.account(id,student_uid,auth_state) VALUES ($1,$1,'pending-activation')",
      [noBirth],
    );
    const { items } = await accounts(2027);
    expect(items.find((item) => item.accountId === noBirth)).toMatchObject({
      state: null,
      firstAccess: { qrIssued: false },
    });
    const overview = await query({
      contractVersion: 2,
      operation: 'overview',
      scope: { kind: 'school', academicYear: 2027 },
    });
    expect(overview).toMatchObject({
      counts: { withoutCard: items.filter((item) => !item.firstAccess.qrIssued).length },
    });
    await pg.query('DELETE FROM student_portal.account WHERE id=$1', [noBirth]);
  });

  it('has no term report of a year whose lessons are still to begin', async () => {
    expect(
      await query({
        contractVersion: 2,
        operation: 'closing-preview',
        scope: { kind: 'account', academicYear: 2027, accountId: continues },
      }),
    ).toMatchObject({ state: 'closing-preview', available: false });
  });

  it('has the same account in both years, and each year its own rules', async () => {
    const next = await accounts(2027);
    expect(next.items).toMatchObject([
      { accountId: continues, link: { academicYear: 2027 }, firstAccess: { qrIssued: true } },
      { accountId: noBirth, state: null },
    ]);
    const settings = async (academicYear: number) => {
      const read = await query({
        contractVersion: 1,
        operation: 'settings',
        scope: { kind: 'account', academicYear, accountId: continues },
      });
      if (read.state !== 'settings') throw new Error(read.state);
      return read.settings;
    };
    const before = await settings(2027);
    expect(
      await command({
        operation: 'settings-set',
        scope: { kind: 'account', academicYear: 2027, accountId: continues },
        expectedVersion: before.version,
        acknowledgeImmediateEffect: true,
        value: { showPartials: false },
      }),
    ).toMatchObject({ state: 'committed' });
    expect((await settings(2027)).value.showPartials).toBe(false);
    expect((await settings(2026)).value.showPartials).toBe(true);
  });

  it('acts on a class of the next year with the preview of that year', async () => {
    const preview = await query({
      contractVersion: 1,
      operation: 'bulk-preview',
      action: 'block',
      scope: { kind: 'class', academicYear: 2027, classId: 2027 },
      page: { limit: 100 },
    });
    if (preview.state !== 'bulk-preview') throw new Error(preview.state);
    // Who has no card yet has nothing to block.
    expect(preview.totalCount).toBe(1);
    const [item] = preview.items;
    const blocked = (academicYear: number) =>
      command({
        operation: 'bulk-execute',
        academicYear,
        action: 'block',
        proof: preview.proof,
        accountId: continues,
        expectedVersion: item!.version,
        confirmed: true,
      });
    expect(await blocked(2026)).toMatchObject({ state: 'forbidden' });
    expect(await blocked(2027)).toMatchObject({ state: 'committed' });
    expect((await accounts(2026)).items[0]).toMatchObject({ accountId: continues, blocked: true });
    // The block is of the person: the record of any year tells it, a class's Auditoria only of its own.
    const told = async (scope: object) => {
      const read = await query({
        contractVersion: 1,
        operation: 'audit',
        includeEntities: true,
        scope: { academicYear: 2026, ...scope },
      });
      if (read.state !== 'audit') throw new Error(read.state);
      return read.items.filter((event) => event.kind === 'blocked' && event.result === 'success')
        .length;
    };
    expect(await told({ kind: 'account', accountId: continues })).toBe(1);
    expect(await told({ kind: 'class', classId: 2026 })).toBe(0);
  });
});

it('refuses a command of a year the school has not created, with nothing in the audit', async () => {
  const told = async () =>
    (
      await pg.query(
        "SELECT 1 FROM student_portal.audit_event WHERE scope_json->>'academicYear'='2028'",
      )
    ).rows;
  const [item] = (await accounts(2026)).items;
  expect(
    await command({
      operation: 'block',
      academicYear: 2028,
      accountId: item!.accountId,
      expectedVersion: item!.version,
      blocked: true,
      confirmed: true,
    }),
  ).toMatchObject({ state: 'invalid-request' });
  expect((await accounts(2026)).items[0]).toEqual(item);
  expect(await told()).toEqual([]);
});

describe('removing accounts', () => {
  it('before the lessons of 2027 begin nobody who finished 2026 is offered', async () => {
    expect((await removable()).items).toEqual([]);
  });

  it('with no school year in course, whoever is enrolled in any of them stays', async () => {
    const begins = (day: string | null) =>
      pg.query(
        'UPDATE student_portal.school_calendar_v1 SET starts_on=$1 WHERE academic_year=2026',
        [day],
      );
    await begins(null);
    const { items, scopeVersion } = await removable();
    expect(items).toEqual([]);
    expect(
      await command({
        operation: 'accounts-remove',
        academicYear: 2026,
        accountIds: [finished],
        expectedVersion: scopeVersion,
        confirmed: true,
      }),
    ).toMatchObject({ state: 'conflict' });
    await begins(schoolDayV1(-300));
  });

  it('after it, offers who has no class now, telling who finished the last grade', async () => {
    await pg.exec(`UPDATE student_portal.school_calendar_v1 SET starts_on='${schoolDayV1(0)}'
      WHERE academic_year=2027;`);
    const read = await removable();
    expect(read.academicYear).toBe(2027);
    expect(read.items).toEqual([
      {
        accountId: finished,
        name: 'ESTUDANTE INVENTADO 2',
        classLabel: '6º ANO A',
        academicYear: 2026,
        reason: 'finished',
      },
      expect.objectContaining({ accountId: failed, reason: 'without-class' }),
    ]);
  });

  it('removes the account, the card and the password, keeping the name in the Auditoria and the marks', async () => {
    const { scopeVersion } = await removable();
    const input = {
      operation: 'accounts-remove',
      academicYear: 2027,
      accountIds: [finished],
      expectedVersion: scopeVersion,
      confirmed: true,
    };
    // Only of the year in course, only who is offered, only over the list that was seen.
    expect(await command({ ...input, academicYear: 2026 })).toMatchObject({ state: 'conflict' });
    expect(await command({ ...input, accountIds: [continues] })).toMatchObject({
      state: 'conflict',
    });
    expect(await command({ ...input, expectedVersion: scopeVersion - 1 })).toMatchObject({
      state: 'conflict',
    });
    const idempotencyKey = crypto.randomUUID();
    const removed = await command({ ...input, idempotencyKey });
    expect(removed).toMatchObject({ state: 'committed' });
    expect(await command({ ...input, idempotencyKey })).toEqual({
      ...removed,
      requestId: expect.any(String),
    });
    for (const table of ['account', 'qr_credential'])
      expect(
        (
          await pg.query(
            `SELECT 1 FROM student_portal.${table} WHERE ${table === 'account' ? 'id' : 'account_id'}=$1`,
            [finished],
          )
        ).rows,
      ).toEqual([]);
    expect(
      (
        await pg.query(
          "SELECT subject_name,actor_id::text,result FROM student_portal.audit_event WHERE kind='account-removed'",
        )
      ).rows,
    ).toEqual([{ subject_name: 'ESTUDANTE INVENTADO 2', actor_id: ACTOR, result: 'success' }]);
    expect(
      (await pg.query('SELECT 1 FROM gradebook.nota WHERE aluno_id=20260002')).rows,
    ).toHaveLength(1);
    const after = await removable();
    expect(after.items.map((item) => item.accountId)).toEqual([failed]);
    // Never a version already seen, or an old list could be taken as current.
    expect(after.scopeVersion).toBeGreaterThan(scopeVersion);
  });
});
