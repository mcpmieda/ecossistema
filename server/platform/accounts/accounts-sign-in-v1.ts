import type { AccountsSignInResultV1 } from '../../../shared/platform-accounts-v1';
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
import { requireAuth, type Session } from '../../auth/session';
import type { RuntimeEnv } from '../../env';
import { sameIdV1 } from '../groups/group-rules-graph-v1';

/**
 * Before a sensitive change of an account the person signs in to Microsoft again, with the password
 * (#1744): it protects a shared computer with the Centro left open. The ordinary sign-in does not
 * count, because Microsoft lets it through while its own session is open in the browser. No
 * permission is asked; the proof is a cookie of this session, good for ten minutes.
 */
const ACCOUNTS_SIGN_IN_V1: NewSignInKindV1 = {
  cookie: '__Host-ecossistema_accounts_sign_in',
  purpose: 'accounts-sign-in',
  scope: 'openid profile',
  prompt: 'login',
  param: 'contas',
};
export const ACCOUNTS_SIGNED_IN_COOKIE_V1 = '__Host-ecossistema_accounts_signed_in';
type SignedInV1 = { oid: string; sid: string; exp: number };
/** Clocks of Microsoft and of this server may disagree this much. */
const CLOCK_SECONDS_V1 = 60;

const nowV1 = () => Math.floor(Date.now() / 1000);

export const startAccountsSignInV1 = (env: RuntimeEnv, session: Session) =>
  startNewSignInV1(env, session, ACCOUNTS_SIGN_IN_V1);

/** The person proved who they are in the last ten minutes, in this same session. */
export async function signedInNowV1(
  request: Request,
  env: RuntimeEnv,
  session: Session,
): Promise<boolean> {
  const raw = readCookie(request, ACCOUNTS_SIGNED_IN_COOKIE_V1);
  if (!raw) return false;
  const proof = await unseal<SignedInV1>(raw, env.SESSION_SECRET, 'accounts-signed-in');
  return (
    proof !== null &&
    proof.exp > nowV1() &&
    proof.sid === session.sid &&
    sameIdV1(proof.oid, session.oid)
  );
}

const finishV1 = (result: AccountsSignInResultV1, stage?: string, cookie?: string) => {
  if (stage) console.error(JSON.stringify({ event: 'accounts_sign_in_stopped', result, stage }));
  return newSignInReturnV1(ACCOUNTS_SIGN_IN_V1, result, cookie);
};

/** The way back from Microsoft; null when this callback is not of this sign-in. */
export async function handleAccountsSignInCallbackV1(
  request: Request,
  env: RuntimeEnv,
  url: URL,
): Promise<Response | null> {
  const transaction = await pendingNewSignInV1(request, env, url, ACCOUNTS_SIGN_IN_V1);
  if (!transaction) return null;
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
    // `prompt=login` goes through the browser, which could take it out of the address: with the
    // optional claim turned on in the Web app, an older sign-in is told apart.
    const askedAt = transaction.exp - NEW_SIGN_IN_SECONDS_V1;
    if (claims.auth_time !== undefined && claims.auth_time < askedAt - CLOCK_SECONDS_V1)
      return finishV1('recusado', 'old-sign-in');
  } catch (cause) {
    return finishV1('falhou', `token:${cause instanceof Error ? cause.name : 'unknown'}`);
  }
  const proof = await seal(
    {
      oid: session.oid,
      sid: session.sid,
      exp: nowV1() + NEW_SIGN_IN_SECONDS_V1,
    } satisfies SignedInV1,
    env.SESSION_SECRET,
    'accounts-signed-in',
  );
  return finishV1(
    'confirmado',
    undefined,
    secureCookie(ACCOUNTS_SIGNED_IN_COOKIE_V1, proof, { maxAge: NEW_SIGN_IN_SECONDS_V1 }),
  );
}
