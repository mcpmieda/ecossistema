import type { z } from 'zod';
import {
  KEPT_BYTES_V1,
  KEPT_PICTURE_BYTES_V1,
  TEACHERS_KEEP_PATH_V1,
} from '../../../shared/teachers/keep-v1';
import { requireAuth } from '../../auth/session';
import type { RuntimeEnv } from '../../env';
import { requestErrorStatusV1 } from '../../http/request-error-v1';
import {
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  NO_STORE_HEADERS_V1,
  readBoundedBytes,
  readBoundedJson,
} from '../../http/security';
import { asksTestYearV1 } from '../../platform/test-year-v1';
import {
  dropKeptV1,
  enterKeepV1,
  keepAskSchemaV1,
  keepPictureV1,
  keepV1,
  keptIdSchemaV1,
  keptKindSchemaV1,
  listKeptV1,
  openKeptV1,
  openPictureV1,
  type KeepEntryV1,
} from '../application/teachers/keep-v1';
import { TeachersPortalClosedV1 } from '../application/teachers/portal-v1';
import {
  requireTransactionDatabaseV1,
  type GradebookPostgresWritePortV1,
} from '../persistence/postgres/postgres-database-v1';
import { personOf } from './teachers-portal-routes-v1';

const answer = (value: unknown, status = 200) =>
  Response.json(value, { status, headers: NO_STORE_HEADERS_V1 });
function formOf<Form extends z.ZodType>(form: Form, value: unknown): z.output<Form> {
  const parsed = form.safeParse(value);
  if (!parsed.success) throw new HttpError(400, 'Invalid request');
  return parsed.data;
}
/** An iPhone makes no WebP. */
const PICTURES = ['image/webp', 'image/jpeg'];
/** Its address has the version of it. */
const KEPT_A_YEAR = { 'Cache-Control': 'private, max-age=31536000, immutable' };

async function servePictureV1(request: Request, entry: KeepEntryV1, piece: PieceAskedV1) {
  if (request.method === 'GET') {
    const there = await openPictureV1(entry, piece.id);
    if (!there) return new Response(null, { status: 404, headers: NO_STORE_HEADERS_V1 });
    return new Response(there.body, {
      headers: { ...KEPT_A_YEAR, 'Content-Type': there.httpMetadata!.contentType! },
    });
  }
  const bytes = await readBoundedBytes(request, {
    maxBytes: KEPT_PICTURE_BYTES_V1,
    allowedContentTypes: PICTURES,
  });
  const type = request.headers.get('Content-Type')!.split(';', 1)[0]!.trim().toLowerCase();
  return answer(await keepPictureV1(entry, piece, bytes, type));
}
type PieceAskedV1 = {
  readonly kind: z.output<typeof keptKindSchemaV1>;
  readonly id: string;
};

async function serveKeepV1(request: Request, env: RuntimeEnv): Promise<Response> {
  const asked = new URL(request.url).searchParams;
  const person = personOf(await requireAuth(request, env), asked);
  const database = requireTransactionDatabaseV1(
    env.GRADEBOOK_DATABASE as GradebookPostgresWritePortV1,
  );
  const kind = formOf(keptKindSchemaV1, asked.get('de'));
  const entry = await enterKeepV1(env, database, person, asksTestYearV1(request));
  if (request.method === 'GET' && !asked.has('id')) return answer(await listKeptV1(entry, kind));
  const piece = { kind, id: formOf(keptIdSchemaV1, asked.get('id')) };
  if (asked.has('miniatura') && request.method !== 'DELETE')
    return servePictureV1(request, entry, piece);
  if (request.method === 'GET') return answer(await openKeptV1(entry, piece));
  const known = formOf(keptIdSchemaV1.nullable(), asked.get('marca'));
  if (request.method === 'DELETE') return answer(await dropKeptV1(entry, piece, known));
  const ask = formOf(keepAskSchemaV1, await readBoundedJson(request, KEPT_BYTES_V1));
  return answer(await keepV1(entry, piece, known, ask));
}

/** The boards of the Lousa and the experiments of the Laboratório, of whoever is signed in. */
export async function handleTeachersKeepRequestV1(
  request: Request,
  env: RuntimeEnv,
): Promise<Response | null> {
  if (new URL(request.url).pathname !== TEACHERS_KEEP_PATH_V1) return null;
  enforceOfficialOrigin(request, env);
  if (request.method !== 'GET') enforceWriteOrigin(request, env);
  try {
    return await serveKeepV1(request, env);
  } catch (cause) {
    if (cause instanceof TeachersPortalClosedV1)
      return answer({ state: 'closed', testWeeks: cause.testWeeks }, cause.status);
    const status = requestErrorStatusV1(cause, 503);
    // Never whose it is, nor what it is called.
    if (status >= 500)
      console.error(
        JSON.stringify({
          event: 'teachers_keep_failed',
          error: cause instanceof Error ? cause.name : 'unknown',
        }),
      );
    return answer({ state: 'away' }, status);
  }
}
