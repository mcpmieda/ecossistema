// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { servePortalSelfV1 } from '../../../server/student-portal/composition/self-v1';
import { SessionServiceV1 } from '../../../server/student-portal/auth/session-service-v1';

const database = vi.hoisted(() => vi.fn());
vi.mock('../../../server/student-portal/composition/database-v1', () => ({
  portalDatabaseV1: database,
}));

const origin = 'https://aluno.escolaieda.com';
const key = JSON.stringify({ 1: Buffer.alloc(32, 1).toString('base64') });
const cookie = '__Host-student_portal_session=' + 'a'.repeat(43);
const allowAll = () => ({ limit: vi.fn().mockResolvedValue({ success: true }) });
function portalEnv(overrides: Record<string, unknown> = {}) {
  return {
    PORTAL_ENVIRONMENT: 'production',
    PORTAL_ORIGIN: origin,
    PORTAL_SERVING_ENABLED: 'true',
    PORTAL_ADMIN_TENANT_ID: '50000000-0000-4000-8000-000000000001',
    PASSWORD_PEPPER: key,
    QR_HMAC_KEYS: key,
    PORTAL_PUBLICATION_MODE: 'scoped-v2',
    PORTAL_AUTH_GLOBAL: allowAll(),
    PORTAL_AUTH_SUBJECT: allowAll(),
    PORTAL_READ_ACCOUNT: allowAll(),
    ...overrides,
  } as unknown as Parameters<typeof servePortalSelfV1>[1];
}
const logout = () =>
  new Request(origin + '/api/student/auth/logout', {
    method: 'POST',
    headers: { origin, cookie, 'content-type': 'application/json' },
    body: JSON.stringify({ contractVersion: 1 }),
  });
const clears = (response: Response) =>
  expect(response.headers.get('set-cookie')).toBe(
    '__Host-student_portal_session=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0',
  );

afterEach(() => {
  vi.restoreAllMocks();
  database.mockReset();
});

describe('A6: Sair always clears the cookie on this device', () => {
  it('clears it when the database fails', async () => {
    database.mockRejectedValue(new Error('database down'));
    const response = await servePortalSelfV1(logout(), portalEnv());
    expect(response.status).toBe(503);
    clears(response);
  });

  it('clears it when the anonymous limit is spent', async () => {
    const response = await servePortalSelfV1(
      logout(),
      portalEnv({
        PORTAL_AUTH_GLOBAL: { limit: vi.fn().mockResolvedValue({ success: false }) },
      }),
    );
    expect(response.status).toBe(429);
    clears(response);
  });

  it('clears it during maintenance and never touches the database', async () => {
    const response = await servePortalSelfV1(
      logout(),
      portalEnv({ PORTAL_SERVING_ENABLED: 'false' }),
    );
    expect(response.status).toBe(503);
    clears(response);
    expect(database).not.toHaveBeenCalled();
  });

  it('clears it on a malformed logout body too', async () => {
    const request = new Request(origin + '/api/student/auth/logout', {
      method: 'POST',
      headers: { origin, cookie, 'content-type': 'application/json' },
      body: '{',
    });
    const response = await servePortalSelfV1(request, portalEnv());
    expect(response.status).toBe(400);
    clears(response);
  });

  it('still clears it on success', async () => {
    database.mockImplementation(async (_env, _operation, run) => run({}));
    vi.spyOn(SessionServiceV1.prototype, 'logout').mockResolvedValue(undefined as never);
    const response = await servePortalSelfV1(logout(), portalEnv());
    expect(response.status).toBe(200);
    clears(response);
  });
});
