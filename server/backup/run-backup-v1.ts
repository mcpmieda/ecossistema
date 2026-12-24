import { sha256HexV1 } from '../../shared/sha256-hex-v1';
import { schoolClockOfV1 } from '../../shared/locale-format-v1';
import {
  createGradebookPostgresDatabaseV1,
  prodDbConnectionStringV1,
  type GradebookPostgresDatabaseV1,
} from '../gradebook/persistence/postgres/postgres-database-v1';
import { sendAlertEmailV1, type AlertEmailBindingV1 } from '../platform/alert-email-v1';
import { attendanceBackupV1, schoolBackupV1 } from './school-backup-v1';
import type { TableCopyV1 } from './table-copy-v1';

/**
 * The copy of the school (BN-DEC-137 and 138) in the private R2 bucket `ecossistema-copia`, outside
 * Supabase: `banco/` every day, `frequencia/` every week, and in `fotos/` each photo once, by the
 * address it has in the storage. The list of the bucket is the only state.
 */
interface StoredV1 {
  readonly key: string;
  readonly size: number;
  readonly uploaded: Date;
}
export interface BackupBucketV1 {
  list(options: { cursor?: string }): Promise<{
    readonly objects: readonly StoredV1[];
    readonly truncated: boolean;
    readonly cursor?: string;
  }>;
  put(key: string, value: Uint8Array, options: { sha256: string }): Promise<unknown>;
  delete(keys: string[]): Promise<void>;
}
/** What only the Portal reaches: its own tables and the files of the photos. */
export interface PortalBackupBindingV1 {
  backupTables(): Promise<readonly TableCopyV1[]>;
  backupPhotos(paths: readonly string[]): Promise<readonly (Uint8Array | null)[]>;
}
export interface BackupEnvV1 {
  readonly COPIA?: BackupBucketV1;
  readonly PROD_DB?: { readonly connectionString: string };
  readonly PORTAL_SCHEDULER?: PortalBackupBindingV1;
  readonly ALERT_EMAIL?: AlertEmailBindingV1;
}

const DAY_MS_V1 = 86_400_000;
const FREE_BYTES_V1 = 10_000_000_000;
/** R2 charges past 10 GB (responsável, 23/12/2026: never near it). The bucket stops at a tenth. */
export const BACKUP_LIMIT_BYTES_V1 = FREE_BYTES_V1 / 10;

/** `banco/2026-12-24.zip`: the day of a copy. */
const dayOfV1 = (key: string) => key.slice(-14, -4);

/**
 * The copies of a folder to delete once today's is stored. Kept: the last 30 days, the last copy of
 * each of the last 12 months and of the last 5 years; past the limit, counting what the rest of the
 * bucket takes, the oldest leave first. Today's always stays.
 */
export function expiredBackupsV1(
  copies: readonly Pick<StoredV1, 'key' | 'size'>[],
  today: string,
  otherBytes = 0,
): string[] {
  const oldestDaily = new Date(Date.parse(today) - 29 * DAY_MS_V1).toISOString().slice(0, 10);
  const months = new Set<string>();
  const years = new Set<string>();
  let bytes = otherBytes;
  return [...copies]
    .sort((a, b) => (a.key < b.key ? 1 : -1))
    .filter(({ key, size }, index) => {
      const day = dayOfV1(key);
      const month = day.slice(0, 7);
      const year = day.slice(0, 4);
      const kept =
        day >= oldestDaily ||
        (!months.has(month) && months.size < 12) ||
        (!years.has(year) && years.size < 5);
      months.add(month);
      years.add(year);
      if (kept) bytes += size;
      return index > 0 && (!kept || bytes > BACKUP_LIMIT_BYTES_V1);
    })
    .map(({ key }) => key);
}

async function storedV1(bucket: BackupBucketV1): Promise<StoredV1[]> {
  const stored: StoredV1[] = [];
  let cursor: string | undefined;
  do {
    const page = await bucket.list(cursor === undefined ? {} : { cursor });
    stored.push(...page.objects);
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor !== undefined);
  return stored;
}

/** R2 refuses what arrives different from what was sent. */
const putV1 = async (bucket: BackupBucketV1, key: string, bytes: Uint8Array) =>
  bucket.put(key, bytes, { sha256: await sha256HexV1(bytes) });

async function withSchoolV1<T>(
  env: BackupEnvV1,
  read: (database: GradebookPostgresDatabaseV1) => Promise<T>,
): Promise<T> {
  const database = await createGradebookPostgresDatabaseV1(prodDbConnectionStringV1(env) ?? '', {
    maximumConnections: 1,
  });
  try {
    return await read(database);
  } finally {
    await database.close();
  }
}

type ResultV1 = 'done' | 'copied';

/** One zip in `folder` every so many days; only after it is stored does an old one leave. */
async function keepFileV1(
  env: BackupEnvV1,
  today: string,
  { folder, everyDays }: { readonly folder: string; readonly everyDays: number },
  copy: () => Promise<Uint8Array>,
): Promise<ResultV1> {
  const stored = await storedV1(env.COPIA!);
  const copies = stored.filter(({ key }) => key.startsWith(folder));
  const due = new Date(Date.parse(today) - (everyDays - 1) * DAY_MS_V1).toISOString().slice(0, 10);
  if (copies.some(({ key }) => dayOfV1(key) >= due)) return 'done';
  const bytes = await copy();
  const key = `${folder}${today}.zip`;
  await putV1(env.COPIA!, key, bytes);
  const others = stored.filter((item) => !item.key.startsWith(folder));
  const expired = expiredBackupsV1(
    [...copies, { key, size: bytes.length }],
    today,
    others.reduce((sum, { size }) => sum + size, 0),
  );
  if (expired.length > 0) await env.COPIA!.delete(expired);
  return 'copied';
}

const PHOTOS_V1 = 'fotos/';
/** Each photo is copied again after so many days: one the system no longer has is known by its age,
 * and leaves after twice that (30 to 60 days after it was deleted). */
const PHOTO_DAYS_V1 = 30;
/** Photos of one call to the Portal: 25 of up to 1 MB fit in what a call may bring (32 MB), and an
 * invocation may call another Worker 32 times. */
const PHOTOS_A_CALL_V1 = 25;
const PHOTO_CALLS_V1 = 8;

/** What is missing or old in `fotos/`, a part each hour; and what left the system leaves too. */
export async function keepPhotosV1(
  env: BackupEnvV1,
  now: number,
  readPaths: (env: BackupEnvV1) => Promise<readonly string[]> = photoPathsV1,
): Promise<ResultV1> {
  const copiedAt = new Map(
    (await storedV1(env.COPIA!))
      .filter(({ key }) => key.startsWith(PHOTOS_V1))
      .map(({ key, uploaded }) => [key, uploaded.getTime()]),
  );
  const keys = (await readPaths(env)).map((path) => `${PHOTOS_V1}${path}`);
  const at = (key: string) => copiedAt.get(key) ?? 0;
  const due = keys
    .filter((key) => now - at(key) > PHOTO_DAYS_V1 * DAY_MS_V1)
    .sort((a, b) => at(a) - at(b))
    .slice(0, PHOTOS_A_CALL_V1 * PHOTO_CALLS_V1);
  let unread = 0;
  for (let from = 0; from < due.length; from += PHOTOS_A_CALL_V1) {
    const part = due.slice(from, from + PHOTOS_A_CALL_V1);
    const photos = await env.PORTAL_SCHEDULER!.backupPhotos(
      part.map((key) => key.slice(PHOTOS_V1.length)),
    );
    await Promise.all(
      part.map(async (key, index) => {
        const bytes = photos[index];
        if (bytes) await putV1(env.COPIA!, key, bytes);
        else unread += 1;
      }),
    );
  }
  const current = new Set(keys);
  const gone = [...copiedAt]
    .filter(([key, time]) => !current.has(key) && now - time > 2 * PHOTO_DAYS_V1 * DAY_MS_V1)
    .map(([key]) => key);
  if (gone.length > 0) await env.COPIA!.delete(gone.slice(0, 1000));
  // The others are safe already; the ones the storage did not give are asked for again.
  if (unread > 0) throw new Error(`photos-unread-${unread}`);
  return due.length > 0 ? 'copied' : 'done';
}

/** The photos the system shows, as bucket and path in the storage. */
const photoPathsV1 = (env: BackupEnvV1): Promise<readonly string[]> =>
  withSchoolV1(env, async (database) => {
    const rows = await database.query<{ path: string }>(
      `SELECT 'student-photos/'||storage_path AS path FROM student_photos.asset_delivery_v1
        WHERE storage_path IS NOT NULL
      UNION SELECT 'library-photos/'||path FROM library.photo ORDER BY 1`,
      [],
    );
    return rows.map(({ path }) => path);
  });

export interface BackupJobV1 {
  /** In the notice of a failure: "a cópia de segurança ... não foi feita". */
  readonly of: string;
  run(env: BackupEnvV1, today: string, now: number): Promise<ResultV1>;
}
/** By the minute of the hour, from 3h on: each in its own invocation, with its own memory and time. */
const JOBS_V1: Readonly<Record<number, BackupJobV1>> = {
  10: {
    of: 'das notas e dos cadastros',
    run: async (env, today) => {
      const result = await keepFileV1(env, today, { folder: 'banco/', everyDays: 1 }, () =>
        withSchoolV1(env, (database) =>
          schoolBackupV1(database, today, () => env.PORTAL_SCHEDULER!.backupTables()),
        ),
      );
      if (result === 'copied' && today.endsWith('-01')) await monthlyNoticeV1(env);
      return result;
    },
  },
  20: {
    of: 'da frequência',
    run: (env, today) =>
      keepFileV1(env, today, { folder: 'frequencia/', everyDays: 7 }, () =>
        withSchoolV1(env, (database) => attendanceBackupV1(database, today)),
      ),
  },
  30: { of: 'das fotos', run: (env, _today, now) => keepPhotosV1(env, now) },
};

/** Asked by the cron every minute; what fails is tried again an hour later. */
export async function runBackupV1(
  env: BackupEnvV1,
  scheduledTime: number,
  jobs = JOBS_V1,
): Promise<ResultV1 | 'not-now' | 'failed'> {
  const { date, seconds } = schoolClockOfV1(scheduledTime);
  const hour = Math.floor(seconds / 3600);
  const job = hour < 3 ? undefined : jobs[Math.floor(seconds / 60) % 60];
  if (!job) return 'not-now';
  try {
    return await job.run(env, date, scheduledTime);
  } catch (cause) {
    console.error(
      JSON.stringify({
        event: 'school-backup-failed',
        of: job.of,
        error: String(cause).slice(0, 200),
      }),
    );
    // Hourly tries since 3h: told once a day, so a failure is never silent.
    if (hour === 8)
      await sendAlertEmailV1(
        env.ALERT_EMAIL,
        `Aviso do sistema: a cópia de segurança ${job.of} não foi feita`,
        [
          `Hoje, até as 8h, o sistema não conseguiu guardar a cópia de segurança ${job.of}. Ele tenta de novo a cada hora, e o que já foi copiado continua guardado.`,
          '',
          'Se este aviso chegar de novo amanhã, avise quem cuida do sistema.',
        ].join('\n'),
      );
    return 'failed';
  }
}

async function monthlyNoticeV1(env: BackupEnvV1): Promise<void> {
  const stored = await storedV1(env.COPIA!);
  const count = (folder: string) => stored.filter(({ key }) => key.startsWith(folder)).length;
  const megabytes = (value: number) =>
    `${(value / 1_000_000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`;
  await sendAlertEmailV1(
    env.ALERT_EMAIL,
    'Cópia de segurança em dia',
    [
      'Guardado na Cloudflare:',
      `- Cópias das notas, dos cadastros e da biblioteca, uma por dia: ${count('banco/')}`,
      `- Cópias da frequência, do horário e das ocorrências, uma por semana: ${count('frequencia/')}`,
      `- Fotos dos alunos e dos livros: ${count(PHOTOS_V1)}`,
      '',
      `Espaço usado: ${megabytes(stored.reduce((sum, { size }) => sum + size, 0))}, dos ${megabytes(FREE_BYTES_V1)} que ela dá de graça.`,
      '',
      'Para abrir uma cópia: painel da Cloudflare > R2 > ecossistema-copia > banco. Baixe o arquivo do dia.',
    ].join('\n'),
  );
}
