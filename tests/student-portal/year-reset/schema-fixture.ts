import { readFileSync } from 'node:fs';
import type { PGlite } from '@electric-sql/pglite';
import type { GradebookPostgresSqlV1 } from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
import { applyCurrentGradebookSchemaV1 } from '../../../server/gradebook/recovery/current-gradebook-schema-v1';
import { YEAR_POINTS_COLUMNS_SQL_V1 } from '../../support/school-database-v1';

/** The applied Gradebook plan (GRADEBOOK_CURRENT_SCHEMA_PLAN_V1) on an empty disposable PGlite. */
export async function installCurrentGradebookSchemaV1(pg: PGlite): Promise<void> {
  await applyCurrentGradebookSchemaV1(
    {
      // Migration files hold several statements, which only exec runs.
      unsafe: async (query, values = []) =>
        values.length > 0
          ? (await pg.query<Record<string, unknown>>(query, [...values])).rows
          : ((await pg.exec(query)).at(-1)?.rows ?? []),
    },
    process.cwd(),
  );
}

/** PGlite behind the production SQL port, counting affected rows as the driver does. */
export function pgliteGradebookSqlV1(pg: PGlite): GradebookPostgresSqlV1 {
  const run = async (
    client: Pick<PGlite, 'query'>,
    query: string,
    values: readonly unknown[] = [],
  ) => {
    const result = await client.query<Record<string, unknown>>(query, [...values]);
    return Object.assign(result.rows, { count: result.affectedRows ?? result.rows.length });
  };
  return {
    unsafe: (query, values) => run(pg, query, values),
    begin: (operation) =>
      pg.transaction((client) =>
        operation({ unsafe: (query, values) => run(client, query, values) }),
      ),
    end: () => pg.close(),
  };
}

// The Banco's import tests over the first migrations of the Portal, on a disposable database. What
// exercises the Portal itself uses tests/support/school-database-v1.ts, the school's whole schema.
export async function installResetSchemaFixtureV1(database: {
  exec(sql: string): Promise<unknown>;
}): Promise<void> {
  await database.exec(
    'ALTER TABLE gradebook.fechamento ADD COLUMN IF NOT EXISTS rec_rr_mask SMALLINT NOT NULL DEFAULT 0',
  );
  await database.exec(`DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='gradebook_app') THEN
      CREATE ROLE gradebook_app NOLOGIN NOSUPERUSER NOBYPASSRLS;
    END IF;
  END $$;`);
  for (const name of [
    '0001_identity_credentials_acl_v1.sql',
    '0002_policy_publication_revision_v1.sql',
    '0003_audit_receipts_closure_integration_v1.sql',
    '0004_gradebook_integration_usage_v1.sql',
    '0005_year_reset_protocol_v1.sql',
    '0006_gradebook_revision_year_range_v1.sql',
    '0007_lifecycle_integration_v1.sql',
    '0014_year_reset_full_cleanup_v1.sql',
    '0020_term_closing_policy_v1.sql',
    '0023_audit_detail_v1.sql',
  ])
    await database.exec(readFileSync(`migrations/student-portal/${name}`, 'utf8'));
}

/** A year before the ones of the test: the Relação that creates a year takes the rules of the nearest. */
export const EARLIER_YEAR_SQL_V1 =
  'INSERT INTO gradebook.ano_letivo (ano,minimo_aprovacao,max_componentes_conselho) VALUES (2024,60000,2)';

/** Current Relação writers require the shared UID and reconciliation evidence tables. */
export async function installReconciliationSchemaFixtureV1(
  database: { exec(sql: string): Promise<unknown> },
  sharedIdentityAlreadyInstalled = false,
): Promise<void> {
  await database.exec(`DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN CREATE ROLE anon NOLOGIN; END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN CREATE ROLE authenticated NOLOGIN; END IF;
  END $$;`);
  if (!sharedIdentityAlreadyInstalled) {
    await database.exec(
      readFileSync('migrations/student-portal/0018_shared_student_identity_v1.sql', 'utf8'),
    );
  }
  await database.exec(
    readFileSync('migrations/gradebook-simplified/0015_student_reconciliation_v1.sql', 'utf8'),
  );
  await database.exec(
    readFileSync('migrations/gradebook-simplified/0018_smecel_only_source_v1.sql', 'utf8'),
  );
  await database.exec(
    readFileSync('migrations/gradebook-simplified/0035_previous_council_v1.sql', 'utf8'),
  );
  await database.exec(
    readFileSync('migrations/gradebook-simplified/0036_school_mark_v1.sql', 'utf8'),
  );
  await database.exec(
    readFileSync('migrations/gradebook-simplified/0037_student_list_until_v1.sql', 'utf8'),
  );
  // The rules of a year that the plan of the test may not have, as their migrations gave them.
  await database.exec(`ALTER TABLE gradebook.ano_letivo
    ADD COLUMN IF NOT EXISTS nomes_avaliacoes jsonb NOT NULL DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS max_recuperacoes_regimento smallint NOT NULL DEFAULT 18,
    ADD COLUMN IF NOT EXISTS bloquear_conselho_anterior boolean NOT NULL DEFAULT false;`);
  await database.exec(YEAR_POINTS_COLUMNS_SQL_V1);
}
