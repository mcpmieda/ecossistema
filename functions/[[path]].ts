import {
  gradebookAfterCommitV1,
  type GradebookAfterCommitV1,
} from '../server/gradebook/http/live-after-commit-v1';
import type { RuntimeEnv } from '../server/env';
import { handleStudentReconciliationRequestV1 } from '../server/student-identity/reconciliation/http-v1';
import { validateEnv } from '../server/env';
import { handleSystemHealthRequestV1 } from '../server/platform/system-health-http-v1';
import { handleAccessRequestV1 } from '../server/platform/access-http-v1';
import { handleSchoolLetterheadRequestV1 } from '../server/platform/school-letterhead-http-v1';
import { handleTestYearRequestV1 } from '../server/platform/test-year-http-v1';
import { handleAccountsRequestV1 } from '../server/platform/accounts/accounts-http-v1';
import { handleLockRequestV1 } from '../server/platform/lock/lock-http-v1';
import { handleLockSignInCallbackV1 } from '../server/platform/lock/lock-sign-in-v1';
import { handleGroupsRequestV1 } from '../server/platform/groups/groups-http-v1';
import { handleGroupDeleteCallbackV1 } from '../server/platform/groups/groups-delete-v1';
import { handlePublicDemoRequestV1 } from '../server/platform/public-demo-http-v1';
import { servePortalAdminV1 } from '../server/student-portal/http/admin/handler-v1';
import { portalJsonV1, portalFailureV1 } from '../server/student-portal/runtime/http-v1';
import type { PortalAdminServiceBindingV1 } from '../shared/student-portal-contracts/ports-v1';
import {
  AUTH_COOKIE,
  SESSION_COOKIE,
  requireAuth,
  createApplicationSession,
  readSession,
  reconfigureApplicationSession,
} from '../server/auth/session';
import { revokeSessionV1 } from '../server/auth/session-revocation-v1';
import {
  createSessionDurationPreferenceCookie,
  DEFAULT_SESSION_DURATION_HOURS,
  isSessionDurationHours,
  readSessionDurationPreference,
  SESSION_DURATION_OPTIONS_HOURS,
} from '../server/auth/session-policy';
import {
  authorizationUrl,
  exchangeCode,
  newAuthTransaction,
  verifyIdToken,
} from '../server/auth/oidc';
import { clearCookie, readCookie, secureCookie } from '../server/auth/cookies';
import { seal, unseal } from '../server/auth/sealed';
import { rolesForGroups } from '../server/auth/roles';
import { capabilitiesForSession, requireCapability } from '../server/auth/capabilities';
import {
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  readBoundedJson,
  withSecurityHeaders,
} from '../server/http/security';
import { envAtV1 } from '../server/http/teachers-address-v1';
import { requestErrorStatusV1 } from '../server/http/request-error-v1';
import { handleCouncilWorkspaceRequestV1 } from '../server/gradebook/http/council-routes-v1';
import { handleCouncilLiveRequestV1 } from '../server/gradebook/http/council-live-routes-v1';
import { handleOperationalWorkspaceRequestV1 } from '../server/gradebook/http/operational-workspace-routes-v1';
import { handlePerformanceRequestV1 } from '../server/gradebook/http/performance-routes-v1';
import {
  handleReportCardNoticeRequestV1,
  handleReportCardQrRequestV1,
  handleReportCardSealsRequestV1,
  handleStudentRecordsRequestV1,
} from '../server/gradebook/http/student-records-routes-v1';
import { handleAssessmentNamesRequestV1 } from '../server/gradebook/http/assessment-names-routes-v1';
import { handleRegistrationsRequestV1 } from '../server/gradebook/http/registrations-routes-v1';
import { handleViewPreferencesRequestV1 } from '../server/gradebook/http/view-preferences-routes-v1';
import { handleSchoolYearRequestV1 } from '../server/gradebook/http/school-year-routes-v1';
import { handleTeachersPanelRequestV1 } from '../server/gradebook/http/teachers-panel-routes-v1';
import {
  handleTeachersCloudPanelRequestV1,
  handleTeachersCloudRequestV1,
} from '../server/gradebook/http/teachers-cloud-routes-v1';
import { handleTeachersKeepRequestV1 } from '../server/gradebook/http/teachers-keep-routes-v1';
import type { LaterV1 } from '../server/gradebook/application/teachers/lesson-sheet-v1';
import { handleTeachersPortalRequestV1 } from '../server/gradebook/http/teachers-portal-routes-v1';
import { TEACHERS_KEEP_PATH_V1 } from '../shared/teachers/keep-v1';
import { TEACHER_PHOTO_PATH_V1 } from '../shared/teachers/portal-v1';
import { handleOneDriveSyncRequestV1 } from '../server/gradebook/http/onedrive-sync-routes-v1';
import { withOfficialGradebookDatabaseV1 } from '../server/gradebook/persistence/postgres/official-gradebook-database-v1';
import { collectorSignInReturnV1, handleCollectorRequestV1 } from '../server/collector/routes-v1';
import { handleFrequencyAdminRequestV2 } from '../server/collector/frequency-http-v2';

type Context = EventContext<RuntimeEnv, string, unknown>;

/** The pages of their own a sign-in, a failed one and a sign-out may come back to, by the name the
 * address gives them (`?para=`): never an address of whoever asks. */
const OWN_PAGES_V1 = { professores: '/professores' } as const;
type OwnPageV1 = keyof typeof OWN_PAGES_V1;
const isOwnPageV1 = (value: unknown): value is OwnPageV1 =>
  typeof value === 'string' && Object.hasOwn(OWN_PAGES_V1, value);
function askedPageV1(request: Request): OwnPageV1 | undefined {
  const asked = new URL(request.url).searchParams.get('para');
  return isOwnPageV1(asked) ? asked : undefined;
}
/** The Centro or, when asked for, that page of its own. */
const backToV1 = (env: RuntimeEnv, page: OwnPageV1 | undefined) =>
  page ? new URL(OWN_PAGES_V1[page], env.OFFICIAL_ORIGIN).toString() : env.OFFICIAL_ORIGIN;

type StoredAuthTransaction = {
  state: string;
  nonce: string;
  verifier: string;
  exp: number;
  page?: OwnPageV1;
};

type AuthTransactionEnvelope = {
  transactions: StoredAuthTransaction[];
};

type AuthFailureCategory =
  | 'provider_rejected'
  | 'invalid_transaction'
  | 'token_exchange_failed'
  | 'token_validation_failed'
  | 'institutional_role_missing';

const MAX_AUTH_TRANSACTIONS = 4;
const LONGEST_SESSION_SECONDS_V1 = Math.max(...SESSION_DURATION_OPTIONS_HOURS) * 60 * 60;

function sessionPolicyPayload(session: Awaited<ReturnType<typeof requireAuth>>) {
  return {
    version: 1,
    policy: 'absolute' as const,
    defaultDurationHours: DEFAULT_SESSION_DURATION_HOURS,
    allowedDurationsHours: SESSION_DURATION_OPTIONS_HOURS,
    currentDurationHours: session.durationHours,
    authenticatedAt: new Date(session.authenticatedAt * 1000).toISOString(),
    expiresAt: new Date(session.exp * 1000).toISOString(),
  };
}

function json(value: unknown, status = 200): Response {
  return Response.json(value, { status });
}

function method(request: Request, allowed: string[]): void {
  if (!allowed.includes(request.method)) throw new HttpError(405, 'Method not allowed');
}

function isStoredAuthTransaction(value: unknown): value is StoredAuthTransaction {
  if (!value || typeof value !== 'object') return false;
  const transaction = value as Record<string, unknown>;
  return (
    typeof transaction.state === 'string' &&
    typeof transaction.nonce === 'string' &&
    typeof transaction.verifier === 'string' &&
    typeof transaction.exp === 'number' &&
    (transaction.page === undefined || isOwnPageV1(transaction.page))
  );
}

async function readAuthTransactions(
  request: Request,
  secret: string,
): Promise<StoredAuthTransaction[]> {
  const authCookie = readCookie(request, AUTH_COOKIE);
  if (!authCookie) return [];
  const value = await unseal<unknown>(authCookie, secret, 'admin-auth');
  if (!value || typeof value !== 'object') return [];
  const { transactions } = value as { transactions?: unknown };
  return Array.isArray(transactions) ? transactions.filter(isStoredAuthTransaction) : [];
}

async function temporaryAuthCookie(
  transactions: StoredAuthTransaction[],
  secret: string,
): Promise<string> {
  const live = transactions
    .filter((transaction) => transaction.exp > Math.floor(Date.now() / 1000))
    .slice(-MAX_AUTH_TRANSACTIONS);
  if (live.length === 0) return clearCookie(AUTH_COOKIE);
  const value = await seal(
    { transactions: live } satisfies AuthTransactionEnvelope,
    secret,
    'admin-auth',
  );
  return secureCookie(AUTH_COOKIE, value, { maxAge: 600 });
}

function authFailureResponse({
  env,
  correlationId,
  category,
  stage,
  status,
  cause,
  authCookie,
  page,
}: {
  env: RuntimeEnv;
  correlationId: string;
  category: AuthFailureCategory;
  stage: string;
  status: number;
  cause: string;
  authCookie: string;
  page?: OwnPageV1;
}): Response {
  const log = JSON.stringify({
    message: 'authentication_failed',
    category,
    stage,
    cause,
    status,
    correlationId,
  });
  if (status >= 500) console.error(log);
  else console.warn(log);

  const location = new URL(backToV1(env, page));
  location.searchParams.set('authError', '1');
  location.searchParams.set('correlationId', correlationId);
  const headers = new Headers({ Location: location.toString() });
  headers.append('Set-Cookie', authCookie);
  return new Response(null, { status: 303, headers });
}

async function routeOfficialGradebookRequestV1(
  request: Request,
  env: RuntimeEnv,
  afterCommit: GradebookAfterCommitV1,
  later: LaterV1<RuntimeEnv>,
): Promise<Response | null> {
  const viewPreferencesResponse = await handleViewPreferencesRequestV1(request, env);
  if (viewPreferencesResponse) return viewPreferencesResponse;

  const assessmentNamesResponse = await handleAssessmentNamesRequestV1(request, env, afterCommit);
  if (assessmentNamesResponse) return assessmentNamesResponse;

  const registrationsResponse = await handleRegistrationsRequestV1(request, env, afterCommit);
  if (registrationsResponse) return registrationsResponse;

  const schoolYearResponse = await handleSchoolYearRequestV1(request, env, afterCommit);
  if (schoolYearResponse) return schoolYearResponse;

  const teachersPanelResponse = await handleTeachersPanelRequestV1(request, env, afterCommit);
  if (teachersPanelResponse) return teachersPanelResponse;
  const teachersPortalResponse = await handleTeachersPortalRequestV1(request, env, later);
  if (teachersPortalResponse) return teachersPortalResponse;
  const teachersCloudResponse =
    (await handleTeachersCloudRequestV1(request, env)) ??
    (await handleTeachersCloudPanelRequestV1(request, env));
  if (teachersCloudResponse) return teachersCloudResponse;
  const teachersKeepResponse = await handleTeachersKeepRequestV1(request, env);
  if (teachersKeepResponse) return teachersKeepResponse;

  const oneDriveSyncResponse = await handleOneDriveSyncRequestV1(request, env);
  if (oneDriveSyncResponse) return oneDriveSyncResponse;

  const operationalWorkspaceResponse = await handleOperationalWorkspaceRequestV1(request, env);
  if (operationalWorkspaceResponse) return operationalWorkspaceResponse;

  const performanceResponse = await handlePerformanceRequestV1(request, env);
  if (performanceResponse) return performanceResponse;

  const councilResponse = await handleCouncilWorkspaceRequestV1(request, env, afterCommit);
  if (councilResponse) return councilResponse;

  const studentRecordsResponse = await handleStudentRecordsRequestV1(request, env);
  if (studentRecordsResponse) return studentRecordsResponse;

  const reportCardQrResponse = await handleReportCardQrRequestV1(request, env);
  if (reportCardQrResponse) return reportCardQrResponse;
  const reportCardSealsResponse = await handleReportCardSealsRequestV1(request, env);
  if (reportCardSealsResponse) return reportCardSealsResponse;

  const reportCardNoticeResponse = await handleReportCardNoticeRequestV1(request, env);
  if (reportCardNoticeResponse) return reportCardNoticeResponse;

  return null;
}

type ValidEnvV1 = ReturnType<typeof validateEnv>;

/** Starts the Microsoft sign-in: a new transaction kept (with the recent ones) in a sealed cookie. */
async function serveAuthLoginV1(request: Request, env: ValidEnvV1): Promise<Response> {
  method(request, ['GET']);
  const transaction = await newAuthTransaction();
  const existing = await readAuthTransactions(request, env.SESSION_SECRET);
  const { state, nonce, verifier, exp } = transaction;
  const page = askedPageV1(request);
  return new Response(null, {
    status: 302,
    headers: {
      Location: authorizationUrl(env, transaction),
      // The new transaction is live, so this is always the sealed cookie, never a clear one.
      'Set-Cookie': await temporaryAuthCookie(
        [...existing, { state, nonce, verifier, exp, ...(page && { page }) }],
        env.SESSION_SECRET,
      ),
    },
  });
}

/** The sign-in callback: the transaction, the code exchange, the ID token and the institutional role. */
async function serveAuthCallbackV1(
  request: Request,
  env: ValidEnvV1,
  url: URL,
  correlationId: string,
): Promise<Response> {
  method(request, ['GET']);
  const transactions = await readAuthTransactions(request, env.SESSION_SECRET);
  const error = url.searchParams.get('error');
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const now = Math.floor(Date.now() / 1000);
  const transaction = state ? transactions.find((item) => item.state === state) : undefined;
  const remainingTransactions = transactions.filter(
    (item) => item.state !== state && item.exp > now,
  );
  const remainingAuthCookie = await temporaryAuthCookie(remainingTransactions, env.SESSION_SECRET);

  if (error) {
    return authFailureResponse({
      env,
      correlationId,
      category: 'provider_rejected',
      stage: 'authorization_callback',
      status: 401,
      cause: 'identity_provider_returned_error',
      authCookie: remainingAuthCookie,
      page: transaction?.page,
    });
  }
  if (!code || !transaction || transaction.exp <= now) {
    return authFailureResponse({
      env,
      correlationId,
      category: 'invalid_transaction',
      stage: 'transaction_validation',
      status: 401,
      cause: 'missing_expired_or_mismatched_transaction',
      authCookie: remainingAuthCookie,
      page: transaction?.page,
    });
  }

  let tokens: Awaited<ReturnType<typeof exchangeCode>>;
  try {
    tokens = await exchangeCode(env, code, transaction.verifier);
  } catch {
    return authFailureResponse({
      env,
      correlationId,
      category: 'token_exchange_failed',
      stage: 'token_exchange',
      status: 502,
      cause: 'identity_provider_exchange_rejected',
      authCookie: remainingAuthCookie,
      page: transaction?.page,
    });
  }

  let claims: Awaited<ReturnType<typeof verifyIdToken>>;
  try {
    claims = await verifyIdToken(tokens.id_token, env, transaction.nonce);
  } catch {
    return authFailureResponse({
      env,
      correlationId,
      category: 'token_validation_failed',
      stage: 'id_token_validation',
      status: 401,
      cause: 'id_token_failed_validation',
      authCookie: remainingAuthCookie,
      page: transaction?.page,
    });
  }

  const mappedRoles = rolesForGroups(claims.groups, env);
  if (mappedRoles.length === 0) {
    return authFailureResponse({
      env,
      correlationId,
      category: 'institutional_role_missing',
      stage: 'role_resolution',
      status: 403,
      cause: 'no_recognized_institutional_role',
      authCookie: remainingAuthCookie,
      page: transaction?.page,
    });
  }

  const authenticatedAt = Math.floor(Date.now() / 1000);
  const durationHours = await readSessionDurationPreference(
    request,
    env,
    claims.oid,
    authenticatedAt,
  );
  const applicationSession = createApplicationSession(
    {
      oid: claims.oid,
      name: claims.name,
      username: claims.preferred_username,
      roles: mappedRoles,
    },
    durationHours,
    authenticatedAt,
  );
  const session = await seal(applicationSession, env.SESSION_SECRET, 'admin-session');
  // A sign-in asked by the collector's authorization page goes back to it.
  const collectorReturn = await collectorSignInReturnV1(request, env);
  const headers = new Headers({
    Location: collectorReturn?.location ?? backToV1(env, transaction.page),
  });
  headers.append(
    'Set-Cookie',
    secureCookie(SESSION_COOKIE, session, { maxAge: applicationSession.exp - authenticatedAt }),
  );
  headers.append('Set-Cookie', remainingAuthCookie);
  if (collectorReturn) headers.append('Set-Cookie', collectorReturn.cookie);
  return new Response(null, { status: 302, headers });
}

async function serveAuthLogoutV1(request: Request, env: ValidEnvV1): Promise<Response> {
  method(request, ['POST']);
  enforceWriteOrigin(request, env);
  // The session ends on the server too: a copy of this cookie stops working. A copy sealed before
  // the length changed keeps the sid with a later exp, but none outlives the longest length.
  const session = await readSession(request, env).catch(() => null);
  if (session)
    await revokeSessionV1(
      env,
      session.sid,
      Math.max(session.exp, session.authenticatedAt + LONGEST_SESSION_SECONDS_V1),
    );
  const headers = new Headers({ Location: backToV1(env, askedPageV1(request)) });
  headers.append('Set-Cookie', clearCookie(SESSION_COOKIE));
  headers.append('Set-Cookie', clearCookie(AUTH_COOKIE));
  return new Response(null, { status: 303, headers });
}

async function serveMeV1(request: Request, env: ValidEnvV1): Promise<Response> {
  method(request, ['GET']);
  const session = await requireAuth(request, env);
  return json({
    authenticated: true,
    identityKey: session.oid + ':' + session.authenticatedAt,
    expiresAt: new Date(session.exp * 1000).toISOString(),
    name: session.name,
    roles: session.roles,
    capabilities: capabilitiesForSession(session),
  });
}

/** The administrative session length: read it, or change it (the session is sealed again). */
async function serveSessionSettingsV1(
  request: Request,
  env: ValidEnvV1,
  correlationId: string,
): Promise<Response> {
  method(request, ['GET', 'POST']);
  const currentSession = await requireAuth(request, env);
  const capabilities = capabilitiesForSession(currentSession);

  if (request.method === 'GET') {
    requireCapability(capabilities, 'platform.settings.read');
    return json(sessionPolicyPayload(currentSession));
  }

  enforceWriteOrigin(request, env);
  requireCapability(capabilities, 'platform.settings.write');
  const input = (await readBoundedJson(request, 256)) as { durationHours?: unknown } | null;
  if (!isSessionDurationHours(input?.durationHours)) {
    throw new HttpError(400, 'Invalid session duration');
  }

  const now = Math.floor(Date.now() / 1000);
  const preference = await createSessionDurationPreferenceCookie(
    env,
    currentSession.oid,
    input.durationHours,
    now,
  );
  const updatedSession = reconfigureApplicationSession(currentSession, input.durationHours, now);
  // A length this session has already passed: kept for the next sign-in, which it asks for.
  if (!updatedSession) {
    const refused = json({ error: 'Reauthentication required', correlationId }, 409);
    refused.headers.append('Set-Cookie', preference);
    return refused;
  }

  const sessionToken = await seal(updatedSession, env.SESSION_SECRET, 'admin-session');
  const headers = new Headers();
  headers.append(
    'Set-Cookie',
    secureCookie(SESSION_COOKIE, sessionToken, { maxAge: updatedSession.exp - now }),
  );
  headers.append('Set-Cookie', preference);
  console.info(
    JSON.stringify({
      message: 'administrative_session_duration_updated',
      durationHours: input.durationHours,
      correlationId,
    }),
  );
  return Response.json(sessionPolicyPayload(updatedSession), { headers });
}

/** Collector, frequency, health, public demo and the Painel do Aluno's admin service. */
async function routeServicesV1(
  context: Context,
  request: Request,
  env: ValidEnvV1,
  url: URL,
): Promise<Response | null> {
  const collectorResponse = await handleCollectorRequestV1(request, env);
  if (collectorResponse) return collectorResponse;
  // Before the Banco's routes: the room needs no database.
  const councilLiveResponse = await handleCouncilLiveRequestV1(request, env, (work) =>
    context.waitUntil(work),
  );
  if (councilLiveResponse) return councilLiveResponse;
  const frequencyResponse = await handleFrequencyAdminRequestV2(request, env);
  if (frequencyResponse) return frequencyResponse;

  const healthResponse = await handleSystemHealthRequestV1(request, env);
  if (healthResponse) return healthResponse;
  const demoResponse = await handlePublicDemoRequestV1(request, env);
  if (demoResponse) return demoResponse;
  const later = (work: Promise<unknown>) => context.waitUntil(work);
  const lockResponse = await handleLockRequestV1(request, env, later);
  if (lockResponse) return lockResponse;
  const groupsResponse = await handleGroupsRequestV1(request, env, later);
  if (groupsResponse) return groupsResponse;
  const accountsResponse = await handleAccountsRequestV1(request, env, later);
  if (accountsResponse) return accountsResponse;
  const accessResponse = await handleAccessRequestV1(request, env);
  if (accessResponse) return accessResponse;
  const testYearResponse = await handleTestYearRequestV1(request, env);
  if (testYearResponse) return testYearResponse;
  const letterheadResponse = await handleSchoolLetterheadRequestV1(request, env);
  if (letterheadResponse) return letterheadResponse;

  if (url.pathname.startsWith('/api/student-portal/admin/')) {
    const binding = env.PORTAL_SERVICE as PortalAdminServiceBindingV1 | undefined;
    if (!binding || typeof binding.query !== 'function' || typeof binding.command !== 'function')
      return portalJsonV1(portalFailureV1('unavailable'), 503);
    // The Banco is opened only by a command that reads it.
    return withOfficialGradebookDatabaseV1(env, (opened) =>
      servePortalAdminV1(request, opened, binding),
    );
  }

  if (url.pathname === '/api/health') {
    method(request, ['GET']);
    return json({ status: 'ok', service: 'ecossistema-escola', version: '1.0.0' });
  }
  return null;
}

/** Sign-in, sign-out, the reader and the session length. */
async function routeSessionV1(
  request: Request,
  env: ValidEnvV1,
  url: URL,
  correlationId: string,
): Promise<Response | null> {
  if (url.pathname === '/auth/login') return serveAuthLoginV1(request, env);
  if (url.pathname === '/auth/callback')
    return (
      (await handleGroupDeleteCallbackV1(request, env, url)) ??
      (await handleLockSignInCallbackV1(request, env, url)) ??
      serveAuthCallbackV1(request, env, url, correlationId)
    );
  if (url.pathname === '/auth/logout') return serveAuthLogoutV1(request, env);
  if (url.pathname === '/api/me') return serveMeV1(request, env);
  if (url.pathname === '/api/platform/settings/session')
    return serveSessionSettingsV1(request, env, correlationId);
  return null;
}

/** The Banco de Notas: reconciliation and the gradebook API. */
async function routeGradebookV1(
  context: Context,
  request: Request,
  env: ValidEnvV1,
  url: URL,
): Promise<Response | null> {
  if (url.pathname === '/api/student-reconciliation/v1') {
    const response = await withOfficialGradebookDatabaseV1(env, (executionEnv) =>
      handleStudentReconciliationRequestV1(request, executionEnv, (work) =>
        context.waitUntil(work),
      ),
    );
    if (response) return response;
  }

  if (url.pathname.startsWith('/api/gradebook/')) {
    const answered = withOfficialGradebookDatabaseV1(env, (executionEnv) =>
      routeOfficialGradebookRequestV1(
        request,
        executionEnv,
        gradebookAfterCommitV1(env, (work) => context.waitUntil(work)),
        // With a database of its own: this one closes as the answer begins.
        (work) =>
          context.waitUntil(
            withOfficialGradebookDatabaseV1(env, async (open) => {
              await work(open);
              return null;
            }).catch(() => undefined),
          ),
      ),
    );
    // Finished even when the browser gives up on the answer: a transaction dropped halfway keeps
    // its locks until the database times it out (30 s), and every other write of the year waits.
    context.waitUntil(answered.catch(() => undefined));
    const gradebookResponse = await answered;
    if (gradebookResponse) return gradebookResponse;
  }
  return null;
}

async function route(context: Context, correlationId: string): Promise<Response> {
  const request = context.request;
  const env = envAtV1(validateEnv(context.env), request);
  const url = new URL(request.url);
  enforceOfficialOrigin(request, env);
  const response =
    (await routeServicesV1(context, request, env, url)) ??
    (await routeSessionV1(request, env, url, correlationId)) ??
    (await routeGradebookV1(context, request, env, url));
  if (response) return response;
  throw new HttpError(404, 'Not found');
}

function errorMessageOf(status: number, error: unknown) {
  if (status === 500) return 'Internal server error';
  return error instanceof Error ? error.message : 'Request failed';
}

/** They have pictures that stay in the browser, and say of each answer whether it does. */
const SAY_THEIR_OWN = new Set<string>([TEACHER_PHOTO_PATH_V1, TEACHERS_KEEP_PATH_V1]);
export const onRequest: PagesFunction<RuntimeEnv> = async (context) => {
  const correlationId = crypto.randomUUID();
  try {
    const pathname = new URL(context.request.url).pathname;
    const noStore =
      (pathname.startsWith('/api/') && !SAY_THEIR_OWN.has(pathname)) ||
      pathname.startsWith('/auth/') ||
      pathname.startsWith('/frequency-collector/');
    const response = await route(context as Context, correlationId);
    // A socket's handshake goes as the room answered it: a copy would lose the socket.
    if (response.status === 101) return response;
    return withSecurityHeaders(response, noStore);
  } catch (error) {
    const status = requestErrorStatusV1(error, 500);
    if (status >= 500) {
      console.error(
        JSON.stringify({
          message: 'request_failed',
          correlationId,
          path: new URL(context.request.url).pathname,
          error: error instanceof Error ? error.message : 'unknown',
        }),
      );
    }
    return withSecurityHeaders(
      json(
        {
          error: errorMessageOf(status, error),
          correlationId,
        },
        status,
      ),
      true,
    );
  }
};
