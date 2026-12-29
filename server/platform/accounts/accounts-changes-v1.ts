import {
  REDONE_METHODS_V1,
  type AccountChangeActionV1,
  type AccountLicenceV1,
  type AccountsResponseV1,
  type AccountViewV1,
} from '../../../shared/platform-accounts-v1';
import { cargoKeyV1 } from '../../../shared/platform-groups-v1';
import { AuthenticationError } from '../../auth/session';
import { standsInRoleNowV1 } from '../../auth/session-directory-v1';
import { GraphError } from '../../graph/client';
import { sameIdV1 } from '../groups/group-rules-graph-v1';
import { findUserByEmailV1, statusOfV1 } from '../groups/groups-graph-v1';
import { removeMemberV1 } from '../groups/groups-http-v1';
import {
  AccountsRefusalV1,
  recordAccountV1,
  titleRulesV1,
  type AccountsContextV1,
  type TitleRuleV1,
} from './accounts-context-v1';
import {
  nameFieldsV1,
  type AccountPlacesV1,
  type EntraAccountV1,
  type EntraMethodV1,
} from './accounts-graph-v1';
import { provisionalPasswordV1 } from './provisional-password-v1';

/** Entra says now that the person is still of the Secretaria: what the session says is not enough. */
export async function requireSecretariaNowV1({ env, session }: AccountsContextV1): Promise<void> {
  if (!(await standsInRoleNowV1(env, session, 'ADMINISTRADOR'))) throw new AuthenticationError();
}

/** The account as the screen shows it, with what keeps it from being changed. */
export function accountViewV1(
  { env, session }: AccountsContextV1,
  account: EntraAccountV1,
  places: AccountPlacesV1,
  rules: readonly TitleRuleV1[],
): AccountViewV1 {
  const titleKey = cargoKeyV1(account.jobTitle ?? '');
  const own = sameIdV1(account.id, session.oid) ? 'self' : null;
  return {
    ...account,
    locked: places.admin ? 'admin' : own,
    titleGroups: rules
      .filter((rule) => rule.cargoKey === titleKey && places.ids.has(rule.groupId))
      .map((rule) => ({
        id: rule.groupId,
        name: rule.groupName ?? (sameIdV1(rule.groupId, env.GROUP_ADMIN_ID) ? 'Secretaria' : '—'),
      })),
  };
}

type TargetV1 = { account: EntraAccountV1; places: AccountPlacesV1 };
/** The account a change is for, read now: somebody else's, and without any directory role. */
export async function targetV1(context: AccountsContextV1, accountId: string): Promise<TargetV1> {
  if (sameIdV1(accountId, context.session.oid)) throw new AccountsRefusalV1('own-account', 409);
  const [account, places] = await Promise.all([
    context.graph.account(accountId),
    context.graph.places([accountId]),
  ]);
  const place = places.get(accountId);
  if (!account || !place) throw new AccountsRefusalV1('account-not-found', 404);
  if (place.admin) throw new AccountsRefusalV1('admin-account', 403);
  return { account, places: place };
}

/** Without this account the Secretaria still has somebody whose account is open. */
async function keepSecretariaV1(context: AccountsContextV1, accountId: string): Promise<void> {
  const members = await context.groups.graph.members(context.env.GROUP_ADMIN_ID);
  if (!members.some((member) => sameIdV1(member.id, accountId))) return;
  if (!members.some((member) => member.enabled === true && !sameIdV1(member.id, accountId)))
    throw new AccountsRefusalV1('last-admin', 409);
}

const leadsToV1 = (rules: readonly TitleRuleV1[], titleKey: string, groupId: string) =>
  rules.some((rule) => rule.cargoKey === titleKey && sameIdV1(rule.groupId, groupId));

/** A job title that puts the person in the Secretaria makes them an administrator: it is confirmed. */
function confirmAdminV1(
  { env }: AccountsContextV1,
  rules: readonly TitleRuleV1[],
  titleKey: string,
  confirmed: boolean | undefined,
): void {
  if (!confirmed && leadsToV1(rules, titleKey, env.GROUP_ADMIN_ID))
    throw new AccountsRefusalV1('admin-confirmation', 409);
}

/** Runs a change and writes it to the history: `partial` tells an answer that did not do it all. */
async function recordedV1<T>(
  context: AccountsContextV1,
  change: { action: AccountChangeActionV1; account: EntraAccountV1; detail?: string | null },
  run: () => Promise<T>,
  partial: (result: T) => boolean = () => false,
): Promise<T> {
  const line = {
    action: change.action,
    accountId: change.account.id,
    account: change.account.email,
    detail: change.detail ?? null,
  };
  let result: T;
  try {
    result = await run();
  } catch (error) {
    await recordAccountV1(context, { ...line, outcome: 'failed' });
    throw error;
  }
  await recordAccountV1(context, { ...line, outcome: partial(result) ? 'partial' : 'done' });
  return result;
}

/** The licence, or false when Microsoft did not give it (none left, usually): the account stays. */
async function licensedV1(
  context: AccountsContextV1,
  accountId: string,
  licence: AccountLicenceV1,
): Promise<boolean> {
  try {
    await context.graph.assignLicence(accountId, licence);
    return true;
  } catch (error) {
    console.error(
      JSON.stringify({
        event: 'accounts_licence_refused',
        correlationId: context.groups.correlationId,
        graphStatus: statusOfV1(error),
      }),
    );
    return false;
  }
}

export async function createAccountV1(
  context: AccountsContextV1,
  input: {
    name: string;
    email: string;
    jobTitle: string;
    department: string;
    licence: AccountLicenceV1 | null;
    confirmAdmin?: boolean;
  },
): Promise<AccountsResponseV1> {
  const { env } = context;
  const rules = input.jobTitle ? await titleRulesV1(env) : [];
  confirmAdminV1(context, rules, cargoKeyV1(input.jobTitle), input.confirmAdmin);
  if (await findUserByEmailV1<{ id: string }>(env, input.email, 'id'))
    throw new AccountsRefusalV1('email-taken', 409);

  const password = provisionalPasswordV1();
  const line = { action: 'create', account: input.email, detail: input.jobTitle || null } as const;
  let account: EntraAccountV1;
  try {
    account = await createInEntraV1(context, {
      name: input.name,
      email: input.email,
      jobTitle: input.jobTitle || null,
      department: input.department || null,
      password,
    });
  } catch (error) {
    await recordAccountV1(context, { ...line, accountId: null, outcome: 'failed' });
    if (statusOfV1(error) === 400) throw new AccountsRefusalV1('email-refused', 400);
    throw error;
  }
  if (input.licence) account.licensed = await licensedV1(context, account.id, input.licence);
  await recordAccountV1(context, {
    ...line,
    accountId: account.id,
    outcome: input.licence && !account.licensed ? 'partial' : 'done',
  });
  return {
    contractVersion: 1,
    state: 'ok',
    operation: 'create',
    account: accountViewV1(context, account, { ids: new Set(), admin: false }, rules),
    password,
  };
}

/** A lost answer (timeout, 5xx) may hide an account Entra did create: it is looked for first, again
 * after a moment, and it has the password that was sent. */
async function createInEntraV1(
  { env, graph }: AccountsContextV1,
  account: Parameters<AccountsContextV1['graph']['create']>[0],
): Promise<EntraAccountV1> {
  try {
    return await graph.create(account);
  } catch (error) {
    if (!(error instanceof GraphError) || error.status < 500) throw error;
    for (const wait of [0, 2000]) {
      if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
      const found = await findUserByEmailV1<{ id: string }>(env, account.email, 'id').catch(
        () => null,
      );
      if (found)
        return {
          id: found.id.toLowerCase(),
          name: account.name,
          email: account.email,
          jobTitle: account.jobTitle,
          department: account.department,
          enabled: true,
          licensed: false,
        };
    }
    throw error;
  }
}

export async function editAccountV1(
  context: AccountsContextV1,
  input: {
    accountId: string;
    name: string;
    jobTitle: string;
    department: string;
    licence: AccountLicenceV1 | null;
    leaveGroups: string[];
    confirmAdmin?: boolean;
  },
): Promise<AccountsResponseV1> {
  const { env, graph } = context;
  const { account, places } = await targetV1(context, input.accountId);
  if (input.licence && account.licensed) throw new AccountsRefusalV1('invalid-request', 400);
  const jobTitle = input.jobTitle || null;
  const [oldKey, newKey] = [cargoKeyV1(account.jobTitle ?? ''), cargoKeyV1(input.jobTitle)];
  const rules = await titleRulesV1(env);
  if (newKey !== oldKey) confirmAdminV1(context, rules, newKey, input.confirmAdmin);
  // Only out of what the old title gave and the new one does not: the flow would put them back.
  const mayLeave = (id: string) =>
    newKey !== oldKey && leadsToV1(rules, oldKey, id) && !leadsToV1(rules, newKey, id);
  if (!input.leaveGroups.every(mayLeave)) throw new AccountsRefusalV1('invalid-request', 400);
  if (input.leaveGroups.some((id) => sameIdV1(id, env.GROUP_ADMIN_ID)))
    await keepSecretariaV1(context, account.id);

  const changed: EntraAccountV1 = {
    ...account,
    name: input.name,
    jobTitle,
    department: input.department || null,
  };
  const fields = {
    ...(changed.name === account.name ? {} : nameFieldsV1(changed.name)),
    ...(jobTitle === account.jobTitle ? {} : { jobTitle }),
    ...(changed.department === account.department ? {} : { department: changed.department }),
  };
  const ids = new Set(places.ids);
  const save = async () => {
    if (Object.keys(fields).length > 0) await graph.update(account.id, fields);
    if (input.licence) changed.licensed = await licensedV1(context, account.id, input.licence);
    // After the new title is there: before it, the flow would put the person back.
    const kept: string[] = [];
    for (const groupId of input.leaveGroups)
      try {
        await removeMemberV1(context.groups, { groupId, personId: account.id });
        ids.delete(groupId);
      } catch {
        kept.push(rules.find((rule) => sameIdV1(rule.groupId, groupId))?.groupName ?? groupId);
      }
    return kept;
  };
  const titles = [account.jobTitle, jobTitle].map((title) => title ?? 'sem cargo').join(' → ');
  const same = Object.keys(fields).length === 0 && !input.licence && !input.leaveGroups.length;
  const notLeft = same
    ? []
    : await recordedV1(
        context,
        { action: 'edit', account, detail: newKey === oldKey ? null : titles },
        save,
        (kept) => kept.length > 0 || (input.licence !== null && !changed.licensed),
      );
  return {
    contractVersion: 1,
    state: 'ok',
    operation: 'edit',
    account: accountViewV1(context, changed, { ids, admin: false }, rules),
    notLeft,
  };
}

export async function setAccountEnabledV1(
  context: AccountsContextV1,
  input: { accountId: string; enabled: boolean },
): Promise<AccountsResponseV1> {
  const { account } = await targetV1(context, input.accountId);
  if (!input.enabled) await keepSecretariaV1(context, account.id);
  await recordedV1(context, { action: input.enabled ? 'enable' : 'disable', account }, () =>
    context.graph.update(account.id, { accountEnabled: input.enabled }),
  );
  return { contractVersion: 1, state: 'ok', operation: 'set-enabled' };
}

export async function resetPasswordV1(
  context: AccountsContextV1,
  accountId: string,
): Promise<AccountsResponseV1> {
  const { account } = await targetV1(context, accountId);
  const password = provisionalPasswordV1();
  await recordedV1(context, { action: 'reset-password', account }, () =>
    context.graph.update(account.id, {
      passwordProfile: { password, forceChangePasswordNextSignIn: true },
    }),
  );
  return { contractVersion: 1, state: 'ok', operation: 'reset-password', password };
}

export async function endSessionsV1(
  context: AccountsContextV1,
  accountId: string,
): Promise<AccountsResponseV1> {
  const { account } = await targetV1(context, accountId);
  await recordedV1(context, { action: 'end-sessions', account }, () =>
    context.graph.endSessions(account.id),
  );
  return { contractVersion: 1, state: 'ok', operation: 'end-sessions' };
}

/**
 * Takes away what Microsoft's own "require re-register" takes: the person registers again on the
 * next sign-in. The default method, and a phone that has an alternate one, only go once the others
 * are gone, so what was refused is asked once more; what stays is told.
 */
export async function resetMfaV1(
  context: AccountsContextV1,
  accountId: string,
): Promise<AccountsResponseV1> {
  const { graph } = context;
  const { account } = await targetV1(context, accountId);
  const remaining = await recordedV1(
    context,
    { action: 'reset-mfa', account },
    async () => {
      let left = (await graph.methods(account.id)).filter(({ kind }) =>
        REDONE_METHODS_V1.includes(kind),
      );
      for (let round = 0; round < 2; round++) {
        const refused: EntraMethodV1[] = [];
        for (const method of left)
          if (!(await graph.removeMethod(account.id, method))) refused.push(method);
        left = refused;
      }
      return left;
    },
    (left) => left.length > 0,
  );
  return {
    contractVersion: 1,
    state: 'ok',
    operation: 'reset-mfa',
    remaining: remaining.map(({ kind, ending }) => ({ kind, ending })),
  };
}

export async function deleteAccountV1(
  context: AccountsContextV1,
  input: { accountId: string; confirmName: string },
): Promise<AccountsResponseV1> {
  const { account } = await targetV1(context, input.accountId);
  if (input.confirmName.trim() !== account.name.trim())
    throw new AccountsRefusalV1('name-mismatch', 400);
  await keepSecretariaV1(context, account.id);
  await recordedV1(context, { action: 'delete', account }, () => context.graph.remove(account.id));
  return { contractVersion: 1, state: 'ok', operation: 'delete' };
}

export async function restoreAccountV1(
  context: AccountsContextV1,
  accountId: string,
): Promise<AccountsResponseV1> {
  const { env, graph } = context;
  const deleted = (await graph.deleted()).find(({ id }) => id === accountId);
  if (!deleted) throw new AccountsRefusalV1('account-not-found', 404);
  const account = { ...deleted, department: null, enabled: true, licensed: false };
  await recordedV1(context, { action: 'restore', account }, async () => {
    try {
      await graph.restore(accountId);
    } catch (error) {
      const status = statusOfV1(error);
      // Its e-mail went to another account meanwhile.
      if (status === 400 || status === 409) throw new AccountsRefusalV1('email-taken', 409);
      throw error;
    }
  });
  const [restored, places, rules] = await Promise.all([
    graph.account(accountId),
    graph.places([accountId]),
    titleRulesV1(env),
  ]).catch(() => [null, null, []] as const);
  const place = places?.get(accountId);
  return {
    contractVersion: 1,
    state: 'ok',
    operation: 'restore',
    account: restored && place ? accountViewV1(context, restored, place, rules) : null,
  };
}
