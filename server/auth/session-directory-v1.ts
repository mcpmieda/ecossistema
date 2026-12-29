import type { RuntimeEnv } from '../env';
import { GraphError, graphFailureLogV1, graphRequest } from '../graph/client';
import { createSharedReadCacheV1 } from '../http/shared-flight-v1';
import { rolesForGroups, type Role } from './roles';

/**
 * A long ADM session (up to 30 days) goes on only while Entra still vouches for the person: past
 * its first hours, the account must still be enabled, its sign-in sessions not revoked since this
 * one began, and every role of the session still one of its groups. Leaving the admin group, a
 * disabled account or "Revoke sessions" in Entra ends the session within DIRECTORY_RECHECK_MS_V1.
 * The first hours trust the sign-in, as every session did before (#1530: 8 h).
 */
export const DIRECTORY_TRUSTED_SECONDS_V1 = 8 * 60 * 60;
/** How long an instance trusts Entra's last answer about a session. */
export const DIRECTORY_RECHECK_MS_V1 = 10 * 60_000;
/** After a failed read the session is let through without asking again for this long. */
const FAILURE_CACHE_MS_V1 = 60_000;
const PENDING_SHARE_MS_V1 = 15_000;

export type DirectoryPersonV1 = Readonly<{
  enabled: boolean;
  /** Seconds: sessions signed in before it were revoked in Entra. */
  sessionsValidFrom: number;
  roles: readonly Role[];
}>;
export type SessionDirectoryPortV1 = {
  /** The person as Entra has it now; null when the account no longer exists. */
  person(oid: string): Promise<DirectoryPersonV1 | null>;
};
export type DirectorySessionV1 = Readonly<{
  oid: string;
  sid: string;
  roles: readonly Role[];
  authenticatedAt: number;
}>;

function graphDirectoryV1(env: RuntimeEnv): SessionDirectoryPortV1 {
  const groups = [
    env.GROUP_ADMIN_ID,
    env.GROUP_PROFESSOR_ID,
    env.GROUP_ALUNO_ID,
    env.GROUP_APOIO_ID,
    env.GROUP_VISITANTE_ID,
  ];
  return {
    async person(oid) {
      const path = `/users/${encodeURIComponent(oid)}`;
      let user: { accountEnabled?: boolean; signInSessionsValidFromDateTime?: string };
      try {
        user = (
          await graphRequest<typeof user>({
            env,
            path: `${path}?$select=accountEnabled,signInSessionsValidFromDateTime`,
          })
        ).data;
      } catch (error) {
        if (error instanceof GraphError && error.status === 404) return null;
        throw error;
      }
      const member = await graphRequest<{ value?: unknown }>({
        env,
        method: 'POST',
        path: `${path}/checkMemberGroups`,
        body: { groupIds: groups },
      });
      const ids = new Set(
        Array.isArray(member.data.value)
          ? member.data.value.map((id) => String(id).toLowerCase())
          : [],
      );
      const validFrom = Date.parse(user.signInSessionsValidFromDateTime ?? '');
      if (typeof user.accountEnabled !== 'boolean' || Number.isNaN(validFrom))
        throw new Error('Unexpected directory answer');
      return {
        enabled: user.accountEnabled,
        sessionsValidFrom: Math.floor(validFrom / 1000),
        // Each group in the configuration's own spelling, so the roles map as at sign-in.
        roles: rolesForGroups(
          groups.filter((group) => ids.has(group.toLowerCase())),
          env,
        ),
      };
    },
  };
}

let overridePortV1: SessionDirectoryPortV1 | null | undefined;
/** Tests replace Entra; `undefined` restores it. */
export function setSessionDirectoryPortForTestsV1(
  port: SessionDirectoryPortV1 | null | undefined,
): void {
  overridePortV1 = port;
  cacheV1.clear();
}

function portV1(env: RuntimeEnv): SessionDirectoryPortV1 | null {
  if (overridePortV1 !== undefined) return overridePortV1;
  // Without the server's Graph identity (tests, local) there is no directory to ask.
  return env.GRAPH_CREDENTIAL_A || env.GRAPH_CREDENTIAL_B ? graphDirectoryV1(env) : null;
}

/** The account still open, its sessions not revoked since this one began, and these roles kept. */
const standsV1 = (
  person: DirectoryPersonV1 | null,
  session: DirectorySessionV1,
  roles: readonly Role[],
) =>
  person !== null &&
  person.enabled &&
  person.sessionsValidFrom <= session.authenticatedAt &&
  roles.every((role) => person.roles.includes(role));

/**
 * Entra's answer now, whatever the session's age or the last answer kept, for what cannot wait for
 * the next check (changing an account, #1744). A failed read is thrown, and without a directory to
 * ask nobody passes: the caller refuses.
 */
export async function standsInRoleNowV1(
  env: RuntimeEnv,
  session: DirectorySessionV1,
  role: Role,
): Promise<boolean> {
  const port = portV1(env);
  return port !== null && standsV1(await port.person(session.oid), session, [role]);
}

const cacheV1 = createSharedReadCacheV1<boolean>(PENDING_SHARE_MS_V1);

/** Whether Entra still vouches for this session (always, in its first hours). A failed read lets
 * it through (a Graph outage must not sign everyone out) and is logged. */
export async function isVouchedByDirectoryV1(
  env: RuntimeEnv,
  session: DirectorySessionV1,
  now = Date.now(),
): Promise<boolean> {
  const startedAt = session.authenticatedAt;
  if (now / 1000 - startedAt < DIRECTORY_TRUSTED_SECONDS_V1) return true;
  const port = portV1(env);
  if (!port) return true;
  const key = `${session.oid}:${session.sid}:${startedAt}:${session.roles.join(',')}`;
  return cacheV1.read(
    key,
    now,
    async () => standsV1(await port.person(session.oid), session, session.roles),
    (outcome) => {
      if ('value' in outcome)
        return { value: outcome.value, until: Date.now() + DIRECTORY_RECHECK_MS_V1 };
      console.warn(
        JSON.stringify({
          event: 'admin-session-directory-read-failure-v1',
          ...graphFailureLogV1(outcome.error),
        }),
      );
      return { value: true, until: Date.now() + FAILURE_CACHE_MS_V1 };
    },
  );
}
