// @vitest-environment node
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../server/auth/oidc', async (original) => ({
  ...(await original<typeof import('../server/auth/oidc')>()),
  exchangeCode: vi.fn(),
  verifyIdToken: vi.fn(),
}));

import { onRequest } from '../functions/[[path]]';
import { ACCOUNTS_PATH_V1 } from '../shared/platform-accounts-v1';
import { ACCESS_AREA_IDS } from '../shared/platform-contract';
import { LOCK_PATH_V1, lockActV1, type LockActV1 } from '../shared/platform-lock-v1';
import { setAccessGrantsPortForTestsV1 } from '../server/auth/access-grants-v1';
import { exchangeCode, verifyIdToken } from '../server/auth/oidc';
import { seal } from '../server/auth/sealed';
import { createApplicationSession, SESSION_COOKIE, type Session } from '../server/auth/session';
import { personSessionsIdV1 } from '../server/auth/session-revocation-v1';
import { validateEnv, type RuntimeEnv } from '../server/env';
import { classifyAdminOperationV1 } from '../server/http/admin-rate-limit-v1';
import { LOCK_SIGNED_IN_COOKIE_V1 } from '../server/platform/lock/lock-sign-in-v1';
import {
  postgresAccountsStoreV1,
  setAccountsStoreForTestsV1,
  type AccountChangeRecordV1,
} from '../server/platform/accounts/accounts-store-v1';
import { easyPasswordV1 } from '../server/platform/accounts/easy-password-v1';
import type { GroupRulesPortV1 } from '../server/platform/groups/group-rules-graph-v1';
import { setGroupRulesForTestsV1 } from '../server/platform/groups/group-rules-v1';
import {
  setGroupsStoreForTestsV1,
  type GroupsStorePortV1,
} from '../server/platform/groups/groups-store-v1';
import { testEnv } from './fixtures';
import { syntheticGraphEnvV1 } from './gradebook/onedrive-sync/graph-env-fixture-v1';
import {
  memoryLockRequestsV1,
  openSessionsV1,
  passwordCookieV1,
  resetLockV1,
} from './support/lock-server-v1';
import { gradebookDatabaseV1 } from './support/school-database-v1';

/** #1744: the ten guards of the accounts module, over a Graph that answers in memory. */
const CONTAS_CLIENT = 'c0c0c0c0-0000-4000-8000-000000000001';
const id = (last: number) => `50000000-0000-4000-8000-${String(last).padStart(12, '0')}`;
const [ACTOR, OTHER, TEACHER, ADMIN, NEW] = [id(1), id(2), id(3), id(4), id(9)];
const SECRETARIA = testEnv.GROUP_ADMIN_ID;
const TEACHERS = testEnv.GROUP_PROFESSOR_ID;
const now = () => Math.floor(Date.now() / 1000);

type UserV1 = {
  id: string;
  displayName: string;
  userPrincipalName: string;
  jobTitle: string | null;
  department: string | null;
  accountEnabled: boolean;
  assignedLicenses: unknown[];
  signInSessionsValidFromDateTime: string;
  [field: string]: unknown;
};
const user = (userId: string, displayName: string, jobTitle: string | null): UserV1 => ({
  id: userId,
  displayName,
  userPrincipalName: `${displayName.toLowerCase().replaceAll(' ', '.')}@escola.example`,
  jobTitle,
  department: null,
  accountEnabled: true,
  assignedLicenses: [{ skuId: 'x' }],
  signInSessionsValidFromDateTime: '2026-01-01T00:00:00Z',
});

/** Entra as Graph answers it. `calls` keeps which app asked for what; `fails` makes one path fail. */
function fakeGraph() {
  const users = new Map<string, UserV1>(
    [
      user(ACTOR, 'Ana Secretaria', 'secretaria'),
      user(OTHER, 'Olga Secretaria', 'secretaria'),
      user(TEACHER, 'Bruno Professor', 'professor'),
      user(ADMIN, 'Conta Administradora', 'administrador global'),
    ].map((item) => [item.id, item]),
  );
  const deleted = new Map<string, UserV1 & { deletedDateTime: string }>();
  const members = new Map<string, Set<string>>([
    [SECRETARIA, new Set([ACTOR, OTHER])],
    [TEACHERS, new Set([TEACHER])],
  ]);
  const roles = new Map([[ADMIN, ['role-1']]]);
  const methods = new Map([
    [
      TEACHER,
      [
        { '@odata.type': '#microsoft.graph.passwordAuthenticationMethod', id: 'p' },
        {
          '@odata.type': '#microsoft.graph.phoneAuthenticationMethod',
          id: 'phone',
          phoneNumber: '+55 73999991234',
        },
        { '@odata.type': '#microsoft.graph.microsoftAuthenticatorAuthenticationMethod', id: 'app' },
        { '@odata.type': '#microsoft.graph.fido2AuthenticationMethod', id: 'key' },
      ],
    ],
  ]);
  const calls: { app: 'graph' | 'contas'; method: string; path: string; body: unknown }[] = [];
  const fails = new Map<string, number>();
  /** `unknownFor`: how many times the groups still answer that an account just made does not exist. */
  const hooks = { membersRead: () => undefined as void, unknownFor: 0 };
  const json = (value: unknown, status = 200) => Response.json(value, { status });
  const places = (userId: string) => ({
    value: [
      ...[...members]
        .filter(([, people]) => people.has(userId))
        .map(([group]) => ({ '@odata.type': '#microsoft.graph.group', id: group })),
      ...(roles.get(userId) ?? []).map((role) => ({
        '@odata.type': '#microsoft.graph.directoryRole',
        id: role,
      })),
    ],
  });
  const find = (key: string) =>
    users.get(key) ?? [...users.values()].find((item) => item.userPrincipalName === key);

  function answer(method: string, path: string, body: Record<string, unknown>): Response {
    const [, collection, key = '', ...rest] = path
      .split('?')[0]!
      .split('/')
      .map(decodeURIComponent);
    const action = rest.join('/');
    if (path === '/$batch')
      return json({
        responses: (body.requests as { id: string; url: string }[]).map(({ id: of, url }) => {
          if (!users.has(of)) return { id: of, status: 404 };
          return url.endsWith('/authentication/methods')
            ? { id: of, status: 200, body: { value: methods.get(of) ?? [] } }
            : { id: of, status: 200, body: places(of) };
        }),
      });
    if (collection === 'groups') {
      const people = members.get(key) ?? members.set(key, new Set()).get(key)!;
      if (method === 'DELETE') return people.delete(rest[1]!) ? json(null) : json({}, 404);
      if (method === 'POST') {
        const person = String(body['@odata.id']).split('/').at(-1)!;
        if (!users.has(person) || hooks.unknownFor-- > 0) return json({}, 404);
        people.add(person);
        return json(null);
      }
      if (action !== 'members') return json({ id: key, displayName: 'Grupo' });
      hooks.membersRead();
      return json({ value: [...people].map((person) => users.get(person)) });
    }
    if (collection === 'directory') {
      if (method === 'GET') return json({ value: [...deleted.values()] });
      const back = deleted.get(rest[0]!)!;
      deleted.delete(back.id);
      users.set(back.id, { ...back, userPrincipalName: back.userPrincipalName.slice(32) });
      return json({ id: back.id });
    }
    if (method === 'POST' && !key) {
      users.set(NEW, { ...user(NEW, '', null), ...body, assignedLicenses: [] } as UserV1);
      return json({ id: NEW }, 201);
    }
    if (!key) return json({ value: path.includes('filter=mail') ? [] : [...users.values()] });
    const person = find(key);
    if (!person) return json({ error: { code: 'Request_ResourceNotFound' } }, 404);
    if (action === 'checkMemberGroups')
      return json({
        value: (body.groupIds as string[]).filter((group) => members.get(group)?.has(person.id)),
      });
    if (action === 'assignLicense') person.assignedLicenses = body.addLicenses as unknown[];
    if (action === 'authentication/methods') return json({ value: methods.get(person.id) ?? [] });
    if (action.startsWith('authentication/')) {
      const kept = methods.get(person.id)!;
      // Microsoft keeps the default method (the phone) while there is another one of the MFA.
      if (rest[2] === 'phone' && kept.some((item) => item.id === 'app')) return json({}, 400);
      methods.set(
        person.id,
        kept.filter((item) => item.id !== rest[2]),
      );
    }
    if (method === 'PATCH') Object.assign(person, body);
    if (method === 'DELETE' && !action) {
      users.delete(person.id);
      deleted.set(person.id, {
        ...person,
        userPrincipalName: person.id.replaceAll('-', '') + person.userPrincipalName,
        deletedDateTime: '2026-12-20T12:00:00Z',
      });
    }
    return method === 'GET' ? json(person) : json({});
  }

  const fetcher = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    if (url.host === 'login.microsoftonline.com') {
      const client = (init!.body as URLSearchParams).get('client_id');
      return json({ access_token: `token-${client}`, expires_in: 3600 });
    }
    const app =
      new Headers(init?.headers).get('Authorization') === `Bearer token-${CONTAS_CLIENT}`
        ? ('contas' as const)
        : ('graph' as const);
    const path = url.pathname.slice('/v1.0'.length) + url.search;
    const method = init?.method ?? 'GET';
    const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : {};
    calls.push({ app, method, path, body });
    const failing = [...fails].find(([prefix]) => `${method} ${path}`.startsWith(prefix));
    return failing ? json({ error: {} }, failing[1]) : answer(method, path, body);
  });
  /** What changed something in Entra. */
  const changes = () =>
    calls.filter(
      ({ method, path }) => method !== 'GET' && !/checkMemberGroups|\$batch/u.test(path),
    );
  return { users, deleted, members, roles, methods, calls, fails, hooks, fetcher, changes };
}

let env: RuntimeEnv;
let graph: ReturnType<typeof fakeGraph>;
let history: AccountChangeRecordV1[];
let logs: string[];
let session: Session;
/** What was told to the Secretaria by e-mail, and what the answers left running. */
let notices: string[];
let later: Promise<unknown>[];
/** Whose sessions of the Centro and of the teachers' portal were ended. */
let ended: string[];

beforeAll(async () => {
  const { GRAPH_CREDENTIAL_A: credential } = await syntheticGraphEnvV1();
  env = {
    ...testEnv,
    GRAPH_CREDENTIAL_A: credential,
    GRAPH_CREDENTIAL_B: undefined,
    CONTAS_CLIENT_ID: CONTAS_CLIENT,
    CONTAS_CREDENTIAL_A: credential,
    PORTAL_SERVICE: {
      noticeSecretaria: async (subject: string, text: string) =>
        Boolean(notices.push(`${subject}: ${text}`)),
    },
  };
});
beforeEach(() => {
  graph = fakeGraph();
  history = [];
  logs = [];
  notices = [];
  later = [];
  vi.stubGlobal('fetch', graph.fetcher);
  for (const level of ['log', 'error', 'warn'] as const)
    vi.spyOn(console, level).mockImplementation((line) => void logs.push(String(line)));
  const rule = (cargo: string, groupId: string, groupName: string) => ({
    cargo,
    cargoKey: cargo,
    groupId: groupId.toUpperCase(),
    groupName,
    action: 'ADICIONAR',
    active: true,
  });
  setGroupRulesForTestsV1({
    rules: async () => [
      rule('secretaria', SECRETARIA, 'GRUPO DA SECRETARIA'),
      rule('diretor', SECRETARIA, 'GRUPO DA SECRETARIA'),
      rule('professor', TEACHERS, 'PROFESSORES'),
    ],
  } as unknown as GroupRulesPortV1);
  setAccountsStoreForTestsV1({
    record: async (change) => void history.push(change),
    history: async () => [],
  });
  setGroupsStoreForTestsV1(null);
  ended = openSessionsV1();
  signInAs(ACTOR, 'Ana Secretaria');
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  setGroupRulesForTestsV1(undefined);
  setAccountsStoreForTestsV1(undefined);
  setGroupsStoreForTestsV1(undefined);
  resetLockV1();
  setAccessGrantsPortForTestsV1(undefined);
});

const signInAs = (oid: string, name: string) => {
  session = createApplicationSession({
    oid,
    name,
    username: 'ana@escola.example',
    roles: ['ADMINISTRADOR'],
  });
};
async function serve(path: string, init: RequestInit, cookies: string[], environment = env) {
  const sealed = await seal(session, testEnv.SESSION_SECRET, 'admin-session');
  return onRequest({
    request: new Request(`${testEnv.OFFICIAL_ORIGIN}${path}`, {
      ...init,
      headers: {
        Cookie: [`${SESSION_COOKIE}=${sealed}`, ...cookies].join('; '),
        Origin: testEnv.OFFICIAL_ORIGIN,
        'Content-Type': 'application/json',
      },
    }),
    env: environment,
    waitUntil: (work: Promise<unknown>) => void later.push(work),
  } as unknown as Parameters<typeof onRequest>[0]);
}
/** What the password has to be typed for, alone. */
const EACH = new Set(['reset-password', 'reset-mfa', 'delete']);
/** One call; with `signedIn`, right after the person typed the password, for this change when it asks
 * for one of its own. */
async function call(
  path: string,
  body: object,
  { signedIn = true, act = null as string | null, environment = env } = {},
) {
  const response = await serve(
    path,
    { method: 'POST', body: JSON.stringify({ contractVersion: 1, ...body }) },
    signedIn ? [await passwordCookieV1(session, { act })] : [],
    environment,
  );
  await Promise.all(later);
  return {
    status: response.status,
    body: (await response.json()) as Record<string, unknown>,
    cookie: response.headers.get('Set-Cookie'),
  };
}
const accounts = (body: object, options: { signedIn?: boolean; environment?: RuntimeEnv } = {}) => {
  const { operation = '', accountId = '' } = body as { operation?: string; accountId?: string };
  const act = EACH.has(operation) ? lockActV1(operation as LockActV1, accountId) : null;
  return call(ACCOUNTS_PATH_V1, body, { ...options, act });
};
const NEW_ACCOUNT = {
  operation: 'create',
  name: 'Carla Nova',
  email: 'carla.nova@escola.example',
  jobTitle: 'professor',
  department: '',
  licence: 'faculty',
};
const edit = (more: object = {}) => ({
  operation: 'edit',
  accountId: TEACHER,
  name: 'Bruno Professor',
  jobTitle: 'professor',
  department: '',
  licence: null,
  leaveGroups: [],
  ...more,
});
/** Every change that can be asked for one account. */
const changesOf = (accountId: string) => [
  edit({ accountId }),
  { operation: 'set-enabled', accountId, enabled: false },
  { operation: 'reset-password', accountId },
  { operation: 'end-sessions', accountId },
  { operation: 'reset-mfa', accountId },
  { operation: 'delete', accountId, confirmName: graph.users.get(accountId)!.displayName },
];

describe('#1744 Contas: who may change an account', () => {
  it('refuses whoever is not of the Secretaria, even with every area, before Entra is asked', async () => {
    setAccessGrantsPortForTestsV1({
      areasFor: async () => [...ACCESS_AREA_IDS],
      list: async () => [],
      change: async () => 'saved' as const,
      history: async () => [],
    });
    session = createApplicationSession({ oid: TEACHER, name: 'Bruno', roles: ['APOIO'] });
    for (const body of [{ operation: 'list' }, NEW_ACCOUNT, ...changesOf(OTHER)])
      expect(await accounts(body)).toMatchObject({
        status: 403,
        body: { state: 'not-authorized' },
      });
    expect(graph.calls).toEqual([]);
  });

  it('asks Entra now: a session of the Secretaria is not enough for who left it, was disabled or had the sessions ended', async () => {
    const [actor, group] = [graph.users.get(ACTOR)!, graph.members.get(SECRETARIA)!];
    const disable = { operation: 'set-enabled', accountId: TEACHER, enabled: false };
    group.delete(ACTOR);
    expect((await accounts(disable)).status).toBe(401);
    group.add(ACTOR);
    actor.accountEnabled = false;
    expect((await accounts(disable)).status).toBe(401);
    actor.accountEnabled = true;
    actor.signInSessionsValidFromDateTime = new Date(Date.now() + 5000).toISOString();
    expect((await accounts(disable)).status).toBe(401);
    // Entra away: nobody passes.
    graph.fails.set(`POST /users/${ACTOR}/checkMemberGroups`, 500);
    expect((await accounts(disable)).status).toBe(503);
    expect(graph.changes()).toEqual([]);
    expect(history).toEqual([]);
  });

  it('an account with any directory role, and the own account, are only read', async () => {
    for (const body of changesOf(ADMIN))
      expect(await accounts(body)).toMatchObject({ status: 403, body: { state: 'admin-account' } });
    // The ways the administrator proves who they are stay out of the screen too.
    expect((await accounts({ operation: 'methods', accountId: ADMIN })).status).toBe(403);
    for (const body of changesOf(ACTOR))
      expect(await accounts({ ...body, accountId: ACTOR.toUpperCase() })).toMatchObject({
        status: 409,
        body: { state: 'own-account' },
      });
    expect(graph.changes()).toEqual([]);
  });

  it('never leaves the Secretaria without an active member', async () => {
    // Between the check of who asks and this one, the asker was disabled by somebody else.
    graph.hooks.membersRead = () => {
      graph.users.get(ACTOR)!.accountEnabled = false;
    };
    const refused = { status: 409, body: { state: 'last-admin' } };
    for (const body of [
      { operation: 'set-enabled', accountId: OTHER, enabled: false },
      { operation: 'delete', accountId: OTHER, confirmName: 'Olga Secretaria' },
      edit({ accountId: OTHER, name: 'Olga Secretaria', leaveGroups: [SECRETARIA] }),
    ]) {
      graph.users.get(ACTOR)!.accountEnabled = true;
      expect(await accounts(body)).toMatchObject(refused);
    }
    expect(graph.changes()).toEqual([]);
    graph.hooks.membersRead = () => undefined;
    graph.users.get(ACTOR)!.accountEnabled = true;
    expect(
      (await accounts({ operation: 'set-enabled', accountId: OTHER, enabled: false })).status,
    ).toBe(200);
  });

  it('counts reads apart from changes in the request limiter', () => {
    const kind = (operation: string) =>
      classifyAdminOperationV1(ACCOUNTS_PATH_V1, 'POST', { operation });
    expect(['list', 'deleted', 'history', 'methods', 'mfa'].map(kind)).toEqual(
      Array(5).fill('read'),
    );
    expect(['create', 'edit', 'delete', 'restore', 'reset-password'].map(kind)).toEqual(
      Array(5).fill('write'),
    );
  });
});

describe('#1744 Contas: the key of its own', () => {
  it('without the Contas app the list is shown, nothing changes, and the Centro stays up', async () => {
    const off = { ...env, CONTAS_CLIENT_ID: undefined, CONTAS_CREDENTIAL_A: undefined };
    expect(await accounts({ operation: 'list' }, { environment: off })).toMatchObject({
      status: 200,
      body: { connected: false },
    });
    expect(await accounts(NEW_ACCOUNT, { environment: off })).toMatchObject({
      status: 503,
      body: { state: 'not-connected' },
    });
    // Pasted wrong: only the module is off, and the log says so without the value.
    const wrong = { ...env, CONTAS_CLIENT_ID: 'x', CONTAS_CREDENTIAL_A: '{"private' };
    expect(() => validateEnv(wrong)).not.toThrow();
    expect((await accounts({ operation: 'list' }, { environment: wrong })).body.connected).toBe(
      false,
    );
    expect(logs.join()).toContain('accounts_identity_invalid');
    expect(logs.join()).not.toContain('{"private');
    expect(graph.changes()).toEqual([]);
  });

  it('reads with the Graph Backend and changes only with Contas', async () => {
    await accounts({ operation: 'list' });
    await accounts(NEW_ACCOUNT);
    for (const body of changesOf(TEACHER)) await accounts(body);
    await accounts({ operation: 'deleted' });
    await accounts({ operation: 'restore', accountId: TEACHER });
    const of = (app: string) => graph.calls.filter((item) => item.app === app);
    // The groups were the Graph Backend's already.
    expect(
      of('graph').filter(
        (item) => graph.changes().includes(item) && !item.path.startsWith('/groups/'),
      ),
    ).toEqual([]);
    expect(new Set(of('contas').map((item) => item.method))).toEqual(
      new Set(['GET', 'POST', 'PATCH', 'DELETE']),
    );
    // The only thing Contas reads is the MFA.
    expect(
      of('contas')
        .filter(({ method }) => method === 'GET')
        .map(({ path }) => path),
    ).toEqual([`/users/${TEACHER}/authentication/methods`]);
  });

  it('says it is Microsoft that refuses, so a missing permission is not taken for a failure', async () => {
    graph.fails.set(`PATCH /users/${TEACHER}`, 403);
    expect(await accounts({ operation: 'reset-password', accountId: TEACHER })).toMatchObject({
      status: 503,
      body: { state: 'microsoft-refused' },
    });
    expect(history).toMatchObject([{ action: 'reset-password', outcome: 'failed' }]);
  });

  it('an app turned off in Entra is told as such, not as an e-mail or a method refused', async () => {
    // Its token is refused with the same 400 that a bad e-mail gets.
    const off = { ...env, CONTAS_CLIENT_ID: CONTAS_CLIENT.replace(/1$/u, '2') };
    const { fetcher } = graph;
    vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) =>
      init?.body instanceof URLSearchParams && init.body.get('client_id') === off.CONTAS_CLIENT_ID
        ? Response.json({ error: 'unauthorized_client' }, { status: 400 })
        : fetcher(input, init),
    );
    for (const body of [NEW_ACCOUNT, { operation: 'reset-mfa', accountId: TEACHER }])
      expect(await accounts(body, { environment: off })).toMatchObject({
        status: 503,
        body: { state: 'microsoft-refused' },
      });
    expect(graph.changes()).toEqual([]);
  });
});

describe('#1744 the lock: the password is typed before a change', () => {
  const callback = async (query: string, cookie: string, claims: object = { oid: ACTOR }) => {
    vi.mocked(exchangeCode).mockResolvedValue({
      access_token: 'unused',
      id_token: 'id-token',
      expires_in: 3600,
    });
    vi.mocked(verifyIdToken).mockResolvedValue(claims as Awaited<ReturnType<typeof verifyIdToken>>);
    const response = await serve(`/auth/callback?${query}`, { method: 'GET' }, [cookie]);
    return {
      result: /^\/senha-confirmada#([a-z]+)$/u.exec(response.headers.get('Location') ?? '')?.[1],
      cookies: response.headers.getSetCookie(),
    };
  };
  const start = async (act: string | null = null) => {
    const { body, cookie } = await call(
      LOCK_PATH_V1,
      { operation: 'sign-in', act },
      { signedIn: false },
    );
    const url = new URL(String(body.authorizeUrl));
    return { url, state: url.searchParams.get('state')!, cookie: cookie!.split(';')[0]! };
  };
  const send = (body: object, cookie: string) =>
    serve(
      ACCOUNTS_PATH_V1,
      { method: 'POST', body: JSON.stringify({ contractVersion: 1, ...body }) },
      [cookie],
    );

  it('refuses every change without it, also with the proof of another session or of eleven minutes ago', async () => {
    const restore = { operation: 'restore', accountId: TEACHER };
    for (const body of [NEW_ACCOUNT, restore, ...changesOf(TEACHER)])
      expect(await accounts(body, { signedIn: false })).toMatchObject({
        status: 403,
        body: { state: 'sign-in-required' },
      });
    const body = { operation: 'end-sessions', accountId: TEACHER };
    for (const old of [{ sid: 'x'.repeat(22) }, { oid: OTHER }, { exp: now() - 1 }])
      expect((await send(body, await passwordCookieV1(session, old))).status).toBe(403);
    expect(graph.changes()).toEqual([]);
    expect(history).toEqual([]);
  });

  it('the changes that take an account over ask for it each time, for that account alone', async () => {
    const [reset, , redo, remove] = changesOf(TEACHER).slice(2);
    // The password of the last minutes, or the one typed for something else, does not serve.
    for (const act of [null, lockActV1('delete', OTHER), lockActV1('reset-mfa', OTHER)])
      for (const body of [reset!, redo!, remove!])
        expect((await send(body, await passwordCookieV1(session, { act }))).status).toBe(403);
    expect(graph.changes()).toEqual([]);

    // Typed for this one, it serves once, and then only the ordinary changes.
    const cookie = await passwordCookieV1(session, { act: lockActV1('reset-password', TEACHER) });
    expect((await send(reset!, cookie)).status).toBe(200);
    expect((await send(reset!, cookie)).status).toBe(403);
    expect((await send(edit({ department: 'Artes' }), cookie)).status).toBe(200);
    expect(history.map(({ action }) => action)).toEqual(['reset-password', 'edit']);
  });

  it('goes to Microsoft asking for the password and no permission, and the proof opens the change', async () => {
    const act = lockActV1('delete', TEACHER);
    const { url, state, cookie } = await start(act);
    expect(url.searchParams.get('prompt')).toBe('login');
    expect(url.searchParams.get('scope')).toBe('openid profile');
    expect(url.searchParams.get('login_hint')).toBe('ana@escola.example');
    const back = await callback(`code=abc&state=${state}`, cookie, {
      oid: ACTOR,
      auth_time: now(),
    });
    expect(back.result).toBe('confirmado');
    const signedIn = back.cookies.find((line) => line.startsWith(LOCK_SIGNED_IN_COOKIE_V1))!;
    expect(signedIn).toMatch(/HttpOnly; Secure; SameSite=Lax; Max-Age=600$/u);
    const proof = signedIn.split(';')[0]!;
    expect((await send({ operation: 'end-sessions', accountId: TEACHER }, proof)).status).toBe(200);
    expect((await send(changesOf(TEACHER).at(-1)!, proof)).status).toBe(200);
    // While it lasts, nobody is sent to Microsoft again for an ordinary change; for one of its own, yes.
    const again = async (what: string | null) =>
      (await call(LOCK_PATH_V1, { operation: 'sign-in', act: what })).body.authorizeUrl;
    expect(await again(null)).toBeNull();
    expect(await again(act)).toContain('prompt=login');
    // Only what the lock knows may be asked for.
    expect((await call(LOCK_PATH_V1, { operation: 'sign-in', act: 'edit:x' })).status).toBe(400);
  });

  it('proves nothing with another account, a sign-in of before, a cancel or another state', async () => {
    const { state, cookie } = await start();
    const code = `code=abc&state=${state}`;
    expect((await callback(code, cookie, { oid: OTHER })).result).toBe('recusado');
    expect((await callback(code, cookie, { oid: ACTOR, auth_time: now() - 3600 })).result).toBe(
      'recusado',
    );
    // Microsoft gives the hour of before to whoever comes back without typing it again.
    const early = await callback(code, cookie, { oid: ACTOR, auth_time: now() - 45 });
    expect(early.result).toBe('recusado');
    // Without the hour the password was typed, somebody may have gone by without it.
    const unknown = await callback(code, cookie, { oid: ACTOR });
    expect(unknown.result).toBe('falhou');
    expect(unknown.cookies.join()).not.toContain(LOCK_SIGNED_IN_COOKIE_V1);
    expect(logs.join()).toContain('no-auth-time');
    const cancelled = await callback(`error=access_denied&state=${state}`, cookie);
    expect(cancelled.result).toBe('cancelado');
    expect(cancelled.cookies.join()).not.toContain(LOCK_SIGNED_IN_COOKIE_V1);
    // An ordinary sign-in is not taken for this one. One whose cookie another tab took still ends in
    // its own page, and leaves the cookie to the other.
    expect((await callback('code=abc&state=other', cookie)).result).toBeUndefined();
    const older = await callback('code=abc&state=senha.other', cookie);
    expect(older).toEqual({ result: 'falhou', cookies: [] });
  });

  it('each password typed opens one thing, also of the sign-ins asked before it', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      const [first, second] = [await start(), await start(lockActV1('delete', TEACHER))];
      vi.setSystemTime(Date.now() + 599_000);
      const third = await start(lockActV1('delete', TEACHER));
      const typed = { oid: ACTOR, auth_time: now() };
      const end = ({ state, cookie }: typeof first) =>
        callback(`code=abc&state=${state}`, cookie, typed);
      expect((await end(first)).result).toBe('confirmado');
      expect((await end(second)).result).toBe('recusado');
      // Not even once the first one is long over.
      vi.setSystemTime(Date.now() + 590_000);
      const last = await end(third);
      expect(last.result).toBe('recusado');
      expect(last.cookies.join()).not.toContain(LOCK_SIGNED_IN_COOKIE_V1);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('#1744 Contas: a new account and its password', () => {
  it('creates with a provisional password that is shown once and kept nowhere', async () => {
    const answer = await accounts(NEW_ACCOUNT);
    expect(answer).toMatchObject({
      status: 200,
      body: { account: { id: NEW, email: NEW_ACCOUNT.email, licensed: true, locked: null } },
    });
    const password = String(answer.body.password);
    expect(password).toMatch(/^[A-Z][a-z]+\d{4}$/u);
    const created = graph.changes()[0]!;
    expect(created).toMatchObject({
      path: '/users',
      body: {
        displayName: 'Carla Nova',
        givenName: 'Carla',
        surname: 'Nova',
        mailNickname: 'carla.nova',
        usageLocation: 'BR',
        jobTitle: 'professor',
        passwordProfile: { password, forceChangePasswordNextSignIn: true },
      },
    });
    expect(graph.changes()).toContainEqual(
      expect.objectContaining({ app: 'contas', path: `/users/${NEW}/assignLicense` }),
    );
    expect(history).toEqual([
      {
        action: 'create',
        actorOid: ACTOR,
        actorName: 'Ana Secretaria',
        accountId: NEW,
        account: NEW_ACCOUNT.email,
        detail: 'professor',
        outcome: 'done',
        correlationId: expect.any(String) as string,
      },
    ]);
    const reset = await accounts({ operation: 'reset-password', accountId: TEACHER });
    const second = String(reset.body.password);
    expect(second).not.toBe(password);
    // The same request again: the account exists, and no password comes back.
    const repeated = await accounts(NEW_ACCOUNT);
    expect(repeated).toMatchObject({ status: 409, body: { state: 'email-taken' } });
    for (const kept of [logs.join('\n'), JSON.stringify(history), JSON.stringify(repeated)])
      for (const secret of [password, second]) expect(kept).not.toContain(secret);
  });

  it('keeps the account when Microsoft gives no licence, and finds the one of a lost answer', async () => {
    graph.fails.set(`POST /users/${NEW}/assignLicense`, 400);
    expect(await accounts(NEW_ACCOUNT)).toMatchObject({
      status: 200,
      body: { account: { licensed: false }, password: expect.any(String) as string },
    });
    expect(history.at(-1)).toMatchObject({ action: 'create', outcome: 'partial' });

    graph.users.delete(NEW);
    const { fetcher } = graph;
    vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      const answer = await fetcher(input, init);
      const lost = init?.method === 'POST' && String(input).endsWith('/users');
      return lost ? new Response(null, { status: 504 }) : answer;
    });
    const found = await accounts(NEW_ACCOUNT);
    expect(found).toMatchObject({ status: 200, body: { account: { id: NEW } } });
    expect(graph.users.get(NEW)!.passwordProfile).toMatchObject({ password: found.body.password });
  });

  it('makes passwords Entra takes, easy to say and to type, with more digits when it stays', () => {
    for (const [mustChange, digits] of [[true, 4] as const, [false, 6] as const]) {
      const passwords = Array.from({ length: 300 }, () => easyPasswordV1(mustChange));
      // Entra asks for eight characters, of three kinds.
      for (const password of passwords) {
        expect(password.slice(0, -digits)).toMatch(/^[A-Z][a-z]{4,8}$/u);
        expect(password.slice(-digits)).toMatch(/^\d+$/u);
      }
      expect(new Set(passwords).size).toBeGreaterThan(290);
      const words = new Set(passwords.map((password) => password.slice(0, -digits)));
      expect(words.size).toBeGreaterThan(60);
    }
  });
});

describe('#1744 Contas: the job title gives and takes access', () => {
  it('changes only what was changed in the form: the title somebody else gave meanwhile stays', async () => {
    graph.users.get(TEACHER)!.jobTitle = 'coordenador';
    const { name: _name, jobTitle: _title, ...form } = edit({ department: 'Anexo' });
    expect((await accounts(form)).body.account).toMatchObject({
      name: 'Bruno Professor',
      jobTitle: 'coordenador',
      department: 'Anexo',
    });
    expect(graph.changes().map(({ body }) => body)).toEqual([{ department: 'Anexo' }]);
  });

  it('takes the person out of what the old title gave, after the new title is there', async () => {
    const list = await accounts({ operation: 'list' });
    const other = (list.body.accounts as { id: string }[]).find((item) => item.id === OTHER);
    expect(other).toMatchObject({
      locked: null,
      titleGroups: [{ id: SECRETARIA, name: 'GRUPO DA SECRETARIA' }],
    });
    const answer = await accounts(
      edit({
        accountId: OTHER,
        name: 'Olga Secretaria',
        jobTitle: 'professor',
        leaveGroups: [SECRETARIA],
      }),
    );
    expect(answer).toMatchObject({
      status: 200,
      body: {
        notLeft: [],
        notJoined: [],
        account: { titleGroups: [{ id: TEACHERS, name: 'PROFESSORES' }] },
      },
    });
    const [saved, ...moved] = graph.changes().map(({ method, path }) => `${method} ${path}`);
    expect(saved).toBe(`PATCH /users/${OTHER}`);
    expect(moved.sort()).toEqual([
      `DELETE /groups/${SECRETARIA}/members/${OTHER}/$ref`,
      `POST /groups/${TEACHERS}/members/$ref`,
    ]);
    // Only what the old title gave and the new one does not: nothing else is reachable from here.
    for (const body of [
      edit({ jobTitle: 'zelador', leaveGroups: [SECRETARIA] }),
      edit({ leaveGroups: [TEACHERS] }),
      edit({ accountId: OTHER, name: 'Olga', jobTitle: 'professor', leaveGroups: [TEACHERS] }),
    ])
      expect((await accounts(body)).status).toBe(400);
    expect(graph.members.get(TEACHERS)!.has(TEACHER)).toBe(true);
  });

  it('the list marks who is only read, and an account deleted a moment ago does not break it', async () => {
    const { fetcher } = graph;
    vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      const answer = await fetcher(input, init);
      if (String(input).includes('/users?$select')) graph.users.delete(TEACHER);
      return answer;
    });
    const { body } = await accounts({ operation: 'list' });
    expect(
      (body.accounts as { name: string; locked: string | null }[]).map(({ name, locked }) => [
        name,
        locked,
      ]),
    ).toEqual([
      ['Ana Secretaria', 'self'],
      ['Conta Administradora', 'admin'],
      ['Olga Secretaria', null],
    ]);
  });
});

describe('#1744 Contas: who loses the account loses the Centro and the teachers’ portal', () => {
  it('deleted, disabled, with another password or out of the group: at once, and only then', async () => {
    const [teacher, other] = await Promise.all([TEACHER, OTHER].map(personSessionsIdV1));
    /** Whose sessions this change ended. */
    const endedBy = async (body: object) => {
      ended.length = 0;
      expect((await accounts(body)).status).toBe(200);
      return [...ended];
    };
    const on = (operation: string, more: object = {}) => ({
      operation,
      accountId: TEACHER,
      ...more,
    });
    for (const body of [
      on('set-enabled', { enabled: false }),
      on('reset-password'),
      on('end-sessions'),
    ])
      expect(await endedBy(body)).toEqual([teacher]);
    for (const body of [
      on('set-enabled', { enabled: true }),
      on('reset-mfa'),
      edit({ department: 'Artes' }),
    ])
      expect(await endedBy(body)).toEqual([]);
    // Out of the Secretaria by the new job title: what is open on their screen was still of it.
    const moved = { accountId: OTHER, name: 'Olga Secretaria', jobTitle: 'professor' };
    expect(await endedBy(edit({ ...moved, leaveGroups: [SECRETARIA] }))).toEqual([other]);
    // What Entra refused took nothing away.
    graph.fails.set('DELETE /users/', 403);
    const remove = on('delete', { confirmName: 'Bruno Professor' });
    ended.length = 0;
    expect((await accounts(remove)).status).toBe(503);
    expect(ended).toEqual([]);
    graph.fails.clear();
    expect(await endedBy(remove)).toEqual([teacher]);
  });
});

describe('#1744 Contas: an account enters its groups as it is made', () => {
  const LIBRARY = id(20);
  let lines: object[];
  beforeEach(() => {
    lines = [];
    setGroupsStoreForTestsV1({
      managedGroups: async () => [{ id: LIBRARY.toUpperCase(), name: 'BIBLIOTECA' }],
      record: async (line: object) => void lines.push(line),
      close: async () => undefined,
    } as unknown as GroupsStorePortV1);
  });
  const groupsOf = (person: string) =>
    [...graph.members].filter(([, people]) => people.has(person)).map(([group]) => group);
  /** Runs at once what waits, and keeps how long it would have waited. */
  const withoutWaiting = () => {
    const waits: number[] = [];
    vi.spyOn(globalThis, 'setTimeout').mockImplementation(((run: () => void, wait = 0) => {
      waits.push(wait);
      queueMicrotask(run);
      return 0;
    }) as unknown as typeof setTimeout);
    return waits;
  };

  it('the ones of the job title and the ones chosen, each written in its history', async () => {
    const { body } = await accounts({ operation: 'list' });
    expect((body.groups as { name: string }[]).map(({ name }) => name)).toEqual([
      'GRUPO DA SECRETARIA',
      'PROFESSORES',
      'ALUNO',
      'APOIO',
      'VISITANTE',
      'BIBLIOTECA',
    ]);
    expect((await accounts({ ...NEW_ACCOUNT, groups: [LIBRARY] })).body).toMatchObject({
      notJoined: [],
      account: { titleGroups: [{ id: TEACHERS, name: 'PROFESSORES' }] },
    });
    expect(groupsOf(NEW)).toEqual([TEACHERS, LIBRARY]);
    const line = { action: 'add-member', target: NEW_ACCOUNT.email, outcome: 'done' };
    expect(lines).toMatchObject([
      { ...line, groupName: 'PROFESSORES' },
      { ...line, groupName: 'BIBLIOTECA' },
    ]);
    // A group that is not of the Centro: nothing is made.
    graph.users.delete(NEW);
    expect((await accounts({ ...NEW_ACCOUNT, groups: [id(30)] })).status).toBe(400);
    expect(graph.users.has(NEW)).toBe(false);
  });

  it('nobody is made in no group at all, nor left in none by a new job title', async () => {
    const none = { state: 'group-required' };
    const porter = { ...NEW_ACCOUNT, jobTitle: 'zelador' };
    expect(await accounts(porter)).toMatchObject({ status: 400, body: none });
    expect(graph.changes()).toEqual([]);
    expect((await accounts({ ...porter, groups: [LIBRARY] })).status).toBe(200);
    expect(groupsOf(NEW)).toEqual([LIBRARY]);

    const away = edit({ jobTitle: 'zelador', leaveGroups: [TEACHERS] });
    expect(await accounts(away)).toMatchObject({ status: 409, body: none });
    expect(graph.users.get(TEACHER)!.jobTitle).toBe('professor');
    // With another one to stay in, it may leave the one of the old title.
    graph.members.get(LIBRARY)!.add(TEACHER);
    expect((await accounts(away)).status).toBe(200);
    expect(groupsOf(TEACHER)).toEqual([LIBRARY]);
  });

  it('insists while the groups do not know the account yet, and tells the one it did not enter', async () => {
    const waits = withoutWaiting();
    graph.hooks.unknownFor = 2;
    expect((await accounts(NEW_ACCOUNT)).body.notJoined).toEqual([]);
    expect(waits.filter((wait) => wait === 1000 || wait === 2000)).toEqual([1000, 2000]);
    expect(lines).toMatchObject([{ outcome: 'done' }]);

    graph.users.delete(NEW);
    graph.members.get(TEACHERS)!.delete(NEW);
    graph.hooks.unknownFor = 99;
    expect(await accounts(NEW_ACCOUNT)).toMatchObject({
      status: 200,
      body: { notJoined: ['PROFESSORES'], account: { id: NEW, titleGroups: [] } },
    });
    expect(history.at(-1)).toMatchObject({ action: 'create', outcome: 'partial' });
    expect(lines.at(-1)).toMatchObject({ outcome: 'failed' });
  });

  it('a new job title enters its group as it is saved; the same one asks nothing', async () => {
    const teacher = graph.users.get(TEACHER)!;
    const away = () => {
      teacher.jobTitle = 'zelador';
      graph.members.get(TEACHERS)!.clear();
    };
    away();
    expect((await accounts(edit({ jobTitle: 'Professor' }))).body).toMatchObject({
      notJoined: [],
      account: { titleGroups: [{ id: TEACHERS }] },
    });
    expect(groupsOf(TEACHER)).toEqual([TEACHERS]);
    const before = graph.changes().length;
    await accounts(edit({ jobTitle: 'professor', department: 'Artes' }));
    expect(graph.changes()).toHaveLength(before + 1);

    away();
    graph.fails.set('POST /groups/', 403);
    expect((await accounts(edit({ jobTitle: 'professor' }))).body.notJoined).toEqual([
      'PROFESSORES',
    ]);
    expect(teacher.jobTitle).toBe('professor');
    expect(history.at(-1)).toMatchObject({ action: 'edit', outcome: 'partial' });
  });

  it('the Secretaria chosen by hand waits for the second person, and then the account is there', async () => {
    const rows = memoryLockRequestsV1();
    expect((await accounts({ ...NEW_ACCOUNT, groups: [SECRETARIA] })).status).toBe(202);
    expect(notices[0]).toContain('com o cargo professor e no grupo da Secretaria.');
    expect(graph.users.has(NEW)).toBe(false);
    signInAs(OTHER, 'Olga Secretaria');
    const requestId = rows[0]!.id;
    const act = lockActV1('approve', requestId);
    expect(
      (await call(LOCK_PATH_V1, { operation: 'approve', requestId }, { act })).body.answer,
    ).toMatchObject({ notJoined: [] });
    expect(groupsOf(NEW)).toEqual([SECRETARIA, TEACHERS]);
  });
});

describe('#1744 Contas: the MFA, deleting and restoring', () => {
  it('shows the end of the phone only, and redoes the MFA with the default method last', async () => {
    const read = await accounts({ operation: 'methods', accountId: TEACHER });
    expect(read.body.methods).toEqual([
      { kind: 'phone', ending: '34' },
      { kind: 'authenticator', ending: null },
      { kind: 'passkey', ending: null },
    ]);
    expect(JSON.stringify(read)).not.toContain('99999');
    expect(await accounts({ operation: 'reset-mfa', accountId: TEACHER })).toMatchObject({
      status: 200,
      body: { remaining: [] },
    });
    expect(graph.methods.get(TEACHER)!.map((item) => item.id)).toEqual(['p']);
    expect(history.at(-1)).toMatchObject({ action: 'reset-mfa', outcome: 'done' });
  });

  it('says what each account has registered, with the key of Contas and only to the Secretaria', async () => {
    const answer = await accounts({ operation: 'mfa' }, { signedIn: false });
    expect(answer.body.accounts).toMatchObject({
      [TEACHER]: ['phone', 'authenticator', 'passkey'],
      [OTHER]: [],
    });
    expect(graph.calls.at(-1)).toMatchObject({ app: 'contas', path: '/$batch' });
    graph.members.get(SECRETARIA)!.delete(ACTOR);
    expect((await accounts({ operation: 'mfa' })).status).toBe(401);
  });

  it('takes the access key too, and tells it when Microsoft keeps it from the app', async () => {
    const redo = { operation: 'reset-mfa', accountId: TEACHER };
    const key = `DELETE /users/${TEACHER}/authentication/fido2Methods/key`;
    graph.fails.set(key, 403);
    expect((await accounts(redo)).body.remaining).toEqual([{ kind: 'passkey', ending: null }]);
    expect(history.at(-1)).toMatchObject({ outcome: 'partial' });
    graph.fails.clear();
    expect((await accounts(redo)).body.remaining).toEqual([]);
    expect(graph.methods.get(TEACHER)!.map((method) => method.id)).toEqual(['p']);
  });

  it('tells what Microsoft did not let go', async () => {
    graph.fails.set(`DELETE /users/${TEACHER}/authentication/phoneMethods/`, 400);
    expect(await accounts({ operation: 'reset-mfa', accountId: TEACHER })).toMatchObject({
      status: 200,
      body: { remaining: [{ kind: 'phone', ending: '34' }] },
    });
    expect(history.at(-1)).toMatchObject({ action: 'reset-mfa', outcome: 'partial' });
  });

  it('tells what stayed when Microsoft fails halfway, and a failure only when nothing changed', async () => {
    let asked = 0;
    vi.stubGlobal('fetch', async (input: string, init?: RequestInit) => {
      const isPhone = init?.method === 'DELETE' && String(input).includes('/phoneMethods/');
      asked += Number(isPhone);
      // The phone waits for the app to go; asked again, it fails.
      return isPhone && asked === 2
        ? new Response(null, { status: 403 })
        : graph.fetcher(input, init);
    });
    expect(await accounts({ operation: 'reset-mfa', accountId: TEACHER })).toMatchObject({
      status: 200,
      body: { remaining: [{ kind: 'phone', ending: '34' }] },
    });
    expect(history.at(-1)).toMatchObject({ action: 'reset-mfa', outcome: 'partial' });
    graph.fails.set(`DELETE /users/${TEACHER}/authentication/phoneMethods/`, 403);
    expect((await accounts({ operation: 'reset-mfa', accountId: TEACHER })).status).toBe(503);
    expect(history.at(-1)).toMatchObject({ action: 'reset-mfa', outcome: 'failed' });
  });

  it('takes an account as deleted, or restored, when only the answer was lost', async () => {
    const lost = async (method: string, path: string, body: object) => {
      vi.stubGlobal('fetch', async (input: string, init?: RequestInit) => {
        const answer = await graph.fetcher(input, init);
        return init?.method === method && String(input).endsWith(path)
          ? new Response(null, { status: 504 })
          : answer;
      });
      return (await accounts(body)).status;
    };
    const remove = { operation: 'delete', accountId: TEACHER, confirmName: 'Bruno Professor' };
    expect(await lost('DELETE', `/users/${TEACHER}`, remove)).toBe(200);
    const restore = { operation: 'restore', accountId: TEACHER };
    expect(await lost('POST', `/${TEACHER}/restore`, restore)).toBe(200);
    expect(history.map(({ action, outcome }) => [action, outcome])).toEqual([
      ['delete', 'done'],
      ['restore', 'done'],
    ]);
  });

  it('deletes only with the name typed, shows the deleted one and brings it back', async () => {
    const remove = { operation: 'delete', accountId: TEACHER };
    expect(await accounts({ ...remove, confirmName: 'bruno professor' })).toMatchObject({
      status: 400,
      body: { state: 'name-mismatch' },
    });
    expect(graph.users.has(TEACHER)).toBe(true);
    expect((await accounts({ ...remove, confirmName: ' Bruno Professor ' })).status).toBe(200);
    expect(graph.users.has(TEACHER)).toBe(false);
    expect((await accounts({ operation: 'deleted' })).body.accounts).toEqual([
      {
        id: TEACHER,
        name: 'Bruno Professor',
        email: 'bruno.professor@escola.example',
        jobTitle: 'professor',
        deletedAt: '2026-12-20T12:00:00Z',
      },
    ]);
    const restore = { operation: 'restore', accountId: TEACHER };
    graph.fails.set('POST /directory/deletedItems/', 400);
    expect(await accounts(restore)).toMatchObject({ status: 409, body: { state: 'email-taken' } });
    graph.fails.clear();
    expect(await accounts(restore)).toMatchObject({
      status: 200,
      body: { account: { id: TEACHER, enabled: true } },
    });
    expect(history.map(({ action, account, outcome }) => [action, account, outcome])).toEqual([
      ['delete', 'bruno.professor@escola.example', 'done'],
      ['restore', 'bruno.professor@escola.example', 'failed'],
      ['restore', 'bruno.professor@escola.example', 'done'],
    ]);
  });
});

describe('#1744 the lock: a second person of the Secretaria', () => {
  const asked = { status: 202, body: { state: 'approval-requested' } };
  const director = { jobTitle: ' Diretor ' };
  const lock = (operation: 'approve' | 'refuse' | 'requests', requestId?: string) =>
    call(
      LOCK_PATH_V1,
      { operation, ...(requestId && { requestId }) },
      { act: requestId ? lockActV1('approve', requestId) : null },
    );

  it('approves what makes an administrator, and sees the password of the new account', async () => {
    const rows = memoryLockRequestsV1();
    expect(await accounts({ ...NEW_ACCOUNT, ...director })).toMatchObject(asked);
    expect(await accounts(edit(director))).toMatchObject(asked);
    expect(graph.changes()).toEqual([]);
    expect(history).toEqual([]);
    expect(notices).toEqual([
      expect.stringMatching(
        /^Pedido para aprovar no Centro: Ana Secretaria pede: Criar a conta de Carla Nova \(carla\.nova@escola\.example\), com o cargo Diretor\./u,
      ),
      expect.stringContaining(
        'Mudar o cargo de Bruno Professor (bruno.professor@escola.example): professor → Diretor.',
      ),
    ]);

    signInAs(OTHER, 'Olga Secretaria');
    const waiting = (await lock('requests')).body.requests as { id: string; mine: boolean }[];
    expect(waiting.map(({ mine }) => mine)).toEqual([false, false]);
    // The password of the last minutes is not enough to approve.
    const loose = await call(LOCK_PATH_V1, { operation: 'approve', requestId: waiting[0]!.id });
    expect(loose).toMatchObject({ status: 403, body: { state: 'sign-in-required' } });
    const created = await lock('approve', waiting[0]!.id);
    expect(created).toMatchObject({
      status: 200,
      body: { answer: { operation: 'create', account: { id: NEW, jobTitle: 'Diretor' } } },
    });
    const { password } = created.body.answer as { password: string };
    expect(password).toMatch(/^[A-Z][a-z]+\d{4}$/u);
    expect((await lock('approve', waiting[1]!.id)).status).toBe(200);
    expect(graph.users.get(TEACHER)!.jobTitle).toBe('Diretor');
    // Both are in the Secretaria at once, without waiting for the flow.
    for (const person of [NEW, TEACHER])
      expect(graph.members.get(SECRETARIA)!.has(person)).toBe(true);
    expect(history).toMatchObject([
      {
        action: 'create',
        actorOid: OTHER,
        actorName: 'Olga Secretaria, a pedido de Ana Secretaria',
      },
      { action: 'edit', detail: 'professor → Diretor' },
    ]);
    // The password is in the answer and nowhere else.
    for (const kept of [notices.join(), logs.join(), JSON.stringify([rows, history])])
      expect(kept).not.toContain(password);
    // The same title again is no news.
    expect((await accounts(edit({ jobTitle: 'diretor' }))).status).toBe(200);
  });

  it('the person may go on with the password given, except somebody of the Secretaria', async () => {
    const forced = () =>
      graph
        .changes()
        .map(({ body }) => (body as { passwordProfile?: object }).passwordProfile)
        .filter((profile) => profile !== undefined);
    const keeps = { mustChange: false };
    const reset = (accountId: string) => ({ operation: 'reset-password', accountId, ...keeps });
    for (const body of [{ ...NEW_ACCOUNT, ...keeps }, reset(TEACHER)])
      expect((await accounts(body)).body).toMatchObject({
        ...keeps,
        password: expect.stringMatching(/[a-z]\d{6}$/u) as string,
      });
    expect(forced()).toMatchObject(Array(2).fill({ forceChangePasswordNextSignIn: false }));

    // Whoever approves sees the password: it opens only the first sign-in.
    const rows = memoryLockRequestsV1();
    graph.users.delete(NEW);
    expect(await accounts({ ...NEW_ACCOUNT, ...director, ...keeps })).toMatchObject(asked);
    signInAs(OTHER, 'Olga Secretaria');
    const made = await lock('approve', rows[0]!.id);
    signInAs(ACTOR, 'Ana Secretaria');
    expect(await accounts(reset(NEW))).toMatchObject(asked);
    signInAs(OTHER, 'Olga Secretaria');
    for (const { body } of [made, await lock('approve', rows[1]!.id)])
      expect(body.answer).toMatchObject({
        mustChange: true,
        password: expect.stringMatching(/[a-z]\d{4}$/u) as string,
      });
    expect(forced().slice(2)).toMatchObject(Array(2).fill({ forceChangePasswordNextSignIn: true }));
  });

  it('a title written to look different here is still one of the Secretaria', async () => {
    const rows = memoryLockRequestsV1();
    const titles = ['SECRETAR\u0130A', 'Secret\u00E1ria', 'DIRETOR'];
    for (const jobTitle of titles) expect(await accounts(edit({ jobTitle }))).toMatchObject(asked);
    expect(rows).toHaveLength(titles.length);
    // What is not seen goes before anything else: the flow does not trim or compare it alike.
    for (const jobTitle of ['secretaria\u200B', 'secretaria\u0085', 'secre\u00ADtaria'])
      expect(await accounts(edit({ jobTitle }))).toMatchObject(asked);
    expect(rows.at(-1)!.input).toMatchObject({ jobTitle: 'secretaria' });
    expect(graph.changes()).toEqual([]);
    const pasted = { name: '\u2068Bruno\u2069 Pasted ', department: '\u200B' };
    expect((await accounts(edit(pasted))).body.account).toMatchObject({
      name: 'Bruno Pasted',
      department: null,
    });
  });

  it('out of the group for a moment, somebody of the Secretaria is still not of one person alone', async () => {
    // One person takes the colleague out; the flow puts them back in minutes, by the title.
    graph.members.get(SECRETARIA)!.delete(OTHER);
    memoryLockRequestsV1();
    for (const operation of ['reset-password', 'reset-mfa'])
      expect(await accounts({ operation, accountId: OTHER })).toMatchObject(asked);
    // The same between an approved title and the group.
    graph.users.get(TEACHER)!.jobTitle = 'Diretor';
    const reset = { operation: 'reset-password', accountId: TEACHER };
    expect(await accounts(reset)).toMatchObject(asked);
    expect(graph.changes()).toEqual([]);
  });

  it('an account that comes back as one of the Secretaria waits too; any other does not', async () => {
    const rows = memoryLockRequestsV1();
    const enable = { operation: 'set-enabled', accountId: OTHER, enabled: true };
    graph.users.get(OTHER)!.accountEnabled = false;
    expect(await accounts(enable)).toMatchObject(asked);
    // By the title alone, out of the group; and in the group, whatever the title.
    graph.members.get(SECRETARIA)!.delete(OTHER);
    expect(await accounts(enable)).toMatchObject(asked);
    graph.members.get(SECRETARIA)!.add(OTHER);
    graph.users.get(OTHER)!.jobTitle = null;
    expect(await accounts(enable)).toMatchObject(asked);
    expect(rows).toHaveLength(1);

    graph.users.get(OTHER)!.jobTitle = 'secretaria';
    const away = { operation: 'delete', accountId: OTHER, confirmName: 'Olga Secretaria' };
    expect((await accounts(away)).status).toBe(200);
    expect(await accounts({ operation: 'restore', accountId: OTHER })).toMatchObject(asked);
    expect(rows.map(({ change }) => change)).toEqual(['enable', 'restore']);
    expect(graph.users.has(OTHER)).toBe(false);
    // As in Entra, who is deleted is in no group.
    graph.members.get(SECRETARIA)!.delete(OTHER);

    const teacher = { accountId: TEACHER, confirmName: 'Bruno Professor' };
    expect((await accounts({ operation: 'delete', ...teacher })).status).toBe(200);
    expect((await accounts({ operation: 'restore', accountId: TEACHER })).status).toBe(200);
    expect(notices.at(-1)).toContain('restaurou a conta de Bruno Professor');
  });

  it('approved by the other one, the account comes back', async () => {
    const rows = memoryLockRequestsV1();
    const teacher = { accountId: TEACHER, confirmName: 'Bruno Professor' };
    graph.users.get(TEACHER)!.jobTitle = 'Diretor';
    const set = (enabled: boolean) =>
      accounts({ operation: 'set-enabled', accountId: TEACHER, enabled });
    // To go, nobody else is needed, and the Secretaria is told.
    expect((await set(false)).status).toBe(200);
    expect(notices.at(-1)).toContain('desativou a conta de Bruno Professor');
    expect(await set(true)).toMatchObject(asked);
    signInAs(OTHER, 'Olga Secretaria');
    expect((await lock('approve', rows[0]!.id)).status).toBe(200);
    expect(graph.users.get(TEACHER)!.accountEnabled).toBe(true);

    expect((await accounts({ operation: 'delete', ...teacher })).status).toBe(200);
    expect(await accounts({ operation: 'restore', accountId: TEACHER })).toMatchObject(asked);
    signInAs(ACTOR, 'Ana Secretaria');
    expect(await lock('approve', rows[1]!.id)).toMatchObject({
      status: 200,
      body: { answer: { operation: 'restore', account: { id: TEACHER, jobTitle: 'Diretor' } } },
    });
    expect(history.map(({ action, actorName }) => [action, actorName])).toEqual([
      ['disable', 'Ana Secretaria'],
      ['enable', 'Olga Secretaria, a pedido de Ana Secretaria'],
      ['delete', 'Olga Secretaria'],
      ['restore', 'Ana Secretaria, a pedido de Olga Secretaria'],
    ]);
  });

  it('an approved change whose answer was lost is told as done, and one that failed waits again', async () => {
    const rows = memoryLockRequestsV1();
    await accounts(edit(director));
    signInAs(OTHER, 'Olga Secretaria');
    const { fetcher } = graph;
    let isDone = false;
    vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      if (init?.method !== 'PATCH') return fetcher(input, init);
      if (isDone) await fetcher(input, init);
      return new Response(null, { status: 504 });
    });
    expect((await lock('approve', rows[0]!.id)).status).toBe(503);
    expect(rows[0]!.answer).toBeNull();
    isDone = true;
    expect((await lock('approve', rows[0]!.id)).status).toBe(200);
    expect(rows[0]!.answer).toBe('approved');
    expect(graph.users.get(TEACHER)!.jobTitle).toBe('Diretor');
    expect(history.at(-1)).toMatchObject({ action: 'edit', outcome: 'done' });
  });

  it('the password and the MFA of somebody of the Secretaria are not of one person alone', async () => {
    const rows = memoryLockRequestsV1();
    for (const operation of ['reset-password', 'reset-mfa'])
      expect(await accounts({ operation, accountId: OTHER.toUpperCase() })).toMatchObject(asked);
    expect(graph.changes()).toEqual([]);
    // Whoever asked cannot approve it, nor may the person themselves.
    const [first] = rows;
    expect((await lock('approve', first!.id)).body.state).toBe('request-gone');
    signInAs(OTHER, 'Olga Secretaria');
    expect((await lock('approve', first!.id)).body.state).toBe('own-account');
    expect(first!.answer).toBeNull();

    // A third one does; it is only told, by e-mail, as approved.
    const third = id(7);
    graph.users.set(third, user(third, 'Rita Secretaria', 'secretaria'));
    graph.members.get(SECRETARIA)!.add(third);
    signInAs(third, 'Rita Secretaria');
    notices.length = 0;
    expect(await lock('approve', first!.id)).toMatchObject({
      status: 200,
      body: { answer: { account: { name: 'Olga Secretaria' }, password: expect.any(String) } },
    });
    expect(notices).toEqual([
      expect.stringContaining(
        'Rita Secretaria aprovou o pedido de Ana Secretaria: Trocar a senha de Olga Secretaria',
      ),
    ]);
  });

  it('refuses it, or gives it up, and nobody who left the Secretaria answers', async () => {
    const rows = memoryLockRequestsV1();
    await accounts(edit(director));
    signInAs(OTHER, 'Olga Secretaria');
    graph.members.get(SECRETARIA)!.delete(OTHER);
    for (const operation of ['approve', 'refuse'] as const)
      expect((await lock(operation, rows[0]!.id)).status).toBe(401);
    graph.members.get(SECRETARIA)!.add(OTHER);
    expect((await lock('refuse', rows[0]!.id)).status).toBe(200);
    expect(rows[0]!.answer).toBe('refused');
    expect(notices.at(-1)).toContain('Olga Secretaria recusou o pedido de Ana Secretaria');

    const told = notices.length;
    await accounts(edit(director));
    await lock('refuse', rows[1]!.id);
    expect(rows[1]!.answer).toBe('withdrawn');
    // Told when it was asked, not when whoever asked gave up.
    expect(notices).toHaveLength(told + 1);
    expect(graph.changes()).toEqual([]);
  });

  it('tells by e-mail what takes an account over, and a notice that did not leave changes nothing', async () => {
    const [, disable, reset, , redo, remove] = changesOf(TEACHER);
    for (const body of [disable!, reset!, redo!, remove!])
      expect((await accounts(body)).status).toBe(200);
    expect(notices.map((notice) => notice.split('\n')[0])).toEqual([
      'Mudança em conta da escola: Ana Secretaria desativou a conta de Bruno Professor (bruno.professor@escola.example).',
      'Mudança em conta da escola: Ana Secretaria trocou a senha de Bruno Professor (bruno.professor@escola.example).',
      'Mudança em conta da escola: Ana Secretaria refez o MFA de Bruno Professor (bruno.professor@escola.example).',
      'Mudança em conta da escola: Ana Secretaria excluiu a conta de Bruno Professor (bruno.professor@escola.example).',
    ]);
    const mute = { ...env, PORTAL_SERVICE: undefined };
    const other = { operation: 'delete', accountId: OTHER, confirmName: 'Olga Secretaria' };
    expect((await accounts(other, { environment: mute })).status).toBe(200);
    expect(logs.join()).toContain('lock_notice_not_sent');
  });
});

describe('#1744 Contas: the history in the database', () => {
  it('the Centro only adds and reads it, nobody else reaches it, and it lasts five months', async () => {
    const sql = (file: string) => readFileSync(`migrations/admin-access/${file}`, 'utf8');
    const pg = new PGlite();
    try {
      await pg.exec('CREATE ROLE gradebook_app; CREATE ROLE student_portal_app; CREATE ROLE anon;');
      await pg.exec(sql('0001_area_grant_v1.sql'));
      // Supabase's scheduler: here it only keeps what it was asked to run.
      await pg.exec(`CREATE SCHEMA cron; CREATE TABLE cron.job(name text, schedule text, command text);
        CREATE FUNCTION cron.schedule(text, text, text) RETURNS void LANGUAGE sql
          AS 'INSERT INTO cron.job VALUES ($1, $2, $3)';`);
      await pg.exec(sql('0008_account_history_v1.sql'));

      const store = postgresAccountsStoreV1((work) => work(gradebookDatabaseV1(pg)));
      const line: AccountChangeRecordV1 = {
        actorOid: ACTOR,
        actorName: 'Ana Secretaria',
        action: 'edit',
        accountId: TEACHER,
        account: 'bruno.professor@escola.example',
        detail: 'professor → diretor',
        outcome: 'done',
        correlationId: 'synthetic',
      };
      await store.record(line);
      await store.record({
        ...line,
        action: 'create',
        accountId: null,
        detail: null,
        outcome: 'failed',
      });
      expect(await store.history(10)).toMatchObject([
        { action: 'create', detail: null, outcome: 'failed' },
        { actor: 'Ana Secretaria', account: line.account, detail: line.detail, outcome: 'done' },
      ]);

      const as = (role: string, statement: string) =>
        pg
          .exec(`BEGIN; SET LOCAL ROLE ${role}; ${statement}; COMMIT;`)
          .finally(() => pg.exec('ROLLBACK;'));
      const table = 'admin_access.account_change_v1';
      for (const statement of [`DELETE FROM ${table}`, `UPDATE ${table} SET actor_name='x'`])
        await expect(as('gradebook_app', statement)).rejects.toThrow(/permission denied/u);
      for (const role of ['student_portal_app', 'anon'])
        await expect(as(role, `SELECT 1 FROM ${table}`)).rejects.toThrow(/permission denied/u);

      await pg.exec(`UPDATE ${table} SET at=now()-interval '5 months 1 day' WHERE outcome='done'`);
      const { rows } = await pg.query<{ command: string }>('SELECT command FROM cron.job');
      expect(rows).toHaveLength(1);
      await pg.exec(rows[0]!.command);
      expect((await store.history(10)).map(({ outcome }) => outcome)).toEqual(['failed']);
    } finally {
      await pg.close();
    }
  });
});
