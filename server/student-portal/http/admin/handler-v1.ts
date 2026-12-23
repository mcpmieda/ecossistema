import {
  ADMIN_BODY_BYTES_V1,
  adminCommandV1,
  adminResponseV1,
  type AdminCommandV1,
} from '../../../../shared/student-portal-contracts/admin-v1';
import {
  adminQueryRequestV2,
  adminReadResponseV2,
} from '../../../../shared/student-portal-contracts/admin-read-v2';
import {
  ERROR_HTTP_V1,
  failureV1,
  type FailureV1,
} from '../../../../shared/student-portal-contracts/core-v1';
import type { PortalAdminServiceBindingV1 } from '../../../../shared/student-portal-contracts/ports-v1';
import type { RuntimeEnv } from '../../../env';
import { centroApiRequestAllowedV1, HttpError, readBoundedJson } from '../../../http/security';
import type { GradebookPostgresDatabaseV1 } from '../../../gradebook/persistence/postgres/postgres-database-v1';
import { pendingCountV1 } from '../../../student-identity/reconciliation/queries-v1';
import { portalJsonV1 } from '../../runtime/http-v1';
import { verifiedPagesContextV1 } from '../../admin-client/pages-context-v1';

type AdminRequestKindV1 = 'query' | 'command';
type AdminBindingResultV1 = {
  result: unknown;
  expected: string;
  expectedVersion: number;
};

function commandState(command: AdminCommandV1): 'qr' | 'committed' {
  if (command.operation.startsWith('qr-')) return 'qr';
  return 'committed';
}

function failResponseV1(requestId: string, state: FailureV1['state']) {
  return portalJsonV1({ contractVersion: 1, requestId, state }, ERROR_HTTP_V1[state]);
}

function requestKindV1(path: string): AdminRequestKindV1 | null {
  if (path === '/api/student-portal/admin/query') return 'query';
  if (path === '/api/student-portal/admin/command') return 'command';
  return null;
}

async function queryBindingV1(
  request: Request,
  env: RuntimeEnv,
  binding: PortalAdminServiceBindingV1,
  requestId: string,
  body: unknown,
): Promise<AdminBindingResultV1 | FailureV1['state']> {
  const parsed = adminQueryRequestV2.safeParse(body);
  if (!parsed.success) return 'invalid-request';
  const query = parsed.data;
  const elevated = ['audit-detail', 'bulk-preview'].includes(query.operation);
  const context = await verifiedPagesContextV1(request, env, elevated, requestId, [
    'painel-do-aluno',
  ]);
  if (typeof context === 'string') return context;
  return {
    result: await binding.query(context, query),
    expected: query.operation,
    expectedVersion: query.contractVersion,
  };
}

/** Whoever the Conciliação did not recognise yet looks like somebody who left the school. */
const studentsToCheckV1 = (env: RuntimeEnv, academicYear: number): Promise<number> =>
  (env.GRADEBOOK_DATABASE as GradebookPostgresDatabaseV1).transaction((tx) =>
    pendingCountV1(tx, academicYear),
  );

async function commandBindingV1(
  request: Request,
  env: RuntimeEnv,
  binding: PortalAdminServiceBindingV1,
  requestId: string,
  body: unknown,
): Promise<AdminBindingResultV1 | FailureV1['state']> {
  const parsed = adminCommandV1.safeParse(body);
  if (!parsed.success) return 'invalid-request';
  const context = await verifiedPagesContextV1(request, env, true, requestId, ['painel-do-aluno']);
  if (typeof context === 'string') return context;
  if (
    parsed.data.operation === 'accounts-remove' &&
    (await studentsToCheckV1(env, parsed.data.academicYear)) !== 0
  )
    return 'conflict';
  return {
    result: await binding.command(context, parsed.data),
    expected: commandState(parsed.data),
    expectedVersion: 1,
  };
}

async function invokeBindingV1(
  kind: AdminRequestKindV1,
  request: Request,
  env: RuntimeEnv,
  binding: PortalAdminServiceBindingV1,
  requestId: string,
  body: unknown,
) {
  return kind === 'query'
    ? queryBindingV1(request, env, binding, requestId, body)
    : commandBindingV1(request, env, binding, requestId, body);
}

function bindingResponseV1(call: AdminBindingResultV1, requestId: string): Response {
  const failure = failureV1.safeParse(call.result);
  if (failure.success) {
    const response = portalJsonV1(
      { ...failure.data, requestId },
      ERROR_HTTP_V1[failure.data.state],
    );
    if (failure.data.retryAfterSeconds)
      response.headers.set('Retry-After', String(failure.data.retryAfterSeconds));
    return response;
  }
  const parsed =
    call.expectedVersion === 2
      ? adminReadResponseV2.safeParse(call.result)
      : adminResponseV1.safeParse(call.result);
  if (!parsed.success || parsed.data.state !== call.expected || parsed.data.requestId !== requestId)
    return failResponseV1(requestId, 'unavailable');
  return portalJsonV1(parsed.data, 200);
}

/** Standalone ADM Pages adapter; functions/[[path]].ts owns routing and the dedicated service binding. */
export async function servePortalAdminV1(
  request: Request,
  env: RuntimeEnv,
  binding: PortalAdminServiceBindingV1,
): Promise<Response> {
  const requestId = crypto.randomUUID();
  if (!centroApiRequestAllowedV1(request, env)) return failResponseV1(requestId, 'forbidden');
  const path = new URL(request.url).pathname;
  const kind = requestKindV1(path);
  if (!kind) return portalJsonV1({ contractVersion: 1, requestId, state: 'unavailable' }, 404);
  if (request.method !== 'POST') return failResponseV1(requestId, 'invalid-request');

  try {
    // Check identity before consuming an untrusted stream or invoking the binding.
    const first = await verifiedPagesContextV1(request, env, kind === 'command', requestId, [
      'painel-do-aluno',
    ]);
    if (typeof first === 'string') return failResponseV1(requestId, first);
    const body = await readBoundedJson(request, ADMIN_BODY_BYTES_V1);
    // Checked again after the body: the session may expire during the read, and the elevated
    // reads need write permission, which the first check did not ask for.
    const call = await invokeBindingV1(kind, request, env, binding, requestId, body);
    if (typeof call === 'string') return failResponseV1(requestId, call);
    return bindingResponseV1(call, requestId);
  } catch (error) {
    if (error instanceof HttpError)
      return failResponseV1(requestId, error.status === 413 ? 'body-too-large' : 'invalid-request');
    return failResponseV1(requestId, 'unavailable');
  }
}
