// @vitest-environment node
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import postgres from 'postgres';
import { beforeAll, beforeEach, afterAll, describe, it, expect, vi } from 'vitest';
import {
  createFrequencyServiceV2,
  resetFrequencyYearV2,
  frequencyYearCountsV2,
  portalFrequencyYearV2,
  StudentReportPendingV2,
  studentReportHashV2,
  type PortalFrequencyYearReadV2,
} from '../../server/attendance/service-v2';
import {
  createGradebookPostgresDatabaseFromSqlV1,
  type GradebookPostgresQuerySqlV1,
  type GradebookPostgresSqlV1,
} from '../../server/gradebook/persistence/postgres/postgres-database-v1';
import type {
  FrequencyCollectionV2,
  FrequencyActorV2,
  FrequencyCollectionRequestsV2,
  FrequencyStatusV2,
  FrequencySummaryV2,
  FrequencyStudentReportV2,
} from '../../shared/attendance-contracts/frequency-v2';
import {
  frequencySyntheticSetupSqlV2,
  retentionJobSqlV2,
  FREQUENCY_SYNTHETIC_SEED_SQL_V2,
  STUDENT_REPORT_PROFILE_SYNTHETIC_V2,
} from './synthetic-fixture-v2';
import { recordFrequencyFailureV2 } from '../../server/attendance/failure-log-v2';
import { readStudentYearsV2, readTermRangesV2 } from '../../server/attendance/student-years-v2';
import {
  createStudentRecordsV1,
  forgetKeptFrequencyV1,
} from '../../server/gradebook/application/records/student-records-v1';
import { frequencyContentHashV2 } from '../../shared/attendance-contracts/frequency-v2';
const uid = '10000000-0000-4000-8000-000000000001';
const admin: FrequencyActorV2 = {
  actorId: '20000000-0000-4000-8000-000000000001',
  tenantId: '90000000-0000-4000-8000-000000000001',
  mode: 'admin',
};
const actor: FrequencyActorV2 = {
  ...admin,
  mode: 'device',
  deviceId: '30000000-0000-4000-8000-000000000001',
  deviceGeneration: 1,
  keyThumbprint: 'synthetic-key',
};
const next: FrequencyActorV2 = { ...actor, deviceId: '30000000-0000-4000-8000-000000000002' };
const id = () => crypto.randomUUID();
const SCHEDULE = {
  timezone: 'America/Bahia',
  rules: Array.from({ length: 14 }, (_, i) => ({
    weekday: Math.floor(i / 2),
    shift: i % 2 === 0 ? 'matutino' : 'vespertino',
    enabled: false,
    times: [],
    recheck: null,
  })),
};
interface TestPg {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    sql: string,
    parameters?: unknown[],
  ): Promise<{ rows: T[]; affectedRows?: number }>;
  exec(sql: string): Promise<unknown>;
  transaction<T>(operation: (tx: Pick<TestPg, 'query'>) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}
let pg: TestPg;
let nativeClient: ReturnType<typeof postgres> | undefined;
let recorded: string[] | null = null;
/** Each query and how many rows it brought. */
let brought: { sql: string; rows: number }[] | null = null;
let failMarks = false,
  expireAfterSource = false;
let service: ReturnType<typeof createFrequencyServiceV2>;
let database: ReturnType<typeof createGradebookPostgresDatabaseFromSqlV1>;
let token: number;
function collection(overrides: Partial<FrequencyCollectionV2> = {}): FrequencyCollectionV2 {
  return {
    operation: 'collect',
    academicYear: 2026,
    requestId: id(),
    fencingToken: token,
    classId: 101,
    expectedRevision: 0,
    sourceVersion: `sha256:${'a'.repeat(64)}`,
    sourceClassId: '123',
    sourceClassLabel: '6A',
    observedAt: '2026-01-10T12:00:00Z',
    rosterComplete: true,
    records: [{ recordKey: 'r1', originalName: 'ALUNA SINTETICA UM', originalClass: '6A' }],
    coverage: [{ recordKey: 'r1', date: '2026-01-05', slots: [1, 2, 3, 4, 5, 6], complete: true }],
    marks: [{ recordKey: 'r1', date: '2026-01-05', slot: 1, mark: 'X' }],
    ...overrides,
  };
}
async function execute(operation: string, fields: Record<string, unknown> = {}, who = admin) {
  return service.execute({ operation, academicYear: 2026, requestId: id(), ...fields }, who);
}
async function status(who = admin) {
  return service.execute(
    { operation: 'status', academicYear: 2026 },
    who,
  ) as Promise<FrequencyStatusV2>;
}
/** January as the Portal shows it: its reader (read_portal_frequency_v4) and its month. */
async function portalRead(student = uid) {
  const [row] = (
    await pg.query<{ read: PortalFrequencyYearReadV2 }>(
      `SELECT attendance.read_portal_frequency_v4($1::uuid,$1::uuid,'2026-01','2026-01') AS read`,
      [student],
    )
  ).rows;
  return row!.read;
}
async function summary(student = uid): Promise<FrequencySummaryV2> {
  return portalFrequencyYearV2(2026, await portalRead(student)).months[0]!;
}
beforeAll(async () => {
  const connection = process.env.ATTENDANCE_TEST_POSTGRES_URL;
  if (connection) {
    const url = new URL(connection);
    if (
      !['postgres:', 'postgresql:'].includes(url.protocol) ||
      url.hostname !== '127.0.0.1' ||
      !/^\/attendance_ephemeral_[a-f0-9]{32}$/u.test(url.pathname) ||
      url.username !== 'attendance_ephemeral' ||
      url.password ||
      !url.port ||
      url.search ||
      url.hash ||
      !process.env.ATTENDANCE_TEST_POSTGRES_MARKER ||
      !process.env.ATTENDANCE_TEST_POSTGRES_DATA_DIRECTORY
    )
      throw new Error('frequency-native-target-not-disposable');
    nativeClient = postgres(connection, { max: 1, prepare: false });
    const [marker] = await nativeClient.unsafe(
      'SELECT marker::text FROM public.attendance_test_sandbox_v1',
    );
    const [directory] = await nativeClient.unsafe('SHOW data_directory');
    if (
      marker?.marker !== process.env.ATTENDANCE_TEST_POSTGRES_MARKER ||
      String(directory?.data_directory).replaceAll('\\', '/').toLowerCase() !==
        process.env.ATTENDANCE_TEST_POSTGRES_DATA_DIRECTORY.replaceAll('\\', '/').toLowerCase()
    )
      throw new Error('frequency-native-sandbox-proof-invalid');
    const adapter = (client: GradebookPostgresQuerySqlV1): Pick<TestPg, 'query'> => ({
      async query<T extends Record<string, unknown>>(sql: string, parameters: unknown[] = []) {
        const rows = await client.unsafe(sql, parameters);
        return { rows: [...rows] as T[], affectedRows: rows.count ?? 0 };
      },
    });
    pg = {
      ...adapter(nativeClient as unknown as GradebookPostgresQuerySqlV1),
      exec: (sql) => nativeClient!.unsafe(sql),
      transaction: (operation) =>
        nativeClient!.begin((tx) =>
          operation(adapter(tx as unknown as GradebookPostgresQuerySqlV1)),
        ) as Promise<Awaited<ReturnType<typeof operation>>>,
      close: () => nativeClient!.end(),
    };
  } else pg = new PGlite();
  for (const sql of frequencySyntheticSetupSqlV2()) await pg.exec(sql);
  const port = (client: Pick<TestPg, 'query'>): GradebookPostgresQuerySqlV1 => ({
    async unsafe(sql, params = []) {
      if (failMarks && sql.includes('INSERT INTO attendance.source_mark_v2')) {
        failMarks = false;
        await client.query('SELECT 1/0');
      }
      recorded?.push(sql);
      const r = await client.query<Record<string, unknown>>(sql, [...params]);
      brought?.push({ sql, rows: r.rows.length });
      if (expireAfterSource && sql.includes('INSERT INTO attendance.source_row_v2')) {
        expireAfterSource = false;
        if (nativeClient) {
          await client.query(
            "UPDATE attendance.school_state_v2 SET lease_until=clock_timestamp()+interval '0.10 seconds'",
          );
          await client.query('SELECT pg_sleep(0.20)');
        } else
          await client.query(
            "UPDATE attendance.school_state_v2 SET lease_until=clock_timestamp()-interval '1 second'",
          );
      }
      return Object.assign(r.rows, { count: r.affectedRows });
    },
  });
  const sql: GradebookPostgresSqlV1 = {
    ...port(pg),
    begin: (operation) =>
      pg.transaction(async (tx) => {
        await tx.query('SET LOCAL ROLE gradebook_app');
        return operation(port(tx));
      }),
  };
  database = createGradebookPostgresDatabaseFromSqlV1(sql);
  service = createFrequencyServiceV2(database);
}, 30000);
beforeEach(async () => {
  // The attendance is written and read again at once here, faster than the database's statistics
  // the server keeps it by (readKeptFrequencyV1).
  forgetKeptFrequencyV1();
  recorded = null;
  brought = null;
  failMarks = false;
  expireAfterSource = false;
  await pg.exec(FREQUENCY_SYNTHETIC_SEED_SQL_V2);
  const lease = await execute('lease', { durationSeconds: 300 }, actor);
  token = Number((lease as Record<string, unknown>).fencingToken);
});
afterAll(async () => {
  await pg?.close();
});
describe('frequency V2 private PostgreSQL service', () => {
  it.each([
    // Half past eleven at night of the 9th at the school, already the 10th for the agenda.
    ['Pacific/Kiritimati', '2026-06-10T02:30:00Z'],
    // Two in the morning of the 9th at the school, still the 8th for the agenda.
    ['Pacific/Pago_Pago', '2026-06-09T05:00:00Z'],
  ])(
    "dates a collection and the Portal's today by the school's day, with the agenda in %s (BUG-054)",
    async (timezone, observedAt) => {
      await execute(
        'save-settings',
        {
          expectedRevision: 0,
          schedule: {
            timezone,
            rules: Array.from({ length: 14 }, (_, i) => ({
              weekday: Math.floor(i / 2),
              shift: i % 2 === 0 ? 'matutino' : 'vespertino',
              enabled: false,
              times: [],
              recheck: null,
            })),
          },
        },
        actor,
      );
      const input = (date: string) =>
        collection({
          observedAt,
          rosterComplete: false,
          coverage: [{ recordKey: 'r1', date, slots: [1], complete: false }],
          marks: [],
        });
      await expect(service.execute(input('2026-06-10'), actor)).rejects.toMatchObject({
        code: 'source-invalid',
        detail: 'coverage-after-capture',
      });
      await expect(service.execute(input('2026-06-09'), actor)).resolves.toMatchObject({
        state: 'committed',
      });
      const [school] = (
        await pg.query<{ today: string }>(
          "SELECT (clock_timestamp() AT TIME ZONE 'America/Bahia')::date::text AS today",
        )
      ).rows;
      expect((await portalRead()).today).toBe(school!.today);
    },
  );
  it('accepts small client clock skew, rejects larger future timestamps', async () => {
    const [clock] = (await pg.query<{ now: string }>('SELECT clock_timestamp()::text AS now')).rows;
    const near = new Date(new Date(clock!.now).getTime() + 2000).toISOString();
    await expect(service.execute(collection({ observedAt: near }), actor)).resolves.toMatchObject({
      state: 'committed',
    });
    const tooFar = new Date(Date.now() + 30000).toISOString();
    await expect(
      service.execute(collection({ observedAt: tooFar, expectedRevision: 1 }), actor),
    ).rejects.toMatchObject({ code: 'source-invalid', detail: 'observed-in-future' });
  });
  it('rejects marks from a civil day after the snapshot capture, even if already past today', async () => {
    await expect(
      service.execute(
        collection({
          observedAt: '2026-01-05T12:00:00Z',
          coverage: [{ recordKey: 'r1', date: '2026-01-06', slots: [1], complete: false }],
          marks: [{ recordKey: 'r1', date: '2026-01-06', slot: 1, mark: 'X' }],
        }),
        actor,
      ),
    ).rejects.toMatchObject({ code: 'source-invalid' });
    expect((await database.transaction((tx) => frequencyYearCountsV2(tx, 2026))).batch_v2).toBe(0);
  });
  it('physical rollback removes batches, class state, evidence and receipt after a late SQL failure', async () => {
    failMarks = true;
    const input = collection();
    await expect(service.execute(input, actor)).rejects.toBeDefined();
    const counts = await database.transaction((tx) => frequencyYearCountsV2(tx, 2026));
    for (const name of [
      'class_state_v2',
      'batch_v2',
      'source_row_v2',
      'source_mark_v2',
      'origin_v2',
    ])
      expect(counts[name]).toBe(0);
    expect(
      (await execute('receipt', { requestId: input.requestId }, actor)) as Record<string, unknown>,
    ).toMatchObject({ result: null });
  });
  it('a lease that expires after database work fences the final commit and rolls back evidence', async () => {
    expireAfterSource = true;
    await expect(service.execute(collection(), actor)).rejects.toMatchObject({
      code: 'lease-fenced',
    });
    expect((await database.transaction((tx) => frequencyYearCountsV2(tx, 2026))).batch_v2).toBe(0);
    expect((await status()).lease?.fencingToken).toBe(token);
  });
  it('counts complete Smecel lesson days like the Smecel and keeps a partial day without totals', async () => {
    // Owner decision 20/10/2026: the positions of a complete day are its lessons. One X in a
    // six-lesson day is 1 absence in 6 lessons: 100 × (6 − 1) / 6 = 83,3%.
    const complete = await service.execute(collection(), actor);
    expect(complete).toMatchObject({ state: 'committed', resolvedRecords: 1, conflicts: 0 });
    expect(await summary()).toMatchObject({
      coverage: 'reliable',
      absences: 1,
      justified: 0,
      denominator: 6,
      percentage: 83.3,
      days: [{ date: '2026-01-05', shift: 'MATUTINO', slots: [1, 2, 3, 4, 5, 6], complete: true }],
    });
  });
  it('an FP (Smecel, 18/11/2026) is stored; once its day is over it is a lesson without absence', async () => {
    // Six lessons, an X in the first, the last two still FP (dismissed after the 4th lesson).
    await service.execute(
      collection({
        coverage: [
          {
            recordKey: 'r1',
            date: '2026-01-05',
            slots: [1, 2, 3, 4, 5, 6],
            complete: true,
            pending: [5, 6],
          },
        ],
      }),
      actor,
    );
    const stored = async () =>
      (
        await pg.query<{ pending_json: number[] }>(
          `SELECT c.pending_json FROM attendance.coverage_v2 c JOIN attendance.batch_v2 b ON b.id=c.batch_id ORDER BY b.received_at DESC,b.id DESC LIMIT 1`,
        )
      ).rows[0]?.pending_json;
    expect(await stored()).toEqual([5, 6]);
    // 05/01 is over (owner decision 19/11/2026): 1 absence in 6 lessons, as before the FP.
    const summarized = await summary();
    expect(summarized).toMatchObject({
      coverage: 'reliable',
      absences: 1,
      justified: 0,
      denominator: 6,
      percentage: 83.3,
      days: [{ date: '2026-01-05', shift: 'MATUTINO', slots: [1, 2, 3, 4, 5, 6], complete: true }],
    });
    expect(summarized.days?.[0]).not.toHaveProperty('pending');
    // The teacher marks them later (same positions, nothing pending): the day is stored again.
    await service.execute(
      collection({ sourceVersion: `sha256:${'b'.repeat(64)}`, expectedRevision: 1 }),
      actor,
    );
    expect(await stored()).toEqual([]);
    expect(await summary()).toMatchObject({
      coverage: 'reliable',
      denominator: 6,
      percentage: 83.3,
    });
  });
  it("rejects an FP outside the day's lessons and a mark on an FP lesson", async () => {
    for (const input of [
      collection({
        coverage: [
          { recordKey: 'r1', date: '2026-01-05', slots: [1, 2], complete: true, pending: [3] },
        ],
        marks: [],
      }),
      collection({
        coverage: [
          { recordKey: 'r1', date: '2026-01-05', slots: [1, 2, 3], complete: true, pending: [1] },
        ],
      }),
    ])
      await expect(service.execute(input, actor)).rejects.toMatchObject({ code: 'source-invalid' });
  });
  it('keeps sparse marks partial; a partial day never becomes presence or consolidated totals', async () => {
    const r = await service.execute(
      collection({
        coverage: [{ recordKey: 'r1', date: '2026-01-05', slots: [1], complete: false }],
      }),
      actor,
    );
    expect(r).toMatchObject({
      contractVersion: 2,
      state: 'committed',
      revision: 1,
      resolvedRecords: 1,
      unresolvedRecords: 0,
      conflicts: 0,
    });
    const s = await summary();
    expect(s).toMatchObject({
      coverage: 'incomplete',
      absences: null,
      justified: null,
      denominator: null,
      percentage: null,
    });
    expect(s.marks).toHaveLength(1);
    expect(s.marks[0]).toMatchObject({ slot: 1, mark: 'X', classLabels: ['6A'] });
    expect((await status()).classes).toHaveLength(2);
    expect((await status()).classes.every((c) => c.shift === 'matutino')).toBe(true);
  });
  it('idempotency and receipt survive lost responses and expired fence without rewriting', async () => {
    const input = collection();
    const r = await service.execute(input, actor);
    await pg.exec(
      "UPDATE attendance.school_state_v2 SET lease_until=clock_timestamp()-interval '1 second'",
    );
    expect(await service.execute(input, actor)).toEqual(r);
    expect(await execute('receipt', { requestId: input.requestId }, actor)).toMatchObject({
      result: r,
    });
    expect(await execute('receipt', {}, actor)).toMatchObject({ result: null });
    await expect(service.execute({ ...input, marks: [] }, actor)).rejects.toMatchObject({
      code: 'revision-conflict',
    });
    await expect(execute('receipt', { requestId: input.requestId }, next)).rejects.toMatchObject({
      code: 'not-authorized',
    });
  });
  it('school-wide lease, monotonic renewal, takeover, heartbeat, release and pause', async () => {
    await expect(execute('lease', { durationSeconds: 300 }, next)).rejects.toMatchObject({
      code: 'lease-busy',
    });
    const hb = await execute(
      'heartbeat',
      { fencingToken: token, status: 'collecting', classId: 101, code: null },
      actor,
    );
    expect(hb).toMatchObject({ state: 'committed', fencingToken: token });
    const expires = (hb as Record<string, unknown>).expiresAt;
    const hb2 = await execute(
      'heartbeat',
      { fencingToken: token, status: 'ready', classId: null, code: null },
      actor,
    );
    expect((hb2 as Record<string, unknown>).expiresAt).toEqual(expires);
    const renewed = await execute('lease', { durationSeconds: 300 }, actor);
    expect(Number((renewed as Record<string, unknown>).fencingToken)).toBeGreaterThan(token);
    await expect(service.execute(collection(), actor)).rejects.toMatchObject({
      code: 'lease-fenced',
    });
    token = Number((renewed as Record<string, unknown>).fencingToken);
    await execute('release', { fencingToken: token, code: null }, actor);
    const takeover = await execute('lease', { durationSeconds: 300 }, next);
    expect(Number((takeover as Record<string, unknown>).fencingToken)).toBeGreaterThan(token);
    await execute('set-paused', { expectedRevision: 0, paused: true });
    await expect(execute('lease', { durationSeconds: 300 }, next)).rejects.toMatchObject({
      code: 'paused',
    });
    await execute('set-paused', { expectedRevision: 1, paused: false });
  });
  it('"Coletar agora": asked by the ADM, taken by one computer, ended by it', async () => {
    type Row = Record<string, unknown>;
    const ask = (kind = 'frequency', academicYear = 2026) =>
      execute('request-collection', { kind, academicYear }) as Promise<Row>;
    const shown = async (academicYear = 2026) =>
      (await service.execute(
        { operation: 'collection-requests', academicYear },
        admin,
      )) as FrequencyCollectionRequestsV2;
    const waiting = async (who: FrequencyActorV2) => (await status(who)).requests!;
    await execute('release', { fencingToken: token, code: null }, actor);
    expect(await shown()).toMatchObject({ requests: [], computers: { online: 1, ready: 1 } });
    await expect(execute('request-collection', { kind: 'frequency' }, actor)).rejects.toMatchObject(
      { code: 'not-authorized' },
    );

    expect(await ask()).toMatchObject({ waiting: true });
    const [request] = await waiting(actor);
    expect(request).toMatchObject({ kind: 'frequency' });
    // Pressed twice: still one reading.
    await ask();
    expect(await waiting(next)).toEqual([request]);
    expect(await shown()).toMatchObject({
      requests: [{ kind: 'frequency', state: 'waiting', finishedAt: null, code: null }],
      computers: { online: 2, ready: 2 },
    });
    const { collectionId } = request!;
    const take = (who: FrequencyActorV2) => execute('take-collection', { collectionId }, who);
    const finish = (code: string | null, who = actor) =>
      execute('finish-collection', { collectionId, code }, who);

    // While another computer collects, and once one took it, the others go on with their day.
    const lease = (await execute('lease', { durationSeconds: 300 }, next)) as Row;
    await expect(take(actor)).rejects.toMatchObject({ code: 'lease-busy' });
    await execute('release', { fencingToken: Number(lease.fencingToken), code: null }, next);
    expect(await take(actor)).toMatchObject({ waiting: false });
    await expect(take(next)).rejects.toMatchObject({ code: 'lease-busy' });
    expect(await waiting(next)).toEqual([]);
    expect((await shown()).requests[0]!.state).toBe('collecting');
    // Under way it shows in every year.
    expect((await shown(2027)).requests[0]!.state).toBe('collecting');
    // It found another computer collecting: whoever is free takes it.
    expect(await finish('LEASE_BUSY')).toMatchObject({ waiting: true });
    await take(actor);
    // Only the computer that took it ends it.
    await finish('SOURCE_INVALID', next);
    expect((await shown()).requests[0]!.state).toBe('collecting');
    await finish('SOURCE_INVALID');
    expect((await shown()).requests[0]).toMatchObject({ state: 'failed', code: 'SOURCE_INVALID' });
    // How it ended is of the year it was asked in.
    expect((await shown(2027)).requests).toEqual([]);

    // Asked again, nobody came in 15 minutes: no computer reads it later, by surprise.
    await ask();
    await pg.exec(
      `UPDATE attendance.collection_request_v2 SET requested_at=clock_timestamp()-interval '16 minutes'`,
    );
    expect((await shown()).requests[0]!.state).toBe('expired');
    // Taken, and never heard of again: it can be asked once more.
    await pg.exec(
      `UPDATE attendance.collection_request_v2 SET device_id='${actor.deviceId}',taken_at=clock_timestamp()-interval '21 minutes'`,
    );
    expect((await shown()).requests[0]).toMatchObject({ state: 'failed', code: null });
    expect(await waiting(actor)).toEqual([]);

    await execute('set-paused', { expectedRevision: 0, paused: true });
    await expect(ask('report')).rejects.toMatchObject({ code: 'paused' });
    await execute('set-paused', { expectedRevision: 1, paused: false });
    // The list is of the year it is by the clock, whenever the tests run.
    const {
      rows: [{ now }],
    } = (await pg.query(
      "SELECT extract(year FROM now() AT TIME ZONE 'America/Bahia')::integer AS now",
    )) as { rows: [{ now: number }] };
    await pg.exec(`INSERT INTO gradebook.ano_letivo VALUES(${now},60000,3) ON CONFLICT DO NOTHING;
      UPDATE gradebook.ano_letivo SET lista_alunos_ate='${now}-12-31' WHERE ano=${now}`);
    expect(await ask('report', now)).toMatchObject({ waiting: true });
    // A year that is not the one in course has no diary to read now.
    await pg.exec(
      `INSERT INTO gradebook.ano_letivo VALUES(2027,60000,3) ON CONFLICT DO NOTHING;
      INSERT INTO student_portal.school_year_v1 VALUES(2027,true)`,
    );
    await expect(ask()).rejects.toMatchObject({ code: 'year-closed' });
  });
  it('the agendas and the calendar leave the database only when there is no copy of them', async () => {
    await execute('save-settings', { expectedRevision: 0, schedule: SCHEDULE });
    await pg.exec(
      `INSERT INTO student_portal.school_calendar_v1(academic_year,days_json) VALUES(2026,'[]')`,
    );
    const contents = () => brought!.filter(({ sql }) => / AS content_json,/u.test(sql)).length;
    const copies = new Map<string, Response>();
    vi.stubGlobal('caches', {
      default: {
        match: async (key: string) => copies.get(key)?.clone(),
        put: async (key: string, value: Response) => void copies.set(key, value),
      },
    });
    try {
      brought = [];
      const first = await status(actor);
      expect(contents()).toBe(2);
      brought = [];
      const second = await status(actor);
      expect(contents()).toBe(0);
      expect(second.settings).toEqual(first.settings);
      expect(second.settings.schedule).toEqual(SCHEDULE);
      // Changed: another content, another name.
      const changed = { ...SCHEDULE, timezone: 'America/Sao_Paulo' };
      await execute('save-settings', { expectedRevision: 1, schedule: changed });
      expect((await status(actor)).settings.schedule).toEqual(changed);
    } finally {
      vi.unstubAllGlobals();
    }
  });
  it('a new diary brings back from the database only what changed in it', async () => {
    const days = Array.from(
      { length: 28 },
      (_, day) => `2026-01-${String(day + 1).padStart(2, '0')}`,
    );
    const diary = (marks: FrequencyCollectionV2['marks'], version: string, revision: number) =>
      service.execute(
        collection({
          expectedRevision: revision,
          sourceVersion: `sha256:${version.repeat(64)}`,
          observedAt: `2026-02-0${revision + 1}T12:00:00Z`,
          coverage: days.map((date) => ({
            recordKey: 'r1',
            date,
            slots: [1, 2, 3, 4, 5],
            complete: true,
          })),
          marks,
        }),
        actor,
      );
    const all = days.map((date) => ({ recordKey: 'r1', date, slot: 1, mark: 'X' as const }));
    await diary(all, 'a', 0);
    brought = [];
    await diary(all.slice(1), 'b', 1);
    const rows = (part: string) =>
      brought!.filter(({ sql }) => sql.includes(part)).map((q) => q.rows);
    expect(rows('FROM kept p FULL JOIN')).toEqual([0]);
    expect(rows('FROM prior p FULL JOIN')).toEqual([1]);
    const { rows: left } = await pg.query<{ date: string }>(
      `SELECT date::text FROM attendance.occurrence_v2 WHERE mark IS NULL`,
    );
    expect(left).toEqual([{ date: '2026-01-01' }]);
  });
  it('the preferred computer sends the frequency; a reserve waits, then covers for it', async () => {
    const lease = (who: FrequencyActorV2) => execute('lease', { durationSeconds: 300 }, who);
    const release = async (who: FrequencyActorV2, granted: unknown) =>
      execute('release', { fencingToken: Number((granted as Row).fencingToken), code: null }, who);
    type Row = Record<string, unknown>;
    await execute('release', { fencingToken: token, code: null }, actor);
    await expect(
      execute('set-preferred-device', { expectedRevision: 0, deviceId: actor.deviceId }, next),
    ).rejects.toMatchObject({ code: 'not-authorized' });
    await expect(
      execute('set-preferred-device', { expectedRevision: 0, deviceId: id() }),
    ).rejects.toMatchObject({ code: 'invalid-request' });
    await execute('set-preferred-device', { expectedRevision: 0, deviceId: next.deviceId });
    expect((await status()).settings.preferredDeviceId).toBe(next.deviceId);
    // Never seen: the preferred computer is offline, so the other one collects.
    await release(actor, await lease(actor));
    // Online: the other one waits as a reserve.
    await service.execute({ operation: 'status', academicYear: 2026 }, next);
    await expect(lease(actor)).rejects.toMatchObject({ code: 'lease-busy' });
    const [wait] = (
      await pg.query<{ waiting: boolean }>(
        `SELECT lease_waiting_since IS NOT NULL AS waiting FROM attendance.device_status_v2 WHERE device_id=$1`,
        [actor.deviceId],
      )
    ).rows;
    expect(wait?.waiting).toBe(true);
    // The preferred one starts the slot: the reserve's wait starts over.
    await release(next, await lease(next));
    await expect(lease(actor)).rejects.toMatchObject({ code: 'lease-busy' });
    // It does not start within the grace: the reserve covers for it.
    await pg.exec(
      `UPDATE attendance.device_status_v2 SET lease_waiting_since=clock_timestamp()-interval '181 seconds' WHERE device_id='${actor.deviceId}'`,
    );
    await release(actor, await lease(actor));
    // A preferred computer with an error of its own holds nothing.
    await service.execute({ operation: 'status', academicYear: 2026 }, next);
    await pg.exec(
      `UPDATE attendance.device_status_v2 SET state='login-required' WHERE device_id='${next.deviceId}'`,
    );
    await release(actor, await lease(actor));
    // Revoking it clears the choice.
    await execute('revoke-device', { deviceId: next.deviceId });
    expect((await status()).settings.preferredDeviceId).toBeNull();
    await release(actor, await lease(actor));
  });
  it('a reserve computer status poll refreshes presence without overwriting its leader state', async () => {
    expect((await status()).devices.find((d) => d.deviceId === next.deviceId)?.state).toBe(
      'offline',
    );
    const reserve = (await service.execute(
      { operation: 'status', academicYear: 2026 },
      next,
    )) as FrequencyStatusV2;
    expect(reserve.devices.find((d) => d.deviceId === next.deviceId)?.state).toBe('reserve');
    await execute(
      'heartbeat',
      { fencingToken: token, status: 'collecting', classId: 101, code: null },
      actor,
    );
    const leader = (await service.execute(
      { operation: 'status', academicYear: 2026 },
      actor,
    )) as FrequencyStatusV2;
    expect(leader.devices.find((d) => d.deviceId === actor.deviceId)?.state).toBe('collecting');
  });
  it('a Smecel label spaced differently still matches the Centro class and lists unknown students', async () => {
    await pg.exec(
      `UPDATE gradebook.student_report_class_v1 SET label='8D 2026 -VESPERTINO',class_key='8D 2026 -VESPERTINO' WHERE id='40000000-0000-4000-8000-000000000001'`,
    );
    const label = '8D 2026 - VESPERTINO';
    const result = await service.execute(
      collection({
        sourceClassLabel: label,
        records: [
          { recordKey: 'r1', originalName: 'ALUNA SINTETICA UM', originalClass: label },
          { recordKey: 'r9', originalName: 'ALUNO NOVO INVENTADO', originalClass: label },
        ],
        coverage: [
          { recordKey: 'r1', date: '2026-01-05', slots: [1], complete: false },
          { recordKey: 'r9', date: '2026-01-06', slots: [2], complete: false },
        ],
        marks: [
          { recordKey: 'r1', date: '2026-01-05', slot: 1, mark: 'X' },
          { recordKey: 'r9', date: '2026-01-06', slot: 2, mark: 'J' },
        ],
      }),
      actor,
    );
    expect(result).toMatchObject({ resolvedRecords: 1, unresolvedRecords: 1 });
    expect((await summary()).marks).toMatchObject([{ date: '2026-01-05', slot: 1, mark: 'X' }]);
    expect((await status()).unresolved).toEqual([
      expect.objectContaining({
        classId: 101,
        classLabel: label,
        name: 'ALUNO NOVO INVENTADO',
        reason: 'not_found',
        marks: 1,
      }),
    ]);
    await expect(
      service.execute(
        collection({
          sourceClassLabel: '8E 2026 - VESPERTINO',
          records: [
            {
              recordKey: 'r1',
              originalName: 'ALUNA SINTETICA UM',
              originalClass: '8E 2026 - VESPERTINO',
            },
          ],
          expectedRevision: 1,
          observedAt: '2026-01-11T12:00:00Z',
        }),
        actor,
      ),
    ).rejects.toMatchObject({ code: 'identity-review', detail: 'class-not-linked' });
  });
  it('a report row kept "Somente no Smecel" is neither counted nor listed as unrecognized', async () => {
    const records = [
      { recordKey: 'r1', originalName: 'ALUNA SINTETICA UM', originalClass: '6A' },
      { recordKey: 'r9', originalName: 'ALUNO SO NO SMECEL', originalClass: '6A' },
    ];
    // In the report with no student in the Relação: listed until it is marked.
    await pg.exec(`INSERT INTO gradebook.student_source_record_v1(id,academic_year,review_required) VALUES('50000000-0000-4000-8000-000000000009',2026,true);
      INSERT INTO gradebook.student_source_observation_v1(id,academic_year,source_id,report_class_id,name_key,birth_date,enrolled_at)
      VALUES('60000000-0000-4000-8000-000000000009',2026,'50000000-0000-4000-8000-000000000009','40000000-0000-4000-8000-000000000001','ALUNO SO NO SMECEL','2014-03-01','2026-01-01');`);
    expect(await service.execute(collection({ records }), actor)).toMatchObject({
      resolvedRecords: 1,
      unresolvedRecords: 1,
    });
    expect((await status()).unresolved).toEqual([
      expect.objectContaining({ name: 'ALUNO SO NO SMECEL', reason: 'ambiguous' }),
    ]);
    // Marked: it leaves the list at once, and the next collection does not count it.
    await pg.exec(
      `UPDATE gradebook.student_source_record_v1 SET smecel_only=true WHERE id='50000000-0000-4000-8000-000000000009'`,
    );
    expect((await status()).unresolved).toEqual([]);
    expect(
      await service.execute(
        collection({
          records,
          expectedRevision: 1,
          observedAt: '2026-01-11T12:00:00Z',
          sourceVersion: `sha256:${'b'.repeat(64)}`,
        }),
        actor,
      ),
    ).toMatchObject({ resolvedRecords: 1, unresolvedRecords: 0 });
    const [state] = (
      await pg.query<{ unresolved: unknown[] }>(
        `SELECT unresolved_json AS unresolved FROM attendance.class_state_v2 WHERE class_id=101`,
      )
    ).rows;
    expect(state?.unresolved).toEqual([]);
  });
  it('the seven-day failure trail keeps computer reports and collapses repeats', async () => {
    const report = (status: string, code: string | null) =>
      execute('heartbeat', { fencingToken: token, status, classId: null, code }, actor);
    await report('login-required', 'SOURCE_LOGIN_REQUIRED');
    await report('login-required', 'SOURCE_LOGIN_REQUIRED');
    await report('error', 'SOURCE_CLASS_UNAVAILABLE');
    await pg.exec(
      `INSERT INTO attendance.failure_v2(origin,operation,code,fingerprint,first_at,last_at) VALUES('admin','status','unavailable','old',clock_timestamp()-interval '9 days',clock_timestamp()-interval '8 days')`,
    );
    for (let i = 0; i < 2; i++)
      await recordFrequencyFailureV2(database, {
        origin: 'collector',
        operation: 'collect',
        code: 'source-invalid',
        detail: 'observed-in-future',
        deviceId: actor.deviceId,
        classId: 101,
      });
    const failures = (await status()).failures;
    expect(failures.map((f) => [f.origin, f.code, f.occurrences])).toEqual([
      ['collector', 'source-invalid', 2],
      ['device-report', 'SOURCE_CLASS_UNAVAILABLE', 1],
      ['device-report', 'SOURCE_LOGIN_REQUIRED', 1],
    ]);
    expect(failures[0]).toMatchObject({
      detail: 'observed-in-future',
      deviceId: actor.deviceId,
      classId: 101,
    });
    expect((await status()).failures.some((f) => f.code === 'unavailable')).toBe(false);
  });
  it('the retention job expires old failures and operational receipts but keeps collection receipts (collector/0022)', async () => {
    const batch = collection(),
      operational = id();
    await service.execute(batch, actor);
    await pg.exec(
      `INSERT INTO attendance.failure_v2(origin,operation,code,fingerprint,first_at,last_at) VALUES('admin','status','unavailable','old',clock_timestamp()-interval '9 days',clock_timestamp()-interval '8 days');
      INSERT INTO attendance.receipt_v2(academic_year,generation,request_id,actor_id,payload_hash,result_json,recorded_at)
      SELECT academic_year,generation,'${operational}'::uuid,actor_id,'old','{}',clock_timestamp()-interval '9 days' FROM attendance.receipt_v2 LIMIT 1;
      UPDATE attendance.receipt_v2 SET recorded_at=clock_timestamp()-interval '9 days' WHERE request_id='${batch.requestId}'`,
    );
    const receipts = async () =>
      (await pg.query<{ request_id: string }>('SELECT request_id::text FROM attendance.receipt_v2'))
        .rows;
    const before = await receipts();
    await pg.exec(retentionJobSqlV2('receipt_cleanup', 'failure_cleanup'));
    const after = await receipts();
    expect(after).toHaveLength(before.length - 1);
    expect(after.some((r) => r.request_id === batch.requestId)).toBe(true);
    expect(after.some((r) => r.request_id === operational)).toBe(false);
    expect((await pg.query('SELECT 1 FROM attendance.failure_v2')).rows).toHaveLength(0);
  });
  it('N source rows to one central UID deduplicate and preserve origins', async () => {
    const input = collection({
      records: [
        { recordKey: 'r1', originalName: 'ALUNA SINTETICA UM', originalClass: '6A' },
        { recordKey: 'r2', originalName: 'ALUNA SINTETICA UM', originalClass: '6A' },
      ],
      coverage: [
        { recordKey: 'r1', date: '2026-01-05', slots: [1], complete: true },
        { recordKey: 'r2', date: '2026-01-05', slots: [1], complete: true },
      ],
      marks: [
        { recordKey: 'r1', date: '2026-01-05', slot: 1, mark: 'X' },
        { recordKey: 'r2', date: '2026-01-05', slot: 1, mark: 'X' },
      ],
    });
    expect(await service.execute(input, actor)).toMatchObject({ resolvedRecords: 2, conflicts: 0 });
    expect((await summary()).marks).toHaveLength(1);
    expect(
      (await pg.query('SELECT count(*)::integer AS n FROM attendance.origin_v2')).rows,
    ).toEqual([{ n: 2 }]);
  });
  it('homonyms without unique central identity remain unassigned', async () => {
    await pg.exec(
      "UPDATE gradebook.student_source_observation_v1 SET name_key='ALUNA SINTETICA UM' WHERE name_key='ALUNO SINTETICO DOIS'",
    );
    expect(await service.execute(collection(), actor)).toMatchObject({
      resolvedRecords: 0,
      unresolvedRecords: 1,
    });
    expect((await summary()).marks).toEqual([]);
    expect(
      (await pg.query('SELECT resolution,student_uid FROM attendance.source_row_v2')).rows,
    ).toEqual([{ resolution: 'ambiguous', student_uid: null }]);
  });
  it('an absence later justified in the source (X then J) is accepted without review', async () => {
    await service.execute(collection(), actor);
    expect(
      await service.execute(
        collection({
          sourceVersion: `sha256:${'b'.repeat(64)}`,
          expectedRevision: 1,
          marks: [{ recordKey: 'r1', date: '2026-01-05', slot: 1, mark: 'J' }],
        }),
        actor,
      ),
    ).toMatchObject({ conflicts: 0 });
    expect((await summary()).marks[0]?.mark).toBe('J');
    expect((await status()).conflicts).toEqual([]);
    expect(
      (await pg.query('SELECT before_mark,after_mark,reason FROM attendance.correction_v2')).rows,
    ).toEqual([{ before_mark: 'X', after_mark: 'J', reason: 'Falta justificada no Smecel' }]);
  });
  it("the source's latest reading always prevails: J then X, and an absence removed", async () => {
    // Owner decision 23/10/2026: no review; the Smecel's last update wins.
    const coverage = [
      { recordKey: 'r1', date: '2026-01-05', slots: [1, 2, 3, 4, 5], complete: true },
    ];
    await service.execute(
      collection({
        coverage,
        marks: [{ recordKey: 'r1', date: '2026-01-05', slot: 1, mark: 'J' }],
      }),
      actor,
    );
    await service.execute(
      collection({
        sourceVersion: `sha256:${'b'.repeat(64)}`,
        expectedRevision: 1,
        coverage,
        marks: [{ recordKey: 'r1', date: '2026-01-05', slot: 1, mark: 'X' }],
      }),
      actor,
    );
    expect((await summary()).marks[0]?.mark).toBe('X');
    expect((await status()).conflicts).toEqual([]);
    await service.execute(
      collection({
        sourceVersion: `sha256:${'c'.repeat(64)}`,
        expectedRevision: 2,
        coverage,
        marks: [],
      }),
      actor,
    );
    expect((await summary()).marks).toEqual([]);
    expect((await status()).conflicts).toEqual([]);
    expect(
      (
        await pg.query(
          'SELECT before_mark,after_mark,reason FROM attendance.correction_v2 ORDER BY recorded_at',
        )
      ).rows,
    ).toEqual([
      { before_mark: 'J', after_mark: 'X', reason: 'Falta marcada no Smecel' },
      { before_mark: 'X', after_mark: null, reason: 'Falta apagada no Smecel' },
    ]);
  });
  it('daily pruning keeps official marks and only the evidence the next collection needs', async () => {
    const count = async (table: string) =>
      Number(
        (await pg.query<{ n: number }>(`SELECT count(*)::integer AS n FROM attendance.${table}`))
          .rows[0]!.n,
      );
    const prune = async () =>
      (
        await pg.query<{ r: Record<string, number> }>(
          'SELECT attendance.prune_superseded_evidence_v2() AS r',
        )
      ).rows[0]!.r;
    await service.execute(collection(), actor);
    await service.execute(
      collection({
        sourceVersion: `sha256:${'b'.repeat(64)}`,
        expectedRevision: 1,
        coverage: [{ recordKey: 'r1', date: '2026-01-05', slots: [1, 2, 3, 4, 5], complete: true }],
        marks: [{ recordKey: 'r1', date: '2026-01-05', slot: 1, mark: 'J' }],
      }),
      actor,
    );
    expect(await count('batch_v2')).toBe(2);
    expect(await prune()).toMatchObject({ batches: 1 });
    expect(await count('batch_v2')).toBe(1);
    expect(await count('origin_v2')).toBe(1);
    expect((await summary()).marks[0]?.mark).toBe('J');
    expect(await prune()).toMatchObject({
      origins: 0,
      marks: 0,
      coverage: 0,
      sourceRows: 0,
      batches: 0,
    });
    // Two fichas of the student disagreeing in the same reading: the only case left to a person.
    await service.execute(
      collection({
        sourceVersion: `sha256:${'c'.repeat(64)}`,
        expectedRevision: 2,
        records: [
          { recordKey: 'r1', originalName: 'ALUNA SINTETICA UM', originalClass: '6A' },
          { recordKey: 'r2', originalName: 'ALUNA SINTETICA UM', originalClass: '6A' },
        ],
        coverage: [
          { recordKey: 'r1', date: '2026-01-05', slots: [1, 2, 3, 4, 5], complete: true },
          { recordKey: 'r2', date: '2026-01-05', slots: [1, 2, 3, 4, 5], complete: true },
        ],
        marks: [
          { recordKey: 'r1', date: '2026-01-05', slot: 1, mark: 'X' },
          { recordKey: 'r2', date: '2026-01-05', slot: 1, mark: 'J' },
        ],
      }),
      actor,
    );
    expect((await status()).conflicts).toHaveLength(1);
    // Evidence behind an open conflict is never pruned.
    await prune();
    expect(await count('origin_v2')).toBe(3);
    expect((await status()).conflicts).toHaveLength(1);
  });
  it('pruning removes, traceably, an absence left under the other ficha of the same student', async () => {
    const prune = async (dryRun = false) =>
      (
        await pg.query<{ r: Record<string, unknown> }>(
          'SELECT attendance.prune_superseded_evidence_v2($1) AS r',
          [dryRun],
        )
      ).rows[0]!.r;
    const origins = async () =>
      (
        await pg.query<{ record_key: string }>(
          'SELECT record_key FROM attendance.origin_v2 ORDER BY record_key',
        )
      ).rows.map((row) => row.record_key);
    const records = [
      { recordKey: 'r1', originalName: 'ALUNA SINTETICA UM', originalClass: '6A' },
      { recordKey: 'r2', originalName: 'ALUNA SINTETICA UM', originalClass: '6A' },
    ];
    // Two fichas of one student (a re-enrolment). An early reading swapped them: the old ficha's
    // lesson and absence of the 5th came under r2, the new ficha's day under r1.
    await service.execute(
      collection({
        records,
        coverage: [
          { recordKey: 'r1', date: '2026-01-06', slots: [1, 2], complete: true },
          { recordKey: 'r2', date: '2026-01-05', slots: [1, 2], complete: true },
        ],
        marks: [{ recordKey: 'r2', date: '2026-01-05', slot: 1, mark: 'X' }],
      }),
      actor,
    );
    // The next reading is right: r1 is the old ficha (the 5th, with its absence), r2 the new one.
    await service.execute(
      collection({
        records,
        sourceVersion: `sha256:${'b'.repeat(64)}`,
        expectedRevision: 1,
        coverage: [
          { recordKey: 'r1', date: '2026-01-05', slots: [1, 2], complete: true },
          { recordKey: 'r2', date: '2026-01-06', slots: [1, 2], complete: true },
        ],
        marks: [{ recordKey: 'r1', date: '2026-01-05', slot: 1, mark: 'X' }],
      }),
      actor,
    );
    expect((await status()).conflicts).toHaveLength(0);
    expect(await origins()).toEqual(['r1', 'r2']);

    // A simulation counts and records itself, and removes nothing.
    expect(await prune(true)).toMatchObject({ dryRun: true, recordWithoutLesson: 1, origins: 1 });
    expect(await origins()).toEqual(['r1', 'r2']);
    expect(
      (await pg.query('SELECT dry_run FROM attendance.prune_run_v2 ORDER BY id')).rows,
    ).toEqual([{ dry_run: true }]);

    // The real run copies the stray line first, then removes it; the absence keeps r1's evidence.
    expect(await prune()).toMatchObject({
      dryRun: false,
      recordWithoutLesson: 1,
      checks: { occurrencesWithoutEvidence: 0, unprovenRecordWithoutLesson: 0 },
    });
    expect(await origins()).toEqual(['r1']);
    expect(
      (
        await pg.query(
          'SELECT reason,record_key,mark,date::text,slot,student_uid::text FROM attendance.pruned_origin_v2',
        )
      ).rows,
    ).toEqual([
      {
        reason: 'record-without-lesson',
        record_key: 'r2',
        mark: 'X',
        date: '2026-01-05',
        slot: 1,
        student_uid: uid,
      },
    ]);
    expect((await summary()).marks).toEqual([
      expect.objectContaining({ date: '2026-01-05', slot: 1, mark: 'X' }),
    ]);
    // Healthy: nothing for the panel's failure trail.
    expect((await status()).failures).toEqual([]);
    // The archive goes with its school year.
    expect(
      (await database.transaction((tx) => frequencyYearCountsV2(tx, 2026))).pruned_origin_v2,
    ).toBe(1);
    await database.transaction((tx) => resetFrequencyYearV2(tx, 2026));
    expect(
      (await pg.query('SELECT count(*)::integer AS n FROM attendance.pruned_origin_v2')).rows,
    ).toEqual([{ n: 0 }]);
  });
  it('pruning never removes evidence it cannot prove elsewhere and reports it on the panel', async () => {
    await service.execute(collection(), actor);
    // The only ficha holding the absence no longer has that lesson (nothing else proves it).
    await pg.exec(`UPDATE attendance.coverage_v2 SET slots_json='[2,3,4,5,6]'::jsonb`);
    // And an absence with no evidence at all.
    await pg.exec(
      `INSERT INTO attendance.occurrence_v2(id,academic_year,student_uid,date,shift,slot,mark)
       VALUES(gen_random_uuid(),2026,'${uid}','2026-01-07','MATUTINO',2,'X')`,
    );
    const result = (
      await pg.query<{ r: Record<string, unknown> }>(
        'SELECT attendance.prune_superseded_evidence_v2() AS r',
      )
    ).rows[0]!.r;
    expect(result).toMatchObject({
      origins: 0,
      checks: { occurrencesWithoutEvidence: 1, unprovenRecordWithoutLesson: 1 },
    });
    expect(
      (await pg.query('SELECT count(*)::integer AS n FROM attendance.origin_v2')).rows,
    ).toEqual([{ n: 1 }]);
    const failures = (await status()).failures;
    expect(failures.map((failure) => failure.code).sort()).toEqual([
      'EVIDENCE_UNPROVEN',
      'EVIDENCE_WITHOUT_ORIGIN',
    ]);
    expect(failures.every((failure) => failure.operation === 'evidence-pruning')).toBe(true);
    expect(failures.map((failure) => failure.detail)).toEqual([
      'Revisar 1 registro(s) no banco.',
      'Revisar 1 registro(s) no banco.',
    ]);
    // The next night, the same anomaly counts again on the same line instead of adding another.
    await pg.exec(
      `INSERT INTO attendance.occurrence_v2(id,academic_year,student_uid,date,shift,slot,mark)
       VALUES(gen_random_uuid(),2026,'${uid}','2026-01-07','MATUTINO',3,'X')`,
    );
    await pg.query('SELECT attendance.prune_superseded_evidence_v2()');
    const again = (await status()).failures;
    expect(
      again
        .map(({ code, occurrences, detail }) => ({ code, occurrences, detail }))
        .sort((a, b) => a.code.localeCompare(b.code)),
    ).toEqual([
      { code: 'EVIDENCE_UNPROVEN', occurrences: 2, detail: 'Revisar 1 registro(s) no banco.' },
      {
        code: 'EVIDENCE_WITHOUT_ORIGIN',
        occurrences: 2,
        detail: 'Revisar 2 registro(s) no banco.',
      },
    ]);
  });
  it('an unchanged diary only moves freshness; what the server cannot confirm asks for the whole diary', async () => {
    const input = collection();
    await service.execute(input, actor);
    const contentHash = await frequencyContentHashV2(input);
    const unchanged = (fields: Record<string, unknown> = {}) => ({
      operation: 'collect-unchanged',
      academicYear: 2026,
      requestId: id(),
      fencingToken: token,
      classId: 101,
      expectedRevision: 1,
      sourceVersion: `sha256:${'b'.repeat(64)}`,
      sourceClassId: '123',
      sourceClassLabel: '6A',
      observedAt: '2026-01-11T12:00:00Z',
      rosterComplete: true,
      records: input.records,
      contentHash,
      ...fields,
    });
    const counts = async () => database.transaction((tx) => frequencyYearCountsV2(tx, 2026));
    const before = await counts();
    // No coverage, no marks: only the receipt and the freshness move.
    expect(await service.execute(unchanged(), actor)).toMatchObject({
      operation: 'collect-unchanged',
      classId: 101,
      revision: 2,
      resolvedRecords: 1,
      conflicts: 0,
    });
    const after = await counts();
    for (const name of [
      'batch_v2',
      'source_row_v2',
      'coverage_v2',
      'source_mark_v2',
      'occurrence_v2',
      'origin_v2',
    ])
      expect(after[name]).toBe(before[name]);
    expect((await status()).collections[0]?.observedAt).toBe('2026-01-11T12:00:00.000Z');
    expect((await summary()).marks).toHaveLength(1);
    // Content the server does not hold (the collector's copy is wrong, or the server lost it).
    await expect(
      service.execute(
        unchanged({
          expectedRevision: 2,
          observedAt: '2026-01-12T12:00:00Z',
          contentHash: 'A'.repeat(43),
        }),
        actor,
      ),
    ).rejects.toMatchObject({ code: 'payload-required' });
    // A link changed in the Centro since the last batch changes the evidence too.
    await pg.exec(
      "UPDATE gradebook.student_source_observation_v1 SET name_key='ALUNA SINTETICA UM' WHERE name_key='ALUNO SINTETICO DOIS'",
    );
    await expect(
      service.execute(
        unchanged({ expectedRevision: 2, observedAt: '2026-01-12T12:00:00Z' }),
        actor,
      ),
    ).rejects.toMatchObject({ code: 'payload-required' });
    // The usual guards stay: an older capture, a stale revision, an administrator.
    await pg.exec(
      "UPDATE gradebook.student_source_observation_v1 SET name_key='ALUNO SINTETICO DOIS' WHERE id='60000000-0000-4000-8000-000000000002'",
    );
    await expect(
      service.execute(
        unchanged({ expectedRevision: 2, observedAt: '2026-01-10T11:00:00Z' }),
        actor,
      ),
    ).rejects.toMatchObject({ code: 'source-invalid', detail: 'older-than-last-collection' });
    await expect(service.execute(unchanged({ expectedRevision: 1 }), actor)).rejects.toMatchObject({
      code: 'revision-conflict',
    });
    await expect(service.execute(unchanged({ expectedRevision: 2 }), admin)).rejects.toMatchObject({
      code: 'not-authorized',
    });
  });
  describe('the year after', () => {
    /** 2027 created, with the student of 2026 in its class; `started` as its calendar would say. */
    const open2027 = (started: boolean) =>
      pg.exec(`INSERT INTO gradebook.ano_letivo VALUES(2027,60000,3);
        INSERT INTO student_portal.school_year_v1 VALUES(2027,${started});
        INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES(201,2027,'7A','TURMA SINTETICA A',7,'M');
        INSERT INTO gradebook.aluno(id,ano,nome,student_uid) VALUES(11,2027,'ALUNA SINTETICA UM','${uid}');
        INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id) VALUES(2027,201,1,11);
        INSERT INTO gradebook.student_reconciliation_scope_v1 VALUES(2027,1);
        INSERT INTO gradebook.student_report_class_v1(id,academic_year,label,class_key,shift_key,gradebook_class_id)
          VALUES('40000000-0000-4000-8000-000000000027',2027,'7A','7A','MATUTINO',201);
        INSERT INTO gradebook.student_source_record_v1(id,academic_year) VALUES('50000000-0000-4000-8000-000000000027',2027);
        INSERT INTO gradebook.student_source_observation_v1(id,academic_year,source_id,report_class_id,name_key)
          VALUES('60000000-0000-4000-8000-000000000027',2027,'50000000-0000-4000-8000-000000000027',
            '40000000-0000-4000-8000-000000000027','ALUNA SINTETICA UM');
        INSERT INTO gradebook.student_source_link_v1(source_id,academic_year,student_uid)
          VALUES('50000000-0000-4000-8000-000000000027',2027,'${uid}');`);
    const in2027 = (operation: string, fields: Record<string, unknown> = {}, who = actor) =>
      execute(operation, { academicYear: 2027, ...fields }, who);
    const lease2027 = async () => {
      const lease = await in2027('lease', { durationSeconds: 300 });
      return Number((lease as Record<string, unknown>).fencingToken);
    };
    /** Monday morning at one time. */
    const agenda = (time: string) => ({
      timezone: 'America/Bahia',
      rules: Array.from({ length: 14 }, (_, i) => ({
        weekday: Math.floor(i / 2),
        shift: i % 2 === 0 ? 'matutino' : 'vespertino',
        enabled: i === 2,
        times: i === 2 ? [time] : [],
        recheck: null,
      })),
    });
    const status2027 = (who = admin) =>
      service.execute(
        { operation: 'status', academicYear: 2027 },
        who,
      ) as Promise<FrequencyStatusV2>;
    const observedAt = '2026-12-20T12:00:00Z';
    const sourceVersion = `sha256:${'a'.repeat(64)}`;
    /** An empty diary of the class of 2027: a day of that year is still in the future. */
    const diary = (fields: Record<string, unknown> = {}) => {
      const { operation: _collect, ...rest } = collection({
        classId: 201,
        sourceClassLabel: '7A',
        observedAt,
        records: [{ recordKey: 'r1', originalName: 'ALUNA SINTETICA UM', originalClass: '7A' }],
        coverage: [],
        marks: [],
      });
      return { ...rest, academicYear: 2027, requestId: id(), ...fields };
    };

    it('reads no diary nor occurrence before its classes begin, the timetable already, and every one from then on', async () => {
      await open2027(false);
      // The student report does not wait: the computer takes its turn all the same.
      const fencingToken = await lease2027();
      const contentHash = await frequencyContentHashV2(collection());
      const { coverage: _days, marks: _marks, ...unchanged } = diary();
      const reads: [string, Record<string, unknown>][] = [
        ['collect', diary({ fencingToken })],
        ['collect-unchanged', { ...unchanged, fencingToken, contentHash }],
        [
          'classes-unchanged',
          { fencingToken, observedAt, classes: [{ classId: 201, contentHash }] },
        ],
        [
          'incident-collect',
          {
            fencingToken,
            observedAt,
            sourceVersion,
            complete: true,
            students: [],
          },
        ],
      ];
      for (const [operation, fields] of reads)
        await expect(in2027(operation, fields), operation).rejects.toMatchObject({
          code: 'year-closed',
          status: 409,
          detail: 'year-not-started',
        });
      // BN-DEC-145: the school makes the timetable before the classes begin.
      const grid = {
        fencingToken,
        observedAt,
        sourceVersion,
        classes: [
          {
            classId: 201,
            sourceClassId: '123',
            sourceClassLabel: '7A',
            lessons: [{ weekday: 1, slot: 1, subject: 'ARTE' }],
          },
        ],
      };
      await expect(in2027('schedule-collect', grid)).resolves.toMatchObject({
        state: 'committed',
        classes: [{ classId: 201, changed: true }],
      });
      await expect(
        in2027('schedule-collect', { ...grid, fencingToken: fencingToken + 1 }),
      ).rejects.toMatchObject({ code: 'lease-fenced' });
      expect((await status2027()).reading).toBe('closed');
      expect((await status()).reading).toBe('agenda');
      await pg.exec('UPDATE student_portal.school_year_v1 SET started=true');
      expect((await status2027()).reading).toBe('agenda');
      for (const [operation, fields] of reads.filter(([name]) => !name.endsWith('unchanged')))
        await expect(in2027(operation, fields), operation).resolves.toMatchObject({
          state: 'committed',
        });
      // The same student, by the registration of 2027.
      expect(
        (
          await pg.query(
            'SELECT b.academic_year,s.student_uid::text FROM attendance.source_row_v2 s JOIN attendance.batch_v2 b ON b.id=s.batch_id',
          )
        ).rows,
      ).toEqual([{ academic_year: 2027, student_uid: uid }]);
    });
    it('refuses a day of another year in its diary', async () => {
      await open2027(true);
      const fencingToken = await lease2027();
      await expect(
        in2027('collect', diary({ fencingToken, coverage: collection().coverage })),
      ).rejects.toMatchObject({ code: 'source-invalid', detail: 'coverage-other-year' });
      await expect(
        service.execute(
          collection({
            coverage: [{ recordKey: 'r1', date: '2027-01-05', slots: [1], complete: true }],
            marks: [],
          }),
          actor,
        ),
      ).rejects.toMatchObject({ code: 'source-invalid', detail: 'coverage-other-year' });
    });
    it('begins with the agendas, the preferred computer and the names of the year before, never its pause', async () => {
      const schedule = agenda('07:30');
      const reportSchedule = {
        enabled: true,
        timezone: 'America/Bahia',
        weekdays: [1, 2, 3, 4, 5],
        from: '08:00',
        to: '16:00',
        every: 60,
      };
      await execute('save-settings', { expectedRevision: 0, schedule }, actor);
      await execute('save-report-settings', { expectedRevision: 1, reportSchedule }, actor);
      await execute('rename-device', { deviceId: actor.deviceId, label: 'SECRETARIA' });
      await execute('set-preferred-device', {
        expectedRevision: 2,
        deviceId: actor.deviceId,
      });
      await execute('set-paused', { expectedRevision: 3, paused: true });
      // Nobody created 2027 yet: no row of it is made, whoever asks.
      for (const attempt of [
        status2027(),
        status2027(actor),
        in2027('lease', { durationSeconds: 300 }),
      ])
        await expect(attempt).rejects.toMatchObject({
          code: 'year-closed',
          status: 409,
          detail: 'year-missing',
        });
      await open2027(false);
      const settings = { schedule, reportSchedule, preferredDeviceId: actor.deviceId };
      const opened = await status2027();
      expect(opened).toMatchObject({
        academicYear: 2027,
        settings: { revision: 0, paused: false, ...settings },
      });
      // Known by its name, and on: it works in 2026 (the reading there is paused, here it is not).
      expect(opened.devices.find((item) => item.deviceId === actor.deviceId)).toMatchObject({
        label: 'SECRETARIA',
        state: 'reserve',
      });
      // The pause is of each year.
      await execute('set-paused', { expectedRevision: 4, paused: false });
      await in2027('set-paused', { expectedRevision: 0, paused: true }, admin);
      expect((await status2027()).settings.paused).toBe(true);
      expect((await status()).settings).toMatchObject({ paused: false, ...settings });
    });
    it('keeps, from a year on, the agendas, the preferred computer and the names set in it', async () => {
      await open2027(false);
      await status2027();
      const labels = async (read: () => Promise<FrequencyStatusV2>) =>
        (await read()).devices.find((item) => item.deviceId === actor.deviceId)?.label;
      const writes = async () =>
        Object.fromEntries(
          (
            await pg.query<{ year: number; counter: number }>(
              'SELECT year,counter::integer FROM student_portal.frequency_test_coordination',
            )
          ).rows.map((item) => [item.year, item.counter]),
        );
      // In January the Coletor still works in 2026: what is set there holds in the year to begin.
      const before = await writes();
      const schedule = agenda('07:30');
      await execute('save-settings', { expectedRevision: 0, schedule }, actor);
      const reportSchedule = {
        enabled: true,
        timezone: 'America/Bahia',
        weekdays: [1],
        from: '08:00',
        to: '16:00',
        every: 60,
      };
      await execute('save-report-settings', { expectedRevision: 1, reportSchedule }, actor);
      await execute('set-preferred-device', { expectedRevision: 2, deviceId: actor.deviceId });
      await execute('rename-device', { deviceId: actor.deviceId, label: 'SECRETARIA' });
      const settings = { schedule, reportSchedule, preferredDeviceId: actor.deviceId };
      expect((await status()).settings).toMatchObject({ revision: 3, ...settings });
      expect((await status2027()).settings).toMatchObject({ revision: 3, ...settings });
      expect([await labels(status), await labels(status2027)]).toEqual([
        'SECRETARIA',
        'SECRETARIA',
      ]);
      // Written in both, as a removal of either year has to see.
      const after = await writes();
      const written = (year: number) => (after[year] ?? 0) - (before[year] ?? 0);
      expect([written(2026), written(2027)]).toEqual([4, 4]);
      // And never backwards.
      await in2027('save-settings', { expectedRevision: 3, schedule: agenda('13:30') }, admin);
      await in2027('rename-device', { deviceId: actor.deviceId, label: 'DIREÇÃO' }, admin);
      expect((await status2027()).settings.schedule).toEqual(agenda('13:30'));
      expect((await status()).settings).toMatchObject({ revision: 3, schedule });
      expect([await labels(status), await labels(status2027)]).toEqual(['SECRETARIA', 'DIREÇÃO']);
    });
    it('a revoked computer leaves every year, asked from any of them', async () => {
      await open2027(false);
      await lease2027();
      await in2027(
        'set-preferred-device',
        { expectedRevision: 0, deviceId: actor.deviceId },
        admin,
      );
      await execute('lease', { durationSeconds: 300 }, actor);
      await execute('set-preferred-device', { expectedRevision: 0, deviceId: actor.deviceId });
      await in2027('revoke-device', { deviceId: actor.deviceId }, admin);
      for (const read of [status, status2027])
        expect(await read()).toMatchObject({ lease: null, settings: { preferredDeviceId: null } });
      // At once, without waiting for the concession it held to lapse.
      await expect(execute('lease', { durationSeconds: 300 }, next)).resolves.toMatchObject({
        state: 'committed',
      });
    });
    it('the preferred computer holds the turn of the year it does not work in yet', async () => {
      await open2027(false);
      await execute('set-preferred-device', { expectedRevision: 0, deviceId: actor.deviceId });
      // It only spoke in 2026, and is on all the same.
      await status(actor);
      await status2027(next);
      await expect(in2027('lease', { durationSeconds: 300 }, next)).rejects.toMatchObject({
        code: 'lease-busy',
        detail: 'preferred-device',
      });
      await expect(in2027('lease', { durationSeconds: 300 })).resolves.toMatchObject({
        state: 'committed',
      });
    });
    it('tells the Coletor, and it alone, what it reads of each year', async () => {
      const [{ now }] = (
        await pg.query<{ now: number }>(
          "SELECT extract(year FROM now() AT TIME ZONE 'America/Bahia')::integer AS now",
        )
      ).rows as [{ now: number }];
      const years = async (who = actor) => (await status(who)).years;
      expect(await years()).toEqual([
        { academicYear: 2026, report: now <= 2026, reading: 'agenda' },
      ]);
      await pg.query('INSERT INTO student_portal.school_calendar_v1 VALUES(2026,$1::jsonb)', [
        JSON.stringify([{ date: '2026-12-15', kind: 'letivo' }]),
      ]);
      // 2025 is of tests: before the first year of the Conciliação there is no list to read.
      await pg.exec(`INSERT INTO gradebook.ano_letivo VALUES(2025,60000,3);
        INSERT INTO student_portal.school_year_v1 VALUES(2025,true);`);
      await open2027(false);
      // The Coletor hears of this year and of the one before it.
      const old =
        now <= 2027 ? [{ academicYear: 2026, report: now <= 2026, reading: 'button' }] : [];
      expect(await years()).toEqual([
        ...old,
        { academicYear: 2027, report: now <= 2027, reading: 'closed' },
      ]);
      await pg.exec('UPDATE student_portal.school_year_v1 SET started=true');
      expect((await status2027(actor)).years).toEqual(await years());
      expect(await years()).toEqual([
        ...old,
        { academicYear: 2027, report: now <= 2027, reading: 'agenda' },
      ]);
      // The day chosen in Configurações is of its year alone.
      const until = (date: string) =>
        pg.query('UPDATE gradebook.ano_letivo SET lista_alunos_ate=$1::date WHERE ano=2026', [
          date,
        ]);
      await until('2026-01-01');
      expect((await years())!.map((item) => item.report)).toEqual([
        ...old.map(() => false),
        now <= 2027,
      ]);
      await until('2027-12-31');
      expect((await years())!.every((item) => item.report === now <= 2027)).toBe(true);
      // A pause is of its year: the list of the other goes on.
      await execute('set-paused', { expectedRevision: 0, paused: true });
      expect((await years())!.map((item) => item.report)).toEqual([
        ...old.map(() => false),
        now <= 2027,
      ]);
      // The ADM's page reads its status with a closed shape.
      expect(await years(admin)).toBeUndefined();
    });
    it('gives the same student the absences of each year, in the Portal and in the Ficha', async () => {
      await service.execute(collection(), actor);
      await open2027(true);
      await status2027();
      // The absences of 2027, from its diary: days still to come, which no collection accepts yet.
      await pg.exec(`WITH batch AS (INSERT INTO attendance.class_state_v2(academic_year,class_id) VALUES(2027,201) RETURNING 1)
          INSERT INTO attendance.batch_v2(id,academic_year,generation,class_id,source_class_id,source_class_label,shift,
              source_version,content_hash,evidence_hash,observed_at,roster_complete,actor_id,device_id)
            SELECT '80000000-0000-4000-8000-000000000027',2027,gen_random_uuid(),201,'123','7A','MATUTINO','synthetic',
              'synthetic','synthetic','2027-02-15T12:00:00Z',true,'${admin.actorId}','${actor.deviceId}' FROM batch;
        INSERT INTO attendance.source_row_v2(batch_id,record_key,original_name,original_class,resolution,student_uid,
            decision_version,source_ids_json,observation_ids_json,eligibility_json)
          VALUES('80000000-0000-4000-8000-000000000027','r1','ALUNA SINTETICA UM','7A','resolved','${uid}',1,
            '["50000000-0000-4000-8000-000000000027"]','["60000000-0000-4000-8000-000000000027"]','[]');
        INSERT INTO attendance.coverage_v2(batch_id,record_key,date,slots_json,complete)
          VALUES('80000000-0000-4000-8000-000000000027','r1','2027-02-15','[1,2,3]',true);
        INSERT INTO attendance.occurrence_v2(id,academic_year,student_uid,date,shift,slot,mark)
          SELECT ('90000000-0000-4000-8000-00000000000'||slot)::uuid,2027,'${uid}','2027-02-15','MATUTINO',slot,'X' FROM generate_series(2,3) slot;
        INSERT INTO attendance.origin_v2(occurrence_id,batch_id,record_key,mark)
          SELECT id,'80000000-0000-4000-8000-000000000027','r1','X' FROM attendance.occurrence_v2 WHERE academic_year=2027;
        INSERT INTO attendance.schedule_version_v2(id,academic_year,class_id,source_version,source_class_id,source_class_label,
            content_hash,lessons_json,observed_at,actor_id,device_id)
          SELECT gen_random_uuid(),year,class_id,'${sourceVersion}','123','A',repeat('a',43),
            jsonb_build_array(jsonb_build_object('weekday',1,'slot',1,'subject',subject),
              jsonb_build_object('weekday',1,'slot',2,'subject','ARTE'),jsonb_build_object('weekday',1,'slot',3,'subject','ARTE')),
            now(),'${admin.actorId}','${actor.deviceId}'
          FROM (VALUES(2026,101,'HISTORIA'),(2027,201,'GEOGRAFIA')) grid(year,class_id,subject);
        INSERT INTO student_portal.school_calendar_v1(academic_year,days_json,starts_on) VALUES
          (2027,'[{"date":"2027-02-15","kind":"letivo"},{"date":"2027-02-16","kind":"letivo"}]',NULL);`);
      const today = '2027-03-01';
      const portal = async (year: number) => {
        const [row] = (
          await pg.query<{ read: PortalFrequencyYearReadV2 }>(
            'SELECT attendance.read_portal_frequency_v4($1::uuid,$1::uuid,$2,$3) AS read',
            [uid, `${year}-01`, `${year}-12`],
          )
        ).rows;
        const {
          academicYear,
          year: counts,
          months,
        } = portalFrequencyYearV2(year, {
          ...row!.read,
          today,
        });
        return { academicYear, counts, months: months.map((month) => month.month) };
      };
      expect(await portal(2026)).toMatchObject({
        academicYear: 2026,
        counts: { lessons: 6, absences: 1 },
        months: { length: 12 },
      });
      expect(await portal(2027)).toEqual({
        academicYear: 2027,
        counts: { lessons: 3, absences: 2 },
        months: ['2027-01', '2027-02', '2027-03'],
      });
      // A range over two years is of none.
      expect(
        (
          await pg.query(
            "SELECT attendance.read_portal_frequency_v4($1::uuid,$1::uuid,'2026-12','2027-01') AS read",
            [uid],
          )
        ).rows,
      ).toEqual([{ read: null }]);
      const sheet = (year: number, classId: number) =>
        database.transaction((db) =>
          readStudentYearsV2(
            {
              // In March of 2027: the database's clock is still in the year before.
              query: async <T extends Record<string, unknown>>(
                sql: string,
                parameters: Parameters<typeof db.query>[1],
              ) => {
                const rows = await db.query<T>(sql, parameters);
                return sql.startsWith('SELECT (clock_timestamp()')
                  ? rows.map((row) => ({ ...row, today }))
                  : rows;
              },
            },
            year,
            classId,
            [uid],
            [{ from: `${year}-01-01`, to: `${year}-02-28` }],
          ),
        );
      const of2026 = await sheet(2026, 101);
      expect(of2026.schoolDays).toBeNull();
      expect(of2026.years.get(uid)).toMatchObject({
        lessons: 6,
        absences: 1,
        terms: [1, null, null],
        subjects: [
          { subject: 'HISTÓRIA', absences: 1 },
          { subject: 'ARTE', absences: 0 },
        ],
      });
      const of2027 = await sheet(2027, 201);
      // Its calendar is a draft still: it counts nothing and says no number of days.
      expect(of2027.schoolDays).toBeNull();
      expect(of2027.years.get(uid)).toMatchObject({
        lessons: 3,
        absences: 2,
        months: [null, 2, ...Array.from({ length: 10 }, () => null)],
        terms: [2, null, null],
        subjects: [
          { subject: 'GEOGRAFIA', absences: 0 },
          { subject: 'ARTE', absences: 2 },
        ],
      });
      await pg.exec("UPDATE student_portal.school_calendar_v1 SET starts_on='2027-02-15'");
      expect((await sheet(2027, 201)).schoolDays).toBe(2);
      // Removing 2027 takes it all, and 2026 stays as it was.
      await database.transaction((tx) => resetFrequencyYearV2(tx, 2027));
      expect((await pg.query('SELECT academic_year FROM attendance.school_state_v2')).rows).toEqual(
        [{ academic_year: 2026 }],
      );
      expect((await sheet(2027, 201)).years.size).toBe(0);
      expect(await sheet(2026, 101)).toEqual(of2026);
    });
  });
  it('the Coletor is told the last school day of the calendar marked in the ADM', async () => {
    // No calendar marked: the year never ends by itself.
    expect(await status(actor)).toMatchObject({ lastSchoolDay: null, reading: 'agenda' });
    await pg.query('INSERT INTO student_portal.school_calendar_v1 VALUES(2026,$1::jsonb)', [
      JSON.stringify([
        { date: '2026-12-15', kind: 'letivo' },
        { date: '2026-12-14', kind: 'letivo' },
        // Days after the last lesson that are no school day: recovery studies, a "dia letivo"
        // saved on a Sunday.
        { date: '2026-12-16', kind: 'evento', note: 'Estudos de recuperação' },
        { date: '2026-12-20', kind: 'letivo' },
      ]),
    ]);
    // Its last weekday by the agenda, the 16th, is past: only the Coletor's button reads from then on.
    expect(await status(actor)).toMatchObject({ lastSchoolDay: '2026-12-15', reading: 'button' });
    // The ADM's own page reads its status with a closed shape: the day goes to the Coletor alone.
    expect(await status()).not.toHaveProperty('lastSchoolDay');
  });
  it('the ADM is told of a late collection on a school day only, and only when it asks', async () => {
    const late = async () =>
      (
        (await service.execute(
          { operation: 'status', academicYear: 2026, includeLate: true },
          admin,
        )) as FrequencyStatusV2
      ).late;
    // Every day at 00:00: over an hour late all day but in its first hour.
    const rules = [0, 1, 2, 3, 4, 5, 6].flatMap((weekday) =>
      ['matutino', 'vespertino'].map((shift) => ({
        weekday,
        shift,
        enabled: true,
        times: ['00:00'],
        recheck: null,
      })),
    );
    await pg.query(
      'UPDATE attendance.school_state_v2 SET schedule_json=$1::jsonb WHERE academic_year=2026',
      [JSON.stringify({ timezone: 'America/Bahia', rules })],
    );
    const [now] = (
      await pg.query<{ today: string; hour: number }>(
        `SELECT (clock_timestamp() AT TIME ZONE 'America/Bahia')::date::text AS today,
          extract(hour FROM clock_timestamp() AT TIME ZONE 'America/Bahia')::integer AS hour`,
      )
    ).rows;
    const calendar = (kind: string) =>
      pg.query(
        `INSERT INTO student_portal.school_calendar_v1 VALUES(2026,$1::jsonb)
         ON CONFLICT(academic_year) DO UPDATE SET days_json=EXCLUDED.days_json`,
        [JSON.stringify([{ date: now!.today, kind }])],
      );
    expect(await late()).toBe(false);
    await calendar('evento-letivo');
    const schoolDay = new Date(`${now!.today}T12:00:00Z`).getUTCDay() !== 0;
    expect(await late()).toBe(schoolDay && now!.hour >= 1);
    expect(await status()).not.toHaveProperty('late');
    await calendar('feriado');
    expect(await late()).toBe(false);
  });
  it('the unchanged classes of a run move freshness in one message, without resolving a student', async () => {
    const input = collection();
    await service.execute(input, actor);
    const contentHash = await frequencyContentHashV2(input);
    const same = (fields: Record<string, unknown> = {}) => ({
      operation: 'classes-unchanged',
      academicYear: 2026,
      requestId: id(),
      fencingToken: token,
      observedAt: '2026-01-11T12:00:00Z',
      classes: [{ classId: 101, contentHash }],
      ...fields,
    });
    const confirmed = async (fields: Record<string, unknown> = {}) =>
      ((await service.execute(same(fields), actor)) as { classes: { classId: number }[] }).classes;
    const counts = async () => database.transaction((tx) => frequencyYearCountsV2(tx, 2026));
    const before = await counts();
    expect(await service.execute(same(), actor)).toMatchObject({
      operation: 'classes-unchanged',
      classes: [{ classId: 101, resolvedRecords: 1, conflicts: 0 }],
    });
    const after = await counts();
    for (const name of ['batch_v2', 'source_row_v2', 'coverage_v2', 'source_mark_v2', 'origin_v2'])
      expect(after[name]).toBe(before[name]);
    // What the reserve computer and the ADM read: the class was seen again; its revision stays.
    const seen = await status();
    expect(seen.collections[0]?.observedAt).toBe('2026-01-11T12:00:00.000Z');
    expect(seen.classes.find((c) => c.classId === 101)?.revision).toBe(1);
    expect(
      (
        await pg.query(
          'SELECT last_collection_at IS NOT NULL AS collected FROM attendance.device_status_v2',
        )
      ).rows,
    ).toEqual([{ collected: true }]);
    // Left out, for the Coletor to send the usual way: another content, a class it does not hold,
    // a reading older than the last one, a student still not recognized, a class no longer linked.
    const later = { observedAt: '2026-01-12T12:00:00Z' };
    expect(
      await confirmed({ ...later, classes: [{ classId: 101, contentHash: 'A'.repeat(43) }] }),
    ).toEqual([]);
    expect(await confirmed({ ...later, classes: [{ classId: 999, contentHash }] })).toEqual([]);
    expect(await confirmed({ observedAt: '2026-01-11T11:00:00Z' })).toEqual([]);
    await pg.exec('UPDATE attendance.batch_v2 SET unresolved_records=1');
    expect(await confirmed(later)).toEqual([]);
    await pg.exec('UPDATE attendance.batch_v2 SET unresolved_records=0');
    await pg.exec('UPDATE gradebook.student_report_class_v1 SET review_required=true');
    expect(await confirmed(later)).toEqual([]);
    await pg.exec('UPDATE gradebook.student_report_class_v1 SET review_required=false');
    expect(await confirmed(later)).toHaveLength(1);
    // The guards of a collection stay: the live concession of this computer, never an administrator.
    await expect(
      service.execute(same({ ...later, fencingToken: token + 1 }), actor),
    ).rejects.toMatchObject({ code: 'lease-fenced' });
    await expect(service.execute(same(later), admin)).rejects.toMatchObject({
      code: 'not-authorized',
    });
  });
  it('the teachers of a class come with its grid and take the place of the last ones', async () => {
    const lessons = [
      { weekday: 1, slot: 1, subject: 'ARTE' },
      { weekday: 1, slot: 2, subject: 'MATEMATICA' },
    ];
    const art = { subject: 'ARTE', sourceId: '900', name: 'PESSOA UM' };
    const maths = { subject: 'MATEMATICA', sourceId: '901', name: 'PESSOA DOIS' };
    let day = 10;
    const send = async (teachers?: (typeof art)[], subjects = lessons) => {
      const answer = (await service.execute(
        {
          operation: 'schedule-collect',
          academicYear: 2026,
          requestId: id(),
          fencingToken: token,
          sourceVersion: `sha256:${'d'.repeat(64)}`,
          observedAt: `2026-01-${day++}T12:00:00Z`,
          classes: [
            {
              classId: 101,
              sourceClassId: '123',
              sourceClassLabel: '6A',
              lessons: subjects,
              teachers,
            },
          ],
        },
        actor,
      )) as { classes: { changed: boolean }[] };
      return answer.classes[0]!.changed;
    };
    const kept = async () =>
      (
        await pg.query<{ teachers_json: unknown; versions: number }>(
          `SELECT teachers_json,(SELECT count(*)::integer FROM attendance.schedule_version_v2) AS versions
          FROM attendance.schedule_state_v2`,
        )
      ).rows[0];
    // A Coletor from before them says nothing of the teachers.
    expect(await send()).toBe(true);
    expect(await kept()).toEqual({ teachers_json: null, versions: 1 });
    // Another teacher is a change of the class, not another grid.
    expect(await send([maths, art])).toBe(true);
    expect(await kept()).toEqual({ teachers_json: [art, maths], versions: 1 });
    expect(await send([art, maths])).toBe(false);
    // Neither that Coletor nor a new grid sent by it takes the teachers away.
    expect(await send(undefined, lessons.slice(1))).toBe(true);
    expect(await kept()).toEqual({ teachers_json: [art, maths], versions: 2 });
    // Two teachers of one subject stay; a subject left without one is not in the list.
    const second = { ...maths, sourceId: '902', name: 'PESSOA TRES' };
    expect(await send([second, maths])).toBe(true);
    expect(await kept()).toMatchObject({ teachers_json: [maths, second] });
    expect(await send([])).toBe(true);
    expect(await kept()).toMatchObject({ teachers_json: [] });
    await expect(send([art, art])).rejects.toMatchObject({ code: 'invalid-request' });
    await expect(send([{ ...art, name: ' ' }])).rejects.toMatchObject({ code: 'invalid-request' });
  });
  it('the weekly grid keeps one version per change and only freshness otherwise', async () => {
    const grid = (
      lessons: { weekday: number; slot: number; subject: string }[],
      fields: Record<string, unknown> = {},
    ) => ({
      operation: 'schedule-collect',
      academicYear: 2026,
      requestId: id(),
      fencingToken: token,
      sourceVersion: `sha256:${'d'.repeat(64)}`,
      observedAt: '2026-01-10T12:00:00Z',
      classes: [{ classId: 101, sourceClassId: '123', sourceClassLabel: '6A', lessons }],
      ...fields,
    });
    const first = [
      { weekday: 1, slot: 1, subject: 'LINGUA PORTUGUESA' },
      { weekday: 1, slot: 2, subject: 'MATEMATICA' },
      { weekday: 2, slot: 6, subject: 'ARTE' },
    ];
    const versions = async () =>
      (
        await pg.query<{ lessons_json: unknown }>(
          'SELECT lessons_json FROM attendance.schedule_version_v2 ORDER BY received_at,id',
        )
      ).rows;
    expect(await service.execute(grid(first), actor)).toMatchObject({
      operation: 'schedule-collect',
      classes: [{ classId: 101, changed: true }],
    });
    // The same grid in another order is the same grid: freshness only.
    expect(
      await service.execute(
        grid([...first].reverse(), { observedAt: '2026-01-11T12:00:00Z' }),
        actor,
      ),
    ).toMatchObject({ classes: [{ classId: 101, changed: false }] });
    expect(await versions()).toHaveLength(1);
    expect(
      (await pg.query('SELECT last_observed_at::text AS at FROM attendance.schedule_state_v2'))
        .rows,
    ).toEqual([{ at: expect.stringMatching(/^2026-01-11 /u) }]);
    // A change adds a version; the history stays and the class points at the new one.
    const second = [...first.slice(0, 2), { weekday: 2, slot: 6, subject: 'MATEMATICA' }];
    expect(
      await service.execute(grid(second, { observedAt: '2026-01-12T12:00:00Z' }), actor),
    ).toMatchObject({ classes: [{ classId: 101, changed: true }] });
    expect(await versions()).toHaveLength(2);
    expect(
      (
        await pg.query(
          "SELECT v.lessons_json->2->>'subject' AS subject FROM attendance.schedule_state_v2 s JOIN attendance.schedule_version_v2 v ON v.id=s.current_version_id",
        )
      ).rows,
    ).toEqual([{ subject: 'MATEMATICA' }]);
    // Guards: an older capture, a class not linked in the Centro, a lesson twice, an administrator.
    await expect(
      service.execute(grid(first, { observedAt: '2026-01-10T13:00:00Z' }), actor),
    ).rejects.toMatchObject({ code: 'source-invalid', detail: 'older-than-last-collection' });
    await expect(
      service.execute(
        grid(first, {
          observedAt: '2026-01-13T12:00:00Z',
          classes: [{ classId: 101, sourceClassId: '123', sourceClassLabel: '9Z', lessons: first }],
        }),
        actor,
      ),
    ).rejects.toMatchObject({ code: 'identity-review' });
    await expect(
      service.execute(grid([...first, first[0]!], { observedAt: '2026-01-13T12:00:00Z' }), actor),
    ).rejects.toMatchObject({ code: 'invalid-request' });
    await expect(
      service.execute(grid(first, { observedAt: '2026-01-13T12:00:00Z' }), admin),
    ).rejects.toMatchObject({ code: 'not-authorized' });
    // The grids go with their school year.
    await database.transaction((tx) => resetFrequencyYearV2(tx, 2026));
    expect(await versions()).toHaveLength(0);
  });
  it('the Smecel incidents keep a version per edit, link the student and mark removals only when complete', async () => {
    const record = (fields: Record<string, unknown> = {}) => ({
      sourceIncidentId: '9001',
      kind: 'ADVERTÊNCIA',
      date: '2026-01-08',
      sourceClassLabel: '6A',
      leave: null,
      description: 'Descrição sintética da ocorrência.',
      ...fields,
    });
    const suspension = record({
      sourceIncidentId: '9002',
      kind: 'SUSPENSÃO',
      // The Smecel left the start of this leave blank (seen on real records, 29/10/2026).
      leave: { from: null, to: '2026-01-12', days: 2 },
    });
    const capture = (incidents: unknown[], fields: Record<string, unknown> = {}) => ({
      operation: 'incident-collect',
      academicYear: 2026,
      requestId: id(),
      fencingToken: token,
      sourceVersion: `sha256:${'e'.repeat(64)}`,
      observedAt: '2026-01-10T12:00:00Z',
      complete: true,
      students: [
        {
          sourceStudentId: '501',
          name: 'ALUNA SINTETICA UM',
          classId: 101,
          sourceClassLabel: '6A',
          incidents,
        },
        // Not linked in the Centro: kept without a student.
        {
          sourceStudentId: '502',
          name: 'PESSOA FORA DA RELACAO',
          classId: null,
          sourceClassLabel: null,
          incidents: [record({ sourceIncidentId: '9003' })],
        },
      ],
      ...fields,
    });
    const rows = async () =>
      (
        await pg.query<Record<string, unknown>>(
          `SELECT i.source_incident_id AS id,i.student_uid::text AS uid,i.removed_at IS NOT NULL AS removed,v.description,v.leave_days
          FROM attendance.incident_v2 i JOIN attendance.incident_version_v2 v ON v.id=i.current_version_id ORDER BY 1`,
        )
      ).rows;
    const versions = async () =>
      Number(
        (
          await pg.query<{ n: number }>(
            'SELECT count(*)::integer AS n FROM attendance.incident_version_v2',
          )
        ).rows[0]!.n,
      );
    // What the Conselho's phones show of the class (BN-DEC-103), by student.
    const forConselho = async () => {
      const read = await createStudentRecordsV1(database).incidents({
        contractVersion: 1,
        operation: 'incidents',
        year: 2026,
        classId: 101,
      });
      return read.state === 'incidents' ? read.students : read.state;
    };
    // Who of the class has records that cannot be known: "—" on the phones, not "0".
    const unknownToConselho = async () => {
      const read = await createStudentRecordsV1(database).incidents({
        contractVersion: 1,
        operation: 'incidents',
        year: 2026,
        classId: 101,
        unlinked: true,
      });
      return read.state === 'incidents' ? read.unlinked : read.state;
    };
    // Never collected: not known, which is not the same as none.
    expect(await forConselho()).toBe('not-found');
    expect(await service.execute(capture([record(), suspension]), actor)).toMatchObject({
      operation: 'incident-collect',
      changed: true,
      changedIncidents: 3,
      removedIncidents: 0,
      incidents: 3,
      unresolvedStudents: 1,
    });
    expect(await rows()).toEqual([
      {
        id: '9001',
        uid,
        removed: false,
        description: 'Descrição sintética da ocorrência.',
        leave_days: null,
      },
      {
        id: '9002',
        uid,
        removed: false,
        description: 'Descrição sintética da ocorrência.',
        leave_days: 2,
      },
      {
        id: '9003',
        uid: null,
        removed: false,
        description: 'Descrição sintética da ocorrência.',
        leave_days: null,
      },
    ]);
    // Only who is in the class, each record once; the one without a student in the Centro is out.
    expect(await forConselho()).toEqual([
      {
        id: 1,
        incidents: expect.arrayContaining([
          {
            kind: 'ADVERTÊNCIA',
            date: '2026-01-08',
            days: null,
            description: 'Descrição sintética da ocorrência.',
          },
          {
            kind: 'SUSPENSÃO',
            date: '2026-01-08',
            days: 2,
            description: 'Descrição sintética da ocorrência.',
          },
        ]),
      },
    ]);
    // The same content again (any computer, any order) is freshness only: the server decides.
    expect(
      await service.execute(
        capture([suspension, record()], { observedAt: '2026-01-11T12:00:00Z' }),
        actor,
      ),
    ).toMatchObject({ changed: false, changedIncidents: 0 });
    expect(await versions()).toBe(3);
    // The name written another way in the Smecel (same student) rewrites no record: nothing reads it.
    const stamps = async () =>
      (
        await pg.query<{ xmin: string }>(
          'SELECT xmin::text FROM attendance.incident_v2 ORDER BY source_incident_id',
        )
      ).rows;
    const before = await stamps();
    const renamed = capture([suspension, record()], { observedAt: '2026-01-11T13:00:00Z' });
    renamed.students[0]!.name = 'Aluna  Sintética Um';
    expect(await service.execute(renamed, actor)).toMatchObject({
      changed: true,
      changedIncidents: 0,
    });
    expect(await stamps()).toEqual(before);
    // The family confirmed the first text; an edit in the Smecel is a new version without it.
    await pg.exec(`INSERT INTO attendance.incident_ack_v2(academic_year,version_id,account_id)
      SELECT 2026,current_version_id,'${id()}' FROM attendance.incident_v2 WHERE source_incident_id='9001'`);
    const edited = record({ description: 'Descrição sintética corrigida.' });
    expect(
      await service.execute(
        capture([edited, suspension], { observedAt: '2026-01-12T12:00:00Z' }),
        actor,
      ),
    ).toMatchObject({ changed: true, changedIncidents: 1 });
    expect(await versions()).toBe(4);
    expect(
      (
        await pg.query(
          `SELECT count(a.version_id)::integer AS acknowledged FROM attendance.incident_v2 i
          LEFT JOIN attendance.incident_ack_v2 a ON a.version_id=i.current_version_id WHERE i.source_incident_id='9001'`,
        )
      ).rows,
    ).toEqual([{ acknowledged: 0 }]);
    // A partial reading never removes; a complete one does, and a record back is open again.
    expect(
      await service.execute(
        capture([edited], { observedAt: '2026-01-13T12:00:00Z', complete: false }),
        actor,
      ),
    ).toMatchObject({ removedIncidents: 0 });
    expect(
      await service.execute(capture([edited], { observedAt: '2026-01-14T12:00:00Z' }), actor),
    ).toMatchObject({ removedIncidents: 1 });
    expect((await rows()).find((r) => r.id === '9002')).toMatchObject({ removed: true });
    // As the Smecel has it now: the text corrected, without the one taken away.
    expect(await forConselho()).toEqual([
      {
        id: 1,
        incidents: [expect.objectContaining({ description: 'Descrição sintética corrigida.' })],
      },
    ]);
    await service.execute(
      capture([edited, suspension], { observedAt: '2026-01-15T12:00:00Z' }),
      actor,
    );
    expect((await rows()).find((r) => r.id === '9002')).toMatchObject({ removed: false });
    // Guards: an older capture, a record twice, an administrator, the immutable history.
    await expect(
      service.execute(capture([edited], { observedAt: '2026-01-10T13:00:00Z' }), actor),
    ).rejects.toMatchObject({ code: 'source-invalid', detail: 'older-than-last-collection' });
    await expect(
      service.execute(capture([edited, edited], { observedAt: '2026-01-16T12:00:00Z' }), actor),
    ).rejects.toMatchObject({ code: 'invalid-request' });
    await expect(
      service.execute(capture([edited], { observedAt: '2026-01-16T12:00:00Z' }), admin),
    ).rejects.toMatchObject({ code: 'not-authorized' });
    await expect(
      pg.exec(`UPDATE attendance.incident_version_v2 SET description='x'`),
    ).rejects.toThrow();
    // Each linked record keeps the evidence of its link (attendance 0017); once the Conciliação undoes
    // that link the evidence no longer holds, and the Portal readers (0018) stop showing the record.
    const linkHolds = async () =>
      (
        await pg.query<{ id: string; holds: boolean | null }>(
          `SELECT source_incident_id AS id,gradebook.reconciliation_evidence_valid_v2(academic_year,student_uid,class_id,
            source_ids_json,observation_ids_json) AS holds FROM attendance.incident_v2 ORDER BY 1`,
        )
      ).rows;
    expect(await linkHolds()).toEqual([
      { id: '9001', holds: true },
      { id: '9002', holds: true },
      { id: '9003', holds: false },
    ]);
    expect(await unknownToConselho()).toEqual([]);
    await pg.exec(
      `UPDATE gradebook.student_source_link_v1 SET review_required=true WHERE student_uid='${uid}'`,
    );
    expect((await linkHolds()).filter((row) => row.holds)).toEqual([]);
    expect(await forConselho()).toEqual([]);
    expect(await unknownToConselho()).toEqual([1]);
    await pg.exec(
      `UPDATE gradebook.student_source_link_v1 SET review_required=false WHERE student_uid='${uid}'`,
    );
    // Everything goes with its school year.
    const counts = await database.transaction((tx) => frequencyYearCountsV2(tx, 2026));
    expect(counts).toMatchObject({
      incident_v2: 3,
      incident_version_v2: 4,
      incident_ack_v2: 1,
      incident_state_v2: 1,
    });
    await database.transaction((tx) => resetFrequencyYearV2(tx, 2026));
    expect(await versions()).toBe(0);
  });
  it('the automatic student report: a short check, a recorded outcome and freshness only when unchanged', async () => {
    const row = (sourceRow: number, fields: Record<string, unknown> = {}) => ({
      sourceRow,
      name: 'ALUNA SINTETICA UM',
      birthDate: 41640,
      filiation1: 'MAE SINTETICA',
      inep: 123456789012,
      enrollmentHash: `hash-${sourceRow}`,
      classLabel: '6A 2026 - MATUTINO',
      shift: 'MATUTINO',
      stageLabel: 'ENSINO FUNDAMENTAL DE 9 ANOS - 6º ANO',
      status: 'MATRICULADO',
      enrolledAt: 46023,
      transferredAt: null,
      ...fields,
    });
    const report = (rows: unknown[], fields: Record<string, unknown> = {}) =>
      ({
        operation: 'student-report-collect',
        academicYear: 2026,
        requestId: id(),
        fencingToken: token,
        sourceVersion: `sha256:${'f'.repeat(64)}`,
        observedAt: '2026-01-10T12:00:00Z',
        rows,
        ...fields,
      }) as FrequencyStudentReportV2;
    const notes = {
      counts: { rows: 2, linked: 2, pending: 0 },
      differences: ['1 origem(ns) não encontrada(s) no relatório.'],
      invalid: [
        {
          sourceRow: 4,
          name: 'ALUNO SINTETICO DOIS',
          classLabel: '6A 2026 - MATUTINO',
          field: 'birthDate',
          reason: 'nascimento ausente.',
        },
      ],
    };
    const first = report([row(2), row(3)]);
    // Nothing recorded yet: the check leaves without writing, and the application runs outside it.
    const pending = await service.execute(first, actor).catch((error: unknown) => error);
    expect(pending).toBeInstanceOf(StudentReportPendingV2);
    expect((pending as StudentReportPendingV2).previous).toBeNull();
    const evidenceHash = (pending as StudentReportPendingV2).evidenceHash;
    expect(evidenceHash).toBe(
      await studentReportHashV2({ rows: [row(3), row(2)] as FrequencyStudentReportV2['rows'] }),
    );
    const finished = await service.finishStudentReport(first, actor, {
      evidenceHash,
      outcome: 'applied',
      batchId: id(),
      notes,
      changed: true,
    });
    expect(finished).toMatchObject({
      operation: 'student-report-collect',
      changed: true,
      outcome: 'applied',
      rows: 2,
      invalid: 1,
      differences: 1,
    });
    // The receipt answers a repeat of the same request.
    expect(await service.execute(first, actor)).toEqual(finished);
    // A device sees what happened, without the rows left out; the administrator reads them in the
    // Conciliação, not in the 30 s status.
    expect((await status(actor)).studentReport).toMatchObject({
      outcome: 'applied',
      rows: 2,
      notes: { ...notes, invalid: [] },
    });
    expect((await status()).studentReport).toBeUndefined();
    // The same rows (any order) later: dates only, nothing heavy.
    const again = await service.execute(
      report([row(3), row(2)], { observedAt: '2026-01-11T12:00:00Z' }),
      actor,
    );
    expect(again).toMatchObject({ changed: false, outcome: 'applied', invalid: 1 });
    expect((await status(actor)).studentReport?.observedAt).toBe('2026-01-11T12:00:00.000Z');
    // The Coletor's local copy: only the hash. The right one is freshness; another asks for the report.
    const short = (contentHash: string, observedAt: string) => ({
      operation: 'student-report-unchanged',
      academicYear: 2026,
      requestId: id(),
      fencingToken: token,
      sourceVersion: `sha256:${'f'.repeat(64)}`,
      observedAt,
      rows: 2,
      contentHash,
    });
    expect(await service.execute(short(evidenceHash, '2026-01-11T12:30:00Z'), actor)).toMatchObject(
      { changed: false, outcome: 'applied' },
    );
    await expect(
      service.execute(short('x'.repeat(43), '2026-01-11T12:40:00Z'), actor),
    ).rejects.toMatchObject({ code: 'payload-required' });
    // A change (the transfer date of a row) goes to the application again, with the last outcome.
    const changed = report([row(2), row(3, { transferredAt: 46300, status: 'TRANSFERIDO' })], {
      observedAt: '2026-01-12T12:00:00Z',
    });
    const next = (await service
      .execute(changed, actor)
      .catch((error: unknown) => error)) as StudentReportPendingV2;
    expect(next).toBeInstanceOf(StudentReportPendingV2);
    expect(next.previous).toMatchObject({ evidenceHash, outcome: 'applied' });
    // Waiting for the Relação: the same report is not "unchanged" until it is applied.
    await service.finishStudentReport(changed, actor, {
      evidenceHash: next.evidenceHash,
      outcome: 'awaiting_relation',
      batchId: id(),
      notes,
      changed: true,
    });
    await expect(
      service.execute(report(changed.rows, { observedAt: '2026-01-12T12:05:00Z' }), actor),
    ).rejects.toBeInstanceOf(StudentReportPendingV2);
    // Guards: older than the last reading, without the lease, from an administrator.
    await expect(
      service.execute(report([row(2)], { observedAt: '2026-01-09T12:00:00Z' }), actor),
    ).rejects.toMatchObject({ code: 'source-invalid', detail: 'older-than-last-collection' });
    await expect(
      service.execute(
        report([row(2)], { observedAt: '2026-01-13T12:00:00Z', fencingToken: token + 50 }),
        actor,
      ),
    ).rejects.toMatchObject({ code: 'lease-fenced' });
    await expect(
      service.execute(report([row(2)], { observedAt: '2026-01-13T12:00:00Z' }), admin),
    ).rejects.toMatchObject({ code: 'not-authorized' });
    // Its own agenda, saved with the school's revision (CAS) and shown in the status.
    const agenda = {
      timezone: 'America/Bahia',
      enabled: true,
      every: 60,
      from: '07:10',
      to: '17:10',
      weekdays: [1, 2, 3, 4, 5],
    };
    const revision = (await status()).settings.revision;
    await execute(
      'save-report-settings',
      { expectedRevision: revision, reportSchedule: agenda },
      actor,
    );
    expect((await status()).settings).toMatchObject({
      revision: revision + 1,
      reportSchedule: agenda,
    });
    await expect(
      execute('save-report-settings', { expectedRevision: revision, reportSchedule: null }, actor),
    ).rejects.toMatchObject({ code: 'revision-conflict' });
    await expect(
      execute(
        'save-report-settings',
        { expectedRevision: revision + 1, reportSchedule: { ...agenda, every: 15 } },
        actor,
      ),
    ).rejects.toMatchObject({ code: 'invalid-request' });
    // It goes with its school year.
    expect(await database.transaction((tx) => frequencyYearCountsV2(tx, 2026))).toMatchObject({
      student_report_state_v2: 1,
    });
    await database.transaction((tx) => resetFrequencyYearV2(tx, 2026));
    expect((await status(actor)).studentReport).toBeNull();
  });
  it("the student report's enrolment form data: kept by enrolment, replaced without the Conciliação when only it changes", async () => {
    const profile = STUDENT_REPORT_PROFILE_SYNTHETIC_V2;
    const row = (sourceRow: number, fields: Record<string, unknown> = {}) => ({
      sourceRow,
      name: 'ALUNA SINTETICA UM',
      birthDate: 41640,
      filiation1: 'MAE SINTETICA',
      inep: 123456789012,
      enrollmentHash: `hash-${sourceRow}`,
      classLabel: '6A 2026 - MATUTINO',
      shift: 'MATUTINO',
      stageLabel: 'ENSINO FUNDAMENTAL DE 9 ANOS - 6º ANO',
      status: 'MATRICULADO',
      enrolledAt: 46023,
      transferredAt: null,
      ...fields,
    });
    const report = (rows: unknown[], observedAt: string) =>
      ({
        operation: 'student-report-collect',
        academicYear: 2026,
        requestId: id(),
        fencingToken: token,
        sourceVersion: `sha256:${'f'.repeat(64)}`,
        observedAt,
        rows,
      }) as FrequencyStudentReportV2;
    const kept = async () =>
      (
        await pg.query(
          `SELECT enrollment_hash,profile_json,to_char(observed_at AT TIME ZONE 'UTC','YYYY-MM-DD') AS observed FROM attendance.student_report_profile_v2 WHERE academic_year=2026 ORDER BY enrollment_hash`,
        )
      ).rows.map((r) => [r.enrollment_hash, r.profile_json, r.observed]);
    const notes = { counts: { rows: 2, linked: 2, pending: 0 }, differences: [], invalid: [] };
    // A Coletor from before the form's data: the report is recorded and nothing is kept.
    const plain = report([row(2), row(3)], '2026-01-10T12:00:00Z');
    const first = (await service
      .execute(plain, actor)
      .catch((e: unknown) => e)) as StudentReportPendingV2;
    await service.finishStudentReport(plain, actor, {
      evidenceHash: first.evidenceHash,
      outcome: 'applied',
      batchId: id(),
      notes,
      changed: true,
    });
    expect(await kept()).toEqual([]);
    // The same rows with the form's data: no application, the profiles kept, the hash now this one.
    const filled = report([row(2, { profile }), row(3, { profile })], '2026-01-11T12:00:00Z');
    expect(await service.execute(filled, actor)).toMatchObject({
      changed: false,
      outcome: 'applied',
    });
    expect(await kept()).toEqual([
      ['hash-2', profile, '2026-01-11'],
      ['hash-3', profile, '2026-01-11'],
    ]);
    const short = (contentHash: string, observedAt: string) => ({
      operation: 'student-report-unchanged',
      academicYear: 2026,
      requestId: id(),
      fencingToken: token,
      sourceVersion: `sha256:${'f'.repeat(64)}`,
      observedAt,
      rows: 2,
      contentHash,
    });
    expect(
      await service.execute(
        short(await studentReportHashV2(filled), '2026-01-11T12:30:00Z'),
        actor,
      ),
    ).toMatchObject({ changed: false });
    // A phone changed in the Smecel: only that enrolment's row is replaced.
    const phone = { ...profile, mobile: '73999990002' };
    const moved = report([row(2, { profile }), row(3, { profile: phone })], '2026-01-12T12:00:00Z');
    expect(await service.execute(moved, actor)).toMatchObject({
      changed: false,
      outcome: 'applied',
    });
    expect(await kept()).toEqual([
      ['hash-2', profile, '2026-01-11'],
      ['hash-3', phone, '2026-01-12'],
    ]);
    // A row that changes for the Conciliação goes to the application; its outcome keeps the profiles too.
    const transferred = report(
      [
        row(2, { profile }),
        row(3, { profile: phone, transferredAt: 46300, status: 'TRANSFERIDO' }),
      ],
      '2026-01-13T12:00:00Z',
    );
    const next = (await service
      .execute(transferred, actor)
      .catch((e: unknown) => e)) as StudentReportPendingV2;
    expect(next).toBeInstanceOf(StudentReportPendingV2);
    await service.finishStudentReport(transferred, actor, {
      evidenceHash: next.evidenceHash,
      outcome: 'applied',
      batchId: id(),
      notes,
      changed: true,
    });
    expect(await kept()).toHaveLength(2);
    // Neither the receipts nor the report's notes hold any of it.
    const [stored] = (
      await pg.query(
        `SELECT (SELECT string_agg(result_json::text,'') FROM attendance.receipt_v2)||(SELECT string_agg(notes_json::text,'') FROM attendance.student_report_state_v2) AS everything`,
      )
    ).rows;
    expect(String(stored!.everything)).toContain('applied');
    expect(String(stored!.everything)).not.toContain(profile.cpf);
    // It goes with its school year.
    expect(await database.transaction((tx) => frequencyYearCountsV2(tx, 2026))).toMatchObject({
      student_report_profile_v2: 2,
    });
    await database.transaction((tx) => resetFrequencyYearV2(tx, 2026));
    expect(await kept()).toEqual([]);
  });
  it('two fichas disagreeing (J/X) in one reading require an audited admin choice, CAS, and no last writer', async () => {
    await service.execute(
      collection({
        records: [
          { recordKey: 'r1', originalName: 'ALUNA SINTETICA UM', originalClass: '6A' },
          { recordKey: 'r2', originalName: 'ALUNA SINTETICA UM', originalClass: '6A' },
        ],
        coverage: [
          { recordKey: 'r1', date: '2026-01-05', slots: [1], complete: true },
          { recordKey: 'r2', date: '2026-01-05', slots: [1], complete: true },
        ],
        marks: [
          { recordKey: 'r1', date: '2026-01-05', slot: 1, mark: 'J' },
          { recordKey: 'r2', date: '2026-01-05', slot: 1, mark: 'X' },
        ],
      }),
      actor,
    );
    let s = await status();
    expect(s.conflicts).toHaveLength(1);
    const deviceStatus = (await service.execute(
      { operation: 'status', academicYear: 2026 },
      actor,
    )) as FrequencyStatusV2;
    expect(deviceStatus.conflicts).toEqual([]);
    expect(deviceStatus.classes).toEqual(s.classes);
    expect(deviceStatus.settings).toEqual(s.settings);
    expect(deviceStatus.lease).toEqual(s.lease);
    expect((await summary()).marks).toEqual([]);
    const conflict = s.conflicts[0]!;
    await expect(
      execute('resolve-conflict', {
        conflictId: conflict.id,
        expectedRevision: 999,
        mark: 'J',
        reason: 'Correção sintética',
      }),
    ).rejects.toMatchObject({ code: 'revision-conflict' });
    await expect(
      execute(
        'resolve-conflict',
        {
          conflictId: conflict.id,
          expectedRevision: conflict.revision,
          mark: 'J',
          reason: 'Correção sintética',
        },
        actor,
      ),
    ).rejects.toMatchObject({ code: 'not-authorized' });
    await execute('resolve-conflict', {
      conflictId: conflict.id,
      expectedRevision: conflict.revision,
      mark: 'J',
      reason: 'Correção sintética',
    });
    expect((await summary()).marks[0]?.mark).toBe('J');
    s = await status();
    expect(s.conflicts).toEqual([]);
    expect((await pg.query('SELECT reason FROM attendance.correction_v2')).rows).toEqual([
      { reason: 'Correção sintética' },
    ]);
  });
  it('partial sources keep history; complete disappearance removes the absence', async () => {
    await service.execute(collection(), actor);
    await service.execute(
      collection({
        sourceVersion: `sha256:${'b'.repeat(64)}`,
        expectedRevision: 1,
        coverage: [{ recordKey: 'r1', date: '2026-01-05', slots: [1], complete: false }],
        marks: [],
      }),
      actor,
    );
    expect((await summary()).marks).toHaveLength(1);
    await service.execute(
      collection({ sourceVersion: `sha256:${'c'.repeat(64)}`, expectedRevision: 2, marks: [] }),
      actor,
    );
    // Owner decision 23/10/2026: removed in the source, removed here, without review.
    expect((await status()).conflicts).toEqual([]);
    expect((await summary()).marks).toEqual([]);
  });
  it('central corrections block earlier evidence and never silently reassign history', async () => {
    await service.execute(collection(), actor);
    await pg.exec(
      "UPDATE gradebook.student_source_link_v1 SET student_uid='10000000-0000-4000-8000-000000000002' WHERE student_uid='10000000-0000-4000-8000-000000000001'",
    );
    expect((await summary()).marks).toEqual([]);
    expect((await summary('10000000-0000-4000-8000-000000000002')).marks).toEqual([]);
  });
  it('a transfer preserves UID history in previous and current classes', async () => {
    await service.execute(collection(), actor);
    await pg.exec(
      "UPDATE gradebook.student_source_observation_v1 SET transferred_at='2026-01-06' WHERE name_key='ALUNA SINTETICA UM'; INSERT INTO gradebook.student_source_observation_v1(id,academic_year,source_id,report_class_id,name_key,birth_date,enrolled_at) VALUES('60000000-0000-4000-8000-000000000003',2026,'50000000-0000-4000-8000-000000000001','40000000-0000-4000-8000-000000000002','ALUNA SINTETICA UM','2014-01-01','2026-01-07')",
    );
    await service.execute(
      collection({
        classId: 102,
        sourceClassLabel: '6B',
        sourceClassId: '124',
        sourceVersion: `sha256:${'b'.repeat(64)}`,
        records: [{ recordKey: 'new', originalName: 'ALUNA SINTETICA UM', originalClass: '6B' }],
        coverage: [{ recordKey: 'new', date: '2026-01-08', slots: [1], complete: true }],
        marks: [{ recordKey: 'new', date: '2026-01-08', slot: 1, mark: 'J' }],
      }),
      actor,
    );
    expect((await summary()).marks.map((m) => [m.date, m.classLabels])).toEqual([
      ['2026-01-05', ['6A']],
      ['2026-01-08', ['6B']],
    ]);
  });
  it('rejects future/year/slot/membership/duplicate and proven enrollment violations atomically', async () => {
    for (const [input, code, detail] of [
      [
        collection({ marks: [{ recordKey: 'r1', date: '2026-01-05', slot: 7 as 1, mark: 'X' }] }),
        'invalid-request',
        undefined,
      ],
      [
        collection({ marks: [{ recordKey: 'wrong', date: '2026-01-05', slot: 1, mark: 'X' }] }),
        'source-invalid',
        'mark-unknown-record',
      ],
      [collection({ observedAt: '2099-01-01T00:00:00Z' }), 'source-invalid', 'observed-in-future'],
      [
        collection({
          coverage: [{ recordKey: 'r1', date: '2027-01-01', slots: [1], complete: true }],
          marks: [],
        }),
        'source-invalid',
        'coverage-other-year',
      ],
      [
        collection({
          records: [
            { recordKey: 'r1', originalName: 'ALUNA SINTETICA UM', originalClass: '6A' },
            { recordKey: 'r1', originalName: 'ALUNA SINTETICA UM', originalClass: '6A' },
          ],
        }),
        'source-invalid',
        'duplicate-record',
      ],
    ] as const)
      await expect(service.execute(input, actor)).rejects.toMatchObject(
        detail ? { code, detail } : { code },
      );
    await pg.exec("UPDATE gradebook.student_source_observation_v1 SET enrolled_at='2026-01-06'");
    await expect(service.execute(collection(), actor)).rejects.toMatchObject({
      code: 'source-invalid',
    });
    expect((await pg.query('SELECT count(*)::integer AS n FROM attendance.batch_v2')).rows).toEqual(
      [{ n: 0 }],
    );
  });
  it('source versions and revisions guard equivalence and class evidence', async () => {
    await service.execute(collection(), actor);
    await expect(
      service.execute(collection({ sourceVersion: `sha256:${'b'.repeat(64)}` }), actor),
    ).rejects.toMatchObject({ code: 'revision-conflict' });
    expect(await service.execute(collection({ expectedRevision: 1 }), actor)).toMatchObject({
      revision: 1,
    });
    await expect(
      service.execute(collection({ expectedRevision: 1, marks: [] }), actor),
    ).rejects.toMatchObject({ code: 'source-invalid' });
    await pg.exec('UPDATE gradebook.student_report_class_v1 SET review_required=true');
    await expect(
      service.execute(
        collection({ expectedRevision: 1, sourceVersion: `sha256:${'c'.repeat(64)}` }),
        actor,
      ),
    ).rejects.toMatchObject({ code: 'identity-review' });
    expect((await summary()).marks).toEqual([]);
  });
  it('settings CAS, device naming/revocation and current auth lock operate privately', async () => {
    const schedule = {
      timezone: 'America/Sao_Paulo',
      rules: Array.from({ length: 14 }, (_, i) => ({
        weekday: Math.floor(i / 2),
        shift: i % 2 ? 'vespertino' : 'matutino',
        enabled: false,
        times: [],
        recheck: null,
      })),
    };
    await execute('save-settings', { expectedRevision: 0, schedule });
    await expect(execute('save-settings', { expectedRevision: 0, schedule })).rejects.toMatchObject(
      { code: 'revision-conflict' },
    );
    await execute('rename-device', { deviceId: actor.deviceId, label: 'Máquina sintética' });
    expect((await status()).devices.find((d) => d.deviceId === actor.deviceId)?.label).toBe(
      'Máquina sintética',
    );
    await execute('revoke-device', { deviceId: actor.deviceId });
    await expect(service.execute(collection(), actor)).rejects.toMatchObject({
      code: 'not-authorized',
    });
    expect((await status()).devices.find((d) => d.deviceId === actor.deviceId)?.state).toBe(
      'revoked',
    );
    // Revoked longer than its failures are kept: it leaves the list.
    await pg.exec(
      `UPDATE collector_auth.frequency_test_device SET revoked_at=clock_timestamp()-interval '8 days' WHERE device_id='${actor.deviceId}'`,
    );
    expect((await status()).devices.some((d) => d.deviceId === actor.deviceId)).toBe(false);
  });
  it('authorized institutional devices share schedule/pause and rename only themselves', async () => {
    const schedule = {
      timezone: 'America/Sao_Paulo',
      rules: Array.from({ length: 14 }, (_, i) => ({
        weekday: Math.floor(i / 2),
        shift: i % 2 ? 'vespertino' : 'matutino',
        enabled: false,
        times: [],
        recheck: null,
      })),
    };
    expect(await execute('save-settings', { expectedRevision: 0, schedule }, actor)).toMatchObject({
      settingsRevision: 1,
    });
    expect(await execute('set-paused', { expectedRevision: 1, paused: true }, actor)).toMatchObject(
      { settingsRevision: 2 },
    );
    await execute('rename-device', { deviceId: actor.deviceId, label: 'Meu computador' }, actor);
    await expect(
      execute('rename-device', { deviceId: next.deviceId, label: 'Outro computador' }, actor),
    ).rejects.toMatchObject({ code: 'not-authorized' });
    await expect(
      execute('revoke-device', { deviceId: actor.deviceId }, actor),
    ).rejects.toMatchObject({ code: 'not-authorized' });
  });
  it('persists and returns 48 collections per rule (47 plus recheck), keeping the other pairs', async () => {
    const quarter = (count: number, start: number) =>
      Array.from({ length: count }, (_, i) => {
        const m = start + i * 15;
        return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
      });
    const rules = Array.from({ length: 14 }, (_, i) => ({
      weekday: Math.floor(i / 2),
      shift: (i % 2 ? 'vespertino' : 'matutino') as 'matutino' | 'vespertino',
      // Monday morning: 48; Tuesday afternoon: 47 + recheck (one school day each).
      enabled: i === 2 || i === 5,
      times: i === 2 ? quarter(48, 6 * 60) : i === 5 ? quarter(47, 7 * 60) : [],
      recheck: i === 5 ? '23:45' : null,
    }));
    const schedule = { timezone: 'America/Bahia', rules };
    await execute('save-settings', { expectedRevision: 0, schedule }, actor);
    expect((await status()).settings.schedule).toEqual(schedule);
    const tooMany = {
      ...schedule,
      rules: rules.map((r, i) => (i === 2 ? { ...r, times: quarter(49, 6 * 60) } : r)),
    };
    await expect(
      execute('save-settings', { expectedRevision: 1, schedule: tooMany }, actor),
    ).rejects.toMatchObject({ code: 'invalid-request' });
    const after = await status();
    expect(after.settings.schedule).toEqual(schedule);
    expect(after.settings.revision).toBe(1);
  });
  it('the monthly summary is no operation: the Portal reads the month itself (audit ENX-032)', async () => {
    await expect(
      service.execute(
        { operation: 'monthly-summary', academicYear: 2026, studentUid: uid, month: '2026-01' },
        admin,
      ),
    ).rejects.toMatchObject({ code: 'invalid-request' });
  });
  it('reset explicitly deletes dependents, retains identity and fences old requests', async () => {
    const input = collection();
    await service.execute(input, actor);
    const counts = await database.transaction((tx) => frequencyYearCountsV2(tx, 2026));
    expect(counts.batch_v2).toBe(1);
    await execute('set-paused', { expectedRevision: 0, paused: true });
    await database.transaction((tx) => resetFrequencyYearV2(tx, 2026));
    expect((await summary()).marks).toEqual([]);
    await expect(service.execute(input, actor)).rejects.toMatchObject({
      code: 'revision-conflict',
      detail: 'request-retired',
    });
    await expect(execute('receipt', { requestId: input.requestId }, actor)).rejects.toMatchObject({
      code: 'revision-conflict',
      detail: 'request-retired',
    });
    // Nothing of the year's own row stays either: created again, it is read again.
    expect((await status()).settings).toMatchObject({ paused: false, revision: 0 });
    expect(
      (await pg.query('SELECT count(*)::integer AS n FROM gradebook.student_identity')).rows,
    ).toEqual([{ n: 2 }]);
  });
  it('unchanged annual diaries update freshness without growing personal evidence or event copies', async () => {
    await service.execute(collection(), actor);
    const counts = await database.transaction((tx) => frequencyYearCountsV2(tx, 2026));
    await service.execute(
      collection({
        expectedRevision: 1,
        sourceVersion: `sha256:${'b'.repeat(64)}`,
        observedAt: '2026-01-11T12:00:00Z',
      }),
      actor,
    );
    const updated = await database.transaction((tx) => frequencyYearCountsV2(tx, 2026));
    for (const name of [
      'batch_v2',
      'source_row_v2',
      'coverage_v2',
      'source_mark_v2',
      'occurrence_v2',
      'origin_v2',
    ])
      expect(updated[name]).toBe(counts[name]);
    expect((await status()).collections[0]?.observedAt).toBe('2026-01-11T12:00:00.000Z');
    expect((await summary()).observedAt).toBe('2026-01-11T12:00:00.000Z');
  });
  it('partial snapshots do not advance freshness of an omitted student', async () => {
    await service.execute(collection(), actor);
    await service.execute(
      collection({
        expectedRevision: 1,
        sourceVersion: `sha256:${'b'.repeat(64)}`,
        observedAt: '2026-01-11T12:00:00Z',
        rosterComplete: false,
        records: [{ recordKey: 'r2', originalName: 'ALUNO SINTETICO DOIS', originalClass: '6A' }],
        coverage: [{ recordKey: 'r2', date: '2026-01-05', slots: [1], complete: false }],
        marks: [],
      }),
      actor,
    );
    expect((await summary()).marks).toHaveLength(1);
    expect((await summary()).observedAt).toBe('2026-01-10T12:00:00.000Z');
  });
  it('a changed annual diary stores only changed coverage, marks and source evidence', async () => {
    await service.execute(collection(), actor);
    const counts = await database.transaction((tx) => frequencyYearCountsV2(tx, 2026));
    await service.execute(
      collection({
        expectedRevision: 1,
        sourceVersion: `sha256:${'b'.repeat(64)}`,
        observedAt: '2026-01-11T12:00:00Z',
        marks: [
          { recordKey: 'r1', date: '2026-01-05', slot: 1, mark: 'X' },
          { recordKey: 'r1', date: '2026-01-05', slot: 2, mark: 'J' },
        ],
      }),
      actor,
    );
    const after = await database.transaction((tx) => frequencyYearCountsV2(tx, 2026));
    expect(after.coverage_v2).toBe(counts.coverage_v2);
    expect(after.source_mark_v2).toBe(counts.source_mark_v2! + 1);
    expect(after.origin_v2).toBe(counts.origin_v2! + 1);
    expect((await summary()).marks).toHaveLength(2);
  });
  it('a day a record no longer has gets a tombstone, so an old partial row stops withholding totals', async () => {
    // The Smecel lists a student twice (two enrolments) and may swap the rows between captures, or
    // turn the old enrolment's days into "fora do período de matrícula". The record is still in the
    // collection, but no longer has those days: they must not stay incomplete from an older batch.
    const records = [
      { recordKey: 'r1', originalName: 'ALUNA SINTETICA UM', originalClass: '6A' },
      { recordKey: 'r2', originalName: 'ALUNA SINTETICA UM', originalClass: '6A' },
    ];
    const full = [1, 2, 3, 4, 5, 6];
    await service.execute(
      collection({
        records,
        coverage: [
          { recordKey: 'r1', date: '2026-01-05', slots: full, complete: true },
          { recordKey: 'r2', date: '2026-01-06', slots: [1, 2], complete: false },
        ],
        marks: [{ recordKey: 'r1', date: '2026-01-05', slot: 1, mark: 'X' }],
      }),
      actor,
    );
    expect(await summary()).toMatchObject({ coverage: 'incomplete', denominator: null });
    const swapped = {
      records,
      expectedRevision: 1,
      coverage: [
        { recordKey: 'r1', date: '2026-01-06', slots: full, complete: true },
        { recordKey: 'r2', date: '2026-01-05', slots: full, complete: true },
      ],
      marks: [{ recordKey: 'r2', date: '2026-01-05', slot: 1, mark: 'X' as const }],
    };
    await service.execute(
      collection({
        ...swapped,
        sourceVersion: `sha256:${'b'.repeat(64)}`,
        observedAt: '2026-01-11T12:00:00Z',
      }),
      actor,
    );
    expect(await summary()).toMatchObject({
      coverage: 'reliable',
      absences: 1,
      denominator: 12,
      conflicts: 0,
      days: [
        { date: '2026-01-05', slots: full, complete: true },
        { date: '2026-01-06', slots: full, complete: true },
      ],
    });
    const latest = async () =>
      (
        await pg.query<{
          record_key: string;
          date: string;
          slots_json: number[];
          complete: boolean;
        }>(
          `SELECT DISTINCT ON(c.record_key,c.date) c.record_key,c.date::text,c.slots_json,c.complete FROM attendance.coverage_v2 c JOIN attendance.batch_v2 b ON b.id=c.batch_id ORDER BY c.record_key,c.date,b.received_at DESC,b.id DESC`,
        )
      ).rows;
    expect(await latest()).toEqual([
      { record_key: 'r1', date: '2026-01-05', slots_json: [], complete: true },
      { record_key: 'r1', date: '2026-01-06', slots_json: full, complete: true },
      { record_key: 'r2', date: '2026-01-05', slots_json: full, complete: true },
      { record_key: 'r2', date: '2026-01-06', slots_json: [], complete: true },
    ]);
    // A tombstone is stored once: the next unchanged capture adds no coverage rows.
    const counts = await database.transaction((tx) => frequencyYearCountsV2(tx, 2026));
    await service.execute(
      collection({
        ...swapped,
        expectedRevision: 2,
        sourceVersion: `sha256:${'c'.repeat(64)}`,
        observedAt: '2026-01-12T12:00:00Z',
      }),
      actor,
    );
    expect((await database.transaction((tx) => frequencyYearCountsV2(tx, 2026))).coverage_v2).toBe(
      counts.coverage_v2,
    );
    expect((await status()).conflicts).toEqual([]);
  });
  it('a record left out of a collection keeps its days without tombstones', async () => {
    await service.execute(
      collection({
        records: [
          { recordKey: 'r1', originalName: 'ALUNA SINTETICA UM', originalClass: '6A' },
          { recordKey: 'r2', originalName: 'ALUNO SINTETICO DOIS', originalClass: '6A' },
        ],
        coverage: [
          { recordKey: 'r1', date: '2026-01-05', slots: [1, 2, 3, 4, 5, 6], complete: true },
          { recordKey: 'r2', date: '2026-01-05', slots: [1], complete: false },
        ],
      }),
      actor,
    );
    await service.execute(
      collection({
        expectedRevision: 1,
        sourceVersion: `sha256:${'b'.repeat(64)}`,
        observedAt: '2026-01-11T12:00:00Z',
        rosterComplete: false,
        records: [{ recordKey: 'r2', originalName: 'ALUNO SINTETICO DOIS', originalClass: '6A' }],
        coverage: [{ recordKey: 'r2', date: '2026-01-05', slots: [1], complete: false }],
        marks: [],
      }),
      actor,
    );
    expect(await summary()).toMatchObject({ coverage: 'reliable', denominator: 6, absences: 1 });
    // The Ficha reads the year of several students at once and counts it as the Portal does:
    // with the school's calendar, which the database port hands over as text. It reads as the
    // ADM's runtime role, inside a transaction, as its route does.
    await pg.exec(
      `ALTER TABLE student_portal.school_calendar_v1 ENABLE ROW LEVEL SECURITY;
       REVOKE ALL ON student_portal.school_calendar_v1 FROM gradebook_app;`,
    );
    const second = '10000000-0000-4000-8000-000000000002';
    const unknown = '10000000-0000-4000-8000-0000000000ff';
    const whole = (students: readonly string[]) =>
      database.transaction((db) => readStudentYearsV2(db, 2026, 101, students));
    const years = async (students: readonly string[]) => (await whole(students)).years;
    const sheets = async () => {
      // Each step writes and reads at once, faster than the statistics the server's memory
      // is checked by: what it kept is not what this test looks at.
      forgetKeptFrequencyV1();
      const read = await createStudentRecordsV1(database).execute({
        contractVersion: 1,
        year: 2026,
        classId: 101,
      });
      if (read.state !== 'ready') throw new Error(`records-${read.state}`);
      return read.students.map((student) => student.frequency);
    };
    const asPortal = async (student: string, schoolDays?: ReadonlySet<string>) => {
      const [row] = (
        await pg.query<{ read: PortalFrequencyYearReadV2 }>(
          `SELECT attendance.read_portal_frequency_v4($1::uuid,$1::uuid,'2026-01','2026-12') AS read`,
          [student],
        )
      ).rows;
      const year = portalFrequencyYearV2(2026, row!.read, schoolDays);
      return year.year
        ? {
            ...year.year,
            terms: [null, null, null],
            subjects: [],
            months: Array.from(
              { length: 12 },
              (_, index) =>
                year.months.find((month) => Number(month.month.slice(5)) === index + 1)?.absences ??
                null,
            ),
          }
        : undefined;
    };
    // The Ficha's year also carries the days one by one, for the Conselho's phones.
    const withDays = (value: unknown) => value && { ...(value as object), days: expect.anything() };
    // Before the migration the ADM cannot read the calendar: the sheets come without attendance.
    await expect(years([uid])).rejects.toThrow();
    expect(await sheets()).toEqual([null, null]);
    await pg.exec(
      readFileSync('migrations/attendance/0035_school_calendar_read_for_records_v2.sql', 'utf8'),
    );
    // No calendar marked yet: the diary as it is, each student with its own days.
    const diary = await years([unknown, uid, second]);
    expect(diary.get(uid)).toEqual({
      // The year day by day for the Conselho's phones: without a calendar, the days with lessons.
      days: { first: '2026-01-05', days: 's' },
      lessons: 6,
      absences: 1,
      months: expect.any(Array),
      terms: [null, null, null],
      subjects: [],
    });
    expect((await whole([uid])).schoolDays).toBeNull();
    expect(diary.get(uid)).toEqual(withDays(await asPortal(uid)));
    expect(diary.get(second)).toEqual(withDays(await asPortal(second)));
    expect(diary.has(unknown)).toBe(false);
    // The Ficha of the class brings each student's year, through the route's own reading.
    expect(await sheets()).toEqual([diary.get(uid), diary.get(second) ?? null]);
    // The calendar marked in the ADM: only its school days count.
    await pg.query('INSERT INTO student_portal.school_calendar_v1 VALUES(2026,$1::jsonb)', [
      JSON.stringify([{ date: '2026-01-05', kind: 'letivo' }]),
    ]);
    const marked = await years([uid, second]);
    expect(marked.get(uid)).toEqual({
      ...(await asPortal(uid, new Set(['2026-01-05']))),
      days: { first: '2026-01-05', days: 's' },
    });
    expect(marked.get(uid)?.months[0]).toBe(1);
    expect((await whole([uid])).schoolDays).toBe(1);
    // A school day before the student's first one is not theirs: the map starts on their day.
    await pg.query('UPDATE student_portal.school_calendar_v1 SET days_json=$1::jsonb', [
      JSON.stringify([
        { date: '2026-01-02', kind: 'letivo' },
        { date: '2026-01-05', kind: 'letivo' },
      ]),
    ]);
    expect((await years([uid])).get(uid)?.days).toEqual({ first: '2026-01-05', days: 's' });
    await pg.query('UPDATE student_portal.school_calendar_v1 SET days_json=$1::jsonb', [
      JSON.stringify([{ date: '2026-01-06', kind: 'letivo' }]),
    ]);
    // The only day with lessons is not a school day of the calendar: no year to print.
    expect((await years([uid])).has(uid)).toBe(false);
    // A record of the diary that was one student's becomes another's in a later reading: each
    // student keeps the latest reading of its own days, as the Portal reads it.
    await pg.exec('DELETE FROM student_portal.school_calendar_v1');
    await service.execute(
      collection({
        expectedRevision: 2,
        sourceVersion: `sha256:${'c'.repeat(64)}`,
        observedAt: '2026-01-12T12:00:00Z',
        rosterComplete: false,
        records: [{ recordKey: 'r1', originalName: 'ALUNO SINTETICO DOIS', originalClass: '6A' }],
        coverage: [{ recordKey: 'r1', date: '2026-01-05', slots: [1, 2], complete: true }],
        marks: [],
      }),
      actor,
    );
    const moved = await years([uid, second]);
    expect(moved.get(uid)).toMatchObject({ lessons: 6, absences: 1 });
    expect(moved.get(uid)).toEqual(withDays(await asPortal(uid)));
    expect(moved.get(second)).toEqual(withDays(await asPortal(second)));
    // The absences of each term, by the dates the Portal's calendar marks: a term with no lesson
    // has none, a term not marked is not given.
    const termly = await database.transaction((db) =>
      readStudentYearsV2(
        db,
        2026,
        101,
        [uid],
        [{ from: '2026-01-01', to: '2026-01-31' }, { from: '2026-02-01', to: '2026-02-28' }, null],
      ),
    );
    expect(termly.years.get(uid)?.terms).toEqual([1, 0, null]);
    // The terms' dates are the school's calendar value of the Portal's settings. The ADM's role
    // reads that one row, and only after the migration; the sheets print without it until then.
    await pg.exec(
      `CREATE TABLE student_portal.setting(scope_key text,field_key text,scope_kind text,
         academic_year smallint,value_json jsonb,PRIMARY KEY(scope_key,field_key));
       ALTER TABLE student_portal.setting ENABLE ROW LEVEL SECURITY;
       REVOKE ALL ON student_portal.setting FROM gradebook_app;`,
    );
    await pg.query(
      `INSERT INTO student_portal.setting VALUES
         ('school:2026','calendar','school',2026,$1::jsonb),
         ('school:2026','risk','school',2026,'{}'::jsonb),
         ('class:2026:101','calendar','class',2026,'{}'::jsonb)`,
      [
        JSON.stringify({
          yearStartsAt: '2026-01-01T03:00:00.000Z',
          t1EndsAt: '2026-02-01T03:00:00.000Z',
          t2StartsAt: null,
          t2EndsAt: '2026-03-01T03:00:00.000Z',
          t3StartsAt: '2026-03-02T03:00:00.000Z',
        }),
      ],
    );
    const ranges = () => database.transaction((db) => readTermRangesV2(db, 2026));
    await expect(ranges()).rejects.toThrow();
    expect((await sheets())[0]?.terms).toEqual([null, null, null]);
    await pg.exec(
      readFileSync('migrations/attendance/0036_term_dates_read_for_records_v2.sql', 'utf8'),
    );
    // An end is the first moment of the day after the term's last day. A term without a start of
    // its own begins where the one before ended, as in the Portal; one without an end is not given.
    expect(await ranges()).toEqual([
      { from: '2026-01-01', to: '2026-01-31' },
      { from: '2026-02-01', to: '2026-02-28' },
      null,
    ]);
    expect(
      await database.transaction((db) =>
        db.query<{ scope_kind: string; field_key: string }>(
          'SELECT scope_kind,field_key FROM student_portal.setting',
          [],
        ),
      ),
    ).toEqual([{ scope_kind: 'school', field_key: 'calendar' }]);
    await expect(
      database.transaction((db) => db.query('DELETE FROM student_portal.setting', [])),
    ).rejects.toThrow();
    expect((await sheets())[0]?.terms).toEqual([1, 0, null]);
    // The class's current timetable names the lessons of the whole year, those before it was
    // first read too.
    const timetable = (observedAt: string, subjects: readonly string[]) =>
      service.execute(
        {
          operation: 'schedule-collect',
          academicYear: 2026,
          requestId: id(),
          fencingToken: token,
          sourceVersion: `sha256:${'d'.repeat(64)}`,
          observedAt,
          classes: [
            {
              classId: 101,
              sourceClassId: '123',
              sourceClassLabel: '6A',
              // An empty name leaves the position free.
              lessons: subjects.flatMap((subject, index) =>
                subject ? [{ weekday: 1, slot: index + 1, subject }] : [],
              ),
            },
          ],
        },
        actor,
      );
    const unknownMonths = Array.from({ length: 12 }, () => null);
    const january = (absences: number) => [absences, ...unknownMonths.slice(1)];
    // Read after the lesson day: the month's absence has its subject.
    await timetable('2026-01-06T12:00:00Z', ['MATEMATICA']);
    expect((await years([uid])).get(uid)?.subjects).toEqual([
      { subject: 'MATEMÁTICA', months: january(1), absences: 1 },
    ]);
    await pg.exec(
      'DELETE FROM attendance.schedule_state_v2; DELETE FROM attendance.schedule_version_v2',
    );
    // Changed after the lesson day: the grid the class has now is the one that counts.
    await timetable('2026-01-04T12:00:00Z', ['LINGUA PORTUGUESA', 'MATEMATICA']);
    await timetable('2026-01-06T12:00:00Z', ['ARTE', 'MATEMATICA']);
    expect((await years([uid])).get(uid)?.subjects).toEqual([
      { subject: 'ARTE', months: january(1), absences: 1 },
      { subject: 'MATEMÁTICA', months: january(0), absences: 0 },
    ]);
    // The route's own reading brings the same.
    expect((await sheets())[0]?.subjects).toEqual((await years([uid])).get(uid)?.subjects);
    // From a day on, for whoever needs no more than the month: the same of it, and nothing before.
    const since = async (day: string) =>
      (await database.transaction((db) => readStudentYearsV2(db, 2026, 101, [uid], [], day))).years;
    expect((await since('2026-01-01')).get(uid)).toEqual((await years([uid])).get(uid));
    expect((await since('2026-01-06')).has(uid)).toBe(false);
    // The absence falls on a lesson the grid does not name: no subject takes it, so the month is
    // not given by subject at all (its subjects would not add up to its absences).
    await pg.exec(
      'DELETE FROM attendance.schedule_state_v2; DELETE FROM attendance.schedule_version_v2',
    );
    await timetable('2026-01-04T12:00:00Z', ['', 'MATEMATICA']);
    expect((await years([uid])).get(uid)?.subjects).toEqual([
      { subject: 'MATEMÁTICA', months: unknownMonths, absences: null },
    ]);
    await pg.exec(
      'DELETE FROM attendance.schedule_state_v2; DELETE FROM attendance.schedule_version_v2',
    );
    // Every lesson of the day named.
    await timetable('2026-01-04T12:00:00Z', [
      'LINGUA PORTUGUESA',
      'MATEMATICA',
      'ARTE',
      'HISTORIA',
      'GEOGRAFIA',
      'CIENCIAS',
    ]);
    const named = (await years([uid])).get(uid)?.subjects;
    expect(named?.slice(0, 2)).toEqual([
      { subject: 'PORTUGUÊS', months: january(1), absences: 1 },
      { subject: 'MATEMÁTICA', months: january(0), absences: 0 },
    ]);
    // Another class's grid says nothing of lessons the student had in this one.
    await pg.exec(
      `INSERT INTO attendance.schedule_version_v2
       SELECT gen_random_uuid(),academic_year,102,source_version,source_class_id,source_class_label,
         content_hash,lessons_json,observed_at,received_at,actor_id,device_id
       FROM attendance.schedule_version_v2`,
    );
    const other = await database.transaction((db) => readStudentYearsV2(db, 2026, 102, [uid]));
    expect(other.years.get(uid)?.subjects.map((item) => [item.months[0], item.absences])).toEqual(
      Array.from({ length: 6 }, () => [null, null]),
    );
    const empty = await pg.query(
      "SELECT 1 FROM attendance.coverage_v2 WHERE slots_json='[]'::jsonb",
    );
    expect(empty.rows).toEqual([]);
  });
  it('the marks of a day the diary no longer gives a record are removed with it', async () => {
    // 17/11/2026: a student left, the Smecel blanked the days after the exit, and the absences
    // already stored for the first of those days stayed, with nothing in the Smecel.
    const full = [1, 2, 3, 4, 5, 6];
    const stays = { recordKey: 'r1', date: '2026-01-05', slots: full, complete: true };
    await service.execute(
      collection({
        coverage: [stays, { recordKey: 'r1', date: '2026-01-06', slots: full, complete: true }],
        marks: [
          { recordKey: 'r1', date: '2026-01-05', slot: 1, mark: 'X' },
          { recordKey: 'r1', date: '2026-01-06', slot: 1, mark: 'X' },
          { recordKey: 'r1', date: '2026-01-06', slot: 2, mark: 'J' },
        ],
      }),
      actor,
    );
    expect((await summary()).marks).toHaveLength(3);
    const left = {
      coverage: [stays],
      marks: [{ recordKey: 'r1', date: '2026-01-05', slot: 1, mark: 'X' as const }],
    };
    expect(
      await service.execute(
        collection({
          ...left,
          expectedRevision: 1,
          sourceVersion: `sha256:${'b'.repeat(64)}`,
          observedAt: '2026-01-11T12:00:00Z',
        }),
        actor,
      ),
    ).toMatchObject({ conflicts: 0 });
    expect((await summary()).marks.map((m) => `${m.date}:${m.slot}:${m.mark}`)).toEqual([
      '2026-01-05:1:X',
    ]);
    expect((await status()).conflicts).toEqual([]);
    const corrections = async () =>
      (
        await pg.query(
          'SELECT before_mark,after_mark,reason FROM attendance.correction_v2 ORDER BY before_mark',
        )
      ).rows;
    expect(await corrections()).toEqual([
      { before_mark: 'J', after_mark: null, reason: 'Falta apagada no Smecel' },
      { before_mark: 'X', after_mark: null, reason: 'Falta apagada no Smecel' },
    ]);
    // Removed once: the next reading of the same diary proposes nothing more.
    const counts = await database.transaction((tx) => frequencyYearCountsV2(tx, 2026));
    await service.execute(
      collection({
        ...left,
        expectedRevision: 2,
        sourceVersion: `sha256:${'c'.repeat(64)}`,
        observedAt: '2026-01-12T12:00:00Z',
      }),
      actor,
    );
    expect((await database.transaction((tx) => frequencyYearCountsV2(tx, 2026))).origin_v2).toBe(
      counts.origin_v2,
    );
    expect(await corrections()).toHaveLength(2);
    expect((await summary()).marks).toHaveLength(1);
    // The nightly check reads only absences still stored: the erased ones keep their evidence
    // lines as history and raise no "Revisar N registro(s) no banco".
    const pruned = await pg.query<{ r: { checks: Record<string, number> } }>(
      'SELECT attendance.prune_superseded_evidence_v2() AS r',
    );
    expect(pruned.rows[0]!.r.checks).toEqual({
      occurrencesWithoutEvidence: 0,
      unprovenRecordWithoutLesson: 0,
    });
    expect(
      (await pg.query("SELECT 1 FROM attendance.failure_v2 WHERE operation='evidence-pruning'"))
        .rows,
    ).toEqual([]);
  });
  it('another enrollment for the same UID preserves old provenance without silent reassociation', async () => {
    await service.execute(collection(), actor);
    await pg.exec(`INSERT INTO gradebook.student_source_record_v1(id,academic_year) VALUES('50000000-0000-4000-8000-000000000003',2026);
      INSERT INTO gradebook.student_source_observation_v1(id,academic_year,source_id,report_class_id,name_key,birth_date,enrolled_at) VALUES('60000000-0000-4000-8000-000000000003',2026,'50000000-0000-4000-8000-000000000003','40000000-0000-4000-8000-000000000001','ALUNA SINTETICA UM','2014-01-01','2026-01-07');
      INSERT INTO gradebook.student_source_link_v1(source_id,academic_year,student_uid) VALUES('50000000-0000-4000-8000-000000000003',2026,'${uid}');`);
    expect((await summary()).marks).toHaveLength(1);
    await service.execute(
      collection({
        expectedRevision: 1,
        sourceVersion: `sha256:${'b'.repeat(64)}`,
        observedAt: '2026-01-11T12:00:00Z',
      }),
      actor,
    );
    expect((await summary()).marks).toHaveLength(1);
    expect((await database.transaction((tx) => frequencyYearCountsV2(tx, 2026))).batch_v2).toBe(2);
  });
  it('private schema denies public/Portal direct access and immutable evidence cannot update', async () => {
    await service.execute(collection(), actor);
    for (const role of ['anon', 'authenticated', 'student_portal_app'])
      await expect(
        pg.transaction(async (tx) => {
          await tx.query(`SET LOCAL ROLE ${role}`);
          return tx.query('SELECT * FROM attendance.source_mark_v2');
        }),
      ).rejects.toMatchObject({ code: '42501' });
    await expect(
      database.executeNative("UPDATE attendance.source_mark_v2 SET mark='J'", []),
    ).rejects.toThrow('frequency-evidence-immutable');
  });

  it('a known computer status takes only the shared reset lock, never the year lock (issue #1426, 15)', async () => {
    recorded = [];
    await service.execute({ operation: 'status', academicYear: 2026 }, next);
    // First sight of the computer: a write the reset must see, under the year's lock.
    expect(recorded.some((sql) => sql.includes('pg_advisory_xact_lock(613,$1'))).toBe(true);
    recorded = [];
    const answer = (await service.execute(
      { operation: 'status', academicYear: 2026 },
      next,
    )) as FrequencyStatusV2;
    expect(answer.state).toBe('ready');
    expect(recorded.some((sql) => sql.includes('pg_advisory_xact_lock_shared(613,0)'))).toBe(true);
    expect(recorded.some((sql) => sql.includes('pg_advisory_xact_lock(613,'))).toBe(false);
    expect(recorded.some((sql) => sql.includes('ensure_year_coordination_v1'))).toBe(false);
    expect(
      recorded.some((sql) => /school_state_v2 WHERE academic_year=\$1 FOR UPDATE/u.test(sql)),
    ).toBe(false);
    recorded = null;
  });
  it('lease, heartbeat and release take only the shared reset lock, then the school row before the device; a collection takes the year lock (DES-014)', async () => {
    const yearLock = () => recorded!.some((sql) => sql.includes('pg_advisory_xact_lock(613,'));
    const sharedLock = () =>
      recorded!.some((sql) => sql.includes('pg_advisory_xact_lock_shared(613,0)'));
    // revoke-device holds the school row and then locks the device: the same order, no deadlock.
    const schoolFirst = () => {
      const schoolRow = recorded!.findIndex((sql) =>
        sql.includes('school_state_v2 WHERE academic_year=$1 FOR UPDATE'),
      );
      const deviceRow = recorded!.findIndex((sql) => sql.includes('lock_active_device_v2'));
      return schoolRow >= 0 && schoolRow < deviceRow;
    };
    for (const [operation, fields] of [
      ['heartbeat', { fencingToken: token, status: 'ready', classId: null, code: null }],
      ['lease', { durationSeconds: 300 }],
    ] as const) {
      recorded = [];
      const answer = (await execute(operation, fields, actor)) as Record<string, unknown>;
      expect(answer.state, operation).toBe('committed');
      if (operation === 'lease') token = Number(answer.fencingToken);
      expect(sharedLock(), operation).toBe(true);
      expect(yearLock(), operation).toBe(false);
      expect(schoolFirst(), operation).toBe(true);
    }
    recorded = [];
    await service.execute(collection(), actor);
    expect(yearLock()).toBe(true);
    recorded = [];
    await execute('release', { fencingToken: token, code: null }, actor);
    expect(sharedLock()).toBe(true);
    expect(yearLock()).toBe(false);
    expect(schoolFirst()).toBe(true);
    recorded = null;
  });
  it('a request id sent again with another payload is refused (DES-013)', async () => {
    const requestId = id();
    await execute(
      'heartbeat',
      { requestId, fencingToken: token, status: 'ready', classId: null, code: null },
      actor,
    );
    await expect(
      execute(
        'heartbeat',
        { requestId, fencingToken: token, status: 'collecting', classId: null, code: null },
        actor,
      ),
    ).rejects.toMatchObject({ code: 'revision-conflict', detail: 'request-reused' });
  });
  it("a reserve keeps its routine 'lease-busy' when recording its wait fails (BUG-055)", async () => {
    await execute('release', { fencingToken: token, code: null }, actor);
    await execute('set-preferred-device', { expectedRevision: 0, deviceId: next.deviceId });
    await service.execute({ operation: 'status', academicYear: 2026 }, next);
    let calls = 0;
    const flaky = createFrequencyServiceV2({
      ...database,
      transaction: (operation) =>
        ++calls === 2
          ? Promise.reject(new Error('synthetic-unavailable'))
          : database.transaction(operation),
    });
    await expect(
      flaky.execute(
        { operation: 'lease', academicYear: 2026, requestId: id(), durationSeconds: 300 },
        actor,
      ),
    ).rejects.toMatchObject({ code: 'lease-busy' });
    expect(calls).toBe(2);
    // Recorded normally under the reset lock; a reset that removed the row is never undone.
    recorded = [];
    await expect(execute('lease', { durationSeconds: 300 }, actor)).rejects.toMatchObject({
      code: 'lease-busy',
    });
    const wait = recorded.findIndex((sql) => sql.includes('lease_waiting_since=CASE'));
    expect(wait).toBeGreaterThan(0);
    expect(recorded[wait - 1]).toContain('pg_advisory_xact_lock_shared(613,0)');
    recorded = null;
    await pg.exec(`DELETE FROM attendance.device_status_v2 WHERE device_id='${actor.deviceId}'`);
    await expect(execute('lease', { durationSeconds: 300 }, actor)).rejects.toMatchObject({
      code: 'lease-busy',
    });
    expect(
      (
        await pg.query('SELECT 1 FROM attendance.device_status_v2 WHERE device_id=$1', [
          actor.deviceId,
        ])
      ).rows,
    ).toHaveLength(0);
  });
});
