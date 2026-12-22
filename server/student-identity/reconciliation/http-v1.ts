import { z } from 'zod';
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
import {
  adminReadResponseV2,
  type AdminReadResponseV2,
} from '../../../shared/student-portal-contracts/admin-read-v2';
import type {
  PortalAdminEntrypointV1,
  TrustedAdminContextV1,
} from '../../../shared/student-portal-contracts/ports-v1';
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

/** The Conciliação is in the Painel do Aluno; the Relação import reaches it from Importação. */
const RECONCILIATION_AREAS_V1: readonly AccessArea[] = ['painel-do-aluno', 'importacao'];
/** What the Relação import sends (catalog → prepare → stage → apply); the rest of the Conciliação
 * (#1530 A2: resolving links, activating pending rows, lists) stays with the Painel do Aluno. */
const IMPORT_OPERATIONS_V1: ReadonlySet<string> = new Set(['catalog', 'prepare', 'stage', 'apply']);
const PANEL_AREAS_V1: readonly AccessArea[] = ['painel-do-aluno'];
import type { GradebookPostgresDatabaseV1 } from '../../gradebook/persistence/postgres/postgres-database-v1';
import { StudentReconciliationServiceV1 } from './service-v1';

interface CredentialBindingV1 {
  prepareReconciliationCredentials(
    context: TrustedAdminContextV1,
    input: unknown,
  ): Promise<unknown>;
}
const stageResultV1 = z
  .object({
    state: z.enum(['ready', 'preparing', 'conflict', 'expired']),
    remainingCount: z.number().int().nonnegative().optional(),
  })
  .passthrough();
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
export type StagedCredentialsV1 =
  | { state: 'ready' | 'preparing'; remaining: number }
  | { state: 'conflict' | 'expired' | 'unavailable' };
/**
 * Prepares up to four Portal credentials of a batch in the private Portal capability (the KDF runs
 * there, outside any database transaction). The ADM's import and the Coletor's automatic report call
 * the same step; the final apply revalidates every CAS in one transaction.
 */
export async function stageReconciliationCredentialsV1(
  env: RuntimeEnv,
  context: TrustedAdminContextV1,
  input: { batchId: string; generation: string; expectedRevision: number },
): Promise<StagedCredentialsV1> {
  const binding = env.PORTAL_SERVICE as CredentialBindingV1 | undefined;
  if (typeof binding?.prepareReconciliationCredentials !== 'function')
    return { state: 'unavailable' };
  const staged = stageResultV1.safeParse(
    await binding.prepareReconciliationCredentials(context, {
      contractVersion: 1,
      batchId: input.batchId,
      generation: input.generation,
      expectedScopeRevision: input.expectedRevision,
    }),
  );
  if (!staged.success) return { state: 'unavailable' };
  if (staged.data.state === 'expired' || staged.data.state === 'conflict')
    return { state: staged.data.state };
  return { state: staged.data.state, remaining: staged.data.remainingCount ?? 0 };
}
async function stageCredentialsV1(
  env: RuntimeEnv,
  context: TrustedAdminContextV1,
  input: { batchId: string; generation: string; expectedRevision: number },
): Promise<Response> {
  const staged = await stageReconciliationCredentialsV1(env, context, input);
  if (!('remaining' in staged)) return responseV1({ contractVersion: 1, state: staged.state });
  return responseV1({
    contractVersion: 1,
    state: 'ready',
    operation: 'stage',
    ready: staged.state === 'ready',
    remaining: staged.remaining,
  });
}
type AccountBindingV1 = Pick<PortalAdminEntrypointV1, 'query' | 'command'>;
type AccountOriginV1 = Extract<AdminReadResponseV2, { state: 'account-origin' }>;

/** What the Portal knows of an account: whether it was ever used, its version, whether closable. */
async function accountOriginV1(
  binding: AccountBindingV1,
  context: TrustedAdminContextV1,
  accountId: string,
): Promise<AccountOriginV1 | null> {
  const read = adminReadResponseV2.safeParse(
    await binding.query(context, {
      contractVersion: 2,
      operation: 'account-origin',
      scope: { kind: 'account', academicYear: 2026, accountId },
      page: { limit: 1 },
    }),
  );
  return read.success && read.data.state === 'account-origin' ? read.data : null;
}

/**
 * "Excluir aluno lançado por engano". The Portal account points at the student and is closed only
 * when the student has no class, so: the account (if any) must never have been used; the
 * Conciliação removes the student's place in its class (checking that account again); the Portal
 * closes the account; then the student itself is removed. When the account cannot be closed, the
 * student stays without a class and the answer says so (trying again finishes it).
 */
async function removeStudentWithPortalV1(
  env: RuntimeEnv,
  context: TrustedAdminContextV1,
  input: Extract<ReconciliationRequestV1, { operation: 'remove-student' }>,
  service: StudentReconciliationServiceV1,
): Promise<ReconciliationResponseV1> {
  const finish = async (accountClosed?: boolean): Promise<ReconciliationResponseV1> => {
    const removed = await service.execute(input, { step: 'student' });
    return removed.state === 'committed' && accountClosed !== undefined
      ? { ...removed, accountClosed }
      : removed;
  };
  if (!input.accountId) {
    const unlinked = await service.execute(input, { accountVersion: null, step: 'class' });
    return unlinked.state === 'committed' ? finish() : unlinked;
  }
  const binding = env.PORTAL_SERVICE as Partial<AccountBindingV1> | undefined;
  if (typeof binding?.query !== 'function' || typeof binding.command !== 'function')
    return { contractVersion: 1, state: 'unavailable' };
  const portal = binding as AccountBindingV1;
  const before = await accountOriginV1(portal, context, input.accountId);
  if (!before) return { contractVersion: 1, state: 'unavailable' };
  if (before.everAccessed)
    return {
      contractVersion: 1,
      state: 'conflict',
      reason: 'A conta do Portal deste aluno já foi usada. Ele não pode ser excluído.',
    };
  const unlinked = await service.execute(input, {
    accountVersion: before.version,
    step: 'class',
  });
  if (unlinked.state !== 'committed') return unlinked;
  const after = await accountOriginV1(portal, context, input.accountId).catch(() => null);
  const closed = after?.closable
    ? await portal
        .command(context, {
          contractVersion: 1,
          operation: 'account-close',
          accountId: input.accountId,
          expectedVersion: after.version,
          idempotencyKey: crypto.randomUUID(),
          confirmed: true,
        })
        .catch(() => null)
    : null;
  // The last step itself checks that no open account is left, so it also finishes a removal whose
  // closing answer was lost or that a repeated request resumes. Once the account is closed, its own
  // conflict (new data, a returned class place) is the answer.
  const removed = await finish(true);
  return removed.state === 'committed' || closed?.state === 'committed'
    ? removed
    : { ...unlinked, accountClosed: false };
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
    );
    if (input.operation === 'remove-student')
      return responseV1(await removeStudentWithPortalV1(env, context, input, service));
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
    if (input.operation !== 'stage' || result.state !== 'ready') return responseV1(result);
    return await stageCredentialsV1(env, context, input);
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
