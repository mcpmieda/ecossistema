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
import {
  reportCardSealsRequestV1,
  reportCardSealsResultV1,
} from '../../../shared/student-portal-contracts/report-card-seals-v1';
import type { ZodType } from 'zod';

const GRADEBOOK_STUDENT_RECORDS_ROUTE_V1 = '/api/gradebook/student-records';
const STATUS_V1: Record<StudentRecordsResponseV1['state'], number> = {
  ready: 200,
  'not-found': 404,
  'invalid-request': 400,
  'not-authorized': 403,
  'scope-too-large': 422,
  unavailable: 503,
};

/** The readings asked for by name; without one, the sheets. */
const READINGS_V1 = ['stamp', 'roster', 'rosters', 'incidents'] as const;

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
    const reading = READINGS_V1.find((name) => name === operation) ?? 'execute';
    const response = await service[reading](payload);
    // Only a failure has a status of its own: each reading answers with its name.
    const failed: Partial<Record<string, number>> = STATUS_V1;
    return noStoreJsonV1(response, failed[response.state] ?? 200);
  } catch {
    return answer('unavailable');
  }
}

type PortalReportCardBindingV1 = Record<
  'reportCardQrs' | 'reportCardSeals',
  (context: TrustedAdminContextV1, request: unknown) => Promise<unknown>
>;

/** A report card's reading of the Portal, for who may read the Ficha: the route, the Portal's
 * capability, and what it asks and answers. Nothing in the Portal changes for it but the derived
 * totals it keeps (the seals' stored counts). */
async function portalReportCardRequestV1<T>(
  request: Request,
  env: RuntimeEnv,
  route: string,
  capability: keyof PortalReportCardBindingV1,
  schemas: Readonly<{ input: ZodType; result: ZodType<T> }>,
): Promise<Response | null> {
  if (new URL(request.url).pathname !== route) return null;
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
  let input: unknown;
  try {
    input = schemas.input.parse(await readBoundedJson(request, 4096));
  } catch {
    return answer('invalid-request', 400);
  }
  const binding = env.PORTAL_SERVICE as Partial<PortalReportCardBindingV1> | undefined;
  if (typeof binding?.[capability] !== 'function') return answer('unavailable', 503);
  try {
    // Called on the binding itself: the Portal's binding is a Worker stub, where a method taken
    // apart and called with `.call` is read as another remote method and fails.
    const result = schemas.result.safeParse(
      await binding[capability](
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

/** The report cards going to paper: the students' Portal login QR. The Portal only reads the active
 * ones; nothing is created and nothing goes to its audit. */
export function handleReportCardQrRequestV1(request: Request, env: RuntimeEnv) {
  return portalReportCardRequestV1(request, env, '/api/gradebook/report-card-qr', 'reportCardQrs', {
    input: reportCardQrRequestV1,
    result: reportCardQrResultV1,
  });
}

/** The report cards on screen and on paper: the students' selos brilhantes, as the Painel do Aluno
 * counts them. */
export function handleReportCardSealsRequestV1(request: Request, env: RuntimeEnv) {
  return portalReportCardRequestV1(
    request,
    env,
    '/api/gradebook/report-card-seals',
    'reportCardSeals',
    { input: reportCardSealsRequestV1, result: reportCardSealsResultV1 },
  );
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
