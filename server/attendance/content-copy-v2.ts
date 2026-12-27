/**
 * The agendas and the calendar change a few times a year and go with every status of the Coletor,
 * thousands a day: 19 of its 23 KB. The database names each by the hash of its content and sends the
 * content only when Cloudflare's cache has no copy under that name, so a copy is never an old one.
 */

/** Only a name in the cache, under the site's own host as Cloudflare asks: no page answers there. */
const COPY_ADDRESS_V2 = 'https://admin.escolaieda.com/api/attendance-content/';
const COPY_SECONDS_V2 = 604_800;

export async function contentCopyV2(
  hash: string | null,
  read: () => Promise<unknown>,
): Promise<unknown> {
  if (hash === null) return null;
  // Absent outside Cloudflare (tests in Node): the content then comes from the database.
  const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  const address = COPY_ADDRESS_V2 + hash;
  try {
    const kept = await cache?.match(address);
    if (kept) return await kept.json();
  } catch {
    // An unreadable copy is no copy.
  }
  const content = await read();
  await cache
    ?.put(
      address,
      Response.json(content, { headers: { 'Cache-Control': `max-age=${COPY_SECONDS_V2}` } }),
    )
    .catch(() => undefined);
  return content;
}
