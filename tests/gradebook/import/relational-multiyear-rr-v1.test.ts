// @vitest-environment node
import {
  EARLIER_YEAR_SQL_V1,
  installCurrentGradebookSchemaV1,
  installResetSchemaFixtureV1,
  installReconciliationSchemaFixtureV1,
  pgliteGradebookSqlV1,
} from '../../student-portal/year-reset/schema-fixture';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createGradebookImportService } from '../../../server/gradebook/application/import/import-service';
import { gradesWorkbookReadV1 } from '../../../server/gradebook/application/import/relational-import-writer';
import { createRelationalCouncilV3 } from '../../../server/gradebook/application/council/relational-council-v3';
import { createRelationalPerformanceV2 } from '../../../server/gradebook/application/read-models/performance/relational-performance-v2';
import {
  createGradebookPostgresDatabaseFromSqlV1,
  type GradebookPostgresDatabaseV1,
} from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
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

beforeAll(async () => {
  pg = new PGlite();
  await installCurrentGradebookSchemaV1(pg);
  await installResetSchemaFixtureV1(pg);
  await installReconciliationSchemaFixtureV1(pg);
  database = createGradebookPostgresDatabaseFromSqlV1(pgliteGradebookSqlV1(pg));
  const service = createGradebookImportService(database);
  // No grade's worth is in the code: without a year to take them from, the Relação creates none.
  await expect(service.execute(relation(2026, 'T26', 'a'))).resolves.toMatchObject({
    state: 'blocked',
    reason: 'O Banco não tem nenhum ano letivo de onde 2026 copie os valores das notas.',
  });
  await pg.exec(EARLIER_YEAR_SQL_V1);
  await expect(service.execute(relation(2026, 'T26', 'a'))).resolves.toMatchObject({
    state: 'applied',
  });
  await expect(service.execute(relation(2025, 'T25', 'b'))).resolves.toMatchObject({
    state: 'applied',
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

function notes2025(): GradebookNotesImportRequestV9 {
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
    ano: 2025,
    professor: 'DOCENTE TESTE',
    ofertas: [
      {
        turmaCodigo: 'T25',
        disciplina: 'COMPONENTE TESTE',
        trimestres: [term(1), term(2), term(3)],
        recuperacao: [[1, ['r'], null, null, null]],
      },
    ],
  };
}

describe('materialização multi-ano e R/R terminal', () => {
  it('a partir de 2027 recusa a Relação: a lista vem do relatório do Smecel', async () => {
    const service = createGradebookImportService(database);
    expect(await service.execute(relation(2027, 'T27', 'd'))).toMatchObject({
      state: 'conflict',
      reason: 'A lista de alunos de 2027 vem do relatório do Smecel, sem Relação.',
    });
    expect((await pg.query('SELECT ano FROM gradebook.ano_letivo WHERE ano=2027')).rows).toEqual(
      [],
    );
  });

  it('materializa anos pela Relação e mantém homônimos com IDs anuais distintos', async () => {
    const rows = (
      await pg.query<{ id: number; ano: number }>(
        "SELECT id,ano FROM gradebook.aluno WHERE nome='ALUNO HOMONIMO TESTE' ORDER BY ano DESC",
      )
    ).rows;
    expect(rows).toHaveLength(2);
    expect(rows.map((row) => row.ano)).toEqual([2026, 2025]);
    expect(new Set(rows.map((row) => row.id)).size).toBe(2);
    expect(
      (await pg.query<{ ano: number }>('SELECT ano FROM gradebook.ano_letivo ORDER BY ano DESC'))
        .rows,
    ).toEqual([{ ano: 2026 }, { ano: 2025 }, { ano: 2024 }]);
  });

  it('dá ao ano criado pela Relação as regras do ano mais próximo', async () => {
    await pg.exec(`UPDATE gradebook.ano_letivo SET minimo_aprovacao=140000,total_anual=200000,
      trimestre_total='{60000,60000,80000}',trimestre_qualitativo='{30000,30000,40000}',
      trimestre_avaliacao1='{20000,20000,30000}',max_componentes_conselho=3,
      nomes_avaliacoes='{"1:2":"SIMULADO"}' WHERE ano=2024`);
    await expect(
      createGradebookImportService(database).execute(relation(2022, 'T22', 'e')),
    ).resolves.toMatchObject({ state: 'applied' });
    const rules = async (year: number) =>
      (
        await pg.query(
          "SELECT to_jsonb(y)-'ano' AS rules FROM gradebook.ano_letivo y WHERE ano=$1",
          [year],
        )
      ).rows;
    expect(await rules(2022)).toEqual(await rules(2024));
    expect(await rules(2022)).toMatchObject([
      { rules: { total_anual: 200_000, minimo_aprovacao: 140_000, notas_no_site: false } },
    ]);
  });

  it('persiste o R/R digitado e o mostra como texto, sem reprovar ninguém, mesmo com reimportação idempotente', async () => {
    const importService = createGradebookImportService(database);
    const request = notes2025();
    await expect(importService.execute(request)).resolves.toMatchObject({ state: 'applied' });
    const resetBeforeReplay = (
      await pg.query(
        'SELECT reset_counter FROM student_portal.academic_revision WHERE academic_year=2025',
      )
    ).rows;
    await expect(importService.execute(request)).resolves.toMatchObject({ state: 'no-changes' });
    expect(
      (
        await pg.query(
          'SELECT reset_counter FROM student_portal.academic_revision WHERE academic_year=2025',
        )
      ).rows,
    ).toEqual(resetBeforeReplay);

    const pair = (
      await pg.query<{ oferta_id: number; aluno_id: number }>(`
      SELECT o.id AS oferta_id,a.id AS aluno_id
      FROM gradebook.oferta o
      JOIN gradebook.turma t ON t.id=o.turma_id
      JOIN gradebook.vinculo v ON v.turma_id=t.id AND v.ano=2025
      JOIN gradebook.aluno a ON a.id=v.aluno_id
      WHERE o.ano=2025 AND t.codigo='T25'
    `)
    ).rows[0]!;
    expect(
      (
        await pg.query(
          'SELECT rec_rr_mask,rec_nc_mask,rec1 FROM gradebook.fechamento WHERE oferta_id=$1 AND aluno_id=$2',
          [pair.oferta_id, pair.aluno_id],
        )
      ).rows,
    ).toEqual([{ rec_rr_mask: 1, rec_nc_mask: 0, rec1: null }]);

    const classId = (
      await pg.query<{ id: number }>(
        "SELECT id FROM gradebook.turma WHERE ano=2025 AND codigo='T25'",
      )
    ).rows[0]!.id;
    const performance = await createRelationalPerformanceV2(database).execute({
      transportVersion: 2,
      operation: 'matrix',
      year: 2025,
      classId,
      period: 1,
      mode: 'recovery',
      statuses: [null, 7],
    });
    // Typed in the sheet, "R/R" is how the recovery reads, and nothing else: the year is what the
    // grades give, and the student goes on before the Conselho as its recovery asks.
    expect(performance).toMatchObject({
      state: 'ready',
      operation: 'matrix',
      rows: [{ cells: [{ state: 'repeat-failure', level: 'below', valueMilli: null }] }],
    });
    if (performance.state !== 'ready' || performance.operation !== 'matrix')
      throw new Error('matrix-unavailable');
    expect(performance.rows[0]!.calculatedAnnual?.label).not.toMatch(/REPROVADO/u);

    const council = await createRelationalCouncilV3(
      database,
      '11111111-1111-4111-8111-111111111111',
    ).execute({ contractVersion: 3, operation: 'workspace', year: 2025, classId });
    if (council.state !== 'ready' || council.operation !== 'workspace')
      throw new Error('workspace-unavailable');
    expect(council.workspace.students).toHaveLength(1);
    expect(council.workspace.students[0]).toMatchObject({
      id: pair.aluno_id,
      eligibility: { code: 'recovery-pending' },
      components: [
        {
          offerId: pair.oferta_id,
          termRecoveries: [{ valueMilli: null, state: 'repeat-failure', level: 'below' }, {}, {}],
          result: 'recovery-pending',
        },
      ],
    });
  });

  it('marca as recusas que a Relação resolve, e só elas', async () => {
    const importService = createGradebookImportService(database);
    const base = notes2025();
    const offer = base.ofertas[0]!;
    const [first, second, third] = offer.trimestres;
    const absent = (term: typeof first) => ({
      ...term,
      alunos: [[2, [2_000, 2_000, 4_000], 8_000]] as const,
    });
    const waiting: GradebookNotesImportRequestV9[] = [
      { ...base, ano: 2024 },
      { ...base, ofertas: [{ ...offer, turmaCodigo: 'T99' }] },
      {
        ...base,
        ofertas: [{ ...offer, trimestres: [absent(first), absent(second), absent(third)] }],
      },
    ];
    for (const request of waiting) {
      await expect(importService.execute(request)).resolves.toMatchObject({
        state: 'blocked',
        waitsFor: 'relation',
      });
    }
    const other = await importService.execute({ ...base, ofertas: [offer, offer] });
    expect(other).toMatchObject({ state: 'blocked' });
    expect(other).not.toHaveProperty('waitsFor');
    // From 2027 on there is no Relação to wait for: the year is opened in the Configurações.
    expect(await importService.execute({ ...base, ano: 2027 })).toEqual({
      transportVersion: 9,
      state: 'blocked',
      reason: 'Crie 2027 em Configurações.',
    });
  });

  it('de 2027 em diante a primeira planilha de notas fica registrada, mesmo em branco', async () => {
    const importService = createGradebookImportService(database);
    const blank = (ano: number, turmaCodigo: string): GradebookNotesImportRequestV9 => {
      const base = notes2025();
      const offer = base.ofertas[0]!;
      const empty = (term: (typeof offer.trimestres)[number]) => ({
        ...term,
        alunos: [[1, [null, null, null], null]] as const,
      });
      const [first, second, third] = offer.trimestres;
      return {
        ...base,
        ano,
        ofertas: [
          {
            ...offer,
            turmaCodigo,
            trimestres: [empty(first), empty(second), empty(third)],
            recuperacao: null,
          },
        ],
      };
    };
    await pg.exec(`INSERT INTO gradebook.ano_letivo(ano,minimo_aprovacao,max_componentes_conselho) VALUES(2027,60000,2);
      INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES(270001,2027,'T27','TURMA TESTE 2027',6,'MATUTINO');
      INSERT INTO gradebook.aluno(id,ano,nome) VALUES(270001,2027,'ALUNO TESTE 2027');
      INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id) VALUES(2027,270001,1,270001);`);
    const send = async (ano: number, classCode: string) =>
      (await importService.execute(blank(ano, classCode))).state;
    const registered = async (ano: number) =>
      (await pg.query('SELECT id,tipo FROM gradebook.importacao WHERE ano=$1', [ano])).rows;
    expect(await gradesWorkbookReadV1(database, 2027)).toBe(false);
    expect(await send(2027, 'T27')).toBe('applied');
    expect(await gradesWorkbookReadV1(database, 2027)).toBe(true);
    // Once is enough: the same workbook again changes nothing.
    const first = await registered(2027);
    expect(first).toEqual([{ id: expect.any(Number), tipo: 2 }]);
    expect(await send(2027, 'T27')).toBe('no-changes');
    expect(await registered(2027)).toEqual(first);
    // Until 2026 only a change of a result is registered (BN-DEC-039).
    expect(await send(2026, 'T26')).toBe('applied');
    expect(await registered(2026)).toEqual([]);
  });
});
