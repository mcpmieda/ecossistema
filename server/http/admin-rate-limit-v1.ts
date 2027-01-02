import type { RuntimeEnv } from '../env';
import { readSession } from '../auth/session';
import { capabilitiesForSession } from '../auth/capabilities';
import { SCHOOL_YEAR_ROUTE_V1 } from '../../shared/gradebook-contracts/settings/school-year-contract-v1';
import { failureV1 } from '../../shared/student-portal-contracts/core-v1';
import {
  RECONCILIATION_READ_OPERATIONS_V1,
  RECONCILIATION_ROUTE_V1,
} from '../../shared/student-identity/reconciliation-v1';
import { PUBLIC_DEMO_ADMIN_PATH_V1 } from '../../shared/public-demo-control-v1';
import { ACCOUNTS_PATH_V1, ACCOUNTS_READ_OPERATIONS_V1 } from '../../shared/platform-accounts-v1';
import { GROUPS_PATH_V1, GROUPS_READ_OPERATIONS_V1 } from '../../shared/platform-groups-v1';
import { LOCK_PATH_V1, LOCK_READ_OPERATIONS_V1 } from '../../shared/platform-lock-v1';
import { REGISTRATIONS_READ_OPERATIONS_V1 } from '../../shared/gradebook-contracts/registrations/registrations-v1';
import { SCHOOL_LETTERHEAD_PATH_V1 } from '../../shared/school-letterhead-v1';
import { ALOUD_PATH_V1 } from '../../shared/teachers/robot-voice-v1';
import { SPOKEN_PATH_V1 } from '../../shared/teachers/assistant-v1';
import { TEST_YEAR_PATH_V1 } from '../../shared/test-year-v1';
import { TEACHERS_PANEL_PATH_V1 } from '../../shared/teachers/panel-v1';
import {
  TEACHERS_CLOUD_FILE_PATH_V1,
  TEACHERS_CLOUD_PANEL_PATH_V1,
  TEACHERS_CLOUD_PATH_V1,
} from '../../shared/teachers/cloud-v1';
import { TEACHERS_KEEP_PATH_V1 } from '../../shared/teachers/keep-v1';
import { PAPER_PATH_V1 } from '../../shared/teachers/paper-v1';
import { TEACHER_PHOTO_PATH_V1, TEACHERS_PORTAL_PATH_V1 } from '../../shared/teachers/portal-v1';
import type {
  AdminOperationV1,
  PortalAdminServiceBindingV1,
  TrustedAdminContextV1,
} from '../../shared/student-portal-contracts/ports-v1';
import {
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  withSecurityHeaders,
} from './security';

type PayloadV1 = Record<string, unknown>;
type RouteV1 = {
  methods: readonly string[];
  operation: AdminOperationV1;
  bodyBytes?: number;
  /** The transport also carries an upload: a body above bodyBytes keeps the default family, unread. */
  upload?: true;
};
/** Every administrative API path; tests/admin-rate-limit-coverage-v1.test.ts fails when a route
 * served by the Centro is missing here (a missing path would pass without quota). */
export const ADMIN_OPERATION_ROUTES_V1: Readonly<Record<string, RouteV1>> = {
  '/api/me': { methods: ['GET'], operation: 'read' },
  '/api/platform/settings/session': {
    methods: ['GET', 'POST'],
    operation: 'write',
    bodyBytes: 256,
  },
  '/api/platform/access': { methods: ['GET', 'PUT'], operation: 'write', bodyBytes: 2048 },
  // The picture is read, bounded, by its own handler.
  [SCHOOL_LETTERHEAD_PATH_V1]: { methods: ['GET', 'PUT'], operation: 'write' },
  [TEST_YEAR_PATH_V1]: { methods: ['GET', 'POST'], operation: 'write' },
  [GROUPS_PATH_V1]: { methods: ['POST'], operation: 'write', bodyBytes: 2048 },
  [ACCOUNTS_PATH_V1]: { methods: ['POST'], operation: 'write', bodyBytes: 2048 },
  [LOCK_PATH_V1]: { methods: ['POST'], operation: 'write', bodyBytes: 256 },
  '/api/platform/system-health': { methods: ['POST'], operation: 'read' },
  '/api/platform/system-health/history': { methods: ['POST'], operation: 'read' },
  '/api/platform/system-health/signals': { methods: ['POST'], operation: 'read' },
  '/api/platform/system-health/capacity': { methods: ['POST'], operation: 'read' },
  '/api/platform/system-health/review': { methods: ['POST'], operation: 'read' },
  '/api/platform/system-health/providers': { methods: ['POST'], operation: 'read' },
  '/api/gradebook/import-persistence': { methods: ['POST'], operation: 'import' },
  '/api/gradebook/import-diagnostics': { methods: ['GET', 'POST'], operation: 'import' },
  '/api/gradebook/operational-workspace': {
    methods: ['POST'],
    operation: 'read',
    bodyBytes: 16384,
  },
  // The second assessment of the whole school comes in one request: its own handler reads it, bounded.
  [TEACHERS_PANEL_PATH_V1]: { methods: ['GET', 'POST'], operation: 'write' },
  // So is what the robot is told of the page, and its conversation between one step and the next.
  [TEACHERS_PORTAL_PATH_V1]: { methods: ['GET', 'POST'], operation: 'write' },
  [TEACHER_PHOTO_PATH_V1]: { methods: ['GET'], operation: 'read' },
  // The recording is read, bounded, by its own handler.
  [SPOKEN_PATH_V1]: { methods: ['POST'], operation: 'write' },
  [ALOUD_PATH_V1]: { methods: ['POST'], operation: 'write', bodyBytes: 1024 },
  // So is a paper with grades.
  [PAPER_PATH_V1]: { methods: ['POST'], operation: 'write' },
  [TEACHERS_CLOUD_PATH_V1]: { methods: ['GET', 'POST'], operation: 'write' },
  // The parts of a file have a budget of their own: sending a large one never takes that of the grades.
  [TEACHERS_CLOUD_FILE_PATH_V1]: { methods: ['GET', 'PUT'], operation: 'import' },
  // So do the boards and the experiments, which are saved as they change: their own handler reads them, bounded.
  [TEACHERS_KEEP_PATH_V1]: { methods: ['GET', 'PUT', 'DELETE'], operation: 'import' },
  [TEACHERS_CLOUD_PANEL_PATH_V1]: { methods: ['GET', 'POST'], operation: 'write' },
  '/api/gradebook/performance': { methods: ['POST'], operation: 'read', bodyBytes: 32768 },
  '/api/gradebook/student-records': { methods: ['POST'], operation: 'read', bodyBytes: 1024 },
  '/api/gradebook/report-card-qr': { methods: ['POST'], operation: 'export', bodyBytes: 4096 },
  '/api/gradebook/report-card-seals': { methods: ['POST'], operation: 'read', bodyBytes: 4096 },
  '/api/gradebook/report-card-notice': { methods: ['GET', 'PUT'], operation: 'write' },
  '/api/gradebook/council-workspace': { methods: ['POST'], operation: 'write', bodyBytes: 16384 },
  // The Conselho ao vivo's coordinator: a command (a card carries a small photo) and the socket.
  '/api/gradebook/council-live': { methods: ['POST'], operation: 'write', bodyBytes: 96_000 },
  '/api/gradebook/council-live/socket': { methods: ['GET'], operation: 'read' },
  '/api/gradebook/assessment-names': { methods: ['POST'], operation: 'write', bodyBytes: 8192 },
  '/api/gradebook/registrations': { methods: ['POST'], operation: 'write', bodyBytes: 1024 },
  [SCHOOL_YEAR_ROUTE_V1]: { methods: ['POST'], operation: 'write', bodyBytes: 2048 },
  '/api/gradebook/onedrive-sync': { methods: ['POST'], operation: 'write' },
  // Small bodies are read for the one read operation ('status'); collections stay unread writes.
  '/api/gradebook/frequency/v2': {
    methods: ['POST'],
    operation: 'write',
    bodyBytes: 4096,
    upload: true,
  },
  '/api/gradebook/view-preferences': { methods: ['GET', 'PUT'], operation: 'read' },
  [RECONCILIATION_ROUTE_V1]: {
    methods: ['POST'],
    operation: 'write',
    bodyBytes: 65536,
    upload: true,
  },
  '/api/student-photos/admin/state': { methods: ['POST'], operation: 'read' },
  '/api/student-photos/admin/avatars': { methods: ['POST'], operation: 'read' },
  '/api/student-photos/admin/image': { methods: ['GET'], operation: 'read' },
  '/api/student-photos/admin/open': { methods: ['POST'], operation: 'write' },
  '/api/student-photos/admin/recover': { methods: ['POST'], operation: 'write' },
  '/api/student-photos/admin/preview': { methods: ['POST'], operation: 'write' },
  '/api/student-photos/admin/save': { methods: ['POST'], operation: 'write' },
  [PUBLIC_DEMO_ADMIN_PATH_V1]: { methods: ['POST'], operation: 'write', bodyBytes: 256 },
};
const routes = ADMIN_OPERATION_ROUTES_V1;

/**
 * The Biblioteca's paths carry ids and copy codes (/api/library/copies/MAT7-0042), so one entry covers
 * them with their case kept; its own router matches them exactly. A grid of book covers reads many
 * photos at once: those image reads stay outside the read budget, each still checked by the router.
 */
const LIBRARY_ROUTE_V1: RouteV1 = {
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  operation: 'write',
};
const libraryRouteV1 = (raw: string, method: string): RouteV1 | undefined =>
  raw.startsWith('/api/library/') &&
  !(method === 'GET' && /^\/api\/library\/photos\/\d+$/u.test(raw))
    ? LIBRARY_ROUTE_V1
    : undefined;

// Only small, mixed-operation transports are inspected. Import/image bodies remain untouched.
async function classificationPayload(request: Request, maximum: number): Promise<PayloadV1> {
  if (
    request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json'
  )
    throw new HttpError(415, 'Expected application/json');
  const length = request.headers.get('content-length');
  if (length !== null && (!/^\d+$/u.test(length) || Number(length) > maximum))
    throw new HttpError(413, 'Request body too large');
  const reader = request.clone().body?.getReader();
  if (!reader) throw new HttpError(400, 'Missing request body');
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > maximum) throw new HttpError(413, 'Request body too large');
      chunks.push(chunk.value);
    }
  } catch (error) {
    // Awaiting only one branch of a tee's cancellation can wait forever for the other branch.
    void reader.cancel().catch(() => undefined);
    void request.body?.cancel().catch(() => undefined);
    throw error;
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    const payload: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!payload || typeof payload !== 'object' || Array.isArray(payload))
      throw new Error('invalid');
    return payload as PayloadV1;
  } catch {
    throw new HttpError(400, 'Invalid JSON');
  }
}

function inspectsBodyV1(route: RouteV1, request: Request): boolean {
  if (!route.bodyBytes || request.method === 'GET') return false;
  if (!route.upload) return true;
  const length = request.headers.get('content-length');
  return length !== null && /^\d+$/u.test(length) && Number(length) <= route.bodyBytes;
}

/** The operations that only read, on routes that also write. */
const READ_OPERATIONS_V1: Readonly<Record<string, readonly unknown[]>> = {
  '/api/gradebook/council-workspace': ['classes', 'workspace'],
  [RECONCILIATION_ROUTE_V1]: RECONCILIATION_READ_OPERATIONS_V1,
  '/api/gradebook/assessment-names': ['read'],
  '/api/gradebook/registrations': REGISTRATIONS_READ_OPERATIONS_V1,
  [GROUPS_PATH_V1]: GROUPS_READ_OPERATIONS_V1,
  [ACCOUNTS_PATH_V1]: ACCOUNTS_READ_OPERATIONS_V1,
  [LOCK_PATH_V1]: LOCK_READ_OPERATIONS_V1,
  [SCHOOL_YEAR_ROUTE_V1]: ['list', 'preview-removal'],
  '/api/gradebook/frequency/v2': ['status'],
  '/api/gradebook/council-live': ['state', 'mine'],
};

export function classifyAdminOperationV1(
  path: string,
  method: string,
  payload: PayloadV1,
): AdminOperationV1 {
  if (method === 'GET') return 'read';
  const reads = Object.hasOwn(READ_OPERATIONS_V1, path) ? READ_OPERATIONS_V1[path] : undefined;
  if (reads?.includes(payload.operation)) return 'read';
  if (path === PUBLIC_DEMO_ADMIN_PATH_V1 && Object.keys(payload).length === 0) return 'read';
  return routes[path]?.operation ?? 'write';
}

function photoFailureStateV1(status: number) {
  if (status === 401) return 'unauthenticated';
  if (status === 403) return 'forbidden';
  return status < 429 ? 'invalid' : 'unavailable';
}

function plainFailureTextV1(status: number) {
  if (status === 429) return 'Muitas solicitações. Tente novamente em 60 segundos.';
  if (status >= 500) return 'Service unavailable';
  return status === 401 ? 'Unauthorized' : 'Invalid request';
}

function failureStateV1(status: number): 'not-authorized' | 'unavailable' | 'invalid-request' {
  if (status === 401 || status === 403) return 'not-authorized';
  if (status === 429 || status >= 500) return 'unavailable';
  return 'invalid-request';
}

/** Performance answers in the transport version it was asked for (2, 5 or 6), otherwise version 1. */
function performanceVersionV1(version: unknown) {
  return typeof version === 'number' && [2, 5, 6].includes(version) ? version : 1;
}

/** The failure in the shape each gradebook transport expects; null when it sends no body; undefined
 * when the path is not one of these. */
function gradebookFailureBodyV1(
  path: string,
  payload: PayloadV1,
  state: ReturnType<typeof failureStateV1>,
) {
  const shape = GRADEBOOK_FAILURE_SHAPES_V1[path];
  if (shape) return shape(payload, state);
  if (path.startsWith('/api/gradebook/') && !path.includes('/admin/'))
    return { contractVersion: 1, state };
  return undefined;
}

type FailureShapeV1 = (
  payload: PayloadV1,
  state: ReturnType<typeof failureStateV1>,
) => object | null;

const GRADEBOOK_FAILURE_SHAPES_V1: Readonly<Record<string, FailureShapeV1>> = {
  [RECONCILIATION_ROUTE_V1]: (_payload, state) => ({ contractVersion: 1, state }),
  '/api/gradebook/import-persistence': (_payload, state) => ({ transportVersion: 9, state }),
  '/api/gradebook/import-diagnostics': (_payload, state) => ({ version: 1, state }),
  '/api/gradebook/performance': (payload, state) => ({
    transportVersion: performanceVersionV1(payload.transportVersion),
    state,
  }),
  '/api/gradebook/operational-workspace': (payload, state) => ({
    contractVersion: payload.contractVersion === 2 ? 2 : 1,
    state,
  }),
  '/api/gradebook/council-workspace': (payload, state) =>
    payload.contractVersion === 3 ? { contractVersion: 3, state } : null,
  '/api/gradebook/frequency/v2': (_payload, state) => ({ contractVersion: 2, state }),
};

function failureBody(path: string, payload: PayloadV1, status: number) {
  const state = failureStateV1(status);
  const gradebook = gradebookFailureBodyV1(path, payload, state);
  if (gradebook !== undefined) return gradebook;
  if (path.startsWith('/api/student-photos/'))
    return {
      version: 1,
      state: photoFailureStateV1(status),
      traceId: crypto.randomUUID(),
    };
  if (path.startsWith('/api/platform/system-health'))
    return { state: status === 401 ? 'unauthenticated' : state };
  return {
    error: plainFailureTextV1(status),
    correlationId: crypto.randomUUID(),
  };
}

function denied(path: string, payload: PayloadV1, status: number): Response {
  const body = failureBody(path, payload, status);
  const response = body === null ? new Response(null, { status }) : Response.json(body, { status });
  if (status === 429 || status === 503) response.headers.set('Retry-After', '60');
  return withSecurityHeaders(response, true);
}

/** Retired transports perform no business work and retain their existing 410/validation responses. */
function retiredTransportV1(path: string, payload: PayloadV1) {
  return (
    (path === '/api/gradebook/performance' &&
      [1, 3, 4].includes(Number(payload.transportVersion))) ||
    (path === '/api/gradebook/operational-workspace' && payload.contractVersion === 1) ||
    (path === '/api/gradebook/council-workspace' &&
      [1, 2].includes(Number(payload.contractVersion)))
  );
}

function adminContextV1(
  session: NonNullable<Awaited<ReturnType<typeof readSession>>>,
  env: RuntimeEnv,
): TrustedAdminContextV1 {
  return {
    actorId: session.oid,
    tenantId: env.TENANT_ID,
    authenticatedAt: new Date().toISOString(),
    requestId: crypto.randomUUID(),
    capability: capabilitiesForSession(session).includes('platform.settings.write')
      ? 'platform.settings.write'
      : 'platform.settings.read',
  };
}

/** The path in lower case without trailing slashes (no regex: `/\/+$/` backtracks on long runs). */
function canonicalPathV1(raw: string): string {
  let end = raw.length;
  while (end > 0 && raw[end - 1] === '/') end -= 1;
  return raw.slice(0, end).toLowerCase();
}

/** A Pages-only guard before any handler/provider. Public auth/logout and static assets are untouched.
 * Portal ADM query/command/live enforce their quota at the private Worker boundary instead.
 */
export async function guardAdminOperationV1(
  request: Request,
  env: RuntimeEnv,
): Promise<Response | null> {
  const raw = new URL(request.url).pathname;
  const path = canonicalPathV1(raw);
  const library = libraryRouteV1(raw, request.method);
  const route = routes[path] ?? library;
  if (!route) return null;
  // Pages routes a trailing slash or other casing to the same Function: only the exact path is served.
  if (!library && path !== raw) return denied(path, {}, 404);
  let payload: PayloadV1 = {};
  try {
    enforceOfficialOrigin(request, env);
    if (!route.methods.includes(request.method)) return denied(path, payload, 405);
    if (request.method !== 'GET') enforceWriteOrigin(request, env);
    const session = await readSession(request, env);
    if (!session) return denied(path, payload, 401);
    if (inspectsBodyV1(route, request))
      payload = await classificationPayload(request, route.bodyBytes!);
    if (retiredTransportV1(path, payload)) return null;
    return await quotaV1(env, session, path, request.method, payload);
  } catch (error) {
    return guardFailureV1(path, payload, error);
  }
}

/** The person's budget for this operation, asked of the Portal's private Worker. */
async function quotaV1(
  env: RuntimeEnv,
  session: NonNullable<Awaited<ReturnType<typeof readSession>>>,
  path: string,
  method: string,
  payload: PayloadV1,
): Promise<Response | null> {
  const binding = env.PORTAL_SERVICE as PortalAdminServiceBindingV1 | undefined;
  if (typeof binding?.limitOperation !== 'function') return denied(path, payload, 503);
  const result = await binding.limitOperation(
    adminContextV1(session, env),
    classifyAdminOperationV1(path, method, payload),
  );
  if (result === null) return null;
  const failure = failureV1.safeParse(result);
  const limited = failure.success && failure.data.state === 'rate-limited';
  return denied(path, payload, limited ? 429 : 503);
}

/** An unexpected failure is logged: a 503 here once hid a shared read cancelled with its request. */
function guardFailureV1(path: string, payload: PayloadV1, error: unknown): Response {
  if (error instanceof HttpError) return denied(path, payload, error.status);
  const text = error instanceof Error ? `${error.name}: ${error.message}` : 'unknown';
  console.error(JSON.stringify({ event: 'admin_guard_failed', path, error: text.slice(0, 200) }));
  return denied(path, payload, 503);
}
