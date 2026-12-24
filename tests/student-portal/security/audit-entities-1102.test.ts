// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { adminQueryV1 } from '../../../shared/student-portal-contracts/admin-v1';
import { withAuditSqlV1 } from '../../../server/student-portal/observability/audit-context-v1';
import { readAuditV1 } from '../../../server/student-portal/admin/queries-v1';
import { AdminCursorV1 } from '../../../server/student-portal/admin/cursor-v1';
import { type StudentPortalPostgresSqlV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import { storeTransactionV1 } from '../support/store-transaction-v1';
import { schoolDatabaseV1 } from '../../support/school-database-v1';
import { ACADEMIC_FIXTURE_SQL_V1 } from '../academic/academic-fixture-v1';
let pg: PGlite;
let sql: StudentPortalPostgresSqlV1;
let account: string;
const actor = '11111111-1111-4111-8111-111111111111';
const cursor = new AdminCursorV1('synthetic-audit-entities-1102-secret-'.repeat(3));
const event = () =>
  ({
    eventId: crypto.randomUUID(),
    at: new Date().toISOString(),
    actorId: actor,
    accountId: account,
    scope: { kind: 'account', academicYear: 2026, accountId: account },
    kind: 'settings-changed',
    result: 'success',
    requestId: crypto.randomUUID(),
    version: 1,
    maskedIp: null,
  }) as const;
const query = (extra: Record<string, unknown> = {}) =>
  adminQueryV1.parse({
    contractVersion: 1,
    operation: 'audit',
    scope: { kind: 'school', academicYear: 2026 },
    page: { limit: 100 },
    ...extra,
  });
const read = (extra: Record<string, unknown> = {}) =>
  readAuditV1(sql, query(extra), actor, new Date(), cursor);
beforeAll(async () => {
  pg = await schoolDatabaseV1();
  await pg.exec(ACADEMIC_FIXTURE_SQL_V1);
  account = (
    await pg.query<{ id: string }>(
      `INSERT INTO student_portal.account(id,student_uid,auth_state)
      SELECT gen_random_uuid(),student_uid,'active' FROM gradebook.aluno WHERE id=910001 RETURNING id`,
    )
  ).rows[0]!.id;
  sql = {
    unsafe: async <R extends Record<string, unknown>>(q: string, args?: readonly unknown[]) =>
      (await pg.query<R>(q, [...(args ?? [])])).rows,
    begin: (op) =>
      pg.transaction((tx) =>
        op({
          unsafe: async <R extends Record<string, unknown>>(q: string, args?: readonly unknown[]) =>
            (await tx.query<R>(q, [...(args ?? [])])).rows,
        }),
      ),
  };
}, 30_000);
afterAll(async () => {
  await pg?.close();
});
it('gives the entities only when asked, and unknown ones of an event from before them as null', async () => {
  const old = event();
  await storeTransactionV1(sql, (tx) => tx.appendAudit(old));
  await pg.exec(
    'UPDATE student_portal.audit_event SET actor_name=NULL,subject_name=NULL,subject_class_id=NULL,subject_class_label=NULL',
  );
  const plain = await read();
  expect('items' in plain && plain.items?.[0]).not.toHaveProperty('entities');
  const enriched = await read({ includeEntities: true });
  expect('items' in enriched && enriched.items?.[0]?.entities).toEqual({
    actorName: null,
    subjectName: null,
    classId: null,
    classLabel: null,
  });
});
it('captures verified operator and immutable entity snapshots; class transfer does not rewrite history', async () => {
  await pg.exec('TRUNCATE student_portal.audit_event');
  await storeTransactionV1(
    withAuditSqlV1(sql, '192.0.2.4', { actorId: actor, actorName: 'SYNTHETIC OPERATOR' }),
    (tx) => tx.appendAudit(event()),
  );
  await pg.exec(
    "UPDATE gradebook.aluno SET nome='SYNTHETIC RENAMED' WHERE id=910001; UPDATE gradebook.vinculo SET turma_id=910002 WHERE aluno_id=910001",
  );
  const original = await read({
    includeEntities: true,
    scope: { kind: 'class', academicYear: 2026, classId: 910001 },
  });
  expect('items' in original && original.items?.[0]?.entities).toEqual({
    actorName: 'SYNTHETIC OPERATOR',
    subjectName: 'SYNTHETIC ACADEMIC ONE',
    classId: 910001,
    classLabel: 'SYNTHETIC ACADEMIC CLASS',
  });
  const moved = await read({
    includeEntities: true,
    scope: { kind: 'class', academicYear: 2026, classId: 910002 },
  });
  expect('items' in moved && moved.items).toEqual([]);
  const legacy = await read({ scope: { kind: 'class', academicYear: 2026, classId: 910002 } });
  expect('items' in legacy && legacy.items).toHaveLength(1);
});
it('names the student where the person is in the year of the event, or was last, and keeps it after the account', async () => {
  // In 2027 the same student is in another class, with the name the school has there.
  await pg.exec(`BEGIN; SELECT pg_advisory_xact_lock_shared(613,0); SELECT pg_advisory_xact_lock(613,2027);
    SELECT student_portal.open_school_year_v1(2027::smallint); COMMIT;
    SET session_replication_role=replica;
    INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES (910027,2027,'S27','SYNTHETIC CLASS OF 2027',7,'TESTE');
    INSERT INTO gradebook.aluno(id,ano,nome,student_uid)
      SELECT 910027,2027,'SYNTHETIC NAME OF 2027',student_uid FROM gradebook.aluno WHERE id=910001;
    INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id) VALUES (2027,910027,1,910027);
    SET session_replication_role=origin;`);
  const labels = async (academicYear: number) => {
    const told = {
      ...event(),
      scope: { kind: 'account', academicYear, accountId: account },
    } as const;
    await storeTransactionV1(sql, (tx) => tx.appendAudit(told));
    return async () =>
      (await read({ includeEntities: true, scope: { kind: 'school', academicYear } })).items?.find(
        (item) => item.eventId === told.eventId,
      )?.entities?.classLabel;
  };
  const in2026 = await labels(2026);
  const in2027 = await labels(2027);
  // A year the student is not in: the last class known.
  const in2028 = await labels(2028);
  const named = async () => [await in2026(), await in2027(), await in2028()];
  const expected = ['SYNTHETIC NEXT CLASS', 'SYNTHETIC CLASS OF 2027', 'SYNTHETIC CLASS OF 2027'];
  expect(await named()).toEqual(expected);
  await pg.query('DELETE FROM student_portal.account WHERE id=$1', [account]);
  expect(await named()).toEqual(expected);
  await pg.query(
    `INSERT INTO student_portal.account(id,student_uid,auth_state)
    SELECT $1,student_uid,'active' FROM gradebook.aluno WHERE id=910001`,
    [account],
  );
});
it('clears all transaction context, rejects actor mismatch and rolls back the audit atomically', async () => {
  const clean = event();
  await storeTransactionV1(withAuditSqlV1(sql, null), (tx) => tx.appendAudit(clean));
  expect(
    (
      await pg.query(
        'SELECT actor_name, raw_ip FROM student_portal.audit_event WHERE event_id=$1',
        [clean.eventId],
      )
    ).rows[0],
  ).toEqual({ actor_name: null, raw_ip: null });
  const mismatched = event();
  await storeTransactionV1(
    withAuditSqlV1(sql, null, { actorId: crypto.randomUUID(), actorName: 'SYNTHETIC WRONG ACTOR' }),
    (tx) => tx.appendAudit(mismatched),
  );
  expect(
    (
      await pg.query('SELECT actor_name FROM student_portal.audit_event WHERE event_id=$1', [
        mismatched.eventId,
      ])
    ).rows[0],
  ).toEqual({ actor_name: null });
  const failed = event();
  await expect(
    storeTransactionV1(
      withAuditSqlV1(sql, '192.0.2.7', { actorId: actor, actorName: 'SYNTHETIC FAILED' }),
      async (tx) => {
        await tx.appendAudit(failed);
        throw new Error('rollback');
      },
    ),
  ).rejects.toThrow('rollback');
  expect(
    (
      await pg.query('SELECT event_id FROM student_portal.audit_event WHERE event_id=$1', [
        failed.eventId,
      ])
    ).rows,
  ).toEqual([]);
  expect(
    (
      await pg.query(
        "SELECT NULLIF(current_setting('student_portal.audit_actor_name',true),'') AS name, NULLIF(current_setting('student_portal.audit_actor_id',true),'') AS id",
      )
    ).rows[0],
  ).toEqual({ name: null, id: null });
});
it('binds includeEntities to the cursor and refuses it on non-audit queries', async () => {
  expect(
    adminQueryV1.safeParse({ ...query(), operation: 'health', includeEntities: true }).success,
  ).toBe(false);
  const now = new Date();
  const token = await cursor.next(query(), actor, now, crypto.randomUUID(), now.toISOString());
  await expect(
    cursor.read(query({ includeEntities: true, page: { limit: 100, cursor: token } }), actor, now),
  ).rejects.toThrow('cursor-invalid-request');
});
it('includes explicit class events and denies details outside the requested account scope', async () => {
  const value = {
    ...event(),
    accountId: null,
    scope: { kind: 'class', academicYear: 2026, classId: 910001 } as const,
  };
  await storeTransactionV1(withAuditSqlV1(sql, null), (tx) => tx.appendAudit(value));
  const result = await read({ includeEntities: true, scope: value.scope });
  expect(result.items?.find((item) => item.eventId === value.eventId)?.entities?.classId).toBe(
    910001,
  );
  await expect(
    read({
      operation: 'audit-detail',
      includeEntities: true,
      eventId: value.eventId,
      scope: { kind: 'account', academicYear: 2026, accountId: account },
    }),
  ).rejects.toThrow('audit-forbidden');
});
it('tells what a decision changed only to a page that asks for it', async () => {
  await pg.exec('TRUNCATE student_portal.audit_event');
  await storeTransactionV1(sql, (tx) =>
    tx.appendAudit({ ...event(), kind: 'published', detail: { period: 'T1' } }),
  );
  expect((await read({ includeEntities: true })).items?.[0]).not.toHaveProperty('detail');
  expect((await read({ includeChanges: true })).items?.[0]?.detail).toEqual({ period: 'T1' });
});
it('tells in a class what was decided for the whole school and for its shift, never another scope', async () => {
  await pg.exec('TRUNCATE student_portal.audit_event');
  await pg.exec("UPDATE gradebook.turma SET turno='MATUTINO' WHERE id=910001");
  const school = { kind: 'school', academicYear: 2026 } as const;
  const shift = (name: 'MATUTINO' | 'VESPERTINO') =>
    ({ kind: 'shift', academicYear: 2026, shift: name }) as const;
  const told = [
    { ...event(), accountId: null, scope: school, kind: 'published' as const },
    { ...event(), accountId: null, scope: shift('MATUTINO') },
  ];
  const others = [
    { ...event(), accountId: null, scope: shift('VESPERTINO') },
    { ...event(), accountId: null, scope: { kind: 'class', academicYear: 2026, classId: 910002 } },
    // About one student, even recorded with none: it never enters every class.
    { ...event(), accountId: null, scope: school, kind: 'blocked' as const, result: 'failed' },
  ] as const;
  await storeTransactionV1(sql, async (tx) => {
    for (const item of [...told, ...others]) await tx.appendAudit(item);
  });
  const { items } = await read({ scope: { kind: 'class', academicYear: 2026, classId: 910001 } });
  expect(new Set(items?.map((item) => item.eventId))).toEqual(
    new Set(told.map((item) => item.eventId)),
  );
});
