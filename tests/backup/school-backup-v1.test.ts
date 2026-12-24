// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import * as XLSX from 'xlsx';
import { beforeAll, describe, expect, it } from 'vitest';
import { schoolBackupV1 } from '../../server/backup/school-backup-v1';
import { createRelationalPerformanceV2 } from '../../server/gradebook/application/read-models/performance/relational-performance-v2';
import {
  readZipEntryV1,
  readZipPackageV1,
  zipEntryNamesV1,
  type ZipPackageV1,
} from '../../server/gradebook/onedrive-sync/links/zip-package-v1';
import {
  gradebookDatabaseV1,
  recordMarksV1,
  schoolDatabaseV1,
  seedMarksV1,
  seedStudentV1,
  seedYearV1,
} from '../support/school-database-v1';

let school: PGlite;
let copy: ZipPackageV1;
const part = async (name: string) => (await readZipEntryV1(copy, name))!;
const text = async (name: string) =>
  new TextDecoder('utf-8', { ignoreBOM: true }).decode(await part(name));

beforeAll(async () => {
  school = await schoolDatabaseV1();
  await seedYearV1(school, 2026, '2026-02-23');
  await seedYearV1(school, 2027, null);
  await seedStudentV1(school, 1, { 2026: null, 2027: null });
  await seedStudentV1(school, 2, { 2026: 4 });
  await seedMarksV1(school, 2026, 13);
  // What a careless copy loses: a mark not done is not a mark missing, an empty text is not NULL,
  // and texts with the separator, quotes, line breaks and accents.
  await school.exec(`
    UPDATE gradebook.nota SET valor=NULL WHERE aluno_id=20260002;
    UPDATE gradebook.fechamento SET rec1=1500,rec_nc_mask=2,rec_rr_mask=4 WHERE aluno_id=20260001;
    UPDATE gradebook.instrumento SET descricao='' WHERE id=202611;
    UPDATE gradebook.instrumento SET descricao=E'Prova; "ação"\\r\\ne revisão' WHERE id=202612;
    INSERT INTO library.title(kind,name,authors) VALUES ('lit','O "Livro"; dois',ARRAY['Sobrenome, Um','"B"']);
    INSERT INTO library.copy(title_id,prefix,seq) SELECT id,'LIT',7 FROM library.title;`);
  copy = readZipPackageV1(await schoolBackupV1(gradebookDatabaseV1(school), '2026-12-24'));
}, 120_000);

/** voltar.sql as psql runs it, on a database that only has the system's structure. */
async function restoredV1(): Promise<PGlite> {
  const empty = await schoolDatabaseV1();
  for (const line of (await text('tabelas/voltar.sql')).split('\n')) {
    const load = /^\\copy (.+) FROM '(.+)' (WITH .+)$/u.exec(line);
    if (load)
      await empty.query(`COPY ${load[1]} FROM '/dev/blob' ${load[3]}`, [], {
        blob: new Blob([(await part(`tabelas/${load[2]}`)) as Uint8Array<ArrayBuffer>]),
      });
    else if (!line.startsWith('\\')) await empty.exec(line);
  }
  return empty;
}

describe('the copy of the school', () => {
  it('put back in an empty database, is the same school, and goes on numbering', async () => {
    const restored = await restoredV1();
    const tables = zipEntryNamesV1(copy).flatMap(
      (name) => /^tabelas\/(.+)\.csv$/u.exec(name)?.[1] ?? [],
    );
    expect(tables).toContain('gradebook.nota');
    expect(tables).toContain('library.copy');
    expect(tables).toContain('student_portal.school_calendar_v1');
    for (const table of tables) {
      const rows = `SELECT t::text AS row FROM ${table} t ORDER BY 1`;
      expect((await restored.query(rows)).rows, table).toEqual((await school.query(rows)).rows);
    }
    const student = `INSERT INTO gradebook.disciplina(ano,nome) VALUES (2026,'ARTE') RETURNING id`;
    const { rows } = await restored.query<{ id: number }>(student);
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

  it('is refused by a database that already has students', async () => {
    const guard = (await text('tabelas/voltar.sql')).split('\n').find((l) => l.startsWith('DO '))!;
    await expect(school.exec(guard)).rejects.toThrow('use um banco vazio');
  });

  it('brings no card, password, photo or attendance', () => {
    const outside = zipEntryNamesV1(copy).filter((name) => /^tabelas\/.+\.csv$/u.test(name));
    expect(outside.map((name) => name.split(/[/.]/u)[1])).toEqual(
      outside.map((name) =>
        name.includes('school_calendar_v1')
          ? 'student_portal'
          : expect.stringMatching(/^(gradebook|library)$/u),
      ),
    );
  });

  it('opens in Excel with the marks of each class by name, as they were given', async () => {
    expect(zipEntryNamesV1(copy).slice(0, 2)).toEqual(['Notas 2026/6A.xlsx', 'LEIA-ME.txt']);
    const book = XLSX.read(await part('Notas 2026/6A.xlsx'), { type: 'array' });
    const lines = XLSX.utils.sheet_to_json<Record<string, unknown>>(book.Sheets['6A']!);
    expect(lines).toEqual([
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
});
