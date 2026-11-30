import {
  gradebookAfterCommitV1,
  type GradebookAfterCommitV1,
} from '../../../server/gradebook/http/live-after-commit-v1';
import type { RuntimeEnv } from '../../../server/env';
import { readBoundedTextV1 } from '../../../server/http/bounded-text-v1';
import { validateEnv } from '../../../server/env';
import { requireAuth } from '../../../server/auth/session';
import { failureStateOfV1, requestErrorStatusV1 } from '../../../server/http/request-error-v1';
import { authorizeGradebookRuntimeV1 } from '../../../server/gradebook/authorization-v1';
import type { GradebookPostgresWritePortV1 } from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
import { withOfficialGradebookDatabaseV1 } from '../../../server/gradebook/persistence/postgres/official-gradebook-database-v1';
import type { OneDriveSyncServiceBindingV1 } from '../../../server/gradebook/http/onedrive-sync-routes-v1';
import { createGradebookImportService } from '../../../server/gradebook/application/import/import-service';
import {
  holdManualRelationChecksV1,
  isNotesRequestV1,
  withUnboundWarningsV1,
} from '../../../server/gradebook/application/import/unbound-students-v1';
import { relationNamesV1 } from '../../../server/gradebook/onedrive-sync/write-prepared-v1';
import {
  createImportPerformanceObserverV1,
  emitImportPerformanceV1,
  type ImportPerformanceObserverV1,
} from '../../../server/gradebook/persistence/postgres/import-performance-observer-v1';
import {
  GRADEBOOK_IMPORT_PERSISTENCE_BODY_BYTES_V9,
  inspectGradebookImportPersistenceRequestV9,
  type GradebookImportPersistenceRequestV9,
  type GradebookImportPersistenceResponseV9,
  type GradebookRelationWarningV9,
} from '../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';
import {
  IMPORT_COMMIT_DIAGNOSTICS_HEADER_V1,
  serializeImportCommitDiagnosticsHeaderV1,
} from '../../../shared/gradebook-contracts/imports/import-commit-diagnostics-v1';
import {
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  withSecurityHeaders,
} from '../../../server/http/security';

type Context = EventContext<RuntimeEnv, string, unknown>;
type ImportObservationV1 = {
  observer: ImportPerformanceObserverV1 | null;
  operation: GradebookImportPersistenceRequestV9['operation'] | null;
  outcome: GradebookImportPersistenceResponseV9['state'] | null;
  handlerMs: number | null;
  payloadBytes: number | null;
  offerCount: number | null;
  lifecycleCompleted: boolean;
};

export function createImportObservationV1(): ImportObservationV1 {
  return {
    observer: null,
    operation: null,
    outcome: null,
    handlerMs: null,
    payloadBytes: null,
    offerCount: null,
    lifecycleCompleted: false,
  };
}
function commitDiagnostics(observation: ImportObservationV1) {
  try {
    return (
      observation.observer?.commitDiagnostics(
        observation.outcome,
        observation.lifecycleCompleted,
      ) ?? null
    );
  } catch {
    return null;
  }
}
function withCommitDiagnostics(value: Response, observation: ImportObservationV1): Response {
  try {
    const diagnostic = serializeImportCommitDiagnosticsHeaderV1(commitDiagnostics(observation));
    if (diagnostic === null) return value;
    const headers = new Headers(value.headers);
    headers.set(IMPORT_COMMIT_DIAGNOSTICS_HEADER_V1, diagnostic);
    return new Response(value.body, {
      status: value.status,
      statusText: value.statusText,
      headers,
    });
  } catch {
    return value;
  }
}
function statusFor(value: GradebookImportPersistenceResponseV9): number {
  switch (value.state) {
    case 'applied':
    case 'no-changes':
    case 'review-required':
      return 200;
    case 'blocked':
    case 'conflict':
      return 409;
    case 'invalid-request':
      return 400;
    case 'not-authorized':
      return 403;
    case 'unavailable':
      return 503;
  }
}
function response(value: GradebookImportPersistenceResponseV9, serverMs: number): Response {
  const headers = new Headers({
    'Cache-Control': 'no-store',
    'X-Gradebook-Server-Ms': String(Math.round(serverMs * 10) / 10),
  });
  return Response.json(value, { status: statusFor(value), headers });
}
async function readPayload(request: Request): Promise<{ value: unknown; bytes: number }> {
  // Refused as soon as it passes the limit, never read whole first.
  const { text, bytes } = await readBoundedTextV1(
    request,
    GRADEBOOK_IMPORT_PERSISTENCE_BODY_BYTES_V9,
  );
  try {
    return { value: JSON.parse(text) as unknown, bytes };
  } catch {
    return { value: null, bytes };
  }
}
/** The route without the official database wrapper; the local ADM preview calls it directly. */
export async function handleGradebookImportPersistenceV9(
  request: Request,
  env: RuntimeEnv,
  afterCommit: GradebookAfterCommitV1,
  observation: ImportObservationV1,
  waitUntil: (work: Promise<unknown>) => void = () => undefined,
): Promise<Response> {
  const started = performance.now();
  if (request.method !== 'POST') throw new HttpError(405, 'Method not allowed');
  enforceOfficialOrigin(request, env);
  enforceWriteOrigin(request, env);
  const session = await requireAuth(request, env);
  authorizeGradebookRuntimeV1(session, ['importacao']);
  const { value: payload, bytes } = await readPayload(request);
  const inspection = inspectGradebookImportPersistenceRequestV9(payload, bytes);
  if (inspection !== 'ready') {
    return response(
      {
        transportVersion: 9,
        state: 'invalid-request',
        reason:
          inspection === 'payload-too-large'
            ? 'Pacote acadêmico excede o limite permitido.'
            : 'Pacote acadêmico canônico inválido.',
      },
      performance.now() - started,
    );
  }
  const database = env.GRADEBOOK_DATABASE as GradebookPostgresWritePortV1 | undefined;
  if (!database)
    return response({ transportVersion: 9, state: 'unavailable' }, performance.now() - started);
  const canonical = payload as GradebookImportPersistenceRequestV9;
  const observer = createImportPerformanceObserverV1();
  observation.observer = observer;
  observation.operation = canonical.operation;
  observation.payloadBytes = bytes;
  observation.offerCount = canonical.operation === 'persist-notas' ? canonical.ofertas.length : 0;
  // Diagnostics are replaced only by a complete diagnostic observation, including [].
  // Academic persistence must not clear another tab's newer evidence or erase it on failure.
  try {
    // A student the system's Relação does not have is left out (and reported), not the whole file.
    let sent: GradebookImportPersistenceRequestV9 = canonical;
    let unbound: GradebookRelationWarningV9[] = [];
    if (isNotesRequestV1(canonical)) {
      // One read of the Relação, with names: the numbers it has and, for rule 14, who they are.
      const relation = await relationNamesV1(database, canonical.ano);
      const checked = holdManualRelationChecksV1(canonical, relation);
      sent = checked.request;
      unbound = checked.warnings;
    }
    const result = withUnboundWarningsV1(
      await createGradebookImportService(observer.wrap(database), observer, session.oid).execute(
        sent,
      ),
      unbound,
    );
    observation.outcome = result.state;
    if (result.state === 'applied') afterCommit(session);
    // A Relação applied here: the OneDrive sync reads that year's teacher workbooks again, so a
    // student added now gets the grades the workbooks already had.
    if (result.state === 'applied' && sent.operation === 'persist-relacao') {
      const sync = env.NOTAS_SYNC_SERVICE as OneDriveSyncServiceBindingV1 | undefined;
      const actor = { id: session.oid, name: session.name || session.username || session.oid };
      if (sync)
        waitUntil(
          Promise.resolve()
            .then(() => sync.handle(actor, { action: 'reread-year', year: sent.ano }))
            // The nightly check rereads every workbook anyway; the delay is logged, not hidden.
            .catch((cause: unknown) =>
              console.warn(
                JSON.stringify({
                  message: 'gradebook_relation_reread_failed',
                  year: sent.ano,
                  error: cause instanceof Error ? cause.name : 'unknown',
                }),
              ),
            ),
        );
    }
    return response(result, performance.now() - started);
  } finally {
    observation.handlerMs = performance.now() - started;
  }
}
/** The V9 answer to an error the route throws (method, size, origin, session, role, failure). */
export function importPersistenceErrorResponseV9(error: unknown): Response {
  const status = requestErrorStatusV1(error, 500);
  const state = failureStateOfV1(status);
  const value: GradebookImportPersistenceResponseV9 =
    state === 'invalid-request'
      ? {
          transportVersion: 9,
          state,
          reason: error instanceof Error ? error.message : 'Pedido inválido.',
        }
      : { transportVersion: 9, state };
  if (status >= 500)
    console.error(
      JSON.stringify({
        message: 'gradebook_relational_import_failed',
        // Only the error class: a message here may carry academic data.
        error: error instanceof Error ? error.name : 'unknown',
      }),
    );
  return Response.json(value, { status });
}
export const onRequest: PagesFunction<RuntimeEnv> = async (context) => {
  const started = performance.now();
  const observation = createImportObservationV1();
  try {
    const env = validateEnv((context as Context).env);
    const routed = await withOfficialGradebookDatabaseV1(env, (executionEnv) =>
      handleGradebookImportPersistenceV9(
        (context as Context).request,
        executionEnv,
        gradebookAfterCommitV1(env, (work) => context.waitUntil(work)),
        observation,
        (work) => context.waitUntil(work),
      ),
    );
    // The official wrapper has now finished its close boundary as well as the outer commit.
    observation.lifecycleCompleted = true;
    return withSecurityHeaders(
      withCommitDiagnostics(
        routed ?? Response.json({ transportVersion: 9, state: 'unavailable' }, { status: 503 }),
        observation,
      ),
      true,
    );
  } catch (error) {
    if (observation.observer) observation.outcome = 'unavailable';
    return withSecurityHeaders(
      withCommitDiagnostics(importPersistenceErrorResponseV9(error), observation),
      true,
    );
  } finally {
    if (observation.observer) {
      emitImportPerformanceV1({
        operation: observation.operation,
        outcome: observation.outcome ?? 'unavailable',
        handlerMs: observation.handlerMs,
        requestLifecycleMs: performance.now() - started,
        payloadBytes: observation.payloadBytes,
        offerCount: observation.offerCount,
        commitDiagnostics: commitDiagnostics(observation),
        ...observation.observer.snapshot(),
      });
    }
  }
};
