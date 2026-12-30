import {
  LOCK_OPEN_SECONDS_V1,
  type LockFailureStateV1,
  type LockSignInResultV1,
} from '../../../shared/platform-lock-v1';
import { encodeBase64Url } from '../../auth/base64url';
import { capabilitiesForSession } from '../../auth/capabilities';
import { readCookie, secureCookie } from '../../auth/cookies';
import {
  exchangeNewSignInV1,
  NEW_SIGN_IN_SECONDS_V1,
  newSignInCodeV1,
  newSignInReturnV1,
  pendingNewSignInV1,
  startNewSignInV1,
  type NewSignInKindV1,
} from '../../auth/new-sign-in-v1';
import { seal, unseal } from '../../auth/sealed';
import { AuthenticationError, requireAuth, type Session } from '../../auth/session';
import { standsInRoleNowV1 } from '../../auth/session-directory-v1';
import { newSessionIdV1, takeOnceV1 } from '../../auth/session-revocation-v1';
import type { RuntimeEnv } from '../../env';
import { sameIdV1 } from '../groups/group-rules-graph-v1';

/**
 * Before a change of an account, a group or an access the person types their Microsoft password
 * again (#1744): it stops whoever finds the Centro open, or copied its cookie. The ordinary sign-in
 * does not count, because Microsoft lets it through while its own session is open in the browser. No
 * permission is asked; the proof is a cookie of this session. It serves the ordinary changes for ten
 * minutes and, when it was asked for one change (`act`), that one, once.
 */
const LOCK_SIGN_IN_V1 = {
  cookie: '__Host-ecossistema_lock_sign_in',
  purpose: 'lock-sign-in',
  scope: 'openid profile',
  prompt: 'login',
  // A page of its own, in the small window: it tells the Centro how it ended and closes.
  returnTo: '/senha-confirmada#',
  statePrefix: 'senha.',
} as const satisfies NewSignInKindV1;
export const LOCK_SIGNED_IN_COOKIE_V1 = '__Host-ecossistema_lock_signed_in';
type SignedInV1 = { id: string; oid: string; sid: string; exp: number; act: string | null };
/** Clocks of Microsoft and of this server may disagree this much. */
const CLOCK_SECONDS_V1 = 5;

const nowV1 = () => Math.floor(Date.now() / 1000);
/** One password typed, as an id: who typed it, and when. */
async function typedIdV1(oid: string, at: number): Promise<string> {
  const text = new TextEncoder().encode(`lock-typed:${oid.toLowerCase()}:${at}`);
  return encodeBase64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', text)).slice(0, 16));
}

/** What the lock refuses, in any of the APIs it stands before. */
export class LockRefusalV1 extends Error {
  constructor(
    readonly state: LockFailureStateV1,
    readonly status: number,
  ) {
    super(state);
  }
}

export const startLockSignInV1 = (env: RuntimeEnv, session: Session, act: string | null) =>
  startNewSignInV1(env, session, LOCK_SIGN_IN_V1, { act });

/** The password typed in the last ten minutes, in this same session; null when there is none. */
export async function signedInNowV1(
  request: Request,
  env: RuntimeEnv,
  session: Session,
): Promise<SignedInV1 | null> {
  const raw = readCookie(request, LOCK_SIGNED_IN_COOKIE_V1);
  if (!raw) return null;
  const proof = await unseal<SignedInV1>(raw, env.SESSION_SECRET, 'lock-signed-in');
  return proof !== null &&
    proof.exp > nowV1() &&
    proof.sid === session.sid &&
    sameIdV1(proof.oid, session.oid)
    ? proof
    : null;
}

/**
 * What stands before any change of an account, a group or an access: Entra says now that the person is
 * of the Secretaria (what the session says is not enough), and they typed their password, for this
 * change alone when it has an `act`.
 */
export async function requireUnlockedV1(
  request: Request,
  env: RuntimeEnv,
  session: Session,
  act: string | null = null,
): Promise<void> {
  await requireSecretariaNowV1(env, session);
  const proof = await signedInNowV1(request, env, session);
  const opens =
    proof !== null &&
    (act === null || (proof.act === act && (await takeOnceV1(env, proof.id, proof.exp))));
  if (!opens) throw new LockRefusalV1('sign-in-required', 403);
}
export async function requireSecretariaNowV1(env: RuntimeEnv, session: Session): Promise<void> {
  if (!(await standsInRoleNowV1(env, session, 'ADMINISTRADOR'))) throw new AuthenticationError();
}

const finishV1 = (result: LockSignInResultV1, stage?: string, cookie?: string) => {
  if (stage) console.error(JSON.stringify({ event: 'lock_sign_in_stopped', result, stage }));
  return newSignInReturnV1(LOCK_SIGN_IN_V1, result, cookie);
};

/** The way back from Microsoft; null when this callback is not of this sign-in. */
export async function handleLockSignInCallbackV1(
  request: Request,
  env: RuntimeEnv,
  url: URL,
): Promise<Response | null> {
  const transaction = await pendingNewSignInV1<Pick<SignedInV1, 'act'>>(
    request,
    env,
    url,
    LOCK_SIGN_IN_V1,
  );
  if (!transaction) {
    if (!url.searchParams.get('state')?.startsWith(LOCK_SIGN_IN_V1.statePrefix)) return null;
    // It took too long, or another tab asked after it: the small window still has to tell, and the
    // cookie of the other one stays.
    const told = finishV1('falhou', 'no-transaction');
    told.headers.delete('Set-Cookie');
    return told;
  }
  const answer = newSignInCodeV1(transaction, url, nowV1());
  if ('ended' in answer) return finishV1(answer.ended, answer.stage);

  let session: Session;
  try {
    session = await requireAuth(request, env);
  } catch {
    return finishV1('falhou', 'session');
  }
  if (
    !sameIdV1(session.oid, transaction.oid) ||
    !capabilitiesForSession(session).includes('platform.accounts.manage')
  )
    return finishV1('recusado', 'session');
  try {
    const { claims } = await exchangeNewSignInV1(env, transaction, answer.code);
    if (!sameIdV1(claims.oid, session.oid)) return finishV1('recusado', 'other-account');
    // `prompt=login` goes through the browser, which could take it out of the address and pass with
    // no password: only the hour it was typed proves it (`auth_time`, an optional claim of the Web app).
    if (claims.auth_time === undefined) return finishV1('falhou', 'no-auth-time');
    const askedAt = transaction.exp - NEW_SIGN_IN_SECONDS_V1;
    if (claims.auth_time < askedAt - CLOCK_SECONDS_V1) return finishV1('recusado', 'old-sign-in');
    // Whoever comes back without typing it again brings the same hour. It is kept for as long as a
    // sign-in asked before it may still end.
    const typed = await typedIdV1(claims.oid, claims.auth_time);
    const until = claims.auth_time + CLOCK_SECONDS_V1 + NEW_SIGN_IN_SECONDS_V1;
    if (!(await takeOnceV1(env, typed, until))) return finishV1('recusado', 'used-sign-in');
  } catch (cause) {
    return finishV1('falhou', `token:${cause instanceof Error ? cause.name : 'unknown'}`);
  }
  const proof = await seal(
    {
      id: newSessionIdV1(),
      oid: session.oid,
      sid: session.sid,
      exp: nowV1() + LOCK_OPEN_SECONDS_V1,
      act: transaction.act,
    } satisfies SignedInV1,
    env.SESSION_SECRET,
    'lock-signed-in',
  );
  return finishV1(
    'confirmado',
    undefined,
    secureCookie(LOCK_SIGNED_IN_COOKIE_V1, proof, { maxAge: LOCK_OPEN_SECONDS_V1 }),
  );
}
