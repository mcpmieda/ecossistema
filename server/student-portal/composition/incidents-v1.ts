import { z } from 'zod';
import type { PortalCompositionEnvV1 } from './config-v1';
import { portalKeysV1 } from './config-v1';
import { portalDatabaseV1 } from './database-v1';
import { portalServingV1 } from '../maintenance/serving-gate-v1';
import { SessionServiceV1 } from '../auth/session-service-v1';
import { sessionCookieTokenV1 } from '../http/auth/handler-v1';
import {
  portalRequestOriginAllowedV1,
  portalSessionJsonV1,
  portalYearOfV1,
} from '../runtime/http-v1';
import { readBoundedJson } from '../../http/security';
import { checkPortalOperationV1, portalRouteFailureV1 } from '../observability/operation-burst-v1';
import { checkPortalAnonymousV1 } from '../observability/anonymous-peer-v1';
import { attendanceShownV1 } from '../policies/attendance-v1';
import { jsonOf } from './schedule-v1';

// The student's own Smecel records and the family's "Estou ciente" (attendance 0016). The whole
// description, as the Smecel has it; the session decides the student.
const incidentSchema = z
  .object({
    id: z.uuid(),
    kind: z.string().min(1).max(80),
    date: z.iso.date(),
    classLabel: z.string().min(1).max(300),
    leaveFrom: z.iso.date().nullable(),
    leaveTo: z.iso.date().nullable(),
    leaveDays: z.number().int().min(0).max(366).nullable(),
    description: z.string().min(1).max(8000),
    acknowledgedAt: z.string().nullable(),
  })
  .strict();
const readSchema = z.object({ incidents: z.array(incidentSchema).max(500) }).strict();
const ackSchema = z.discriminatedUnion('state', [
  z.object({ state: z.literal('acknowledged'), acknowledgedAt: z.string() }).strict(),
  z.object({ state: z.literal('changed') }).strict(),
]);
const bodySchema = z.object({ id: z.uuid() }).strict();
const HIDDEN = Symbol('incidents-hidden');
const ACK_BODY_BYTES = 256;
const instant = (value: string | null) => (value === null ? null : new Date(value).toISOString());
const response = portalSessionJsonV1;
const fail = (state: string, status: number) => response({ contractVersion: 1, state }, status);

/** The request body: a small JSON object with the version confirmed, nothing else, read bounded. */
async function acknowledgedIdOf(request: Request): Promise<string | null> {
  try {
    const parsed = bodySchema.safeParse(await readBoundedJson(request, ACK_BODY_BYTES));
    return parsed.success ? parsed.data.id : null;
  } catch {
    return null;
  }
}

export async function servePortalIncidentsV1(
  request: Request,
  env: PortalCompositionEnvV1,
): Promise<Response> {
  if (!portalRequestOriginAllowedV1(request, env.PORTAL_ENVIRONMENT, env.PORTAL_ORIGIN))
    return fail('forbidden', 403);
  const acknowledging = new URL(request.url).pathname === '/api/student/incidents/acknowledge';
  if (request.method !== (acknowledging ? 'POST' : 'GET')) return fail('invalid-request', 405);
  if (!portalServingV1(env.PORTAL_SERVING_ENABLED)) return fail('unavailable', 503);
  const token = sessionCookieTokenV1(request);
  if (!token) return fail('unauthenticated', 401);
  const version = acknowledging ? await acknowledgedIdOf(request) : null;
  if (acknowledging && !version) return fail('invalid-request', 400);
  try {
    await checkPortalAnonymousV1(env, 'incidents-entry', request);
    const keys = portalKeysV1(env);
    const year = portalYearOfV1(request);
    // A confirmation writes, so it runs in the account's locked transaction; the list is a snapshot.
    const result = await portalDatabaseV1(env, 'self', (sql) =>
      new SessionServiceV1(
        sql,
        keys.cryptoPort,
        undefined,
        !acknowledging,
        (accountId) => checkPortalOperationV1(env.PORTAL_SESSION_ACCOUNT, 'session', accountId),
        year,
      ).withAuthorized(token, async (context, tx, session) => {
        // Política Ocorrências: off for this student's level hides the records entirely.
        if (!attendanceShownV1(context, 'showIncidents')) return HIDDEN;
        const { academicYear } = context.student;
        if (acknowledging) {
          const rows = await tx.unsafe(
            'SELECT attendance.acknowledge_portal_incident_v1($1::uuid,$2::uuid,$3::uuid,$4::smallint) AS ack',
            [context.account.id, session.id, version, academicYear],
          );
          const raw = rows[0]?.ack;
          if (raw === null || raw === undefined) return null;
          const ack = ackSchema.parse(jsonOf(raw));
          return ack.state === 'changed'
            ? ack
            : { state: 'ready' as const, acknowledgedAt: instant(ack.acknowledgedAt) };
        }
        const rows = await tx.unsafe(
          'SELECT attendance.read_portal_incidents_v1($1::uuid,$2::uuid,$3::smallint) AS incidents',
          [context.account.id, session.id, academicYear],
        );
        const raw = rows[0]?.incidents;
        if (raw === null || raw === undefined) return null;
        const read = readSchema.parse(jsonOf(raw));
        const clock = await tx.unsafe('SELECT clock_timestamp() < $1::timestamptz AS active', [
          session.expiresAt,
        ]);
        if (clock[0]?.active !== true) return null;
        // The class is still read (attendance 0016) but not shown to the family, so it stays here.
        return {
          state: 'ready' as const,
          // As the Horário (schedule-v1.ts): only to who asked for a year by name.
          ...(year === undefined ? {} : { academicYear }),
          incidents: read.incidents.map(
            ({ leaveFrom, leaveTo, leaveDays, acknowledgedAt, classLabel: _class, ...item }) => ({
              ...item,
              // Only a suspension has a leave; any part the Smecel left blank stays null.
              leave:
                leaveFrom === null && leaveTo === null && leaveDays === null
                  ? null
                  : { from: leaveFrom, to: leaveTo, days: leaveDays },
              acknowledgedAt: instant(acknowledgedAt),
            }),
          ),
        };
      }),
    );
    if (result === HIDDEN) return fail('forbidden', 403);
    if (result === null) return fail('unauthenticated', 401);
    // The school edited or removed it since the page was read: the Portal reads again.
    if (result.state === 'changed') return fail('changed', 409);
    return response({ contractVersion: 1, ...result });
  } catch (error) {
    return portalRouteFailureV1(error, fail);
  }
}
