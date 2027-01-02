import { SCHOOL_LETTERHEAD_PATH_V1 } from '../../shared/school-letterhead-v1';
import { PHOTO_AVATAR_BATCH_PATH_V1 } from '../../shared/student-photos/avatar-batch-v1';
import { ALOUD_PATH_V1 } from '../../shared/teachers/robot-voice-v1';
import { SPOKEN_PATH_V1 } from '../../shared/teachers/assistant-v1';
import {
  TEACHERS_CLOUD_FILE_PATH_V1,
  TEACHERS_CLOUD_PATH_V1,
} from '../../shared/teachers/cloud-v1';
import { TEACHERS_KEEP_PATH_V1 } from '../../shared/teachers/keep-v1';
import { PAPER_PATH_V1 } from '../../shared/teachers/paper-v1';
import { TEACHER_PHOTO_PATH_V1, TEACHERS_PORTAL_PATH_V1 } from '../../shared/teachers/portal-v1';
import type { RuntimeEnv } from '../env';
import { asksTestYearV1, centroOnTestYearV1 } from '../platform/test-year-v1';

/** What answers at the teachers' own address: their portal and its sign-in, nothing of the Centro. */
const OWN_PATHS = new Set<string>([
  '/auth/login',
  '/auth/callback',
  '/auth/logout',
  TEACHERS_PORTAL_PATH_V1,
  TEACHER_PHOTO_PATH_V1,
  SPOKEN_PATH_V1,
  ALOUD_PATH_V1,
  PAPER_PATH_V1,
  TEACHERS_CLOUD_PATH_V1,
  TEACHERS_CLOUD_FILE_PATH_V1,
  TEACHERS_KEEP_PATH_V1,
  PHOTO_AVATAR_BATCH_PATH_V1,
]);

/**
 * The environment as the address it was asked at. The teachers' portal has one of its own in this same
 * site (`TEACHERS_ORIGIN`), and there the request, its cookies and the way back from the Microsoft
 * sign-in are of that address. Anything else asked there meets the official one, which refuses it. And it is
 * of the school or of its test year, as the page that asks.
 */
export function envAtV1(env: RuntimeEnv, request: Request): RuntimeEnv {
  const { origin, pathname } = new URL(request.url);
  // A test that a teacher prints has the school's letterhead, which is only changed in the Centro.
  const isOwn =
    OWN_PATHS.has(pathname) || (pathname === SCHOOL_LETTERHEAD_PATH_V1 && request.method === 'GET');
  const here = asksTestYearV1(request) ? centroOnTestYearV1(env) : env;
  return origin === env.TEACHERS_ORIGIN && isOwn ? { ...here, OFFICIAL_ORIGIN: origin } : here;
}
