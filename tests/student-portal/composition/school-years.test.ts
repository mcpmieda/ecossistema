// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { QrServiceV1 } from '../../../server/student-portal/auth/qr-service-v1';
import {
  portalKeysV1,
  type PortalCompositionEnvV1,
} from '../../../server/student-portal/composition/config-v1';
import { servePortalSelfV1 } from '../../../server/student-portal/composition/self-v1';
import { ScopedPublicationServiceV2 } from '../../../server/student-portal/publication/scoped-publication-service-v2';
import type { StudentPortalPostgresSqlV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import { ACCESS_CLOSED_ACCEPT_HEADER_V1 } from '../../../shared/student-portal-contracts/auth-v1';
import {
  openPortalV1,
  roleSqlV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedAttendanceV1,
  seedMarksV1,
  seedStudentV1,
  seedYearV1,
} from '../../support/school-database-v1';

/** The student's own routes over the school's whole schema, under the Portal's own role. */
let pg: PGlite;
let portal: StudentPortalPostgresSqlV1;
vi.mock('../../../server/student-portal/composition/database-v1', () => ({
  portalDatabaseV1: (
    _env: unknown,
    _operation: unknown,
    run: (sql: StudentPortalPostgresSqlV1) => Promise<unknown>,
  ) => run(portal),
}));

const ACTOR = '11111111-1111-4111-8111-111111111111';
const free = { limit: async () => ({ success: true }) };
const key = (byte: number) => JSON.stringify({ 1: Buffer.alloc(32, byte).toString('base64') });
const env = {
  PORTAL_ENVIRONMENT: 'production',
  PORTAL_ORIGIN: 'https://aluno.escolaieda.com',
  PORTAL_ADMIN_TENANT_ID: ACTOR,
  PORTAL_SERVING_ENABLED: 'true',
  PORTAL_PUBLICATION_MODE: 'scoped-v2',
  PASSWORD_PEPPER: key(1),
  QR_HMAC_KEYS: key(2),
  TURNSTILE_SECRET_KEY: 'synthetic',
  PORTAL_AUTH_GLOBAL: free,
  PORTAL_AUTH_SUBJECT: free,
  PORTAL_SESSION_ACCOUNT: free,
  PORTAL_READ_ACCOUNT: free,
  PORTAL_STATUS_ACCOUNT: free,
} satisfies PortalCompositionEnvV1;

const ATTENDANCE = ['/api/student/frequency', '/api/student/schedule', '/api/student/incidents'];
const NEXT_YEAR_STARTS = schoolDayV1(30);
/** Who came from 2026, who left the school in 2027, who arrives in 2027 and who only was in 2026. */
let continues: string;
let left: string;
let arrives: string;
let graduated: string;

async function call(path: string, { body, cookie }: { body?: unknown; cookie?: string } = {}) {
  const response = await servePortalSelfV1(
    new Request(`${env.PORTAL_ORIGIN}${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        'cf-connecting-ip': '203.0.113.9',
        [ACCESS_CLOSED_ACCEPT_HEADER_V1]: 'v1',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(cookie ? { cookie } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    }),
    env,
  );
  return {
    status: response.status,
    cookie: response.headers.get('Set-Cookie')?.split(';')[0],
    json: (await response.json()) as Record<string, unknown>,
  };
}
/** The first card of the student, issued by the Painel in the given year. */
async function card(academicYear: number, accountId: string) {
  const issued = await new QrServiceV1(portal, portalKeysV1(env).cryptoPort, 1).command(ACTOR, {
    contractVersion: 1,
    operation: 'qr-issue',
    academicYear,
    accountId,
    expectedVersion: 0,
    idempotencyKey: crypto.randomUUID(),
  });
  return issued.qr!;
}
/** The administrator releases the 1st trimester of a year to the whole school. */
async function publish(academicYear: number) {
  const service = new ScopedPublicationServiceV2(portal);
  const scope = { kind: 'school', academicYear } as const;
  const { version, dataVersion } = await service.read(scope);
  await service.command(ACTOR, {
    contractVersion: 1,
    operation: 'publish',
    scope,
    period: 'T1',
    targetDataVersion: dataVersion,
    expectedVersion: version,
    idempotencyKey: crypto.randomUUID(),
  });
}
const challenge = (qr: string, pin = '2001') =>
  call('/api/student/auth/challenge', { body: { contractVersion: 1, qr, pin } });
async function signIn(qr: string) {
  const proof = await challenge(qr);
  const activated = await call('/api/student/auth/activate', {
    body: {
      contractVersion: 1,
      challenge: proof.json.challenge,
      password: '482913',
      confirmation: '482913',
      keepConnected: true,
    },
  });
  expect(activated).toMatchObject({ status: 200, json: { state: 'authenticated' } });
  return activated.cookie!;
}
const me = async (cookie: string, year?: number) =>
  call(`/api/student/me${year === undefined ? '' : `?year=${year}`}`, { cookie });
/** The day the lessons of a year begin, moved as the school's calendar would. */
const startsOn = (year: number, day: string | null) =>
  pg.query(
    'UPDATE student_portal.school_calendar_v1 SET starts_on=$2::date WHERE academic_year=$1',
    [year, day],
  );

beforeAll(async () => {
  pg = await schoolDatabaseV1();
  portal = roleSqlV1(pg, 'student_portal_app');
  await seedYearV1(pg, 2026, schoolDayV1(-300));
  await seedYearV1(pg, 2027, NEXT_YEAR_STARTS);
  continues = await seedStudentV1(pg, 1, { 2026: null, 2027: null });
  left = await seedStudentV1(pg, 2, { 2026: null, 2027: 4 });
  arrives = await seedStudentV1(pg, 3, { 2027: null });
  graduated = await seedStudentV1(pg, 4, { 2026: null });
  await openPortalV1(pg, 2026);
  await openPortalV1(pg, 2027);
  await seedMarksV1(pg, 2026, 12);
  await publish(2026);
}, 60_000);
afterAll(async () => {
  await pg?.close();
});

describe('the Portal by school year', () => {
  let continuing: string;
  let newcomer: string;
  let graduate: string;
  let leaver: string;

  it('before the lessons of 2027 begin, opens 2026 and does not tell of the next year', async () => {
    continuing = await signIn(await card(2026, continues));
    leaver = await signIn(await card(2026, left));
    graduate = await signIn(await card(2026, graduated));
    const opened = await me(continuing);
    expect(opened).toMatchObject({
      status: 200,
      json: {
        state: 'ready',
        profile: {
          name: 'ESTUDANTE INVENTADO 1',
          classLabel: '6º ANO A',
          link: { academicYear: 2026 },
        },
        subjects: [{ label: 'MATEMÁTICA', periods: [{ period: 'T1', final: { value: 12 } }] }],
      },
    });
    expect(opened.json).not.toHaveProperty('years');
    expect(await me(continuing, 2027)).toMatchObject({ status: 400 });
    expect(await me(leaver)).toMatchObject({ status: 200, json: { state: 'ready' } });
  });

  it('who arrives in 2027 signs in and is told only the day the lessons begin', async () => {
    newcomer = await signIn(await card(2027, arrives));
    const waiting = await me(newcomer);
    expect(waiting).toEqual({
      status: 200,
      cookie: undefined,
      json: {
        contractVersion: 1,
        requestId: expect.any(String),
        state: 'not-started',
        profile: { accountId: arrives, name: 'ESTUDANTE INVENTADO 3' },
        startsOn: NEXT_YEAR_STARTS,
      },
    });
    // The class is only shown on the first school day.
    expect(JSON.stringify(waiting.json)).not.toContain('6º ANO A');
    expect(await me(newcomer, 2027)).toMatchObject({ status: 400 });
    for (const route of ATTENDANCE)
      expect(await call(route, { cookie: newcomer }), route).toMatchObject({ status: 403 });
  });

  it('without a calendar there is no day to tell: the Portal is still closed to them', async () => {
    await startsOn(2027, null);
    const other = await seedStudentV1(pg, 5, { 2027: null });
    expect(await challenge(await card(2027, other))).toMatchObject({
      status: 403,
      json: { state: 'access-closed' },
    });
    expect(await me(newcomer)).toMatchObject({ status: 401 });
    const reasons = await pg.query<{ reason: string; year: number }>(
      `SELECT detail_json->>'reason' AS reason,(scope_json->>'academicYear')::integer AS year
      FROM student_portal.audit_event WHERE account_id=$1 AND kind='login-failed'`,
      [other],
    );
    expect(reasons.rows).toEqual([{ reason: 'calendar-pending', year: 2027 }]);
    await startsOn(2027, NEXT_YEAR_STARTS);
  });

  it('on the first school day 2027 opens by itself, and 2026 stays readable', async () => {
    await startsOn(2027, schoolDayV1(0));
    const opened = await me(continuing);
    expect(opened).toMatchObject({
      status: 200,
      json: {
        profile: { link: { academicYear: 2027 }, classLabel: '6º ANO A' },
        years: [2027, 2026],
        subjects: [],
      },
    });
    expect(await me(continuing, 2026)).toMatchObject({
      status: 200,
      json: {
        profile: { link: { academicYear: 2026 } },
        years: [2027, 2026],
        subjects: [{ periods: [{ final: { value: 12 } }] }],
      },
    });
    expect(await me(newcomer)).toMatchObject({
      status: 200,
      json: { profile: { link: { academicYear: 2027 } } },
    });
    expect(await me(newcomer, 2026)).toMatchObject({ status: 400 });
    expect(await me(continuing, 2028)).toMatchObject({ status: 400 });
  });

  it('the marks of each year are released on their own', async () => {
    await seedMarksV1(pg, 2027, 14);
    expect((await me(continuing)).json).toMatchObject({ state: 'no-publication', subjects: [] });
    await publish(2027);
    // Typed in the site, 2027 adds up its grades: the total of a workbook (14) is not looked at.
    expect((await me(continuing)).json).toMatchObject({
      subjects: [{ periods: [{ final: { value: 7 } }] }],
    });
    expect((await me(continuing, 2026)).json).toMatchObject({
      subjects: [{ periods: [{ final: { value: 12 } }] }],
    });
  });

  it('who left the school in 2027 no longer enters, not even in 2026; who finished still reads 2026', async () => {
    expect(await me(leaver)).toMatchObject({ status: 401 });
    expect(await me(leaver, 2026)).toMatchObject({ status: 401 });
    expect(await me(graduate)).toMatchObject({
      status: 200,
      json: { profile: { link: { academicYear: 2026 } } },
    });
  });

  it('the Frequência, the Horário and the Ocorrências show in each year by its own option', async () => {
    const shown = { showFrequency: true, showSchedule: true, showIncidents: true };
    const hidden = { showFrequency: false, showSchedule: false, showIncidents: false };
    const show = (value: boolean) =>
      pg.query(
        `UPDATE student_portal.setting SET value_json=to_jsonb($1::boolean)
        WHERE scope_key='school:2027' AND field_key = ANY($2)`,
        [value, Object.keys(shown)],
      );
    // Off, as a year is created.
    await show(false);
    expect((await me(continuing)).json).toMatchObject(hidden);
    expect((await me(continuing, 2026)).json).toMatchObject(shown);
    for (const route of ATTENDANCE)
      expect(await call(`${route}?year=2027`, { cookie: continuing }), route).toMatchObject({
        status: 403,
      });
    expect(
      await call('/api/student/incidents/acknowledge?year=2027', {
        cookie: continuing,
        body: { id: crypto.randomUUID() },
      }),
    ).toMatchObject({ status: 403 });
    // On with nothing read yet: the pages open empty, each one saying its year.
    await show(true);
    expect((await me(continuing)).json).toMatchObject(shown);
    for (const route of ATTENDANCE)
      for (const year of [2026, 2027])
        expect(await call(`${route}?year=${year}`, { cookie: continuing }), route).toMatchObject({
          status: 200,
          json: { state: 'ready', academicYear: year },
        });
    // A page still open with the bundle from before asks for no year and is told none.
    for (const route of ['/api/student/schedule', '/api/student/incidents'])
      expect((await call(route, { cookie: continuing })).json).not.toHaveProperty('academicYear');
  });

  it('who is in both years sees in each one only what the Coletor read of it', async () => {
    for (const year of [2026, 2027]) await seedAttendanceV1(pg, continues, year);
    const read = async (route: string, year: number) =>
      (await call(`/api/student/${route}?year=${year}`, { cookie: continuing })).json;
    for (const [year, other] of [
      [2026, 2027],
      [2027, 2026],
    ] as const) {
      const schedule = await read('schedule', year);
      expect(schedule).toMatchObject({ classes: [{ label: `6A de ${year} - MATUTINO` }] });
      expect(schedule.classes).toHaveLength(1);
      const { incidents } = (await read('incidents', year)) as {
        incidents: { id: string; description: string; acknowledgedAt: string | null }[];
      };
      expect(incidents).toMatchObject([
        { description: `Ocorrência inventada de ${year}.`, acknowledgedAt: null },
      ]);
      // It is confirmed in its own year only.
      const acknowledge = (inYear: number) =>
        call(`/api/student/incidents/acknowledge?year=${inYear}`, {
          cookie: continuing,
          body: { id: incidents[0]!.id },
        });
      expect(await acknowledge(other)).toMatchObject({ status: 409, json: { state: 'changed' } });
      expect(await acknowledge(year)).toMatchObject({ status: 200, json: { state: 'ready' } });
      expect(await read('incidents', year)).toMatchObject({
        incidents: [{ acknowledgedAt: expect.any(String) }],
      });
    }
    const acknowledged = await pg.query(
      'SELECT academic_year FROM attendance.incident_ack_v2 ORDER BY 1',
    );
    expect(acknowledged.rows).toEqual([{ academic_year: 2026 }, { academic_year: 2027 }]);
    // The Frequência answers up to the current month; its reader gives the whole of each year.
    const [session] = (
      await pg.query<{ id: string }>(
        'SELECT id FROM student_portal.session WHERE account_id=$1 AND revoked_at IS NULL',
        [continues],
      )
    ).rows;
    for (const year of [2026, 2027]) {
      const [row] = await portal.unsafe(
        'SELECT attendance.read_portal_frequency_v4($1::uuid,$2::uuid,$3,$4) AS read',
        [continues, session!.id, `${year}-01`, `${year}-12`],
      );
      expect(row!.read).toMatchObject({
        origins: [{ date: `${year}-03-02`, slot: 1, mark: 'X', mapping_valid: true }],
        days: [{ date: `${year}-03-02`, slots_json: [1, 2] }],
        lastReadAt: expect.stringContaining(`${year}-03-02`),
      });
    }
    expect(await read('frequency', 2026)).toMatchObject({
      months: expect.arrayContaining([
        expect.objectContaining({
          month: '2026-03',
          marks: [expect.objectContaining({ date: '2026-03-02', slot: 1, mark: 'X' })],
        }),
      ]),
      grid: [{ lessons: [{ subject: 'MATEMATICA' }] }],
    });
    expect(JSON.stringify(await read('frequency', 2027))).not.toContain('2026-03-02');
  });

  it('with the access of 2026 off, who is in 2027 reads nothing of 2026', async () => {
    const access = (enabled: boolean) =>
      pg.query(
        `UPDATE student_portal.setting SET value_json=to_jsonb($1::boolean)
        WHERE scope_key='school:2026' AND field_key='accessEnabled'`,
        [enabled],
      );
    await access(false);
    expect((await me(continuing, 2026)).json).toMatchObject({
      state: 'no-publication',
      subjects: [],
      showFrequency: false,
      showSchedule: false,
      showIncidents: false,
    });
    for (const route of ATTENDANCE)
      expect(await call(`${route}?year=2026`, { cookie: continuing }), route).toMatchObject({
        status: 403,
      });
    expect((await me(continuing)).json).toMatchObject({ state: 'ready' });
    await access(true);
    expect((await me(continuing, 2026)).json).toMatchObject({ showFrequency: true });
  });
});
