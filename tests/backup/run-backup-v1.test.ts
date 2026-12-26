// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BACKUP_LIMIT_BYTES_V1,
  expiredBackupsV1,
  keepPhotosV1,
  runBackupV1,
  type BackupEnvV1,
} from '../../server/backup/run-backup-v1';
import { attendanceBackupV1, schoolBackupV1 } from '../../server/backup/school-backup-v1';
import { backupPhotosV1 } from '../../server/student-portal/composition/backup-v1';

/** The photos in the database, asked by the check of 8h40. */
const query = vi.hoisted(() => vi.fn());
vi.mock('../../server/backup/school-backup-v1', () => ({
  schoolBackupV1: vi.fn(),
  attendanceBackupV1: vi.fn(),
}));
vi.mock('../../server/gradebook/persistence/postgres/postgres-database-v1', () => ({
  prodDbConnectionStringV1: () => 'postgres://synthetic',
  createGradebookPostgresDatabaseV1: async () => ({ close: async () => undefined, query }),
}));

const DAY = 86_400_000;
const days = (from: string, count: number) =>
  Array.from({ length: count }, (_, index) =>
    new Date(Date.parse(from) + index * DAY).toISOString().slice(0, 10),
  );
// America/Bahia is UTC-3.
const at = (day: string, time: string) => Date.parse(`${day}T${time}:00-03:00`);

/** The folder night after night: today's copy goes in, the expired ones leave. */
function nights(from: string, count: number, size: number, otherBytes = 0) {
  let copies: { key: string; size: number }[] = [];
  let most = 0;
  for (const day of days(from, count)) {
    copies.push({ key: `banco/${day}.zip`, size });
    const expired = expiredBackupsV1(copies, day, otherBytes);
    copies = copies.filter(({ key }) => !expired.includes(key));
    most = Math.max(most, copies.length * size + otherBytes);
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

  it('never passes the limit, photos included: the oldest leave first, the last one stays', () => {
    const { days: kept, most } = nights('2026-12-24', 120, 90_000_000);
    expect(most).toBeLessThanOrEqual(BACKUP_LIMIT_BYTES_V1);
    expect(kept).toEqual(days('2027-04-12', 11));
    expect(nights('2026-12-24', 120, 90_000_000, 500_000_000).days).toEqual(days('2027-04-18', 5));
    expect(nights('2026-12-24', 5, BACKUP_LIMIT_BYTES_V1 + 1).days).toEqual(['2026-12-28']);
  });
});

/** The bucket, in pages of two as if it were large; `now` is when what arrives is stored. */
function setup(keys: Readonly<Record<string, string>> = {}) {
  const objects = new Map(
    Object.entries(keys).map(([key, day]) => [
      key,
      { key, size: 1_500_000, uploaded: new Date(at(day, '03:10')) },
    ]),
  );
  const calls: string[] = [];
  let now = 0;
  const env = {
    COPIA: {
      list: vi.fn(async ({ cursor = '0' }: { cursor?: string }) => {
        const from = Number(cursor);
        const rest = [...objects.values()].slice(from, from + 2);
        const truncated = from + 2 < objects.size;
        return { objects: rest, truncated, ...(truncated ? { cursor: String(from + 2) } : {}) };
      }),
      put: vi.fn(async (key: string, value: Uint8Array) => {
        calls.push(`put ${key}`);
        objects.set(key, { key, size: value.length, uploaded: new Date(now) });
      }),
      delete: vi.fn(async (gone: string[]) => {
        calls.push(`delete ${gone.join()}`);
        for (const key of gone) objects.delete(key);
      }),
    },
    PORTAL_SCHEDULER: {
      backupTables: vi.fn(async () => []),
      backupPhotos: vi.fn(async (paths: readonly string[]) =>
        paths.map((path): Uint8Array | null => new TextEncoder().encode(path)),
      ),
    },
    ALERT_EMAIL: { send: vi.fn(async (_: { subject: string; text: string }) => undefined) },
  } satisfies BackupEnvV1;
  const run = (time: number) => runBackupV1(env, (now = time));
  return { env, calls, objects, run, clock: (time: number) => (now = time) };
}
const school = vi.mocked(schoolBackupV1);
const attendance = vi.mocked(attendanceBackupV1);
afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});

describe('the nightly run', () => {
  it('copies the school once a day, from 3h10 on, and deletes only after storing', async () => {
    const { env, calls, run } = setup({
      'banco/2026-10-15.zip': '2026-10-15',
      'banco/2026-10-31.zip': '2026-10-31',
      'frequencia/2026-10-01.zip': '2026-10-01',
      'banco/2026-12-23.zip': '2026-12-23',
    });
    school.mockResolvedValue(new Uint8Array(9));
    for (const time of ['00:10', '02:10', '03:00', '03:09', '03:11'])
      expect(await run(at('2026-12-24', time))).toBe('not-now');
    expect(env.COPIA.list).not.toHaveBeenCalled();
    expect(await run(at('2026-12-24', '03:10'))).toBe('copied');
    expect(await run(at('2026-12-24', '04:10'))).toBe('done');
    expect(school).toHaveBeenCalledExactlyOnceWith(
      expect.anything(),
      '2026-12-24',
      expect.any(Function),
    );
    // What only the Portal reads comes from the Portal.
    await school.mock.calls[0]![2]();
    expect(env.PORTAL_SCHEDULER.backupTables).toHaveBeenCalledOnce();
    expect(calls).toEqual(['put banco/2026-12-24.zip', 'delete banco/2026-10-15.zip']);
    expect(env.ALERT_EMAIL.send).not.toHaveBeenCalled();
  });

  it('copies the attendance once a week', async () => {
    const { calls, run } = setup({ 'banco/2026-12-24.zip': '2026-12-24' });
    attendance.mockResolvedValue(new Uint8Array(9));
    for (const day of days('2026-12-24', 15)) await run(at(day, '03:20'));
    expect(calls).toEqual(
      ['2026-12-24', '2026-12-31', '2027-01-07'].map((day) => `put frequencia/${day}.zip`),
    );
  });

  it('tries again every hour and touches no earlier copy', async () => {
    const { env, calls, run } = setup({ 'banco/2026-12-23.zip': '2026-12-23' });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    school.mockRejectedValue(new Error('database away'));
    for (const hour of ['03', '04', '05', '06', '07', '08'])
      expect(await run(at('2026-12-24', `${hour}:10`))).toBe('failed');
    // The notice is of the check, which looks at what is stored.
    expect(env.ALERT_EMAIL.send).not.toHaveBeenCalled();
    school.mockResolvedValue(new Uint8Array(1));
    expect(await run(at('2026-12-24', '09:10'))).toBe('copied');
    expect(calls).toEqual(['put banco/2026-12-24.zip']);
    // Without the bindings it is a failure too, never a silence.
    for (const minute of ['10', '20', '30'])
      expect(await runBackupV1({}, at('2026-12-24', `10:${minute}`))).toBe('failed');
  });

  describe('at 8h40, what is stored', () => {
    const photo = 'student-photos/legacy/0.webp';
    const upToDate = {
      'banco/2026-12-24.zip': '2026-12-24',
      'frequencia/2026-12-18.zip': '2026-12-18',
      [`fotos/${photo}`]: '2026-11-24',
    };
    const check = async (keys: Readonly<Record<string, string>>) => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      const { env, run } = setup(keys);
      const result = await run(at('2026-12-24', '08:40'));
      const sent = env.ALERT_EMAIL.send.mock.calls.map(([{ text }]) => text);
      return { env, result, parts: sent.map((text) => text.match(/^- .+$/gmu)) };
    };

    it('says nothing when all of it is there', async () => {
      query.mockResolvedValue([{ path: photo }]);
      const { result, parts, env } = await check(upToDate);
      expect([result, parts]).toEqual(['checked', []]);
      expect(query).toHaveBeenCalledExactlyOnceWith(expect.any(String), ['2026-12-24']);
      expect(env.COPIA.put).not.toHaveBeenCalled();
    });

    it('tells the school when a copy was cut in the middle, with no failure reported', async () => {
      query.mockResolvedValue([{ path: photo }]);
      const { 'banco/2026-12-24.zip': _cut, ...yesterday } = upToDate;
      expect((await check({ ...yesterday, 'banco/2026-12-23.zip': '2026-12-23' })).parts).toEqual([
        ['- das notas e dos cadastros'],
      ]);
    });

    it('names in one notice each part that is missing or late', async () => {
      query.mockResolvedValue([{ path: photo }, { path: 'library-photos/t1/new.webp' }]);
      expect((await check(upToDate)).parts).toEqual([['- das fotos']]);
      query.mockResolvedValue([{ path: photo }]);
      expect(
        (
          await check({
            'frequencia/2026-12-17.zip': '2026-12-17',
            [`fotos/${photo}`]: '2026-11-22',
          })
        ).parts,
      ).toEqual([['- das notas e dos cadastros', '- da frequência', '- das fotos']]);
    });

    it('takes what it cannot check as missing', async () => {
      query.mockRejectedValue(new Error('database away'));
      expect((await check(upToDate)).parts).toEqual([['- das fotos']]);
      const { env } = setup();
      const alone = { ALERT_EMAIL: env.ALERT_EMAIL };
      expect(await runBackupV1(alone, at('2026-12-24', '08:40'))).toBe('missing');
      expect(env.ALERT_EMAIL.send.mock.calls[0]![0].text.match(/^- /gmu)).toHaveLength(3);
    });
  });

  it('once a month tells what is stored and how much of the free space it uses', async () => {
    const { env, run } = setup({
      ...Object.fromEntries(days('2026-12-24', 8).map((day) => [`banco/${day}.zip`, day])),
      'frequencia/2026-12-31.zip': '2026-12-31',
      'fotos/library-photos/t1/a.webp': '2026-12-31',
      'fotos/student-photos/legacy/b.webp': '2026-12-31',
    });
    school.mockResolvedValue(new Uint8Array(1_500_000));
    await run(at('2027-01-01', '03:10'));
    const { subject, text } = env.ALERT_EMAIL.send.mock.calls[0]![0];
    expect(subject).toBe('Cópia de segurança em dia');
    expect(text).toContain('uma por dia: 9\n');
    expect(text).toContain('uma por semana: 1\n');
    expect(text).toContain('livros: 2\n');
    expect(text).toContain('Espaço usado: 18 MB, dos 10.000 MB');
  });
});

describe('the photos', () => {
  const START = at('2026-12-24', '03:30');
  const paths = (count: number) =>
    Array.from({ length: count }, (_, index) => `student-photos/legacy/${index}.webp`);

  it('copies each one, a part each hour, and then only the new ones', async () => {
    const { env, calls, clock } = setup();
    let shown = paths(230);
    const hour = (index: number) =>
      keepPhotosV1(env, clock(START + index * 3_600_000), async () => shown);
    expect([await hour(0), await hour(1), await hour(2)]).toEqual(['copied', 'copied', 'done']);
    expect(calls).toHaveLength(230);
    expect(new Set(calls).size).toBe(230);
    expect(
      Math.max(...env.PORTAL_SCHEDULER.backupPhotos.mock.calls.map(([part]) => part.length)),
    ).toBe(25);
    shown = [...shown, 'library-photos/t1/new.webp'];
    expect(await hour(3)).toBe('copied');
    expect(calls.slice(230)).toEqual(['put fotos/library-photos/t1/new.webp']);
  });

  it('one deleted from the system stays for 30 to 60 days; the others never leave', async () => {
    const { env, calls, clock } = setup();
    const gone = 'student-photos/legacy/gone.webp';
    let shown = [...paths(3), gone];
    for (let day = 0; day < 400; day += 1) {
      if (day === 45) shown = paths(3);
      await keepPhotosV1(env, clock(START + day * DAY), async () => shown);
      const kept = calls.filter((call) => call === `delete fotos/${gone}`).length === 0;
      if (day < 45 + 30) expect(kept).toBe(true);
      if (day > 45 + 61) expect(kept).toBe(false);
    }
    expect(calls.filter((call) => call.startsWith('delete'))).toEqual([`delete fotos/${gone}`]);
  });

  it('one the storage does not give holds back none of the others and is a failure', async () => {
    const { env, calls, clock } = setup();
    env.PORTAL_SCHEDULER.backupPhotos.mockImplementation(async (asked) =>
      asked.map((path) => (path.endsWith('/0.webp') ? null : new Uint8Array(1))),
    );
    const run = (hour: number) =>
      keepPhotosV1(env, clock(START + hour * 3_600_000), async () => paths(230));
    await expect(run(0)).rejects.toThrow('photos-unread-1');
    await expect(run(1)).rejects.toThrow('photos-unread-1');
    expect(calls).toHaveLength(229);
  });

  it('are read by the Portal with its key, only from the two buckets', async () => {
    const env = { PHOTO_STORAGE_SERVICE_KEY: 'k'.repeat(40) } as never;
    const asked: string[] = [];
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
      asked.push(url);
      expect(new Headers(init.headers).get('Authorization')).toBe(`Bearer ${'k'.repeat(40)}`);
      if (url.endsWith('/away.webp')) throw new Error('network');
      return url.endsWith('/none.webp')
        ? new Response('{}', { status: 400 })
        : new Response(new Uint8Array([1, 2]));
    });
    expect(
      await backupPhotosV1(env, [
        'student-photos/write/a-1/b/portrait-c.webp',
        'library-photos/t1/none.webp',
        'library-photos/t1/away.webp',
      ]),
    ).toEqual([new Uint8Array([1, 2]), null, null]);
    expect(asked[0]).toMatch(/\/authenticated\/student-photos\/write\/a-1\/b\/portrait-c\.webp$/u);
    for (const paths of [
      ['other/a.webp'],
      ['student-photos/../library-photos/a.webp'],
      ['student-photos//a.webp'],
      ['student-photos/a.webp?x'],
      Array.from({ length: 26 }, () => 'student-photos/a.webp'),
      'student-photos/a.webp',
    ])
      await expect(backupPhotosV1(env, paths)).rejects.toThrow('backup-photos-invalid');
    await expect(backupPhotosV1({} as never, [])).rejects.toThrow('backup-photos-invalid');
    expect(asked).toHaveLength(3);
  });
});
