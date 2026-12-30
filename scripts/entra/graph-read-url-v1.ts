const GRAPH_ORIGIN = 'https://graph.microsoft.com';
const GUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
const READ_PATHS = [
  /^\/servicePrincipals$/u,
  new RegExp(`^/applications/${GUID}$`, 'iu'),
  new RegExp(
    `^/servicePrincipals/${GUID}/(?:appRoleAssignments|memberOf|ownedObjects|oauth2PermissionGrants)$`,
    'iu',
  ),
  new RegExp(String.raw`^/sites/eduieda\.sharepoint\.com%2C${GUID}%2C${GUID}(?:/lists)?$`, 'iu'),
];

/** Restrict operational reads before a bearer token can reach the network.
 * Only caller-built Graph paths are accepted; remote nextLink/webUrl values are not URLs to follow.
 */
export function graphReadUrlV1(path: string): string {
  const pathname = path.split('?', 1)[0]!;
  if (
    path.length > 8192 ||
    /\s|\\/u.test(path) ||
    !READ_PATHS.some((allowed) => allowed.test(pathname))
  ) {
    throw new Error('entra-graph-read-url-not-allowed');
  }
  const url = new URL(`${GRAPH_ORIGIN}/v1.0${path}`);
  if (
    url.origin !== GRAPH_ORIGIN ||
    url.username !== '' ||
    url.password !== '' ||
    url.hash !== '' ||
    path.includes('#') ||
    url.pathname !== `/v1.0${pathname}`
  ) {
    throw new Error('entra-graph-read-url-not-allowed');
  }
  return url.href;
}

export const ENTRA_UUID_V1 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;

/** The App Registrations the maintenance and audit scripts may touch. */
export const ENTRA_TARGETS_V1 = {
  web: {
    appId: '78185e20-c824-4acc-9ccd-41b9f7509a6f',
    displayName: 'Ecossistema Escolar - Web',
  },
  graph: {
    appId: '7d565352-1f77-4a7c-a4a4-4ae1b55b5c0c',
    displayName: 'Ecossistema Escolar - Graph Backend',
  },
  // Contas (#1744) is created by the school when it turns the module on: until its client id is
  // written here, the app is told by its object id and its name.
  contas: {
    appId: null,
    displayName: 'Ecossistema Escolar - Contas',
  },
} as const;
export type EntraTargetV1 = keyof typeof ENTRA_TARGETS_V1;
/** The application read is the one expected, as far as it is known. */
export const isEntraTargetV1 = (
  target: EntraTargetV1,
  app: { appId?: string; displayName?: string },
): boolean => {
  const { appId, displayName } = ENTRA_TARGETS_V1[target];
  return (appId === null || app.appId === appId) && app.displayName === displayName;
};

/** One allowlisted Graph GET; every failure is the caller's sanitized error with its stage. */
export async function graphGetJsonV1<T>(
  fetcher: typeof fetch,
  token: string,
  path: string,
  stage: string,
  fail: (stage: string, status?: number) => Error,
): Promise<T> {
  let url: string;
  try {
    url = graphReadUrlV1(path);
  } catch {
    throw fail(`${stage}-url`);
  }
  const init: RequestInit = {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    redirect: 'error',
    signal: AbortSignal.timeout(15_000),
  };
  let response: Response;
  try {
    // graphReadUrlV1 allows only fixed Graph read paths on the Graph origin.
    response = await fetcher(url, init); // NOSONAR
  } catch {
    throw fail(`${stage}-transport`);
  }
  if (!response.ok) {
    await response.body?.cancel().catch(() => undefined);
    throw fail(stage, response.status);
  }
  try {
    return (await response.json()) as T;
  } catch {
    throw fail(`${stage}-invalid-json`);
  }
}
