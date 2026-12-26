import { tableCopiesV1, type TableCopyV1 } from '../../backup/table-copy-v1';
import type { PortalCompositionEnvV1 } from './config-v1';
import { portalDatabaseV1 } from './database-v1';

/**
 * The part of the school's copy that only the Portal reaches (BN-DEC-138), asked by the
 * notas-onedrive-sync Worker: the accounts with their cards and passwords, the Políticas, the
 * timetable, the calendar and the photos' permissions. A card and a password are of no use without
 * QR_HMAC_KEYS and PASSWORD_PEPPER, which only Cloudflare has. Sessions, the audit and what the Portal
 * prepares again from the marks are not copied.
 */
const PORTAL_TABLES_V1 = `n.nspname='student_portal'
    AND c.relname IN ('account','password_credential','qr_credential','setting',
      'school_bells_v1','school_calendar_v1')
  OR n.nspname='student_photos' AND c.relname='portal_delivery_v1'`;

export const backupTablesV1 = (env: PortalCompositionEnvV1): Promise<TableCopyV1[]> =>
  portalDatabaseV1(env, 'cleanup', (sql) =>
    sql.begin(async (tx) => {
      const copies: TableCopyV1[] = [];
      for await (const copy of tableCopiesV1(async (text) => tx.unsafe(text), PORTAL_TABLES_V1))
        copies.push(copy);
      return copies;
    }),
  );

const STORAGE_V1 = 'https://knzzyqgafdkwzjmdrfea.supabase.co/storage/v1/object/authenticated';
const PHOTO_V1 = /^(?:student|library)-photos(?:\/[A-Za-z0-9_-]+)+\.webp$/u;
const PHOTOS_A_CALL_V1 = 25;

/** The files of these photos, `bucket/path`; null for the one the storage did not give. */
export async function backupPhotosV1(
  env: PortalCompositionEnvV1,
  paths: unknown,
): Promise<(Uint8Array | null)[]> {
  const key = env.PHOTO_STORAGE_SERVICE_KEY;
  if (
    !key ||
    !Array.isArray(paths) ||
    paths.length > PHOTOS_A_CALL_V1 ||
    !paths.every((path): path is string => typeof path === 'string' && PHOTO_V1.test(path))
  )
    throw new Error('backup-photos-invalid');
  return Promise.all(
    paths.map(async (path) => {
      try {
        const response = await fetch(`${STORAGE_V1}/${path}`, {
          headers: { apikey: key, Authorization: `Bearer ${key}` },
          redirect: 'manual',
          signal: AbortSignal.timeout(20_000),
        });
        if (response.ok) return new Uint8Array(await response.arrayBuffer());
        await response.body?.cancel();
      } catch {
        // Not given now: told as null, and asked for again in an hour.
      }
      return null;
    }),
  );
}
