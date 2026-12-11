import type { GradebookAfterCommitV1 } from './live-after-commit-v1';
import {
  previousCouncilRequestSchemaV1,
  type PreviousCouncilResponseV1,
} from '../../../shared/gradebook-contracts/registrations/previous-council-v1';
import { requireAuth } from '../../auth/session';
import type { RuntimeEnv } from '../../env';
import {
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  NO_STORE_HEADERS_V1,
  readBoundedJson,
} from '../../http/security';
import { failureStateOfV1, requestErrorStatusV1 } from '../../http/request-error-v1';
import { createPreviousCouncilServiceV1 } from '../application/registrations/previous-council-v1';
import { authorizeGradebookRuntimeV1 } from '../authorization-v1';
import type { GradebookPostgresWritePortV1 } from '../persistence/postgres/postgres-database-v1';

export const REGISTRATIONS_ROUTE_V1 = '/api/gradebook/registrations';

function response(value: PreviousCouncilResponseV1, status: number): Response {
  return Response.json(value, { status, headers: NO_STORE_HEADERS_V1 });
}

function failure(
  state: Exclude<PreviousCouncilResponseV1['state'], 'ready'>,
  status: number,
): Response {
  return response({ contractVersion: 1, state }, status);
}

function statusFor(value: PreviousCouncilResponseV1): number {
  if (value.state === 'ready') return 200;
  if (value.state === 'invalid-request') return 400;
  if (value.state === 'not-authorized') return 403;
  if (value.state === 'not-found') return 404;
  if (value.state === 'scope-too-large') return 422;
  return 503;
}

/** Cadastros (BN-DEC-070), only for the Banco de notas administrator. */
export function createRegistrationsRequestHandlerV1() {
  return async (
    request: Request,
    env: RuntimeEnv,
    afterCommit?: GradebookAfterCommitV1,
  ): Promise<Response | null> => {
    if (new URL(request.url).pathname !== REGISTRATIONS_ROUTE_V1) return null;
    enforceOfficialOrigin(request, env);
    if (request.method !== 'POST') throw new HttpError(405, 'Method not allowed');
    enforceWriteOrigin(request, env);

    let session: Awaited<ReturnType<typeof requireAuth>>;
    try {
      session = await requireAuth(request, env);
      authorizeGradebookRuntimeV1(session);
    } catch (cause) {
      const status = requestErrorStatusV1(cause, 503);
      return failure(failureStateOfV1(status), status);
    }

    let payload: unknown;
    try {
      payload = await readBoundedJson(request, 1024);
    } catch (cause) {
      return failure('invalid-request', cause instanceof HttpError ? cause.status : 400);
    }

    try {
      const value = await createPreviousCouncilServiceV1(
        env.GRADEBOOK_DATABASE as GradebookPostgresWritePortV1,
        session.oid,
      ).execute(payload);
      const parsed = previousCouncilRequestSchemaV1.safeParse(payload);
      if (value.state === 'ready' && parsed.success && parsed.data.operation === 'save')
        afterCommit?.(session);
      return response(value, statusFor(value));
    } catch {
      return failure('unavailable', 503);
    }
  };
}

export const handleRegistrationsRequestV1 = createRegistrationsRequestHandlerV1();
