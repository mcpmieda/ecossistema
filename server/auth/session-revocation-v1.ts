import type { RuntimeEnv } from '../env';
import {
  prodDbConnectionStringV1,
  withShortDatabaseV1,
} from '../gradebook/persistence/postgres/postgres-database-v1';
import { createSharedReadCacheV1 } from '../http/shared-flight-v1';
import { encodeBase64Url } from './base64url';
import { SESSION_DURATION_OPTIONS_HOURS } from './session-policy';

/**
 * "Sair" ends the ADM session on the server too: the sealed cookie
 * carries a session id (`sid`), and "Sair" records it in admin_session.revoked_v1 until any copy of
 * the cookie would expire. A copy of the cookie kept on a shared computer stops working within
 * NOT_REVOKED_CACHE_MS on every server instance. The same table ends every session a person has,
 * under an id of the person, when the Secretaria takes their access away.
 */
export const SESSION_ID_PATTERN_V1 = /^[A-Za-z0-9_-]{22}$/u;
/** How long an instance trusts "not revoked" before asking the database again. */
export const NOT_REVOKED_CACHE_MS_V1 = 30_000;
const CACHE_LIMIT_V1 = 1000;

export type SessionRevocationPortV1 = {
  /** This session was ended, or every one its person (by their id here) had after it began. */
  isRevoked(sid: string, person: string, startedAtSeconds: number): Promise<boolean>;
  revoke(sid: string, expiresAtSeconds: number): Promise<void>;
  endPerson(person: string, expiresAtSeconds: number): Promise<void>;
  /** False when the id was already there. */
  takeOnce(id: string, expiresAtSeconds: number): Promise<boolean>;
};

export type RevocableSessionV1 = Readonly<{
  sid: string;
  oid: string;
  authenticatedAt: number;
  exp: number;
}>;

/** A new random session id: 128 bits, base64url (22 characters). */
export function newSessionIdV1(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  // Base64 padding ("=") only ever appears at the end.
  return btoa(String.fromCodePoint(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}

/** The id of what is not a session, for the same table: 128 bits of its hash. */
export async function hashedIdV1(text: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return encodeBase64Url(new Uint8Array(hash).slice(0, 16));
}
export const personSessionsIdV1 = (oid: string) => hashedIdV1(`person:${oid.toLowerCase()}`);

function postgresRevocationV1(connectionString: string): SessionRevocationPortV1 {
  return {
    isRevoked: (sid, person, startedAtSeconds) =>
      withShortDatabaseV1(connectionString, async (db) => {
        // The facade turns booleans into 1/0: the answer is whether the row exists.
        const rows = await db.query(
          `SELECT 1 AS revoked FROM admin_session.revoked_v1
            WHERE sid=$1 OR (sid=$2 AND revoked_at>=to_timestamp($3)) LIMIT 1`,
          [sid, person, startedAtSeconds],
        );
        return rows.length > 0;
      }),
    endPerson: (person, expiresAtSeconds) =>
      withShortDatabaseV1(connectionString, async (db) => {
        // The hour of the last time counts, and the role may not update.
        await db.executeNative('DELETE FROM admin_session.revoked_v1 WHERE sid=$1', [person]);
        await db.executeNative(
          `INSERT INTO admin_session.revoked_v1 (sid, expires_at) VALUES ($1, to_timestamp($2))
           ON CONFLICT (sid) DO NOTHING`,
          [person, expiresAtSeconds],
        );
      }),
    revoke: (sid, expiresAtSeconds) =>
      withShortDatabaseV1(connectionString, async (db) => {
        await db.executeNative(
          `INSERT INTO admin_session.revoked_v1 (sid, expires_at) VALUES ($1, to_timestamp($2))
           ON CONFLICT (sid) DO NOTHING`,
          [sid, expiresAtSeconds],
        );
        // Ids whose cookie has expired anyway do not pile up.
        await db.executeNative(
          'DELETE FROM admin_session.revoked_v1 WHERE expires_at < statement_timestamp()',
          [],
        );
      }),
    takeOnce: (id, expiresAtSeconds) =>
      withShortDatabaseV1(connectionString, async (db) => {
        const taken = await db.query(
          `INSERT INTO admin_session.revoked_v1 (sid, expires_at) VALUES ($1, to_timestamp($2))
           ON CONFLICT (sid) DO NOTHING RETURNING sid`,
          [id, expiresAtSeconds],
        );
        return taken.length > 0;
      }),
  };
}

let overridePortV1: SessionRevocationPortV1 | null | undefined;
/** Tests replace the database; `undefined` restores it. */
export function setSessionRevocationPortForTestsV1(
  port: SessionRevocationPortV1 | null | undefined,
): void {
  overridePortV1 = port;
  cacheV1.clear();
}

function portV1(env: RuntimeEnv): SessionRevocationPortV1 | null {
  if (overridePortV1 !== undefined) return overridePortV1;
  const connectionString = prodDbConnectionStringV1(env);
  return connectionString ? postgresRevocationV1(connectionString) : null;
}

/** After a failed read, the session is let through without asking again for this long. */
export const FAILURE_CACHE_MS_V1 = 15_000;

/** A read in flight is shared only this long (a little over the connection timeout). */
export const PENDING_SHARE_MS_V1 = 4_000;
/**
 * Per instance: revoked ids stay revoked; "not revoked" is trusted for a short while. The ADM's
 * simultaneous requests of one session share a single database question, and a failed read is
 * remembered briefly, so a database outage does not slow every request by the connection timeout.
 */
const cacheV1 = createSharedReadCacheV1<boolean>(PENDING_SHARE_MS_V1, CACHE_LIMIT_V1);

/**
 * Whether "Sair", or the Secretaria, ended this session. Without a database (tests, local) nothing is
 * revoked. A failed read lets the session through (a database outage must not sign everyone out) and
 * is logged.
 */
export async function isSessionRevokedV1(
  env: RuntimeEnv,
  { sid, oid, authenticatedAt, exp }: RevocableSessionV1,
  now = Date.now(),
): Promise<boolean> {
  const kept = cacheV1.kept(sid, now);
  if (kept) return kept;
  const port = portV1(env);
  if (!port) return false;
  return cacheV1.read(
    sid,
    now,
    async () => port.isRevoked(sid, await personSessionsIdV1(oid), authenticatedAt),
    (outcome) => {
      if ('value' in outcome)
        return {
          value: outcome.value,
          until: outcome.value ? exp * 1000 : Date.now() + NOT_REVOKED_CACHE_MS_V1,
        };
      console.warn(
        JSON.stringify({
          event: 'admin-session-revocation-read-failure-v1',
          error: outcome.error instanceof Error ? outcome.error.message.slice(0, 200) : 'unknown',
        }),
      );
      return { value: false, until: Date.now() + FAILURE_CACHE_MS_V1 };
    },
  );
}

/**
 * Takes an id that serves only once (the password typed for one change), beside the ended sessions:
 * false when it had been used. Unlike them, without a database nothing passes: the failure is thrown.
 */
export async function takeOnceV1(
  env: RuntimeEnv,
  id: string,
  expiresAtSeconds: number,
): Promise<boolean> {
  const port = portV1(env);
  if (!port) throw new Error('No database to take the id in');
  return port.takeOnce(id, expiresAtSeconds);
}

/** No session goes on for longer. */
const LONGEST_SESSION_SECONDS_V1 = Math.max(...SESSION_DURATION_OPTIONS_HOURS) * 60 * 60;
/**
 * Ends every session the person has now, in the Centro and in the teachers' portal, which share the
 * sign-in; one begun later is not touched. This instance notices at once, and the others within
 * NOT_REVOKED_CACHE_MS_V1. Their access was taken away in Entra already: a failure here is logged,
 * and the sessions fall when Entra is asked again (session-directory-v1).
 */
export async function endSessionsOfV1(env: RuntimeEnv, oid: string): Promise<void> {
  try {
    const until = Math.floor(Date.now() / 1000) + LONGEST_SESSION_SECONDS_V1;
    await portV1(env)?.endPerson(await personSessionsIdV1(oid), until);
    cacheV1.clear();
  } catch (cause) {
    console.error(
      JSON.stringify({
        event: 'admin-person-sessions-end-failure-v1',
        error: cause instanceof Error ? cause.message.slice(0, 200) : 'unknown',
      }),
    );
  }
}

/** Records the session as ended. Never throws: "Sair" always clears the cookie. */
export async function revokeSessionV1(
  env: RuntimeEnv,
  sid: string,
  expiresAtSeconds: number,
): Promise<boolean> {
  cacheV1.set(sid, true, expiresAtSeconds * 1000);
  const port = portV1(env);
  if (!port) return false;
  try {
    await port.revoke(sid, expiresAtSeconds);
    return true;
  } catch (cause) {
    console.warn(
      JSON.stringify({
        event: 'admin-session-revocation-write-failure-v1',
        error: cause instanceof Error ? cause.message.slice(0, 200) : 'unknown',
      }),
    );
    return false;
  }
}
