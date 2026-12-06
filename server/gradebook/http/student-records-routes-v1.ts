import { requireAuth } from '../../auth/session';
import type { RuntimeEnv } from '../../env';
import {
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  noStoreJsonV1,
  readBoundedJson,
} from '../../http/security';
import { failureStateOfV1, requestErrorStatusV1 } from '../../http/request-error-v1';
import { authorizeGradebookRuntimeV1 } from '../authorization-v1';
import { createStudentRecordsV1 } from '../application/records/student-records-v1';
import type { StudentRecordsResponseV1 } from '../../../shared/gradebook-contracts/records/student-records-v1';
import type { GradebookPostgresWritePortV1 } from '../persistence/postgres/postgres-database-v1';

const GRADEBOOK_STUDENT_RECORDS_ROUTE_V1 = '/api/gradebook/student-records';
const STATUS_V1: Record<StudentRecordsResponseV1['state'], number> = {
  ready: 200,
  'not-found': 404,
  'invalid-request': 400,
  'not-authorized': 403,
  'scope-too-large': 422,
  unavailable: 503,
};

/** The Ficha's read: a class's students, for who may read Desempenho and the Conselho. */
export async function handleStudentRecordsRequestV1(
  request: Request,
  env: RuntimeEnv,
): Promise<Response | null> {
  if (new URL(request.url).pathname !== GRADEBOOK_STUDENT_RECORDS_ROUTE_V1) return null;
  enforceOfficialOrigin(request, env);
  if (request.method !== 'POST') throw new HttpError(405, 'Method not allowed');
  enforceWriteOrigin(request, env);
  const answer = (state: StudentRecordsResponseV1['state'], status = STATUS_V1[state]) =>
    noStoreJsonV1({ contractVersion: 1, state }, status);
  try {
    authorizeGradebookRuntimeV1(await requireAuth(request, env), ['desempenho']);
  } catch (cause) {
    const status = requestErrorStatusV1(cause, 500);
    return answer(failureStateOfV1(status), status);
  }
  let payload: unknown;
  try {
    payload = await readBoundedJson(request, 1024);
  } catch (cause) {
    return answer('invalid-request', cause instanceof HttpError ? cause.status : 400);
  }
  if (!env.GRADEBOOK_DATABASE) return answer('unavailable');
  try {
    const response = await createStudentRecordsV1(
      env.GRADEBOOK_DATABASE as GradebookPostgresWritePortV1,
    ).execute(payload);
    return noStoreJsonV1(response, STATUS_V1[response.state]);
  } catch {
    return answer('unavailable');
  }
}
