import {
  SCHOOL_LETTERHEAD_MAX_BYTES_V1,
  SCHOOL_LETTERHEAD_PATH_V1,
  isSchoolLetterheadV1,
} from '../../shared/school-letterhead-v1';
import { capabilitiesForSession, requireCapability } from '../auth/capabilities';
import { AuthorizationError } from '../auth/roles';
import { AuthenticationError, requireAuth } from '../auth/session';
import type { RuntimeEnv } from '../env';
import {
  prodDbConnectionStringV1,
  withShortDatabaseV1,
} from '../gradebook/persistence/postgres/postgres-database-v1';
import {
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  readBoundedBytes,
  withSecurityHeaders,
} from '../http/security';

export type SchoolLetterheadPortV1 = {
  read(): Promise<Uint8Array<ArrayBuffer> | null>;
  write(image: Uint8Array, actor: string): Promise<void>;
};

const hexV1 = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
const bytesV1 = (hex: string) =>
  Uint8Array.from({ length: hex.length / 2 }, (_, index) =>
    Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16),
  );

/** The one row of admin-preferences 0002; the database port carries bytes as hex text. */
function postgresLetterheadV1(connectionString: string): SchoolLetterheadPortV1 {
  return {
    read: () =>
      withShortDatabaseV1(connectionString, async (db) => {
        const rows = await db.query<{ image: string }>(
          "SELECT encode(image_jpeg,'hex') AS image FROM admin_preferences.school_letterhead_v1 WHERE id=1",
          [],
        );
        return rows[0] ? bytesV1(rows[0].image) : null;
      }),
    write: (image, actor) =>
      withShortDatabaseV1(connectionString, async (db) => {
        await db.query(
          `INSERT INTO admin_preferences.school_letterhead_v1(id,image_jpeg,updated_by)
           VALUES(1,decode($1,'hex'),$2::uuid)
           ON CONFLICT(id) DO UPDATE SET image_jpeg=excluded.image_jpeg,
             updated_by=excluded.updated_by,updated_at=statement_timestamp()`,
          [hexV1(image), actor],
        );
      }),
  };
}

let overridePortV1: SchoolLetterheadPortV1 | null | undefined;
/** Tests replace the database; `undefined` restores it. */
export function setSchoolLetterheadPortForTestsV1(
  port: SchoolLetterheadPortV1 | null | undefined,
): void {
  overridePortV1 = port;
}
function portV1(env: RuntimeEnv): SchoolLetterheadPortV1 | null {
  if (overridePortV1 !== undefined) return overridePortV1;
  const connectionString = prodDbConnectionStringV1(env);
  return connectionString ? postgresLetterheadV1(connectionString) : null;
}

function statusV1(error: unknown): number {
  if (error instanceof AuthenticationError) return 401;
  if (error instanceof AuthorizationError) return 403;
  return error instanceof HttpError && error.status < 500 ? error.status : 503;
}

/**
 * The school's letterhead (owner request of 06/12/2026): anyone signed in to the Centro reads it,
 * for the sheets that carry it; only the administrator changes it, in Configurações. 404 while
 * none was chosen.
 */
export async function handleSchoolLetterheadRequestV1(
  request: Request,
  env: RuntimeEnv,
): Promise<Response | null> {
  if (new URL(request.url).pathname !== SCHOOL_LETTERHEAD_PATH_V1) return null;
  const answer = (status: number, body: BodyInit | null = null, headers?: HeadersInit) =>
    withSecurityHeaders(new Response(body, { status, headers }), true);
  try {
    enforceOfficialOrigin(request, env);
    if (request.method !== 'GET' && request.method !== 'PUT')
      throw new HttpError(405, 'Method not allowed');
    const session = await requireAuth(request, env);
    const port = portV1(env);
    if (!port) throw new HttpError(503, 'Unavailable');
    if (request.method === 'PUT') {
      enforceWriteOrigin(request, env);
      requireCapability(capabilitiesForSession(session), 'platform.settings.write');
      const image = await readBoundedBytes(request, {
        maxBytes: SCHOOL_LETTERHEAD_MAX_BYTES_V1,
        allowedContentTypes: ['image/jpeg'],
      });
      if (!isSchoolLetterheadV1(image)) throw new HttpError(400, 'Invalid request');
      await port.write(image, session.oid);
      console.log(JSON.stringify({ event: 'school_letterhead_changed', bytes: image.length }));
      return answer(204);
    }
    const image = await port.read();
    return image ? answer(200, image, { 'Content-Type': 'image/jpeg' }) : answer(404);
  } catch (error) {
    const status = statusV1(error);
    if (status >= 500)
      console.error(
        JSON.stringify({
          event: 'school_letterhead_failed',
          message: error instanceof Error ? error.name : 'unknown',
        }),
      );
    return answer(status);
  }
}
