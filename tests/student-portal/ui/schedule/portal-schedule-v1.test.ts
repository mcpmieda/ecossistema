// @vitest-environment node
import { beforeEach, expect, it, vi } from 'vitest';
import { servePortalScheduleV1 } from '../../../../server/student-portal/composition/schedule-v1';
import { createStudentScheduleClientV1 } from '../../../../src/features/student-portal/schedule/client-v1';
import type { PortalCompositionEnvV1 } from '../../../../server/student-portal/composition/config-v1';
import { officialBells2026V1 } from '../../../../shared/student-portal-contracts/school-bells-v1';
import { officialCalendar2026V1 } from '../../../../shared/student-portal-contracts/school-calendar-2026-start-v1';

const mocks = vi.hoisted(() => ({
  unsafe:
    vi.fn<(query: string, values?: readonly unknown[]) => Promise<Record<string, unknown>[]>>(),
  showSchedule: true,
}));
const accountId = '11111111-1111-4111-8111-111111111111';
const sessionId = '22222222-2222-4222-8222-222222222222';
vi.mock('../../../../server/student-portal/composition/config-v1', () => ({
  portalKeysV1: () => ({ cryptoPort: {} }),
}));
vi.mock('../../../../server/student-portal/composition/database-v1', () => ({
  portalDatabaseV1: async (
    _env: unknown,
    _operation: unknown,
    run: (sql: unknown) => Promise<unknown>,
  ) => run({}),
}));
vi.mock('../../../../server/student-portal/http/auth/handler-v1', () => ({
  sessionCookieTokenV1: () => 'a'.repeat(43),
}));
vi.mock(
  '../../../../server/student-portal/observability/operation-burst-v1',
  async (importOriginal) => {
    const actual =
      await importOriginal<
        typeof import('../../../../server/student-portal/observability/operation-burst-v1')
      >();
    return { ...actual, checkPortalOperationV1: async () => {} };
  },
);
vi.mock('../../../../server/student-portal/auth/session-service-v1', () => ({
  SessionServiceV1: class {
    async withAuthorized<T>(
      _token: string,
      operation: (
        context: { account: { id: string }; policy: { enforcedValue: { showSchedule: boolean } } },
        tx: { unsafe: typeof mocks.unsafe },
        session: { id: string; expiresAt: string; persistent: boolean },
      ) => Promise<T>,
    ) {
      return operation(
        {
          account: { id: accountId },
          policy: { enforcedValue: { showSchedule: mocks.showSchedule } },
        },
        { unsafe: mocks.unsafe },
        { id: sessionId, expiresAt: '2026-10-22T13:00:00.000Z', persistent: false },
      );
    }
  },
}));
const env = {
  PORTAL_ENVIRONMENT: 'production',
  PORTAL_ORIGIN: 'https://aluno.escolaieda.com',
  PORTAL_ADMIN_TENANT_ID: accountId,
  PORTAL_SERVING_ENABLED: 'true',
} satisfies PortalCompositionEnvV1;
const request = (query = '') => new Request(env.PORTAL_ORIGIN + '/api/student/schedule' + query);
const grid = {
  classes: [
    {
      label: 'TURMA SINTÉTICA A',
      // As Postgres writes it (timestamptz::text); the Portal receives it as ISO.
      observedAt: '2026-10-22 08:00:00.123-03',
      lessons: [{ weekday: 1, slot: 1, subject: 'LINGUA PORTUGUESA' }],
    },
  ],
};
beforeEach(() => {
  mocks.unsafe.mockReset();
  mocks.showSchedule = true;
});

it('refuses the read without touching the grid when the Horário policy is off', async () => {
  mocks.showSchedule = false;
  const response = await servePortalScheduleV1(request(), env);
  expect(response.status).toBe(403);
  expect(await response.json()).toEqual({ contractVersion: 1, state: 'forbidden' });
  expect(mocks.unsafe).not.toHaveBeenCalled();
});

const clock = { active: true, today: '2026-10-22', now: '2026-10-22T12:30:00.000Z' };
it("returns the student's own grid, read with its account and session only", async () => {
  mocks.unsafe
    .mockResolvedValueOnce([{ schedule: grid }])
    .mockResolvedValueOnce([clock])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([]);
  const response = await servePortalScheduleV1(request(), env);
  expect(response.status).toBe(200);
  expect(response.headers.get('Cache-Control')).toContain('no-store');
  expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
  expect(response.headers.get('Content-Security-Policy')).toBe(
    "default-src 'none'; frame-ancestors 'none'",
  );
  // No bells nor calendar marked yet: the grid without times, no day without school, no end of year.
  expect(await response.json()).toEqual({
    contractVersion: 1,
    state: 'ready',
    classes: grid.classes.map((item) => ({
      ...item,
      observedAt: '2026-10-22T11:00:00.123Z',
      bells: null,
    })),
    today: '2026-10-22',
    now: '2026-10-22T12:30:00.000Z',
    daysOff: [],
    schoolYear: null,
  });
  expect(mocks.unsafe.mock.calls[0]?.[1]).toEqual([accountId, sessionId]);
});

it("is read by the page's client, which needs no `today` (its today comes from `now`)", async () => {
  mocks.unsafe
    .mockResolvedValueOnce([{ schedule: grid }])
    .mockResolvedValueOnce([clock])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([]);
  const answer = (await (await servePortalScheduleV1(request(), env)).json()) as Record<
    string,
    unknown
  >;
  const { today: _today, ...withoutToday } = answer;
  const signal = new AbortController().signal;
  for (const body of [answer, withoutToday]) {
    const read = await createStudentScheduleClientV1(
      async () =>
        new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } }),
    ).read(signal);
    expect(read).not.toHaveProperty('today');
    expect(read.now).toBe('2026-10-22T12:30:00.000Z');
  }
});

it("adds the bells of each class's shift, the days without school and the school year (owner decisions 23 and 27/10/2026)", async () => {
  const classes = [
    { label: '6º ANO A - MATUTINO', observedAt: '2026-10-22 08:00:00-03', lessons: [] },
    { label: 'AEE', observedAt: '2026-10-22 08:00:00-03', lessons: [] },
  ];
  mocks.unsafe
    .mockResolvedValueOnce([{ schedule: { classes } }])
    .mockResolvedValueOnce([clock])
    .mockResolvedValueOnce([{ bells_json: officialBells2026V1() }])
    .mockResolvedValueOnce([{ days_json: officialCalendar2026V1() }]);
  const body = (await (await servePortalScheduleV1(request(), env)).json()) as {
    classes: { bells: unknown }[];
    daysOff: { date: string; kind: string; note?: string }[];
    schoolYear: { firstDay: string; lastDay: string } | null;
  };
  expect(body.classes.map((item: { bells: unknown }) => item.bells)).toEqual([
    officialBells2026V1().matutino,
    null,
  ]);
  expect(body.daysOff).toContainEqual({
    date: '2026-10-12',
    kind: 'feriado',
    note: 'Nossa Senhora Aparecida',
  });
  expect(
    body.daysOff.every((day: { kind: string }) =>
      ['feriado', 'recesso', 'evento'].includes(day.kind),
    ),
  ).toBe(true);
  // The official calendar's first and last school day, never a fixed date.
  expect(body.schoolYear).toEqual({ firstDay: '2026-02-23', lastDay: '2026-12-15' });
});

it('suppresses a result read past the session expiry', async () => {
  mocks.unsafe
    .mockResolvedValueOnce([{ schedule: grid }])
    .mockResolvedValueOnce([{ active: false }]);
  const response = await servePortalScheduleV1(request(), env);
  expect(response.status).toBe(401);
});

it('reads a session the database no longer accepts as unauthenticated', async () => {
  mocks.unsafe.mockResolvedValueOnce([{ schedule: null }]);
  expect((await servePortalScheduleV1(request(), env)).status).toBe(401);
});

it('rejects a query string and anything outside the recognized grid', async () => {
  // The request guard refuses any query on this path (no class or student can be asked for).
  expect((await servePortalScheduleV1(request('?classId=1'), env)).status).toBe(403);
  expect(mocks.unsafe).not.toHaveBeenCalled();
  for (const lessons of [
    [{ weekday: 6, slot: 1, subject: 'X' }],
    [{ weekday: 1, slot: 7, subject: 'X' }],
    [{ weekday: 1, slot: 1, subject: '' }],
    [{ weekday: 1, slot: 1, subject: 'X', teacher: 'Y' }],
  ]) {
    mocks.unsafe.mockReset();
    mocks.unsafe.mockResolvedValueOnce([
      { schedule: { classes: [{ label: 'A', observedAt: '2026-10-22 08:00:00-03', lessons }] } },
    ]);
    expect((await servePortalScheduleV1(request(), env)).status).toBe(503);
  }
  // A reading moment no browser could show is not ours either.
  mocks.unsafe.mockReset();
  mocks.unsafe.mockResolvedValueOnce([
    { schedule: { classes: [{ label: 'A', observedAt: 'ontem', lessons: [] }] } },
  ]);
  expect((await servePortalScheduleV1(request(), env)).status).toBe(503);
});

it("reads the grid's first reading day (attendance 0020) but keeps it out of the Horário's answer", async () => {
  mocks.unsafe
    .mockResolvedValueOnce([
      { schedule: { classes: [{ ...grid.classes[0]!, validFrom: '2026-08-03' }] } },
    ])
    .mockResolvedValueOnce([clock])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([]);
  const response = await servePortalScheduleV1(request(), env);
  expect(response.status).toBe(200);
  const body = (await response.json()) as { classes: Record<string, unknown>[] };
  expect(body.classes).toEqual([
    { ...grid.classes[0], observedAt: '2026-10-22T11:00:00.123Z', bells: null },
  ]);
});
