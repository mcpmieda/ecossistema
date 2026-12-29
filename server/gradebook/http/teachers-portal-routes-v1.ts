import {
  TEACHER_PHOTO_PATH_V1,
  TEACHERS_PORTAL_PATH_V1,
  type TeachersPortalAnswerV1,
} from '../../../shared/teachers/portal-v1';
import { AuthorizationError } from '../../auth/roles';
import { requireAuth, type Session } from '../../auth/session';
import type { RuntimeEnv } from '../../env';
import { requestErrorStatusV1 } from '../../http/request-error-v1';
import {
  enforceOfficialOrigin,
  enforceWriteOrigin,
  HttpError,
  NO_STORE_HEADERS_V1,
  readBoundedJson,
} from '../../http/security';
import { readAbsencesV1 } from '../application/teachers/absences-v1';
import { readClassHistoryV1 } from '../application/teachers/class-history-v1';
import { changeTeachersPortalV1 } from '../application/teachers/portal-changes-v1';
import {
  portalIdSchemaV1,
  teacherAccountSchemaV1,
  teachersPortalChangeSchemaV1,
} from '../application/teachers/portal-request-v1';
import {
  readTeachersPortalV1,
  TeachersPortalClosedV1,
  type PortalPersonV1,
} from '../application/teachers/portal-v1';
import { RefusedV1 } from '../application/teachers/portal-scope-v1';
import { readRecoveriesV1 } from '../application/teachers/recoveries-v1';
import { teacherPhotoV1 } from '../application/teachers/teacher-photo-v1';
import {
  requireTransactionDatabaseV1,
  type GradebookPostgresWritePortV1,
} from '../persistence/postgres/postgres-database-v1';

/** A picture, or that there is none, by who may see it: the panel shows two dozen of them. */
const KEPT_A_DAY = { 'Cache-Control': 'private, max-age=86400' };
const answer = (value: unknown, status = 200) =>
  Response.json(value, { status, headers: NO_STORE_HEADERS_V1 });

/** What is read of one class, by its name in the address. */
const OF_A_CLASS_V1 = { recuperacao: readRecoveriesV1, historico: readClassHistoryV1 };

/** A teacher or, in the place of the one asked for (`professor`), an administrator. */
function personOf({ oid, name, roles }: Session, asked: string | null): PortalPersonV1 {
  const admin = roles.includes('ADMINISTRADOR');
  if (!admin && !roles.includes('PROFESSOR')) throw new AuthorizationError();
  if (asked === null || asked === oid) return { oid, name, admin };
  if (!admin) throw new AuthorizationError();
  const as = teacherAccountSchemaV1.safeParse(asked);
  if (!as.success) throw new HttpError(400, 'Invalid request');
  return { oid, name, admin, as: as.data };
}

/** The teachers' portal: what a teacher sees and saves of their own classes. */
export async function handleTeachersPortalRequestV1(
  request: Request,
  env: RuntimeEnv,
): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== TEACHERS_PORTAL_PATH_V1 && url.pathname !== TEACHER_PHOTO_PATH_V1)
    return null;
  enforceOfficialOrigin(request, env);
  if (request.method === 'POST') enforceWriteOrigin(request, env);
  try {
    const person = personOf(await requireAuth(request, env), url.searchParams.get('professor'));
    const database = requireTransactionDatabaseV1(
      env.GRADEBOOK_DATABASE as GradebookPostgresWritePortV1,
    );
    if (url.pathname === TEACHER_PHOTO_PATH_V1) {
      const photo = await teacherPhotoV1(env, database, person.as ?? person.oid);
      if (!photo) return new Response(null, { status: 404, headers: KEPT_A_DAY });
      return new Response(Buffer.from(photo.base64, 'base64'), {
        headers: { ...KEPT_A_DAY, 'Content-Type': photo.type },
      });
    }
    if (request.method === 'GET') {
      for (const [name, readOf] of Object.entries(OF_A_CLASS_V1)) {
        const asked = url.searchParams.get(name);
        if (asked === null) continue;
        const id = portalIdSchemaV1.safeParse(asked);
        if (!id.success) throw new HttpError(400, 'Invalid request');
        return answer(await readOf(database, person, id.data));
      }
      return answer(
        url.searchParams.has('faltas')
          ? await readAbsencesV1(database, person)
          : await readTeachersPortalV1(database, person),
      );
    }
    const change = teachersPortalChangeSchemaV1.safeParse(await readBoundedJson(request, 65_536));
    if (!change.success)
      return answer({ state: 'refused', reason: 'invalid' } satisfies TeachersPortalAnswerV1, 400);
    const result = await changeTeachersPortalV1(database, person, change.data);
    return answer(result, result.state === 'refused' ? 409 : 200);
  } catch (cause) {
    if (cause instanceof TeachersPortalClosedV1) return answer({ state: 'closed' }, cause.status);
    if (cause instanceof RefusedV1)
      return answer(
        { state: 'refused', reason: cause.reason } satisfies TeachersPortalAnswerV1,
        409,
      );
    return answer({ state: 'unavailable' }, requestErrorStatusV1(cause, 503));
  }
}
