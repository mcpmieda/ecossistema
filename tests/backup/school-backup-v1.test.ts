// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import * as XLSX from 'xlsx';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { photoPathsV1 } from '../../server/backup/run-backup-v1';
import { attendanceBackupV1, schoolBackupV1 } from '../../server/backup/school-backup-v1';
import { createRelationalPerformanceV2 } from '../../server/gradebook/application/read-models/performance/relational-performance-v2';
import {
  readZipEntryV1,
  readZipPackageV1,
  zipEntryNamesV1,
  type ZipPackageV1,
} from '../../server/gradebook/onedrive-sync/links/zip-package-v1';
import {
  restoreSqlV1,
  tableCopiesV1,
  tableFileV1,
  type TableCopyV1,
} from '../../server/backup/table-copy-v1';
import { backupTablesV1 } from '../../server/student-portal/composition/backup-v1';
import {
  gradebookDatabaseV1,
  openPortalV1,
  recordMarksV1,
  roleSqlV1,
  schoolDatabaseV1,
  schoolDayV1,
  seedAttendanceV1,
  seedMarksV1,
  seedStudentV1,
  seedYearV1,
} from '../support/school-database-v1';

let school: PGlite;
// The Portal's own reading, under the Portal's own role.
vi.mock('../../server/student-portal/composition/database-v1', () => ({
  portalDatabaseV1: (_env: unknown, _operation: string, run: (sql: unknown) => unknown) =>
    run(roleSqlV1(school, 'student_portal_app')),
}));

let copy: ZipPackageV1;
let attendance: ZipPackageV1;
const text = async (zip: ZipPackageV1, name: string) =>
  new TextDecoder('utf-8', { ignoreBOM: true }).decode((await readZipEntryV1(zip, name))!);
const tablesOf = (zip: ZipPackageV1) =>
  zipEntryNamesV1(zip).flatMap((name) => /^tabelas\/(.+)\.csv$/u.exec(name)?.[1] ?? []);
const sheet = async (name: string, tab: string, zip = copy) => {
  const book = XLSX.read(await readZipEntryV1(zip, name), { type: 'array' });
  return XLSX.utils.sheet_to_json<Record<string, unknown>>(book.Sheets[tab]!);
};
const ACCOUNT = 'aaaaaaaa-0000-4000-8000-000000000001';

beforeAll(async () => {
  school = await schoolDatabaseV1();
  await seedYearV1(school, 2026, '2026-02-23');
  await seedYearV1(school, 2027, null);
  const uid = await seedStudentV1(school, 1, { 2026: null, 2027: null });
  await seedStudentV1(school, 2, { 2026: 4 });
  await seedMarksV1(school, 2026, 13);
  await seedAttendanceV1(school, uid, 2026);
  await openPortalV1(school, 2026);
  // What a careless copy loses: a mark not done is not a mark missing, an empty text is not NULL,
  // and texts with the separator, quotes, line breaks and accents.
  await school.exec(`
    UPDATE gradebook.nota SET valor=NULL WHERE aluno_id=20260002;
    UPDATE gradebook.fechamento SET rec1=1500,rec_nc_mask=2,rec_rr_mask=4 WHERE aluno_id=20260001;
    UPDATE gradebook.instrumento SET descricao='' WHERE id=202611;
    UPDATE gradebook.instrumento SET descricao=E'Prova; "ação"\\r\\ne revisão' WHERE id=202612;
    INSERT INTO library.title(kind,name,authors) VALUES ('lit','O "Livro"; dois',ARRAY['Sobrenome, Um','"B"']);
    INSERT INTO library.copy(title_id,prefix,seq,status) SELECT id,'LIT',7,'emprestado' FROM library.title;
    INSERT INTO library.loan(copy_id,student_uid,out_on,due_on,out_by) SELECT id,'${uid}','2026-11-03','2026-11-17','Quem emprestou' FROM library.copy;
    INSERT INTO library.photo(title_id,cover,path) SELECT id,true,'t1/00000000-0000-4000-8000-000000000001.webp' FROM library.title;
    SET session_replication_role=replica;
    UPDATE gradebook.aluno SET conselho_anterior=true,conselho_anterior_por=gen_random_uuid(),conselho_anterior_em=now() WHERE id=20260001;
    INSERT INTO gradebook.conselho_votacao(ano,turma_id,aluno_id,favoraveis,contrarios,registrado_por,registrado_em)
      VALUES (2026,2026,20260001,7,2,gen_random_uuid(),'2026-12-18 14:30-03');
    INSERT INTO gradebook.conselho_decisao(aluno_id,decisao,registrado_por,registrado_em)
      VALUES (20260001,1,gen_random_uuid(),'2026-12-18 14:31-03');
    INSERT INTO student_photos.photo_family_v1(student_uid,revision,assets)
      VALUES ('${uid}',gen_random_uuid(),'{"portrait":{"itemId":"legacy/x.webp"},"avatar":null}');
    INSERT INTO student_photos.asset_delivery_v1(student_uid,variant,revision,source_asset,storage_path)
      VALUES ('${uid}','portrait',gen_random_uuid(),'{}','legacy/x.webp');
    INSERT INTO student_photos.portal_delivery_v1(student_uid,revision,source_revision,approved_source_revision,source_sha256,
        portrait_sha256,width,height,image_use_authorized,authorized_by,authorized_at,authorization_reference,approved_by,approved_at,storage_path,byte_size)
      SELECT '${uid}',gen_random_uuid(),r,r,repeat('a',64),repeat('a',64),300,400,true,r,now(),'termo',r,now(),'legacy/x.webp',900
      FROM gen_random_uuid() r;
    INSERT INTO admin_access.area_grant_v1(oid,email,areas,updated_by) VALUES (gen_random_uuid(),'pessoa@exemplo.com',ARRAY['desempenho'],'Quem deu');
    INSERT INTO admin_preferences.school_letterhead_v1(id,image_jpeg,updated_by)
      VALUES (1,decode('ffd8ff00227b5c0d0a'||repeat('00',1200)||'ffd9','hex'),gen_random_uuid());
    INSERT INTO student_portal.account(id,student_uid,auth_state) VALUES ('${ACCOUNT}','${uid}','active');
    INSERT INTO student_portal.qr_credential(credential_id,account_id,key_version,state,revoked_at)
      VALUES (repeat('a',43),'${ACCOUNT}',1,'active',NULL),(repeat('b',43),'${ACCOUNT}',1,'revoked',now());
    INSERT INTO student_portal.password_credential(account_id,password_verifier) VALUES ('${ACCOUNT}',
      '{"algorithm":"x","parameters":{},"salt":"s","pepperVersion":1,"digest":"d"}');
    SET session_replication_role=origin;`);
  const portal = await backupTablesV1({} as never);
  const database = gradebookDatabaseV1(school);
  copy = readZipPackageV1(await schoolBackupV1(database, '2026-12-24', async () => portal));
  attendance = readZipPackageV1(await attendanceBackupV1(database, '2026-12-24'));
}, 120_000);

/** voltar.sql as psql runs it. */
async function restoreV1(database: PGlite, zip: ZipPackageV1): Promise<void> {
  for (const line of (await text(zip, 'tabelas/voltar.sql')).split('\n')) {
    const load = /^\\copy (.+) FROM '(.+)' (WITH .+)$/u.exec(line);
    if (load)
      await database.query(`COPY ${load[1]} FROM '/dev/blob' ${load[3]}`, [], {
        blob: new Blob([
          (await readZipEntryV1(zip, `tabelas/${load[2]}`)) as Uint8Array<ArrayBuffer>,
        ]),
      });
    else if (!line.startsWith('\\')) await database.exec(line);
  }
}

describe('the copy of the school', () => {
  it('put back in an empty database, is the same school, and goes on numbering', async () => {
    const restored = await schoolDatabaseV1();
    await restoreV1(restored, copy);
    await restoreV1(restored, attendance);
    for (const table of [...tablesOf(copy), ...tablesOf(attendance)]) {
      const rows = async (database: PGlite) =>
        (await database.query(`SELECT to_jsonb(t) AS row FROM ${table} t ORDER BY t::text`)).rows;
      expect(await rows(restored), table).toEqual(await rows(school));
    }
    const { rows } = await restored.query<{ id: number }>(
      `INSERT INTO gradebook.disciplina(ano,nome) VALUES (2026,'ARTE') RETURNING id`,
    );
    expect(rows[0]!.id).toBeGreaterThan(2026);
    // The Centro shows the same marks and writes in every year again; the Portal prepares them.
    const matrix = (database: PGlite) =>
      createRelationalPerformanceV2(gradebookDatabaseV1(database)).execute({
        transportVersion: 2,
        operation: 'matrix',
        year: 2026,
        classId: 2026,
        period: 'annual',
        mode: 'regular',
        statuses: [null, 4],
      });
    expect(await matrix(school)).toMatchObject({ state: 'ready', rows: [{}, {}] });
    expect(await matrix(restored)).toEqual({
      ...(await matrix(school)),
      readAt: expect.any(String),
    });
    for (const year of [2026, 2027]) await recordMarksV1(restored, year);
    const prepared = await restored.query<{ id: number }>(
      'SELECT DISTINCT student_id AS id FROM student_portal.publication_source_v2 ORDER BY 1',
    );
    expect(prepared.rows.map(({ id }) => id)).toEqual([20260001, 20260002, 20270001]);
  }, 60_000);

  it('a large table goes in parts and comes back whole', async () => {
    const tables = (database: PGlite) => async (partRows: number) => {
      const parts: TableCopyV1[] = [];
      const read = async <Row>(sql: string) => (await database.query<Row>(sql)).rows;
      const only = "n.nspname='gradebook' AND c.relname IN ('aluno','instrumento')";
      for await (const part of tableCopiesV1(read, only, partRows)) parts.push(part);
      return parts;
    };
    // Three students and six instruments: a last part with less, and none empty.
    const parts = await tables(school)(3);
    expect(parts.map(tableFileV1)).toEqual([
      'gradebook.aluno.csv',
      'gradebook.instrumento.csv',
      'gradebook.instrumento.2.csv',
    ]);
    expect((await tables(school)(2)).map(tableFileV1)).toHaveLength(5);
    const script = restoreSqlV1(parts, 'gradebook.aluno');
    expect(script.match(/^DELETE FROM/gmu)).toHaveLength(2);
    expect(script.match(/^\\copy /gmu)).toHaveLength(3);
    const rows = parts.flatMap(({ csv }) => csv.trimEnd().split('\r\n').slice(1));
    const [whole, second] = await tables(school)(1000);
    expect(rows.join()).toBe(
      [whole!, second!].flatMap(({ csv }) => csv.trimEnd().split('\r\n').slice(1)).join(),
    );
  });

  it('is refused by a database that already has a school', async () => {
    for (const zip of [copy, attendance]) {
      const script = (await text(zip, 'tabelas/voltar.sql')).split('\n');
      await expect(school.exec(script.find((line) => line.startsWith('DO '))!)).rejects.toThrow(
        'use um banco vazio',
      );
    }
  });

  it('has every table of the school, or it is here why not', async () => {
    const { rows } = await school.query<{ name: string }>(
      `SELECT schemaname||'.'||tablename AS name FROM pg_tables WHERE schemaname IN ('gradebook','library',
        'attendance','student_photos','student_portal','admin_access','admin_preferences') ORDER BY 1`,
    );
    const copied = new Set([...tablesOf(copy), ...tablesOf(attendance)]);
    expect(rows.map(({ name }) => name).filter((name) => !copied.has(name))).toEqual(
      [
        // What was asked of the robot goes after its days.
        'gradebook.assistente_pedido',
        // Read again of the OneDrive.
        'gradebook.nuvem_indice',
        'gradebook.nuvem_leitura',
        'gradebook.nuvem_mudanca',
        // A photo on its way.
        'student_photos.write_payload_v1',
        // Who entered.
        'student_portal.auth_attempt',
        'student_portal.auth_challenge',
        'student_portal.session',
        // The trails of who changed what: each has its own term.
        'admin_access.account_change_v1',
        'admin_access.area_grant_change_v1',
        'admin_access.group_change_v1',
        'admin_access.lock_request_v1',
        'student_portal.audit_event',
        // What the Portal makes again from the marks and from the Políticas.
        ...[
          'academic_revision',
          'live_event_outbox_v1',
          'operation_receipt',
          'publication',
          'publication_auto_approval_v2',
          'publication_control_v2',
          'publication_job',
          'publication_preparation_metrics_v3',
          'publication_release_v2',
          'publication_source_head_v2',
          'publication_source_v2',
          'revision_event',
          'seal_count_cache_v1',
          'year_reset_preview_proof',
        ].map((name) => `student_portal.${name}`),
      ].sort(),
    );
  });

  it('opens in Excel with the marks of each class by name, as they were given', async () => {
    expect(zipEntryNamesV1(copy).slice(0, 5)).toEqual([
      'Notas 2027/Conselho.xlsx',
      'Notas 2026/6A.xlsx',
      'Notas 2026/Conselho.xlsx',
      'Biblioteca.xlsx',
      'LEIA-ME.txt',
    ]);
    expect(await sheet('Notas 2026/6A.xlsx', '6A')).toEqual([
      {
        Nº: 1,
        Aluno: 'ESTUDANTE INVENTADO 1',
        Disciplina: 'MATEMÁTICA',
        Professor: 'DOCENTE INVENTADO',
        '1º tri: Avaliação': 6.5,
        '1º tri: Total': 13,
        'Recuperação do 1º tri': 1.5,
        'Recuperação do 2º tri': 'N/C',
        'Recuperação do 3º tri': 'R/R',
        Situação: '',
      },
      {
        Nº: 2,
        Aluno: 'ESTUDANTE INVENTADO 2',
        Situação: 'Transferido',
        Disciplina: 'MATEMÁTICA',
        Professor: 'DOCENTE INVENTADO',
        '1º tri: Avaliação': 'Não fez',
        '1º tri: Total': 13,
      },
    ]);
  });

  it('keeps what a student did in the class they left', async () => {
    const moved = await schoolDatabaseV1();
    await seedYearV1(moved, 2026, '2026-02-23');
    await seedStudentV1(moved, 1, { 2026: null });
    await seedMarksV1(moved, 2026, 13);
    await moved.exec(`INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES (900,2026,'6B','6º ANO B',6,'MATUTINO');
      INSERT INTO gradebook.oferta(id,ano,turma_id,professor_id,disciplina_id) VALUES (900,2026,900,2026,2026);
      UPDATE gradebook.vinculo SET situacao=6,turma_relacionada_id=900;
      INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id,situacao,turma_relacionada_id) VALUES (2026,900,1,20260001,7,2026)`);
    const portal = await backupTablesV1({} as never);
    const own = readZipPackageV1(
      await schoolBackupV1(gradebookDatabaseV1(moved), '2026-12-24', async () => portal),
    );
    expect(await sheet('Notas 2026/6A.xlsx', '6A', own)).toMatchObject([
      {
        Aluno: 'ESTUDANTE INVENTADO 1',
        Situação: 'Foi para outra turma',
        '1º tri: Avaliação': 6.5,
      },
    ]);
    expect(await sheet('Notas 2026/6B.xlsx', '6B', own)).toMatchObject([
      { Aluno: 'ESTUDANTE INVENTADO 1', Situação: 'Estava em outra turma' },
    ]);
  }, 60_000);

  it('knows the photos the system shows, and which were there before a day', async () => {
    const database = gradebookDatabaseV1(school);
    const all = [
      'library-photos/t1/00000000-0000-4000-8000-000000000001.webp',
      'student-photos/legacy/x.webp',
    ];
    expect(await photoPathsV1(database)).toEqual(all);
    expect(await photoPathsV1(database, schoolDayV1(2))).toEqual(all);
    expect(await photoPathsV1(database, schoolDayV1(-1))).toEqual([]);
  });

  it('opens in Excel with the votes of the Conselho, the previous one and the loans', async () => {
    expect((await sheet('Notas 2026/Conselho.xlsx', 'Conselho'))[0]).toEqual({
      Turma: '6A',
      Nº: 1,
      Aluno: 'ESTUDANTE INVENTADO 1',
      'Conselho anterior': 'Aprovado',
      'Votos a favor': 7,
      'Votos contra': 2,
      Decisão: 'Aprovado',
      'Registrada em': '18/12/2026 14:31',
    });
    expect(await sheet('Biblioteca.xlsx', 'Livros')).toMatchObject([
      { Código: 'LIT-00007', Livro: 'O "Livro"; dois', Situação: 'EMPRESTADO' },
    ]);
    expect(await sheet('Biblioteca.xlsx', 'Empréstimos')).toMatchObject([
      {
        Código: 'LIT-00007',
        'Com quem': 'ESTUDANTE INVENTADO 1',
        Turma: '6º ANO A',
        'Saiu em': '03/11/2026',
        'Devolver até': '17/11/2026',
      },
    ]);
  });
});
