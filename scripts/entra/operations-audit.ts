import process from 'node:process';
import { pathToFileURL } from 'node:url';
import {
  ENTRA_TARGETS_V1,
  ENTRA_UUID_V1 as UUID,
  graphGetJsonV1,
  graphReadUrlV1,
  type EntraTargetV1,
} from './graph-read-url-v1.ts';

type GraphFetcher = typeof fetch;

type KeyCredential = {
  keyId?: string;
  type?: string;
  usage?: string;
  displayName?: string | null;
  startDateTime?: string | null;
  endDateTime?: string | null;
  customKeyIdentifier?: string | null;
};

type PasswordCredential = {
  keyId?: string;
  displayName?: string | null;
  startDateTime?: string | null;
  endDateTime?: string | null;
};

type ApplicationResponse = {
  id?: string;
  appId?: string;
  displayName?: string;
  signInAudience?: string;
  web?: { redirectUris?: string[] };
  spa?: { redirectUris?: string[] };
  publicClient?: { redirectUris?: string[] };
  keyCredentials?: KeyCredential[];
  passwordCredentials?: PasswordCredential[];
};

type ServicePrincipalResponse = {
  id?: string;
  appId?: string;
  displayName?: string;
  accountEnabled?: boolean;
  servicePrincipalType?: string;
};

type AppRoleAssignmentResponse = {
  id?: string;
  appRoleId?: string;
  resourceId?: string;
  createdDateTime?: string | null;
};

type Collection<T> = { value?: T[]; '@odata.nextLink'?: string };
type PermissionGrantResponse = { consentType?: string; scope?: string; resourceId?: string };

/** Delegated consents of an app, without who they are for; null when they could not be read. */
export type EntraDelegatedGrants = Array<{
  allPrincipals: boolean;
  /** The scopes are names of Microsoft Graph's API, not of another one (#1530 T2). */
  graphResource: boolean;
  scopes: string[];
}> | null;

/** Permissions past the first page would escape the baseline: fail closed instead. */
function singlePage<T>(collection: Collection<T>, stage: string): T[] {
  if (collection['@odata.nextLink']) throw new EntraOperationsAuditError(`${stage}-paged`);
  return collection.value ?? [];
}

export type EntraApplicationAudit = {
  id: string;
  appId: string;
  displayName: string;
  signInAudience: string | null;
  redirectUris: {
    web: string[];
    spa: string[];
    publicClient: string[];
  };
  keyCredentials: Array<{
    keyId: string | null;
    type: string | null;
    usage: string | null;
    displayName: string | null;
    startDateTime: string | null;
    endDateTime: string | null;
    customKeyIdentifier: string | null;
  }>;
  passwordCredentials: Array<{
    keyId: string | null;
    displayName: string | null;
    startDateTime: string | null;
    endDateTime: string | null;
  }>;
  servicePrincipal: {
    id: string;
    appId: string;
    displayName: string;
    accountEnabled: boolean | null;
    servicePrincipalType: string | null;
    appRoleAssignments: Array<{
      id: string;
      appRoleId: string;
      resourceId: string;
      createdDateTime: string | null;
    }>;
    delegatedGrants: EntraDelegatedGrants;
    /** Ids of the directory roles it holds, asked only of Contas; null when they could not be read. */
    directoryRoles?: string[] | null;
  } | null;
};

export type EntraDriftFinding = {
  severity: 'warning' | 'critical';
  application: EntraTargetV1 | 'operations' | 'sharepoint';
  code: string;
};

export type EntraDriftAudit = {
  status: 'ok' | 'warning' | 'critical';
  findings: EntraDriftFinding[];
};

export type EntraOperationsIdentityAudit = {
  id: string;
  appId: string;
  displayName: string;
  accountEnabled: boolean | null;
  servicePrincipalType: string | null;
  appRoleAssignments: Array<{
    id: string;
    appRoleId: string;
    resourceId: string;
    createdDateTime: string | null;
  }>;
  delegatedGrants: EntraDelegatedGrants;
};

export type EntraSharePointAudit = {
  enabled: boolean;
  status: 'disabled' | 'ok';
  siteId?: string;
  displayName?: string | null;
  webUrl?: string | null;
  visibleListCount?: number;
  isolationProbe: 'not-run' | 'denied';
};

export type EntraOperationsAudit = {
  generatedAt: string;
  applications: {
    web: EntraApplicationAudit;
    graph: EntraApplicationAudit;
    /** Null while the Contas app does not exist (#1744). */
    contas: EntraApplicationAudit | null;
  };
  operationsIdentity: EntraOperationsIdentityAudit;
  sharePoint: EntraSharePointAudit;
  drift: EntraDriftAudit;
};

export class EntraOperationsAuditError extends Error {
  readonly stage: string;
  readonly status?: number;

  constructor(stage: string, status?: number) {
    super(
      status
        ? `Entra operations audit failed at ${stage} (${status})`
        : `Entra operations audit failed at ${stage}`,
    );
    this.name = 'EntraOperationsAuditError';
    this.stage = stage;
    this.status = status;
  }
}

const EXPECTED_APPLICATIONS = {
  web: {
    ...ENTRA_TARGETS_V1.web,
    signInAudience: 'AzureADMyOrg',
    redirectUris: {
      // The Centro, and the Portal do Professor at its own address: the same site.
      web: [
        'https://admin.escolaieda.com/auth/callback',
        'https://pro.escolaieda.com/auth/callback',
      ],
      spa: [],
      publicClient: [],
    },
  },
  graph: {
    ...ENTRA_TARGETS_V1.graph,
    signInAudience: 'AzureADMyOrg',
    redirectUris: {
      web: [],
      spa: [],
      publicClient: [],
    },
  },
  contas: {
    ...ENTRA_TARGETS_V1.contas,
    signInAudience: 'AzureADMyOrg',
    redirectUris: {
      web: [],
      spa: [],
      publicClient: [],
    },
  },
} as const;

const EXPECTED_OPERATIONS_DISPLAY_NAME = 'Ecossistema Operations - GitHub OIDC';
const APPLICATION_READ_ALL_ROLE_ID = '9a5d68dd-52b0-4cc2-bd40-abcf44ac3a30';
const SITES_SELECTED_ROLE_ID = '883ea226-0bf2-4a8f-9f9d-92c9162a727d';
const MICROSOFT_GRAPH_APP_ID = '00000003-0000-0000-c000-000000000000';
/** Lets Operations read the delegated consents below (#1530 T2); nothing else. */
const DELEGATED_GRANT_READ_ROLE_ID = '81b4724a-58aa-41c1-8a55-84ef97466587';

/**
 * The delegated scopes each app may hold (#1530 T2). The Web app signs everyone in; only the
 * accounts that delete groups from the Centro consented, for themselves, to Group.ReadWrite.All.
 * A consent for the whole organization beyond sign-in, or any scope outside these, is critical.
 */
const SIGN_IN_SCOPES = ['openid', 'profile', 'email', 'offline_access', 'User.Read'];
const EXPECTED_DELEGATED_SCOPES: Record<
  EntraTargetV1 | 'operations',
  { allPrincipals: ReadonlySet<string>; principal: ReadonlySet<string> }
> = {
  web: {
    allPrincipals: new Set(SIGN_IN_SCOPES),
    principal: new Set([...SIGN_IN_SCOPES, 'Group.ReadWrite.All']),
  },
  graph: { allPrincipals: new Set(), principal: new Set() },
  contas: { allPrincipals: new Set(), principal: new Set() },
  operations: { allPrincipals: new Set(['User.Read']), principal: new Set() },
};

const EXPECTED_SHAREPOINT_SITE_ID =
  'eduieda.sharepoint.com,d8cb46fa-e401-40a9-9f81-876d59e8cbb0,89a47a04-34fa-4877-8a3c-00d35d246c56';
const SHAREPOINT_ISOLATION_PROBE_SITE_ID =
  'eduieda.sharepoint.com,bc1489eb-2358-475f-a3b6-674e42eb7e53,f3e8239e-3ed7-4eb1-8774-e14743bc0d45';

/**
 * The exact Microsoft Graph application permissions each app may hold (#1513). The Web app signs
 * people in with delegated scopes only; the Graph Backend reads the selected SharePoint sites and
 * lists, the users, and manages the members of the Centro's groups; Contas changes the accounts
 * (#1744, docs/infra/CONTAS.md) and only deletes ways to sign in, never registers one. Any other one
 * is critical drift; a missing one breaks a module and is critical too.
 */
const EXPECTED_APPLICATION_ROLES: Record<EntraTargetV1, ReadonlySet<string>> = {
  web: new Set(),
  graph: new Set([
    '883ea226-0bf2-4a8f-9f9d-92c9162a727d', // Sites.Selected
    '23c5a9bd-d900-4ecf-be26-a0689755d9e5', // Lists.SelectedOperations.Selected
    'df021288-bdef-4463-88db-98f22de89214', // User.Read.All
    'bf7b1a76-6e77-406b-b258-bf5c7720e98f', // Group.Create
    'dbaae8cf-10b5-4b86-a4a1-f871c94c6695', // GroupMember.ReadWrite.All
  ]),
  contas: new Set([
    '741f803b-c850-494e-b5df-cde7c675a1ca', // User.ReadWrite.All
    'eccc023d-eccf-4e7b-9683-8813ab36cecc', // User.DeleteRestore.All
    'cc117bb9-00cf-4eb8-b580-ea2a878fe8f7', // User-PasswordProfile.ReadWrite.All
    '77f3a031-c388-4f99-b373-dc68676a979e', // User.RevokeSessions.All
    '38d9df27-64da-44fd-b7c5-a6fbac20248f', // UserAuthenticationMethod.Read.All
    '59f17651-8b6c-494e-a269-4ac582fbbca0', // UserAuthMethod-Phone.Delete.All
    'ae494ca6-9612-417a-972a-ef52efaf2de3', // UserAuthMethod-MicrosoftAuthApp.Delete.All
    'e5676e10-1a16-452b-ad10-71f54b755852', // UserAuthMethod-SoftwareOATH.Delete.All
    '9563fbd0-03a7-466e-8042-63d668b7d1a3', // UserAuthMethod-Passkey.Delete.All
  ]),
};

const BROAD_APPLICATION_PERMISSIONS = new Set([
  '7ab1d382-f21e-4acd-a863-ba3e13f7da61', // Directory.Read.All
  '332a536c-c7ef-4017-ab91-336970924f0d', // Sites.Read.All
  '9492366f-7969-46a4-8d15-ed1a20078fff', // Sites.ReadWrite.All
  'a82116e5-55eb-4c41-a434-62fe8a61c773', // Sites.FullControl.All
  '0c0bf378-bf22-4481-8f81-9e89a9b4960a', // Sites.Manage.All
  '01d4889c-1287-42c6-ac1f-5d1e02578ef6', // Files.Read.All
  '75359482-378d-4052-8f01-80520e7db3cd', // Files.ReadWrite.All
]);

function sorted(values: readonly string[]): string[] {
  return [...values].sort((left, right) => left.localeCompare(right));
}

function sameStrings(left: readonly string[], right: readonly string[]): boolean {
  return JSON.stringify(sorted(left)) === JSON.stringify(sorted(right));
}

type AddDriftFinding = (
  application: EntraDriftFinding['application'],
  severity: EntraDriftFinding['severity'],
  code: string,
) => void;

/** Identity, audience, redirect URIs, service principal, credentials and broad permissions. */
function applicationDrift(
  label: EntraTargetV1,
  actual: EntraApplicationAudit,
  now: Date,
  add: AddDriftFinding,
): void {
  const expected = EXPECTED_APPLICATIONS[label];

  if (expected.appId !== null && actual.appId !== expected.appId)
    add(label, 'critical', 'app-id-mismatch');
  if (actual.displayName !== expected.displayName) add(label, 'warning', 'display-name-drift');
  if (actual.signInAudience !== expected.signInAudience)
    add(label, 'critical', 'sign-in-audience-drift');

  for (const surface of ['web', 'spa', 'publicClient'] as const) {
    if (!sameStrings(actual.redirectUris[surface], expected.redirectUris[surface]))
      add(label, 'critical', `redirect-uri-${surface}-drift`);
  }

  if (!actual.servicePrincipal) add(label, 'critical', 'service-principal-missing');
  else if (actual.servicePrincipal.accountEnabled === false)
    add(label, 'critical', 'service-principal-disabled');

  if (actual.passwordCredentials.length > 0) add(label, 'warning', 'password-credential-present');
  if (actual.keyCredentials.length === 0) add(label, 'critical', 'certificate-credential-missing');

  certificateDrift(label, actual, now, add);

  if (actual.servicePrincipal) {
    permissionDrift(label, actual.servicePrincipal, add);
    delegatedDrift(label, actual.servicePrincipal.delegatedGrants, add);
    if (actual.servicePrincipal.directoryRoles !== undefined)
      directoryRoleDrift(label, actual.servicePrincipal.directoryRoles, add);
  }
}

/** User Administrator in this directory, which Microsoft asks for to change a password. Operations sees
 * only the id of a role, and not its name. */
const CONTAS_DIRECTORY_ROLE_ID = '8449a52b-be31-4b9d-94eb-fe255d9aa4c9';
/** That directory role, and no other. */
function directoryRoleDrift(
  label: EntraTargetV1,
  roles: readonly string[] | null,
  add: AddDriftFinding,
): void {
  if (roles === null) {
    add(label, 'warning', 'directory-roles-unreadable');
    return;
  }
  if (!roles.includes(CONTAS_DIRECTORY_ROLE_ID)) add(label, 'critical', 'directory-role-missing');
  if (roles.some((id) => id !== CONTAS_DIRECTORY_ROLE_ID))
    add(label, 'critical', 'unexpected-directory-role');
}

/** Delegated consents against the app's baseline; unreadable ones are a warning. */
function delegatedDrift(
  label: EntraTargetV1 | 'operations',
  grants: EntraDelegatedGrants,
  add: AddDriftFinding,
): void {
  if (grants === null) {
    add(label, 'warning', 'delegated-grants-unreadable');
    return;
  }
  const expected = EXPECTED_DELEGATED_SCOPES[label];
  for (const grant of grants) {
    // A scope name means something only for its API: a consent to another API is never expected.
    if (!grant.graphResource) {
      add(label, 'critical', 'unexpected-delegated-resource');
      continue;
    }
    const allowed = grant.allPrincipals ? expected.allPrincipals : expected.principal;
    if (grant.scopes.some((scope) => !allowed.has(scope)))
      add(
        label,
        'critical',
        grant.allPrincipals ? 'unexpected-organization-consent' : 'unexpected-delegated-scope',
      );
  }
}

/** Application permissions against the exact baseline of the app. */
function permissionDrift(
  label: EntraTargetV1,
  servicePrincipal: NonNullable<EntraApplicationAudit['servicePrincipal']>,
  add: AddDriftFinding,
): void {
  const expected = EXPECTED_APPLICATION_ROLES[label];
  const granted = new Set(
    servicePrincipal.appRoleAssignments.map((assignment) => assignment.appRoleId),
  );
  for (const roleId of granted) {
    if (BROAD_APPLICATION_PERMISSIONS.has(roleId))
      add(label, 'warning', 'broad-application-permission-present');
    if (!expected.has(roleId)) add(label, 'critical', 'unexpected-application-permission');
  }
  for (const roleId of expected) {
    if (!granted.has(roleId)) add(label, 'critical', 'expected-application-permission-missing');
  }
}

/** Certificates already expired, expiring within 45 days, or with an unreadable date. */
function certificateDrift(
  label: EntraTargetV1,
  actual: EntraApplicationAudit,
  now: Date,
  add: AddDriftFinding,
): void {
  for (const credential of actual.keyCredentials) {
    if (!credential.endDateTime) continue;
    const remaining = new Date(credential.endDateTime).getTime() - now.getTime();
    if (!Number.isFinite(remaining)) {
      add(label, 'warning', 'certificate-expiry-invalid');
      continue;
    }
    if (remaining <= 0) add(label, 'critical', 'certificate-expired');
    else if (remaining <= 45 * 24 * 60 * 60 * 1000)
      add(label, 'warning', 'certificate-expiring-soon');
  }
}

/** The operations identity: name, enabled, and exactly the allowed application roles. */
function operationsDrift(
  operationsIdentity: EntraOperationsIdentityAudit,
  sharePointAuditEnabled: boolean,
  add: AddDriftFinding,
): void {
  if (operationsIdentity.displayName !== EXPECTED_OPERATIONS_DISPLAY_NAME)
    add('operations', 'warning', 'display-name-drift');
  if (operationsIdentity.accountEnabled === false)
    add('operations', 'critical', 'service-principal-disabled');

  const operationsRoles = new Set(
    operationsIdentity.appRoleAssignments.map((assignment) => assignment.appRoleId),
  );
  if (!operationsRoles.has(APPLICATION_READ_ALL_ROLE_ID))
    add('operations', 'critical', 'application-read-all-missing');
  if (sharePointAuditEnabled && !operationsRoles.has(SITES_SELECTED_ROLE_ID))
    add('operations', 'critical', 'sites-selected-missing');

  const allowedOperationsRoles = new Set([
    APPLICATION_READ_ALL_ROLE_ID,
    SITES_SELECTED_ROLE_ID,
    DELEGATED_GRANT_READ_ROLE_ID,
  ]);
  for (const roleId of operationsRoles) {
    if (!allowedOperationsRoles.has(roleId))
      add('operations', 'critical', 'unexpected-application-permission');
  }
  delegatedDrift('operations', operationsIdentity.delegatedGrants, add);
}

function auditDrift(
  applications: EntraOperationsAudit['applications'],
  contasUnwatched: boolean,
  operationsIdentity: EntraOperationsIdentityAudit,
  sharePointAuditEnabled: boolean,
  now: Date,
): EntraDriftAudit {
  const findings: EntraDriftFinding[] = [];
  const add = (
    application: EntraDriftFinding['application'],
    severity: EntraDriftFinding['severity'],
    code: string,
  ) => findings.push({ application, severity, code });

  for (const label of ['web', 'graph', 'contas'] as const) {
    const application = applications[label];
    if (application) applicationDrift(label, application, now, add);
  }
  if (contasUnwatched) add('contas', 'critical', 'application-object-id-missing');
  operationsDrift(operationsIdentity, sharePointAuditEnabled, add);

  let status: 'critical' | 'warning' | 'ok';
  if (findings.some((finding) => finding.severity === 'critical')) {
    status = 'critical';
  } else if (findings.some((finding) => finding.severity === 'warning')) {
    status = 'warning';
  } else {
    status = 'ok';
  }
  return { status, findings };
}

function requiredUuid(value: string, name: string): string {
  const normalized = value.trim();
  if (!UUID.test(normalized)) throw new EntraOperationsAuditError(`invalid-${name}`);
  return normalized;
}

function graphJson<T>(
  fetcher: GraphFetcher,
  token: string,
  path: string,
  stage: string,
): Promise<T> {
  return graphGetJsonV1<T>(
    fetcher,
    token,
    path,
    stage,
    (failed, status) => new EntraOperationsAuditError(failed, status),
  );
}

async function graphStatus(
  fetcher: GraphFetcher,
  token: string,
  path: string,
  stage: string,
): Promise<number> {
  let url: string;
  try {
    url = graphReadUrlV1(path);
  } catch {
    throw new EntraOperationsAuditError(`${stage}-url`);
  }
  let response: Response;
  try {
    response = await fetcher(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      redirect: 'error',
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new EntraOperationsAuditError(`${stage}-transport`);
  }
  await response.body?.cancel().catch(() => undefined);
  return response.status;
}

/** The app's delegated consents, or null when this identity may not read them (403). */
async function readDelegatedGrants(
  fetcher: GraphFetcher,
  token: string,
  servicePrincipalId: string,
  stage: string,
  graphServicePrincipalId: string,
): Promise<EntraDelegatedGrants> {
  let grants: Collection<PermissionGrantResponse>;
  try {
    grants = await graphJson<Collection<PermissionGrantResponse>>(
      fetcher,
      token,
      `/servicePrincipals/${encodeURIComponent(servicePrincipalId)}/oauth2PermissionGrants?$select=consentType,scope,resourceId&$top=100`,
      stage,
    );
  } catch (error) {
    if (error instanceof EntraOperationsAuditError && error.status === 403) return null;
    throw error;
  }
  return singlePage(grants, stage).map((grant) => ({
    allPrincipals: grant.consentType === 'AllPrincipals',
    graphResource: grant.resourceId === graphServicePrincipalId,
    scopes: (grant.scope ?? '').split(/\s+/u).filter(Boolean),
  }));
}

/** The directory roles the app holds, or null when this identity may not read them (403). */
async function readDirectoryRoles(
  fetcher: GraphFetcher,
  token: string,
  servicePrincipalId: string,
  stage: string,
): Promise<string[] | null> {
  let places: Collection<{ '@odata.type'?: string; id?: string }>;
  try {
    places = await graphJson(
      fetcher,
      token,
      `/servicePrincipals/${encodeURIComponent(servicePrincipalId)}/memberOf`,
      stage,
    );
  } catch (error) {
    if (error instanceof EntraOperationsAuditError && error.status === 403) return null;
    throw error;
  }
  return singlePage(places, stage)
    .filter((place) => place['@odata.type'] === '#microsoft.graph.directoryRole')
    .map(({ id }) => id?.toLowerCase() ?? '');
}

/** A Contas app that exists without its object id here would escape its baseline: told by its name. */
async function isContasUnwatched(fetcher: GraphFetcher, token: string): Promise<boolean> {
  const filter = `displayName eq '${ENTRA_TARGETS_V1.contas.displayName}'`;
  const principals = await graphJson<Collection<{ id?: string }>>(
    fetcher,
    token,
    `/servicePrincipals?$filter=${encodeURIComponent(filter)}&$select=id&$top=1`,
    'contas-service-principal',
  );
  return (principals.value ?? []).length > 0;
}

function sanitizedAssignments(
  assignments: AppRoleAssignmentResponse[],
): EntraOperationsIdentityAudit['appRoleAssignments'] {
  return assignments.flatMap((assignment) =>
    assignment.id && assignment.appRoleId && assignment.resourceId
      ? [
          {
            id: assignment.id,
            appRoleId: assignment.appRoleId,
            resourceId: assignment.resourceId,
            createdDateTime: assignment.createdDateTime ?? null,
          },
        ]
      : [],
  );
}

/** Microsoft Graph's service principal in this tenant: the API the delegated scopes must be for. */
async function readGraphServicePrincipalId(fetcher: GraphFetcher, token: string): Promise<string> {
  const filter = `appId eq '${MICROSOFT_GRAPH_APP_ID}'`;
  const principals = await graphJson<Collection<{ id?: string }>>(
    fetcher,
    token,
    `/servicePrincipals?$filter=${encodeURIComponent(filter)}&$select=id&$top=2`,
    'graph-resource-service-principal',
  );
  const values = principals.value ?? [];
  if (values.length !== 1 || !values[0]?.id)
    throw new EntraOperationsAuditError('graph-resource-service-principal-invalid');
  return values[0].id;
}

async function readOperationsIdentity(
  fetcher: GraphFetcher,
  token: string,
  appId: string,
  graphServicePrincipalId: string,
): Promise<EntraOperationsIdentityAudit> {
  const select = 'id,appId,displayName,accountEnabled,servicePrincipalType';
  const filter = `appId eq '${appId.replaceAll("'", "''")}'`;
  const principals = await graphJson<Collection<ServicePrincipalResponse>>(
    fetcher,
    token,
    `/servicePrincipals?$filter=${encodeURIComponent(filter)}&$select=${encodeURIComponent(select)}&$top=2`,
    'operations-service-principal',
  );
  const values = principals.value ?? [];
  if (values.length !== 1)
    throw new EntraOperationsAuditError(
      values.length === 0
        ? 'operations-service-principal-missing'
        : 'operations-service-principal-ambiguous',
    );
  const principal = values[0]!;
  if (!principal.id || !principal.appId || !principal.displayName)
    throw new EntraOperationsAuditError('operations-service-principal-invalid');

  const [assignments, delegatedGrants] = await Promise.all([
    graphJson<Collection<AppRoleAssignmentResponse>>(
      fetcher,
      token,
      `/servicePrincipals/${encodeURIComponent(principal.id)}/appRoleAssignments?$select=id,appRoleId,resourceId,createdDateTime&$top=100`,
      'operations-app-role-assignments',
    ),
    readDelegatedGrants(
      fetcher,
      token,
      principal.id,
      'operations-delegated-grants',
      graphServicePrincipalId,
    ),
  ]);

  return {
    id: principal.id,
    appId: principal.appId,
    displayName: principal.displayName,
    accountEnabled: typeof principal.accountEnabled === 'boolean' ? principal.accountEnabled : null,
    servicePrincipalType: principal.servicePrincipalType ?? null,
    appRoleAssignments: sanitizedAssignments(
      singlePage(assignments, 'operations-app-role-assignments'),
    ),
    delegatedGrants,
  };
}

async function auditSharePoint(
  fetcher: GraphFetcher,
  token: string,
  enabled: boolean,
): Promise<EntraSharePointAudit> {
  if (!enabled) {
    return { enabled: false, status: 'disabled', isolationProbe: 'not-run' };
  }

  const select = encodeURIComponent('id,displayName,webUrl');
  const site = await graphJson<{ id?: string; displayName?: string; webUrl?: string }>(
    fetcher,
    token,
    `/sites/${encodeURIComponent(EXPECTED_SHAREPOINT_SITE_ID)}?$select=${select}`,
    'sharepoint-selected-site',
  );
  if (site.id !== EXPECTED_SHAREPOINT_SITE_ID)
    throw new EntraOperationsAuditError('sharepoint-selected-site-mismatch');

  const lists = await graphJson<Collection<{ id?: string }>>(
    fetcher,
    token,
    `/sites/${encodeURIComponent(EXPECTED_SHAREPOINT_SITE_ID)}/lists?$select=id&$top=20`,
    'sharepoint-selected-site-lists',
  );
  if (!Array.isArray(lists.value))
    throw new EntraOperationsAuditError('sharepoint-selected-site-lists-invalid');

  const isolationStatus = await graphStatus(
    fetcher,
    token,
    `/sites/${encodeURIComponent(SHAREPOINT_ISOLATION_PROBE_SITE_ID)}?$select=id`,
    'sharepoint-isolation-probe',
  );
  if (isolationStatus >= 200 && isolationStatus < 300)
    throw new EntraOperationsAuditError('sharepoint-broad-access-detected');
  if (isolationStatus !== 403 && isolationStatus !== 404)
    throw new EntraOperationsAuditError('sharepoint-isolation-probe', isolationStatus);

  return {
    enabled: true,
    status: 'ok',
    siteId: site.id,
    displayName: site.displayName ?? null,
    webUrl: site.webUrl ?? null,
    visibleListCount: lists.value.length,
    isolationProbe: 'denied',
  };
}

function sanitizeApplication(
  app: ApplicationResponse,
  servicePrincipal: ServicePrincipalResponse | null,
  appRoleAssignments: AppRoleAssignmentResponse[],
  delegatedGrants: EntraDelegatedGrants,
  directoryRoles: string[] | null | undefined,
): EntraApplicationAudit {
  if (!app.id || !app.appId || !app.displayName)
    throw new EntraOperationsAuditError('invalid-application-response');
  return {
    id: app.id,
    appId: app.appId,
    displayName: app.displayName,
    signInAudience: app.signInAudience ?? null,
    redirectUris: {
      web: [...(app.web?.redirectUris ?? [])],
      spa: [...(app.spa?.redirectUris ?? [])],
      publicClient: [...(app.publicClient?.redirectUris ?? [])],
    },
    keyCredentials: (app.keyCredentials ?? []).map((credential) => ({
      keyId: credential.keyId ?? null,
      type: credential.type ?? null,
      usage: credential.usage ?? null,
      displayName: credential.displayName ?? null,
      startDateTime: credential.startDateTime ?? null,
      endDateTime: credential.endDateTime ?? null,
      customKeyIdentifier: credential.customKeyIdentifier ?? null,
    })),
    passwordCredentials: (app.passwordCredentials ?? []).map((credential) => ({
      keyId: credential.keyId ?? null,
      displayName: credential.displayName ?? null,
      startDateTime: credential.startDateTime ?? null,
      endDateTime: credential.endDateTime ?? null,
    })),
    servicePrincipal:
      servicePrincipal?.id && servicePrincipal.appId && servicePrincipal.displayName
        ? {
            id: servicePrincipal.id,
            appId: servicePrincipal.appId,
            displayName: servicePrincipal.displayName,
            accountEnabled:
              typeof servicePrincipal.accountEnabled === 'boolean'
                ? servicePrincipal.accountEnabled
                : null,
            servicePrincipalType: servicePrincipal.servicePrincipalType ?? null,
            appRoleAssignments: sanitizedAssignments(appRoleAssignments),
            delegatedGrants,
            directoryRoles,
          }
        : null,
  };
}

async function readExactApplication(
  fetcher: GraphFetcher,
  token: string,
  objectId: string,
  label: EntraTargetV1,
  graphServicePrincipalId: string,
): Promise<EntraApplicationAudit> {
  const select = [
    'id',
    'appId',
    'displayName',
    'signInAudience',
    'web',
    'spa',
    'publicClient',
    'keyCredentials',
    'passwordCredentials',
  ].join(',');
  const app = await graphJson<ApplicationResponse>(
    fetcher,
    token,
    `/applications/${encodeURIComponent(objectId)}?$select=${encodeURIComponent(select)}`,
    `${label}-application`,
  );
  if (!app.appId) throw new EntraOperationsAuditError(`${label}-application-invalid`);

  const spSelect = 'id,appId,displayName,accountEnabled,servicePrincipalType';
  const filter = `appId eq '${app.appId.replaceAll("'", "''")}'`;
  const principals = await graphJson<Collection<ServicePrincipalResponse>>(
    fetcher,
    token,
    `/servicePrincipals?$filter=${encodeURIComponent(filter)}&$select=${encodeURIComponent(spSelect)}&$top=2`,
    `${label}-service-principal`,
  );
  const values = principals.value ?? [];
  if (values.length > 1)
    throw new EntraOperationsAuditError(`${label}-service-principal-ambiguous`);
  const servicePrincipal = values[0] ?? null;
  const assignments = servicePrincipal?.id
    ? await graphJson<Collection<AppRoleAssignmentResponse>>(
        fetcher,
        token,
        `/servicePrincipals/${encodeURIComponent(servicePrincipal.id)}/appRoleAssignments?$select=id,appRoleId,resourceId,createdDateTime&$top=100`,
        `${label}-app-role-assignments`,
      )
    : { value: [] };
  const delegatedGrants = servicePrincipal?.id
    ? await readDelegatedGrants(
        fetcher,
        token,
        servicePrincipal.id,
        `${label}-delegated-grants`,
        graphServicePrincipalId,
      )
    : [];
  const directoryRoles =
    label === 'contas' && servicePrincipal?.id
      ? await readDirectoryRoles(fetcher, token, servicePrincipal.id, `${label}-directory-roles`)
      : undefined;
  return sanitizeApplication(
    app,
    servicePrincipal,
    singlePage(assignments, `${label}-app-role-assignments`),
    delegatedGrants,
    directoryRoles,
  );
}

export async function auditEntraOperations(input: {
  accessToken: string;
  webApplicationObjectId: string;
  graphApplicationObjectId: string;
  /** Empty while the Contas app does not exist. */
  contasApplicationObjectId?: string;
  operationsClientId: string;
  sharePointAuditEnabled?: boolean;
  fetcher?: GraphFetcher;
  now?: () => Date;
}): Promise<EntraOperationsAudit> {
  const accessToken = input.accessToken.trim();
  if (!accessToken) throw new EntraOperationsAuditError('missing-access-token');
  const webObjectId = requiredUuid(input.webApplicationObjectId, 'web-object-id');
  const graphObjectId = requiredUuid(input.graphApplicationObjectId, 'graph-object-id');
  const operationsClientId = requiredUuid(input.operationsClientId, 'operations-client-id');
  const contasObjectId = input.contasApplicationObjectId?.trim()
    ? requiredUuid(input.contasApplicationObjectId, 'contas-object-id')
    : null;
  if ([webObjectId, contasObjectId].includes(graphObjectId) || webObjectId === contasObjectId)
    throw new EntraOperationsAuditError('duplicate-object-id');

  const fetcher = input.fetcher ?? fetch;
  const sharePointAuditEnabled = input.sharePointAuditEnabled === true;
  const graphServicePrincipalId = await readGraphServicePrincipalId(fetcher, accessToken);
  const [web, graph, contas, contasUnwatched, operationsIdentity, sharePoint] = await Promise.all([
    readExactApplication(fetcher, accessToken, webObjectId, 'web', graphServicePrincipalId),
    readExactApplication(fetcher, accessToken, graphObjectId, 'graph', graphServicePrincipalId),
    contasObjectId
      ? readExactApplication(
          fetcher,
          accessToken,
          contasObjectId,
          'contas',
          graphServicePrincipalId,
        )
      : null,
    contasObjectId ? false : isContasUnwatched(fetcher, accessToken),
    readOperationsIdentity(fetcher, accessToken, operationsClientId, graphServicePrincipalId),
    auditSharePoint(fetcher, accessToken, sharePointAuditEnabled),
  ]);

  const now = (input.now ?? (() => new Date()))();
  const applications = { web, graph, contas };
  return {
    generatedAt: now.toISOString(),
    applications,
    operationsIdentity,
    sharePoint,
    drift: auditDrift(
      applications,
      contasUnwatched,
      operationsIdentity,
      sharePointAuditEnabled,
      now,
    ),
  };
}

async function main(): Promise<void> {
  const accessToken = process.env.GRAPH_ACCESS_TOKEN ?? '';
  const webApplicationObjectId = process.env.WEB_APPLICATION_OBJECT_ID ?? '';
  const graphApplicationObjectId = process.env.GRAPH_APPLICATION_OBJECT_ID ?? '';
  const operationsClientId = process.env.ENTRA_OPERATIONS_CLIENT_ID ?? '';
  const sharePointAuditEnabled = process.env.ENTRA_SHAREPOINT_AUDIT_ENABLED === 'true';
  const result = await auditEntraOperations({
    accessToken,
    webApplicationObjectId,
    graphApplicationObjectId,
    contasApplicationObjectId: process.env.CONTAS_APPLICATION_OBJECT_ID,
    operationsClientId,
    sharePointAuditEnabled,
  });
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await main();
  } catch (error: unknown) {
    const safe =
      error instanceof EntraOperationsAuditError
        ? error.message
        : 'Entra operations audit failed unexpectedly';
    console.error(safe);
    process.exitCode = 1;
  }
}
