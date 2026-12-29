// @vitest-environment node
import { createPerformanceAnalyticsV6 } from '../../../server/gradebook/application/read-models/performance/performance-analytics-v6';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  createGradebookPostgresDatabaseFromSqlV1,
  type GradebookPostgresDatabaseV1,
} from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
import { createRelationalPerformanceV2 } from '../../../server/gradebook/application/read-models/performance/relational-performance-v2';
import { createPerformanceDashboardV5 } from '../../../server/gradebook/application/read-models/performance/performance-dashboard-v5';
import { YEAR_POINTS_COLUMNS_SQL_V1 } from '../../support/school-database-v1';

let pg: PGlite;
let db: GradebookPostgresDatabaseV1;
const queries: string[] = [];
const request = {
  transportVersion: 5,
  operation: 'dashboard',
  year: 2026,
  classId: 1,
  period: 'annual',
  mode: 'regular',
  statuses: [null, 7],
  lens: 'result',
  offerId: null,
};
beforeAll(async () => {
  pg = new PGlite();
  await pg.exec(readFileSync('migrations/gradebook-simplified/0001_current_schema.sql', 'utf8'));
  await pg.exec(YEAR_POINTS_COLUMNS_SQL_V1);
  await pg.exec(readFileSync('tests/gradebook/fixtures/student-presentation-relation.sql', 'utf8'));
  // Production has had it since migration 0007 (multiyear RR); the read uses the column directly.
  await pg.exec(
    'ALTER TABLE gradebook.fechamento ADD COLUMN IF NOT EXISTS rec_rr_mask SMALLINT NOT NULL DEFAULT 0;',
  );
  await pg.exec(`
    INSERT INTO gradebook.ano_letivo VALUES (2026,60000,2);
    INSERT INTO gradebook.turma (id,ano,codigo,nome,etapa,turno) VALUES (1,2026,'A','TURMA SINTETICA',6,'M');
    INSERT INTO gradebook.professor (id,ano,nome) VALUES (1,2026,'DOCENTE SINTETICO');
    INSERT INTO gradebook.disciplina (id,ano,nome) SELECT n,2026,'COMPONENTE SINTETICO '||n FROM generate_series(1,10) n;
    INSERT INTO gradebook.oferta (id,ano,turma_id,professor_id,disciplina_id) SELECT n,2026,1,1,n FROM generate_series(1,10) n;
    INSERT INTO gradebook.aluno (id,ano,nome) SELECT n,2026,'ALUNO SINTETICO '||n FROM generate_series(1,100) n;
    INSERT INTO gradebook.vinculo (ano,turma_id,numero,aluno_id) SELECT 2026,1,n,n FROM generate_series(1,100) n;
    INSERT INTO gradebook.instrumento (id,oferta_id,trimestre,slot,maximo,descricao)
      SELECT o*100+t*25+s,o,t,s,CASE WHEN s>=11 THEN CASE WHEN t=3 THEN 2200 ELSE 1650 END ELSE CASE WHEN t=3 THEN 9000 ELSE 6750 END END,'AVALIACAO SINTETICA '||s
      FROM generate_series(1,10) a(o) CROSS JOIN generate_series(1,3) b(t) CROSS JOIN (SELECT n AS s FROM generate_series(1,20) n WHERE n<=3 OR n>=11) c;
    INSERT INTO gradebook.nota (instrumento_id,aluno_id,valor)
      SELECT i.id,a.id,CASE WHEN i.slot>=11 THEN 1200 WHEN a.id=100 AND i.slot IN(1,2) THEN 0 ELSE 6000 END
      FROM gradebook.instrumento i CROSS JOIN gradebook.aluno a;
  `);
  // Student 100 is eligible in all three terms so the worst-case payload retains 39 instruments.
  db = createGradebookPostgresDatabaseFromSqlV1({
    async unsafe() {
      throw new Error('read-outside-transaction');
    },
    async begin(operation) {
      return pg.transaction(async (tx) =>
        operation({
          async unsafe(sql, values = []) {
            queries.push(sql);
            const result = await tx.query<Record<string, unknown>>(sql, [...values]);
            return Object.assign(result.rows, { count: result.affectedRows ?? result.rows.length });
          },
        }),
      );
    },
    async end() {
      await pg.close();
    },
  });
}, 30_000);
beforeEach(() => {
  queries.length = 0;
});
afterAll(async () => {
  await db?.close();
});

it.each(['result', 'quantitative', 'qualitative', 'assessments'])(
  'keeps the complete 1,000-pair base and bounded analytical payload for %s',
  async (lens) => {
    const response = await createPerformanceDashboardV5(db).execute({
      ...request,
      lens,
      offerId: lens === 'assessments' ? 1 : null,
    });
    expect(response.state).toBe('ready');
    if (response.state !== 'ready') throw new Error('analysis-not-ready');
    const result = response.view;
    expect(result.matrix.rows).toHaveLength(100);
    expect(result.matrix.offers).toHaveLength(10);
    expect(result.rows).toHaveLength(100);
    expect(result.columns).toHaveLength(lens === 'assessments' ? 39 : 10);
    expect(result.rows.every((row) => row.values.length === result.columns.length)).toBe(true);
    expect(queries).toHaveLength(7);
    expect(queries.join('\n')).not.toMatch(
      /\b(INSERT|UPDATE|DELETE)\b|academic_entity|academic_record/u,
    );
    expect(Buffer.byteLength(JSON.stringify(response))).toBeLessThan(2_000_000);
    expect(gzipSync(JSON.stringify(response)).length).toBeLessThan(500_000);
  },
  15_000,
);
it('keeps all V6 perspectives within 1,000 pairs and 2MB', async () => {
  const value = await createPerformanceAnalyticsV6(db).execute({
    transportVersion: 6,
    operation: 'analytics',
    year: 2026,
    classId: 1,
    period: 'annual',
    includeLearning: true,
    includeStudentDimensions: true,
  });
  expect(value.state).toBe('ready');
  if (value.state !== 'ready') throw new Error('analytics-not-ready');
  expect(value.students).toHaveLength(100);
  expect(value.components).toHaveLength(10);
  expect(value.components.every((item) => item.instruments.length === 39)).toBe(true);
  expect(value.learning.students).toHaveLength(100);
  expect(queries).toHaveLength(7);
  expect(Buffer.byteLength(JSON.stringify(value))).toBeLessThan(2_000_000);
  expect(gzipSync(JSON.stringify(value)).length).toBeLessThan(500_000);
}, 15_000);

it.each([true, false])(
  'keeps normally ineligible cohorts bounded with recorded PARA=%s',
  async (recorded) => {
    await pg.exec(
      'UPDATE gradebook.nota SET valor=6000 WHERE aluno_id=100 AND instrumento_id IN(SELECT id FROM gradebook.instrumento WHERE slot IN(1,2))',
    );
    try {
      if (!recorded)
        await pg.exec(
          'DELETE FROM gradebook.nota WHERE instrumento_id IN(SELECT id FROM gradebook.instrumento WHERE slot=3)',
        );
      const count = recorded ? 39 : 36;
      const response = await createPerformanceDashboardV5(db).execute({
        ...request,
        lens: 'assessments',
        offerId: 1,
      });
      if (response.state !== 'ready') throw new Error('analysis-not-ready');
      const result = response.view;
      expect(result.matrix.rows).toHaveLength(100);
      expect(result.matrix.offers).toHaveLength(10);
      expect(result.columns).toHaveLength(count);
      expect(result.columns.some((column) => column.slot === 3)).toBe(recorded);
      expect(result.rows.every((row) => row.values.length === count)).toBe(true);
      expect(queries).toHaveLength(7);
      expect(Buffer.byteLength(JSON.stringify(response))).toBeLessThan(2_000_000);
      expect(gzipSync(JSON.stringify(response)).length).toBeLessThan(500_000);
      queries.length = 0;
      const value = await createPerformanceAnalyticsV6(db).execute({
        transportVersion: 6,
        operation: 'analytics',
        year: 2026,
        classId: 1,
        period: 'annual',
        includeLearning: true,
        includeStudentDimensions: true,
      });
      if (value.state !== 'ready') throw new Error('analytics-not-ready');
      expect(value.students).toHaveLength(100);
      expect(value.components).toHaveLength(10);
      expect(
        value.components.every(
          (item) =>
            item.instruments.length === count &&
            item.instruments.some((instrument) => instrument.slot === 3) === recorded,
        ),
      ).toBe(true);
      expect(queries).toHaveLength(7);
      expect(Buffer.byteLength(JSON.stringify(value))).toBeLessThan(2_000_000);
      expect(gzipSync(JSON.stringify(value)).length).toBeLessThan(500_000);
    } finally {
      await pg.exec(
        'UPDATE gradebook.nota SET valor=0 WHERE aluno_id=100 AND instrumento_id IN(SELECT id FROM gradebook.instrumento WHERE slot IN(1,2))',
      );
      if (!recorded)
        await pg.exec(
          'INSERT INTO gradebook.nota (instrumento_id,aluno_id,valor) SELECT i.id,a.id,6000 FROM gradebook.instrumento i CROSS JOIN gradebook.aluno a WHERE i.slot=3',
        );
    }
  },
  15_000,
);

describe('bounded complete performance matrix, with synthetic data only', () => {
  const request = {
    transportVersion: 2,
    operation: 'matrix',
    year: 2026,
    classId: 1,
    period: 1,
    mode: 'regular',
    statuses: [null, 7],
  };
  it.each([1, 2, 3, 'annual'])(
    'reads exactly 1,000 pairs in seven statements for period %s',
    async (period) => {
      const result = await createRelationalPerformanceV2(db).execute({ ...request, period });
      expect(result.state).toBe('ready');
      if (result.state !== 'ready' || result.operation !== 'matrix')
        throw new Error('matrix-not-ready');
      expect(result.rows).toHaveLength(100);
      expect(result.offers).toHaveLength(10);
      expect(result.rows.every((row) => row.cells.length === 10)).toBe(true);
      expect(result.statistics.completeCells).toBe(1000);
      expect(queries).toHaveLength(7);
      expect(queries.join('\n')).not.toMatch(
        /\b(INSERT|UPDATE|DELETE)\b|academic_entity|academic_record/u,
      );
      expect(gzipSync(JSON.stringify(result)).length).toBeLessThan(500_000);
    },
  );
  it('rejects 1,010 pairs before the fact query instead of returning a partial class', async () => {
    await pg.exec(
      "INSERT INTO gradebook.aluno (id,ano,nome) VALUES (101,2026,'LIMITE SINTETICO'); INSERT INTO gradebook.vinculo (ano,turma_id,numero,aluno_id) VALUES (2026,1,101,101)",
    );
    try {
      expect(await createRelationalPerformanceV2(db).execute(request)).toEqual({
        transportVersion: 2,
        state: 'scope-too-large',
      });
      expect(queries).toHaveLength(5);
      expect(queries.some((sql) => sql.includes('LEFT JOIN gradebook.nota'))).toBe(false);
    } finally {
      await pg.exec(
        'DELETE FROM gradebook.vinculo WHERE aluno_id=101; DELETE FROM gradebook.aluno WHERE id=101',
      );
    }
  });
});
