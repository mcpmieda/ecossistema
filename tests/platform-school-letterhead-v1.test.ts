// @vitest-environment node
import { afterEach, beforeEach, expect, it } from 'vitest';
import { onRequest } from '../functions/[[path]]';
import { seal } from '../server/auth/sealed';
import { createApplicationSession, SESSION_COOKIE } from '../server/auth/session';
import { setSessionRevocationPortForTestsV1 } from '../server/auth/session-revocation-v1';
import {
  setSchoolLetterheadPortForTestsV1,
  type SchoolLetterheadPortV1,
} from '../server/platform/school-letterhead-http-v1';
import {
  SCHOOL_LETTERHEAD_MAX_BYTES_V1,
  SCHOOL_LETTERHEAD_PATH_V1,
  schoolLetterheadFitsV1,
} from '../shared/school-letterhead-v1';
import { testEnv } from './fixtures';

/** A JPEG that is only its header: enough to say its size, as the upload is checked. */
function jpeg(width: number, height: number, bytes = 0): Uint8Array {
  const head = [
    [0xff, 0xd8],
    [0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0],
    [0xff, 0xc0, 0, 17, 8, height >> 8, height & 255, width >> 8, width & 255],
    [3, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1],
  ].flat();
  const image = new Uint8Array(Math.max(bytes, head.length + 2));
  image.set(head);
  image.set([0xff, 0xd9], image.length - 2);
  return image;
}
let kept: Uint8Array<ArrayBuffer> | null;
const port: SchoolLetterheadPortV1 = {
  read: async () => kept,
  write: async (image) => {
    kept = Uint8Array.from(image);
  },
};
const cookie = async (roles: Parameters<typeof createApplicationSession>[0]['roles']) =>
  `${SESSION_COOKIE}=${await seal(
    createApplicationSession({
      oid: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      name: 'Pessoa sintética',
      roles,
    }),
    testEnv.SESSION_SECRET,
    'admin-session',
  )}`;
const serve = (init: RequestInit & { cookie?: string }) =>
  onRequest({
    request: new Request(testEnv.OFFICIAL_ORIGIN + SCHOOL_LETTERHEAD_PATH_V1, {
      ...init,
      headers: {
        ...(init.cookie ? { Cookie: init.cookie } : {}),
        Origin: testEnv.OFFICIAL_ORIGIN,
        ...init.headers,
      },
    }),
    env: testEnv,
    waitUntil: () => undefined,
  } as unknown as Parameters<typeof onRequest>[0]);
const put = (who: string, image: Uint8Array, type = 'image/jpeg') =>
  serve({
    method: 'PUT',
    cookie: who,
    headers: { 'Content-Type': type },
    body: Uint8Array.from(image),
  });

beforeEach(() => {
  kept = null;
  setSessionRevocationPortForTestsV1(null);
  setSchoolLetterheadPortForTestsV1(port);
});
afterEach(() => {
  setSessionRevocationPortForTestsV1(undefined);
  setSchoolLetterheadPortForTestsV1(undefined);
});

it('accepts the size of the school letterhead and the ones close to it', () => {
  expect(schoolLetterheadFitsV1(2769, 353)).toBe(true);
  expect(schoolLetterheadFitsV1(2000, 255)).toBe(true);
  expect(schoolLetterheadFitsV1(2400, 280)).toBe(true);
  // Too small to print sharp, a sheet lying down, a square picture.
  expect(schoolLetterheadFitsV1(800, 102)).toBe(false);
  expect(schoolLetterheadFitsV1(3508, 2480)).toBe(false);
  expect(schoolLetterheadFitsV1(1500, 1500)).toBe(false);
});

it('only the administrator changes the letterhead, and only for a JPEG of its size', async () => {
  const admin = await cookie(['ADMINISTRADOR']);
  const teacher = await cookie(['PROFESSOR']);
  const image = jpeg(2000, 255, 4096);

  expect((await serve({})).status).toBe(401);
  expect((await serve({ cookie: teacher })).status).toBe(404);
  expect((await put(teacher, image)).status).toBe(403);
  expect((await put(admin, image, 'image/png')).status).toBe(415);
  expect((await put(admin, jpeg(1500, 1500, 4096))).status).toBe(400);
  // A header alone, of the right size: no picture in it.
  expect((await put(admin, jpeg(2000, 255))).status).toBe(400);
  expect((await put(admin, new Uint8Array(4096))).status).toBe(400);
  expect((await put(admin, jpeg(2000, 255, SCHOOL_LETTERHEAD_MAX_BYTES_V1 + 1))).status).toBe(413);
  expect(kept).toBeNull();

  expect((await put(admin, image)).status).toBe(204);
  // Anyone signed in reads it, for the sheets that carry it; never from a cache.
  const read = await serve({ cookie: teacher });
  expect(read.status).toBe(200);
  expect(read.headers.get('Content-Type')).toBe('image/jpeg');
  expect(read.headers.get('Cache-Control')).toContain('no-store');
  expect(new Uint8Array(await read.arrayBuffer())).toEqual(image);
});

it('answers unavailable while the database has no place for it', async () => {
  setSchoolLetterheadPortForTestsV1({
    read: () => Promise.reject(new Error('42P01')),
    write: () => Promise.reject(new Error('42P01')),
  });
  expect((await serve({ cookie: await cookie(['PROFESSOR']) })).status).toBe(503);
});
