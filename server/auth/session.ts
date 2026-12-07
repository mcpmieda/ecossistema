import { AsyncLocalStorage } from 'node:async_hooks';
import { z } from 'zod';
import type { RuntimeEnv } from '../env';
import type { AccessArea } from '../../shared/platform-contract';
import { accessAreasForV1 } from './access-grants-v1';
import { readCookie } from './cookies';
import type { Role } from './roles';
import { unseal } from './sealed';
import { isVouchedByDirectoryV1 } from './session-directory-v1';
import { isSessionRevokedV1, newSessionIdV1, SESSION_ID_PATTERN_V1 } from './session-revocation-v1';
import {
  DEFAULT_SESSION_DURATION_HOURS,
  isSessionDurationHours,
  type SessionDurationHours,
} from './session-policy';

export const SESSION_COOKIE = '__Host-ecossistema_session';
export const AUTH_COOKIE = '__Host-ecossistema_auth';

export const sessionSchema = z
  .object({
    oid: z.string().uuid(),
    name: z.string().min(1).max(200),
    username: z.string().max(320).optional(),
    roles: z.array(z.enum(['ADMINISTRADOR', 'PROFESSOR', 'ALUNO', 'APOIO', 'VISITANTE'])),
    authenticatedAt: z.number().int().positive().optional(),
    durationHours: z.number().int().refine(isSessionDurationHours).optional(),
    /** Session id, recorded by "Sair" so a copy of the cookie stops working (older cookies have none). */
    sid: z.string().regex(SESSION_ID_PATTERN_V1).optional(),
    exp: z.number().int().positive(),
  })
  .strict();
/** `areas` is read from the database on each request (#1513) and never sealed in the cookie. */
export type Session = z.infer<typeof sessionSchema> & {
  roles: Role[];
  readonly areas?: readonly AccessArea[];
};

type SessionIdentity = Pick<Session, 'oid' | 'name' | 'username' | 'roles'> & {
  readonly sid?: string;
};

export function createApplicationSession(
  identity: SessionIdentity,
  durationHours: SessionDurationHours = DEFAULT_SESSION_DURATION_HOURS,
  authenticatedAt = Math.floor(Date.now() / 1000),
): Session {
  // The cookie schema is strict: what the database grants is never sealed into it.
  const { oid, name, username, roles, sid } = identity;
  return {
    oid,
    name,
    ...(username === undefined ? {} : { username }),
    roles,
    // A new sign-in gets a new id; changing the length keeps it (the same session).
    sid: sid ?? newSessionIdV1(),
    authenticatedAt,
    durationHours,
    exp: authenticatedAt + durationHours * 60 * 60,
  };
}

export function reconfigureApplicationSession(
  session: Session,
  durationHours: SessionDurationHours,
  now = Math.floor(Date.now() / 1000),
): Session | null {
  const authenticatedAt = session.authenticatedAt ?? now;
  const updated = createApplicationSession(session, durationHours, authenticatedAt);
  return updated.exp > now ? updated : null;
}

// Pages clones Request between middleware and handlers. The async scope shares only this
// request's verification; standalone callers retain Request-object memoization.
type SessionVerification = { secret: string; token: string; session: Promise<Session | null> };
const verifiedSessions = new WeakMap<Request, SessionVerification>();
const requestSessionScope = new AsyncLocalStorage<{ verification?: SessionVerification }>();

export function withRequestSessionScopeV1<T>(run: () => Promise<T>): Promise<T> {
  return requestSessionScope.run({}, run);
}

async function verifySessionToken(token: string, secret: string): Promise<Session | null> {
  const value = await unseal<unknown>(token, secret, 'admin-session');
  const parsed = sessionSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export async function readSession(request: Request, env: RuntimeEnv): Promise<Session | null> {
  const header = request.headers.get('Cookie') ?? '';
  if (header.length > 8192 || new TextEncoder().encode(header).byteLength > 8192) return null;
  const cookies = header.split(';').filter((part) => part.trim().startsWith(`${SESSION_COOKIE}=`));
  if (cookies.length !== 1) return null;
  const token = readCookie(request, SESSION_COOKIE);
  if (!token || token.length > 4096 || !/^[A-Za-z0-9_-]+$/u.test(token)) return null;
  const scope = requestSessionScope.getStore();
  let cached = scope?.verification ?? verifiedSessions.get(request);
  if (cached?.secret !== env.SESSION_SECRET || cached.token !== token) {
    cached = {
      secret: env.SESSION_SECRET,
      token,
      session: verifySessionToken(token, env.SESSION_SECRET),
    };
    verifiedSessions.set(request, cached);
  }
  if (scope) scope.verification = cached;
  const session = await cached.session;
  if (!session) return null;
  const exp = session.exp;
  if (exp <= Math.floor(Date.now() / 1000)) return null;
  if (session.sid !== undefined && (await isSessionRevokedV1(env, session.sid, exp))) return null;
  // Past its first hours, a session lasts only while Entra still vouches for the person.
  if (!(await isVouchedByDirectoryV1(env, session))) return null;
  // The administrator has every area; anyone else gets what was opened to them.
  const areas = session.roles.includes('ADMINISTRADOR')
    ? []
    : await accessAreasForV1(env, session.oid);
  const granted = areas.length > 0 ? { areas: [...areas] } : {};
  // Do not expose the memoized roles object to a handler that could mutate it.
  return { ...session, roles: [...session.roles], ...granted };
}

export async function requireAuth(request: Request, env: RuntimeEnv): Promise<Session> {
  const session = await readSession(request, env);
  if (!session) throw new AuthenticationError();
  return session;
}

export class AuthenticationError extends Error {
  readonly status = 401;
  constructor() {
    super('Unauthorized');
  }
}
