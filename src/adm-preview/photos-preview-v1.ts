import {
  encodePhotoAvatarBatchV1,
  PHOTO_AVATAR_BATCH_PATH_V1,
  PHOTO_AVATAR_BATCH_TYPE_V1,
} from '../../shared/student-photos/avatar-batch-v1';
import type { PhotoCatalogStateV1 } from '../../shared/student-photos/catalog-v1';
import syntheticPortrait from './assets/synthetic-student-portrait.webp';

const PHOTO_ID = '10000000-0000-4000-8000-000000000001';
/** What the record knows of a photo that may be changed. */
const catalogV1 = (hasPortrait: boolean): PhotoCatalogStateV1 => ({
  version: 1,
  studentUid: PHOTO_ID,
  revision: hasPortrait ? PHOTO_ID : null,
  initialized: true,
  hasPortrait,
  hasAvatar: hasPortrait,
  pendingRequest: null,
  pendingKind: null,
  pendingStage: null,
  ownPending: false,
  portalReady: hasPortrait,
});

/** The students' photos of the local preview, which has no photo storage: with `?synthetic` in the
 * address everybody has the same synthetic portrait; without it, nobody has a photo. Nothing is
 * saved. */
export async function previewPhotosV1(
  nativeFetch: typeof fetch,
  path: string,
  init: RequestInit | undefined,
): Promise<Response> {
  const portrait = new URLSearchParams(window.location.search).has('synthetic')
    ? await nativeFetch(syntheticPortrait)
    : null;
  if (/\/admin\/(?:state|open)$/u.test(path))
    return Response.json({
      version: 1,
      state: 'catalog',
      traceId: PHOTO_ID,
      canWrite: true,
      catalog: catalogV1(portrait !== null),
    });
  if (path !== PHOTO_AVATAR_BATCH_PATH_V1) return portrait ?? new Response(null, { status: 404 });
  const { subjects } = JSON.parse(init?.body as string) as { subjects: readonly unknown[] };
  const image = portrait && new Uint8Array(await portrait.arrayBuffer());
  return new Response(encodePhotoAvatarBatchV1(subjects.map(() => image)).buffer as ArrayBuffer, {
    headers: { 'Content-Type': PHOTO_AVATAR_BATCH_TYPE_V1 },
  });
}
