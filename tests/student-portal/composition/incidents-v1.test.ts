// @vitest-environment node
import { beforeEach, expect, it, vi } from 'vitest';
import { servePortalIncidentsV1 } from '../../../server/student-portal/composition/incidents-v1';

import {
  COMPOSITION_ACCOUNT_V1 as accountId,
  COMPOSITION_ENV_V1 as env,
  COMPOSITION_SESSION_V1 as sessionId,
  compositionMocksV1 as mocks,
} from './portal-composition-mocks-v1';
vi.mock(
  '../../../server/student-portal/composition/config-v1',
  async () => (await import('./portal-composition-mocks-v1')).configModuleV1,
);
vi.mock(
  '../../../server/student-portal/composition/database-v1',
  async () => (await import('./portal-composition-mocks-v1')).databaseModuleV1,
);
vi.mock(
  '../../../server/student-portal/http/auth/handler-v1',
  async () => (await import('./portal-composition-mocks-v1')).handlerModuleV1,
);
vi.mock('../../../server/student-portal/observability/operation-burst-v1', async (importOriginal) =>
  (await import('./portal-composition-mocks-v1')).operationBurstModuleV1(importOriginal as never),
);
vi.mock(
  '../../../server/student-portal/auth/session-service-v1',
  async () => (await import('./portal-composition-mocks-v1')).sessionServiceModuleV1,
);
const versionId = '33333333-3333-4333-8333-333333333333';
const read = (query = '') => new Request(env.PORTAL_ORIGIN + '/api/student/incidents' + query);
const acknowledge = (body: unknown = { id: versionId }, type = 'application/json') =>
  new Request(env.PORTAL_ORIGIN + '/api/student/incidents/acknowledge', {
    method: 'POST',
    headers: { 'Content-Type': type, Origin: env.PORTAL_ORIGIN },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
const stored = (fields: Record<string, unknown> = {}) => ({
  id: versionId,
  kind: 'SUSPENSÃO',
  date: '2026-10-22',
  classLabel: '6º ANO A - MATUTINO',
  leaveFrom: '2026-10-22',
  leaveTo: '2026-10-28',
  leaveDays: 3,
  description: 'No dia 22/10/2026 o(a) aluno(a) recebeu 3 dias de suspensão.',
  acknowledgedAt: null,
  ...fields,
});
beforeEach(() => {
  mocks.unsafe.mockReset();
  mocks.snapshots.length = 0;
  mocks.expiresAt = '2026-10-29T13:00:00.000Z';
  mocks.limit = null;
  mocks.policy.showIncidents = true;
});

it('refuses the read and the confirmation without touching the records when the Ocorrências policy is off', async () => {
  mocks.policy.showIncidents = false;
  for (const request of [read(), acknowledge()]) {
    const response = await servePortalIncidentsV1(request, env);
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ contractVersion: 1, state: 'forbidden' });
  }
  expect(mocks.unsafe).not.toHaveBeenCalled();
});

it("returns the student's own records, read with its account and session only, in a read-only snapshot", async () => {
  mocks.unsafe
    .mockResolvedValueOnce([
      {
        incidents: {
          incidents: [
            stored(),
            stored({
              id: '44444444-4444-4444-8444-444444444444',
              kind: 'ADVERTÊNCIA',
              date: '2026-09-29',
              leaveFrom: null,
              leaveTo: null,
              leaveDays: null,
              acknowledgedAt: '2026-09-30T10:15:00+00:00',
            }),
          ],
        },
      },
    ])
    .mockResolvedValueOnce([{ active: true }]);
  const response = await servePortalIncidentsV1(read(), env);
  expect(response.status).toBe(200);
  expect(response.headers.get('Cache-Control')).toContain('no-store');
  expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff');
  expect(response.headers.get('Content-Security-Policy')).toBe(
    "default-src 'none'; frame-ancestors 'none'",
  );
  expect(await response.json()).toEqual({
    contractVersion: 1,
    state: 'ready',
    incidents: [
      {
        id: versionId,
        kind: 'SUSPENSÃO',
        date: '2026-10-22',
        leave: { from: '2026-10-22', to: '2026-10-28', days: 3 },
        description: 'No dia 22/10/2026 o(a) aluno(a) recebeu 3 dias de suspensão.',
        acknowledgedAt: null,
      },
      {
        id: '44444444-4444-4444-8444-444444444444',
        kind: 'ADVERTÊNCIA',
        date: '2026-09-29',
        // No leave at all: null, never three blank parts.
        leave: null,
        description: 'No dia 22/10/2026 o(a) aluno(a) recebeu 3 dias de suspensão.',
        acknowledgedAt: '2026-09-30T10:15:00.000Z',
      },
    ],
  });
  expect(mocks.unsafe.mock.calls[0]?.[0]).toContain('attendance.read_portal_incidents_v1');
  expect(mocks.unsafe.mock.calls[0]?.[1]).toEqual([accountId, sessionId, 2026]);
  expect(mocks.snapshots).toEqual([true]);
});

it('tells the school year only to who asked for one by name', async () => {
  mocks.unsafe
    .mockResolvedValueOnce([{ incidents: { incidents: [] } }])
    .mockResolvedValueOnce([{ active: true }]);
  expect(await (await servePortalIncidentsV1(read('?year=2026'), env)).json()).toEqual({
    contractVersion: 1,
    state: 'ready',
    academicYear: 2026,
    incidents: [],
  });
});

it('keeps a leave part the Smecel left blank as null', async () => {
  mocks.unsafe
    .mockResolvedValueOnce([{ incidents: { incidents: [stored({ leaveFrom: null })] } }])
    .mockResolvedValueOnce([{ active: true }]);
  const body = (await (await servePortalIncidentsV1(read(), env)).json()) as {
    incidents: { leave: unknown }[];
  };
  expect(body.incidents[0]?.leave).toEqual({ from: null, to: '2026-10-28', days: 3 });
});

it('suppresses a list read past the session expiry, or one the database no longer accepts', async () => {
  mocks.unsafe
    .mockResolvedValueOnce([{ incidents: { incidents: [] } }])
    .mockResolvedValueOnce([{ active: false }]);
  expect((await servePortalIncidentsV1(read(), env)).status).toBe(401);
  mocks.unsafe.mockReset();
  mocks.unsafe.mockResolvedValueOnce([{ incidents: null }]);
  expect((await servePortalIncidentsV1(read(), env)).status).toBe(401);
});

it('rejects a query string, another method and anything outside the recognized records', async () => {
  // The request guard refuses any query on this path (no student can be asked for).
  expect((await servePortalIncidentsV1(read('?studentId=1'), env)).status).toBe(403);
  expect(
    (
      await servePortalIncidentsV1(
        new Request(env.PORTAL_ORIGIN + '/api/student/incidents', { method: 'POST' }),
        env,
      )
    ).status,
  ).toBe(405);
  expect(mocks.unsafe).not.toHaveBeenCalled();
  for (const incident of [
    stored({ id: 'not-a-uuid' }),
    stored({ description: '' }),
    stored({ leaveDays: 400 }),
    stored({ author: 'Coordenação' }),
  ]) {
    mocks.unsafe.mockReset();
    mocks.unsafe.mockResolvedValueOnce([{ incidents: { incidents: [incident] } }]);
    expect((await servePortalIncidentsV1(read(), env)).status).toBe(503);
  }
});

it('confirms the version read for the signed-in account, in a locked (writing) transaction', async () => {
  mocks.unsafe.mockResolvedValueOnce([
    { ack: { state: 'acknowledged', acknowledgedAt: '2026-10-29T12:40:00.123456+00:00' } },
  ]);
  const response = await servePortalIncidentsV1(acknowledge(), env);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    contractVersion: 1,
    state: 'ready',
    acknowledgedAt: '2026-10-29T12:40:00.123Z',
  });
  expect(mocks.unsafe.mock.calls[0]?.[0]).toContain('attendance.acknowledge_portal_incident_v1');
  expect(mocks.unsafe.mock.calls[0]?.[1]).toEqual([accountId, sessionId, versionId, 2026]);
  expect(mocks.snapshots).toEqual([false]);
});

it('answers 409 when the school edited or removed the record since it was read', async () => {
  mocks.unsafe.mockResolvedValueOnce([{ ack: { state: 'changed' } }]);
  const response = await servePortalIncidentsV1(acknowledge(), env);
  expect(response.status).toBe(409);
  expect(await response.json()).toEqual({ contractVersion: 1, state: 'changed' });
});

it('refuses a confirmation the database no longer accepts as unauthenticated', async () => {
  mocks.unsafe.mockResolvedValueOnce([{ ack: null }]);
  expect((await servePortalIncidentsV1(acknowledge(), env)).status).toBe(401);
});

it('rejects a confirmation body that is not exactly one version id, before any database work', async () => {
  for (const request of [
    acknowledge({ id: 'demo-1' }),
    acknowledge({ id: versionId, studentId: 1 }),
    acknowledge({}),
    acknowledge('{"id":', 'application/json'),
    acknowledge({ id: versionId }, 'text/plain'),
    acknowledge({ id: versionId, padding: 'x'.repeat(300) }),
  ])
    expect((await servePortalIncidentsV1(request, env)).status).toBe(400);
  expect(
    (
      await servePortalIncidentsV1(
        new Request(env.PORTAL_ORIGIN + '/api/student/incidents/acknowledge'),
        env,
      )
    ).status,
  ).toBe(405);
  expect(mocks.unsafe).not.toHaveBeenCalled();
});

it('reads the confirmation body bounded: an oversized or broken body is a 400, never held or thrown', async () => {
  const streamed = (
    source: UnderlyingDefaultSource<Uint8Array>,
    headers: Record<string, string> = {},
  ) =>
    new Request(env.PORTAL_ORIGIN + '/api/student/incidents/acknowledge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: env.PORTAL_ORIGIN, ...headers },
      body: new ReadableStream(source, { highWaterMark: 0 }),
      duplex: 'half',
    } as RequestInit);
  let pulled = 0;
  const endless = {
    pull: (controller: ReadableStreamDefaultController<Uint8Array>) => {
      pulled++;
      controller.enqueue(new Uint8Array(100).fill(32));
    },
  };
  // A declared length over the bound is refused before any byte is read.
  expect(
    (
      await servePortalIncidentsV1(
        streamed(endless, { 'Content-Length': String(64 * 1024 * 1024) }),
        env,
      )
    ).status,
  ).toBe(400);
  expect(pulled).toBe(0);
  // Without a length, reading stops just past the bound.
  expect((await servePortalIncidentsV1(streamed(endless), env)).status).toBe(400);
  expect(pulled).toBeLessThanOrEqual(4);
  expect(
    (
      await servePortalIncidentsV1(
        streamed({ pull: (controller) => controller.error(new Error('reset')) }),
        env,
      )
    ).status,
  ).toBe(400);
  expect(mocks.unsafe).not.toHaveBeenCalled();
});
