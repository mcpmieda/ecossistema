import {
  reconciliationRequestV1,
  reconciliationResponseV1,
  RECONCILIATION_READ_OPERATIONS_V1,
  RECONCILIATION_ROUTE_V1,
  REPORT_BODY_BYTES_V1,
  type ReconciliationRequestV1,
  type ReconciliationResponseV1,
} from '../../../shared/student-identity/reconciliation-v1';
import { isReportYearV1 } from '../../../shared/student-identity/report-year-v1';
import type { TrustedAdminContextV1 } from '../../../shared/student-portal-contracts/ports-v1';
import type { RuntimeEnv } from '../../env';
import {
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  readBoundedJson,
} from '../../http/security';
import { rereadWorkbooksV1 } from '../../gradebook/http/onedrive-sync-routes-v1';
import { verifiedPagesContextV1 } from '../../student-portal/admin-client/pages-context-v1';
import type { AccessArea } from '../../../shared/platform-contract';
import type { GradebookPostgresDatabaseV1 } from '../../gradebook/persistence/postgres/postgres-database-v1';
import { StudentReconciliationServiceV1 } from './service-v1';

/** The Conciliação is in the Painel do Aluno; the Relação import reaches it from Importação. */
const RECONCILIATION_AREAS_V1: readonly AccessArea[] = ['painel-do-aluno', 'importacao'];
/** What the Relação import sends (catalog → prepare → apply); the rest of the Conciliação (#1530 A2:
 * resolving links, activating pending rows, lists) stays with the Painel do Aluno. */
const IMPORT_OPERATIONS_V1: ReadonlySet<string> = new Set(['catalog', 'prepare', 'apply']);
const PANEL_AREAS_V1: readonly AccessArea[] = ['painel-do-aluno'];
const STATUS_BY_STATE_V1: Readonly<Record<string, number>> = {
  ready: 200,
  committed: 200,
  'validation-failed': 200,
  'invalid-request': 400,
  'not-authorized': 403,
  unavailable: 503,
};
function responseV1(value: ReconciliationResponseV1, status?: number): Response {
  return Response.json(reconciliationResponseV1.parse(value), {
    status: status ?? STATUS_BY_STATE_V1[value.state] ?? 409,
    headers: { 'Cache-Control': 'no-store, private', Pragma: 'no-cache', Expires: '0' },
  });
}

/** The browser can submit allowlisted observations, never prepared verifiers or a trusted actor. */
export async function handleStudentReconciliationRequestV1(
  request: Request,
  env: RuntimeEnv,
  waitUntil: (work: Promise<unknown>) => void = () => undefined,
): Promise<Response | null> {
  if (new URL(request.url).pathname !== RECONCILIATION_ROUTE_V1) return null;
  enforceOfficialOrigin(request, env);
  if (request.method !== 'POST')
    return responseV1({ contractVersion: 1, state: 'invalid-request' }, 405);
  enforceWriteOrigin(request, env);
  try {
    // Authenticate before consuming a potentially large report. Reads use the same ADM audience.
    const readContext = await verifiedPagesContextV1(
      request,
      env,
      false,
      crypto.randomUUID(),
      RECONCILIATION_AREAS_V1,
    );
    if (typeof readContext === 'string') return notAuthorizedV1(readContext);
    const parsed = reconciliationRequestV1.safeParse(
      await readBoundedJson(request, REPORT_BODY_BYTES_V1),
    );
    if (!parsed.success) return responseV1({ contractVersion: 1, state: 'invalid-request' });
    const input = parsed.data;
    const context = await operationContextV1(request, env, input, readContext);
    if (typeof context === 'string')
      return responseV1({ contractVersion: 1, state: 'not-authorized' });
    if (!env.GRADEBOOK_DATABASE) return responseV1({ contractVersion: 1, state: 'unavailable' });
    const service = new StudentReconciliationServiceV1(
      env.GRADEBOOK_DATABASE as GradebookPostgresDatabaseV1,
      context.actorId,
      env.SESSION_SECRET,
      context.actorName,
    );
    const result = await service.execute(input);
    // From 2027 on the Conciliação is what puts the students in the classes.
    if (result.state === 'committed' && isReportYearV1(input.academicYear))
      waitUntil(
        rereadWorkbooksV1(
          env,
          { id: context.actorId, name: context.actorName ?? context.actorId },
          input.academicYear,
        ),
      );
    return responseV1(result);
  } catch (error) {
    if (error instanceof HttpError)
      return responseV1({ contractVersion: 1, state: 'invalid-request' }, error.status);
    logReconciliationFailureV1(error);
    return responseV1({ contractVersion: 1, state: 'unavailable' }, 503);
  }
}

/** A refused session: 401 without a valid sign-in, 403 without access. */
function notAuthorizedV1(reason: 'unauthenticated' | 'forbidden'): Response {
  return responseV1(
    { contractVersion: 1, state: 'not-authorized' },
    reason === 'unauthenticated' ? 401 : 403,
  );
}

/**
 * The import's read (the catalog) keeps the first check; a write, or an operation only the Painel
 * do Aluno opens, is checked again for its own areas.
 */
async function operationContextV1(
  request: Request,
  env: RuntimeEnv,
  input: ReconciliationRequestV1,
  readContext: TrustedAdminContextV1,
): Promise<TrustedAdminContextV1 | 'unauthenticated' | 'forbidden'> {
  const write = !RECONCILIATION_READ_OPERATIONS_V1.includes(input.operation);
  const areas = IMPORT_OPERATIONS_V1.has(input.operation)
    ? RECONCILIATION_AREAS_V1
    : PANEL_AREAS_V1;
  return write || areas !== RECONCILIATION_AREAS_V1
    ? await verifiedPagesContextV1(request, env, write, readContext.requestId, areas)
    : readContext;
}

/**
 * Database diagnostics can contain supplied cells: only the error type and SQLSTATE are logged,
 * never its message or the payload.
 */
function logReconciliationFailureV1(error: unknown): void {
  const code = (error as { code?: unknown } | null)?.code;
  console.error(
    JSON.stringify({
      event: 'student_reconciliation_failed',
      errorType: error instanceof Error ? error.name : 'unknown',
      sqlState: typeof code === 'string' && /^[0-9A-Z]{5}$/u.test(code) ? code : undefined,
    }),
  );
}
