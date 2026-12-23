// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { roleSqlV1, schoolDatabaseV1, seedYearV1 } from '../../support/school-database-v1';
import { cleanupPortalLiveEventsV1 } from '../../../server/student-portal/live/live-outbox-v1';
import { portalMaintenanceHealthV1 } from '../../../server/student-portal/observability/maintenance-health-v1';

// What becomes a notice to the student's open Portal: only what may end the session or change what
// it may show, each notice of its own school year.
let pg: PGlite;
beforeAll(async () => {
  pg = await schoolDatabaseV1();
  await seedYearV1(pg, 2026, null);
  await seedYearV1(pg, 2027, null);
}, 60_000);
afterAll(async () => pg?.close());

const ACTOR = '85555555-5555-4555-8555-555555555555';
const notices = async (source: string) =>
  (
    await pg.query(
      `SELECT audience,domain,academic_year,version,account_id,class_id,student_ids,security_relevant
      FROM student_portal.live_event_outbox_v1 WHERE source_event_id=$1`,
      [source],
    )
  ).rows;
/** A change of the Banco, as its writers record it. */
const change = async (id: string, year: number, cause: string, academic: boolean) => {
  await pg.query(
    `SELECT * FROM student_portal.record_gradebook_change_v1(
    $1::uuid,$2::smallint,$3::text,$4::boolean,ARRAY[10,11]::integer[],now())`,
    [id, year, cause, academic],
  );
  const { rows } = await pg.query<{ data_version: string }>(
    'SELECT data_version FROM student_portal.revision_event WHERE event_id=$1',
    [id],
  );
  return rows[0]!.data_version;
};
/** An event of the Auditoria. */
const audit = (id: string, kind: string, result: string, scope: object, account?: string) =>
  pg.query(
    `INSERT INTO student_portal.audit_event
    (event_id,occurred_at,actor_id,account_id,scope_json,kind,result,request_id,version,masked_ip)
    VALUES($1,now(),$2,$3,$4::jsonb,$5,$6,gen_random_uuid(),7,NULL)`,
    [id, ACTOR, account ?? null, JSON.stringify(scope), kind, result],
  );

it.each([2026, 2027])(
  'tells the students of %i of a change in the Relação or in the rules, once',
  async (year) => {
    for (const cause of ['relation', 'academic-policy']) {
      const id = crypto.randomUUID();
      const version = await change(id, year, cause, true);
      await change(id, year, cause, true);
      expect(await notices(id), cause).toEqual([
        {
          audience: 'student',
          domain: 'gradebook',
          academic_year: year,
          version,
          account_id: null,
          class_id: null,
          student_ids: [10, 11],
          security_relevant: true,
        },
      ]);
    }
  },
);
it.each([
  ['marks', true],
  ['council', true],
  ['council', false],
  ['diagnostics', false],
  ['audit-treatment', false],
] as const)(
  'does not tell of %s (academic=%s): the open Portal reads it by itself',
  async (cause, academic) => {
    const id = crypto.randomUUID();
    await change(id, 2027, cause, academic);
    expect(await notices(id)).toEqual([]);
  },
);
it('gives each notice its own cursor even when the academic version stays the same', async () => {
  const ids = [crypto.randomUUID(), crypto.randomUUID()];
  const versions = [];
  for (const id of ids) versions.push(await change(id, 2026, 'relation', false));
  expect(versions[0]).toBe(versions[1]);
  const { rows } = await pg.query<{ id: string }>(
    'SELECT id::text FROM student_portal.live_event_outbox_v1 WHERE source_event_id IN ($1,$2)',
    ids,
  );
  expect(new Set(rows.map((row) => row.id)).size).toBe(2);
});
it.each([
  'activated',
  'password-reset',
  'account-reset',
  'qr-regenerated',
  'blocked',
  'unblocked',
  'session-revoked',
  'settings-changed',
  'links-closed',
  'account-removed',
])('tells the class of the school year of %s, only when it succeeded', async (kind) => {
  const scope = { kind: 'class', academicYear: 2027, classId: 42 };
  const [id, denied] = [crypto.randomUUID(), crypto.randomUUID()];
  await audit(id, kind, 'success', scope);
  await audit(denied, kind, 'denied', scope);
  expect(await notices(id)).toEqual([
    {
      audience: 'student',
      domain: 'portal',
      academic_year: 2027,
      version: '7',
      account_id: null,
      class_id: 42,
      student_ids: [],
      security_relevant: true,
    },
  ]);
  expect(await notices(denied)).toEqual([]);
});
it.each([
  'login',
  'login-failed',
  'qr-issued',
  'qr-reprinted',
  'birth-changed',
  'published',
  'unpublished',
  'projection-updated',
])('does not turn %s into a notice', async (kind) => {
  const id = crypto.randomUUID();
  await audit(id, kind, 'success', { kind: 'school', academicYear: 2026 });
  expect(await notices(id)).toEqual([]);
});
it('names only the account of an individual event, and the notice goes back with its source', async () => {
  const account = crypto.randomUUID();
  await pg.query(
    `WITH person AS (INSERT INTO gradebook.student_identity(id) VALUES ($1) RETURNING id)
    INSERT INTO student_portal.account(id,student_uid,auth_state) SELECT id,id,'active' FROM person`,
    [account],
  );
  const scope = { kind: 'account', academicYear: 2026, accountId: account };
  const id = crypto.randomUUID();
  await audit(id, 'blocked', 'success', scope, account);
  expect(await notices(id)).toMatchObject([
    { account_id: account, class_id: null, student_ids: [], academic_year: 2026 },
  ]);
  const failed = crypto.randomUUID();
  await expect(
    pg.transaction(async (tx) => {
      await tx.query(
        `INSERT INTO student_portal.audit_event
        (event_id,occurred_at,actor_id,scope_json,kind,result,request_id,version)
        VALUES($1,now(),$2,$3::jsonb,'blocked','success',$1,1)`,
        [failed, ACTOR, JSON.stringify(scope)],
      );
      throw new Error('synthetic-rollback');
    }),
  ).rejects.toThrow('synthetic-rollback');
  expect(await notices(failed)).toEqual([]);
  const { rows } = await pg.query<{ column_name: string }>(`SELECT column_name
    FROM information_schema.columns
    WHERE table_schema='student_portal' AND table_name='live_event_outbox_v1'`);
  for (const forbidden of ['birth_year', 'confirmation', 'verifier', 'password', 'qr', 'secret'])
    expect(rows.map((row) => row.column_name)).not.toContain(forbidden);
});

// Last: the cleanup empties the outbox.
it('drops notices stuck for 20 attempts or a day, keeps leased and recent ones, and stops alerting on them', async () => {
  const sql = roleSqlV1(pg, 'student_portal_app');
  await pg.exec('TRUNCATE student_portal.live_event_outbox_v1');
  const insert = (values: string) =>
    pg.exec(`INSERT INTO student_portal.live_event_outbox_v1
        (source_event_id,audience,domain,academic_year,version,occurred_at,attempts,next_attempt_at,lease_until,delivered_at)
        VALUES ${values}`);
  await insert(
    `(gen_random_uuid(),'student','gradebook',2026,'synthetic:1',now(),20,now()-interval '10 minutes',NULL,NULL)`,
  );
  expect(await portalMaintenanceHealthV1(sql)).toMatchObject({
    status: 'normal',
    liveBacklog: false,
    oldestLiveDueMs: 0,
    livePending: 1,
  });
  await insert(`(gen_random_uuid(),'student','gradebook',2026,'synthetic:2',now()-interval '2 days',3,now(),NULL,NULL),
      (gen_random_uuid(),'student','gradebook',2026,'synthetic:3',now()-interval '2 days',3,now(),now()+interval '30 seconds',NULL),
      (gen_random_uuid(),'student','gradebook',2026,'synthetic:4',now(),0,now(),NULL,NULL),
      (gen_random_uuid(),'student','gradebook',2026,'synthetic:5',now()-interval '3 days',1,now(),NULL,now()-interval '3 days')`);
  expect(await cleanupPortalLiveEventsV1(sql)).toBe(2);
  expect(await cleanupPortalLiveEventsV1(sql)).toBe(0);
  expect(
    (
      await pg.query<{ version: string }>(
        'SELECT version FROM student_portal.live_event_outbox_v1 ORDER BY version',
      )
    ).rows.map((row) => row.version),
  ).toEqual(['synthetic:3', 'synthetic:4', 'synthetic:5']);
});
