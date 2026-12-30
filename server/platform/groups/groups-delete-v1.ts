import type { GroupDeleteResultV1 } from '../../../shared/platform-groups-v1';
import { capabilitiesForSession } from '../../auth/capabilities';
import {
  exchangeNewSignInV1,
  newSignInCodeV1,
  newSignInReturnV1,
  pendingNewSignInV1,
  startNewSignInV1,
  type NewSignInKindV1,
} from '../../auth/new-sign-in-v1';
import { requireAuth } from '../../auth/session';
import type { RuntimeEnv } from '../../env';
import { GraphError } from '../../graph/client';
import { sameIdV1 } from './group-rules-graph-v1';
import { groupHasRulesV1, withRulesLockV1 } from './group-rules-v1';
import {
  groupsContextV1,
  GroupsRefusalV1,
  recordV1,
  roleGroupsV1,
  type ContextV1,
} from './groups-context-v1';

/**
 * Deleting a group created by the Centro (#1513). The Graph Backend app has no permission to delete:
 * the deletion runs once with the delegated sign-in of the person who asked, so Entra itself decides
 * (Global Administrators and the institutional account that owns the group succeed). The five role
 * groups are never deleted from here.
 */
export const GROUP_DELETE_COOKIE_V1 = '__Host-ecossistema_group_delete';
const GROUP_DELETE_SIGN_IN_V1: NewSignInKindV1 = {
  cookie: GROUP_DELETE_COOKIE_V1,
  purpose: 'group-delete',
  // `profile` brings the name the ID token check requires.
  scope: 'openid profile https://graph.microsoft.com/Group.ReadWrite.All',
  returnTo: '/#/configuracoes?grupos=',
};
type DeletedGroupV1 = { groupId: string; groupName: string };

const isRoleGroupV1 = (env: RuntimeEnv, groupId: string) =>
  roleGroupsV1(env).some(([roleGroupId]) => sameIdV1(roleGroupId, groupId));

/** The institutional account and the Global Administrators; any failure to tell means no. */
export async function canDeleteGroupsV1(context: ContextV1): Promise<boolean> {
  const { env, session, graph } = context;
  if (sameIdV1(session.oid, env.GROUPS_OWNER_ID)) return true;
  if (!env.GLOBAL_ADMIN_ROLE_ID) return false;
  return graph.holdsDirectoryRole(session.oid, env.GLOBAL_ADMIN_ROLE_ID).catch(() => false);
}

/** Checks the group and the typed name, then sends the person to Microsoft to sign in for it. */
export async function startGroupDeleteV1(
  context: ContextV1,
  input: { groupId: string; confirmName: string },
): Promise<{ authorizeUrl: string; cookie: string }> {
  const { env, session, graph, store } = context;
  if (isRoleGroupV1(env, input.groupId)) throw new GroupsRefusalV1('delete-not-allowed', 403);
  const managed = (await store?.managedGroups())?.find((group) =>
    sameIdV1(group.id, input.groupId),
  );
  if (!managed) throw new GroupsRefusalV1('not-allowed', 403);
  if (!(await canDeleteGroupsV1(context))) throw new GroupsRefusalV1('delete-not-allowed', 403);
  // The flow would keep trying to add people to a group that no longer exists.
  if (await groupHasRulesV1(context, input.groupId))
    throw new GroupsRefusalV1('group-has-rules', 409);
  const name = (await graph.group(input.groupId))?.name || managed.name;
  if (input.confirmName.trim() !== name.trim()) throw new GroupsRefusalV1('name-mismatch', 400);

  return startNewSignInV1(env, session, GROUP_DELETE_SIGN_IN_V1, {
    groupId: input.groupId,
    groupName: name,
  } satisfies DeletedGroupV1);
}

const finishV1 = (result: GroupDeleteResultV1, stage?: string) => {
  if (stage) console.error(JSON.stringify({ event: 'groups_delete_stopped', result, stage }));
  return newSignInReturnV1(GROUP_DELETE_SIGN_IN_V1, result);
};

/**
 * The way back from Microsoft for a deletion; null when this callback is an ordinary sign-in (no
 * deletion in progress, or another state). The delegated token is used once and never kept.
 */
export async function handleGroupDeleteCallbackV1(
  request: Request,
  env: RuntimeEnv,
  url: URL,
  now = Math.floor(Date.now() / 1000),
): Promise<Response | null> {
  const transaction = await pendingNewSignInV1<DeletedGroupV1>(
    request,
    env,
    url,
    GROUP_DELETE_SIGN_IN_V1,
  );
  if (!transaction) return null;
  const answer = newSignInCodeV1(transaction, url, now);
  if ('ended' in answer) return finishV1(answer.ended, answer.stage);

  let context: ContextV1;
  try {
    const session = await requireAuth(request, env);
    if (
      !sameIdV1(session.oid, transaction.oid) ||
      !capabilitiesForSession(session).includes('platform.groups.manage')
    )
      return finishV1('recusado', 'session');
    context = groupsContextV1(env, session, { approved: false, later: () => undefined });
  } catch {
    return finishV1('falhou', 'session');
  }
  // The request's connections end with it.
  try {
    if (isRoleGroupV1(env, transaction.groupId)) return finishV1('recusado', 'role-group');
    const managed = await context.store
      ?.managedGroups()
      .then((groups) => groups.some((group) => sameIdV1(group.id, transaction.groupId)))
      .catch(() => false);
    if (!managed) return finishV1('falhou', 'not-managed');
    const change = { groupId: transaction.groupId, groupName: transaction.groupName, target: null };

    let accessToken: string;
    try {
      const signIn = await exchangeNewSignInV1(env, transaction, answer.code);
      // The sign-in for the deletion is the person signed in to the Centro, not another account.
      if (!sameIdV1(signIn.claims.oid, transaction.oid)) {
        await recordV1(context, { action: 'delete-group', ...change, outcome: 'failed' });
        return finishV1('recusado', 'other-account');
      }
      accessToken = signIn.accessToken;
    } catch (cause) {
      await recordV1(context, { action: 'delete-group', ...change, outcome: 'failed' });
      return finishV1('falhou', `token:${cause instanceof Error ? cause.name : 'unknown'}`);
    }
    // Under the rules lock, so no rule is saved for the group between this check and the deletion.
    return await withRulesLockV1(context, () =>
      deleteUnlessRulesV1(context, transaction, accessToken),
    ).catch(() => finishV1('falhou', 'rules-lock'));
  } finally {
    await context.store?.close();
  }
}

async function deleteUnlessRulesV1(
  context: ContextV1,
  transaction: DeletedGroupV1,
  accessToken: string,
): Promise<Response> {
  // A rule may have been saved for the group during the sign-in.
  const hasRules = await groupHasRulesV1(context, transaction.groupId).catch(() => null);
  if (hasRules === null) return finishV1('falhou', 'rules-read');
  if (hasRules) return finishV1('com-regras', 'rules');
  const change = { groupId: transaction.groupId, groupName: transaction.groupName, target: null };
  try {
    const result = await context.graph.deleteGroupAs(transaction.groupId, accessToken);
    await context.store?.removeManagedGroup(transaction.groupId).catch((cause: unknown) =>
      console.error(
        JSON.stringify({
          event: 'groups_delete_unrecorded',
          groupId: transaction.groupId,
          message: cause instanceof Error ? cause.name : 'unknown',
        }),
      ),
    );
    await recordV1(context, {
      action: 'delete-group',
      ...change,
      outcome: result === 'deleted' ? 'done' : 'unchanged',
    });
    console.log(JSON.stringify({ event: 'groups_changed', operation: 'delete-group' }));
    return finishV1('excluido');
  } catch (cause) {
    await recordV1(context, { action: 'delete-group', ...change, outcome: 'failed' });
    const refused = cause instanceof GraphError && (cause.status === 403 || cause.status === 401);
    return finishV1(refused ? 'recusado' : 'falhou', 'graph');
  }
}
