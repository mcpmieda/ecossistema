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
import type {
  GradebookPostgresTransactionalPortV1,
  GradebookPostgresWritePortV1,
} from '../persistence/postgres/postgres-database-v1';
import { createReportCardNoticeServiceV1 } from '../application/records/report-card-notice-v1';
import type { ReportCardNoticeResponseV1 } from '../../../shared/gradebook-contracts/records/report-card-notice-v1';
import type { TrustedAdminContextV1 } from '../../../shared/student-portal-contracts/ports-v1';
import {
  reportCardQrRequestV1,
  reportCardQrResultV1,
} from '../../../shared/student-portal-contracts/report-card-qr-v1';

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
    const service = createStudentRecordsV1(env.GRADEBOOK_DATABASE as GradebookPostgresWritePortV1);
    const operation = (payload as { operation?: unknown } | null)?.operation;
    if (operation === 'stamp') {
      const stamp = await service.stamp(payload);
      return noStoreJsonV1(stamp, stamp.state === 'stamp' ? 200 : STATUS_V1[stamp.state]);
    }
    if (operation === 'roster') {
      const read = await service.roster(payload);
      return noStoreJsonV1(read, read.state === 'roster' ? 200 : STATUS_V1[read.state]);
    }
    if (operation === 'incidents') {
      const read = await service.incidents(payload);
      return noStoreJsonV1(read, read.state === 'incidents' ? 200 : STATUS_V1[read.state]);
    }
    const response = await service.execute(payload);
    return noStoreJsonV1(response, STATUS_V1[response.state]);
  } catch {
    return answer('unavailable');
  }
}

const REPORT_CARD_QR_ROUTE_V1 = '/api/gradebook/report-card-qr';
type ReportCardQrBindingV1 = {
  reportCardQrs(context: TrustedAdminContextV1, request: unknown): Promise<unknown>;
};

/** The report cards going to paper: the students' Portal login QR, for who may read the Ficha. The
 * Portal only reads the active ones; nothing is created and nothing goes to its audit. */
export async function handleReportCardQrRequestV1(
  request: Request,
  env: RuntimeEnv,
): Promise<Response | null> {
  if (new URL(request.url).pathname !== REPORT_CARD_QR_ROUTE_V1) return null;
  enforceOfficialOrigin(request, env);
  if (request.method !== 'POST') throw new HttpError(405, 'Method not allowed');
  enforceWriteOrigin(request, env);
  const answer = (state: 'invalid-request' | 'not-authorized' | 'unavailable', status: number) =>
    noStoreJsonV1({ contractVersion: 1, state }, status);
  let actorId: string;
  try {
    const session = await requireAuth(request, env);
    authorizeGradebookRuntimeV1(session, ['desempenho']);
    actorId = session.oid;
  } catch (cause) {
    const status = requestErrorStatusV1(cause, 500);
    return answer(status === 401 || status === 403 ? 'not-authorized' : 'unavailable', status);
  }
  let input: ReturnType<typeof reportCardQrRequestV1.parse>;
  try {
    input = reportCardQrRequestV1.parse(await readBoundedJson(request, 4096));
  } catch {
    return answer('invalid-request', 400);
  }
  const binding = env.PORTAL_SERVICE as Partial<ReportCardQrBindingV1> | undefined;
  if (typeof binding?.reportCardQrs !== 'function') return answer('unavailable', 503);
  try {
    const result = reportCardQrResultV1.safeParse(
      await binding.reportCardQrs(
        {
          actorId,
          tenantId: env.TENANT_ID,
          requestId: crypto.randomUUID(),
          authenticatedAt: new Date().toISOString(),
          capability: 'platform.settings.read',
        },
        input,
      ),
    );
    return result.success ? noStoreJsonV1(result.data, 200) : answer('unavailable', 503);
  } catch {
    return answer('unavailable', 503);
  }
}

const REPORT_CARD_NOTICE_ROUTE_V1 = '/api/gradebook/report-card-notice';
const NOTICE_STATUS_V1: Record<ReportCardNoticeResponseV1['state'], number> = {
  ready: 200,
  'invalid-request': 400,
  'not-authorized': 403,
  unavailable: 503,
};

/** The report cards' "Avisos e informações", one text for the school: GET reads it, PUT keeps
 * the one written; both for who may open the Boletim. */
export async function handleReportCardNoticeRequestV1(
  request: Request,
  env: RuntimeEnv,
): Promise<Response | null> {
  if (new URL(request.url).pathname !== REPORT_CARD_NOTICE_ROUTE_V1) return null;
  enforceOfficialOrigin(request, env);
  if (request.method !== 'GET' && request.method !== 'PUT')
    throw new HttpError(405, 'Method not allowed');
  if (request.method === 'PUT') enforceWriteOrigin(request, env);
  const answer = (value: ReportCardNoticeResponseV1) =>
    noStoreJsonV1(value, NOTICE_STATUS_V1[value.state]);
  let actorId: string;
  try {
    const session = await requireAuth(request, env);
    authorizeGradebookRuntimeV1(session, ['desempenho']);
    actorId = session.oid;
  } catch (cause) {
    const status = requestErrorStatusV1(cause, 500);
    return noStoreJsonV1(
      {
        contractVersion: 1,
        state: status === 401 || status === 403 ? 'not-authorized' : 'unavailable',
      },
      status,
    );
  }
  if (!env.GRADEBOOK_DATABASE) return answer({ contractVersion: 1, state: 'unavailable' });
  const service = createReportCardNoticeServiceV1(
    env.GRADEBOOK_DATABASE as GradebookPostgresTransactionalPortV1,
  );
  if (request.method === 'GET') return answer(await service.read());
  let payload: unknown;
  try {
    payload = await readBoundedJson(request, 4096);
  } catch {
    return answer({ contractVersion: 1, state: 'invalid-request' });
  }
  return answer(await service.save(actorId, payload));
}
