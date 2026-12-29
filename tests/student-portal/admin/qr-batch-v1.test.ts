// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { PortalAdminApiV1 } from '../../../server/student-portal/admin/api-v1';
import { PortalCryptoV1 } from '../../../server/student-portal/crypto/crypto-v1';
import type { StudentPortalPostgresSqlV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import { registerStudentsV1, schoolDatabaseV1 } from '../../support/school-database-v1';
import { ACADEMIC_FIXTURE_SQL_V1 } from '../academic/academic-fixture-v1';
import { initializePolicyDefaultsFixtureV1 } from '../policies/policy-defaults-fixture';

const TENANT = '22222222-2222-4222-8222-222222222222';
const CLASS_A = 910003;
const CLASS_B = 910004;
let pg: PGlite;
let sql: StudentPortalPostgresSqlV1;
let api: PortalAdminApiV1;
const context = () => ({
  actorId: '11111111-1111-4111-8111-111111111111',
  tenantId: TENANT,
  requestId: crypto.randomUUID(),
  authenticatedAt: new Date().toISOString(),
  capability: 'platform.settings.write',
});
type Rows = Record<string, unknown>[];
beforeAll(async () => {
  pg = await schoolDatabaseV1();
  await pg.exec(ACADEMIC_FIXTURE_SQL_V1);
  await pg.exec(`INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno)
      VALUES (${CLASS_A},2026,'S713','SYNTHETIC CLASS A',6,'MATUTINO'),(${CLASS_B},2026,'S714','SYNTHETIC CLASS B',6,'MATUTINO');
    INSERT INTO gradebook.aluno(id,ano,nome) SELECT c+n,2026,'SYNTHETIC '||(c+n) FROM (VALUES (930000),(940000)) t(c), generate_series(1,5) n;
    INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id)
      SELECT 2026,CASE WHEN id<940000 THEN ${CLASS_A} ELSE ${CLASS_B} END,id%10,id FROM gradebook.aluno WHERE id BETWEEN 930001 AND 940005;`);
  await registerStudentsV1(pg);
  const run = async (target: Pick<PGlite, 'query'>, text: string, values: readonly unknown[]) =>
    (await target.query(text, [...values])).rows as Rows;
  sql = {
    unsafe: (text: string, values: readonly unknown[] = []) => run(pg, text, values),
    begin: (operation: (tx: unknown) => Promise<unknown>) =>
      pg.transaction((tx) =>
        operation({
          unsafe: (text: string, values: readonly unknown[] = []) => run(tx, text, values),
        }),
      ),
  } as unknown as StudentPortalPostgresSqlV1;
  api = new PortalAdminApiV1(sql, {
    tenantId: TENANT,
    cryptoPort: new PortalCryptoV1(
      new Map([[1, new Uint8Array(32).fill(7)]]),
      new Map([[1, new Uint8Array(32).fill(8)]]),
    ),
    qrKeyVersion: 1,
    cursorSecret: 'synthetic-admin-cursor-key-713-'.repeat(3),
  });
}, 90_000);
beforeEach(async () => {
  await pg.exec(`TRUNCATE student_portal.operation_receipt,student_portal.audit_event,student_portal.setting;
    DELETE FROM student_portal.account;`);
  await initializePolicyDefaultsFixtureV1(sql);
});
afterAll(async () => {
  await pg?.close();
});
async function list(classId: number) {
  const result = await api.query(context(), {
    contractVersion: 2,
    operation: 'accounts-read',
    scope: { kind: 'class', academicYear: 2026, classId },
    page: {},
  });
  if (result.state !== 'accounts-read') throw new Error(result.state);
  return result;
}
type List = Awaited<ReturnType<typeof list>>;
const batch = (read: List, classId: number) => ({
  contractVersion: 1,
  operation: 'qr-batch',
  expectedVersion: read.scopeVersion,
  idempotencyKey: crypto.randomUUID(),
  academicYear: 2026,
  classId,
  accountIds: read.items.map((item) => item.accountId),
  confirmed: true,
  mode: 'qr-name',
});
async function blockOneOf(classId: number) {
  const [student] = (await list(classId)).items;
  const blocked = await api.command(context(), {
    contractVersion: 1,
    operation: 'block',
    expectedVersion: student!.version,
    idempotencyKey: crypto.randomUUID(),
    academicYear: 2026,
    accountId: student!.accountId,
    blocked: true,
    confirmed: true,
  });
  expect(blocked.state).toBe('committed');
}

it('prints a class whatever changed in another one, and again when the first answer was lost', async () => {
  expect((await api.command(context(), batch(await list(CLASS_B), CLASS_B))).state).toBe('qr');
  const read = await list(CLASS_A);
  await blockOneOf(CLASS_B);
  const input = batch(read, CLASS_A);
  const first = await api.command(context(), input);
  expect(first.state).toBe('qr');
  await blockOneOf(CLASS_B);
  const again = await api.command(context(), input);
  expect(again).toMatchObject({ state: 'qr' });
  expect('cards' in again && again.cards).toEqual('cards' in first && first.cards);
});

it('prints a class while its grades come in, and asks again when its students change', async () => {
  const read = await list(CLASS_A);
  await pg.query(
    `SELECT student_portal.record_gradebook_change_v1($1::uuid,2026::smallint,'marks',true,ARRAY[]::integer[],statement_timestamp())`,
    [crypto.randomUUID()],
  );
  expect((await list(CLASS_A)).scopeVersion).toBe(read.scopeVersion);
  await pg.query(
    `SELECT student_portal.record_gradebook_change_v1($1::uuid,2026::smallint,'relation',true,ARRAY[]::integer[],statement_timestamp())`,
    [crypto.randomUUID()],
  );
  expect((await list(CLASS_A)).scopeVersion).toBeGreaterThan(read.scopeVersion);
  expect((await api.command(context(), batch(read, CLASS_A))).state).toBe('qr');
});

it('counts as closed the access of an old account that never had a card', async () => {
  await pg.exec(`INSERT INTO student_portal.account(id,student_uid,auth_state)
    SELECT gen_random_uuid(),student_uid,'pending-activation' FROM gradebook.aluno WHERE id IN (930001,930002)`);
  const settings = await api.query(context(), {
    contractVersion: 1,
    operation: 'settings',
    scope: { kind: 'school', academicYear: 2026 },
    page: {},
  });
  if (settings.state !== 'settings') throw new Error(settings.state);
  await api.command(context(), {
    contractVersion: 1,
    operation: 'settings-set',
    expectedVersion: settings.settings.version,
    idempotencyKey: crypto.randomUUID(),
    scope: { kind: 'school', academicYear: 2026 },
    value: { accessEnabled: true, accessSchedule: [] },
    acknowledgeImmediateEffect: true,
  });
  const read = await list(CLASS_A);
  expect(read.items.map((item) => [item.state, item.access])).toEqual(
    Array.from({ length: 5 }, () => [null, expect.objectContaining({ accessPermitted: false })]),
  );
  const overview = await api.query(context(), {
    contractVersion: 2,
    operation: 'overview',
    scope: { kind: 'class', academicYear: 2026, classId: CLASS_A },
    page: { limit: 100 },
  });
  expect(overview).toMatchObject({ counts: { withoutCard: 5, accessPermitted: 0 } });
});
