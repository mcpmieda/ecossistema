import type { AccountGroupV1, AccountsFailureStateV1 } from '../../../shared/platform-accounts-v1';
import type { GroupRuleV1 } from '../../../shared/platform-groups-v1';
import type { Session } from '../../auth/session';
import type { RuntimeEnv } from '../../env';
import { rulesPortV1 } from '../groups/group-rules-v1';
import { sameIdV1 } from '../groups/group-rules-graph-v1';
import { groupsContextV1, roleGroupsV1, type ContextV1 } from '../groups/groups-context-v1';
import type { LockContextV1 } from '../lock/lock-requests-v1';
import {
  accountsIdentityV1,
  graphAccountsPortV1,
  type AccountsGraphPortV1,
} from './accounts-graph-v1';
import {
  accountsStoreV1,
  type AccountChangeRecordV1,
  type AccountsStorePortV1,
} from './accounts-store-v1';

/** What every accounts operation shares (#1744): who acts, Entra, the groups and the history. */
export class AccountsRefusalV1 extends Error {
  constructor(
    readonly state: AccountsFailureStateV1,
    readonly status: number,
  ) {
    super(state);
  }
}
export type AccountsContextV1 = {
  env: RuntimeEnv;
  session: Session;
  graph: AccountsGraphPortV1;
  /** The Contas app exists and its key can be read. */
  connected: boolean;
  /** The same person on the groups: the Secretaria's members, leaving a group, and the lock. */
  groups: ContextV1;
  store: AccountsStorePortV1 | null;
};
export function accountsContextV1(
  env: RuntimeEnv,
  session: Session,
  lock: LockContextV1,
): AccountsContextV1 {
  const identity = accountsIdentityV1(env);
  return {
    env,
    session,
    graph: graphAccountsPortV1(env, identity),
    connected: identity !== null,
    groups: groupsContextV1(env, session, lock),
    store: accountsStoreV1(env),
  };
}

export const roleOfGroupV1 = (env: RuntimeEnv, groupId: string) =>
  roleGroupsV1(env).find(([roleGroupId]) => sameIdV1(roleGroupId, groupId))?.[1] ?? null;

export type TitleRuleV1 = GroupRuleV1 & { groupId: string };
/** The rules of the flow "Grupos por Cargo" that put whoever has a job title in a group. */
export async function titleRulesV1(env: RuntimeEnv): Promise<TitleRuleV1[]> {
  const rules = (await rulesPortV1(env)?.rules()) ?? [];
  return rules.flatMap((rule) =>
    rule.active && rule.action === 'ADICIONAR' && rule.cargoKey !== '' && rule.groupId
      ? [{ ...rule, groupId: rule.groupId.toLowerCase() }]
      : [],
  );
}

/** The groups of the Centro: the ones that give a role, by the name the rules know, and the ones made
 * here. */
export async function accountGroupsV1(
  { env, groups }: AccountsContextV1,
  rules: readonly TitleRuleV1[],
): Promise<AccountGroupV1[]> {
  const managed = (await groups.store?.managedGroups()) ?? [];
  return [
    ...roleGroupsV1(env).map(([id, role]) => ({
      id: id.toLowerCase(),
      name: rules.find((rule) => sameIdV1(rule.groupId, id))?.groupName ?? role,
      role,
    })),
    ...managed.map(({ id, name }) => ({ id: id.toLowerCase(), name, role: null })),
  ];
}

/** Writes one line of history; a failure to write it is logged and does not undo the change. */
export async function recordAccountV1(
  context: AccountsContextV1,
  change: Omit<AccountChangeRecordV1, 'actorOid' | 'actorName' | 'correlationId'>,
): Promise<void> {
  try {
    await context.store?.record({
      ...change,
      actorOid: context.session.oid,
      actorName: context.session.name,
      correlationId: context.groups.correlationId,
    });
  } catch (error) {
    console.error(
      JSON.stringify({
        event: 'accounts_history_write_failed',
        action: change.action,
        correlationId: context.groups.correlationId,
        message: error instanceof Error ? error.name : 'unknown',
      }),
    );
  }
}
