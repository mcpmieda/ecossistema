// @vitest-environment node
import postgres from 'postgres';
import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import {
  applyMigrationV1,
  inYearSqlV1,
  installSchoolSchemaV1,
  migrationsOfV1,
  schoolDayV1,
} from '../support/school-database-v1';
import {
  createGradebookPostgresDatabaseFromSqlV1,
  type GradebookPostgresSqlV1,
  type GradebookPostgresQuerySqlV1,
} from '../../server/gradebook/persistence/postgres/postgres-database-v1';
import {
  createFrequencyServiceV2,
  portalFrequencyYearV2,
  summarizeFrequencyPublicOriginsV2,
  withLessonDaysV2,
  type PortalFrequencyYearReadV2,
} from '../../server/attendance/service-v2';
import { executeSchoolYearV1 } from '../../server/gradebook/application/settings/school-years-v1';
import { resolveReconciledSourcesV2 } from '../../server/student-identity/reconciliation/resolve-source-batch-v2';
import type {
  FrequencyActorV2,
  FrequencyCollectionV2,
} from '../../shared/attendance-contracts/frequency-v2';

const resolveOneSource = async (
  tx: Parameters<typeof resolveReconciledSourcesV2>[0],
  evidence: Parameters<typeof resolveReconciledSourcesV2>[2][number],
  year = 2026,
) => (await resolveReconciledSourcesV2(tx, year, [evidence]))[0]!;

const connection = process.env.ATTENDANCE_TEST_POSTGRES_URL ?? '';
const native = connection ? describe : describe.skip;
const actorId = '20000000-0000-4000-8000-000000000001',
  tenant = '90000000-0000-4000-8000-000000000001',
  uid = '10000000-0000-4000-8000-000000000001';
const device = '30000000-0000-4000-8000-000000000001',
  thumb = 'a'.repeat(43),
  account = '70000000-0000-4000-8000-000000000001',
  session = '80000000-0000-4000-8000-000000000001';
const admin: FrequencyActorV2 = { mode: 'admin', actorId, tenantId: tenant };
const deviceActor: FrequencyActorV2 = {
  ...admin,
  mode: 'device',
  deviceId: device,
  deviceGeneration: 1,
  keyThumbprint: thumb,
};
let owner: ReturnType<typeof postgres>;
let database: ReturnType<typeof createGradebookPostgresDatabaseFromSqlV1>;
let service: ReturnType<typeof createFrequencyServiceV2>;
let holdAfterEvidence = false;
const exec = (sql: string) => owner.unsafe(sql, [], { prepare: false });
const request = (operation: string, fields: Record<string, unknown> = {}) => ({
  operation,
  academicYear: 2026,
  requestId: crypto.randomUUID(),
  ...fields,
});
const schoolYear = async (year: number, input: object) =>
  (
    await executeSchoolYearV1(
      database,
      { id: actorId, name: null },
      { contractVersion: 1, year, ...input },
    )
  ).response;
/** What confirms the removal of a year, from its preview. */
async function removal(year: number) {
  const preview = await schoolYear(year, { operation: 'preview-removal' });
  if (preview.state !== 'ready' || preview.operation !== 'preview-removal')
    throw new Error('frequency-native-removal-preview-unavailable');
  expect(preview.counts.attendance).toBeGreaterThan(0);
  return {
    operation: 'remove',
    previewRevision: preview.previewRevision,
    confirmationPhrase: preview.confirmationPhrase,
    understandsIrreversible: true,
  };
}
function collection(token: number): FrequencyCollectionV2 {
  return {
    operation: 'collect',
    academicYear: 2026,
    requestId: crypto.randomUUID(),
    fencingToken: token,
    expectedRevision: 0,
    classId: 101,
    sourceClassId: '123',
    sourceClassLabel: '6A',
    sourceVersion: `sha256:${'a'.repeat(64)}`,
    observedAt: '2026-01-10T12:00:00Z',
    rosterComplete: true,
    records: [{ recordKey: 'synth-record', originalName: 'SYNTHETIC PERSON', originalClass: '6A' }],
    coverage: [{ recordKey: 'synth-record', date: '2026-01-05', slots: [1], complete: true }],
    marks: [{ recordKey: 'synth-record', date: '2026-01-05', slot: 1, mark: 'X' }],
  };
}
async function asRole<T>(
  role: 'gradebook_app' | 'student_portal_app' | 'anon' | 'authenticated' | 'collector_runtime',
  operation: (tx: GradebookPostgresQuerySqlV1) => PromiseLike<T>,
): Promise<T> {
  return owner.begin(async (tx) => {
    await tx.unsafe(`SET LOCAL ROLE ${role}`);
    return operation(tx as unknown as GradebookPostgresQuerySqlV1);
  }) as Promise<T>;
}
native('frequency V2 complete native migration stack', () => {
  beforeAll(async () => {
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
    owner = postgres(connection, { max: 1, prepare: false, onnotice: () => undefined });
    const [marker] = await exec('SELECT marker::text FROM public.attendance_test_sandbox_v1');
    const [directory] = await exec('SHOW data_directory');
    if (
      marker?.marker !== process.env.ATTENDANCE_TEST_POSTGRES_MARKER ||
      String(directory?.data_directory).replaceAll('\\', '/').toLowerCase() !==
        process.env.ATTENDANCE_TEST_POSTGRES_DATA_DIRECTORY.replaceAll('\\', '/').toLowerCase()
    )
      throw new Error('frequency-native-sandbox-proof-invalid');
    await exec(`CREATE ROLE frequency_migrator_v2 NOLOGIN NOINHERIT NOSUPERUSER NOCREATEDB CREATEROLE NOREPLICATION NOBYPASSRLS;
      GRANT CREATE ON DATABASE ${url.pathname.slice(1)} TO frequency_migrator_v2;
      GRANT frequency_migrator_v2 TO CURRENT_USER; SET ROLE frequency_migrator_v2;`);
    expect(
      (
        await exec(
          `SELECT rolsuper,rolbypassrls,rolcreaterole FROM pg_roles WHERE rolname=current_user`,
        )
      )[0],
    ).toEqual({ rolsuper: false, rolbypassrls: false, rolcreaterole: true });
    await installSchoolSchemaV1({ exec });
    for (const path of migrationsOfV1('collector'))
      // These schedule the hosting's own cron, which this server does not have.
      if (
        ![
          'collector/0007_scheduled_retention_v2.sql',
          'collector/0008_cron_history_retention_v2.sql',
          'collector/0010_daily_evidence_pruning_v2.sql',
          'collector/0013_scheduled_retention_now_v2.sql',
          'collector/0016_scheduled_retention_session_v2.sql',
          'collector/0022_scheduled_retention_states_v2.sql',
          'collector/0023_cron_history_every_job_v2.sql',
        ].includes(path)
      )
        await applyMigrationV1({ exec }, path);
    const sql: GradebookPostgresSqlV1 = {
      unsafe: () => {
        throw new Error('frequency-native-query-outside-tx');
      },
      begin: <T>(operation: (tx: GradebookPostgresQuerySqlV1) => Promise<T>) =>
        asRole('gradebook_app', (tx) =>
          operation({
            async unsafe(query, params = []) {
              const r = await tx.unsafe(query, params);
              if (holdAfterEvidence && query.includes('INSERT INTO attendance.source_row_v2')) {
                holdAfterEvidence = false;
                await tx.unsafe('SELECT pg_sleep(0.35)');
              }
              return r;
            },
          }),
        ),
    };
    database = createGradebookPostgresDatabaseFromSqlV1(sql);
    service = createFrequencyServiceV2(database);
    await exec(`INSERT INTO gradebook.ano_letivo VALUES(2026,60000,3);
 INSERT INTO gradebook.student_identity(id) VALUES('${uid}');
 INSERT INTO gradebook.aluno(id,ano,nome,student_uid) VALUES(1,2026,'SYNTHETIC PERSON','${uid}');
 INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES(101,2026,'6A','SYNTHETIC CLASS',6,'MATUTINO');
 INSERT INTO gradebook.vinculo(ano,turma_id,aluno_id,numero) VALUES(2026,101,1,1);
 INSERT INTO gradebook.student_reconciliation_scope_v1(academic_year,revision) VALUES(2026,1);
 INSERT INTO gradebook.student_report_batch_v1(id,academic_year,generation,actor_id,source_evidence,normalization_version,digest,request_digest,idempotency_key,base_revision,base_academic_revision,state,expires_at,class_links)
 SELECT '41000000-0000-4000-8000-000000000001',2026,generation,'${actorId}','unknown',1,repeat('a',64),repeat('b',64),gen_random_uuid(),0,'synthetic','applied',clock_timestamp()+interval '1 day','[]'::jsonb FROM gradebook.student_reconciliation_scope_v1;
 INSERT INTO gradebook.student_report_class_v1(id,academic_year,label,class_key,shift,shift_key,stage_label,stage,gradebook_class_id) VALUES('40000000-0000-4000-8000-000000000001',2026,'6A','6A','MATUTINO','MATUTINO','6',6,101);
 INSERT INTO gradebook.student_source_record_v1(id,academic_year,last_batch_id) VALUES('50000000-0000-4000-8000-000000000001',2026,'41000000-0000-4000-8000-000000000001');
 INSERT INTO gradebook.student_source_observation_v1(id,academic_year,source_id,version,batch_id,report_class_id,name,name_key,birth_date,enrollment_hash,shift,shift_key,status,status_key,enrolled_at)
 VALUES('60000000-0000-4000-8000-000000000001',2026,'50000000-0000-4000-8000-000000000001',1,'41000000-0000-4000-8000-000000000001','40000000-0000-4000-8000-000000000001','SYNTHETIC PERSON','SYNTHETIC PERSON','2014-01-01','synthetic','MATUTINO','MATUTINO','CURSANDO','CURSANDO','2026-01-01');
 INSERT INTO gradebook.student_reconciliation_decision_v1(id,academic_year,generation,sequence,actor_id,action,reason,source_id,student_uid,observation_id)
 SELECT '42000000-0000-4000-8000-000000000001',2026,generation,1,'${actorId}','associate','Synthetic fixture','50000000-0000-4000-8000-000000000001','${uid}','60000000-0000-4000-8000-000000000001' FROM gradebook.student_reconciliation_scope_v1;
 INSERT INTO gradebook.student_source_link_v1(academic_year,source_id,student_uid,version,decision_id) VALUES(2026,'50000000-0000-4000-8000-000000000001','${uid}',1,'42000000-0000-4000-8000-000000000001');
 INSERT INTO collector_auth.oauth_grants(id,tenant_id,actor_id,client_id,generation,credential_version,origin_authenticated_at,state,directory_authorized,directory_checked_at,directory_valid_until)
 VALUES('31000000-0000-4000-8000-000000000001','${tenant}','${actorId}','32000000-0000-4000-8000-000000000001',1,0,clock_timestamp(),'active',true,statement_timestamp(),statement_timestamp()+interval '5 minutes');
 INSERT INTO collector_auth.devices(id,grant_id,tenant_id,actor_id,public_key,key_thumbprint,generation,created_at)
 VALUES('${device}','31000000-0000-4000-8000-000000000001','${tenant}','${actorId}','{"kty":"EC","crv":"P-256","x":"synthetic","y":"synthetic"}','${thumb}',1,clock_timestamp());`);
    await exec('RESET ROLE; REVOKE frequency_migrator_v2 FROM CURRENT_USER;');
  }, 120000);
  afterAll(async () => {
    await owner?.end({ timeout: 2 });
  });
  it('reads the year after only from the first school day of its calendar, its timetable already, and leaves nothing of it once removed', async () => {
    const of2026 = async () => [
      ...(await exec('SELECT * FROM attendance.school_state_v2 WHERE academic_year=2026')),
    ];
    await service.execute(request('lease', { durationSeconds: 300 }), deviceActor);
    await exec(
      inYearSqlV1(
        2027,
        `SELECT student_portal.open_school_year_v1(2027::smallint);
        INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES(201,2027,'7A','SYNTHETIC CLASS',7,'MATUTINO');
        INSERT INTO gradebook.student_reconciliation_scope_v1(academic_year,revision) VALUES(2027,1);
        INSERT INTO gradebook.student_report_class_v1(id,academic_year,label,class_key,shift,shift_key,stage_label,stage,gradebook_class_id)
          VALUES('40000000-0000-4000-8000-000000000027',2027,'7A','7A','MATUTINO','MATUTINO','7',7,201);`,
      ),
    );
    const before = await of2026();
    expect(before).toMatchObject([{ academic_year: 2026, lease_device: device }]);
    const in2027 = (operation: string, fields: Record<string, unknown> = {}) =>
      service.execute(request(operation, { academicYear: 2027, ...fields }), deviceActor);
    const lease = (await in2027('lease', { durationSeconds: 300 })) as Record<string, unknown>;
    const capture = {
      fencingToken: Number(lease.fencingToken),
      sourceVersion: `sha256:${'a'.repeat(64)}`,
      observedAt: new Date().toISOString(),
    };
    const source = { classId: 201, sourceClassId: '123', sourceClassLabel: '7A' };
    const { classId: _class, ...diary } = collection(capture.fencingToken);
    const reads: [string, Record<string, unknown>][] = [
      [
        'collect',
        {
          ...diary,
          ...capture,
          ...source,
          academicYear: 2027,
          records: [{ recordKey: 'r1', originalName: 'SYNTHETIC PERSON', originalClass: '7A' }],
          coverage: [],
          marks: [],
        },
      ],
      ['incident-collect', { ...capture, complete: true, students: [] }],
    ];
    const calendar = (startsOn: string | null) =>
      owner.unsafe(
        `INSERT INTO student_portal.school_calendar_v1(academic_year,days_json,version,updated_by,starts_on)
        VALUES(2027,'[]',1,$1,$2::date) ON CONFLICT(academic_year) DO UPDATE SET starts_on=EXCLUDED.starts_on`,
        [actorId, startsOn],
      );
    const refused = async () => {
      for (const [operation, fields] of reads)
        await expect(
          in2027(operation, { ...fields, requestId: crypto.randomUUID() }),
          operation,
        ).rejects.toMatchObject({ code: 'year-closed', detail: 'year-not-started' });
    };
    // BN-DEC-145: the school makes the timetable before the classes begin.
    await expect(
      in2027('schedule-collect', {
        ...capture,
        classes: [{ ...source, lessons: [] }],
        requestId: crypto.randomUUID(),
      }),
    ).resolves.toMatchObject({ state: 'committed' });
    await refused();
    await calendar(null);
    await refused();
    await calendar(schoolDayV1(1));
    await refused();
    await calendar(schoolDayV1(0));
    for (const [operation, fields] of reads)
      await expect(
        in2027(operation, { ...fields, requestId: crypto.randomUUID() }),
        operation,
      ).resolves.toMatchObject({ state: 'committed' });
    expect(await schoolYear(2027, await removal(2027))).toMatchObject({
      state: 'ready',
      operation: 'remove',
    });
    expect(
      await exec('SELECT academic_year,count(*)::integer AS n FROM attendance.batch_v2 GROUP BY 1'),
    ).toHaveLength(0);
    expect([...(await exec('SELECT academic_year FROM attendance.school_state_v2'))]).toEqual([
      { academic_year: 2026 },
    ]);
    expect(await of2026()).toEqual(before);
    await expect(in2027('lease', { durationSeconds: 300 })).rejects.toMatchObject({
      code: 'year-closed',
      detail: 'year-missing',
    });
  }, 60000);
  it('executes the exact private bridges, Portal ownership and canonical reset without elevated runtime table grants', async () => {
    const lease = (await service.execute(
      request('lease', { durationSeconds: 300 }),
      deviceActor,
    )) as Record<string, unknown>;
    const input = collection(Number(lease.fencingToken));
    expect(await service.execute(input, deviceActor)).toMatchObject({
      state: 'committed',
      resolvedRecords: 1,
    });
    const evidence = {
      sourceSnapshotRef: 'synthetic',
      sourceRecordRef: 'synth-record',
      name: 'SYNTHETIC PERSON',
      classLabel: '6A',
    };
    expect(await database.transaction((tx) => resolveOneSource(tx, evidence))).toMatchObject({
      state: 'resolved',
      studentUid: uid,
    });
    expect(await database.transaction((tx) => resolveOneSource(tx, evidence, 2027))).toMatchObject({
      state: 'not_found',
    });
    const [acl] =
      await exec(`SELECT has_table_privilege('gradebook_app','collector_auth.oauth_grants','SELECT') AS auth_table,
 has_table_privilege('student_portal_app','attendance.occurrence_v2','SELECT') AS portal_table,
 has_function_privilege('anon','attendance.read_portal_frequency_v4(uuid,uuid,text,text)','EXECUTE') AS public_rpc_v4,
 has_table_privilege('student_portal_app','attendance.coverage_v2','SELECT') AS portal_coverage,
 has_function_privilege('collector_runtime','collector_auth.lock_active_device_v2(uuid,uuid,uuid,bigint,text)','EXECUTE') AS collector_lock`);
    expect(acl).toEqual({
      auth_table: false,
      portal_table: false,
      public_rpc_v4: false,
      portal_coverage: false,
      collector_lock: false,
    });
    const owners = await exec(
      `SELECT rolname,rolsuper,rolbypassrls,rolinherit,rolcanlogin FROM pg_roles WHERE rolname IN('frequency_bridge_v2','frequency_portal_bridge_v2') ORDER BY rolname`,
    );
    expect(owners).toHaveLength(2);
    for (const role of owners)
      expect(role).toMatchObject({
        rolsuper: false,
        rolbypassrls: false,
        rolinherit: false,
        rolcanlogin: false,
      });
    const [authority] = await exec(`SELECT
      EXISTS(SELECT 1 FROM pg_auth_members m JOIN pg_roles r ON r.oid=m.roleid JOIN pg_roles member_role ON member_role.oid=m.member
        WHERE r.rolname IN('frequency_bridge_v2','frequency_portal_bridge_v2')
        AND (m.set_option OR m.inherit_option OR member_role.rolname IN('gradebook_app','student_portal_app','collector_runtime','anon','authenticated'))) AS owner_membership,
      has_schema_privilege('frequency_bridge_v2','attendance','CREATE') OR has_schema_privilege('frequency_bridge_v2','collector_auth','CREATE') OR has_schema_privilege('frequency_portal_bridge_v2','attendance','CREATE') AS owner_create`);
    expect(authority).toEqual({ owner_membership: false, owner_create: false });
    await exec(`SET ROLE frequency_migrator_v2;
 INSERT INTO student_portal.account(id,student_uid,auth_state) VALUES('${account}','${uid}','active');
 INSERT INTO student_portal.session(id,account_id,token_hash,security_version,expires_at,persistent) VALUES('${session}','${account}','synthetic-hash',0,clock_timestamp()+interval '10 minutes',false); RESET ROLE;`);
    // One month through v4: the student's marks and lesson days, under the session checks.
    const lessonRead = (who = account) =>
      asRole('student_portal_app', (tx) =>
        tx.unsafe(
          `SELECT attendance.read_portal_frequency_v4($1::uuid,$2::uuid,$3::text,$4::text) AS frequency`,
          [who, session, '2026-01', '2026-01'],
        ),
      );
    const [lessons] = await lessonRead();
    const frequency = lessons!.frequency as {
      origins: Record<string, unknown>[];
      days: Record<string, unknown>[];
    };
    expect(summarizeFrequencyPublicOriginsV2(frequency.origins, '2026-01').marks).toHaveLength(1);
    expect(frequency.days.length).toBeGreaterThan(0);
    const summary = withLessonDaysV2(
      summarizeFrequencyPublicOriginsV2(frequency.origins, '2026-01'),
      frequency.days,
      '2026-10-22',
    );
    expect(summary.days?.every((day) => day.slots.length > 0)).toBe(true);
    expect((await lessonRead(crypto.randomUUID()))[0]!.frequency).toBeNull();
    // v4 (attendance 0012): the whole year in one read, with the school's today and the class's
    // last reading; the Portal works out the month and the year from it.
    const yearRead = (who = account, from = '2026-01', to = '2026-12') =>
      asRole('student_portal_app', (tx) =>
        tx.unsafe(
          `SELECT attendance.read_portal_frequency_v4($1::uuid,$2::uuid,$3::text,$4::text) AS frequency`,
          [who, session, from, to],
        ),
      );
    const year = (await yearRead())[0]!.frequency as PortalFrequencyYearReadV2;
    const [schoolDay] = await exec(
      `SELECT (clock_timestamp() AT TIME ZONE 'America/Bahia')::date::text AS today`,
    );
    expect(year.today).toBe(schoolDay!.today);
    // The database's clock, for the school year's countdown (not the phone's).
    expect(Math.abs(Date.parse(year.now!) - Date.now())).toBeLessThan(60_000);
    expect(portalFrequencyYearV2(2026, year).serverNow).toBe(new Date(year.now!).toISOString());
    expect(year.origins).toEqual(frequency.origins);
    expect(year.days).toEqual(frequency.days);
    expect(new Date(year.lastReadAt!).toISOString()).toBe('2026-01-10T12:00:00.000Z');
    const yearly = portalFrequencyYearV2(2026, year);
    expect(yearly.months[0]).toMatchObject({
      month: '2026-01',
      absences: 1,
      denominator: 1,
      coverage: 'reliable',
    });
    expect(yearly.year).toEqual({ lessons: 1, absences: 1 });
    expect((await yearRead(crypto.randomUUID()))[0]!.frequency).toBeNull();
    for (const [from, to] of [
      ['2026-03', '2026-02'],
      ['2025-12', '2026-01'],
      ['2026-01', '2026-13'],
    ])
      expect((await yearRead(account, from, to))[0]!.frequency).toBeNull();
    const [v4Acl] = await exec(`SELECT
 has_function_privilege('anon','attendance.read_portal_frequency_v4(uuid,uuid,text,text)','EXECUTE') AS public_rpc,
 has_function_privilege('gradebook_app','attendance.read_portal_frequency_v4(uuid,uuid,text,text)','EXECUTE') AS gradebook_rpc,
 has_table_privilege('student_portal_app','attendance.school_state_v2','SELECT') AS portal_table`);
    expect(v4Acl).toEqual({ public_rpc: false, gradebook_rpc: false, portal_table: false });
    // Horário (attendance 0010/0011): the grid of the student's current class, under the same checks.
    const lessonsOfGrid = [
      { weekday: 1, slot: 1, subject: 'LINGUA PORTUGUESA' },
      { weekday: 5, slot: 6, subject: 'ARTE' },
    ];
    expect(
      await service.execute(
        request('schedule-collect', {
          fencingToken: Number(lease.fencingToken),
          sourceVersion: `sha256:${'c'.repeat(64)}`,
          observedAt: '2026-01-10T12:00:00Z',
          classes: [
            { classId: 101, sourceClassId: '123', sourceClassLabel: '6A', lessons: lessonsOfGrid },
          ],
        }),
        deviceActor,
      ),
    ).toMatchObject({ state: 'committed', classes: [{ classId: 101, changed: true }] });
    const scheduleRead = (who = account, academicYear = 2026) =>
      asRole('student_portal_app', (tx) =>
        tx.unsafe(
          `SELECT attendance.read_portal_schedule_v1($1::uuid,$2::uuid,$3::smallint) AS schedule`,
          [who, session, academicYear],
        ),
      );
    // Another year has none of it, and is no lost session.
    expect((await scheduleRead(account, 2027))[0]!.schedule).toEqual({ classes: [] });
    expect((await yearRead(account, '2027-01', '2027-12'))[0]!.frequency).toMatchObject({
      origins: [],
      days: [],
      lastReadAt: null,
    });
    expect((await scheduleRead())[0]!.schedule).toEqual({
      classes: [
        {
          label: '6A',
          observedAt: expect.any(String),
          validFrom: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/u),
          lessons: lessonsOfGrid,
        },
      ],
    });
    expect((await scheduleRead(crypto.randomUUID()))[0]!.schedule).toBeNull();
    // A later reading in which this student's diary did not change stores no row for them (only what
    // changed is sent): the grid and the "last reading" still come (attendance 0013).
    const [kept] = await exec(
      `SELECT last_batch_id::text AS id,last_observed_at::text AS at FROM attendance.class_state_v2 WHERE class_id=101`,
    );
    const laterBatch = crypto.randomUUID();
    await exec(`WITH later AS(INSERT INTO attendance.batch_v2 SELECT (jsonb_populate_record(b,jsonb_build_object(
 'id','${laterBatch}','received_at',b.received_at+interval '1 hour','observed_at',b.observed_at+interval '1 hour',
 'content_hash',md5(b.content_hash),'evidence_hash',md5(b.evidence_hash)))).* FROM attendance.batch_v2 b
 WHERE b.id='${kept!.id}' RETURNING id,observed_at)
 UPDATE attendance.class_state_v2 cs SET last_batch_id=later.id,last_observed_at=later.observed_at FROM later WHERE cs.class_id=101`);
    expect((await scheduleRead())[0]!.schedule).toEqual({
      classes: [
        {
          label: '6A',
          observedAt: expect.any(String),
          validFrom: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/u),
          lessons: lessonsOfGrid,
        },
      ],
    });
    expect(
      new Date(
        ((await yearRead())[0]!.frequency as PortalFrequencyYearReadV2).lastReadAt!,
      ).toISOString(),
    ).toBe('2026-01-10T13:00:00.000Z');
    await exec(
      `UPDATE attendance.class_state_v2 SET last_batch_id='${kept!.id}',last_observed_at='${kept!.at}' WHERE class_id=101`,
    );
    await exec(`DELETE FROM attendance.batch_v2 WHERE id='${laterBatch}'`);
    // Another student, not in the class's diary, sees no grid at all.
    const other = {
      uid: crypto.randomUUID(),
      account: crypto.randomUUID(),
      session: crypto.randomUUID(),
    };
    await exec(`SET ROLE frequency_migrator_v2;
 INSERT INTO gradebook.student_identity(id) VALUES('${other.uid}');
 INSERT INTO gradebook.aluno(id,ano,nome,student_uid) VALUES(2,2026,'OTHER SYNTHETIC PERSON','${other.uid}');
 INSERT INTO student_portal.account(id,student_uid,auth_state) VALUES('${other.account}','${other.uid}','active');
 INSERT INTO student_portal.session(id,account_id,token_hash,security_version,expires_at,persistent) VALUES('${other.session}','${other.account}','synthetic-hash-2',0,clock_timestamp()+interval '10 minutes',false); RESET ROLE;`);
    const [otherRead] = await asRole('student_portal_app', (tx) =>
      tx.unsafe(
        `SELECT attendance.read_portal_schedule_v1($1::uuid,$2::uuid,2026::smallint) AS schedule`,
        [other.account, other.session],
      ),
    );
    expect(otherRead!.schedule).toEqual({ classes: [] });
    const [scheduleAcl] = await exec(
      "SELECT has_table_privilege('student_portal_app','attendance.schedule_version_v2','SELECT') AS portal_table",
    );
    expect(scheduleAcl).toEqual({ portal_table: false });
    // The Portal's readers of 0038: one signature each, their owner and who may run them.
    const readers =
      await exec(`SELECT p.oid::regprocedure::text AS name,p.proowner::regrole::text AS owner,
      (SELECT string_agg(r.rolname,',' ORDER BY r.rolname) FROM pg_roles r
        WHERE r.rolname IN('anon','authenticated','collector_runtime','gradebook_app','student_portal_app')
        AND has_function_privilege(r.rolname,p.oid,'EXECUTE')) AS runs
      FROM pg_proc p WHERE p.pronamespace='attendance'::regnamespace AND p.proname ~ '^(read_portal|acknowledge_portal|portal_current)' ORDER BY 1`);
    const reader = 'frequency_portal_bridge_v2';
    const runs = 'student_portal_app';
    expect([...readers]).toEqual([
      {
        name: 'attendance.acknowledge_portal_incident_v1(uuid,uuid,uuid,smallint)',
        owner: reader,
        runs,
      },
      { name: 'attendance.portal_current_rows_v1(uuid,smallint)', owner: reader, runs: null },
      { name: 'attendance.read_portal_frequency_v4(uuid,uuid,text,text)', owner: reader, runs },
      { name: 'attendance.read_portal_incidents_v1(uuid,uuid,smallint)', owner: reader, runs },
      { name: 'attendance.read_portal_schedule_v1(uuid,uuid,smallint)', owner: reader, runs },
    ]);
    // Moved out of the class (the diary keeps the row with a transfer date): from the day after the
    // transfer, that class's grid is no longer the student's.
    const [open] = await exec(`SELECT
 attendance.portal_enrolment_open_v1('[]','2026-03-01') AS no_evidence,
 attendance.portal_enrolment_open_v1('[{"endsOn":null}]','2026-03-01') AS enrolled,
 attendance.portal_enrolment_open_v1('[{"endsOn":"2026-03-01"}]','2026-03-01') AS last_day,
 attendance.portal_enrolment_open_v1('[{"endsOn":"2026-02-28"}]','2026-03-01') AS transferred,
 attendance.portal_enrolment_open_v1('[{"endsOn":"2026-02-28"},{"endsOn":null}]','2026-03-01') AS came_back,
 has_function_privilege('student_portal_app','attendance.portal_enrolment_open_v1(jsonb,date)','EXECUTE') AS portal_rpc`);
    expect(open).toEqual({
      no_evidence: true,
      enrolled: true,
      last_day: true,
      transferred: false,
      came_back: true,
      portal_rpc: false,
    });
    await exec(
      `UPDATE student_portal.session SET revoked_at=clock_timestamp() WHERE id='${session}'`,
    );
    expect((await lessonRead())[0]!.frequency).toBeNull();
    expect((await yearRead())[0]!.frequency).toBeNull();
    expect((await scheduleRead())[0]!.schedule).toBeNull();
    for (const role of [
      'anon',
      'authenticated',
      'student_portal_app',
      'collector_runtime',
    ] as const)
      await expect(
        asRole(role, (tx) => tx.unsafe('SELECT * FROM attendance.occurrence_v2')),
      ).rejects.toMatchObject({ code: '42501' });
    await exec(
      `WITH t AS(SELECT clock_timestamp() AS ts) UPDATE collector_auth.oauth_grants SET directory_checked_at=t.ts-interval '4 minutes 59.75 seconds',directory_valid_until=t.ts+interval '0.25 seconds' FROM t`,
    );
    holdAfterEvidence = true;
    await expect(
      service.execute(
        {
          ...input,
          requestId: crypto.randomUUID(),
          expectedRevision: 1,
          sourceVersion: `sha256:${'b'.repeat(64)}`,
          marks: [{ recordKey: 'synth-record', date: '2026-01-05', slot: 1, mark: 'J' }],
        },
        deviceActor,
      ),
    ).rejects.toMatchObject({ code: 'not-authorized' });
    expect(holdAfterEvidence).toBe(false);
    expect((await exec('SELECT count(*)::integer AS n FROM attendance.batch_v2'))[0]!.n).toBe(1);
    await service.execute(request('revoke-device', { deviceId: device }), admin);
    await expect(service.execute(input, deviceActor)).rejects.toMatchObject({
      code: 'not-authorized',
    });
    // SEG-021: who revoked stays on the device after the 8-day receipt retention.
    expect(
      (
        await exec(
          `SELECT revoked_by::text AS revoked_by FROM collector_auth.devices WHERE id='${device}'`,
        )
      )[0],
    ).toEqual({ revoked_by: actorId });
    const stale = await removal(2026);
    await service.execute(request('set-paused', { expectedRevision: 0, paused: true }), admin);
    expect(await schoolYear(2026, stale)).toMatchObject({ state: 'preview-changed' });
    expect(await schoolYear(2026, await removal(2026))).toMatchObject({
      state: 'ready',
      operation: 'remove',
    });
    const [remaining] = await exec(
      `SELECT (SELECT count(*)::integer FROM attendance.batch_v2) AS batches,(SELECT count(*)::integer FROM attendance.occurrence_v2) AS marks,(SELECT count(*)::integer FROM attendance.receipt_v2) AS receipts,(SELECT count(*)::integer FROM student_portal.account) AS accounts,(SELECT count(*)::integer FROM gradebook.student_identity WHERE id='${uid}') AS identities,(SELECT count(*)::integer FROM attendance.school_state_v2) AS schools`,
    );
    // Whoever only existed in the year loses the account; the pause of the reading goes with it.
    expect(remaining).toEqual({
      batches: 0,
      marks: 0,
      receipts: 0,
      accounts: 0,
      identities: 1,
      schools: 0,
    });
  }, 60000);
  it('a heartbeat and the revocation of the same computer at the same time both finish, without deadlock (DES-014)', async () => {
    const grant = '31000000-0000-4000-8000-000000000002',
      computer: FrequencyActorV2 = {
        ...deviceActor,
        deviceId: '30000000-0000-4000-8000-000000000002',
      };
    // The year of the test before was removed: created again, it is read again.
    await exec(`SET ROLE frequency_migrator_v2;
 INSERT INTO gradebook.ano_letivo VALUES(2026,60000,3);
 INSERT INTO collector_auth.oauth_grants(id,tenant_id,actor_id,client_id,generation,credential_version,origin_authenticated_at,state,directory_authorized,directory_checked_at,directory_valid_until)
 VALUES('${grant}','${tenant}','${actorId}','32000000-0000-4000-8000-000000000001',1,0,clock_timestamp(),'active',true,statement_timestamp(),statement_timestamp()+interval '5 minutes');
 INSERT INTO collector_auth.devices(id,grant_id,tenant_id,actor_id,public_key,key_thumbprint,generation,created_at)
 VALUES('${computer.deviceId}','${grant}','${tenant}','${actorId}','{"kty":"EC","crv":"P-256","x":"synthetic","y":"synthetic"}','${thumb}',1,clock_timestamp());
 RESET ROLE;`);
    const lease = (await service.execute(
      request('lease', { durationSeconds: 300 }),
      computer,
    )) as Record<string, unknown>;
    // The heartbeat runs on a second connection and stops for a moment right after locking its
    // device; the administrator revokes that device meanwhile.
    const second = postgres(connection, { max: 1, prepare: false, onnotice: () => undefined });
    let reached!: () => void;
    const stopped = new Promise<void>((resolve) => (reached = resolve));
    let stop = true;
    const heartbeats = createFrequencyServiceV2(
      createGradebookPostgresDatabaseFromSqlV1({
        unsafe: () => {
          throw new Error('frequency-native-query-outside-tx');
        },
        begin: <T>(operation: (tx: GradebookPostgresQuerySqlV1) => Promise<T>) =>
          second.begin(async (tx) => {
            await tx.unsafe('SET LOCAL ROLE gradebook_app');
            return operation({
              async unsafe(query, params = []) {
                const r = await tx.unsafe(query, params as never[]);
                if (stop && query.includes('lock_active_device_v2')) {
                  stop = false;
                  reached();
                  await tx.unsafe('SELECT pg_sleep(0.5)');
                }
                return r;
              },
            });
          }) as Promise<T>,
      }),
    );
    try {
      const heartbeat = heartbeats.execute(
        request('heartbeat', {
          fencingToken: Number(lease.fencingToken),
          status: 'ready',
          classId: null,
          code: null,
        }),
        computer,
      );
      await stopped;
      const revoke = service.execute(
        request('revoke-device', { deviceId: computer.deviceId }),
        admin,
      );
      expect(await Promise.allSettled([heartbeat, revoke])).toEqual([
        { status: 'fulfilled', value: expect.objectContaining({ state: 'committed' }) },
        { status: 'fulfilled', value: expect.objectContaining({ state: 'committed' }) },
      ]);
    } finally {
      await second.end({ timeout: 2 });
    }
    await expect(
      service.execute(
        request('heartbeat', {
          fencingToken: Number(lease.fencingToken),
          status: 'ready',
          classId: null,
          code: null,
        }),
        computer,
      ),
    ).rejects.toMatchObject({ code: 'not-authorized' });
  }, 30000);
});
