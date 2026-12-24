import { schoolClockOfV1 } from '../../shared/locale-format-v1';
import {
  createGradebookPostgresDatabaseV1,
  prodDbConnectionStringV1,
} from '../gradebook/persistence/postgres/postgres-database-v1';
import { sendAlertEmailV1, type AlertEmailBindingV1 } from '../platform/alert-email-v1';
import { schoolBackupV1 } from './school-backup-v1';

/**
 * The nightly copy of the school's data (BN-DEC-137): one zip a day in the private R2 bucket
 * `ecossistema-copia`, outside Supabase. The list of the bucket is the only state.
 */
export interface BackupBucketV1 {
  list(options: {
    prefix: string;
  }): Promise<{ readonly objects: readonly { readonly key: string; readonly size: number }[] }>;
  put(key: string, value: Uint8Array, options: { sha256: ArrayBuffer }): Promise<unknown>;
  delete(keys: string[]): Promise<void>;
}

export interface BackupEnvV1 {
  readonly COPIA?: BackupBucketV1;
  readonly PROD_DB?: { readonly connectionString: string };
  readonly ALERT_EMAIL?: AlertEmailBindingV1;
}

const PREFIX_V1 = 'banco/';
const keyV1 = (day: string) => `${PREFIX_V1}${day}.zip`;
const dayOfV1 = (key: string) => key.slice(PREFIX_V1.length, PREFIX_V1.length + 10);

const FREE_BYTES_V1 = 10_000_000_000;
/** R2 charges past 10 GB (responsável, 23/12/2026: never near it). The copies stop at a tenth. */
export const BACKUP_LIMIT_BYTES_V1 = FREE_BYTES_V1 / 10;

/**
 * The copies to delete once today's is stored. Kept: the last 30 days, the last copy of each of the
 * last 12 months and of the last 5 years; past the limit, the oldest leave first. Today's always stays.
 */
export function expiredBackupsV1(
  copies: readonly { readonly key: string; readonly size: number }[],
  today: string,
): string[] {
  const oldestDaily = new Date(Date.parse(today) - 29 * 86_400_000).toISOString().slice(0, 10);
  const months = new Set<string>();
  const years = new Set<string>();
  let bytes = 0;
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

async function schoolCopyV1(env: BackupEnvV1, day: string): Promise<Uint8Array> {
  const database = await createGradebookPostgresDatabaseV1(prodDbConnectionStringV1(env) ?? '', {
    maximumConnections: 1,
  });
  try {
    return await schoolBackupV1(database, day);
  } finally {
    await database.close();
  }
}

/** Asked by the cron every minute: at ten past each hour, from 3h10 on, until the day has its copy. */
export async function runBackupV1(
  env: BackupEnvV1,
  scheduledTime: number,
  copy: (env: BackupEnvV1, day: string) => Promise<Uint8Array> = schoolCopyV1,
): Promise<'not-now' | 'done' | 'copied' | 'failed'> {
  const { date, seconds } = schoolClockOfV1(scheduledTime);
  const hour = Math.floor(seconds / 3600);
  if (hour < 3 || Math.floor(seconds / 60) % 60 !== 10) return 'not-now';
  try {
    const { objects } = await env.COPIA!.list({ prefix: PREFIX_V1 });
    if (objects.some(({ key }) => key === keyV1(date))) return 'done';
    const bytes = await copy(env, date);
    // R2 refuses what arrives different from what was sent; only then an old copy leaves.
    await env.COPIA!.put(keyV1(date), bytes, {
      sha256: await crypto.subtle.digest('SHA-256', bytes as Uint8Array<ArrayBuffer>),
    });
    const copies = [...objects, { key: keyV1(date), size: bytes.length }];
    const expired = new Set(expiredBackupsV1(copies, date));
    if (expired.size > 0) await env.COPIA!.delete([...expired]);
    if (date.endsWith('-01'))
      await monthlyNoticeV1(
        env,
        copies.filter(({ key }) => !expired.has(key)),
      );
    return 'copied';
  } catch (cause) {
    console.error(
      JSON.stringify({ event: 'school-backup-failed', error: String(cause).slice(0, 200) }),
    );
    // Five hourly tries since 3h10: once a day, so a failure is never silent.
    if (hour === 8)
      await sendAlertEmailV1(
        env.ALERT_EMAIL,
        'Aviso do sistema: a cópia de segurança não foi feita',
        [
          'Hoje, até as 8h10, o sistema não conseguiu guardar a cópia de segurança das notas. Ele tenta de novo a cada hora, e as cópias anteriores continuam guardadas.',
          '',
          'Se este aviso chegar de novo amanhã, avise quem cuida do sistema.',
        ].join('\n'),
      );
    return 'failed';
  }
}

async function monthlyNoticeV1(
  env: BackupEnvV1,
  copies: readonly { readonly size: number }[],
): Promise<void> {
  const bytes = copies.reduce((sum, { size }) => sum + size, 0);
  const megabytes = (value: number) =>
    `${(value / 1_000_000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`;
  await sendAlertEmailV1(
    env.ALERT_EMAIL,
    'Cópia de segurança das notas em dia',
    [
      `Cópias guardadas na Cloudflare: ${copies.length}. Espaço usado: ${megabytes(bytes)}, dos ${megabytes(FREE_BYTES_V1)} que ela dá de graça.`,
      '',
      'Para abrir uma: painel da Cloudflare > R2 > ecossistema-copia > banco. Baixe o arquivo do dia e abra a pasta "Notas".',
    ].join('\n'),
  );
}
