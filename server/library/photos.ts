import type { RuntimeEnv } from '../env';
import { HttpError } from '../http/security';
import { storageKeyV1 } from '../platform/test-year-v1';
import { ISBN, naturalName, upper } from '../../shared/library/library';
import { one, Refusal, rows, today, type Db, type Tx } from './db';

/** Book photos: WebP files in the private bucket library-photos, with the photos' own key. */
const STORAGE = 'https://knzzyqgafdkwzjmdrfea.supabase.co/storage/v1/object/library-photos';
export const PHOTO_MAX_BYTES = 1024 * 1024;

function storageHeaders(env: RuntimeEnv, extra: Record<string, string> = {}): Headers {
  if (!env.PHOTO_STORAGE_SERVICE_KEY) throw new HttpError(503, 'Unavailable');
  const { key } = storageKeyV1(env.PHOTO_STORAGE_SERVICE_KEY);
  return new Headers({ apikey: key, Authorization: `Bearer ${key}`, ...extra });
}

const isWebp = (bytes: Uint8Array) =>
  bytes.length > 12 &&
  new TextDecoder().decode(bytes.subarray(0, 4)) === 'RIFF' &&
  new TextDecoder().decode(bytes.subarray(8, 12)) === 'WEBP';

/**
 * Another cover comes: the old one leaves first, since the unique index is checked row by row. With
 * the book locked, of two covers chosen at the same moment the last one stays and none is refused.
 */
async function dropCover(tx: Tx, titleId: number): Promise<void> {
  await tx.executeNative('SELECT 1 FROM library.title WHERE id = $1 FOR UPDATE', [titleId]);
  await tx.executeNative('UPDATE library.photo SET cover = false WHERE title_id = $1 AND cover', [
    titleId,
  ]);
}

/**
 * Stores a photo of a title: the cover, a copy's state (copyId) or one taken at a return (loanId,
 * whose copy it shows).
 */
export async function addPhoto(
  db: Db,
  env: RuntimeEnv,
  input: {
    titleId: number;
    copyId: number | null;
    loanId: number | null;
    cover: boolean;
    bytes: Uint8Array;
  },
): Promise<number> {
  if (!isWebp(input.bytes)) throw new Refusal(400, 'A foto não pôde ser lida. Tente outra.');
  const title = await one(db, 'SELECT 1 FROM library.title WHERE id = $1', [input.titleId]);
  if (!title) throw new Refusal(404, 'Este livro não existe mais.');
  if (
    input.copyId !== null &&
    !(await one(db, 'SELECT 1 FROM library.copy WHERE id = $1 AND title_id = $2', [
      input.copyId,
      input.titleId,
    ]))
  )
    throw new Refusal(404, 'Este exemplar não existe mais.');
  const path = `t${input.titleId}/${crypto.randomUUID()}.webp`;
  const upload = await fetch(`${STORAGE}/${path}`, {
    method: 'POST',
    headers: storageHeaders(env, { 'Content-Type': 'image/webp', 'x-upsert': 'false' }),
    body: input.bytes.slice().buffer,
    redirect: 'manual',
  });
  await upload.body?.cancel();
  if (!upload.ok) throw new HttpError(502, 'Photo storage failed');
  try {
    return await db.transaction(async (tx) => {
      if (input.cover) await dropCover(tx, input.titleId);
      const created = await one<{ id: number }>(
        tx,
        `INSERT INTO library.photo (title_id, loan_id, copy_id, cover, path, taken_on)
         VALUES ($1, (SELECT id FROM library.loan WHERE id = $2),
           coalesce($5::int, (SELECT copy_id FROM library.loan WHERE id = $2)), $3::int = 1, $4, $6)
         RETURNING id`,
        // A number: the production driver sends any boolean parameter that is not true as false.
        [input.titleId, input.loanId, input.cover ? 1 : 0, path, input.copyId, today()],
      );
      return Number(created!.id);
    });
  } catch (error) {
    await removeFiles(env, [path]);
    throw error;
  }
}

export async function setCover(db: Db, id: number): Promise<void> {
  await db.transaction(async (tx) => {
    const photo = await one<{ title_id: number }>(
      tx,
      'SELECT title_id FROM library.photo WHERE id = $1',
      [id],
    );
    if (!photo) throw new Refusal(404, 'Esta foto não existe mais.');
    await dropCover(tx, photo.title_id);
    await tx.executeNative('UPDATE library.photo SET cover = true WHERE id = $1', [id]);
  });
}

/** The file goes for good; nothing of the photo is kept (owner decision, spec §5.3). */
export async function deletePhoto(db: Db, env: RuntimeEnv, id: number): Promise<void> {
  const photo = await one<{ path: string }>(
    db,
    'DELETE FROM library.photo WHERE id = $1 RETURNING path',
    [id],
  );
  if (photo) await removeFiles(env, [photo.path]);
}

/** Removes files from Storage. A failure only leaves an unreachable file behind: it is logged. */
export async function removeFiles(env: RuntimeEnv, paths: string[]): Promise<void> {
  if (!paths.length || !storageKeyV1(env.PHOTO_STORAGE_SERVICE_KEY ?? '').removes) return;
  try {
    const response = await fetch(STORAGE, {
      method: 'DELETE',
      headers: storageHeaders(env, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ prefixes: paths }),
      redirect: 'manual',
    });
    await response.body?.cancel();
    if (!response.ok) throw new Error(`status ${response.status}`);
  } catch (error) {
    console.error(
      JSON.stringify({
        event: 'library_photo_remove_failed',
        files: paths.length,
        error: String(error),
      }),
    );
  }
}

/** The image, for a signed-in librarian only; private cache, since a path never changes. */
export async function photoResponse(db: Db, env: RuntimeEnv, id: number): Promise<Response> {
  const [photo] = await rows<{ path: string }>(db, 'SELECT path FROM library.photo WHERE id = $1', [
    id,
  ]);
  if (!photo) throw new Refusal(404, 'Esta foto não existe mais.');
  const file = await fetch(
    `${STORAGE.replace('/object/', '/object/authenticated/')}/${photo.path}`,
    {
      headers: storageHeaders(env),
      redirect: 'manual',
    },
  );
  if (!file.ok || !file.body) {
    await file.body?.cancel();
    throw new HttpError(502, 'Photo storage failed');
  }
  return new Response(file.body, {
    headers: {
      'Content-Type': 'image/webp',
      'Cache-Control': 'private, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

/**
 * A book's data by its ISBN, from BrasilAPI; the cover from there or else from Open Library (only
 * the ISBN leaves the school). The cover comes as a data URL so the page turns it into WebP.
 */
export async function isbnLookup(isbn: string) {
  if (!ISBN.test(isbn)) throw new Refusal(400, 'ISBN inválido.');
  // Asked at once, not one after the other: the wait is the slower of the two. It never throws.
  const openLibrary = findCover(isbn);
  const response = await fetch(`https://brasilapi.com.br/api/isbn/v1/${isbn}`, {
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!response?.ok) await response?.body?.cancel();
  if (response?.status === 404)
    throw new Refusal(
      404,
      'Este ISBN não está nas bases de livros. Preencha à mão e tire a foto da capa.',
    );
  // The time limit covers the body too: one cut short is no answer.
  const book = (response?.ok ? await response.json().catch(() => null) : null) as {
    title?: string;
    subtitle?: string | null;
    authors?: string[];
    publisher?: string | null;
    year?: number | null;
    cover_url?: string | null;
  } | null;
  if (!book)
    throw new Refusal(502, 'A busca pelo ISBN não respondeu. Tente de novo ou preencha à mão.');
  // shortcut: the publishers' register lists the translators after the author with no mark, so
  // only the first name is taken; a co-author is added by hand in the form.
  const author = book.authors?.[0] ? naturalName(upper(book.authors[0])) || undefined : undefined;
  return {
    name: [book.title, book.subtitle].filter(Boolean).join(': ').toUpperCase(),
    authors: author ? [author] : [],
    publisher: book.publisher?.toUpperCase() ?? null,
    year: typeof book.year === 'number' ? book.year : null,
    cover: (book.cover_url ? await coverDataUrl(book.cover_url) : null) ?? (await openLibrary),
  };
}

/**
 * The cover of this very edition, by its ISBN. A search by title and author brought other editions'
 * covers (owner, 03/12/2026: "as fotos das capas estão todas erradas"): without one, a photo.
 */
export async function findCover(isbn: string): Promise<string | null> {
  return coverDataUrl(`https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`);
}

async function coverDataUrl(address: string): Promise<string | null> {
  try {
    const url = new URL(address);
    if (url.protocol !== 'https:') return null;
    const image = await fetch(url, { signal: AbortSignal.timeout(6000) });
    const type = image.headers.get('Content-Type')?.split(';')[0] ?? '';
    if (!image.ok || !/^image\/(jpeg|png|webp)$/u.test(type)) {
      await image.body?.cancel();
      return null;
    }
    const bytes = new Uint8Array(await image.arrayBuffer());
    if (bytes.length > PHOTO_MAX_BYTES) return null;
    let binary = '';
    for (const byte of bytes) binary += String.fromCodePoint(byte);
    return `data:${type};base64,${btoa(binary)}`;
  } catch {
    return null;
  }
}
