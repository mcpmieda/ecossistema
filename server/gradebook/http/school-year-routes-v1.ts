import type { GradebookAfterCommitV1 } from './live-after-commit-v1';
import {
  SCHOOL_YEAR_BODY_BYTES_V1,
  SCHOOL_YEAR_CONTRACT_VERSION_V1,
  SCHOOL_YEAR_ROUTE_V1,
  type SchoolYearFailureV1,
  type SchoolYearResponseV1,
} from '../../../shared/gradebook-contracts/settings/school-year-contract-v1';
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
import { PhotoStorageV1 } from '../../student-photos/storage-v1';
import { executeSchoolYearV1 } from '../application/settings/school-years-v1';
import { authorizeGradebookRuntimeV1 } from '../authorization-v1';
import type { GradebookPostgresWritePortV1 } from '../persistence/postgres/postgres-database-v1';

const PHOTO_REMOVAL_TIMEOUT_MS_V1 = 20_000;
const STATUS_BY_STATE_V1: Readonly<Record<SchoolYearResponseV1['state'], number>> = {
  ready: 200,
  'invalid-request': 400,
  'not-authorized': 403,
  'not-found': 404,
  'not-yet': 409,
  'preview-changed': 409,
  'has-grades': 409,
  'open-loans': 409,
  unavailable: 503,
};

function response(value: SchoolYearResponseV1, status = STATUS_BY_STATE_V1[value.state]): Response {
  return Response.json(value, { status, headers: NO_STORE_HEADERS_V1 });
}

function failure(state: SchoolYearFailureV1, status?: number): Response {
  return response({ contractVersion: SCHOOL_YEAR_CONTRACT_VERSION_V1, state }, status);
}

/** The photos of who only existed in the removed year: the database forgot them, the files go now.
 * How many are left when the Storage does not answer. */
async function removePhotoFilesV1(env: RuntimeEnv, paths: readonly string[]): Promise<number> {
  if (paths.length === 0) return 0;
  try {
    await new PhotoStorageV1(env.PHOTO_STORAGE_SERVICE_KEY, async () => undefined).removeForgotten(
      paths,
      AbortSignal.timeout(PHOTO_REMOVAL_TIMEOUT_MS_V1),
    );
    return 0;
  } catch {
    console.error(JSON.stringify({ message: 'school_year_photo_files_left', files: paths.length }));
    return paths.length;
  }
}

/** The school years of the Configurações: ADMINISTRADOR only. */
export async function handleSchoolYearRequestV1(
  request: Request,
  env: RuntimeEnv,
  afterCommit?: GradebookAfterCommitV1,
): Promise<Response | null> {
  if (new URL(request.url).pathname !== SCHOOL_YEAR_ROUTE_V1) return null;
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
    payload = await readBoundedJson(request, SCHOOL_YEAR_BODY_BYTES_V1);
  } catch (cause) {
    return failure('invalid-request', cause instanceof HttpError ? cause.status : 400);
  }

  try {
    const { response: value, photoPaths } = await executeSchoolYearV1(
      env.GRADEBOOK_DATABASE as GradebookPostgresWritePortV1,
      { id: session.oid, name: session.name },
      payload,
    );
    if (value.state !== 'ready' || !['open', 'remove'].includes(value.operation))
      return response(value);
    afterCommit?.(session);
    if (value.operation !== 'remove') return response(value);
    console.info(
      JSON.stringify({
        message: 'school_year_removed',
        year: value.year,
        deletedRows: value.deletedRows,
      }),
    );
    return response({ ...value, photoFilesLeft: await removePhotoFilesV1(env, photoPaths) });
  } catch {
    return failure('unavailable');
  }
}
