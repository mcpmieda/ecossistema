// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import type { StudentPortalPostgresSqlV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import { installAdminReadFixtureV2 } from './read-fixture-v2';
import { adminReadCasesV2 } from './read-cases-v2';

let pg: PGlite;
let sql: StudentPortalPostgresSqlV1;
let calls = 0;
beforeAll(async () => {
  pg = new PGlite();
  const run = async <R extends Record<string, unknown>>(
    db: Pick<PGlite, 'query'>,
    query: string,
    parameters: readonly unknown[] = [],
  ) => {
    calls++;
    return (await db.query<R>(query, [...parameters])).rows;
  };
  sql = {
    unsafe: (query, parameters) => run(pg, query, parameters),
    begin: (callback) =>
      pg.transaction((tx) =>
        callback({ unsafe: (query, parameters) => run(tx, query, parameters) }),
      ),
  };
  await installAdminReadFixtureV2(pg, sql);
}, 30_000);
afterAll(async () => {
  await pg?.close();
});
// The same read cases run on native PostgreSQL (read-v2.postgres.ts); this copy runs them anywhere.
it('installs the synthetic read class: 106 enrolled students and their accounts', async () => {
  expect(
    (
      await pg.query<{ students: number; accounts: number }>(
        `SELECT (SELECT count(*)::integer FROM gradebook.vinculo WHERE turma_id=746001) AS students,
          (SELECT count(*)::integer FROM student_portal.account) AS accounts`,
      )
    ).rows,
  ).toEqual([{ students: 106, accounts: 106 }]);
});
adminReadCasesV2(() => ({
  sql,
  admin: sql,
  gradebook: sql,
  calls: () => calls,
  resetCalls: () => {
    calls = 0;
  },
}));
