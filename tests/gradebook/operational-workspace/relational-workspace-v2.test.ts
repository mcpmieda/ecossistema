// @vitest-environment node
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import {
  createGradebookPostgresDatabaseFromSqlV1,
  type GradebookPostgresDatabaseV1,
  type GradebookPostgresQuerySqlV1,
  type GradebookPostgresSqlV1,
} from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
import { createRelationalWorkspaceV2 } from '../../../server/gradebook/application/operational-workspace/relational-workspace-v2';
import { handleOperationalWorkspaceRequestV1 } from '../../../server/gradebook/http/operational-workspace-routes-v1';
import {
  isOperationalWorkspaceRequestV2,
  isOperationalWorkspaceResponseV2,
  workspaceResponseMatchesRequestV2,
  type OperationalWorkspaceRequestV2,
} from '../../../shared/gradebook-contracts/operational-workspace/operational-workspace-transport-v2';
import { adminSessionCookieV1, testEnv } from '../../fixtures';
import type { RuntimeEnv } from '../../../server/env';

type Row = Record<string, unknown>;
let pg: PGlite;
let database: GradebookPostgresDatabaseV1;
let transactions = 0;
let failRead = false;
const queries: string[] = [];
const args: (readonly unknown[])[] = [];
async function execute(client: Pick<PGlite, 'query'>, sql: string, values: readonly unknown[]) {
  queries.push(sql);
  args.push(values);
  if (failRead && sql.startsWith('SELECT')) throw new Error('synthetic-private-database-failure');
  const result = await client.query<Row>(sql, [...values]);
  if (sql.startsWith('SET TRANSACTION')) {
    // Inspect the actual transaction, rather than only matching SQL source text.
    const settings = await client.query(
      "SELECT current_setting('transaction_read_only') AS readonly, current_setting('transaction_isolation') AS isolation",
    );
    expect(settings.rows).toEqual([{ readonly: 'on', isolation: 'repeatable read' }]);
  }
  return Object.assign(result.rows, { count: result.affectedRows ?? result.rows.length });
}
beforeAll(async () => {
  pg = new PGlite();
  await pg.exec(readFileSync('migrations/gradebook-simplified/0001_current_schema.sql', 'utf8'));
  await pg.exec(
    'CREATE SCHEMA student_portal; CREATE ROLE student_portal_app; CREATE ROLE gradebook_app;',
  );
  await pg.exec(readFileSync('migrations/student-portal/0029_school_calendar_v1.sql', 'utf8'));
  await pg.exec(readFileSync('migrations/student-portal/0054_school_year_v1.sql', 'utf8'));
  await pg.exec(`
    INSERT INTO gradebook.ano_letivo VALUES (2026,60000,2),(2025,65000,3);
    INSERT INTO gradebook.turma (id,ano,codigo,nome,etapa,turno) VALUES
      (10,2026,'A1','TURMA SINTETICA A',6,'M'),(20,2026,'B1','TURMA SINTETICA B',6,'T'),(30,2025,'A1','OUTRO ANO SINTETICO',6,'M'),
      (40,2026,'L%_','TURMA LITERAL',6,'M');
    INSERT INTO gradebook.turma (id,ano,codigo,nome,etapa,turno)
      SELECT 100+n,2026,'Z'||lpad(n::text,3,'0'),'TURMA PAGINADA',6,'M' FROM generate_series(1,250) n;
    INSERT INTO gradebook.professor (id,ano,nome) VALUES (11,2026,'DOCENTE SINTETICO'),(21,2025,'DOCENTE SINTETICO');
    INSERT INTO gradebook.disciplina (id,ano,nome) VALUES
      (11,2026,'PORTUGUÊS'),(12,2026,'MATEMÁTICA'),(13,2026,'HISTÓRIA'),(14,2026,'GEOGRAFIA'),(15,2026,'CIÊNCIAS'),
      (21,2025,'COMPONENTE SINTETICO');
    INSERT INTO gradebook.oferta (id,ano,turma_id,professor_id,disciplina_id) VALUES
      (10,2026,10,11,11),(11,2026,10,11,12),(12,2026,10,11,13),(13,2026,10,11,14),(14,2026,10,11,15),
      (20,2026,20,11,11),(30,2025,30,21,21);
    INSERT INTO gradebook.aluno (id,ano,nome) VALUES (1,2026,'ALUNO SINTETICO'),(2,2026,'ALUNO SINTETICO'),(3,2026,'ASSISTIDO SINTETICO'),(4,2026,'LITERAL %_ SINTETICO'),(5,2026,'HISTORICO SINTETICO'),(99,2025,'ALUNO SINTETICO');
    INSERT INTO gradebook.aluno (id,ano,nome) SELECT 1000+n,2026,'PESSOA SINTETICA '||lpad(n::text,3,'0') FROM generate_series(1,250) n;
    INSERT INTO gradebook.vinculo VALUES
      (2026,10,1,1,NULL,NULL),(2026,10,2,2,6,20),(2026,20,1,2,7,10),
      (2026,10,3,3,2,NULL),(2026,10,4,4,NULL,NULL),(2026,20,5,5,6,10),(2025,30,1,99,NULL,NULL);
    INSERT INTO gradebook.vinculo SELECT 2026,10,10+n,1000+n,NULL,NULL FROM generate_series(1,250) n;
  `);
  const sql: GradebookPostgresSqlV1 = {
    async unsafe() {
      throw new Error('workspace-read-outside-transaction');
    },
    async begin(operation) {
      transactions++;
      return pg.transaction(async (client) => {
        const tx: GradebookPostgresQuerySqlV1 = {
          unsafe: (query, values = []) => execute(client, query, values),
        };
        return operation(tx);
      });
    },
    async end() {
      await pg.close();
    },
  };
  database = createGradebookPostgresDatabaseFromSqlV1(sql);
  const transaction = database.transaction.bind(database);
  database.transaction = (operation) =>
    transaction((tx) => {
      expect(tx).not.toHaveProperty('prepare');
      expect(tx).not.toHaveProperty('exec');
      return operation(tx);
    });
}, 30_000);
afterAll(async () => {
  await database?.close();
});
beforeEach(() => {
  transactions = 0;
  queries.length = 0;
  args.length = 0;
  failRead = false;
});
const service = () => createRelationalWorkspaceV2(database);
const search = (
  extra: Partial<Extract<OperationalWorkspaceRequestV2, { operation: 'search' }>> = {},
): Extract<OperationalWorkspaceRequestV2, { operation: 'search' }> => ({
  contractVersion: 2,
  operation: 'search',
  year: 2026,
  kind: 'class-group',
  query: '',
  offset: 0,
  limit: 50,
  ...extra,
});

async function http(
  body: unknown,
  role: 'ADMINISTRADOR' | 'PROFESSOR' | null = 'ADMINISTRADOR',
  overrides: Partial<RuntimeEnv> = {},
  origin = testEnv.OFFICIAL_ORIGIN,
) {
  const headers = new Headers({ Origin: origin, 'Content-Type': 'application/json' });
  if (role) {
    headers.set(
      'Cookie',
      await adminSessionCookieV1({
        oid: '11111111-1111-4111-8111-111111111111',
        name: 'Synthetic',
        username: 'synthetic@example.test',
        roles: [role],
      }),
    );
  }
  const env: RuntimeEnv = {
    ...testEnv,
    RUNTIME_ENVIRONMENT: 'local',
    GRADEBOOK_STORAGE_PROVIDER: 'postgres',
    GRADEBOOK_DATABASE: database,
    ...overrides,
  };
  const response = await handleOperationalWorkspaceRequestV1(
    new Request(`${testEnv.OFFICIAL_ORIGIN}/api/gradebook/operational-workspace`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    }),
    env,
  );
  if (!response) throw new Error('handler-did-not-match');
  return response;
}

describe('relational operational workspace with the complete schema and PostgreSQL facade', () => {
  it('exposes materialized years newest-first in the global bootstrap', async () => {
    expect(await service().execute({ contractVersion: 2, operation: 'bootstrap' })).toEqual({
      contractVersion: 2,
      state: 'ready',
      operation: 'bootstrap',
      years: [
        { year: 2026, minimumApprovalMilli: 60000, maxCouncilComponents: 2 },
        { year: 2025, minimumApprovalMilli: 65000, maxCouncilComponents: 3 },
      ],
      currentYear: 2026,
    });
    expect(queries).toHaveLength(2);
    expect(queries[0]).toBe('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY');
    expect(transactions).toBe(1);
  });
  it('keeps the year in course until the classes of the next one begin', async () => {
    const next = 9999;
    const currentYear = async () => {
      const response = await service().execute({ contractVersion: 2, operation: 'bootstrap' });
      return 'currentYear' in response ? response.currentYear : response;
    };
    const firstSchoolDay = (day: string | null) =>
      pg.query('UPDATE student_portal.school_calendar_v1 SET starts_on=$2 WHERE academic_year=$1', [
        next,
        day,
      ]);
    await pg.exec(`INSERT INTO gradebook.ano_letivo VALUES (${next},60000,2);
      ALTER TABLE student_portal.school_calendar_v1 DROP CONSTRAINT school_calendar_v1_academic_year_check;`);
    try {
      expect(await currentYear()).toBe(2026);
      // A calendar still in draft has days, not a first school day.
      await pg.query(
        'INSERT INTO student_portal.school_calendar_v1 VALUES($1,$2::jsonb,1,now(),gen_random_uuid())',
        [next, JSON.stringify([{ date: '2000-02-01', kind: 'letivo' }])],
      );
      expect(await currentYear()).toBe(2026);
      await firstSchoolDay('9999-02-01');
      expect(await currentYear()).toBe(2026);
      await firstSchoolDay('2000-02-01');
      // Its day came, but it has no class yet.
      expect(await currentYear()).toBe(2026);
      await pg.exec(`INSERT INTO gradebook.turma (id,ano,codigo,nome,etapa,turno)
        VALUES (9999,${next},'A1','TURMA SINTETICA A',6,'M')`);
      expect(await currentYear()).toBe(next);
      await firstSchoolDay(null);
      expect(await currentYear()).toBe(2026);
    } finally {
      await pg.exec(`DELETE FROM student_portal.school_calendar_v1 WHERE academic_year=${next};
        DELETE FROM gradebook.turma WHERE ano=${next}; DELETE FROM gradebook.ano_letivo WHERE ano=${next};`);
    }
  });
  it('searches the classes of the selected year only', async () => {
    const result = await service().execute(search({ query: 'A1' }));
    expect(result).toEqual({
      contractVersion: 2,
      state: 'ready',
      operation: 'search',
      context: { year: 2026, minimumApprovalMilli: 60000, maxCouncilComponents: 2 },
      items: [
        { entity: { kind: 'class-group', id: 10, label: 'A1' }, description: 'TURMA SINTETICA A' },
      ],
      nextOffset: null,
    });
    expect(queries).toHaveLength(3);
    expect(transactions).toBe(1);
  });
  it('preserves literal percent/underscore rather than treating the query as a SQL pattern', async () => {
    const result = await service().execute(search({ query: '%_' }));
    expect(result).toMatchObject({
      items: [{ entity: { id: 40, kind: 'class-group' } }],
      nextOffset: null,
    });
    expect(queries[2]).not.toContain('%_');
    expect(args[2]).toContain('%_');
  });
  it('binds SQL-like input and never executes it as syntax', async () => {
    expect(await service().execute(search({ query: "' OR 1=1 --" }))).toMatchObject({
      items: [],
      nextOffset: null,
    });
    expect(queries.join('\n')).not.toContain("' OR 1=1 --");
  });
  it('pages the class catalog deterministically', async () => {
    const items = [];
    for (let offset = 0; offset < 300; offset += 100) {
      const result = await service().execute(search({ limit: 100, offset }));
      if (result.state !== 'ready' || result.operation !== 'search')
        throw new Error('unexpected-result');
      items.push(...result.items);
      expect(result.nextOffset).toBe(offset + 100 < 253 ? offset + 100 : null);
    }
    expect(items).toHaveLength(253);
    expect(new Set(items.map((item) => item.entity.id)).size).toBe(253);
    expect(items.slice(0, 3).map((item) => item.entity.label)).toEqual(['A1', 'B1', 'L%_']);
  });
  it('returns not-found for a year that is not materialized', async () => {
    expect(await service().execute(search({ year: 2024 }))).toEqual({
      contractVersion: 2,
      state: 'not-found',
    });
  });
  it('never changes academic tables while reading', async () => {
    await service().execute(search());
    expect(queries.every((query) => /^SET TRANSACTION|^SELECT/u.test(query))).toBe(true);
  });
  it.each([
    search({ limit: 201 }),
    search({ offset: -1 }),
    search({ query: 'a'.repeat(81) }),
    { contractVersion: 2, operation: 'bootstrap', year: 2026 },
    { ...search(), kind: 'student' },
    { ...search(), kind: 'all' },
    { contractVersion: 2, operation: 'context', year: 2026 },
    {
      contractVersion: 2,
      operation: 'center',
      year: 2026,
      kind: 'student',
      id: 1,
      offset: 0,
      limit: 10,
    },
    { ...search(), maintenanceVersion: 1 },
    null,
  ])('rejects malformed or ambiguous requests before starting a transaction', async (input) => {
    expect(isOperationalWorkspaceRequestV2(input)).toBe(false);
    expect(await service().execute(input)).toEqual({
      contractVersion: 2,
      state: 'invalid-request',
    });
    expect(queries).toHaveLength(0);
    expect(transactions).toBe(0);
  });
  it('validates complete response structure and cross-checks request context', async () => {
    const request = search({ query: 'A1' });
    const result = await service().execute(request);
    expect(isOperationalWorkspaceResponseV2(result)).toBe(true);
    expect(workspaceResponseMatchesRequestV2(request, result)).toBe(true);
    expect(workspaceResponseMatchesRequestV2({ ...request, year: 2025 }, result)).toBe(false);
    if (result.state !== 'ready' || result.operation !== 'search')
      throw new Error('unexpected-result');
    expect(
      isOperationalWorkspaceResponseV2({
        ...result,
        items: [{ ...result.items[0], entity: { ...result.items[0]!.entity, kind: 'student' } }],
      }),
    ).toBe(false);
    expect(isOperationalWorkspaceResponseV2({ ...result, context: { year: '2026' } })).toBe(false);
  });
});

describe('existing HTTP endpoint, real sealed synthetic sessions and relational SQL', () => {
  it('routes V2 without creating the legacy entity/version runtime', async () => {
    const result = await http(search({ query: 'B1' }));
    expect(result.status).toBe(200);
    expect(result.headers.get('Cache-Control')).toContain('no-store');
    expect(await result.json()).toMatchObject({
      contractVersion: 2,
      operation: 'search',
      items: [{ entity: { id: 20 } }],
    });
    expect(queries.join('\n')).not.toMatch(
      /academic_record|academic_year_versions|gradebook_runtime_probe/u,
    );
  });
  it.each([
    [null, 401],
    ['PROFESSOR', 403],
  ] as const)('rejects role %s before SQL', async (role, status) => {
    const result = await http(search(), role);
    expect(result.status).toBe(status);
    expect(queries).toHaveLength(0);
    expect(transactions).toBe(0);
    expect(result.headers.get('Cache-Control')).toContain('no-store');
  });
  it('rejects a foreign origin', async () => {
    await expect(
      http(search(), 'ADMINISTRADOR', {}, 'https://foreign.example.test'),
    ).rejects.toMatchObject({ status: 403 });
    expect(queries).toHaveLength(0);
  });
  it('maps a year that is not materialized to a non-disclosing 404', async () => {
    const result = await http(search({ year: 2024 }));
    expect(result.status).toBe(404);
    expect(await result.json()).toEqual({ contractVersion: 2, state: 'not-found' });
  });
  it('fails opaquely when a read fails, never returning partial detail or SQL', async () => {
    failRead = true;
    const result = await http(search());
    expect(result.status).toBe(503);
    expect(await result.json()).toEqual({ contractVersion: 2, state: 'unavailable' });
    expect(result.headers.get('Cache-Control')).toContain('no-store');
  });
  it('rejects invalid V2 and oversize requests before SQL', async () => {
    expect((await http({ ...search(), limit: 10000 })).status).toBe(400);
    expect((await http({ ...search(), query: 'x'.repeat(17000) })).status).toBe(413);
    expect(queries).toHaveLength(0);
  });
});
