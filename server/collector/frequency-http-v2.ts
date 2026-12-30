import { z } from 'zod';
import {
  FREQUENCY_BODY_BYTES_V2,
  frequencyRequestV2,
  type FrequencyActorV2,
  type FrequencyRequestV2,
} from '../../shared/attendance-contracts/frequency-v2';
import type { RuntimeEnv } from '../env';
import { requireAuth, AuthenticationError } from '../auth/session';
import { requireRole, AuthorizationError } from '../auth/roles';
import { readBoundedJson, enforceWriteOrigin, HttpError } from '../http/security';
import {
  createFrequencyServiceV2,
  DEVICE_ONLY_OPERATIONS_V2,
  FrequencyErrorV2,
} from '../attendance/service-v2';
import {
  frequencyFailureDetailV2,
  recordFrequencyFailureV2,
  type FrequencyFailureOriginV2,
} from '../attendance/failure-log-v2';
import { bringTeachersV1 } from '../gradebook/application/teachers/teachers-panel-v1';
import type { GradebookPostgresDatabaseV1 } from '../gradebook/persistence/postgres/postgres-database-v1';
import { withOfficialGradebookDatabaseV1 } from '../gradebook/persistence/postgres/official-gradebook-database-v1';
import { CollectorAccessErrorV1, type CollectorAccessServiceV1 } from './access-service-v1';
import { collectStudentReportV2 } from '../attendance/student-report-v2';
import { collectionNoticeTicketV1, setCollectionNoticeV1 } from './collection-notice-v1';

const reply = (value: unknown, status = 200) =>
  Response.json(value, {
    status,
    headers: {
      'Cache-Control': 'no-store, private',
      Pragma: 'no-cache',
      Vary: 'Cookie, Authorization',
    },
  });
const proofSchema = z
  .object({
    deviceId: z.uuid(),
    nonce: z.string().regex(/^[A-Za-z0-9_-]{43}$/u),
    signature: z.string().regex(/^[A-Za-z0-9_-]{86}$/u),
  })
  .strict();
const collectorRequestSchema = z
  .object({ proof: proofSchema, payload: frequencyRequestV2 })
  .strict();
/** Expected while a reserve computer waits, the school is paused or the year is not read yet: not
 * failures. */
// 'payload-required' is the expected answer to an unchanged diary the server cannot confirm.
const ROUTINE = new Set(['lease-busy', 'paused', 'year-closed', 'payload-required']);

function failed(error: unknown): Response {
  if (error instanceof FrequencyErrorV2)
    return reply({ contractVersion: 2, state: error.code }, error.status);
  if (error instanceof AuthenticationError)
    return reply({ contractVersion: 2, state: 'not-authorized' }, 401);
  if (
    error instanceof AuthorizationError ||
    (error instanceof CollectorAccessErrorV1 && error.reason !== 'unavailable')
  )
    return reply({ contractVersion: 2, state: 'not-authorized' }, 403);
  if (error instanceof HttpError)
    return reply({ contractVersion: 2, state: 'invalid-request' }, error.status);
  if (error instanceof z.ZodError)
    return reply({ contractVersion: 2, state: 'invalid-request' }, 400);
  return reply({ contractVersion: 2, state: 'unavailable' }, 503);
}
function database(env: RuntimeEnv): GradebookPostgresDatabaseV1 {
  const value = env.GRADEBOOK_DATABASE as GradebookPostgresDatabaseV1 | undefined;
  if (!value?.transaction) throw new Error('frequency-database-unavailable');
  return value;
}
function failureDetail(error: unknown, db: GradebookPostgresDatabaseV1): string {
  if (error instanceof FrequencyErrorV2) return error.detail;
  try {
    return frequencyFailureDetailV2(error, db.lastFailure());
  } catch {
    return frequencyFailureDetailV2(error);
  }
}
function classOf(payload: FrequencyRequestV2): number | null {
  return 'classId' in payload && typeof payload.classId === 'number' ? payload.classId : null;
}

/** The week just read may bring a class a subject, or a subject another teacher. The reading is kept
 * already: a failure here leaves it for the next one, or for the Painel dos Professores. */
async function bringSubjects(db: GradebookPostgresDatabaseV1, year: number): Promise<void> {
  try {
    await bringTeachersV1(db, year);
  } catch (error) {
    const name = error instanceof Error ? error.name : 'unknown';
    console.warn(JSON.stringify({ event: 'class_subjects_unavailable', error: name }));
  }
}

/** Runs one authorized operation; a failure is recorded after its transaction rolled back. */
async function execute(
  env: RuntimeEnv,
  origin: FrequencyFailureOriginV2,
  payload: FrequencyRequestV2,
  actor: FrequencyActorV2,
): Promise<Response> {
  let waiting: unknown;
  const result = await withOfficialGradebookDatabaseV1(env, async (execution) => {
    const db = database(execution);
    try {
      // The automatic student report runs its Conciliação steps outside the school row's transaction.
      if (payload.operation === 'student-report-collect')
        return reply(await collectStudentReportV2(db, execution, payload, actor));
      const answer = await createFrequencyServiceV2(db).execute(payload, actor);
      if ('waiting' in answer) waiting = answer.waiting;
      if (payload.operation === 'schedule-collect') await bringSubjects(db, payload.academicYear);
      return reply(
        payload.operation === 'status' && actor.deviceId
          ? { ...answer, noticeTicket: await collectionNoticeTicketV1(env, actor.deviceId) }
          : answer,
      );
    } catch (error) {
      const code = error instanceof FrequencyErrorV2 ? error.code : 'unavailable';
      if (!ROUTINE.has(code))
        await recordFrequencyFailureV2(db, {
          origin,
          operation: payload.operation,
          code,
          detail: failureDetail(error, db),
          deviceId: actor.deviceId ?? null,
          classId: classOf(payload),
        });
      throw error;
    }
  });
  // Only after the transaction: a notice of a request that was rolled back would call for nothing.
  if (typeof waiting === 'boolean') await setCollectionNoticeV1(env, waiting);
  return result ?? reply({ contractVersion: 2, state: 'unavailable' }, 503);
}

/** Payload-bound device proof is the only desktop authority. No browser cookie authorizes a device.
 * Reached only through handleCollectorRequestV1, which already admits only the official origin. */
export async function handleCollectorFrequencyRequestV2(
  request: Request,
  env: RuntimeEnv,
  access: Pick<CollectorAccessServiceV1, 'authorizeFrequency'>,
): Promise<Response> {
  try {
    if (request.method !== 'POST')
      return reply({ contractVersion: 2, state: 'invalid-request' }, 405);
    if (request.headers.has('Origin') && request.headers.get('Origin') !== env.OFFICIAL_ORIGIN)
      return reply({ contractVersion: 2, state: 'not-authorized' }, 403);
    const input = collectorRequestSchema.parse(
      await readBoundedJson(request, FREQUENCY_BODY_BYTES_V2),
    );
    const actor = await access.authorizeFrequency(input.proof, input.payload);
    return await execute(env, 'collector', input.payload, actor);
  } catch (error) {
    return failed(error);
  }
}

/** Same service and rules; the site's verified ADMINISTRADOR session is independent of the device grant.
 * The router (functions/[[path]].ts) already refused any other origin (enforceOfficialOrigin). */
export async function handleFrequencyAdminRequestV2(
  request: Request,
  env: RuntimeEnv,
): Promise<Response | null> {
  if (new URL(request.url).pathname !== '/api/gradebook/frequency/v2') return null;
  try {
    if (request.method !== 'POST')
      return reply({ contractVersion: 2, state: 'invalid-request' }, 405);
    enforceWriteOrigin(request, env);
    const session = await requireAuth(request, env);
    requireRole(session.roles, 'ADMINISTRADOR');
    const input = frequencyRequestV2.parse(await readBoundedJson(request, FREQUENCY_BODY_BYTES_V2));
    if (DEVICE_ONLY_OPERATIONS_V2.has(input.operation))
      return reply({ contractVersion: 2, state: 'not-authorized' }, 403);
    return await execute(env, 'admin', input, {
      mode: 'admin',
      actorId: session.oid,
      tenantId: env.TENANT_ID,
    });
  } catch (error) {
    return failed(error);
  }
}
