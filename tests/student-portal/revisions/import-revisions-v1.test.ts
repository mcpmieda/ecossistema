// @vitest-environment node
import type { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { roleSqlV1, schoolDatabaseV1 } from '../../support/school-database-v1';
import { createGradebookImportService } from '../../../server/gradebook/application/import/import-service';
import {
  createGradebookPostgresDatabaseFromSqlV1,
  type GradebookPostgresDatabaseV1,
} from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
import {
  portalYearsV1,
  readStudentYearsV1,
} from '../../../server/student-portal/auth/student-years-v1';
import type {
  GradebookNotesImportRequestV9,
  GradebookRelationImportRequestV9,
} from '../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';

const manifest = (fileName: string, digit: string) => ({
  fileName,
  sha256: digit.repeat(64),
  parserVersion: 'synthetic-multiyear-rr-v1',
});

let pg: PGlite;
let database: GradebookPostgresDatabaseV1;
let failAfterEvent = false;

beforeAll(async () => {
  pg = await schoolDatabaseV1();
  await pg.exec(
    'INSERT INTO gradebook.ano_letivo(ano,minimo_aprovacao,max_componentes_conselho) VALUES (2026,60000,2)',
  );
  const sql = roleSqlV1(pg, 'gradebook_app');
  database = createGradebookPostgresDatabaseFromSqlV1({
    ...sql,
    begin: (operation) =>
      sql.begin((tx) =>
        operation({
          unsafe: async (query, values) => {
            const rows = await tx.unsafe(query, values);
            if (failAfterEvent && query.includes('record_gradebook_change_v1'))
              throw new Error('synthetic-after-event');
            return rows;
          },
        }),
      ),
    end: () => pg.close(),
  });
}, 30_000);

afterAll(async () => {
  await database?.close();
});

function relation(
  year: number,
  classCode: string,
  hashDigit: string,
): GradebookRelationImportRequestV9 {
  return {
    transportVersion: 9,
    operation: 'persist-relacao',
    manifest: manifest(`RELACAO TESTE ${year}.xlsb`, hashDigit),
    ano: year,
    turmas: [
      {
        codigo: classCode,
        nome: `TURMA TESTE ${year}`,
        etapa: 6,
        turno: 'MATUTINO',
        alunos: [[1, 'ALUNO HOMONIMO TESTE', 0]],
      },
    ],
  };
}

function notes2026(): GradebookNotesImportRequestV9 {
  const term = (trimestre: 1 | 2 | 3) => ({
    definitionSnapshotVersion: 1 as const,
    trimestre,
    instrumentos:
      trimestre === 3
        ? ([
            [1, 9_000, 'AV1 TESTE'],
            [2, 9_000, 'AV2 TESTE'],
            [11, 22_000, 'QUALITATIVA TESTE'],
          ] as const)
        : ([
            [1, 6_750, 'AV1 TESTE'],
            [2, 6_750, 'AV2 TESTE'],
            [11, 16_500, 'QUALITATIVA TESTE'],
          ] as const),
    alunos: [[1, [2_000, 2_000, 4_000], 8_000]] as const,
  });
  return {
    transportVersion: 9,
    operation: 'persist-notas',
    granularObservationVersion: 1 as const,
    manifest: manifest('NOTAS TESTE 2025.xlsb', 'c'),
    ano: 2026,
    professor: 'DOCENTE TESTE',
    ofertas: [
      {
        turmaCodigo: 'T26',
        disciplina: 'COMPONENTE TESTE',
        trimestres: [term(1), term(2), term(3)],
        recuperacao: [[1, ['n'], null, null, null]],
      },
    ],
  };
}

async function revision() {
  return (
    await pg.query<{
      academic: number;
      reset: number;
    }>(`SELECT academic_counter::integer AS academic,
    reset_counter::integer AS reset FROM student_portal.academic_revision WHERE academic_year=2026`)
  ).rows[0]!;
}

/** What the Portal finds of the student, as soon as the import is saved. */
async function portalYear() {
  const portal = roleSqlV1(pg, 'student_portal_app');
  const [student] = await portal.unsafe<{ uid: string }>(
    'SELECT student_uid::text AS uid FROM student_portal.student_year_v1',
  );
  return portalYearsV1(await readStudentYearsV1(portal, student!.uid)).state;
}

describe('real V11 revision and what the Portal reads of it', () => {
  it('records one academic event after the physical relation flush, and the Portal follows without an account', async () => {
    const before = await revision();
    const service = createGradebookImportService(database);
    expect(await service.execute(relation(2026, 'T26', 'a'))).toMatchObject({ state: 'applied' });
    expect((await revision()).academic).toBe(before.academic + 1);
    expect(await portalYear()).toBe('open');
    // The account is only born with the first card.
    expect((await pg.query('SELECT id FROM student_portal.account')).rows).toEqual([]);
    const after = await revision();
    expect(await service.execute(relation(2026, 'T26', 'a'))).toMatchObject({
      state: 'no-changes',
    });
    expect(await revision()).toEqual(after);
  });

  it('records marks once but excludes a professor-only metadata change from the academic revision', async () => {
    const service = createGradebookImportService(database);
    const before = await revision();
    expect(await service.execute(notes2026())).toMatchObject({ state: 'applied' });
    expect((await revision()).academic).toBe(before.academic + 1);
    const after = await revision();
    expect(await service.execute(notes2026())).toMatchObject({ state: 'no-changes' });
    expect(await revision()).toEqual(after);
    expect(await service.execute({ ...notes2026(), professor: 'Docente Teste' })).toMatchObject({
      state: 'applied',
    });
    expect(await revision()).toEqual({ academic: after.academic, reset: after.reset + 1 });
  });

  it('rolls back a failure after the event; a retry then closes the Portal with the exit', async () => {
    const service = createGradebookImportService(database);
    const before = await revision();
    const relationExit = relation(2026, 'T26', 'b');
    const request: GradebookRelationImportRequestV9 = {
      ...relationExit,
      turmas: relationExit.turmas.map((t) => ({ ...t, alunos: [[1, 'ALUNO HOMONIMO TESTE', 3]] })),
    };
    failAfterEvent = true;
    try {
      await expect(service.execute(request)).rejects.toThrow('synthetic-after-event');
    } finally {
      failAfterEvent = false;
    }
    expect(await revision()).toEqual(before);
    expect((await pg.query('SELECT situacao FROM gradebook.vinculo')).rows).toEqual([
      { situacao: null },
    ]);
    expect(await portalYear()).toBe('open');
    expect(await service.execute(request)).toMatchObject({ state: 'applied' });
    expect((await revision()).academic).toBe(before.academic + 1);
    expect(await portalYear()).toBe('none');
    const after = await revision();
    expect(await service.execute(request)).toMatchObject({ state: 'no-changes' });
    expect(await revision()).toEqual(after);
  });
});
