import { z } from 'zod';
import {
  LOCK_ACT_PATTERN_V1,
  LOCK_PATH_V1,
  lockActV1,
  lockRequestTextV1,
  type LockOperationV1,
  type LockRequestV1,
  type LockResponseV1,
} from '../../../shared/platform-lock-v1';
import { capabilitiesForSession, requireCapability } from '../../auth/capabilities';
import { requireAuth, type Session } from '../../auth/session';
import type { RuntimeEnv } from '../../env';
import { graphFailureLogV1 } from '../../graph/client';
import {
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  readBoundedJson,
  withSecurityHeaders,
} from '../../http/security';
import { accountsFailureV1, runApprovedAccountsV1 } from '../accounts/accounts-http-v1';
import { GroupsRefusalV1 } from '../groups/groups-context-v1';
import { runApprovedGroupsV1 } from '../groups/groups-http-v1';
import { tellSecretariaV1 } from './lock-notice-v1';
import { lockRequestsV1, type LockContextV1 } from './lock-requests-v1';
import {
  LockRefusalV1,
  requireSecretariaNowV1,
  requireUnlockedV1,
  signedInNowV1,
  startLockSignInV1,
} from './lock-sign-in-v1';

// Entra ids are compared without case; the ids of the requests are of the database.
const id = z.string().uuid().toLowerCase();
const base = z.object({ contractVersion: z.literal(1) }).strict();
const requestSchemaV1 = z.discriminatedUnion('operation', [
  base.extend({
    operation: z.literal('sign-in'),
    act: z.string().regex(LOCK_ACT_PATTERN_V1).nullable(),
  }),
  base.extend({ operation: z.literal('requests') }),
  base.extend({ operation: z.literal('approve'), requestId: id }),
  base.extend({ operation: z.literal('refuse'), requestId: id }),
]);

const reply = (value: LockResponseV1 | { contractVersion: 1; state: string }, status = 200) =>
  withSecurityHeaders(Response.json(value, { status }), true);

/** Where to type the password at Microsoft, or nowhere when the one of the last minutes serves. */
async function signInV1(
  request: Request,
  env: RuntimeEnv,
  session: Session,
  act: string | null,
): Promise<Response> {
  const isOpen = act === null && (await signedInNowV1(request, env, session)) !== null;
  const started = isOpen ? null : await startLockSignInV1(env, session, act);
  const response = reply({
    contractVersion: 1,
    state: 'ok',
    operation: 'sign-in',
    authorizeUrl: started?.authorizeUrl ?? null,
  });
  if (started) response.headers.append('Set-Cookie', started.cookie);
  return response;
}

/** Runs the change as it was asked; the history says who approved it, and at whose request. */
async function approveV1(
  env: RuntimeEnv,
  session: Session,
  requestId: string,
  later: LockContextV1['later'],
): Promise<LockResponseV1> {
  const requests = lockRequestsV1(env);
  const held = await requests.answer(requestId, true, session);
  if (!held) throw new LockRefusalV1('request-gone', 409);
  const both = { ...session, name: `${session.name}, a pedido de ${held.askedBy}` };
  const run =
    held.change === 'add-member' || held.change === 'save-rule'
      ? runApprovedGroupsV1
      : runApprovedAccountsV1;
  try {
    const answer = await run(env, both, held.input, later);
    later(
      tellSecretariaV1(
        env,
        'Pedido aprovado no Centro',
        `${session.name} aprovou o pedido de ${held.askedBy}: ${lockRequestTextV1(held)}.`,
      ),
    );
    return { contractVersion: 1, state: 'ok', operation: 'approve', answer };
  } catch (error) {
    // It did not happen: somebody tries again, or refuses it. Left as answered, it is asked again.
    await requests.reopen(requestId).catch((cause: unknown) =>
      console.error(
        JSON.stringify({
          event: 'lock_reopen_failed',
          message: cause instanceof Error ? cause.name : 'unknown',
        }),
      ),
    );
    throw error;
  }
}

async function refuseV1(
  env: RuntimeEnv,
  session: Session,
  requestId: string,
  later: LockContextV1['later'],
): Promise<LockResponseV1> {
  const held = await lockRequestsV1(env).answer(requestId, false, session);
  if (!held) throw new LockRefusalV1('request-gone', 409);
  if (held.answer === 'refused')
    later(
      tellSecretariaV1(
        env,
        'Pedido recusado no Centro',
        `${session.name} recusou o pedido de ${held.askedBy}: ${lockRequestTextV1(held)}.`,
      ),
    );
  return { contractVersion: 1, state: 'ok', operation: 'refuse' };
}

async function answerV1(
  request: Request,
  env: RuntimeEnv,
  later: LockContextV1['later'],
): Promise<Response> {
  let operation: LockOperationV1 | 'unknown' = 'unknown';
  try {
    enforceOfficialOrigin(request, env);
    if (request.method !== 'POST') throw new HttpError(405, 'Method not allowed');
    enforceWriteOrigin(request, env);
    const session = await requireAuth(request, env);
    requireCapability(capabilitiesForSession(session), 'platform.accounts.manage');
    const parsed = requestSchemaV1.safeParse(await readBoundedJson(request, 256));
    if (!parsed.success) throw new HttpError(400, 'Invalid request');
    const input = parsed.data satisfies LockRequestV1;
    operation = input.operation;
    switch (input.operation) {
      case 'sign-in':
        return await signInV1(request, env, session, input.act);
      case 'requests':
        return reply({
          contractVersion: 1,
          state: 'ok',
          operation: 'requests',
          requests: await lockRequestsV1(env).waiting(session),
        });
      case 'approve':
        await requireUnlockedV1(request, env, session, lockActV1('approve', input.requestId));
        return reply(await approveV1(env, session, input.requestId, later));
      case 'refuse':
        // Nothing changes but the request: no password.
        await requireSecretariaNowV1(env, session);
        return reply(await refuseV1(env, session, input.requestId, later));
    }
  } catch (error) {
    const { state, status } = error instanceof GroupsRefusalV1 ? error : accountsFailureV1(error);
    if (status >= 500)
      console.error(
        JSON.stringify({
          event: 'lock_failed',
          operation,
          state,
          message: error instanceof Error ? error.name : 'unknown',
          ...graphFailureLogV1(error),
        }),
      );
    return reply({ contractVersion: 1, state }, status);
  }
}

/**
 * The lock of Acessos, Contas and Grupos (#1744): where the person types their password, and what
 * waits for a second person of the Secretaria.
 */
export async function handleLockRequestV1(
  request: Request,
  env: RuntimeEnv,
  later: LockContextV1['later'],
): Promise<Response | null> {
  if (new URL(request.url).pathname !== LOCK_PATH_V1) return null;
  const answered = answerV1(request, env, later);
  // An approved change goes to its end even when whoever approved it closes the page.
  later(answered);
  return answered;
}
