import type {
  AccountLicenceV1,
  AccountMethodKindV1,
  AccountMethodV1,
  DeletedAccountV1,
} from '../../../shared/platform-accounts-v1';
import { graphCredentials, TechnicalCredentialError } from '../../auth/technical-identity';
import type { RuntimeEnv } from '../../env';
import { getGraphToken, GraphError, graphRequest } from '../../graph/client';
import { allPagesV1, statusOfV1, type PageV1 } from '../groups/groups-graph-v1';

/** An account as Entra has it, before the Centro says what may be done with it. */
export type EntraAccountV1 = {
  id: string;
  name: string;
  email: string;
  jobTitle: string | null;
  department: string | null;
  enabled: boolean;
  licensed: boolean;
};
/** What an account belongs to (ids in lower case), and whether any of it is a directory role. */
export type AccountPlacesV1 = { ids: ReadonlySet<string>; admin: boolean };
export type EntraMethodV1 = AccountMethodV1 & { id: string };
type NewAccountV1 = {
  name: string;
  email: string;
  jobTitle: string | null;
  department: string | null;
  password: string;
  mustChange: boolean;
};

const CLIENT_ID_V1 = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

/**
 * The Contas app in the place of the Graph Backend, so its token, its A/B slots and its failures
 * are handled by the same client (which keeps each app's token apart). Null until the app exists.
 */
export function accountsIdentityV1(env: RuntimeEnv): RuntimeEnv | null {
  const clientId = env.CONTAS_CLIENT_ID?.trim();
  if (!clientId && !env.CONTAS_CREDENTIAL_A && !env.CONTAS_CREDENTIAL_B) return null;
  const identity: RuntimeEnv = {
    ...env,
    GRAPH_CLIENT_ID: clientId ?? '',
    GRAPH_CREDENTIAL_A: env.CONTAS_CREDENTIAL_A,
    GRAPH_CREDENTIAL_B: env.CONTAS_CREDENTIAL_B,
  };
  try {
    if (!CLIENT_ID_V1.test(identity.GRAPH_CLIENT_ID)) throw new Error('client id');
    graphCredentials(identity);
    return identity;
  } catch (error) {
    // Something was set and cannot be used: said in the log, never with its content.
    const slots = error instanceof TechnicalCredentialError ? error.slots : [];
    console.error(JSON.stringify({ event: 'accounts_identity_invalid', slots }));
    return null;
  }
}

/** What the module asks of Entra: reads with the Graph Backend app, changes with the Contas app. */
export type AccountsGraphPortV1 = {
  accounts(): Promise<EntraAccountV1[]>;
  /** The account, or null when Entra has none with this id. */
  account(id: string): Promise<EntraAccountV1 | null>;
  /** Where each account belongs; one that Entra no longer has is left out. */
  places(ids: readonly string[]): Promise<ReadonlyMap<string, AccountPlacesV1>>;
  deleted(): Promise<DeletedAccountV1[]>;
  create(account: NewAccountV1): Promise<EntraAccountV1>;
  assignLicence(id: string, licence: AccountLicenceV1): Promise<void>;
  update(id: string, fields: object): Promise<void>;
  remove(id: string): Promise<void>;
  restore(id: string): Promise<void>;
  endSessions(id: string): Promise<void>;
  methods(id: string): Promise<EntraMethodV1[]>;
  /** What each account has registered; one Microsoft did not answer for is left out. */
  methodKinds(ids: readonly string[]): Promise<Record<string, AccountMethodKindV1[]>>;
  /** False when Microsoft keeps the method: for now, as the person's default one, or from this app. */
  removeMethod(id: string, method: EntraMethodV1): Promise<boolean>;
};

const FIELDS_V1 =
  'id,displayName,userPrincipalName,jobTitle,department,accountEnabled,assignedLicenses';
type GraphAccountV1 = {
  id: string;
  displayName?: string | null;
  userPrincipalName?: string | null;
  jobTitle?: string | null;
  department?: string | null;
  accountEnabled?: boolean | null;
  assignedLicenses?: unknown[] | null;
  deletedDateTime?: string | null;
};
const textV1 = (value: string | null | undefined) => value?.trim() || null;
const accountFromGraphV1 = (user: GraphAccountV1): EntraAccountV1 => ({
  id: user.id.toLowerCase(),
  name: textV1(user.displayName) ?? user.userPrincipalName ?? '',
  email: user.userPrincipalName ?? '',
  jobTitle: textV1(user.jobTitle),
  department: textV1(user.department),
  enabled: user.accountEnabled === true,
  licensed: (user.assignedLicenses?.length ?? 0) > 0,
});

/** The first name and the rest, as the address book shows them (64 characters each). */
export function nameFieldsV1(name: string) {
  const [first = '', ...rest] = name.split(/\s+/u);
  return {
    displayName: name,
    givenName: first.slice(0, 64) || null,
    surname: rest.join(' ').slice(0, 64) || null,
  };
}

type GraphPlaceV1 = { '@odata.type'?: string; id: string };
const PLACES_OF_A_PERSON_V1 = new Set<string | undefined>([
  '#microsoft.graph.group',
  '#microsoft.graph.administrativeUnit',
]);
/** Without a permission on roles they come with their type and id only, which is enough here. What
 * Entra does not call a group or an administrative unit is taken for a role. */
const placesFromGraphV1 = (items: readonly GraphPlaceV1[]): AccountPlacesV1 => ({
  ids: new Set(items.map(({ id }) => id.toLowerCase())),
  admin: items.some((item) => !PLACES_OF_A_PERSON_V1.has(item['@odata.type'])),
});
/** Transitive, so a role held through a group counts. */
const placesPathV1 = (id: string) => `/users/${id}/transitiveMemberOf?$select=id&$top=999`;
/** What one JSON batch of Graph takes. */
const BATCH_V1 = 20;
type BatchAnswerV1<T> = { id: string; status: number; body?: T };
/** The same read for every account, 20 a batch, each with the status it was answered with. */
async function eachAccountV1<T>(
  send: (body: object) => Promise<{ responses: BatchAnswerV1<T>[] }>,
  ids: readonly string[],
  url: (id: string) => string,
): Promise<BatchAnswerV1<T>[]> {
  const batches = Array.from({ length: Math.ceil(ids.length / BATCH_V1) }, (_, index) =>
    ids.slice(index * BATCH_V1, (index + 1) * BATCH_V1),
  );
  const answers = await Promise.all(
    batches.map((batch) =>
      send({ requests: batch.map((id) => ({ id, method: 'GET', url: url(id) })) }),
    ),
  );
  return answers.flatMap(({ responses }) => responses);
}

const METHODS_V1: Readonly<Record<string, readonly [AccountMethodKindV1, path?: string]>> = {
  '#microsoft.graph.phoneAuthenticationMethod': ['phone', 'phoneMethods'],
  '#microsoft.graph.microsoftAuthenticatorAuthenticationMethod': [
    'authenticator',
    'microsoftAuthenticatorMethods',
  ],
  '#microsoft.graph.softwareOathAuthenticationMethod': ['code-app', 'softwareOathMethods'],
  '#microsoft.graph.emailAuthenticationMethod': ['email'],
  '#microsoft.graph.fido2AuthenticationMethod': ['passkey', 'fido2Methods'],
  '#microsoft.graph.windowsHelloForBusinessAuthenticationMethod': ['windows'],
};
const PASSWORD_METHOD_V1 = '#microsoft.graph.passwordAuthenticationMethod';
type GraphMethodV1 = { '@odata.type'?: string; id: string; phoneNumber?: string | null };
const methodsPathV1 = (id: string) => `/users/${id}/authentication/methods`;
const kindOfV1 = (method: GraphMethodV1): AccountMethodKindV1 =>
  METHODS_V1[method['@odata.type'] ?? '']?.[0] ?? 'other';
/** Everybody has a password: it is not one of the ways told. */
const registeredV1 = (page: PageV1<GraphMethodV1>) =>
  page.value.filter((method) => method['@odata.type'] !== PASSWORD_METHOD_V1);

/** The public ids of Office 365 A1 (Microsoft's list of product names and service plans). */
const LICENCE_SKUS_V1: Readonly<Record<AccountLicenceV1, string>> = {
  faculty: '94763226-9b3c-4e75-a931-5c89701abe66',
  student: '314c4481-f395-4525-be8b-2ec4bb1e9d91',
};
/** A new account takes a moment to reach the service that gives licences. */
const LICENCE_WAITS_MS_V1 = [0, 1500, 4000];

/**
 * The app's token, which the client keeps for the request that follows. Microsoft answers 400 for an
 * app it does not know or that was turned off: told apart here, because the 400 of a request means
 * something else to whoever made it (an e-mail it does not take, a method it does not let go).
 */
async function requireTokenV1(changes: RuntimeEnv): Promise<void> {
  try {
    await getGraphToken(changes);
  } catch (error) {
    throw error instanceof GraphError && error.status === 400
      ? new GraphError(401, error.correlationId)
      : error;
  }
}

/** `changes`: the Contas app; without it the port only reads. */
export function graphAccountsPortV1(
  env: RuntimeEnv,
  changes: RuntimeEnv | null,
): AccountsGraphPortV1 {
  const change = async <T>(
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    path: string,
    body?: unknown,
  ): Promise<T> => {
    if (!changes) throw new Error('Contas is not connected');
    await requireTokenV1(changes);
    return (await graphRequest<T>({ env: changes, method, path, body })).data;
  };

  return {
    async accounts() {
      const users = await allPagesV1<GraphAccountV1>(env, `/users?$select=${FIELDS_V1}&$top=999`);
      return users.map(accountFromGraphV1);
    },
    async account(id) {
      try {
        const { data } = await graphRequest<GraphAccountV1>({
          env,
          path: `/users/${id}?$select=${FIELDS_V1}`,
        });
        return accountFromGraphV1(data);
      } catch (error) {
        if (statusOfV1(error) === 404) return null;
        throw error;
      }
    },
    // shortcut: every account of the list is asked at once, 20 a batch; with hundreds of them, ask
    // only for the ones on screen.
    async places(ids) {
      const found = new Map<string, AccountPlacesV1>();
      const again: string[] = [];
      const answers = await eachAccountV1<PageV1<GraphPlaceV1>>(
        async (body) =>
          (
            await graphRequest<{ responses: BatchAnswerV1<PageV1<GraphPlaceV1>>[] }>({
              env,
              method: 'POST',
              path: '/$batch',
              body,
            })
          ).data,
        ids,
        placesPathV1,
      );
      for (const { id, status, body } of answers)
        if (status === 200 && body && !body['@odata.nextLink'])
          found.set(id, placesFromGraphV1(body.value));
        // 404: deleted a moment ago, while the list of accounts still brings it.
        else if (status !== 404) again.push(id);
      // One the batch refused, or cut short, is asked by itself, with the retries of any request.
      for (const id of again)
        found.set(id, placesFromGraphV1(await allPagesV1<GraphPlaceV1>(env, placesPathV1(id))));
      return found;
    },
    async deleted() {
      const users = await allPagesV1<GraphAccountV1>(
        env,
        '/directory/deletedItems/microsoft.graph.user?$select=id,displayName,userPrincipalName,jobTitle,deletedDateTime&$top=999',
      );
      return users.map((user) => {
        const { id, name, email, jobTitle } = accountFromGraphV1(user);
        // Entra puts the account's id before the sign-in name of a deleted one.
        const prefix = [id, id.replaceAll('-', '')].find((text) =>
          email.toLowerCase().startsWith(text),
        );
        return {
          id,
          name,
          email: email.slice(prefix?.length ?? 0),
          jobTitle,
          deletedAt: user.deletedDateTime ?? '',
        };
      });
    },
    async create({ name, email, jobTitle, department, password, mustChange }) {
      const given = Object.entries({ ...nameFieldsV1(name), jobTitle, department }).filter(
        ([, value]) => value !== null,
      );
      const created = await change<GraphAccountV1>('POST', '/users', {
        accountEnabled: true,
        ...Object.fromEntries(given),
        userPrincipalName: email,
        mailNickname: email.split('@')[0],
        // A licence is only given to an account with a country.
        usageLocation: 'BR',
        passwordProfile: { password, forceChangePasswordNextSignIn: mustChange },
      });
      return {
        id: created.id.toLowerCase(),
        name,
        email,
        jobTitle,
        department,
        enabled: true,
        licensed: false,
      };
    },
    async assignLicence(id, licence) {
      for (const [attempt, wait] of LICENCE_WAITS_MS_V1.entries()) {
        if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
        try {
          await change('POST', `/users/${id}/assignLicense`, {
            addLicenses: [{ skuId: LICENCE_SKUS_V1[licence], disabledPlans: [] }],
            removeLicenses: [],
          });
          return;
        } catch (error) {
          if (statusOfV1(error) !== 404 || attempt === LICENCE_WAITS_MS_V1.length - 1) throw error;
        }
      }
    },
    update: (id, fields) => change('PATCH', `/users/${id}`, fields),
    remove: (id) => change('DELETE', `/users/${id}`),
    restore: (id) => change('POST', `/directory/deletedItems/${id}/restore`),
    endSessions: (id) => change('POST', `/users/${id}/revokeSignInSessions`),
    async methods(id) {
      const page = await change<PageV1<GraphMethodV1>>('GET', methodsPathV1(id));
      return registeredV1(page).map((method) => ({
        id: method.id,
        kind: kindOfV1(method),
        ending: /(\d{2})\D*$/u.exec(method.phoneNumber ?? '')?.[1] ?? null,
      }));
    },
    async methodKinds(ids) {
      const answers = await eachAccountV1<PageV1<GraphMethodV1>>(
        (body) => change('POST', '/$batch', body),
        ids,
        methodsPathV1,
      );
      return Object.fromEntries(
        answers.flatMap(({ id, status, body }) =>
          status === 200 && body ? [[id, registeredV1(body).map(kindOfV1)]] : [],
        ),
      );
    },
    async removeMethod(id, method) {
      const path = Object.values(METHODS_V1).find(([kind]) => kind === method.kind)?.[1];
      if (!path) return false;
      try {
        await change(
          'DELETE',
          `/users/${id}/authentication/${path}/${encodeURIComponent(method.id)}`,
        );
        return true;
      } catch (error) {
        const status = statusOfV1(error);
        if (status === 404) return true;
        // Of the access keys the app may only have the permission to delete, which is new.
        if (status === 400 || (status === 403 && method.kind === 'passkey')) return false;
        throw error;
      }
    },
  };
}
