import {
  REDONE_METHODS_V1,
  type AccountChangeActionV1,
  type AccountGroupV1,
  type AccountLicenceV1,
  type AccountsResponseV1,
  type AccountViewV1,
} from '../../../shared/platform-accounts-v1';
import { cargoKeyV1 } from '../../../shared/platform-groups-v1';
import { endSessionsOfV1 } from '../../auth/session-revocation-v1';
import { GraphError } from '../../graph/client';
import { sameIdV1 } from '../groups/group-rules-graph-v1';
import { findUserByEmailV1, statusOfV1 } from '../groups/groups-graph-v1';
import { joinGroupV1, removeMemberV1, sameNameV1 } from '../groups/groups-http-v1';
import { tellSecretariaV1 } from '../lock/lock-notice-v1';
import { needSecondPersonV1 } from '../lock/lock-requests-v1';
import {
  accountGroupsV1,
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
import { easyPasswordV1 } from './easy-password-v1';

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

/** A title that reads as one of the Secretaria: the flow has its own way to compare them, and one
 * written to look different here must not go by without the second person. */
const givesAdminV1 = (
  { env }: AccountsContextV1,
  rules: readonly TitleRuleV1[],
  jobTitle: string | null,
) =>
  jobTitle !== null &&
  rules.some(
    (rule) => sameIdV1(rule.groupId, env.GROUP_ADMIN_ID) && sameNameV1(rule.cargoKey, jobTitle),
  );

/** Who an account is, for whoever approves a change of it: two may have the same name. */
const subjectV1 = ({ name, email }: Pick<EntraAccountV1, 'name' | 'email'>) => `${name} (${email})`;

/**
 * The password or the MFA of somebody of the Secretaria, with which one person would act as two, and
 * an account that comes back as one of it. Out of the group but with a title that leads there counts
 * too: the flow puts the person back in minutes. The answer is whether the account is of the Secretaria.
 */
async function keepTwoPeopleV1(
  context: AccountsContextV1,
  change: 'reset-password' | 'reset-mfa' | 'enable' | 'restore',
  account: Pick<EntraAccountV1, 'id' | 'name' | 'email' | 'jobTitle'>,
  isMember: boolean,
): Promise<boolean> {
  if (!isMember && !givesAdminV1(context, await titleRulesV1(context.env), account.jobTitle))
    return false;
  const operation =
    change === 'enable' ? { operation: 'set-enabled', enabled: true } : { operation: change };
  await needSecondPersonV1(context.groups, {
    change,
    input: { contractVersion: 1, ...operation, accountId: account.id },
    subject: subjectV1(account),
    detail: null,
  });
  return true;
}
const isOfSecretariaV1 = ({ env }: AccountsContextV1, { places }: TargetV1) =>
  places.ids.has(env.GROUP_ADMIN_ID.toLowerCase());

/** What the Secretaria is told by e-mail, unless a second person has just approved it. */
const NOTICES_V1: Partial<Record<AccountChangeActionV1, string>> = {
  disable: 'desativou a conta de',
  delete: 'excluiu a conta de',
  restore: 'restaurou a conta de',
  'reset-password': 'trocou a senha de',
  'reset-mfa': 'refez o MFA de',
};

/** What takes the person out of Microsoft takes them out of the Centro and of the teachers' portal. */
const ENDS_SESSIONS_V1: ReadonlySet<AccountChangeActionV1> = new Set([
  'disable',
  'delete',
  'end-sessions',
  'reset-password',
]);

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
  if (ENDS_SESSIONS_V1.has(change.action)) await endSessionsOfV1(context.env, change.account.id);
  await recordAccountV1(context, { ...line, outcome: partial(result) ? 'partial' : 'done' });
  const notice = NOTICES_V1[change.action];
  const { approved, later } = context.groups;
  if (notice && !approved)
    later(
      tellSecretariaV1(
        context.env,
        'Mudança em conta da escola',
        `${context.session.name} ${notice} ${subjectV1(change.account)}.`,
      ),
    );
  return result;
}

/** A lost answer (timeout, 5xx) may hide a change Entra did make: the account is read back. */
async function updateV1(
  { graph }: AccountsContextV1,
  after: EntraAccountV1,
  fields: object,
): Promise<void> {
  try {
    await graph.update(after.id, fields);
  } catch (error) {
    const isLost = error instanceof GraphError && error.status >= 500;
    const now = isLost ? await graph.account(after.id).catch(() => null) : null;
    const isDone =
      now !== null &&
      (['name', 'jobTitle', 'department', 'enabled'] as const).every(
        (field) => now[field] === after[field],
      );
    if (!isDone) throw error;
  }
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

/** Puts the account in these groups at once, without waiting for the flow; the answer is the ones it
 * did not enter. */
async function joinGroupsV1(
  context: AccountsContextV1,
  { id, email }: Pick<EntraAccountV1, 'id' | 'email'>,
  groups: readonly AccountGroupV1[],
  waits?: readonly number[],
): Promise<AccountGroupV1[]> {
  const entered = await Promise.all(
    groups.map((group) =>
      joinGroupV1(context.groups, group, { id, email }, waits).then(
        () => true,
        (error: unknown) => {
          console.error(
            JSON.stringify({
              event: 'accounts_group_not_joined',
              correlationId: context.groups.correlationId,
              graphStatus: statusOfV1(error),
            }),
          );
          return false;
        },
      ),
    ),
  );
  return groups.filter((_, index) => !entered[index]);
}
/** The groups of Entra take some seconds to know an account just made. */
const NEW_ACCOUNT_WAITS_MS_V1 = [1000, 2000, 4000];

export async function createAccountV1(
  context: AccountsContextV1,
  input: {
    name: string;
    email: string;
    jobTitle: string;
    department: string;
    licence: AccountLicenceV1 | null;
    groups: string[];
    mustChange: boolean;
  },
): Promise<AccountsResponseV1> {
  const { env } = context;
  const rules = await titleRulesV1(env);
  const known = await accountGroupsV1(context, rules);
  if (!input.groups.every((groupId) => known.some(({ id }) => id === groupId)))
    throw new AccountsRefusalV1('invalid-request', 400);
  const titleKey = cargoKeyV1(input.jobTitle);
  const groups = known.filter(
    ({ id }) => input.groups.includes(id) || leadsToV1(rules, titleKey, id),
  );
  if (groups.length === 0) throw new AccountsRefusalV1('group-required', 400);
  if (await findUserByEmailV1<{ id: string }>(env, input.email, 'id'))
    throw new AccountsRefusalV1('email-taken', 409);
  const byTitle = givesAdminV1(context, rules, input.jobTitle);
  const isOfSecretaria = byTitle || groups.some(({ role }) => role === 'ADMINISTRADOR');
  if (isOfSecretaria)
    await needSecondPersonV1(context.groups, {
      change: 'create',
      input,
      subject: subjectV1(input),
      detail: byTitle ? input.jobTitle : `${input.jobTitle} e no grupo da Secretaria`,
    });

  // Whoever approves sees it: somebody of the Secretaria always makes one of their own.
  const mustChange = input.mustChange || isOfSecretaria;
  const password = easyPasswordV1(mustChange);
  const line = { action: 'create', account: input.email, detail: input.jobTitle || null } as const;
  let account: EntraAccountV1;
  try {
    account = await createInEntraV1(context, {
      name: input.name,
      email: input.email,
      jobTitle: input.jobTitle || null,
      department: input.department || null,
      password,
      mustChange,
    });
  } catch (error) {
    await recordAccountV1(context, { ...line, accountId: null, outcome: 'failed' });
    if (statusOfV1(error) === 400) throw new AccountsRefusalV1('email-refused', 400);
    throw error;
  }
  const [licensed, missed] = await Promise.all([
    input.licence !== null && licensedV1(context, account.id, input.licence),
    joinGroupsV1(context, account, groups, NEW_ACCOUNT_WAITS_MS_V1),
  ]);
  account.licensed = licensed;
  const licenceRefused = input.licence !== null && !licensed;
  await recordAccountV1(context, {
    ...line,
    accountId: account.id,
    outcome: licenceRefused || missed.length > 0 ? 'partial' : 'done',
  });
  const ids = new Set(groups.filter((group) => !missed.includes(group)).map(({ id }) => id));
  return {
    contractVersion: 1,
    state: 'ok',
    operation: 'create',
    account: accountViewV1(context, account, { ids, admin: false }, rules),
    password,
    mustChange,
    licenceRefused,
    notJoined: missed.map(({ name }) => name),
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

/** Only what changed goes to Entra; an empty text clears the field. */
const changedFieldsV1 = (before: EntraAccountV1, after: EntraAccountV1) => ({
  ...(after.name === before.name ? {} : nameFieldsV1(after.name)),
  ...(after.jobTitle === before.jobTitle ? {} : { jobTitle: after.jobTitle }),
  ...(after.department === before.department ? {} : { department: after.department }),
});

/** The groups the old title gave and the new one does not. From any other the flow would put the
 * person back, or it is not of this screen. */
function requireLeavableV1(
  rules: readonly TitleRuleV1[],
  groupIds: readonly string[],
  [oldKey, newKey]: readonly [string, string],
): void {
  const leavable = groupIds.every(
    (id) => newKey !== oldKey && leadsToV1(rules, oldKey, id) && !leadsToV1(rules, newKey, id),
  );
  if (!leavable) throw new AccountsRefusalV1('invalid-request', 400);
}

/** Takes the account out of these groups; the answer is the ones it could not leave. */
async function leaveGroupsV1(
  context: AccountsContextV1,
  accountId: string,
  groupIds: readonly string[],
): Promise<string[]> {
  const kept: string[] = [];
  for (const groupId of groupIds)
    try {
      await removeMemberV1(context.groups, { groupId, personId: accountId });
    } catch {
      kept.push(groupId);
    }
  return kept;
}

export async function editAccountV1(
  context: AccountsContextV1,
  input: {
    accountId: string;
    name?: string;
    jobTitle?: string;
    department?: string;
    licence: AccountLicenceV1 | null;
    leaveGroups: string[];
  },
): Promise<AccountsResponseV1> {
  const { env } = context;
  const { licence, leaveGroups } = input;
  const { account, places } = await targetV1(context, input.accountId);
  if (licence && account.licensed) throw new AccountsRefusalV1('invalid-request', 400);
  const rules = await titleRulesV1(env);
  const changed: EntraAccountV1 = {
    ...account,
    ...(input.name !== undefined && { name: input.name }),
    ...(input.jobTitle !== undefined && { jobTitle: input.jobTitle || null }),
    ...(input.department !== undefined && { department: input.department || null }),
  };
  const keys = [cargoKeyV1(account.jobTitle ?? ''), cargoKeyV1(changed.jobTitle ?? '')] as const;
  const titleChanged = keys[0] !== keys[1];
  requireLeavableV1(rules, leaveGroups, keys);
  if (leaveGroups.some((id) => sameIdV1(id, env.GROUP_ADMIN_ID)))
    await keepSecretariaV1(context, account.id);

  const fields = changedFieldsV1(account, changed);
  const titles = [account.jobTitle, changed.jobTitle].map((title) => title ?? 'sem cargo');
  if (titleChanged && givesAdminV1(context, rules, changed.jobTitle))
    await needSecondPersonV1(context.groups, {
      change: 'edit',
      input,
      subject: subjectV1(account),
      detail: titles.join(' → '),
    });
  // Without the list of the groups, the flow puts the person in them within minutes.
  const known = titleChanged ? await accountGroupsV1(context, rules).catch(() => []) : [];
  const enters = known.filter(({ id }) => leadsToV1(rules, keys[1], id) && !places.ids.has(id));
  const staysIn = known.filter(({ id }) => places.ids.has(id) && !leaveGroups.includes(id));
  if (leaveGroups.length > 0 && known.length > 0 && enters.length + staysIn.length === 0)
    throw new AccountsRefusalV1('group-required', 409);
  let kept: string[] = [];
  let missed: AccountGroupV1[] = [];
  // Saved without a change: nothing goes to Entra, nor to the history.
  if (Object.keys(fields).length > 0 || licence || leaveGroups.length > 0)
    [kept, missed] = await recordedV1(
      context,
      { action: 'edit', account, detail: titleChanged ? titles.join(' → ') : null },
      async () => {
        if (Object.keys(fields).length > 0) await updateV1(context, changed, fields);
        if (licence) changed.licensed = await licensedV1(context, account.id, licence);
        // After the new title is there: before it, the flow would put the person back.
        return Promise.all([
          leaveGroupsV1(context, account.id, leaveGroups),
          joinGroupsV1(context, account, enters),
        ]);
      },
      ([notLeft, notJoined]) =>
        notLeft.length > 0 || notJoined.length > 0 || (licence !== null && !changed.licensed),
    );
  const ids = new Set([
    ...[...places.ids].filter((id) => !leaveGroups.includes(id) || kept.includes(id)),
    ...enters.filter((group) => !missed.includes(group)).map(({ id }) => id),
  ]);
  return {
    contractVersion: 1,
    state: 'ok',
    operation: 'edit',
    account: accountViewV1(context, changed, { ids, admin: false }, rules),
    notLeft: kept.map((id) => rules.find((rule) => rule.groupId === id)?.groupName ?? id),
    notJoined: missed.map(({ name }) => name),
    licenceRefused: licence !== null && !changed.licensed,
  };
}

export async function setAccountEnabledV1(
  context: AccountsContextV1,
  input: { accountId: string; enabled: boolean },
): Promise<AccountsResponseV1> {
  const target = await targetV1(context, input.accountId);
  const { account } = target;
  if (input.enabled)
    await keepTwoPeopleV1(context, 'enable', account, isOfSecretariaV1(context, target));
  else await keepSecretariaV1(context, account.id);
  await recordedV1(context, { action: input.enabled ? 'enable' : 'disable', account }, () =>
    updateV1(context, { ...account, enabled: input.enabled }, { accountEnabled: input.enabled }),
  );
  return { contractVersion: 1, state: 'ok', operation: 'set-enabled' };
}

export async function resetPasswordV1(
  context: AccountsContextV1,
  input: { accountId: string; mustChange: boolean },
): Promise<AccountsResponseV1> {
  const target = await targetV1(context, input.accountId);
  const { account } = target;
  const isMember = isOfSecretariaV1(context, target);
  const isOfSecretaria = await keepTwoPeopleV1(context, 'reset-password', account, isMember);
  const mustChange = input.mustChange || isOfSecretaria;
  const password = easyPasswordV1(mustChange);
  await recordedV1(context, { action: 'reset-password', account }, () =>
    context.graph.update(account.id, {
      passwordProfile: { password, forceChangePasswordNextSignIn: mustChange },
    }),
  );
  return {
    contractVersion: 1,
    state: 'ok',
    operation: 'reset-password',
    account: { name: account.name, email: account.email },
    password,
    mustChange,
  };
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
  const target = await targetV1(context, accountId);
  const { account } = target;
  await keepTwoPeopleV1(context, 'reset-mfa', account, isOfSecretariaV1(context, target));
  const remaining = await recordedV1(
    context,
    { action: 'reset-mfa', account },
    async () => {
      let left = (await graph.methods(account.id)).filter(({ kind }) =>
        REDONE_METHODS_V1.includes(kind),
      );
      let isTouched = false;
      for (let round = 0; round < 2; round++) {
        const refused: EntraMethodV1[] = [];
        for (const method of left) {
          const isGone = await graph.removeMethod(account.id, method).catch((error: unknown) => {
            // Once something went, what fails is told as what stays: the account did change.
            if (!isTouched) throw error;
            return false;
          });
          if (isGone) isTouched = true;
          else refused.push(method);
        }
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
  await recordedV1(context, { action: 'delete', account }, async () => {
    try {
      await context.graph.remove(account.id);
    } catch (error) {
      // A lost answer (timeout, 5xx) may hide a removal Entra did make.
      if (await context.graph.account(account.id).catch(() => account)) throw error;
    }
  });
  return { contractVersion: 1, state: 'ok', operation: 'delete' };
}

export async function restoreAccountV1(
  context: AccountsContextV1,
  accountId: string,
): Promise<AccountsResponseV1> {
  const { env, graph } = context;
  const deleted = (await graph.deleted()).find(({ id }) => id === accountId);
  if (!deleted) throw new AccountsRefusalV1('account-not-found', 404);
  // Of a deleted account Entra tells the title, and not the groups it comes back to.
  await keepTwoPeopleV1(context, 'restore', deleted, false);
  const account = { ...deleted, department: null, enabled: true, licensed: false };
  await recordedV1(context, { action: 'restore', account }, async () => {
    try {
      await graph.restore(accountId);
    } catch (error) {
      const status = statusOfV1(error);
      // Its e-mail went to another account meanwhile.
      if (status === 400 || status === 409) throw new AccountsRefusalV1('email-taken', 409);
      if (!(await graph.account(accountId).catch(() => null))) throw error;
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
