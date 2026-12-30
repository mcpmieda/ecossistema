// @vitest-environment node
import {
  analyticsGradeV6,
  analyticsDeltaV6,
  analyticsMeanBelowV6,
} from '../../../src/features/gradebook/performance/analytics-format-v6';
import {
  analyticsStatsV6,
  buildPerformanceAnalyticsV6,
  createPerformanceAnalyticsV6,
} from '../../../server/gradebook/application/read-models/performance/performance-analytics-v6';
import {
  performanceAnalyticsRequestSchemaV6,
  performanceAnalyticsResponseSchemaV6,
  performanceAnalyticsMatchesV6,
} from '../../../shared/gradebook-contracts/performance/performance-analytics-v6';
import {
  buildPerformanceTeacherPdfV6,
  wrapPdfTextV1,
} from '../../../src/features/gradebook/performance/performance-analytics-pdf-v6';
import { PDFDocument } from 'pdf-lib';
import {
  buildPerformanceDashboardOverviewV5,
  createPerformanceDashboardV5,
} from '../../../server/gradebook/application/read-models/performance/performance-dashboard-v5';
import {
  dashboardAnalysisV5,
  performanceDashboardMatchesV5,
  performanceDashboardRequestSchemaV5,
  performanceDashboardResponseSchemaV5,
} from '../../../shared/gradebook-contracts/performance/performance-dashboard-v5';
import { performanceAnalysisReadySchemaV3 } from '../../../shared/gradebook-contracts/performance/performance-analysis-v3';
import { readFileSync } from 'node:fs';
import { INSTRUMENT_DESCRIPTION_MAX_CHARS_V9 } from '../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';
import { gzipSync } from 'node:zlib';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  createGradebookPostgresDatabaseFromSqlV1,
  type GradebookPostgresDatabaseV1,
  type GradebookPostgresSqlV1,
} from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
import { createRelationalPerformanceV2 } from '../../../server/gradebook/application/read-models/performance/relational-performance-v2';
import { handlePerformanceRequestV1 } from '../../../server/gradebook/http/performance-routes-v1';
import {
  performanceRequestSchemaV2,
  performanceResponseSchemaV2,
  performanceResponseMatchesV2,
  type PerformanceRequestV2,
} from '../../../shared/gradebook-contracts/performance/relational-performance-v2';
import { adminSessionCookieV1, testEnv } from '../../fixtures';
import type { RuntimeEnv } from '../../../server/env';
import { YEAR_POINTS_COLUMNS_SQL_V1 } from '../../support/school-database-v1';

let pg: PGlite;
let database: GradebookPostgresDatabaseV1;
let readsFail = false;
const queries: string[] = [];
/** BN-DEC-042: complete and partial results both count in the indicators. */
const counts = (state: string) => state === 'complete' || state === 'partial';
const matrixRequest = (extra = {}): PerformanceRequestV2 => ({
  transportVersion: 2,
  operation: 'matrix',
  year: 2026,
  classId: 10,
  period: 1,
  mode: 'regular',
  statuses: [null, 1, 2, 3, 4, 5, 7],
  ...extra,
});
const service = () => createRelationalPerformanceV2(database);
const dashboardRequest = (extra: Record<string, unknown> = {}) => ({
  transportVersion: 5,
  operation: 'dashboard',
  year: 2026,
  classId: 10,
  period: 1,
  mode: 'regular',
  statuses: [null, 1, 2, 3, 4, 5, 7],
  lens: 'result',
  offerId: null,
  ...extra,
});

beforeAll(async () => {
  pg = new PGlite();
  await pg.exec(readFileSync('migrations/gradebook-simplified/0001_current_schema.sql', 'utf8'));
  await pg.exec(YEAR_POINTS_COLUMNS_SQL_V1);
  await pg.exec(readFileSync('tests/gradebook/fixtures/student-presentation-relation.sql', 'utf8'));
  await pg.exec(
    'ALTER TABLE gradebook.fechamento ADD COLUMN rec_rr_mask SMALLINT NOT NULL DEFAULT 0;',
  );
  await pg.exec(`
    INSERT INTO gradebook.ano_letivo VALUES (2026,60000,2),(2025,65000,3);
    INSERT INTO gradebook.turma (id,ano,codigo,nome,etapa,turno) VALUES
      (10,2026,'A1','TURMA SINTETICA',6,'M'),(20,2026,'B1','TURMA SINTETICA B',6,'T'),
      (30,2025,'A1','OUTRO ANO SINTETICO',6,'M'),(40,2026,'C1','SEM DEFINICAO',6,'T'),
      (50,2026,'D1','AMBIGUA',6,'T'),(60,2026,'E1','LIMITE DE TAMANHO',6,'T');
    INSERT INTO gradebook.professor (id,ano,nome) VALUES (1,2026,'DOCENTE SINTETICO'),(2,2026,'OUTRO DOCENTE SINTETICO'),(3,2025,'DOCENTE SINTETICO');
    INSERT INTO gradebook.disciplina (id,ano,nome) VALUES (1,2026,'MATEMATICA SINTETICA'),(2,2026,'PORTUGUES SINTETICO'),(3,2025,'MATEMATICA SINTETICA');
    INSERT INTO gradebook.oferta (id,ano,turma_id,professor_id,disciplina_id) VALUES
      (10,2026,10,1,1),(11,2026,10,1,2),(20,2026,20,1,1),(30,2025,30,3,3),
      (40,2026,40,1,1),(50,2026,50,1,1),(51,2026,50,2,1);
    INSERT INTO gradebook.aluno (id,ano,nome,conselho_anterior,conselho_anterior_por) SELECT n,2026,'ALUNO SINTETICO '||n,false,'11111111-1111-4111-8111-111111111111'::uuid FROM generate_series(1,10) n;
    INSERT INTO gradebook.aluno (id,ano,nome) VALUES (99,2025,'ALUNO SINTETICO 1'),(40,2026,'SEM DEFINICAO SINTETICO');
    INSERT INTO gradebook.vinculo SELECT 2026,10,n,n,CASE WHEN n=6 THEN 2 WHEN n=7 THEN 4 ELSE NULL END,NULL FROM generate_series(1,8) n;
    INSERT INTO gradebook.vinculo VALUES (2026,10,9,9,6,20),(2026,20,1,9,7,10),(2025,30,1,99,NULL,NULL),(2026,40,1,40,NULL,NULL);
    INSERT INTO gradebook.aluno (id,ano,nome) SELECT 1000+n,2026,'POPULACAO SINTETICA '||n FROM generate_series(1,151) n;
    INSERT INTO gradebook.vinculo SELECT 2026,60,n,1000+n,NULL,NULL FROM generate_series(1,151) n;
    INSERT INTO gradebook.instrumento (id,oferta_id,trimestre,slot,maximo,descricao)
      SELECT o*100+t*20+s,o,t,s,CASE WHEN s=11 THEN CASE WHEN t=3 THEN 22000 ELSE 16500 END ELSE CASE WHEN t=3 THEN 9000 ELSE 6750 END END,'AVALIACAO SINTETICA'
      FROM (VALUES (10),(11)) a(o) CROSS JOIN generate_series(1,3) b(t) CROSS JOIN (VALUES (1),(2),(11)) c(s);
    INSERT INTO gradebook.nota (instrumento_id,aluno_id,valor)
      SELECT i.id,a,CASE WHEN a=2 THEN 0 WHEN a=3 THEN 1000 WHEN a=4 THEN CASE WHEN slot=11 THEN 6000 ELSE 4000 END WHEN a=8 THEN 20000 ELSE CASE WHEN slot=11 THEN 12000 ELSE 6000 END END
      FROM gradebook.instrumento i CROSS JOIN generate_series(1,8) a WHERE a<>5 AND NOT(a=3 AND i.slot=2);
    INSERT INTO gradebook.fechamento (oferta_id,aluno_id,am1_fonte,am2_fonte,am3_fonte,rec1,rec2,rec3,rec_nc_mask,u_fonte)
      SELECT o,1,24000,24000,24000,NULL,NULL,NULL,0,72000 FROM (VALUES(10),(11)) a(o);
    INSERT INTO gradebook.fechamento (oferta_id,aluno_id,rec1,rec2,rec3,rec_nc_mask,u_fonte) VALUES
      (10,2,18000,18000,24000,0,60000),(11,2,18000,18000,24000,0,60000),
      (10,4,NULL,18000,24000,1,NULL),(11,4,NULL,NULL,NULL,0,NULL);
    INSERT INTO gradebook.conselho_decisao (aluno_id,decisao,justificativa,registrado_por)
      VALUES (4,1,'DECISAO SINTETICA','11111111-1111-4111-8111-111111111111');
  `);
  const sql: GradebookPostgresSqlV1 = {
    async unsafe() {
      throw new Error('read-outside-transaction');
    },
    async begin(operation) {
      return pg.transaction(async (tx) =>
        operation({
          async unsafe(query, values = []) {
            queries.push(query);
            if (readsFail && query.startsWith('SELECT'))
              throw new Error('synthetic-private-failure');
            const result = await tx.query<Record<string, unknown>>(query, [...values]);
            if (query.startsWith('SET TRANSACTION'))
              expect(
                (
                  await tx.query(
                    "SELECT current_setting('transaction_read_only') AS r,current_setting('transaction_isolation') AS i",
                  )
                ).rows,
              ).toEqual([{ r: 'on', i: 'repeatable read' }]);
            return Object.assign(result.rows, { count: result.affectedRows ?? result.rows.length });
          },
        }),
      );
    },
    async end() {
      await pg.close();
    },
  };
  database = createGradebookPostgresDatabaseFromSqlV1(sql);
}, 30_000);
afterAll(async () => {
  await database?.close();
});
beforeEach(() => {
  queries.length = 0;
  readsFail = false;
});

async function matrix(extra = {}) {
  const response = await service().execute(matrixRequest(extra));
  if (response.state !== 'ready' || response.operation !== 'matrix')
    throw new Error(JSON.stringify(response));
  return response;
}
async function http(
  body: unknown,
  role: 'ADMINISTRADOR' | 'PROFESSOR' | null = 'ADMINISTRADOR',
  overrides: Partial<RuntimeEnv> = {},
) {
  const headers = new Headers({
    Origin: testEnv.OFFICIAL_ORIGIN,
    'Content-Type': 'application/json',
  });
  if (role)
    headers.set(
      'Cookie',
      await adminSessionCookieV1({
        oid: '11111111-1111-4111-8111-111111111111',
        name: 'Synthetic',
        username: 'synthetic@example.test',
        roles: [role],
      }),
    );
  const response = await handlePerformanceRequestV1(
    new Request(`${testEnv.OFFICIAL_ORIGIN}/api/gradebook/performance`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    }),
    {
      ...testEnv,
      RUNTIME_ENVIRONMENT: 'local',
      GRADEBOOK_STORAGE_PROVIDER: 'postgres',
      GRADEBOOK_DATABASE: database,
      ...overrides,
    },
  );
  if (!response) throw new Error('route-not-found');
  return response;
}

describe('relational performance V2 on the complete PostgreSQL baseline', () => {
  it('reads the shared presentation name without changing the imported Relação name', async () => {
    await pg.exec(`CREATE OR REPLACE VIEW gradebook.student_presentation_v1 AS
      SELECT id AS student_id,ano AS academic_year,
      CASE WHEN id=1 AND ano=2026 THEN 'NOME CONFIGURADO SINTETICO' ELSE nome END AS name
      FROM gradebook.aluno`);
    try {
      const response = await matrix();
      expect(response.rows.find((row) => row.student.id === 1)?.student.name).toBe(
        'NOME CONFIGURADO SINTETICO',
      );
      expect((await pg.query('SELECT nome FROM gradebook.aluno WHERE id=1')).rows).toEqual([
        { nome: 'ALUNO SINTETICO 1' },
      ]);
      expect(
        queries.filter((sql) => sql.includes('gradebook.student_presentation_v1')),
      ).toHaveLength(1);
    } finally {
      await pg.exec(`CREATE OR REPLACE VIEW gradebook.student_presentation_v1 AS
        SELECT id AS student_id,ano AS academic_year,nome AS name FROM gradebook.aluno`);
    }
  });
  it('reads one repeatable read snapshot without N+1, old relations or writes', async () => {
    const result = await matrix();
    expect(queries).toHaveLength(7);
    expect(queries.join('\n')).not.toMatch(
      /\b(INSERT|UPDATE|DELETE)\b|academic_record|academic_entity/u,
    );
    expect(result.rows).toHaveLength(8);
    expect(result.offers).toHaveLength(2);
    expect(result).toMatchObject({
      authority: 'calculated-preview',
      statistics: { classRows: 8, visibleRows: 8 },
    });
    expect(performanceResponseSchemaV2.safeParse(result).success).toBe(true);
    expect(gzipSync(JSON.stringify(result)).length).toBeLessThan(500_000);
  });
  it('keeps zero, partial, missing, N/C and the imported reference distinct', async () => {
    const result = await matrix();
    const at = (id: number) => result.rows.find((r) => r.student.id === id)!.cells[0]!;
    expect(at(1)).toMatchObject({
      valueMilli: 24000,
      state: 'complete',
      sourceReferenceMilli: 24000,
      sourceComparison: 'match',
    });
    expect(at(2)).toMatchObject({ valueMilli: 0, state: 'complete', level: 'below' });
    // A result with a blank instrument is still compared with the imported AM.
    expect(at(3)).toMatchObject({ state: 'partial', level: 'below' });
    expect(at(3).sourceComparison).toBe(
      at(3).sourceReferenceMilli === null
        ? 'unavailable'
        : at(3).valueMilli === at(3).sourceReferenceMilli
          ? 'match'
          : 'mismatch',
    );
    // Nothing recorded reads as not done: zero, marked partial.
    expect(at(5)).toMatchObject({ valueMilli: 0, state: 'partial', level: 'below' });
    const recovery = await matrix({ mode: 'recovery' });
    expect(recovery.rows.map((r) => r.student.id)).toEqual([2, 3, 4, 5]);
    const noShow = recovery.rows.find((r) => r.student.id === 4)!;
    expect(noShow.cells[0]).toMatchObject({ valueMilli: null, state: 'no-show' });
    expect(noShow.cells[1]).toMatchObject({ state: 'recovery-pending' });
  });
  it('does not promote statuses and ignores a decision while the student is not at the Council', async () => {
    const result = await matrix({ period: 'annual' });
    expect(result.rows.find((r) => r.student.id === 6)).toMatchObject({
      student: { indicatorEligible: false },
      calculatedAnnual: { state: 'no-result', label: null },
    });
    expect(result.rows.find((r) => r.student.id === 7)).toMatchObject({
      student: { indicatorEligible: false },
      calculatedAnnual: { label: 'TRANSFERIDO' },
    });
    // One N/C fails the year, with another component's recovery still to come (BN-DEC-099).
    expect(result.rows.find((r) => r.student.id === 4)).toMatchObject({
      calculatedAnnual: { state: 'final', label: 'REPROVADO POR NÃO COMPARECIMENTO' },
      formalCouncilDecision: null,
    });
  });
  it.each([1, 2, 3, 'annual'])('keeps period %s in the returned request scope', async (period) => {
    expect(await matrix({ period })).toMatchObject({ period, mode: 'regular' });
  });
  it('returns current movement at the new class only and excludes the historical position', async () => {
    expect((await matrix()).rows.some((r) => r.student.id === 9)).toBe(false);
    expect((await matrix({ classId: 20 })).rows[0]!.student).toMatchObject({
      id: 9,
      status: 7,
      indicatorEligible: true,
    });
  });
  it('does not invent a successful result from missing offer definitions', async () => {
    const result = await matrix({ classId: 40 });
    expect(result.rows[0]).toMatchObject({
      calculatedAnnual: null,
      cells: [{ valueMilli: null, state: 'unavailable' }],
    });
  });
  it('rejects ambiguous offerings instead of merging two teachers by subject', async () => {
    expect(await service().execute(matrixRequest({ classId: 50 }))).toEqual({
      transportVersion: 2,
      state: 'ambiguous-offers',
    });
  });
  it('rejects a scope beyond the row limit instead of truncating silently', async () => {
    expect(await service().execute(matrixRequest({ classId: 60 }))).toEqual({
      transportVersion: 2,
      state: 'scope-too-large',
    });
  });
  it('gives one student every trimester in full when asked, with the assessments named', async () => {
    const request: PerformanceRequestV2 = {
      transportVersion: 2,
      operation: 'student-detail',
      year: 2026,
      classId: 10,
      period: 'annual',
      mode: 'regular',
      studentId: 2,
      detail: true,
    };
    const result = await service().execute(request);
    expect(performanceResponseMatchesV2(request, result)).toBe(true);
    if (result.state !== 'ready' || result.operation !== 'student-detail') throw new Error('ready');
    expect(result.trajectory.length).toBeGreaterThan(0);
    for (const offer of result.trajectory) {
      expect(offer.detail?.map((term) => term.term)).toEqual([1, 2, 3]);
      // Each assessment by the name its teacher gave it, never a default one.
      for (const term of offer.detail ?? []) {
        expect(term.instruments.length).toBeGreaterThan(0);
        for (const item of term.instruments) expect(item.label).toBe('AVALIACAO SINTETICA');
      }
    }
    // Without the option, the reading stays as it was.
    const plain = await service().execute({ ...request, detail: undefined });
    if (plain.state !== 'ready' || plain.operation !== 'student-detail') throw new Error('ready');
    expect(plain.trajectory.every((offer) => offer.detail === undefined)).toBe(true);
  });
  it('gives a special student every grade in blue and no recovery (BN-DEC-095)', async () => {
    const request: PerformanceRequestV2 = {
      transportVersion: 2,
      operation: 'student-detail',
      year: 2026,
      classId: 10,
      period: 'annual',
      mode: 'regular',
      studentId: 3,
      recovery: true,
    };
    const read = async () => {
      const result = await service().execute(request);
      if (result.state !== 'ready' || result.operation !== 'student-detail')
        throw new Error('ready');
      const marks = result.trajectory.flatMap((offer) => offer.terms).concat(result.row.cells);
      return {
        result,
        levels: new Set(marks.filter((cell) => cell.valueMilli !== null).map((cell) => cell.level)),
        recovery: result.trajectory.flatMap((offer) => [
          ...offer.recovery!.terms,
          offer.recovery!.total,
        ]),
      };
    };
    // Low grades in the class: below the minimum, with recoveries to take.
    const regular = await read();
    expect(regular.levels.has('below')).toBe(true);
    expect(regular.recovery.some((cell) => cell.recoveryApplicable === true)).toBe(true);
    await pg.exec('UPDATE gradebook.vinculo SET situacao=1 WHERE aluno_id=3');
    try {
      const special = await read();
      expect([...special.levels]).toEqual(['at-or-above']);
      expect(new Set(special.recovery.map((cell) => cell.state))).toEqual(
        new Set(['not-applicable']),
      );
      expect(special.result.row.calculatedAnnual?.label).toBe('APROVADO');
    } finally {
      await pg.exec('UPDATE gradebook.vinculo SET situacao=NULL WHERE aluno_id=3');
    }
  });
  it('gives each component its recovery by trimester and its total after it when asked', async () => {
    const request: PerformanceRequestV2 = {
      transportVersion: 2,
      operation: 'student-detail',
      year: 2026,
      classId: 10,
      period: 'annual',
      mode: 'regular',
      studentId: 2,
      recovery: true,
    };
    const result = await service().execute(request);
    expect(performanceResponseMatchesV2(request, result)).toBe(true);
    if (result.state !== 'ready' || result.operation !== 'student-detail') throw new Error('ready');
    const offer = result.trajectory[0]!;
    // The same recovery a component's breakdown gives for each trimester.
    const breakdown = await service().execute({
      transportVersion: 2,
      operation: 'cell-detail',
      year: 2026,
      classId: 10,
      period: 'annual',
      mode: 'regular',
      studentId: 2,
      offerId: offer.offerId,
    });
    if (breakdown.state !== 'ready' || breakdown.operation !== 'cell-detail')
      throw new Error('ready');
    expect(offer.recovery?.terms).toEqual(breakdown.terms.map((term) => term.recovery));
    expect(offer.recovery?.total.offerId).toBe(offer.offerId);
    // Not asked, it does not come; and a reading that brings it unasked is refused.
    const plain = await service().execute({ ...request, recovery: undefined });
    if (plain.state !== 'ready' || plain.operation !== 'student-detail') throw new Error('ready');
    expect(plain.trajectory.every((item) => item.recovery === undefined)).toBe(true);
    expect(performanceResponseMatchesV2({ ...request, recovery: undefined }, result)).toBe(false);
    expect(performanceResponseMatchesV2(request, plain)).toBe(false);
  });
  it("gives a year's total the total after its recovery, once it is whole, when asked", async () => {
    // Every trimester of student 3 went to recovery; in component 10 all three have come.
    await pg.exec(
      `INSERT INTO gradebook.fechamento (oferta_id,aluno_id,rec1,rec2,rec3,rec_nc_mask)
      VALUES (10,3,15000,15000,15000,0)`,
    );
    try {
      const cells = async (extra: object) =>
        (await matrix({ period: 'annual', ...extra })).rows.find((row) => row.student.id === 3)!
          .cells;
      const asked = await cells({ recovered: true });
      const after = await cells({ mode: 'recovery' });
      // The total after the recovery is the recovery's own cell of the year, where it is whole.
      expect(after[0]).toMatchObject({ state: 'complete' });
      expect(asked[0]!.recovered).toEqual({
        valueMilli: after[0]!.valueMilli,
        level: after[0]!.level,
      });
      // The total before it stays as it was, and a recovery still to come gives none.
      expect(asked[0]).toMatchObject((await cells({}))[0]!);
      expect(after[1]).toMatchObject({ state: 'recovery-pending' });
      expect(asked[1]!.recovered).toBeUndefined();
      // Not asked, it does not come; a trimester has none; one that brings it unasked is refused.
      expect((await cells({})).every((cell) => cell.recovered === undefined)).toBe(true);
      expect((await cells({ period: 1, recovered: true })).every((cell) => !cell.recovered)).toBe(
        true,
      );
      const request = matrixRequest({ period: 'annual', recovered: true });
      const response = await service().execute(request);
      expect(performanceResponseMatchesV2(request, response)).toBe(true);
      expect(performanceResponseMatchesV2(matrixRequest({ period: 'annual' }), response)).toBe(
        false,
      );
    } finally {
      await pg.exec('DELETE FROM gradebook.fechamento WHERE oferta_id=10 AND aluno_id=3');
    }
  });

  it("raises a year's total to the minimum where the Conselho approved the student, when asked", async () => {
    // Student 3 is in recovery, so a decision of the Conselho is in force for them.
    await pg.exec(
      `INSERT INTO gradebook.conselho_decisao (aluno_id,decisao,justificativa,registrado_por)
      VALUES (3,1,'DECISAO SINTETICA','11111111-1111-4111-8111-111111111111')`,
    );
    try {
      const rows = async (extra: object) => (await matrix({ period: 'annual', ...extra })).rows;
      const asked = await rows({ councilTotal: true });
      const approved = asked.find((row) => row.student.id === 3)!;
      expect(approved.formalCouncilDecision?.code).toBe(1);
      // The total the marks made stays; beside it, the minimum the Conselho raised it to.
      expect(approved.cells.map((cell) => [cell.valueMilli, cell.councilTotalMilli])).toEqual([
        [6000, 60000],
        [6000, 60000],
      ]);
      // An approval recorded for who missed the recovery (N/C) is not in force: nothing is raised;
      // nor is a total already at the minimum, a trimester, or anything not asked for.
      const others = asked.filter((row) => row.student.id !== 3).flatMap((row) => row.cells);
      expect(others.every((cell) => cell.councilTotalMilli === undefined)).toBe(true);
      expect(asked.find((row) => row.student.id === 4)!.formalCouncilDecision).toBeNull();
      const none = [...(await rows({})), ...(await rows({ period: 1, councilTotal: true }))];
      expect(
        none.flatMap((row) => row.cells).every((cell) => cell.councilTotalMilli === undefined),
      ).toBe(true);
      const request = matrixRequest({ period: 'annual', councilTotal: true });
      const response = await service().execute(request);
      expect(performanceResponseMatchesV2(request, response)).toBe(true);
      expect(performanceResponseMatchesV2(matrixRequest({ period: 'annual' }), response)).toBe(
        false,
      );
      // A component's breakdown: its total before the recoveries and what the Conselho made of it,
      // only for the window that asks for them.
      const detail = {
        transportVersion: 2,
        operation: 'cell-detail',
        year: 2026,
        classId: 10,
        period: 'annual',
        mode: 'regular',
        studentId: 3,
        offerId: 10,
        wholeYear: true,
      } as const;
      const whole = await service().execute({ ...detail, yearTotals: true });
      if (whole.state !== 'ready' || whole.operation !== 'cell-detail') throw new Error('ready');
      expect(whole.yearTotal).toMatchObject({ valueMilli: 6000, level: 'below' });
      expect(whole.yearTotal?.councilTotalMilli).toBeUndefined();
      expect(whole.councilTotalMilli).toBe(60000);
      expect(performanceResponseMatchesV2({ ...detail, yearTotals: true }, whole)).toBe(true);
      expect(performanceResponseMatchesV2(detail, whole)).toBe(false);
      const plain = await service().execute(detail);
      if (plain.state !== 'ready' || plain.operation !== 'cell-detail') throw new Error('ready');
      expect(plain.yearTotal).toBeUndefined();
      expect(plain.councilTotalMilli).toBeUndefined();
    } finally {
      await pg.exec('DELETE FROM gradebook.conselho_decisao WHERE aluno_id=3');
    }
  });

  it('gives a total still waiting for recoveries as it stands, once one has come, when asked', async () => {
    // Every trimester of student 3 went to recovery; only the 1º's has come, in component 10.
    await pg.exec(
      'INSERT INTO gradebook.fechamento (oferta_id,aluno_id,rec1,rec_nc_mask) VALUES (10,3,15000,0)',
    );
    try {
      const totals = async (provisional?: true) =>
        (await matrix({ mode: 'recovery', period: 'annual', provisional })).rows.find(
          (row) => row.student.id === 3,
        )!.cells;
      const [started, waiting] = await totals(true);
      expect(started).toMatchObject({
        state: 'recovery-pending',
        valueMilli: null,
        provisional: { valueMilli: 15000, level: 'below' },
      });
      // Nothing of its recoveries has come yet: no total to show.
      expect(waiting).toMatchObject({ state: 'recovery-pending' });
      expect(waiting!.provisional).toBeUndefined();
      expect((await totals()).every((cell) => cell.provisional === undefined)).toBe(true);

      const scope = {
        transportVersion: 2,
        year: 2026,
        classId: 10,
        period: 'annual',
        mode: 'regular',
        studentId: 3,
        provisional: true,
      } as const;
      const year = await service().execute({
        ...scope,
        operation: 'student-detail',
        recovery: true,
      });
      if (year.state !== 'ready' || year.operation !== 'student-detail') throw new Error('ready');
      expect(year.trajectory[0]!.recovery!.total).toEqual(started);
      // The component's year in its window: asked with `wholeYear`.
      const { provisional: _asked, ...cell } = scope;
      const breakdown = {
        ...cell,
        operation: 'cell-detail',
        offerId: 10,
        wholeYear: true,
      } as const;
      const component = await service().execute(breakdown);
      expect(performanceResponseMatchesV2(breakdown, component)).toBe(true);
      if (component.state !== 'ready' || component.operation !== 'cell-detail')
        throw new Error('ready');
      expect(component.recoveryTotal).toEqual(started);
      // Not asked, the total does not come; and one that brings it unasked is refused.
      const plain = { ...cell, operation: 'cell-detail', offerId: 10 } as const;
      const before = await service().execute(plain);
      if (before.state !== 'ready' || before.operation !== 'cell-detail') throw new Error('ready');
      expect(before.recoveryTotal).toBeUndefined();
      expect(performanceResponseMatchesV2(plain, component)).toBe(false);
    } finally {
      await pg.exec('DELETE FROM gradebook.fechamento WHERE oferta_id=10 AND aluno_id=3');
    }
  });
  it('says of an N/C total whether a recovery is still to come, when asked', async () => {
    // Every trimester of student 3 went to recovery: N/C in the 1º, the others still blank.
    await pg.exec(
      'INSERT INTO gradebook.fechamento (oferta_id,aluno_id,rec_nc_mask) VALUES (10,3,1)',
    );
    try {
      const total = async (extra = {}) =>
        (await matrix({ mode: 'recovery', period: 'annual', ...extra })).rows.find(
          (row) => row.student.id === 3,
        )!.cells[0]!;
      expect(await total({ noShowPending: true })).toMatchObject({
        state: 'no-show',
        noShowPending: true,
      });
      // Not asked, it does not come; and a reading that brings it unasked is refused.
      expect((await total()).noShowPending).toBeUndefined();
      const asked = matrixRequest({ mode: 'recovery', period: 'annual', noShowPending: true });
      const reading = await service().execute(asked);
      expect(performanceResponseMatchesV2(asked, reading)).toBe(true);
      expect(
        performanceResponseMatchesV2(
          matrixRequest({ mode: 'recovery', period: 'annual' }),
          reading,
        ),
      ).toBe(false);
      // The component's year in its window says the same.
      const breakdown = {
        transportVersion: 2,
        year: 2026,
        classId: 10,
        period: 'annual',
        mode: 'regular',
        studentId: 3,
        operation: 'cell-detail',
        offerId: 10,
        wholeYear: true,
        noShowPending: true,
      } as const;
      const component = await service().execute(breakdown);
      expect(performanceResponseMatchesV2(breakdown, component)).toBe(true);
      expect(component).toMatchObject({ recoveryTotal: { state: 'no-show', noShowPending: true } });
      // N/C in every trimester: nothing is to come.
      await pg.exec(
        'UPDATE gradebook.fechamento SET rec_nc_mask=7 WHERE oferta_id=10 AND aluno_id=3',
      );
      expect(await total({ noShowPending: true })).toMatchObject({ state: 'no-show' });
      expect((await total({ noShowPending: true })).noShowPending).toBeUndefined();
    } finally {
      await pg.exec('DELETE FROM gradebook.fechamento WHERE oferta_id=10 AND aluno_id=3');
    }
  });

  it('loads only the requested student in a cell detail, every component for the regimento', async () => {
    const request: PerformanceRequestV2 = {
      transportVersion: 2,
      operation: 'cell-detail',
      year: 2026,
      classId: 10,
      period: 1,
      mode: 'regular',
      studentId: 2,
      offerId: 10,
    };
    const result = await service().execute(request);
    expect(result).toMatchObject({
      operation: 'cell-detail',
      student: { id: 2 },
      offer: { id: 10 },
    });
    expect(performanceResponseMatchesV2(request, result)).toBe(true);
    expect(queries).toHaveLength(7);
    expect(queries[5]).toContain('AND v.aluno_id=');
    // Only the component asked for names its assessments.
    expect(queries[5]).toContain('CASE WHEN o.id=');
  });

  it("gives a component's breakdown the regimento the student's whole year has", async () => {
    // Every trimester of both components below 60%: six recoveries, the limit is four.
    await pg.exec(
      'ALTER TABLE gradebook.ano_letivo ADD COLUMN IF NOT EXISTS max_recuperacoes_regimento integer; UPDATE gradebook.ano_letivo SET max_recuperacoes_regimento=4 WHERE ano=2026;',
    );
    try {
      const scope = { transportVersion: 2, year: 2026, classId: 10, mode: 'regular' } as const;
      const year = await service().execute({
        ...scope,
        operation: 'student-detail',
        period: 'annual',
        studentId: 3,
        recovery: true,
      });
      if (year.state !== 'ready' || year.operation !== 'student-detail') throw new Error('ready');
      expect(year.row.calculatedAnnual?.label).toBe('REPROVADO PELO REGIMENTO');
      for (const offering of year.trajectory) {
        const breakdown = await service().execute({
          ...scope,
          operation: 'cell-detail',
          period: 1,
          studentId: 3,
          offerId: offering.offerId,
        });
        if (breakdown.state !== 'ready' || breakdown.operation !== 'cell-detail')
          throw new Error('ready');
        // No recovery for whom the regimento failed: the same in the breakdown as in the year.
        expect(breakdown.terms.map((term) => term.recovery)).toEqual(offering.recovery?.terms);
        expect(breakdown.terms.map((term) => term.recovery.state)).toEqual([
          'not-applicable',
          'not-applicable',
          'not-applicable',
        ]);
      }
    } finally {
      await pg.exec('UPDATE gradebook.ano_letivo SET max_recuperacoes_regimento=NULL;');
    }
  });
  it('shows the quantitative AV1 + AV2 maximum for the parallel exam', async () => {
    await pg.exec(
      "INSERT INTO gradebook.instrumento (id,oferta_id,trimestre,slot,maximo,descricao) VALUES (9901,10,1,3,NULL,'PARALELA SINTETICA')",
    );
    try {
      const result = await service().execute({
        transportVersion: 2,
        operation: 'cell-detail',
        year: 2026,
        classId: 10,
        period: 1,
        mode: 'regular',
        studentId: 2,
        offerId: 10,
      });
      if (result.state !== 'ready' || result.operation !== 'cell-detail')
        throw new Error(JSON.stringify(result));
      expect(result.terms[0].instruments.find((instrument) => instrument.slot === 3)).toMatchObject(
        {
          slot: 3,
          maximumMilli: 13_500,
        },
      );
    } finally {
      await pg.exec('DELETE FROM gradebook.instrumento WHERE id=9901');
    }
  });
  it('keeps the longest activity description the import accepts in a cell detail', async () => {
    const description = 'D'.repeat(INSTRUMENT_DESCRIPTION_MAX_CHARS_V9);
    await pg.exec(
      `INSERT INTO gradebook.instrumento (id,oferta_id,trimestre,slot,maximo,descricao) VALUES (9902,10,1,12,1000,'${description}')`,
    );
    try {
      const result = await service().execute({
        transportVersion: 2,
        operation: 'cell-detail',
        year: 2026,
        classId: 10,
        period: 1,
        mode: 'regular',
        studentId: 2,
        offerId: 10,
      });
      if (result.state !== 'ready' || result.operation !== 'cell-detail')
        throw new Error(JSON.stringify(result));
      expect(result.terms[0].instruments.find((instrument) => instrument.slot === 12)?.label).toBe(
        description,
      );
    } finally {
      await pg.exec('DELETE FROM gradebook.instrumento WHERE id=9902');
    }
  });
  it('loads the student trajectory without a matrix for other students', async () => {
    const result = await service().execute({
      transportVersion: 2,
      operation: 'student-detail',
      year: 2026,
      classId: 10,
      period: 3,
      mode: 'regular',
      studentId: 1,
    });
    expect(result).toMatchObject({
      operation: 'student-detail',
      row: { student: { id: 1 } },
      trajectory: [{ offerId: 10 }, { offerId: 11 }],
    });
    expect(queries).toHaveLength(7);
  });
  it.each([
    { year: 2025, classId: 10 },
    { year: 2027, classId: 10 },
  ])('keeps class identities isolated inside any valid year %j', async (extra) => {
    expect(await service().execute(matrixRequest(extra))).toEqual({
      transportVersion: 2,
      state: 'not-found',
    });
    expect(queries.length).toBeGreaterThan(0);
  });
  it('does not disclose whether a class exists outside the requested 2026 scope', async () => {
    expect(await service().execute(matrixRequest({ classId: 999 }))).toEqual({
      transportVersion: 2,
      state: 'not-found',
    });
  });
  it('pages registered classes without inventing a selected year', async () => {
    const request = {
      transportVersion: 2,
      operation: 'classes',
      year: 2026,
      offset: 0,
      limit: 2,
    } as const;
    const result = await service().execute(request);
    expect(result).toMatchObject({ classes: [{ id: 10 }, { id: 20 }], nextOffset: 2 });
    expect(performanceResponseMatchesV2(request, result)).toBe(true);
    expect(queries).toHaveLength(3);
  });
  it.each([
    { statuses: [] },
    { statuses: [null, null] },
    { statuses: [6] },
    { classId: '1 OR 1=1' },
    { mode: 'automatic' },
    { extra: true },
  ])('rejects invalid or unknown input before SQL %j', async (extra) => {
    expect(performanceRequestSchemaV2.safeParse(matrixRequest(extra)).success).toBe(false);
    expect(await service().execute(matrixRequest(extra))).toEqual({
      transportVersion: 2,
      state: 'invalid-request',
    });
    expect(queries).toHaveLength(0);
  });
  it('serves V2 through the real HTTP authorization boundary with no-store', async () => {
    const response = await http(matrixRequest());
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('no-store');
    expect(await response.json()).toMatchObject({
      transportVersion: 2,
      authority: 'calculated-preview',
      operation: 'matrix',
    });
  });
  it.each([null, 'PROFESSOR'] as const)(
    'denies unauthenticated or unauthorized role %s without reads',
    async (role) => {
      const response = await http(matrixRequest(), role);
      expect([401, 403]).toContain(response.status);
      expect(queries).toHaveLength(0);
    },
  );
  it('keeps database failures opaque and never converts them to an empty success', async () => {
    readsFail = true;
    const response = await http(matrixRequest());
    expect(response.status).toBe(503);
    const body = await response.text();
    expect(body).not.toContain('synthetic-private-failure');
    expect(body).toContain('unavailable');
  });
});

async function analysis(extra = {}) {
  const result = await createPerformanceDashboardV5(database).execute(dashboardRequest(extra));
  if (result.state !== 'ready') throw new Error(JSON.stringify(result));
  return dashboardAnalysisV5(result);
}
describe('analytical lenses V3 preserve V2 facts and one read snapshot', () => {
  it.each(['result', 'quantitative', 'qualitative'])(
    'reads %s without extra SQL or a second academic engine',
    async (lens) => {
      const result = await analysis({ lens });
      expect(queries).toHaveLength(7);
      expect(queries.join('\n')).not.toMatch(
        /\b(INSERT|UPDATE|DELETE)\b|academic_record|academic_entity/u,
      );
      expect(result.matrix.rows).toHaveLength(8);
      expect(result.columns).toHaveLength(2);
      expect(result.rows.every((row) => row.values.length === 2)).toBe(true);
      expect(result.matrix.authority).toBe('calculated-preview');
      expect(gzipSync(JSON.stringify(result)).length).toBeLessThan(500_000);
      expect(performanceAnalysisReadySchemaV3.safeParse(result).success).toBe(true);
    },
  );
  it('retains numeric zero, counts blank and partial results, and excludes noneligible students', async () => {
    const result = await analysis({ lens: 'quantitative' });
    const at = (id: number) => result.rows.find((r) => r.studentId === id)!.values[0]!;
    expect(at(2)).toMatchObject({ valueMilli: 0, percent: 0, bucket: 'below', state: 'complete' });
    expect(at(3)).toMatchObject({ state: 'partial', bucket: 'below' });
    expect(at(5)).toMatchObject({ valueMilli: 0, percent: 0, state: 'partial', bucket: 'below' });
    expect(at(6).bucket).toBe('excluded');
    expect(at(7).bucket).toBe('excluded');
    expect(at(8).percent).toBeGreaterThan(100);
    const summary = result.columns[0]!.summary;
    expect(summary.considered).toBe(6);
    expect(summary.scaled).toBe(6);
    expect(summary.groups.incomplete).toEqual([]);
    expect(summary.meanPercent).toBeCloseTo(
      ((12000 / 13500 + 0 + 8000 / 13500 + 40000 / 13500 + 1000 / 13500 + 0) * 100) / 6,
    );
    expect(summary.medianPercent).toBeCloseTo((1000 / 13500 + 8000 / 13500) * 50);
  });
  it('classifies a numeric partial result at 60% and reads absence as not done', async () => {
    const result = await analysis({ lens: 'result', period: 1 });
    const at = (id: number) => result.rows.find((row) => row.studentId === id)!.values[0]!;
    expect(at(3)).toMatchObject({
      state: 'partial',
      valueMilli: 2000,
      maximumMilli: 30000,
      bucket: 'below',
    });
    expect(at(3).percent).toBeCloseTo((2000 / 30000) * 100);
    expect(at(5)).toMatchObject({ state: 'partial', valueMilli: 0, percent: 0, bucket: 'below' });
    const third = await analysis({ lens: 'result', period: 3 });
    expect(third.rows.find((row) => row.studentId === 1)!.values[0]).toMatchObject({
      valueMilli: 24000,
      maximumMilli: 40000,
      percent: 60,
      bucket: 'above',
    });
  });
  it.each([1, 2, 3, 'annual'])(
    'uses actual qualitative maxima in period %s, not a fabricated concept',
    async (period) => {
      const result = await analysis({ lens: 'qualitative', period });
      const first = result.rows[0]!.values[0]!;
      expect(first.valueMilli).toBe(period === 'annual' ? 36000 : 12000);
      expect(first.maximumMilli).toBe(period === 'annual' ? 55000 : period === 3 ? 22000 : 16500);
    },
  );
  it('does not assign a percentage to a complete reading whose maximum is unknown', async () => {
    await pg.exec(
      'UPDATE gradebook.instrumento SET maximo=NULL WHERE oferta_id=10 AND trimestre=1 AND slot=11',
    );
    try {
      const result = await analysis({ lens: 'qualitative' });
      expect(result.rows[0]!.values[0]).toMatchObject({
        state: 'complete',
        valueMilli: 12000,
        maximumMilli: null,
        percent: null,
        bucket: 'unscaled',
      });
      expect(result.columns[0]!.summary.meanPercent).toBeNull();
      expect(result.columns[0]!.summary.groups.unscaled).toContain(1);
    } finally {
      await pg.exec(
        'UPDATE gradebook.instrumento SET maximo=16500 WHERE oferta_id=10 AND trimestre=1 AND slot=11',
      );
    }
  });
  it('loads descriptions only for the explicitly selected component and preserves order', async () => {
    const result = await analysis({ lens: 'assessments', offerId: 10, period: 'annual' });
    expect(queries).toHaveLength(7);
    expect(queries[5]).toContain('CASE WHEN o.id=');
    expect(result.columns.map((col) => col.key)).toEqual([
      '10:1:1',
      '10:1:2',
      '10:1:11',
      '10:2:1',
      '10:2:2',
      '10:2:11',
      '10:3:1',
      '10:3:2',
      '10:3:11',
    ]);
    expect(result.columns.every((col) => col.label.includes('AVALIACAO SINTETICA'))).toBe(true);
    expect(result.rows[1]!.values[0]!.valueMilli).toBe(0);
  });
  it('shows a recorded PARA without adding it twice or replacing a superior original quantitative score', async () => {
    await pg.exec(`INSERT INTO gradebook.instrumento (id,oferta_id,trimestre,slot,maximo,descricao) VALUES (9999,10,1,3,13500,'PARALELA SINTETICA');
      INSERT INTO gradebook.nota VALUES (9999,1,9000),(9999,2,9000);`);
    try {
      const quantitative = await analysis({ lens: 'quantitative' });
      expect(quantitative.rows[0]!.values[0]!.valueMilli).toBe(12000);
      expect(quantitative.rows[1]!.values[0]!.valueMilli).toBe(9000);
      const instruments = await analysis({ lens: 'assessments', offerId: 10 });
      expect(instruments.rows[0]!.values.find((v) => v.key === '10:1:3')).toMatchObject({
        valueMilli: 9000,
        recordedMilli: 9000,
        state: 'complete',
        bucket: 'above',
      });
      expect(
        (
          await pg.query(
            'SELECT valor FROM gradebook.nota WHERE instrumento_id=9999 AND aluno_id=1',
          )
        ).rows,
      ).toEqual([{ valor: 9000 }]);
    } finally {
      await pg.exec(
        'DELETE FROM gradebook.nota WHERE instrumento_id=9999; DELETE FROM gradebook.instrumento WHERE id=9999',
      );
    }
  });
  it('keeps N/C and recovery population, but never decomposes REC into activities', async () => {
    const result = await analysis({ mode: 'recovery' });
    expect(result.rows.map((row) => row.studentId)).toEqual([2, 3, 4, 5]);
    expect(result.rows.find((row) => row.studentId === 4)!.values[0]).toMatchObject({
      state: 'no-show',
      percent: null,
      bucket: 'no-show',
    });
    const quantitative = await analysis({ mode: 'recovery', lens: 'quantitative' });
    expect(quantitative.rows[0]!.values[0]!.valueMilli).toBe(0);
    expect(quantitative.matrix.rows[0]!.cells[0]!.valueMilli).toBe(18000);
  });
  it.each([
    { lens: 'assessments' },
    { lens: 'qualitative', offerId: 10 },
    { lens: 'risk' },
    { extra: true },
  ])('rejects invalid lens/context before SQL %j', async (extra) => {
    expect(await createPerformanceDashboardV5(database).execute(dashboardRequest(extra))).toEqual({
      transportVersion: 5,
      state: 'invalid-request',
    });
    expect(queries).toHaveLength(0);
  });
  it('rejects an assessment component outside the class and forged statistical membership', async () => {
    expect(
      await createPerformanceDashboardV5(database).execute(
        dashboardRequest({ lens: 'assessments', offerId: 30 }),
      ),
    ).toMatchObject({ state: 'not-found' });
    const response = await createPerformanceDashboardV5(database).execute(dashboardRequest());
    if (response.state !== 'ready') throw new Error('unexpected-dashboard-failure');
    const request = performanceDashboardRequestSchemaV5.parse(dashboardRequest());
    expect(performanceDashboardMatchesV5(request, response)).toBe(true);
    expect(performanceDashboardMatchesV5({ ...request, year: 2025 }, response)).toBe(false);
    const result = dashboardAnalysisV5(response);
    result.columns[0]!.summary.groups.above.push(9999);
    expect(performanceAnalysisReadySchemaV3.safeParse(result).success).toBe(false);
  });
});

describe('performance dashboard V5', () => {
  it('limits the descriptive ranking to ten complete component totals in stable order', async () => {
    const base = await analysis();
    const matrixRow = base.matrix.rows[0]!;
    const analysisRow = base.rows[0]!;
    const rows = Array.from({ length: 11 }, (_, index) => ({
      ...matrixRow,
      student: { ...matrixRow.student, id: 100 + index, number: index + 1 },
      cells: matrixRow.cells.map((cell) => ({ ...cell, valueMilli: (11 - index) * 1000 })),
    }));
    const overview = buildPerformanceDashboardOverviewV5({
      ...base,
      matrix: { ...base.matrix, rows },
      rows: rows.map((row) => ({ ...analysisRow, studentId: row.student.id })),
    });
    expect(overview.ranking).toHaveLength(10);
    expect(overview.ranking.map((entry) => entry.studentId)).toEqual(
      Array.from({ length: 10 }, (_, index) => 100 + index),
    );
  });
  it('returns component counts and a disjoint class panorama from one snapshot', async () => {
    const request = performanceDashboardRequestSchemaV5.parse(dashboardRequest());
    const result = await createPerformanceDashboardV5(database).execute(request);
    expect(result.state).toBe('ready');
    if (result.state !== 'ready') throw new Error('unexpected-dashboard-failure');
    expect(queries).toHaveLength(7);
    expect(queries.join('\n')).not.toMatch(/\b(INSERT|UPDATE|DELETE)\b/u);
    expect(result.overview.students).toEqual({
      eligible: 6,
      classified: 6,
      allAtOrAbove: 2,
      withBelow: 4,
      pending: 0,
    });
    expect(result.overview.groups).toEqual({
      allAtOrAbove: [1, 8],
      withBelow: [2, 3, 4, 5],
      pending: [],
    });
    expect(result.overview.ranking.map((entry) => entry.studentId)).toEqual([8, 1, 4, 3, 2, 5]);
    expect(result.overview.ranking.find((entry) => entry.studentId === 3)).toMatchObject({
      totalMilli: 4000,
      partial: true,
    });
    expect(result.overview.columns[0]).toMatchObject({
      considered: 6,
      atOrAbove: 2,
      below: 4,
      incomplete: 0,
      noShow: 0,
      unscaled: 0,
    });
    expect(dashboardAnalysisV5(result).matrix.readAt).toBeTruthy();
    expect(performanceDashboardResponseSchemaV5.safeParse(result).success).toBe(true);
    expect(performanceDashboardMatchesV5(request, result)).toBe(true);
  });
  it.each([
    [2, 'result'],
    [3, 'quantitative'],
    [3, 'qualitative'],
  ] as const)(
    'sends the T%s %s panel with the previous trimester from the same read (issue #1471)',
    async (period, lens) => {
      const request = performanceDashboardRequestSchemaV5.parse(
        dashboardRequest({ period, lens, includePrevious: true }),
      );
      const result = await createPerformanceDashboardV5(database).execute(request);
      if (result.state !== 'ready') throw new Error('unexpected-dashboard-failure');
      expect(queries).toHaveLength(7);
      expect(performanceDashboardMatchesV5(request, result)).toBe(true);
      queries.length = 0;
      // The same panel a separate request returns, apart from the instant of the read.
      const sameRead = (value: unknown) =>
        JSON.parse(JSON.stringify(value).replace(/"readAt":"[^"]*"/gu, '"readAt":""'));
      const separate = await createPerformanceDashboardV5(database).execute(
        dashboardRequest({ period: period - 1, lens }),
      );
      expect(sameRead(result.previous)).toEqual(sameRead(separate));
      const alone = await createPerformanceDashboardV5(database).execute(
        dashboardRequest({ period, lens }),
      );
      expect(sameRead({ ...result, previous: undefined })).toEqual(sameRead(alone));
    },
  );
  it('refuses the previous trimester where the arrows do not apply', async () => {
    for (const extra of [
      { period: 1 },
      { period: 2, lens: 'assessments', offerId: 10 },
      { period: 'annual' },
    ]) {
      expect(
        await createPerformanceDashboardV5(database).execute(
          dashboardRequest({ ...extra, includePrevious: true }),
        ),
      ).toEqual({ transportVersion: 5, state: 'invalid-request' });
    }
    expect(queries).toHaveLength(0);
  });
  it('rejects invalid scopes and forged panorama membership', async () => {
    for (const extra of [{ year: 2025 }, { lens: 'assessments' }, { offerId: 10 }]) {
      expect(await createPerformanceDashboardV5(database).execute(dashboardRequest(extra))).toEqual(
        { transportVersion: 5, state: 'year' in extra ? 'not-found' : 'invalid-request' },
      );
      if (!('year' in extra)) expect(queries).toHaveLength(0);
      queries.length = 0;
    }
    const result = await createPerformanceDashboardV5(database).execute(dashboardRequest());
    if (result.state !== 'ready') throw new Error('unexpected-dashboard-failure');
    result.overview.groups.allAtOrAbove.push(9999);
    expect(performanceDashboardResponseSchemaV5.safeParse(result).success).toBe(false);
    const fresh = await createPerformanceDashboardV5(database).execute(dashboardRequest());
    if (fresh.state !== 'ready') throw new Error('unexpected-dashboard-failure');
    fresh.overview.ranking.reverse();
    expect(performanceDashboardResponseSchemaV5.safeParse(fresh).success).toBe(false);
  });
  it('routes through the authenticated no-store boundary', async () => {
    for (const role of [null, 'PROFESSOR'] as const)
      expect([401, 403]).toContain((await http(dashboardRequest(), role)).status);
    expect(queries).toHaveLength(0);
    const response = await http(dashboardRequest());
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('no-store');
    expect(await response.json()).toMatchObject({
      transportVersion: 5,
      operation: 'dashboard',
      state: 'ready',
    });
  });
});

const analyticsRequest = (extra: Record<string, unknown> = {}) => ({
  transportVersion: 6,
  operation: 'analytics',
  year: 2026,
  classId: 10,
  period: 1,
  includeLearning: true,
  includeStudentDimensions: true,
  ...extra,
});
async function analytics(extra: Record<string, unknown> = {}) {
  const result = await createPerformanceAnalyticsV6(database).execute(analyticsRequest(extra));
  if (result.state !== 'ready') throw new Error(JSON.stringify(result));
  return result;
}
describe('analytics V6: descriptive statistics over the shared academic snapshot', () => {
  it('keeps teacher and component subsets aligned after grouping pairs once', async () => {
    await pg.exec('UPDATE gradebook.oferta SET professor_id=2 WHERE id=11');
    try {
      const result = await analytics();
      expect(result.teachers.map((teacher) => teacher.id)).toEqual([
        ...new Set(result.components.map((component) => component.offer.teacher.id)),
      ]);
      for (const teacher of result.teachers) {
        const component = result.components.find((item) => item.offer.teacher.id === teacher.id)!;
        expect(teacher.offerIds).toEqual([component.offer.id]);
        expect(teacher.summary).toEqual(component.summary);
        expect(teacher.students.map((student) => student.studentId)).toEqual(
          result.students.map((student) => student.student.id),
        );
        for (const student of result.students) {
          const cell = student.cells.find((item) => item.offerId === component.offer.id)!;
          const summary = teacher.students.find((item) => item.studentId === student.student.id)!;
          expect(summary.complete).toBe(counts(cell.result.state) ? 1 : 0);
          expect(summary.partial).toBe(cell.result.state === 'partial' ? 1 : 0);
          expect(summary.meanPercent).toBe(counts(cell.result.state) ? cell.percent : null);
        }
      }
      expect(queries).toHaveLength(7);
      expect(performanceAnalyticsResponseSchemaV6.safeParse(result).success).toBe(true);
    } finally {
      await pg.exec('UPDATE gradebook.oferta SET professor_id=1 WHERE id=11');
    }
  });
  it('retains ordered student groups when there are no component pairs', async () => {
    const matrix = await service().execute(matrixRequest({ statuses: [null, 7] }));
    if (matrix.state !== 'ready' || matrix.operation !== 'matrix')
      throw new Error('unexpected-matrix-failure');
    const result = buildPerformanceAnalyticsV6(
      {
        ...matrix,
        offers: [],
        rows: matrix.rows.map((row) => ({ ...row, cells: [] })),
      },
      new Map(),
    );
    expect(result.students.map((student) => student.student.id)).toEqual(
      matrix.rows.map((row) => row.student.id),
    );
    expect(result.summary).toMatchObject({
      students: matrix.rows.length,
      readings: 0,
      studentsAtOrAbove: 0,
      studentsBelow: 0,
    });
    expect(
      result.students.every(
        (student) =>
          student.cells.length === 0 &&
          student.summary.readings === 0 &&
          student.summary.result.mean === null,
      ),
    ).toBe(true);
    expect(result.components).toEqual([]);
    expect(result.teachers).toEqual([]);
  });
  it('uses one seven-query read-only snapshot for every perspective', async () => {
    const result = await analytics();
    expect(queries).toHaveLength(7);
    expect(queries.join(' ')).not.toMatch(
      /\b(INSERT|UPDATE|DELETE)\b|academic_record|academic_entity/u,
    );
    expect(result.students.map((item) => item.student.id)).toEqual([1, 2, 3, 4, 5, 8]);
    expect(result).toMatchObject({
      authority: 'calculated-preview',
      classStudents: 8,
      summary: { students: 6, readings: 12, complete: 12, partial: 0, missing: 0, unavailable: 0 },
    });
    expect(performanceAnalyticsResponseSchemaV6.safeParse(result).success).toBe(true);
    expect(result.components).toHaveLength(2);
    expect(result.teachers).toHaveLength(1);
  });
  it('counts genuine zero and reads missing notes as not done in the statistics', async () => {
    const result = await analytics();
    expect(result.summary.coverage).toMatchObject({
      expected: 36,
      recorded: 28,
      missing: 8,
      zeros: 6,
    });
    const zero = result.students.find((item) => item.student.id === 2)!;
    const partial = result.students.find((item) => item.student.id === 3)!;
    const absent = result.students.find((item) => item.student.id === 5)!;
    expect(zero.summary.result).toMatchObject({ n: 2, mean: 0, median: 0 });
    expect(partial.summary.result).toMatchObject({ n: 2 });
    expect(absent.cells[0]).toMatchObject({
      percent: 0,
      result: { state: 'partial', valueMilli: 0 },
    });
    expect(result.summary.result.n).toBe(12);
    expect(result.summary.distribution[5]!.count).toBe(2);
    expect(result.summary.result.max).toBe(200);
    expect(zero.cells[0]!.gapMilli).toBe(18000);
  });
  it('keeps dimensions proportional to their own maxima and pairs the dimension gap', async () => {
    const result = await analytics();
    const complete = result.students.find((item) => item.student.id === 1)!.cells[0]!;
    expect(complete.quantitative.percent).toBeCloseTo((12000 / 13500) * 100);
    expect(complete.qualitative.percent).toBeCloseTo((12000 / 16500) * 100);
    expect(result.summary.dimensionGap.n).toBe(12);
    expect(result.summary.composition.n).toBe(12);
    expect(
      result.summary.composition.quantitativeShare! + result.summary.composition.qualitativeShare!,
    ).toBeCloseTo(100);
  });
  it('compares adjacent-term pairs, blanks included, and retains the denominator', async () => {
    const t1 = await analytics(),
      t2 = await analytics({ period: 2 }),
      t3 = await analytics({ period: 3 });
    expect(t1.summary.movement).toMatchObject({ reference: null, n: 0, meanDeltaPP: null });
    expect(t2.summary.movement).toMatchObject({ reference: 1, n: 12 });
    expect(t3.summary.movement).toMatchObject({ reference: 2, n: 12 });
    // The student with blanks is compared like everyone else.
    expect(
      t3.students
        .find((item) => item.student.id === 3)!
        .cells.every((cell) => cell.deltaPP !== null),
    ).toBe(true);
    expect(t3.summary.timeline.map((item) => item.term)).toEqual([1, 2, 3]);
  });
  it('reads "R/R" where the sheet has it typed, as text only: the result is the calculated one', async () => {
    const yearOf = async () =>
      (await matrix({ mode: 'regular', period: 'annual' })).rows.find(
        (value) => value.student.id === 1,
      )?.calculatedAnnual;
    const before = await yearOf();
    await pg.exec(
      'UPDATE gradebook.fechamento SET rec_rr_mask=1 WHERE oferta_id=10 AND aluno_id=1',
    );
    try {
      const term = await matrix({ mode: 'recovery', period: 1 });
      const row = term.rows.find((value) => value.student.id === 1);
      expect(row?.cells[0]).toMatchObject({ state: 'repeat-failure', valueMilli: null });
      // Typed in the sheet, it fails nobody: the year is what the grades give.
      expect(await yearOf()).toEqual(before);
      expect(before?.label).not.toMatch(/REGIMENTO/u);
    } finally {
      await pg.exec(
        'UPDATE gradebook.fechamento SET rec_rr_mask=0 WHERE oferta_id=10 AND aluno_id=1',
      );
    }
  });
  it('does not confuse recovery pending, N/C or unknown eligibility', async () => {
    const result = await analytics();
    expect(result.summary.recovery).toMatchObject({
      applicable: 8,
      recorded: 2,
      noShow: 1,
    });
    expect(
      result.students
        .find((item) => item.student.id === 4)!
        .cells.map((cell) => cell.recoveryState),
    ).toEqual(['no-show', 'pending']);
  });
  it('keeps independent imported references and descriptive calculations distinct', async () => {
    const result = await analytics();
    expect(result.summary.source).toEqual({ recorded: 2, comparable: 2, different: 0 });
    expect(
      result.students.find((item) => item.student.id === 1)!.cells[0]!.result.sourceReferenceMilli,
    ).toBe(24000);
  });
  it('honors year and class isolation, configured minimum, empty and undefined data', async () => {
    expect(
      await createPerformanceAnalyticsV6(database).execute(analyticsRequest({ year: 2025 })),
    ).toMatchObject({ state: 'not-found' });
    const other = await analytics({ year: 2025, classId: 30 });
    expect(other.minimumPercent).toBe(65);
    expect(other.students.map((item) => item.student.id)).toEqual([99]);
    const undefinedScope = await analytics({ classId: 40 });
    expect(undefinedScope.summary.result).toMatchObject({ n: 0, mean: null });
    expect(undefinedScope.summary.coverage).toMatchObject({ expected: 0, percent: null });
    expect(
      await createPerformanceAnalyticsV6(database).execute(analyticsRequest({ classId: 50 })),
    ).toMatchObject({ state: 'ambiguous-offers' });
    expect(
      await createPerformanceAnalyticsV6(database).execute(analyticsRequest({ classId: 60 })),
    ).toMatchObject({ state: 'scope-too-large' });
  });
  it('scopes teacher summaries and printable student metrics to the teacher offers only', async () => {
    await pg.exec('UPDATE gradebook.oferta SET professor_id=2 WHERE id=11');
    try {
      const result = await analytics();
      expect(result.teachers).toHaveLength(2);
      expect(result.teachers.map((teacher) => teacher.offerIds)).toEqual([[10], [11]]);
      for (const teacher of result.teachers) {
        expect(teacher.summary.readings).toBe(6);
        expect(teacher.students.find((item) => item.studentId === 2)).toMatchObject({
          complete: 1,
          below: 1,
          meanPercent: 0,
        });
      }
    } finally {
      await pg.exec('UPDATE gradebook.oferta SET professor_id=1 WHERE id=11');
    }
  });
  it.each([false, true])(
    'creates a real A4 PDF from the authorized teacher snapshot (detailed=%s)',
    async (detailed) => {
      const value = await analytics();
      const pdf = await PDFDocument.load(
        await buildPerformanceTeacherPdfV6(value, value.teachers[0]!.id, detailed),
      );
      expect(pdf.getPageCount()).toBeGreaterThan(0);
      expect(
        pdf
          .getPages()
          .every(
            (page) =>
              Math.abs(page.getWidth() - 595.28) < 0.01 &&
              Math.abs(page.getHeight() - 841.89) < 0.01,
          ),
      ).toBe(true);
      await expect(buildPerformanceTeacherPdfV6(value, 999, detailed)).rejects.toThrow(
        'teacher-outside-current-scope',
      );
    },
  );
  it('rejects added controls, falsely official or mismatched responses', async () => {
    const value = await analytics();
    expect(
      performanceAnalyticsRequestSchemaV6.safeParse({ ...analyticsRequest(), mode: 'recovery' })
        .success,
    ).toBe(false);
    expect(
      performanceAnalyticsResponseSchemaV6.safeParse({ ...value, authority: 'official' }).success,
    ).toBe(false);
    expect(
      performanceAnalyticsResponseSchemaV6.safeParse({
        ...value,
        students: [...value.students, value.students[0]],
      }).success,
    ).toBe(false);
    expect(
      performanceAnalyticsMatchesV6(
        performanceAnalyticsRequestSchemaV6.parse(analyticsRequest({ period: 3 })),
        value,
      ),
    ).toBe(false);
    expect(
      performanceAnalyticsResponseSchemaV6.safeParse({
        ...value,
        summary: { ...value.summary, complete: 999 },
      }).success,
    ).toBe(false);
  });
  it.each([null, 'PROFESSOR'] as const)(
    'denies unauthorized analytics before reading data (%s)',
    async (role) => {
      const response = await http(analyticsRequest(), role);
      expect([401, 403]).toContain(response.status);
      expect(queries).toHaveLength(0);
    },
  );
  it('dispatches V6 through existing no-store authorization and opaque errors', async () => {
    const response = await http(analyticsRequest());
    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toContain('no-store');
    expect(await response.json()).toMatchObject({ transportVersion: 6, state: 'ready' });
    readsFail = true;
    const failed = await http(analyticsRequest());
    expect(failed.status).toBe(503);
    expect(await failed.text()).not.toContain('synthetic-private-failure');
  });
  it('computes null-aware population statistics without arbitrary thresholds', () => {
    expect(analyticsStatsV6([])).toEqual({
      n: 0,
      mean: null,
      median: null,
      deviation: null,
      min: null,
      max: null,
    });
    expect(analyticsStatsV6([0])).toEqual({
      n: 1,
      mean: 0,
      median: 0,
      deviation: 0,
      min: 0,
      max: 0,
    });
    expect(analyticsStatsV6([100, 0, 50, 50])).toMatchObject({
      n: 4,
      mean: 50,
      median: 50,
      min: 0,
      max: 100,
    });
    expect(analyticsStatsV6([100, 0]).deviation).toBe(50);
  });
});

it('preserves granular milli precision and does not print a tiny change as zero', () => {
  expect(analyticsGradeV6(6750)).toBe('6,75');
  expect(analyticsGradeV6(1)).toBe('0,001');
  expect(analyticsGradeV6(0)).toBe('0');
  expect(analyticsGradeV6(null)).toBe('—');
  expect(analyticsDeltaV6(0.01)).toBe('+<0,1 p.p.');
  // Same ASCII sign as the Intl negatives; Helvetica in the PDF has no U+2212.
  expect(analyticsDeltaV6(-0.01)).toBe('-<0,1 p.p.');
  expect(analyticsDeltaV6(-3.2)).toBe('-3,2 p.p.');
});

it('highlights a component only when its class mean is under the school minimum', () => {
  expect(analyticsMeanBelowV6(59.9, 60)).toBe(true);
  expect(analyticsMeanBelowV6(60, 60)).toBe(false);
  expect(analyticsMeanBelowV6(null, 60)).toBe(false);
});

it('wraps PDF text at word boundaries and splits only a word wider than the column', () => {
  const measure = (text: string) => text.length;
  expect(wrapPdfTextV1('Avaliação diagnóstica final', 12, measure)).toEqual([
    'Avaliação',
    'diagnóstica',
    'final',
  ]);
  expect(wrapPdfTextV1('Curto', 12, measure)).toEqual(['Curto']);
  expect(wrapPdfTextV1('ab 123456789', 6, measure)).toEqual(['ab', '123456', '789']);
  expect(wrapPdfTextV1('', 12, measure)).toEqual(['']);
  // Proportional font: the word moved after the last space is measured again with the next char.
  const proportional = (text: string) =>
    [...text].reduce((sum, char) => sum + ({ i: 1, ' ': 1, W: 3 }[char] ?? 2), 0);
  const lines = wrapPdfTextV1('i aaaaWbb', 10, proportional);
  expect(lines).toEqual(['i', 'aaaa', 'Wbb']);
  for (const line of lines) expect(proportional(line)).toBeLessThanOrEqual(10);
});
