// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import {
  BACKUP_LIMIT_BYTES_V1,
  expiredBackupsV1,
  runBackupV1,
} from '../../server/backup/run-backup-v1';

const DAY = 86_400_000;
const days = (from: string, count: number) =>
  Array.from({ length: count }, (_, index) =>
    new Date(Date.parse(from) + index * DAY).toISOString().slice(0, 10),
  );

/** The bucket night after night: today's copy goes in, the expired ones leave. */
function nights(from: string, count: number, size: number) {
  let copies: { key: string; size: number }[] = [];
  let most = 0;
  for (const day of days(from, count)) {
    copies.push({ key: `banco/${day}.zip`, size });
    const expired = expiredBackupsV1(copies, day);
    copies = copies.filter(({ key }) => !expired.includes(key));
    most = Math.max(most, copies.length * size);
  }
  return { days: copies.map(({ key }) => key.slice(6, 16)), most };
}

describe('which copies stay', () => {
  it('keeps 30 days, the last of each of 12 months and the last of each of 5 years', () => {
    const { days: kept, most } = nights('2026-12-24', 8 * 365, 2_000_000);
    expect(kept.at(-1)).toBe('2034-12-21');
    expect(kept.slice(-30)).toEqual(days('2034-11-22', 30));
    expect(kept.slice(0, -30)).toEqual([
      '2030-12-31',
      '2031-12-31',
      '2032-12-31',
      '2033-12-31',
      '2034-01-31',
      '2034-02-28',
      '2034-03-31',
      '2034-04-30',
      '2034-05-31',
      '2034-06-30',
      '2034-07-31',
      '2034-08-31',
      '2034-09-30',
      '2034-10-31',
    ]);
    // 2 MB a copy, eight years: under 1% of what R2 gives for free.
    expect(most).toBeLessThan(100_000_000);
  });

  it('never passes the limit: the oldest leave first and the last one always stays', () => {
    const { days: kept, most } = nights('2026-12-24', 120, 90_000_000);
    expect(most).toBeLessThanOrEqual(BACKUP_LIMIT_BYTES_V1);
    expect(kept).toEqual(days('2027-04-12', 11));
    expect(nights('2026-12-24', 5, BACKUP_LIMIT_BYTES_V1 + 1).days).toEqual(['2026-12-28']);
  });
});

describe('the nightly run', () => {
  // America/Bahia is UTC-3.
  const at = (day: string, time: string) => Date.parse(`${day}T${time}:00-03:00`);
  function setup(stored: string[] = []) {
    const objects = stored.map((day) => ({ key: `banco/${day}.zip`, size: 1_500_000 }));
    const calls: string[] = [];
    const env = {
      COPIA: {
        list: vi.fn(async () => ({ objects: [...objects] })),
        put: vi.fn(async (key: string, value: Uint8Array) => {
          calls.push(`put ${key}`);
          objects.push({ key, size: value.length });
        }),
        delete: vi.fn(async (keys: string[]) => void calls.push(`delete ${keys.join()}`)),
      },
      ALERT_EMAIL: {
        send: vi.fn(async (_: { subject: string; text: string }) => undefined),
      },
    };
    const copy = vi.fn(async () => new Uint8Array(1_500_000));
    return { env, calls, copy };
  }

  it('makes one copy a day, from 3h10 on, and deletes only after storing', async () => {
    const { env, calls, copy } = setup(['2026-10-15', '2026-10-31', '2026-12-23']);
    for (const time of ['00:10', '02:10', '03:00', '03:09', '03:11'])
      expect(await runBackupV1(env, at('2026-12-24', time), copy)).toBe('not-now');
    expect(env.COPIA.list).not.toHaveBeenCalled();
    expect(await runBackupV1(env, at('2026-12-24', '03:10'), copy)).toBe('copied');
    expect(await runBackupV1(env, at('2026-12-24', '04:10'), copy)).toBe('done');
    expect(copy).toHaveBeenCalledExactlyOnceWith(env, '2026-12-24');
    expect(calls).toEqual(['put banco/2026-12-24.zip', 'delete banco/2026-10-15.zip']);
    expect(env.ALERT_EMAIL.send).not.toHaveBeenCalled();
  });

  it('tries again every hour, tells the school at 8h10 and touches no earlier copy', async () => {
    const { env, calls, copy } = setup(['2026-12-23']);
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    copy.mockRejectedValue(new Error('database away'));
    for (const hour of ['03', '04', '05', '06', '07'])
      expect(await runBackupV1(env, at('2026-12-24', `${hour}:10`), copy)).toBe('failed');
    expect(env.ALERT_EMAIL.send).not.toHaveBeenCalled();
    expect(await runBackupV1(env, at('2026-12-24', '08:10'), copy)).toBe('failed');
    expect(env.ALERT_EMAIL.send).toHaveBeenCalledOnce();
    expect(env.ALERT_EMAIL.send.mock.calls[0]![0].subject).toContain('não foi feita');
    copy.mockResolvedValue(new Uint8Array(1));
    expect(await runBackupV1(env, at('2026-12-24', '09:10'), copy)).toBe('copied');
    expect(calls).toEqual(['put banco/2026-12-24.zip']);
    // Without the binding it is a failure too, never a silence.
    expect(await runBackupV1({}, at('2026-12-24', '10:10'), copy)).toBe('failed');
    log.mockRestore();
  });

  it('once a month tells how many copies there are and how much of the free space they use', async () => {
    const { env, copy } = setup(days('2026-12-24', 8));
    await runBackupV1(env, at('2027-01-01', '03:10'), copy);
    const { subject, text } = env.ALERT_EMAIL.send.mock.calls[0]![0];
    expect(subject).toBe('Cópia de segurança das notas em dia');
    expect(text).toContain('Cloudflare: 9. Espaço usado: 13,5 MB, dos 10.000 MB');
  });
});
