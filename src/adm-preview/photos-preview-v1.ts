import {
  encodePhotoAvatarBatchV1,
  PHOTO_AVATAR_BATCH_PATH_V1,
  PHOTO_AVATAR_BATCH_TYPE_V1,
} from '../../shared/student-photos/avatar-batch-v1';
import syntheticPortrait from './assets/synthetic-student-portrait.webp';

/** The students' photos of the local preview, which has no photo storage: with `?synthetic` in the
 * address everybody has the same synthetic portrait; without it, nobody has a photo. */
export async function previewPhotosV1(
  nativeFetch: typeof fetch,
  path: string,
  init: RequestInit | undefined,
): Promise<Response> {
  const portrait = new URLSearchParams(window.location.search).has('synthetic')
    ? await nativeFetch(syntheticPortrait)
    : null;
  if (path !== PHOTO_AVATAR_BATCH_PATH_V1) return portrait ?? new Response(null, { status: 404 });
  const { subjects } = JSON.parse(init?.body as string) as { subjects: readonly unknown[] };
  const image = portrait && new Uint8Array(await portrait.arrayBuffer());
  return new Response(encodePhotoAvatarBatchV1(subjects.map(() => image)).buffer as ArrayBuffer, {
    headers: { 'Content-Type': PHOTO_AVATAR_BATCH_TYPE_V1 },
  });
}
