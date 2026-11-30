import { isOperationalWorkspaceRequestV2 } from '../../../shared/gradebook-contracts/operational-workspace/operational-workspace-transport-v2';
import { requireAuth } from '../../auth/session';
import type { RuntimeEnv } from '../../env';
import {
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  NO_STORE_HEADERS_V1,
  readBoundedJson,
} from '../../http/security';
import { requestErrorStatusV1 } from '../../http/request-error-v1';
import { createRelationalWorkspaceV2 } from '../application/operational-workspace/relational-workspace-v2';
import { authorizeGradebookRuntimeV1 } from '../authorization-v1';
import { retiredGradebookRequestV1 } from './retired-request-v1';
import type { GradebookPostgresWritePortV1 } from '../persistence/postgres/postgres-database-v1';

function httpStatusOf(state: string) {
  if (state === 'not-found') return 404;
  return state === 'invalid-request' ? 400 : 200;
}

export const GRADEBOOK_OPERATIONAL_WORKSPACE_ROUTE_V1 = '/api/gradebook/operational-workspace';

function noStoreJson(value: unknown, status = 200): Response {
  return Response.json(value, {
    status,
    headers: NO_STORE_HEADERS_V1,
  });
}
function unavailable(status = 503): Response {
  return noStoreJson({ contractVersion: 1, state: 'unavailable' }, status);
}
async function handleRelationalWorkspaceV2(payload: unknown, env: RuntimeEnv): Promise<Response> {
  if (!isOperationalWorkspaceRequestV2(payload))
    return noStoreJson({ contractVersion: 2, state: 'invalid-request' }, 400);
  if (!env.GRADEBOOK_DATABASE)
    return noStoreJson({ contractVersion: 2, state: 'unavailable' }, 503);
  try {
    const response = await createRelationalWorkspaceV2(
      env.GRADEBOOK_DATABASE as GradebookPostgresWritePortV1,
    ).execute(payload);
    return noStoreJson(response, httpStatusOf(response.state));
  } catch {
    return noStoreJson({ contractVersion: 2, state: 'unavailable' }, 503);
  }
}
export async function handleOperationalWorkspaceRequestV1(
  request: Request,
  env: RuntimeEnv,
): Promise<Response | null> {
  if (new URL(request.url).pathname !== GRADEBOOK_OPERATIONAL_WORKSPACE_ROUTE_V1) return null;
  enforceOfficialOrigin(request, env);
  if (request.method !== 'POST') throw new HttpError(405, 'Method not allowed');
  enforceWriteOrigin(request, env);

  try {
    const session = await requireAuth(request, env);
    authorizeGradebookRuntimeV1(session, ['desempenho', 'importacao', 'painel-do-aluno']);
  } catch (cause) {
    const status = requestErrorStatusV1(cause, 500);
    if (status >= 500) return unavailable(status);
    return noStoreJson({ contractVersion: 1, state: 'not-authorized' }, status);
  }
  let payload: unknown;
  try {
    payload = await readBoundedJson(request, 16_384);
  } catch (cause) {
    return unavailable(cause instanceof HttpError ? cause.status : 400);
  }

  // V2 never instantiates the legacy entity/version runtime. Same authorization and origin boundary.
  if (
    payload !== null &&
    typeof payload === 'object' &&
    'contractVersion' in payload &&
    payload.contractVersion === 2
  ) {
    return handleRelationalWorkspaceV2(payload, env);
  }

  return retiredGradebookRequestV1(payload);
}
