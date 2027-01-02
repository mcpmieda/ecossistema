// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { onRequest } from '../functions/[[path]]';
import { onRequest as guard } from '../functions/_middleware';
import { AUTH_COOKIE } from '../server/auth/session';
import { validateEnv, type RuntimeEnv } from '../server/env';
import { envAtV1 } from '../server/http/teachers-address-v1';
import { SCHOOL_LETTERHEAD_PATH_V1 } from '../shared/school-letterhead-v1';
import { PHOTO_AVATAR_BATCH_PATH_V1 } from '../shared/student-photos/avatar-batch-v1';
import { SPOKEN_PATH_V1 } from '../shared/teachers/assistant-v1';
import { TEACHER_PHOTO_PATH_V1, TEACHERS_PORTAL_PATH_V1 } from '../shared/teachers/portal-v1';
import { ALOUD_PATH_V1 } from '../shared/teachers/robot-voice-v1';
import { adminSessionCookieV1, testEnv } from './fixtures';

const TEACHERS = 'https://pro.escolaieda.com';
const env: RuntimeEnv = { ...testEnv, TEACHERS_ORIGIN: TEACHERS };
const invoke = async (request: Request, at = env): Promise<Response> =>
  onRequest({ request, env: at, waitUntil: () => undefined } as never);
const ask = (address: string, init: RequestInit = {}) => invoke(new Request(address, init));

afterEach(() => vi.restoreAllMocks());

describe('the address of the teachers’ portal', () => {
  it('signs in and comes back there', async () => {
    const login = await ask(`${TEACHERS}/auth/login?para=professores`);
    expect(login.status).toBe(302);
    const microsoft = new URL(login.headers.get('Location')!);
    expect(microsoft.searchParams.get('redirect_uri')).toBe(`${TEACHERS}/auth/callback`);

    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const cookie = new RegExp(`${AUTH_COOKIE}=[^;]*`, 'u').exec(
      login.headers.get('Set-Cookie')!,
    )![0];
    const state = microsoft.searchParams.get('state')!;
    const back = await ask(`${TEACHERS}/auth/callback?error=access_denied&state=${state}`, {
      headers: { Cookie: cookie },
    });
    const location = new URL(back.headers.get('Location')!);
    expect(location.origin + location.pathname).toBe(`${TEACHERS}/professores`);
    expect(location.searchParams.get('authError')).toBe('1');
  });
  it('signs out there, and only when asked from there', async () => {
    const out = (origin: string) =>
      ask(`${TEACHERS}/auth/logout?para=professores`, {
        method: 'POST',
        headers: { Origin: origin },
      });
    expect((await out(TEACHERS)).headers.get('Location')).toBe(`${TEACHERS}/professores`);
    expect((await out(testEnv.OFFICIAL_ORIGIN)).status).toBe(403);
  });
  it('has nothing of the Centro, not even for the administrator', async () => {
    const Cookie = await adminSessionCookieV1({
      oid: '11111111-1111-4111-8111-111111111111',
      name: 'Pessoa',
      roles: ['ADMINISTRADOR'],
    });
    for (const path of [
      '/api/me',
      '/api/health',
      '/api/gradebook/teachers-panel?ano=2027',
      '/api/platform/settings/session',
      '/frequency-collector/connect',
    ])
      expect((await ask(TEACHERS + path, { headers: { Cookie } })).status, path).toBe(421);
  });
  it('reads the letterhead of what is printed there, and does not change it', async () => {
    const at = TEACHERS + SCHOOL_LETTERHEAD_PATH_V1;
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    // It gets to who asks for a session.
    expect((await ask(at)).status).toBe(401);
    const Cookie = await adminSessionCookieV1({
      oid: '11111111-1111-4111-8111-111111111111',
      name: 'Pessoa',
      roles: ['ADMINISTRADOR'],
    });
    const headers = { Cookie, Origin: TEACHERS, 'Content-Type': 'image/jpeg' };
    expect((await ask(at, { method: 'PUT', headers, body: 'x' })).status).toBe(421);
  });
  it('tells a page that is open whether the person is still in, without the database', async () => {
    // There is none to be reached: what reads it is refused.
    const at = { ...env, GRADEBOOK_STORAGE_PROVIDER: 'postgres' } as RuntimeEnv;
    const status = async (query: string, init?: RequestInit) =>
      (await invoke(new Request(TEACHERS + TEACHERS_PORTAL_PATH_V1 + query, init), at)).status;
    const Cookie = await adminSessionCookieV1({
      oid: '22222222-2222-4222-8222-000000000001',
      name: 'Helena Duarte',
      roles: ['PROFESSOR'],
    });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(await status('', { headers: { Cookie } })).toBe(503);
    expect(await status('?presente=1', { headers: { Cookie } })).toBe(200);
    expect(await status('?presente=1')).toBe(401);
  });
  it('passes the door every request of the site goes through, with the teacher’s own quota', async () => {
    const next = vi.fn(async () => new Response('ok'));
    const Cookie = await adminSessionCookieV1({
      oid: '22222222-2222-4222-8222-000000000001',
      name: 'Helena Duarte',
      roles: ['PROFESSOR'],
    });
    const limitOperation = vi.fn(async () => null);
    const pass = (path: string, body?: object) =>
      guard({
        request: new Request(TEACHERS + path, {
          method: body ? 'POST' : 'GET',
          headers: { Cookie, Origin: TEACHERS, 'Content-Type': 'application/json' },
          ...(body && { body: JSON.stringify(body) }),
        }),
        env: { ...env, PORTAL_SERVICE: { limitOperation } },
        next,
      } as never);
    for (const [path, body] of [
      ['/auth/login', undefined],
      [TEACHERS_PORTAL_PATH_V1, undefined],
      [TEACHERS_PORTAL_PATH_V1, { operation: 'unbook' }],
      [TEACHER_PHOTO_PATH_V1, undefined],
      [SPOKEN_PATH_V1, { audio: 'AAAA', words: '' }],
      [ALOUD_PATH_V1, { say: 'done' }],
      [PHOTO_AVATAR_BATCH_PATH_V1, { version: 1 }],
    ] as const)
      expect((await pass(path, body)).status, path).toBe(200);
    expect(next).toHaveBeenCalledTimes(7);
    expect((await pass('/api/gradebook/teachers-panel', { operation: 'open' })).status).toBe(421);
  });
  it('is refused where it is not set, and by any other name', async () => {
    const request = new Request(`${TEACHERS}/auth/login`);
    expect((await invoke(request, testEnv)).status).toBe(421);
    expect((await ask('https://professor.escolaieda.com/auth/login')).status).toBe(421);
    expect(() => validateEnv({ ...env, TEACHERS_ORIGIN: 'https://pro.example.com' })).toThrow();
  });
  it('leaves the Centro as it was', async () => {
    const login = await ask(`${testEnv.OFFICIAL_ORIGIN}/auth/login`);
    expect(new URL(login.headers.get('Location')!).searchParams.get('redirect_uri')).toBe(
      `${testEnv.OFFICIAL_ORIGIN}/auth/callback`,
    );
    expect(envAtV1(env, new Request(`${testEnv.OFFICIAL_ORIGIN}/auth/login`))).toBe(env);
  });
});

describe('the page a sign-out comes back to', () => {
  it.each([
    ['', ''],
    ['?para=professores', '/professores'],
    ['?para=https://outro.example', ''],
    ['?para=toString', ''],
  ])('%s', async (query, path) => {
    const response = await ask(`${testEnv.OFFICIAL_ORIGIN}/auth/logout${query}`, {
      method: 'POST',
      headers: { Origin: testEnv.OFFICIAL_ORIGIN },
    });
    expect(response.headers.get('Location')).toBe(testEnv.OFFICIAL_ORIGIN + path);
  });
});
