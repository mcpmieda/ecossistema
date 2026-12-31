import { PHOTO_AVATAR_BATCH_PATH_V1 } from '../../shared/student-photos/avatar-batch-v1';
import { SPOKEN_PATH_V1 } from '../../shared/teachers/assistant-v1';
import { PAPER_PATH_V1 } from '../../shared/teachers/paper-v1';
import { TEACHER_PHOTO_PATH_V1, TEACHERS_PORTAL_PATH_V1 } from '../../shared/teachers/portal-v1';
import type { RuntimeEnv } from '../env';

/** What answers at the teachers' own address: their portal and its sign-in, nothing of the Centro. */
const OWN_PATHS = new Set<string>([
  '/auth/login',
  '/auth/callback',
  '/auth/logout',
  TEACHERS_PORTAL_PATH_V1,
  TEACHER_PHOTO_PATH_V1,
  SPOKEN_PATH_V1,
  PAPER_PATH_V1,
  PHOTO_AVATAR_BATCH_PATH_V1,
]);

/**
 * The environment as the address it was asked at. The teachers' portal has one of its own in this same
 * site (`TEACHERS_ORIGIN`), and there the request, its cookies and the way back from the Microsoft
 * sign-in are of that address. Anything else asked there meets the official one, which refuses it.
 */
export function envAtV1(env: RuntimeEnv, request: Request): RuntimeEnv {
  const { origin, pathname } = new URL(request.url);
  return origin === env.TEACHERS_ORIGIN && OWN_PATHS.has(pathname)
    ? { ...env, OFFICIAL_ORIGIN: origin }
    : env;
}
