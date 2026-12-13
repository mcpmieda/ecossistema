// @vitest-environment node
import {
  installCurrentGradebookSchemaV1,
  installResetSchemaFixtureV1,
  installReconciliationSchemaFixtureV1,
  pgliteGradebookSqlV1,
} from '../../student-portal/year-reset/schema-fixture';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createGradebookImportService } from '../../../server/gradebook/application/import/import-service';
import { createRelationalCouncilV3 } from '../../../server/gradebook/application/council/relational-council-v3';
import { createRelationalPerformanceV2 } from '../../../server/gradebook/application/read-models/performance/relational-performance-v2';
import { createPerformanceDashboardV5 } from '../../../server/gradebook/application/read-models/performance/performance-dashboard-v5';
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
        // "R/R" typed in the sheet reads blank: the regimento is calculated.
        recuperacao: [[1, null, null, null, null]],
      },
    ],
  };
}

describe('materialização multi-ano e reprovado pelo regimento', () => {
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
    ).toEqual([{ ano: 2026 }, { ano: 2025 }]);
  });

  it('calcula o regimento, produz REPROVADO PELO REGIMENTO e o deixa fora da votação do Conselho mesmo com reimportação idempotente', async () => {
    // Three trimester recoveries in the one component: a limit of 3 fails the student.
    await pg.query('UPDATE gradebook.ano_letivo SET max_recuperacoes_regimento=3 WHERE ano=2025');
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
    expect(performance).toMatchObject({
      state: 'ready',
      operation: 'matrix',
      rows: [
        {
          cells: [{ state: 'repeat-failure', level: 'below' }],
          calculatedAnnual: { label: 'REPROVADO PELO REGIMENTO' },
        },
      ],
      statistics: { consideredCells: 1, completeCells: 0 },
    });

    const dashboard = await createPerformanceDashboardV5(database).execute({
      transportVersion: 5,
      operation: 'dashboard',
      year: 2025,
      classId,
      period: 1,
      mode: 'recovery',
      statuses: [null, 7],
      lens: 'result',
      offerId: null,
    });
    expect(dashboard).toMatchObject({
      state: 'ready',
      overview: {
        students: { withBelow: 1, pending: 0 },
        groups: { withBelow: [pair.aluno_id] },
        columns: [{ below: 1, incomplete: 0 }],
      },
    });

    const council = await createRelationalCouncilV3(
      database,
      '11111111-1111-4111-8111-111111111111',
    ).execute({ contractVersion: 3, operation: 'workspace', year: 2025, classId });
    expect(council).toMatchObject({ state: 'ready', operation: 'workspace' });
    if (council.state !== 'ready' || council.operation !== 'workspace')
      throw new Error('workspace-unavailable');
    // The Conselho only takes notice of the student: on its report card, and in no count of votes.
    expect(council.workspace.summary).toEqual({
      total: 1,
      decided: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
      absence: 0,
      forInformation: 1,
    });
    expect(council.workspace.students).toHaveLength(1);
    expect(council.workspace.students[0]).toMatchObject({
      id: pair.aluno_id,
      eligibility: {
        eligible: false,
        code: 'failed-repeat',
        failedComponentCount: 1,
        regiment: { count: 3, limit: 3 },
      },
      decision: null,
      components: [
        {
          offerId: pair.oferta_id,
          termRecoveries: [{ valueMilli: null, state: 'repeat-failure', level: 'below' }, {}, {}],
          recovery: { valueMilli: null, state: 'repeat-failure', level: 'below' },
          result: 'failed-repeat',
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
  });
});
