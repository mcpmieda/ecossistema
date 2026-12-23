import postgres from 'postgres';
import { createGradebookPostgresDatabaseV1 } from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
import { StudentReconciliationServiceV1 } from '../../../server/student-identity/reconciliation/service-v1';
import type { StudentPortalPostgresSqlV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import type { ReconciliationResponseV1 } from '../../../shared/student-identity/reconciliation-v1';
import { installSchoolSchemaV1 } from '../../support/school-database-v1';
import { portalTestDatabaseUrlV1 } from '../support/postgres-target-v1';

export const RECONCILIATION_ACTOR_V1 = '11111111-1111-4111-8111-111111111111';

/** The Conciliação over a disposable PostgreSQL database with the school's whole schema. */
export async function reconciliationSchoolV1() {
  const target = portalTestDatabaseUrlV1('Reconciliation tests require disposable PostgreSQL');
  const connect = (role?: string) => {
    const url = new URL(target);
    // The role is of this test's sessions, without changing any grant.
    if (role) url.searchParams.set('options', `-c role=${role}`);
    return url.toString();
  };
  const client = (role?: string) => postgres(connect(role), { max: 1, onnotice: () => undefined });
  const cluster = client();
  const name = `reconciliation_${crypto.randomUUID().replaceAll('-', '').slice(0, 12)}`;
  await cluster.unsafe(`CREATE DATABASE ${name}`);
  target.pathname = `/${name}`;
  const owner = client();
  const portal = client('student_portal_app');
  // The runtime's own factory, with fetch_types:false and its row normalization.
  const database = await createGradebookPostgresDatabaseV1(connect('gradebook_app'));
  const exec = (sql: string) => owner.unsafe(sql, [], { prepare: false });
  await installSchoolSchemaV1({ exec });
  return {
    owner,
    database,
    /** The Portal's own connection, as its Worker has it. */
    portal: portal as typeof portal & StudentPortalPostgresSqlV1,
    /** Several statements at once, as the owner. */
    exec,
    /** What the last write of the year published to the Portal: the cause and the academic ids
     * (DES-022). */
    async lastPublication(year = 2026) {
      const [event] = await owner.unsafe(
        `SELECT cause,affects_academic,ARRAY(SELECT unnest(student_ids) ORDER BY 1) AS ids FROM student_portal.revision_event
        WHERE academic_year=$1 ORDER BY split_part(reset_version,':',2)::numeric DESC LIMIT 1`,
        [year],
      );
      return {
        cause: event!.cause,
        academic: event!.affects_academic,
        ids: (event!.ids as number[]).map(Number),
      };
    },
    /** What the Banco writes in a year, under the year's locks. */
    inYear: (year: number, statements: string) =>
      exec(`BEGIN; SELECT pg_advisory_xact_lock_shared(613,0); SELECT pg_advisory_xact_lock(613,${year});
        ${statements} COMMIT;`),
    service: new StudentReconciliationServiceV1(
      database,
      RECONCILIATION_ACTOR_V1,
      'synthetic-cursor-key-'.repeat(3),
      'SYNTHETIC PERSON',
    ),
    async drop() {
      await database.close();
      await portal.end({ timeout: 2 });
      await owner.end({ timeout: 2 });
      // A test that ran out of time leaves its query running.
      await cluster.unsafe(`DROP DATABASE ${name} WITH (FORCE)`);
      await cluster.end({ timeout: 2 });
    },
  };
}
export type ReconciliationSchoolV1 = Awaited<ReturnType<typeof reconciliationSchoolV1>>;

export type PreparedV1 = Extract<
  ReconciliationResponseV1,
  { operation: 'prepare' | 'activate-pending' }
>;
export function preparedV1(response: ReconciliationResponseV1): PreparedV1 {
  if (
    response.state !== 'ready' ||
    (response.operation !== 'prepare' && response.operation !== 'activate-pending')
  )
    throw new Error(`not prepared: ${JSON.stringify(response)}`);
  return response;
}
/** What applies a prepared batch, as the screen sends it. */
export const applyRequestV1 = (
  { batchId, context }: PreparedV1,
  { academicYear = 2026, confirmDifferences = true } = {},
) => ({
  contractVersion: 1,
  academicYear,
  operation: 'apply',
  generation: context.generation,
  expectedRevision: context.revision,
  idempotencyKey: crypto.randomUUID(),
  batchId,
  confirmDifferences,
});
