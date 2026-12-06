/**
 * The approved avatars this browser already downloaded, kept between visits so a list opens with its
 * photos (owner decision of 04/12/2026, PR #1608). They belong to the signed-in person: another
 * person, a sign-out or a refused read erases them, and the server still authorizes every read and
 * says whether each one is the current photo.
 */
const PREFIX_V1 = 'student-photos-v1:';
const URL_HEADER_V1 = 'X-Photo-Url';
const SHA_HEADER_V1 = 'X-Photo-Sha';

export interface StoredPhotoV1 {
  url: string;
  /** Null: the student has no photo. */
  image: Blob | null;
  sha?: string;
}

let store: Promise<Cache | null> = Promise.resolve(null);
/** What was read from the store and the memory of the page has not taken yet. */
let kept: readonly StoredPhotoV1[] = [];
let announce = (): void => undefined;

async function eraseV1(keep?: string) {
  for (const name of await caches.keys())
    if (name.startsWith(PREFIX_V1) && name !== keep) await caches.delete(name);
}

/** Opens the photos kept for this person and erases anyone else's. Resolved once they are read:
 * a screen that mounts after it has its photos with its rows. */
export async function openPhotoStoreV1(owner: string): Promise<void> {
  const name = PREFIX_V1 + owner;
  store = eraseV1(name)
    .then(() => caches.open(name))
    // Blocked or missing storage: the photos are simply downloaded on every visit.
    .catch(() => null);
  kept = await readPhotoStoreV1();
  announce();
}

/** The photos read from the store, each handed over once; `onMore` is told when others arrive. */
export function takeKeptPhotosV1(onMore: () => void): readonly StoredPhotoV1[] {
  announce = onMore;
  const taken = kept;
  kept = [];
  return taken;
}

/** Erases every kept photo; awaited before a sign-out leaves the page. */
export async function forgetPhotoStoreV1(): Promise<void> {
  store = Promise.resolve(null);
  kept = [];
  await eraseV1().catch(() => undefined);
}

async function readPhotoStoreV1(): Promise<StoredPhotoV1[]> {
  try {
    const responses = (await (await store)?.matchAll()) ?? [];
    return await Promise.all(
      responses.map(async (response) => ({
        url: response.headers.get(URL_HEADER_V1) ?? '',
        image: response.status === 204 ? null : await response.blob(),
        sha: response.headers.get(SHA_HEADER_V1) ?? undefined,
      })),
    );
  } catch {
    return [];
  }
}

/** Keeps the image under its SHA-256, or that the student has no photo (no image). */
export async function writePhotoStoreV1(
  url: string,
  image?: { bytes: ArrayBuffer; sha: string },
): Promise<void> {
  const headers = { [URL_HEADER_V1]: url, 'Content-Type': 'image/webp' };
  await (
    await store
  )
    ?.put(
      url,
      image
        ? new Response(image.bytes, { headers: { ...headers, [SHA_HEADER_V1]: image.sha } })
        : new Response(null, { status: 204, headers }),
    )
    .catch(() => undefined);
}
