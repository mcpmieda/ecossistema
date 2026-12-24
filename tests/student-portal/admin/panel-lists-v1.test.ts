// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { PortalAdminApiV1 } from '../../../server/student-portal/admin/api-v1';
import { PortalCryptoV1 } from '../../../server/student-portal/crypto/crypto-v1';
import type { StudentPortalPostgresQueryV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import { StudentReconciliationServiceV1 } from '../../../server/student-identity/reconciliation/service-v1';
import type { AdminReadResponseV2 } from '../../../shared/student-portal-contracts/admin-read-v2';
import {
  gradebookDatabaseV1,
  openPortalV1,
  roleSqlV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedStudentV1,
  seedYearV1,
} from '../../support/school-database-v1';

/** The Painel's lists over the whole schema: what they carry, their order and their search. */
const ACTOR = '11111111-1111-4111-8111-111111111111';
const TENANT = '22222222-2222-4222-8222-222222222222';
const SCHOOL = { kind: 'school', academicYear: 2027 } as const;
const CLASS = { kind: 'class', academicYear: 2027, classId: 2027 } as const;
const account = (accountId: string) =>
  ({ kind: 'account', academicYear: 2027, accountId }) as const;
let pg: PGlite;
let api: PortalAdminApiV1;
let students: string[] = [];
let statements: { sql: string; rows: Record<string, unknown>[] }[] = [];

const context = () => ({
  actorId: ACTOR,
  tenantId: TENANT,
  requestId: crypto.randomUUID(),
  authenticatedAt: new Date().toISOString(),
  capability: 'platform.settings.write' as const,
});
async function read<State extends AdminReadResponseV2['state']>(operation: State, input: object) {
  const answer = await api.query(context(), {
    contractVersion: 2,
    operation,
    scope: SCHOOL,
    page: {},
    ...input,
  });
  if (answer.state !== operation) throw new Error(answer.state);
  return answer as Extract<AdminReadResponseV2, { state: State }>;
}
async function change(scope: object, input: object) {
  const answer = await api.query(context(), {
    contractVersion: 1,
    operation: 'settings',
    scope,
    page: {},
  });
  if (answer.state !== 'settings') throw new Error(answer.state);
  const changed = await api.command(context(), {
    contractVersion: 1,
    idempotencyKey: crypto.randomUUID(),
    scope,
    expectedVersion: answer.settings.version,
    ...input,
  });
  expect(changed.state).toBe('committed');
  return answer.settings.value;
}
const set = (scope: object, value: object) =>
  change(scope, { operation: 'settings-set', acknowledgeImmediateEffect: true, value });
const accessOf = async (accountId: string) =>
  (await read('accounts-read', {})).items.find((item) => item.accountId === accountId)!.access;

beforeAll(async () => {
  pg = await schoolDatabaseV1();
  const portal = roleSqlV1(pg, 'student_portal_app');
  const watched = ({ unsafe }: StudentPortalPostgresQueryV1): StudentPortalPostgresQueryV1 => ({
    async unsafe<Row extends Record<string, unknown>>(sql: string, values?: readonly unknown[]) {
      const rows = await unsafe<Row>(sql, values);
      statements.push({ sql, rows: [...rows] });
      return rows;
    },
  });
  api = new PortalAdminApiV1(
    { ...watched(portal), begin: (run) => portal.begin((tx) => run(watched(tx))) },
    {
      scopedPublication: true,
      tenantId: TENANT,
      cursorSecret: 'synthetic-cursor-secret-'.repeat(4),
      cryptoPort: new PortalCryptoV1(
        new Map([[1, new Uint8Array(32).fill(7)]]),
        new Map([[1, new Uint8Array(32).fill(8)]]),
      ),
      qrKeyVersion: 1,
    },
  );
  await seedYearV1(pg, 2026, schoolDayV1(-300));
  await openPortalV1(pg, 2026);
  // As the Centro opens it: lessons begun, no end date yet.
  await seedYearV1(pg, 2027, schoolDayV1(-1));
  for (const number of [1, 2, 3]) students.push(await seedStudentV1(pg, number, { 2027: null }));
  await pg.exec(`INSERT INTO student_portal.account(id,student_uid,auth_state)
    SELECT student_uid,student_uid,'active' FROM gradebook.aluno;`);
}, 60_000);
beforeEach(async () => {
  // Every test starts with everybody following an open school.
  await pg.exec(`SET session_replication_role=replica;
    DELETE FROM student_portal.setting WHERE scope_kind<>'school';
    SET session_replication_role=origin;`);
  await set(SCHOOL, { accessEnabled: true, accessSchedule: [] });
  statements = [];
});
afterAll(async () => {
  await pg?.close();
  students = [];
});

it("reads the school's and the class's rules once, and still gives each student their own", async () => {
  await set(account(students[0]!), { accessEnabled: false, accessSchedule: [] });
  statements = [];
  expect(await accessOf(students[0]!)).toMatchObject({
    accessPermitted: false,
    source: { kind: 'account' },
  });
  const carried = statements
    .flatMap(({ rows }) => rows)
    .flatMap(({ settings_rows }) => (settings_rows as { scope_key: string }[] | undefined) ?? []);
  expect(carried.length).toBeGreaterThan(0);
  expect(carried.filter((rule) => !rule.scope_key.startsWith('account:'))).toEqual([]);
  expect(await accessOf(students[1]!)).toMatchObject({
    accessPermitted: true,
    source: { kind: 'school' },
  });
  await set(CLASS, { accessEnabled: false, accessSchedule: [] });
  expect(await accessOf(students[1]!)).toMatchObject({
    accessPermitted: false,
    source: { kind: 'class' },
  });
});

it('a schedule left without its own switch closes nobody', async () => {
  await set(CLASS, { accessEnabled: false, accessSchedule: [] });
  expect((await accessOf(students[1]!)).accessPermitted).toBe(false);
  // What "Voltar ao padrão" used to leave, still stored for some class.
  await pg.exec(
    "DELETE FROM student_portal.setting WHERE scope_kind='class' AND field_key='accessEnabled'",
  );
  expect((await accessOf(students[1]!)).accessPermitted).toBe(true);
});

it("tells a class and a student the school's own access when asked", async () => {
  const schoolAccess = async (scope: object, asked: object = { includeSchoolAccess: true }) => {
    const answer = await api.query(context(), {
      contractVersion: 1,
      operation: 'settings',
      scope,
      page: {},
      ...asked,
    });
    return answer.state === 'settings' ? answer.settings.schoolAccess : answer.state;
  };
  await set(CLASS, { accessEnabled: true, accessSchedule: [] });
  await set(SCHOOL, { accessEnabled: false, accessSchedule: [] });
  for (const scope of [CLASS, account(students[1]!)])
    expect(await schoolAccess(scope)).toEqual({ enabled: false, schedule: [] });
  expect(await schoolAccess(SCHOOL)).toBeUndefined();
  // A page opened before the release does not know the field, and does not ask for it.
  expect(await schoolAccess(CLASS, {})).toBeUndefined();
});

it('finds João without the accent in both searches, and % is a letter', async () => {
  const uid = await seedStudentV1(pg, 4, { 2027: null });
  await pg.exec(`SET session_replication_role=replica;
    UPDATE gradebook.aluno SET nome='JOÃO INVENTADO DA CONCEIÇÃO' WHERE student_uid='${uid}';
    UPDATE gradebook.student_source_observation_v1 o
      SET name='JOÃO INVENTADO DA CONCEIÇÃO',name_key='JOAO INVENTADO DA CONCEICAO'
      FROM gradebook.student_source_link_v1 l WHERE l.source_id=o.source_id AND l.student_uid='${uid}';
    INSERT INTO student_portal.account(id,student_uid,auth_state) VALUES ('${uid}','${uid}','active');
    SET session_replication_role=origin;`);
  const { showSchedule } = await set(SCHOOL, { accessEnabled: true, accessSchedule: [] });
  await set(account(uid), { showSchedule: !showSchedule });
  const reconciliation = new StudentReconciliationServiceV1(
    gradebookDatabaseV1(pg),
    ACTOR,
    'synthetic-cursor-key-'.repeat(3),
    'SYNTHETIC PERSON',
  );
  const pending = async (search: string) => {
    const answer = await reconciliation.execute({
      contractVersion: 1,
      academicYear: 2027,
      operation: 'list',
      search,
      limit: 50,
    });
    if (!('items' in answer)) throw new Error(answer.state);
    return (answer.items as { name: string }[]).map((item) => item.name);
  };
  const customized = async (nameSearch: string) =>
    (await read('customizations-read', { nameSearch })).items.map((item) => item.label);
  for (const search of ['joao', 'conceicao', 'João']) {
    expect(await pending(search)).toEqual(['JOÃO INVENTADO DA CONCEIÇÃO']);
    expect(await customized(search)).toEqual(['JOÃO INVENTADO DA CONCEIÇÃO']);
  }
  expect(await pending('%')).toEqual([]);
});

it('lists the sessions newest first, each one once, a full page in one read', async () => {
  await pg.exec(`SET session_replication_role=replica;
    INSERT INTO student_portal.session(id,account_id,token_hash,security_version,created_at,expires_at,persistent)
      SELECT gen_random_uuid(),a.id,md5('a'||k)||md5('b'||k),a.security_version,
        now()-make_interval(mins=>k),now()+interval '10 days',true
      FROM student_portal.account a, generate_series(1,150) k WHERE a.id='${students[2]}';
    SET session_replication_role=origin;`);
  const page = (cursor?: string) =>
    read('sessions-read', { sessionView: 'active', page: { limit: 100, cursor } });
  statements = [];
  const first = await page();
  expect(first.items).toHaveLength(100);
  expect(statements.filter(({ sql }) => sql.includes('ss.persistent'))).toHaveLength(1);
  const second = await page(first.nextCursor!);
  expect(second.nextCursor).toBeNull();
  const all = [...first.items, ...second.items];
  expect(new Set(all.map((item) => item.sessionId)).size).toBe(150);
  const starts = all.map((item) => item.createdAt);
  expect(starts).toEqual([...starts].sort().reverse());
});
