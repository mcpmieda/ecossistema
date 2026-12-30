import { z } from 'zod';
import { PT_BR_COLLATOR_V1 } from '../../../shared/locale-format-v1';
import {
  ACCOUNT_DEPARTMENT_MAX_V1,
  ACCOUNT_JOB_TITLE_MAX_V1,
  ACCOUNT_LICENCES_V1,
  ACCOUNT_NAME_MAX_V1,
  ACCOUNTS_PATH_V1,
  ACCOUNTS_READ_OPERATIONS_V1,
  NEW_ACCOUNT_EMAIL_PATTERN_V1,
  type AccountsFailureStateV1,
  type AccountsOperationV1,
  type AccountsRequestV1,
  type AccountsResponseV1,
} from '../../../shared/platform-accounts-v1';
import { seenTextV1 } from '../../../shared/platform-groups-v1';
import { lockActV1 } from '../../../shared/platform-lock-v1';
import { capabilitiesForSession, requireCapability } from '../../auth/capabilities';
import { AuthorizationError } from '../../auth/roles';
import { AuthenticationError, requireAuth, type Session } from '../../auth/session';
import type { RuntimeEnv } from '../../env';
import { GraphError, graphFailureLogV1 } from '../../graph/client';
import {
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  readBoundedJson,
  withSecurityHeaders,
} from '../../http/security';
import type { LockContextV1 } from '../lock/lock-requests-v1';
import { LockRefusalV1, requireSecretariaNowV1, requireUnlockedV1 } from '../lock/lock-sign-in-v1';
import {
  accountViewV1,
  createAccountV1,
  deleteAccountV1,
  editAccountV1,
  endSessionsV1,
  resetMfaV1,
  resetPasswordV1,
  restoreAccountV1,
  setAccountEnabledV1,
  targetV1,
} from './accounts-changes-v1';
import {
  accountGroupsV1,
  accountsContextV1,
  AccountsRefusalV1,
  roleOfGroupV1,
  titleRulesV1,
  type AccountsContextV1,
} from './accounts-context-v1';

// Entra ids are compared without case; they are kept in lower case from here on.
const id = z
  .string()
  .uuid()
  .transform((value) => value.toLowerCase());
const base = z.object({ contractVersion: z.literal(1) }).strict();
const onAccount = base.extend({ accountId: id });
const text = z.string().overwrite(seenTextV1);
const person = {
  name: text.min(1).max(ACCOUNT_NAME_MAX_V1),
  jobTitle: text.max(ACCOUNT_JOB_TITLE_MAX_V1),
  department: text.max(ACCOUNT_DEPARTMENT_MAX_V1),
  licence: z.enum(ACCOUNT_LICENCES_V1).nullable(),
};
const requestSchemaV1 = z.discriminatedUnion('operation', [
  base.extend({ operation: z.literal('list') }),
  base.extend({ operation: z.literal('deleted') }),
  base.extend({ operation: z.literal('history') }),
  base.extend({ operation: z.literal('mfa') }),
  onAccount.extend({ operation: z.literal('methods') }),
  base.extend({
    operation: z.literal('create'),
    ...person,
    email: z.string().trim().toLowerCase().regex(NEW_ACCOUNT_EMAIL_PATTERN_V1),
    groups: z.array(id).max(20).default([]),
    mustChange: z.boolean().default(true),
  }),
  onAccount.extend({
    operation: z.literal('edit'),
    ...person,
    name: person.name.optional(),
    jobTitle: person.jobTitle.optional(),
    department: person.department.optional(),
    leaveGroups: z.array(id).max(10),
  }),
  onAccount.extend({ operation: z.literal('set-enabled'), enabled: z.boolean() }),
  onAccount.extend({
    operation: z.literal('reset-password'),
    mustChange: z.boolean().default(true),
  }),
  onAccount.extend({ operation: z.literal('end-sessions') }),
  onAccount.extend({ operation: z.literal('reset-mfa') }),
  onAccount.extend({ operation: z.literal('delete'), confirmName: z.string().max(256) }),
  onAccount.extend({ operation: z.literal('restore') }),
]);
type InputV1 = z.infer<typeof requestSchemaV1>;

const reply = (value: AccountsResponseV1 | { contractVersion: 1; state: string }, status = 200) =>
  withSecurityHeaders(Response.json(value, { status }), true);

const isReadV1 = (operation: AccountsOperationV1) =>
  ACCOUNTS_READ_OPERATIONS_V1.includes(operation);
const byNameV1 = (left: { name: string }, right: { name: string }) =>
  PT_BR_COLLATOR_V1.compare(left.name, right.name);

async function listAccountsV1(context: AccountsContextV1): Promise<AccountsResponseV1> {
  const { env, graph } = context;
  const [accounts, rules] = await Promise.all([
    graph.accounts(),
    // Without the lists of the flow the accounts are still shown.
    titleRulesV1(env).catch((error: unknown) => {
      console.error(
        JSON.stringify({ event: 'accounts_rules_failed', ...graphFailureLogV1(error) }),
      );
      return [];
    }),
  ]);
  const [places, groups] = await Promise.all([
    graph.places(accounts.map((account) => account.id)),
    // Without the database a new account enters the groups later, on the screen of the groups.
    accountGroupsV1(context, rules).catch(() => []),
  ]);
  return {
    contractVersion: 1,
    state: 'ok',
    operation: 'list',
    connected: context.connected,
    accounts: accounts
      .flatMap((account) => {
        const place = places.get(account.id);
        return place ? [accountViewV1(context, account, place, rules)] : [];
      })
      .sort(byNameV1),
    jobTitles: rules.map((rule) => ({
      title: rule.cargo,
      groupId: rule.groupId,
      role: roleOfGroupV1(env, rule.groupId),
    })),
    groups,
  };
}

async function runV1(context: AccountsContextV1, input: InputV1): Promise<AccountsResponseV1> {
  const { graph, store } = context;
  switch (input.operation) {
    case 'list':
      return listAccountsV1(context);
    case 'deleted':
      return {
        contractVersion: 1,
        state: 'ok',
        operation: 'deleted',
        accounts: (await graph.deleted()).sort((left, right) =>
          right.deletedAt.localeCompare(left.deletedAt),
        ),
      };
    case 'history':
      if (!store) throw new AccountsRefusalV1('unavailable', 503);
      return {
        contractVersion: 1,
        state: 'ok',
        operation: 'history',
        changes: await store.history(100),
      };
    case 'mfa':
      return {
        contractVersion: 1,
        state: 'ok',
        operation: 'mfa',
        accounts: await graph.methodKinds((await graph.accounts()).map((account) => account.id)),
      };
    case 'methods': {
      const { account } = await targetV1(context, input.accountId);
      const methods = await graph.methods(account.id);
      return {
        contractVersion: 1,
        state: 'ok',
        operation: 'methods',
        methods: methods.map(({ kind, ending }) => ({ kind, ending })),
      };
    }
    case 'create':
      return createAccountV1(context, input);
    case 'edit':
      return editAccountV1(context, input);
    case 'set-enabled':
      return setAccountEnabledV1(context, input);
    case 'reset-password':
      return resetPasswordV1(context, input);
    case 'end-sessions':
      return endSessionsV1(context, input.accountId);
    case 'reset-mfa':
      return resetMfaV1(context, input.accountId);
    case 'delete':
      return deleteAccountV1(context, input);
    case 'restore':
      return restoreAccountV1(context, input.accountId);
  }
}

export function accountsFailureV1(error: unknown): {
  state: AccountsFailureStateV1;
  status: number;
} {
  if (error instanceof AccountsRefusalV1 || error instanceof LockRefusalV1)
    return { state: error.state, status: error.status };
  if (error instanceof AuthenticationError) return { state: 'not-authorized', status: 401 };
  if (error instanceof AuthorizationError) return { state: 'not-authorized', status: 403 };
  if (error instanceof HttpError && error.status < 500)
    return { state: 'invalid-request', status: error.status };
  if (error instanceof GraphError) {
    if (error.status === 401 || error.status === 403)
      return { state: 'microsoft-refused', status: 503 };
    if (error.status === 404) return { state: 'account-not-found', status: 404 };
    if (error.status === 400) return { state: 'invalid-request', status: 400 };
  }
  return { state: 'unavailable', status: 503 };
}

/** What stands before a change, and before the ways people sign in are read. */
async function guardV1(
  request: Request,
  { env, session, connected }: AccountsContextV1,
  input: InputV1,
): Promise<void> {
  const { operation } = input;
  const isAboutSignIn = operation === 'methods' || operation === 'mfa';
  if (isReadV1(operation) && !isAboutSignIn) return;
  if (!connected) throw new AccountsRefusalV1('not-connected', 503);
  if (isAboutSignIn) return requireSecretariaNowV1(env, session);
  const act =
    operation === 'delete' || operation === 'reset-password' || operation === 'reset-mfa'
      ? lockActV1(operation, input.accountId)
      : null;
  return requireUnlockedV1(request, env, session, act);
}

/** A change another person of the Secretaria approved, read again as it was asked. */
export async function runApprovedAccountsV1(
  env: RuntimeEnv,
  session: Session,
  input: object,
  later: LockContextV1['later'],
): Promise<AccountsResponseV1> {
  const context = accountsContextV1(env, session, { approved: true, later });
  if (!context.connected) throw new AccountsRefusalV1('not-connected', 503);
  try {
    return await runV1(context, requestSchemaV1.parse(input));
  } finally {
    await context.groups.store?.close();
  }
}

async function answerV1(
  request: Request,
  env: RuntimeEnv,
  later: LockContextV1['later'],
): Promise<Response> {
  let operation: AccountsOperationV1 | 'unknown' = 'unknown';
  let correlationId: string | null = null;
  try {
    enforceOfficialOrigin(request, env);
    if (request.method !== 'POST') throw new HttpError(405, 'Method not allowed');
    enforceWriteOrigin(request, env);
    const session = await requireAuth(request, env);
    requireCapability(capabilitiesForSession(session), 'platform.accounts.manage');
    const parsed = requestSchemaV1.safeParse(await readBoundedJson(request, 2048));
    if (!parsed.success) throw new HttpError(400, 'Invalid request');
    const input = parsed.data satisfies AccountsRequestV1;
    operation = input.operation;
    const context = accountsContextV1(env, session, { approved: false, later });
    correlationId = context.groups.correlationId;
    // The request's connections end with it.
    try {
      await guardV1(request, context, input);
      const answer = await runV1(context, input);
      if (!isReadV1(operation))
        console.log(JSON.stringify({ event: 'accounts_changed', operation, correlationId }));
      return reply(answer);
    } finally {
      await context.groups.store?.close();
    }
  } catch (error) {
    const { state, status } = accountsFailureV1(error);
    if (status >= 500)
      console.error(
        JSON.stringify({
          event: 'accounts_failed',
          operation,
          state,
          correlationId,
          message: error instanceof Error ? error.name : 'unknown',
          ...graphFailureLogV1(error),
        }),
      );
    return reply({ contractVersion: 1, state }, status);
  }
}

/**
 * Contas (#1744): the Secretaria sees the school's accounts, creates, edits, disables, deletes and
 * restores them, and helps who lost the password or the phone.
 */
export async function handleAccountsRequestV1(
  request: Request,
  env: RuntimeEnv,
  waitUntil: (work: Promise<unknown>) => void,
): Promise<Response | null> {
  if (new URL(request.url).pathname !== ACCOUNTS_PATH_V1) return null;
  const answered = answerV1(request, env, waitUntil);
  // A change goes to its end, and to the history, even when whoever asked closes the page.
  waitUntil(answered);
  return answered;
}
