import type { PGlite } from '@electric-sql/pglite';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { QrServiceV1 } from '../../../../server/student-portal/auth/qr-service-v1';
import {
  portalKeysV1,
  type PortalCompositionEnvV1,
} from '../../../../server/student-portal/composition/config-v1';
import { servePortalSelfV1 } from '../../../../server/student-portal/composition/self-v1';
import { ScopedPublicationServiceV2 } from '../../../../server/student-portal/publication/scoped-publication-service-v2';
import type { StudentPortalPostgresSqlV1 } from '../../../../server/student-portal/persistence/postgres-persistence-v1';
import { createPortalSelfClientV1 } from '../../../../src/features/student-portal/shared/self-client-v1';
import { createPortalStatusClientV1 } from '../../../../src/features/student-portal/shell/portal-notices-v1';
import { StudentPortalApp } from '../../../../src/student-portal/app';
import {
  openPortalV1,
  roleSqlV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedMarksV1,
  seedStudentV1,
  seedYearV1,
} from '../../../support/school-database-v1';

/** The student's app over the Portal's own server and the school's whole schema: what one asks is
 * what the other answers, school year by school year. */
let pg: PGlite;
let portal: StudentPortalPostgresSqlV1;
vi.mock('../../../../server/student-portal/composition/database-v1', () => ({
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
/** The first school day of 2027, as the school's calendar has it. */
const startsOn = (day: string | null) =>
  pg.query(
    'UPDATE student_portal.school_calendar_v1 SET starts_on=$1::date WHERE academic_year=2027',
    [day],
  );

/** The phone: the app with a card just read, its requests to the server and the session's cookie. */
function phone(qr: string) {
  const answers: string[] = [];
  let cookie = '';
  const fetcher = async (path: string, init: RequestInit = {}) => {
    const response = await servePortalSelfV1(
      new Request(env.PORTAL_ORIGIN + path, {
        method: init.method ?? 'GET',
        headers: {
          ...(init.headers as Record<string, string> | undefined),
          'cf-connecting-ip': '203.0.113.9',
          ...(cookie ? { cookie } : {}),
        },
        ...(init.body == null ? {} : { body: String(init.body) }),
      }),
      env,
    );
    answers.push(`${response.status} ${path}`);
    cookie = response.headers.get('Set-Cookie')?.split(';')[0] ?? cookie;
    return response;
  };
  vi.stubGlobal('fetch', fetcher);
  render(
    <StudentPortalApp
      entry={{ qr, invalidQr: false, route: 'access' }}
      client={createPortalSelfClientV1({ fetch: fetcher })}
      statusClient={createPortalStatusClientV1({ fetch: fetcher })}
    />,
  );
  return answers;
}
async function firstAccess() {
  const user = userEvent.setup();
  await user.type(await screen.findByLabelText('Ano de nascimento do aluno'), '2001');
  await user.click(screen.getByRole('button', { name: 'Continuar' }));
  await user.type(await screen.findByLabelText('Nova senha'), '482913');
  await user.type(screen.getByLabelText('Confirmar senha'), '482913');
  await user.click(screen.getByRole('button', { name: 'Criar senha e entrar' }));
  return user;
}

beforeAll(async () => {
  pg = await schoolDatabaseV1();
  portal = roleSqlV1(pg, 'student_portal_app');
  await seedYearV1(pg, 2026, schoolDayV1(-300));
  await seedYearV1(pg, 2027, schoolDayV1(0));
  await openPortalV1(pg, 2026);
  await openPortalV1(pg, 2027);
}, 60_000);
afterAll(async () => {
  await pg?.close();
});
beforeEach(() => {
  window.history.replaceState(null, '', '/access');
  vi.stubGlobal(
    'WebSocket',
    class {
      send() {}
      close() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('signs in on 2027, still without marks, and reads 2026 with everything it had', async () => {
  const student = await seedStudentV1(pg, 1, { 2026: null, 2027: null });
  await seedMarksV1(pg, 2026, 12);
  await publish(2026);
  const answers = phone(await card(2027, student));
  const user = await firstAccess();
  const tabs = await screen.findByRole('tablist', { name: 'Ano letivo' });
  // The list is drawn a moment before its tabs.
  expect((await within(tabs).findAllByRole('tab')).map((tab) => tab.textContent)).toEqual([
    '2027',
    '2026',
  ]);
  expect(screen.getByText('Notas ainda não publicadas')).toBeTruthy();
  for (const page of ['frequency', 'schedule', 'incidents'])
    await waitFor(() => expect(answers).toContain(`200 /api/student/${page}?year=2027`));

  await user.click(within(tabs).getByRole('tab', { name: '2026' }));
  expect((await screen.findByRole('option', { name: /MATEMÁTICA/u })).textContent).toContain(
    '12,0',
  );
  for (const page of ['frequency', 'schedule', 'incidents'])
    await waitFor(() => expect(answers).toContain(`200 /api/student/${page}?year=2026`));
  await user.click(screen.getByRole('button', { name: /^Ocorrências/u }));
  expect(await screen.findByText('Nenhuma ocorrência registrada neste ano.')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: /^Frequência/u }));
  expect(await screen.findByRole('heading', { name: /de 2026$/u })).toBeTruthy();

  await user.click(within(tabs).getByRole('tab', { name: '2027' }));
  expect(await screen.findByText('Notas ainda não publicadas')).toBeTruthy();
  expect(screen.queryByRole('option', { name: /MATEMÁTICA/u })).toBeNull();
  expect(answers.filter((answer) => answer.includes('/api/student/me'))).toEqual([
    '200 /api/student/me',
    '200 /api/student/me?year=2026',
    '200 /api/student/me',
  ]);
}, 60_000);

it('tells who only has the next year the day the lessons begin, and nothing before there is one', async () => {
  const newcomer = await seedStudentV1(pg, 3, { 2027: null });
  await startsOn(schoolDayV1(30));
  const qr = await card(2027, newcomer);
  phone(qr);
  await firstAccess();
  const day = schoolDayV1(30).split('-').reverse().join('/');
  expect(await screen.findByText(`Suas aulas começam em ${day}.`)).toBeTruthy();
  expect(screen.getByText('ESTUDANTE INVENTADO 3')).toBeTruthy();
  expect(screen.queryByText(/6º ANO/u)).toBeNull();
  cleanup();

  // The calendar is a draft again: the card answers that the Portal is closed.
  await startsOn(null);
  phone(qr);
  expect((await screen.findByRole('alert')).textContent).toContain('Acesso ao Portal fechado');
  expect(screen.queryByText('Cartão não reconhecido')).toBeNull();
}, 60_000);
