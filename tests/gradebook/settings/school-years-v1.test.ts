// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { executeSchoolYearV1 } from '../../../server/gradebook/application/settings/school-years-v1';
import type { GradebookPostgresDatabaseV1 } from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
import { openAccountsV1 } from '../../../server/student-portal/auth/qr-service-v1';
import type { SchoolYearResponseV1 } from '../../../shared/gradebook-contracts/settings/school-year-contract-v1';
import {
  applyMigrationV1,
  gradebookDatabaseV1,
  installSchoolSchemaV1,
  openPortalV1,
  roleSqlV1,
  schoolDatabaseV1,
  schoolDayV1,
  schoolMigrationsV1,
  seedAttendanceV1,
  seedMarksV1,
  seedStudentV1,
  seedYearV1,
} from '../../support/school-database-v1';

const ACTOR = '11111111-1111-4111-8111-111111111111';
const OTHER_ACTOR = '33333333-3333-4333-8333-333333333333';
let pg: PGlite;
let database: GradebookPostgresDatabaseV1;

const as = (id: string) => ({ id, name: 'PESSOA INVENTADA' });
const run = async (input: object, actor = ACTOR) =>
  (await executeSchoolYearV1(database, as(actor), { contractVersion: 1, ...input })).response;
/** 200 weekdays marked as school days, the last one so many days from today (or just before it). */
async function calendar(year: number, lastDay: number) {
  const days: { date: string; kind: string }[] = [];
  for (let at = lastDay; days.length < 200; at -= 1) {
    const date = schoolDayV1(at);
    const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
    if (weekday > 0 && weekday < 6) days.unshift({ date, kind: 'letivo' });
  }
  await pg.query(
    'UPDATE student_portal.school_calendar_v1 SET days_json=$2::jsonb,starts_on=$3::date WHERE academic_year=$1',
    [year, JSON.stringify(days), days[0]!.date],
  );
  return { firstDay: days[0]!.date, lastDay: days.at(-1)!.date };
}
async function preview(year: number, actor = ACTOR) {
  const response = await run({ operation: 'preview-removal', year }, actor);
  if (response.state !== 'ready' || response.operation !== 'preview-removal')
    throw new Error(`preview: ${response.state}`);
  return response;
}
const removal = ({
  year,
  previewRevision,
  confirmationPhrase,
}: Awaited<ReturnType<typeof preview>>) => ({
  operation: 'remove',
  year,
  previewRevision,
  confirmationPhrase,
  understandsIrreversible: true,
});
const list = async () => {
  const response = await run({ operation: 'list' });
  if (response.state !== 'ready' || response.operation !== 'list') throw new Error(response.state);
  return response;
};
/** How many rows each table still has of the year, by the column that says it. */
async function rowsOfYear(year: number) {
  const { rows } = await pg.query<{ name: string; col: string }>(
    `SELECT c.table_schema||'.'||c.table_name AS name,c.column_name AS col FROM information_schema.columns c
    JOIN information_schema.tables t USING(table_schema,table_name) WHERE t.table_type='BASE TABLE'
      AND c.table_schema IN ('gradebook','student_portal','attendance')
      AND c.column_name IN ('ano','academic_year') ORDER BY 1`,
  );
  const left: Record<string, number> = {};
  for (const { name, col } of rows) {
    const found = await pg.query<{ n: number }>(
      `SELECT count(*)::integer AS n FROM ${name} WHERE ${col}=$1`,
      [year],
    );
    if (found.rows[0]!.n > 0) left[name] = found.rows[0]!.n;
  }
  return left;
}

beforeAll(async () => {
  pg = await schoolDatabaseV1();
  database = gradebookDatabaseV1(pg);
  await seedYearV1(pg, 2026, null);
}, 60_000);
afterAll(async () => {
  await pg?.close();
});

it('2026 began on the first day already marked, with its calendar complete or not', async () => {
  const at = 'student-portal/0054_school_year_v1.sql';
  const migrations = schoolMigrationsV1();
  const before = new PGlite();
  try {
    await installSchoolSchemaV1(before, migrations.slice(0, migrations.indexOf(at)));
    // The last school day became a holiday whose make-up day is not set yet.
    await before.exec(`UPDATE student_portal.school_calendar_v1 SET days_json=(SELECT jsonb_agg(day) FROM
      jsonb_array_elements(days_json) day WHERE day->>'date'<>'2026-12-15');`);
    await applyMigrationV1(before, at);
    expect(
      (
        await before.query(
          'SELECT academic_year,starts_on::text FROM student_portal.school_calendar_v1',
        )
      ).rows,
    ).toEqual([{ academic_year: 2026, starts_on: '2026-02-23' }]);
  } finally {
    await before.close();
  }
}, 60_000);

describe('opening the next school year', () => {
  it('waits for a complete calendar and for the weekday after the last school day', async () => {
    expect((await list()).next).toEqual({ year: 2027, opensOn: null, open: false, pending: 0 });
    expect(await run({ operation: 'open', year: 2027 })).toEqual({
      contractVersion: 1,
      state: 'not-yet',
    });

    const running = await calendar(2026, 20);
    expect(await list()).toMatchObject({
      years: [{ year: 2026, startsOn: running.firstDay, lastDay: running.lastDay, started: true }],
      next: { open: false },
    });
    expect(await run({ operation: 'open', year: 2027 })).toMatchObject({ state: 'not-yet' });

    // Yesterday was the last day at most: the frequência is still read on the next weekday.
    const { lastDay } = await calendar(2026, 0);
    const { next } = await list();
    expect(next!.open).toBe(false);
    expect(next!.opensOn! > lastDay).toBe(true);
    await calendar(2026, -8);
    expect((await list()).next).toMatchObject({ year: 2027, open: true });
    expect(await run({ operation: 'open', year: 2028 })).toMatchObject({ state: 'not-yet' });
  });

  it('creates at once what the Banco and the Portal need, and the Portal stays in the year before', async () => {
    await openPortalV1(pg, 2026);
    await pg.exec(`UPDATE gradebook.ano_letivo SET max_componentes_conselho=3,max_recuperacoes_regimento=5;
      INSERT INTO student_portal.school_bells_v1(academic_year,bells_json,version,updated_by)
        VALUES (2026,'{"synthetic":true}',4,'${ACTOR}') ON CONFLICT (academic_year) DO UPDATE SET bells_json=EXCLUDED.bells_json;`);
    expect(await run({ operation: 'open', year: 2027 })).toEqual({
      contractVersion: 1,
      state: 'ready',
      operation: 'open',
      year: 2027,
    });
    expect(
      (
        await pg.query(
          'SELECT ano,minimo_aprovacao,max_componentes_conselho,max_recuperacoes_regimento FROM gradebook.ano_letivo WHERE ano=2027',
        )
      ).rows,
    ).toEqual([
      {
        ano: 2027,
        minimo_aprovacao: 60000,
        max_componentes_conselho: 3,
        max_recuperacoes_regimento: 5,
      },
    ]);
    const settings = Object.fromEntries(
      (
        await pg.query<{ field_key: string; value_json: unknown }>(
          "SELECT field_key,value_json FROM student_portal.setting WHERE scope_key='school:2027'",
        )
      ).rows.map((row) => [row.field_key, row.value_json]),
    );
    // Open from the start, with what the Coletor reads; the grades, only when the school releases them.
    expect(settings).toMatchObject({
      accessEnabled: true,
      autoUpdate: true,
      showPartials: true,
      showFrequency: true,
      showSchedule: true,
      showIncidents: true,
      allowedPeriods: [],
      showFinalResult: false,
      calendar: { disclosure: { mode: 'agenda', periods: { T1: { enabled: false } } } },
    });
    expect(
      (
        await pg.query(
          'SELECT bells_json,version FROM student_portal.school_bells_v1 WHERE academic_year=2027',
        )
      ).rows,
    ).toEqual([{ bells_json: { synthetic: true }, version: expect.anything() }]);
    // Without a calendar the year has not begun: the one in course is still 2026.
    expect((await list()).years).toEqual([
      { year: 2027, startsOn: null, lastDay: null, started: false, listUntil: null },
      expect.objectContaining({ year: 2026, started: true }),
    ]);
    expect((await list()).next).toEqual({ year: 2028, opensOn: null, open: false, pending: 0 });
    // Until when the Coletor reads the list of students is of each year alone.
    const until = async () => (await list()).years.map((year) => year.listUntil);
    expect(
      await run({ operation: 'save-list-until', year: 2026, listUntil: '2027-01-15' }),
    ).toEqual({
      contractVersion: 1,
      state: 'ready',
      operation: 'save-list-until',
      year: 2026,
      listUntil: '2027-01-15',
    });
    expect(await until()).toEqual([null, '2027-01-15']);
    for (const listUntil of ['2025-12-31', '2028-01-01', '2027-02-30', ''])
      expect(await run({ operation: 'save-list-until', year: 2026, listUntil })).toMatchObject({
        state: 'invalid-request',
      });
    expect(
      await run({ operation: 'save-list-until', year: 2028, listUntil: '2028-12-31' }),
    ).toMatchObject({ state: 'not-found' });
    expect(await until()).toEqual([null, '2027-01-15']);
    // Its own 31 December is the start again, not a day chosen (studentListReadV1).
    await run({ operation: 'save-list-until', year: 2026, listUntil: '2026-12-31' });
    expect(await until()).toEqual([null, null]);
    // Asked twice, it is opened once.
    expect(await run({ operation: 'open', year: 2027 })).toMatchObject({ state: 'not-yet' });
  });
});

describe('removing a school year', () => {
  let continues: string;
  let arrives: string;
  const only2027 = async () => {
    const counts = async (sql: string) =>
      (await pg.query<{ uid: string }>(sql)).rows.map((row) => row.uid).sort();
    return {
      accounts: await counts('SELECT student_uid::text AS uid FROM student_portal.account'),
      photos: await counts('SELECT student_uid::text AS uid FROM student_photos.photo_family_v1'),
    };
  };

  beforeEach(async () => {
    if (continues) return;
    await pg.exec(`INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno)
      VALUES (2027,2027,'6A','6º ANO A',6,'MATUTINO');
      INSERT INTO student_portal.school_calendar_v1(academic_year,days_json,version,updated_by,starts_on)
        VALUES (2027,'[]',1,'${ACTOR}','${schoolDayV1(40)}');`);
    continues = await seedStudentV1(pg, 1, { 2026: null, 2027: null });
    arrives = await seedStudentV1(pg, 2, { 2027: null });
    await roleSqlV1(pg, 'student_portal_app').begin((tx) =>
      openAccountsV1(tx, 2027, [continues, arrives]),
    );
    for (const uid of [continues, arrives])
      await pg.exec(`INSERT INTO student_photos.photo_family_v1(student_uid,assets)
          VALUES ('${uid}','{"portrait":null,"avatar":{"itemId":"write/${uid}/synthetic/avatar.webp"}}');
        SET session_replication_role=replica;
        INSERT INTO student_photos.write_operation_v1(request_id,student_uid,actor_id,input_hash,receipt)
          SELECT id,'${uid}','${ACTOR}',repeat('a',64),jsonb_build_object('requestId',id,'studentUid','${uid}','actorId','${ACTOR}',
            'inputHash',repeat('a',64),'phase',phase,'previous',jsonb_build_object('portrait',NULL,
              'avatar',jsonb_build_object('itemId','write/${uid}/synthetic/'||phase||'.webp')))
          FROM (VALUES (gen_random_uuid(),'committed'),(gen_random_uuid(),'complete')) o(id,phase);
        SET session_replication_role=origin;`);
    expect(await only2027()).toEqual({
      accounts: [continues, arrives],
      photos: [continues, arrives],
    });
  });

  it('refuses another person, a wrong phrase and a year changed after the preview', async () => {
    const seen = await preview(2027);
    expect(seen).toMatchObject({
      confirmationPhrase: 'EXCLUIR 2027',
      counts: { academicYear: 1, students: 2, bindings: 2, accounts: 1, photos: 1 },
    });
    expect(await run(removal(seen), OTHER_ACTOR)).toMatchObject({ state: 'preview-changed' });
    expect(await run({ ...removal(seen), confirmationPhrase: 'EXCLUIR 2026' })).toMatchObject({
      state: 'preview-changed',
    });
    await pg.exec(
      'UPDATE student_portal.academic_revision SET reset_counter=reset_counter+1 WHERE academic_year=2027',
    );
    expect(await run(removal(seen))).toMatchObject({ state: 'preview-changed' });
    expect((await preview(2027)).counts).toEqual(seen.counts);
  });

  it('never removes 2026 or later with grades, nor who still has a book', async () => {
    await seedMarksV1(pg, 2026, 12);
    const graded = { contractVersion: 1, state: 'has-grades' };
    expect(await run({ operation: 'preview-removal', year: 2026 })).toEqual(graded);
    // With only the total of the trimester typed too.
    await pg.exec('UPDATE gradebook.nota SET valor=NULL');
    expect(await run({ operation: 'preview-removal', year: 2026 })).toEqual(graded);
    // The total of the year writes itself in an empty workbook.
    await pg.exec('UPDATE gradebook.fechamento SET am1_fonte=NULL,u_fonte=0');
    expect(await run({ operation: 'preview-removal', year: 2026 })).toMatchObject({
      state: 'ready',
    });
    const lend = (uid: string) =>
      pg.exec(`SET session_replication_role=replica;
        INSERT INTO library.loan(copy_id,student_uid,out_on,out_by) VALUES (1,'${uid}','${schoolDayV1(0)}','synthetic');
        SET session_replication_role=origin;`);
    await lend(continues);
    const seen = await preview(2027);
    await pg.exec('DELETE FROM library.loan');
    await lend(arrives);
    const held = { contractVersion: 1, state: 'open-loans' };
    expect(await run({ operation: 'preview-removal', year: 2027 })).toEqual(held);
    expect(await run(removal(seen))).toEqual(held);
    await pg.exec(`UPDATE library.loan SET returned_on='${schoolDayV1(0)}'`);
  });

  it('takes everything of the year and of who only existed in it, and nothing else', async () => {
    // The lists of accounts of 2026 sum every account: read before, one is never current again.
    const versionOf2026 = async () =>
      (
        await pg.query<{ version: string }>(
          `SELECT (r.academic_counter+r.portal_link_counter+(SELECT COALESCE(sum(version),0) FROM student_portal.account))::text AS version
          FROM student_portal.academic_revision r WHERE academic_year=2026`,
        )
      ).rows[0]!.version;
    await pg.exec(`UPDATE student_portal.account SET version=9;
      INSERT INTO student_portal.seal_count_cache_v1(account_id,academic_year,fingerprint,seals,computed_at)
        SELECT id,2027,repeat('a',64),1,now() FROM student_portal.account;`);
    const versionBefore = await versionOf2026();
    // What the Coletor read of who is in both years.
    for (const year of [2026, 2027]) await seedAttendanceV1(pg, continues, year);
    // The removal tells it in the audit of 2026, and so to who is connected.
    const { 'student_portal.live_event_outbox_v1': _told, ...before2026 } = await rowsOfYear(2026);
    const seen = await preview(2027);
    const { response, photoPaths } = await executeSchoolYearV1(database, as(ACTOR), {
      contractVersion: 1,
      ...removal(seen),
    });
    expect(response).toEqual({
      contractVersion: 1,
      state: 'ready',
      operation: 'remove',
      year: 2027,
      deletedRows: seen.counts.totalRows,
      photoFilesLeft: 0,
    } satisfies SchoolYearResponseV1);
    // With the file of before of a change that stopped halfway.
    expect([...photoPaths].sort()).toEqual([
      `write/${arrives}/synthetic/avatar.webp`,
      `write/${arrives}/synthetic/committed.webp`,
    ]);
    // Only the marks that turn away a list prepared and a reading sent before the removal.
    expect(await rowsOfYear(2027)).toEqual({
      'gradebook.student_reconciliation_scope_v1': 1,
      'attendance.retired_request_v2': 1,
    });
    expect(await rowsOfYear(2026)).toMatchObject(before2026);
    expect(Number(await versionOf2026())).toBeGreaterThan(Number(versionBefore));
    // Each account that went with it, as "Excluir contas" tells it.
    expect(
      (
        await pg.query(
          `SELECT kind,actor_name,subject_name FROM student_portal.audit_event
          WHERE scope_json->>'academicYear'='2026' AND actor_id=$1`,
          [ACTOR],
        )
      ).rows,
    ).toEqual([
      {
        kind: 'account-removed',
        actor_name: 'PESSOA INVENTADA',
        subject_name: 'ESTUDANTE INVENTADO 2',
      },
    ]);
    expect(await only2027()).toEqual({ accounts: [continues], photos: [continues] });
    expect(await run({ operation: 'preview-removal', year: 2027 })).toMatchObject({
      state: 'not-found',
    });
    // To test again, from the beginning.
    expect(await run({ operation: 'open', year: 2027 })).toMatchObject({ state: 'ready' });
    expect((await preview(2027)).counts).toMatchObject({ students: 0, classes: 0, accounts: 0 });
  });
});
