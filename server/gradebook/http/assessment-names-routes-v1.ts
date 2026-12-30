import type { GradebookAfterCommitV1 } from './live-after-commit-v1';
import {
  assessmentNamesRequestSchemaV1,
  type AssessmentNamesResponseV1,
} from '../../../shared/gradebook-contracts/settings/assessment-names-v1';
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
import { createAssessmentNamesServiceV1 } from '../application/settings/assessment-names-v1';
import { authorizeGradebookRuntimeV1 } from '../authorization-v1';
import type { GradebookPostgresWritePortV1 } from '../persistence/postgres/postgres-database-v1';

const ASSESSMENT_NAMES_ROUTE_V1 = '/api/gradebook/assessment-names';

function response(value: AssessmentNamesResponseV1, status: number): Response {
  return Response.json(value, {
    status,
    headers: NO_STORE_HEADERS_V1,
  });
}

function failure(
  state: Exclude<AssessmentNamesResponseV1['state'], 'ready'>,
  status: number,
): Response {
  return response({ contractVersion: 1, state }, status);
}

function statusFor(value: AssessmentNamesResponseV1): number {
  if (value.state === 'ready') return 200;
  if (value.state === 'invalid-request') return 400;
  if (value.state === 'not-authorized') return 403;
  if (value.state === 'not-found') return 404;
  if (value.state === 'conflict') return 409;
  return 503;
}

export function createAssessmentNamesRequestHandlerV1() {
  return async (
    request: Request,
    env: RuntimeEnv,
    afterCommit?: GradebookAfterCommitV1,
  ): Promise<Response | null> => {
    if (new URL(request.url).pathname !== ASSESSMENT_NAMES_ROUTE_V1) return null;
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
      payload = await readBoundedJson(request, 8192);
    } catch (cause) {
      return failure('invalid-request', cause instanceof HttpError ? cause.status : 400);
    }

    try {
      const value = await createAssessmentNamesServiceV1(
        env.GRADEBOOK_DATABASE as GradebookPostgresWritePortV1,
        session,
      ).execute(payload);
      const parsed = assessmentNamesRequestSchemaV1.safeParse(payload);
      if (
        value.state === 'ready' &&
        parsed.success &&
        (parsed.data.operation === 'save-regiment' ||
          parsed.data.operation === 'save-council-limit' ||
          parsed.data.operation === 'save-previous-council-rule' ||
          parsed.data.operation === 'save-points' ||
          (parsed.data.operation === 'save' && value.version > parsed.data.expectedVersion))
      )
        afterCommit?.(session);
      return response(value, statusFor(value));
    } catch {
      return failure('unavailable', 503);
    }
  };
}

export const handleAssessmentNamesRequestV1 = createAssessmentNamesRequestHandlerV1();
