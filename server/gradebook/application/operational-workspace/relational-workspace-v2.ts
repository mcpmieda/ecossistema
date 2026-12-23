import {
  isOperationalWorkspaceRequestV2,
  isOperationalWorkspaceResponseV2,
  WORKSPACE_MAX_OFFSET_V2,
  WORKSPACE_MAX_YEARS_V2,
  type OperationalWorkspaceRequestV2,
  type OperationalWorkspaceResponseV2,
  type WorkspaceYearV2,
} from '../../../../shared/gradebook-contracts/operational-workspace/operational-workspace-transport-v2';
import {
  type GradebookPostgresWritePortV1,
  type GradebookPostgresScalarV1,
  type GradebookPostgresReadPortV1,
  transactionalDatabaseV1,
} from '../../persistence/postgres/postgres-database-v1';
import { SCHOOL_YEAR_SQL_V1 } from '../school-year-v1';

type Row = Record<string, unknown>;
function integer(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value))
    throw new Error('invalid-workspace-row');
  return value;
}
function text(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) throw new Error('invalid-workspace-row');
  return value;
}
function context(row: Row): WorkspaceYearV2 {
  return {
    year: integer(row.ano),
    minimumApprovalMilli: integer(row.minimo_aprovacao),
    maxCouncilComponents: integer(row.max_componentes_conselho),
    ...(row.missing === 'calendar' || row.missing === 'students' ? { missing: row.missing } : {}),
  };
}
async function all(
  db: GradebookPostgresReadPortV1,
  sql: string,
  values: readonly GradebookPostgresScalarV1[] = [],
): Promise<readonly Row[]> {
  return db.query<Row>(sql.trim(), values);
}
async function first(
  db: GradebookPostgresReadPortV1,
  sql: string,
  values: readonly GradebookPostgresScalarV1[] = [],
): Promise<Row | null> {
  return (await db.query<Row>(sql.trim(), values))[0] ?? null;
}
function nextOffset(length: number, offset: number, limit: number): number | null {
  if (length <= limit) return null;
  if (offset + limit > WORKSPACE_MAX_OFFSET_V2) throw new Error('workspace-pagination-limit');
  return offset + limit;
}
async function execute(
  db: GradebookPostgresReadPortV1,
  request: OperationalWorkspaceRequestV2,
): Promise<OperationalWorkspaceResponseV2> {
  if (request.operation === 'bootstrap') {
    const rows = await all(
      db,
      `SELECT y.ano,y.minimo_aprovacao,y.max_componentes_conselho,current.year AS current_year,
        CASE WHEN y.ano<=current.year THEN NULL WHEN s.starts_on IS NULL THEN 'calendar'
          WHEN NOT EXISTS(SELECT 1 FROM gradebook.turma t WHERE t.ano=y.ano) THEN 'students' END AS missing
      FROM gradebook.ano_letivo y JOIN student_portal.school_year_v1 s ON s.academic_year=y.ano
      CROSS JOIN (SELECT ${SCHOOL_YEAR_SQL_V1} AS year) current ORDER BY y.ano DESC LIMIT $1`,
      [WORKSPACE_MAX_YEARS_V2 + 1],
    );
    if (rows.length > WORKSPACE_MAX_YEARS_V2) throw new Error('workspace-year-catalog-limit');
    const currentYear = rows[0]?.current_year ?? null;
    return {
      contractVersion: 2,
      state: 'ready',
      operation: 'bootstrap',
      years: rows.map(context),
      currentYear: currentYear === null ? null : integer(currentYear),
    };
  }
  const year = await first(
    db,
    'SELECT ano,minimo_aprovacao,max_componentes_conselho FROM gradebook.ano_letivo WHERE ano = $1',
    [request.year],
  );
  if (!year) return { contractVersion: 2, state: 'not-found' };
  const common = { contractVersion: 2, state: 'ready', context: context(year) } as const;
  const rows = await all(
    db,
    `SELECT t.id,t.codigo AS label,t.nome AS description FROM gradebook.turma t
    WHERE t.ano = $1 AND position(lower($2) in lower(t.codigo)) > 0
    ORDER BY lower(t.codigo) COLLATE "C",t.id LIMIT $3 OFFSET $4`,
    [request.year, request.query.trim(), request.limit + 1, request.offset],
  );
  return {
    ...common,
    operation: 'search',
    items: rows.slice(0, request.limit).map((row) => ({
      entity: { kind: 'class-group', id: integer(row.id), label: text(row.label) },
      description: row.description === null ? null : text(row.description),
    })),
    nextOffset: nextOffset(rows.length, request.offset, request.limit),
  };
}

/** Backend-only application service. The HTTP boundary owns authentication and authorization. */
export function createRelationalWorkspaceV2(database: GradebookPostgresWritePortV1) {
  return {
    async execute(input: unknown): Promise<OperationalWorkspaceResponseV2> {
      if (!isOperationalWorkspaceRequestV2(input))
        return { contractVersion: 2, state: 'invalid-request' };
      const transactional = transactionalDatabaseV1(database);
      if (!transactional) throw new Error('workspace-transaction-unavailable');
      const request = { ...input }; // Only scalar values; caller mutation cannot change the scope while waiting.
      return transactional.transaction(async (db) => {
        await db.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY', []);
        const response = await execute(db, request);
        if (!isOperationalWorkspaceResponseV2(response))
          throw new Error('invalid-workspace-response');
        return response;
      });
    },
  };
}
