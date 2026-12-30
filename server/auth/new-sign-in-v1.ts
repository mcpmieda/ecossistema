import type { RuntimeEnv } from '../env';
import { clearCookie, readCookie, secureCookie } from './cookies';
import {
  authorizationUrl,
  exchangeCode,
  newAuthTransaction,
  verifyIdToken,
  type AuthTransaction,
  type IdClaims,
} from './oidc';
import { seal, unseal, type SealPurposeV1 } from './sealed';
import type { Session } from './session';

/**
 * A new Microsoft sign-in of the person already in the Centro, asked for one thing: to delete a
 * group with their own permission (#1513), or to type the password before a change of an account, a
 * group or an access (lock-sign-in-v1). What it is for travels sealed in a cookie of its own, and
 * Microsoft brings the browser back to the ordinary callback, which finds it by the state.
 */
export type NewSignInKindV1 = {
  readonly cookie: string;
  readonly purpose: SealPurposeV1;
  readonly scope: string;
  readonly prompt?: 'login';
  /** The page that reads how it ended, which goes right after it. */
  readonly returnTo: `/${string}`;
  /** Tells its way back apart even when its cookie is gone. */
  readonly statePrefix?: string;
};
type NewSignInV1 = AuthTransaction & { oid: string };
/** As long as the transaction itself lasts (newAuthTransaction). */
export const NEW_SIGN_IN_SECONDS_V1 = 600;

export async function startNewSignInV1(
  env: RuntimeEnv,
  session: Session,
  kind: NewSignInKindV1,
  data: object = {},
): Promise<{ authorizeUrl: string; cookie: string }> {
  const { challenge, ...fresh } = await newAuthTransaction();
  const transaction = { ...fresh, state: `${kind.statePrefix ?? ''}${fresh.state}` };
  const sealed = await seal(
    { ...transaction, oid: session.oid, ...data },
    env.SESSION_SECRET,
    kind.purpose,
  );
  return {
    authorizeUrl: authorizationUrl(
      env,
      { ...transaction, challenge },
      { scope: kind.scope, loginHint: session.username, prompt: kind.prompt },
    ),
    cookie: secureCookie(kind.cookie, sealed, { maxAge: NEW_SIGN_IN_SECONDS_V1 }),
  };
}

/** The new sign-in this callback ends: its cookie, unsealed, with the same state; null for any other. */
export async function pendingNewSignInV1<T extends object>(
  request: Request,
  env: RuntimeEnv,
  url: URL,
  kind: NewSignInKindV1,
): Promise<(NewSignInV1 & T) | null> {
  const raw = readCookie(request, kind.cookie);
  const state = url.searchParams.get('state');
  if (!raw || !state) return null;
  const transaction = await unseal<NewSignInV1 & T>(raw, env.SESSION_SECRET, kind.purpose);
  return transaction?.state === state ? transaction : null;
}

/** The code Microsoft sent back, or how the sign-in ended without one and where it stopped. */
export function newSignInCodeV1(
  transaction: NewSignInV1,
  url: URL,
  now: number,
): { code: string } | { ended: 'cancelado' | 'recusado' | 'falhou'; stage?: string } {
  if (transaction.exp <= now) return { ended: 'falhou', stage: 'expired' };
  const error = url.searchParams.get('error');
  if (error === 'access_denied') return { ended: 'cancelado' };
  // Only Microsoft's short code is logged (e.g. consent_required), never its description.
  if (error)
    return { ended: 'recusado', stage: `ms:${/^[a-z_]{1,40}$/u.test(error) ? error : 'other'}` };
  const code = url.searchParams.get('code');
  return code ? { code } : { ended: 'falhou', stage: 'no-code' };
}

/** Exchanges the code and checks the ID token, once. */
export async function exchangeNewSignInV1(
  env: RuntimeEnv,
  transaction: NewSignInV1,
  code: string,
): Promise<{ accessToken: string; claims: IdClaims }> {
  const tokens = await exchangeCode(env, code, transaction.verifier);
  const claims = await verifyIdToken(tokens.id_token, env, transaction.nonce);
  return { accessToken: tokens.access_token, claims };
}

/** Back to the page with how it ended. The cookie of the sign-in goes; `cookie` may come. */
export function newSignInReturnV1(kind: NewSignInKindV1, result: string, cookie?: string) {
  const headers = new Headers({
    Location: `${kind.returnTo}${result}`,
    'Cache-Control': 'no-store',
  });
  headers.append('Set-Cookie', clearCookie(kind.cookie));
  if (cookie) headers.append('Set-Cookie', cookie);
  return new Response(null, { status: 302, headers });
}
