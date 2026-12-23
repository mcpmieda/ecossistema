import { openSyntheticSchoolV1 } from '../academic/open-school-fixture-v1';
import {
  installSchoolSchemaV1,
  inYearSqlV1,
  recordMarksV1,
  registerStudentsV1,
} from '../../support/school-database-v1';
import { proveWorkerLockTimeoutV1 } from '../load/lock-timeout-harness-v1';
import { pausedPortalQueryV1 } from '../load/paused-query-v1';
import {
  accountTransactionV1,
  yearTransactionV1,
} from '../../../server/student-portal/auth/transaction-v1';
import { proveWorkerPublicationV1 } from '../load/publication-harness-v1';
import { quarantineSyntheticRestoreV1 } from '../recovery/quarantine-synthetic-v1';
import { runPortalHarnessScenariosV1 } from '../load/harness-scenarios-v1';
import { createLocalPortalHarnessV1 } from '../load/local-harness-v1';
import { adminResponseV1 } from '../../../shared/student-portal-contracts/admin-v1';
import { withAuditSqlV1 } from '../../../server/student-portal/observability/audit-context-v1';
import { cleanupPortalV1 } from '../../../server/student-portal/maintenance/retention-v1';
import { PortalAdminApiV1 } from '../../../server/student-portal/admin/api-v1';
import { readSelfForAccessContextV1 } from '../../../server/student-portal/publication/self-projection-reader-v1';
import { AuthServiceV1 } from '../../../server/student-portal/auth/auth-service-v1';
import { openAccountsV1, QrServiceV1 } from '../../../server/student-portal/auth/qr-service-v1';
import { SessionServiceV1 } from '../../../server/student-portal/auth/session-service-v1';
import { PolicyServiceV1 } from '../../../server/student-portal/policies/policy-service-v1';
import { accountsScopeVersionV1 } from '../../../server/student-portal/admin/common-v1';
import { PortalCryptoV1 } from '../../../server/student-portal/crypto/crypto-v1';
import {
  ACADEMIC_STUDENT_QUERY_V1,
  readOfficialInTransactionV1,
  readOfficialV1,
} from '../academic/live-academic-source-fixture-v1';
import { ACADEMIC_FIXTURE_SQL_V1 } from '../academic/academic-fixture-v1';
import { createGradebookImportService } from '../../../server/gradebook/application/import/import-service';
import { replaceGradebookImportDiagnosticsSnapshotV1 } from '../../../server/gradebook/application/import/import-diagnostics-snapshot-v1';
import { executeSchoolYearV1 } from '../../../server/gradebook/application/settings/school-years-v1';
import { readFileSync } from 'node:fs';
import postgres from 'postgres';
import {
  createGradebookPostgresDatabaseFromSqlV1,
  type GradebookPostgresDatabaseV1,
  type GradebookPostgresSqlV1,
} from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
import {
  lockYearResetV1,
  newYearResetTokenV1,
  yearResetDigestV1,
  yearResetProofV1,
} from '../../../server/student-portal/integration/year-reset/proof-v1';
import { provePortalHyperdriveV1 } from '../../../server/student-portal/runtime/hyperdrive-proof-v1';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { withPortalSqlV1 } from '../../../server/student-portal/runtime/database-v1';
import type {
  StudentPortalPostgresQueryV1,
  StudentPortalPostgresSqlV1,
} from '../../../server/student-portal/persistence/postgres-persistence-v1';
import { storeTransactionV1 } from '../support/store-transaction-v1';
import { portalTestDatabaseUrlV1 } from '../support/postgres-target-v1';
import { initializePolicyDefaultsFixtureV1 } from '../policies/policy-defaults-fixture';

const target = portalTestDatabaseUrlV1('Native runtime tests require disposable local PostgreSQL.');
const databaseName = 'portal_runtime_' + crypto.randomUUID().replaceAll('-', '').slice(0, 12);
const cluster = postgres(target.toString(), { max: 1, onnotice: () => undefined });
let created = false;
const clients: ReturnType<typeof postgres>[] = [];
/** The suite's own database, as one of its roles. */
function urlAs(username: string) {
  const url = new URL(target);
  url.pathname = '/' + databaseName;
  url.username = username;
  return url.toString();
}
function asRole(username: string) {
  const sql = postgres(urlAs(username), { max: 1, onnotice: () => undefined });
  clients.push(sql);
  return sql;
}
const admin = asRole(target.username);
const portal = asRole('student_portal_app');
const gradebook = asRole('gradebook_app');
const anonymous = asRole('anon');
const authenticated = asRole('authenticated');
const migrator = asRole('portal_migration_admin');
const persistenceSql = portal as unknown as StudentPortalPostgresSqlV1;
const adminDatabase = { exec: (sql: string) => admin.unsafe(sql, [], { prepare: false }) };
/** The student of the first tests; the account born with the first card takes the same id. */
const ACCOUNT = '11111111-1111-4111-8111-111111111111';
const gradebookOf = (sql: ReturnType<typeof postgres>) =>
  createGradebookPostgresDatabaseFromSqlV1(sql as unknown as GradebookPostgresSqlV1);
const schoolYear = async (database: GradebookPostgresDatabaseV1, actor: string, input: object) =>
  (
    await executeSchoolYearV1(
      database,
      { id: actor, name: 'SYNTHETIC PERSON' },
      { contractVersion: 1, ...input },
    )
  ).response;
/** The preview of a removal, and the command that confirms it. */
async function removalOf(database: GradebookPostgresDatabaseV1, actor: string, year: number) {
  const preview = await schoolYear(database, actor, { operation: 'preview-removal', year });
  if (preview.state !== 'ready' || preview.operation !== 'preview-removal')
    throw new Error(`synthetic-preview-${preview.state}`);
  return {
    operation: 'remove',
    year,
    previewRevision: preview.previewRevision,
    confirmationPhrase: preview.confirmationPhrase,
    understandsIrreversible: true,
  };
}
/** The only grade of 2026, given and taken by the tests that need it. */
const GRADE_2026 =
  'INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor) VALUES (705001,1,7000)';
const NO_GRADE_2026 = 'DELETE FROM gradebook.nota WHERE instrumento_id=705001';
/** Waits until a connection is held by somebody else's lock. */
async function waitingV1(connection: ReturnType<typeof postgres>, pid: unknown) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const [row] =
      await connection`SELECT wait_event_type='Lock' AS waiting FROM pg_stat_activity WHERE pid=${Number(pid)}`;
    if (row?.waiting === true) return true;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  return false;
}

describe('reset proof through the application PostgreSQL facade', () => {
  it('persists only the digest and rejects a different authenticated actor', async () => {
    const database = gradebookOf(gradebook);
    const token = newYearResetTokenV1();
    expect(token).toMatch(/^[a-f0-9]{64}$/u);
    expect(newYearResetTokenV1()).not.toBe(token);
    const digest = await yearResetDigestV1(token);
    const actor = await yearResetDigestV1('synthetic-operator-one');
    await database.transaction(async (tx) => {
      await lockYearResetV1(tx, 2025, 'preview');
      expect(await yearResetProofV1(tx, 'prepare', 2025, actor, digest)).toBe('clear');
    });
    expect(
      (
        await admin`SELECT token_digest FROM student_portal.year_reset_preview_proof WHERE token_digest=${digest}`
      )[0]?.token_digest,
    ).toBe(digest);
    expect(
      (
        await admin`SELECT count(*)::integer AS n FROM student_portal.year_reset_preview_proof WHERE token_digest=${token}`
      )[0]?.n,
    ).toBe(0);
    await database.transaction(async (tx) => {
      await lockYearResetV1(tx, 2025, 'execute');
      expect(
        await yearResetProofV1(
          tx,
          'consume',
          2025,
          await yearResetDigestV1('synthetic-operator-two'),
          digest,
        ),
      ).toBe('preview-changed');
    });
    await expect(
      database.transaction(async (tx) => {
        await lockYearResetV1(tx, 2025, 'execute');
        expect(await yearResetProofV1(tx, 'consume', 2025, actor, digest)).toBe('clear');
        throw new Error('synthetic-adapter-rollback');
      }),
    ).rejects.toThrow('synthetic-adapter-rollback');
    expect(
      (
        await admin`SELECT consumed_at FROM student_portal.year_reset_preview_proof WHERE token_digest=${digest}`
      )[0]?.consumed_at,
    ).toBeNull();
  });
});

beforeAll(async () => {
  // As in production, who applies the migrations owns the schemas and is no superuser: it only
  // administers the roles of the applications.
  await cluster.unsafe(`DO $$ DECLARE name text; BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname='portal_migration_admin') THEN
      CREATE ROLE portal_migration_admin LOGIN CREATEROLE NOSUPERUSER NOBYPASSRLS;
    END IF;
    FOR name IN SELECT rolname FROM pg_roles
      WHERE NOT rolsuper AND rolname !~ '^pg_' AND rolname<>'portal_migration_admin' LOOP
      EXECUTE format('GRANT %I TO portal_migration_admin WITH ADMIN OPTION,INHERIT FALSE,SET FALSE',name);
    END LOOP;
  END $$`);
  await cluster.unsafe(`CREATE DATABASE ${databaseName} OWNER portal_migration_admin`);
  created = true;
  const owner = { exec: (sql: string) => migrator.unsafe(sql, [], { prepare: false }) };
  await installSchoolSchemaV1(owner);
  // The other suites only SET ROLE to these; here each one signs in under its own restrictions.
  await admin.unsafe(
    'ALTER ROLE gradebook_app LOGIN; ALTER ROLE anon LOGIN; ALTER ROLE authenticated LOGIN',
  );
  // Only the owner may choose who a student is.
  await owner.exec(`BEGIN;
    SELECT pg_advisory_xact_lock_shared(613,0);
    SELECT pg_advisory_xact_lock(613,2024);
    SELECT pg_advisory_xact_lock(613,2025);
    INSERT INTO gradebook.ano_letivo (ano,minimo_aprovacao,max_componentes_conselho)
      VALUES (2024,60000,2),(2025,60000,2),(2026,60000,2);
    SELECT student_portal.ensure_year_coordination_v1(2024::smallint);
    SELECT student_portal.ensure_year_coordination_v1(2025::smallint);
    INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno)
      VALUES (705001,2026,'S705','SYNTHETIC RUNTIME CLASS',6,'TESTE');
    INSERT INTO gradebook.student_identity(id) VALUES ('${ACCOUNT}');
    INSERT INTO gradebook.aluno (id,ano,nome,student_uid)
      VALUES (1,2026,'SYNTHETIC PORTAL TEST','${ACCOUNT}');
    INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id) VALUES (2026,705001,1,1);
    INSERT INTO gradebook.professor(id,ano,nome) VALUES (705001,2026,'SYNTHETIC RUNTIME TEACHER');
    INSERT INTO gradebook.disciplina(id,ano,nome) VALUES (705001,2026,'SYNTHETIC RUNTIME SUBJECT');
    INSERT INTO gradebook.oferta(id,ano,turma_id,professor_id,disciplina_id)
      VALUES (705001,2026,705001,705001,705001);
    INSERT INTO gradebook.instrumento(id,oferta_id,trimestre,slot,maximo)
      VALUES (705001,705001,1,1,10000);
    COMMIT;`);
}, 60_000);

afterAll(async () => {
  await Promise.all(clients.map((sql) => sql.end({ timeout: 1 })));
  if (created) await cluster.unsafe('DROP DATABASE ' + databaseName);
  await cluster.end({ timeout: 2 });
});

describe('who waits for whom', () => {
  const connection = asRole('student_portal_app');
  const primary = persistenceSql;
  const secondary = connection as unknown as StudentPortalPostgresSqlV1;
  /** Somebody at work until released, on the second connection. */
  function atWork(begin: (hold: () => Promise<void>) => Promise<unknown>) {
    let release!: () => void;
    let entered!: () => void;
    const released = new Promise<void>((resolve) => {
      release = resolve;
    });
    const acquired = new Promise<void>((resolve) => {
      entered = resolve;
    });
    const work = begin(async () => {
      entered();
      await released;
    });
    return { acquired: Promise.race([acquired, work]), release, work };
  }

  it('a student waits for a school year being removed, and is served after it', async () => {
    const removal = atWork((hold) =>
      secondary.begin(async (tx) => {
        await tx.unsafe('SELECT pg_advisory_xact_lock(613,0)');
        await hold();
      }),
    );
    const pid = (await portal`SELECT pg_backend_pid() AS pid`)[0]!.pid;
    let served: Promise<boolean> | undefined;
    try {
      await removal.acquired;
      served = accountTransactionV1(primary, async () => true);
      expect(await waitingV1(admin, pid)).toBe(true);
    } finally {
      removal.release();
      await removal.work;
    }
    expect(await served).toBe(true);
  });

  it('a removal waits for the students at work, and gives up at its own limit', async () => {
    const student = atWork((hold) => accountTransactionV1(secondary, hold));
    try {
      await student.acquired;
      await expect(
        admin.begin(async (tx) => {
          await tx.unsafe("SET LOCAL lock_timeout='150ms'");
          await tx.unsafe('SELECT pg_advisory_xact_lock(613,0)');
        }),
      ).rejects.toMatchObject({ code: '55P03' });
    } finally {
      student.release();
      await student.work;
    }
  });

  it('who writes in a school year holds only the next writer of that year', async () => {
    const writer = atWork((hold) => yearTransactionV1(secondary, 2026, hold));
    try {
      await writer.acquired;
      await portal.unsafe("SET lock_timeout='150ms'");
      expect(await accountTransactionV1(primary, async () => true)).toBe(true);
      expect(await yearTransactionV1(primary, 2025, async () => true)).toBe(true);
      await expect(yearTransactionV1(primary, 2026, async () => true)).rejects.toMatchObject({
        code: '55P03',
      });
    } finally {
      writer.release();
      await writer.work;
      await portal.unsafe('RESET lock_timeout');
    }
    expect(await yearTransactionV1(primary, 2026, async () => true)).toBe(true);
  });
});

describe('native PostgreSQL migrations and runtime role isolation', () => {
  it('hardens only the four existing Gradebook function ACLs and preserves restricted backend trigger writes (#1128)', async () => {
    const signatures = [
      'gradebook.aluno_possui_vinculo_na_oferta(integer,integer)',
      'gradebook.preparar_conselho_anterior()',
      'gradebook.validar_fechamento_vinculo()',
      'gradebook.validar_nota_vinculo()',
    ];
    const acl = () =>
      admin.unsafe(
        `SELECT p.oid::text AS function_oid,p.oid::regprocedure::text AS signature,
      EXISTS(SELECT 1 FROM aclexplode(COALESCE(p.proacl,acldefault('f',p.proowner))) a
        WHERE a.grantee=0 AND a.privilege_type='EXECUTE') AS public_execute,
      has_function_privilege('gradebook_app',p.oid,'EXECUTE') AS app_execute,
      pg_get_functiondef(p.oid) AS definition,p.proowner
      FROM pg_proc p WHERE p.oid=ANY($1::regprocedure[]) ORDER BY p.oid`,
        [signatures],
      );
    const academicCounts = () => admin`SELECT
      (SELECT count(*) FROM gradebook.aluno) AS students,
      (SELECT count(*) FROM gradebook.nota) AS notes,
      (SELECT count(*) FROM gradebook.fechamento) AS closures`;
    const factsBefore = await academicCounts();
    // Today's bootstrap is closed; reproduce only the observed existing-object drift.
    expect((await acl()).map((row) => row.public_execute)).toEqual([false, false, false, false]);
    await admin.unsafe(`GRANT EXECUTE ON FUNCTION ${signatures.join(', ')} TO PUBLIC`);
    const before = await acl();
    expect(before.map((row) => row.public_execute)).toEqual([true, true, true, true]);
    await migrator.unsafe(
      readFileSync(
        'migrations/gradebook-simplified/0014_function_execute_hardening_v1.sql',
        'utf8',
      ),
    );
    expect(await acl()).toEqual(before.map((row) => ({ ...row, public_execute: false })));
    expect(await academicCounts()).toEqual(factsBefore);
    expect(
      (
        await gradebook`SELECT current_user AS role,r.rolsuper,r.rolbypassrls,
      EXISTS(SELECT 1 FROM pg_proc p WHERE p.pronamespace='gradebook'::regnamespace AND p.proowner=r.oid) AS owns_function
      FROM pg_roles r WHERE r.rolname=current_user`
      )[0],
    ).toEqual({
      role: 'gradebook_app',
      rolsuper: false,
      rolbypassrls: false,
      owns_function: false,
    });
    // Resolve names only as owner; roles without schema USAGE inspect bare catalog OIDs.
    const functionOids = before.map((row) => String(row.function_oid));
    for (const connection of [anonymous, authenticated, portal]) {
      expect(
        (
          await connection.unsafe(
            `SELECT bool_or(has_function_privilege(current_user,p.oid,'EXECUTE')) AS execute,
        has_schema_privilege(current_user,'gradebook','USAGE') AS usage
        FROM pg_proc p WHERE p.oid=ANY($1::oid[])`,
            [functionOids],
          )
        )[0],
      ).toEqual({ execute: false, usage: false });
      await expect(
        connection`SELECT gradebook.aluno_possui_vinculo_na_oferta(1,1)`,
      ).rejects.toMatchObject({ code: '42501' });
    }
    // The actual application connection executes helper, INSERT/UPDATE and triggers.
    // Roll back synthetic rows so the existing replay's counts/budgets stay intact.
    await expect(
      gradebook.begin(async (tx) => {
        await tx.unsafe(`
        INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno)
          VALUES(991241,2026,'ACL1128','SYNTHETIC ACL CLASS',6,'TESTE');
        INSERT INTO gradebook.professor(id,ano,nome) VALUES(991241,2026,'SYNTHETIC ACL TEACHER');
        INSERT INTO gradebook.disciplina(id,ano,nome) VALUES(991241,2026,'SYNTHETIC ACL SUBJECT');
        INSERT INTO gradebook.aluno(id,ano,nome) VALUES(991241,2026,'SYNTHETIC ACL STUDENT'),(991242,2026,'SYNTHETIC ACL NO LINK');
        INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id) VALUES(2026,991241,1,991241);
        INSERT INTO gradebook.oferta(id,ano,turma_id,professor_id,disciplina_id) VALUES(991241,2026,991241,991241,991241);
        INSERT INTO gradebook.instrumento(id,oferta_id,trimestre,slot,maximo) VALUES(991241,991241,1,1,10000);
        INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor) VALUES(991241,991241,0);
        INSERT INTO gradebook.fechamento(oferta_id,aluno_id,am1_fonte) VALUES(991241,991241,9000);
        UPDATE gradebook.nota SET aluno_id=aluno_id,valor=5000 WHERE instrumento_id=991241;
        UPDATE gradebook.fechamento SET aluno_id=aluno_id,am1_fonte=9500 WHERE oferta_id=991241;
        UPDATE gradebook.aluno SET conselho_anterior=true,conselho_anterior_por='00000000-0000-4000-8000-000000000001' WHERE id=991241;
      `);
        expect(
          (
            await tx`SELECT gradebook.aluno_possui_vinculo_na_oferta(991241,991241) AS valid,
        gradebook.aluno_possui_vinculo_na_oferta(991242,991241) AS invalid`
          )[0],
        ).toEqual({ valid: true, invalid: false });
        expect(
          (
            await tx`SELECT conselho_anterior,conselho_anterior_em IS NOT NULL AS stamped FROM gradebook.aluno WHERE id=991241`
          )[0],
        ).toEqual({ conselho_anterior: true, stamped: true });
        for (const [query, message] of [
          [
            'INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor) VALUES(991241,991242,1)',
            /nao possui vinculo/u,
          ],
          [
            'INSERT INTO gradebook.fechamento(oferta_id,aluno_id) VALUES(991241,991242)',
            /nao possui vinculo/u,
          ],
          [
            'UPDATE gradebook.aluno SET conselho_anterior=true WHERE id=991242',
            /conselho_anterior_por/u,
          ],
        ] as const) {
          await tx.unsafe('SAVEPOINT acl_negative');
          await expect(tx.unsafe(query)).rejects.toThrow(message);
          await tx.unsafe('ROLLBACK TO SAVEPOINT acl_negative');
        }
        throw new Error('synthetic-acl-1128-rollback');
      }),
    ).rejects.toThrow('synthetic-acl-1128-rollback');
    expect(await academicCounts()).toEqual(factsBefore);
  });
  it('runs the synthetic deployment proof and removes its committed row', async () => {
    expect(
      await provePortalHyperdriveV1(
        { connectionString: urlAs('student_portal_app') },
        '11111111111111111111111111111111',
      ),
    ).toBe(true);
    expect(
      (
        await admin`SELECT count(*)::int AS n FROM student_portal.setting
      WHERE scope_key='runtime-705-11111111111111111111111111111111'`
      )[0]?.n,
    ).toBe(0);
    expect(
      await provePortalHyperdriveV1(
        { connectionString: urlAs(target.username) },
        '22222222222222222222222222222222',
      ),
    ).toBe(false);
  });
  it('connects as the dedicated role and commits through the actual postgres.js adapter', async () => {
    expect((await portal`SELECT current_user AS role`)[0]?.role).toBe('student_portal_app');
    await yearTransactionV1(persistenceSql, 2026, (tx) => openAccountsV1(tx, 2026, [ACCOUNT]));
    expect(await storeTransactionV1(persistenceSql, (tx) => tx.findAccount(ACCOUNT))).toEqual({
      id: ACCOUNT,
      studentUid: ACCOUNT,
      state: 'pending-activation',
      blocked: false,
      version: 0,
      securityVersion: 0,
    });
  });

  it('rolls back failed work on the real connection', async () => {
    await expect(
      portal.begin(async (tx) => {
        await tx`UPDATE student_portal.account SET blocked=true WHERE id=${ACCOUNT}`;
        throw new Error('synthetic-rollback');
      }),
    ).rejects.toThrow('synthetic-rollback');
    expect(
      (await portal`SELECT blocked FROM student_portal.account WHERE id=${ACCOUNT}`)[0]?.blocked,
    ).toBe(false);
  });

  it('stores verifier JSON objects through postgres.js without double encoding', async () => {
    const verifier = {
      algorithm: 'synthetic-kdf',
      parameters: { cost: 1 },
      salt: 'synthetic-salt',
      pepperVersion: 1,
      digest: 'synthetic-digest',
    };
    await storeTransactionV1(persistenceSql, async (tx) => {
      await tx.saveCredentials({
        accountId: ACCOUNT,
        credentialId: 's'.repeat(32),
        keyVersion: 1,
        state: 'active',
        password: verifier,
      });
    });
    expect(
      (
        await portal`SELECT jsonb_typeof(password_verifier) AS kind FROM student_portal.password_credential WHERE account_id=${ACCOUNT}`
      )[0]?.kind,
    ).toBe('object');
    expect(
      await storeTransactionV1(persistenceSql, (tx) => tx.readCredentials(ACCOUNT)),
    ).toMatchObject({ password: verifier });
  });

  it('denies academic tables, DDL and the school years while allowing the narrow views', async () => {
    for (const view of ['academic_student_v1', 'student_year_v1'])
      expect(await portal.unsafe(`SELECT count(*)::int AS n FROM student_portal.${view}`)).toEqual([
        { n: 1 },
      ]);
    // The year of birth is the PIN of the first access: only the Portal reads it.
    expect(await portal`SELECT * FROM student_portal.student_birth_v1`).toEqual([]);
    expect(await gradebook`SELECT count(*)::int AS n FROM student_portal.student_year_v1`).toEqual([
      { n: 1 },
    ]);
    await expect(gradebook`SELECT * FROM student_portal.student_birth_v1`).rejects.toMatchObject({
      code: '42501',
    });
    for (const query of [
      'SELECT student_portal.open_school_year_v1(2027::smallint)',
      'SELECT * FROM student_portal.remove_school_year_v1(2025::smallint)',
      'SELECT * FROM gradebook.aluno LIMIT 0',
      'UPDATE gradebook.aluno SET nome=nome WHERE false',
      'CREATE TABLE student_portal.forbidden_test(id integer)',
      'CREATE ROLE forbidden_portal_test',
    ])
      await expect(portal.unsafe(query)).rejects.toMatchObject({ code: '42501' });
  });

  it('denies both API roles the private schema and privileged functions', async () => {
    for (const sql of [anonymous, authenticated])
      for (const query of [
        'SELECT * FROM student_portal.account LIMIT 0',
        'SELECT * FROM student_portal.student_year_v1 LIMIT 0',
        'SELECT * FROM student_portal.student_birth_v1 LIMIT 0',
        'SELECT student_portal.ensure_year_coordination_v1(2026::smallint)',
        'SELECT student_portal.open_school_year_v1(2027::smallint)',
        'SELECT * FROM student_portal.school_year_counts_v1(2026::smallint)',
        'SELECT * FROM student_portal.remove_school_year_v1(2025::smallint)',
      ])
        await expect(sql.unsafe(query), query).rejects.toMatchObject({ code: '42501' });
  });

  it('drops the unused reset guard and denies ADM the Portal tables', async () => {
    expect(
      (
        await admin`SELECT to_regprocedure('student_portal.inspect_year_reset_guard_v1(smallint)') AS guard`
      )[0],
    ).toEqual({ guard: null });
    await expect(gradebook`SELECT * FROM student_portal.account LIMIT 0`).rejects.toMatchObject({
      code: '42501',
    });
    await expect(gradebook`DELETE FROM student_portal.account WHERE false`).rejects.toMatchObject({
      code: '42501',
    });
  });

  it('keeps the account when its student leaves a year, and never without the person', async () => {
    await expect(
      admin.begin(async (tx) => {
        await tx`DELETE FROM gradebook.vinculo WHERE aluno_id=1`;
        await tx`DELETE FROM gradebook.aluno WHERE id=1`;
        await tx`DELETE FROM gradebook.student_identity WHERE id=${ACCOUNT}`;
      }),
    ).rejects.toMatchObject({
      code: expect.stringMatching(/^(23503|23001)$/),
      constraint_name: 'account_student_uid_fk_v1',
    });
  });

  it('uses the bounded runtime connection and closes it after reading', async () => {
    expect(
      await withPortalSqlV1({ connectionString: urlAs('student_portal_app') }, (sql) =>
        storeTransactionV1(sql, (tx) => tx.findAccount(ACCOUNT)),
      ),
    ).toMatchObject({ id: ACCOUNT, blocked: false });
    expect(
      (
        await admin`SELECT count(*)::int AS count FROM pg_stat_activity
      WHERE application_name='student-portal-v1'`
      )[0]?.count,
    ).toBe(0);
  });

  it('refuses a privileged connection before calling the application', async () => {
    let called = false;
    await expect(
      withPortalSqlV1({ connectionString: urlAs(target.username) }, async () => {
        called = true;
      }),
    ).rejects.toThrow('student-portal-database-unavailable');
    expect(called).toBe(false);
  });

  it('bounds lock waits and closes the failed runtime connection', async () => {
    await admin.begin(async (held) => {
      await held`SELECT id FROM student_portal.account WHERE id=${ACCOUNT} FOR UPDATE`;
      const started = Date.now();
      await expect(
        withPortalSqlV1({ connectionString: urlAs('student_portal_app') }, (sql) =>
          storeTransactionV1(sql, (tx) => tx.lockAccounts([ACCOUNT])),
        ),
      ).rejects.toThrow('student-portal-database-unavailable');
      expect(Date.now() - started).toBeLessThan(5000);
    });
    expect(
      (
        await admin`SELECT count(*)::int AS count FROM pg_stat_activity
      WHERE application_name='student-portal-v1'`
      )[0]?.count,
    ).toBe(0);
  });
});

const actorDigest = 'a'.repeat(64);
const proofDigest = (index: number) => index.toString(16).padStart(64, '0');
async function lockedProof(
  operation: 'prepare' | 'consume',
  index: number,
  year = 2025,
  actor = actorDigest,
) {
  return gradebook.begin(async (tx) => {
    await tx.unsafe(
      operation === 'consume'
        ? 'SELECT pg_advisory_xact_lock(613,0)'
        : 'SELECT pg_advisory_xact_lock_shared(613,0)',
    );
    await tx`SELECT pg_advisory_xact_lock(613,${year})`;
    const result = await tx.unsafe(
      `SELECT student_portal.${operation}_year_reset_v1($1::smallint,$2,$3) AS state`,
      [year, actor, proofDigest(index)],
    );
    return result[0]?.state;
  });
}

describe('native private reset proof support #706', () => {
  it('requires the caller lock protocol and denies public/Portal roles and direct ADM table access', async () => {
    await expect(
      gradebook`SELECT student_portal.prepare_year_reset_v1(2025::smallint,${actorDigest},${proofDigest(1)})`,
    ).rejects.toMatchObject({ code: '55000' });
    for (const sql of [portal, anonymous, authenticated]) {
      await expect(
        sql`SELECT student_portal.prepare_year_reset_v1(2025::smallint,${actorDigest},${proofDigest(1)})`,
      ).rejects.toMatchObject({ code: '42501' });
    }
    await expect(
      gradebook`SELECT * FROM student_portal.year_reset_preview_proof LIMIT 0`,
    ).rejects.toMatchObject({ code: '42501' });
  });

  it('refuses a year of the Portal with any grade, even over a proof given before it', async () => {
    expect(await lockedProof('prepare', 2, 2026)).toBe('clear');
    await admin.unsafe(GRADE_2026);
    try {
      expect(await lockedProof('prepare', 3, 2026)).toBe('has-grades');
      expect(await lockedProof('consume', 2, 2026)).toBe('has-grades');
    } finally {
      await admin.unsafe(NO_GRADE_2026);
    }
  });

  it('supports a BN year without Portal accounts and issues a server-bounded proof', async () => {
    expect(await lockedProof('prepare', 4)).toBe('clear');
    const rows = await admin`SELECT academic_year,actor_digest,consumed_at,
      extract(epoch FROM expires_at-issued_at)::int AS seconds
      FROM student_portal.year_reset_preview_proof WHERE token_digest=${proofDigest(4)}`;
    expect(rows[0]).toMatchObject({
      academic_year: 2025,
      actor_digest: actorDigest,
      consumed_at: null,
      seconds: 300,
    });
  });

  it('refuses another actor, year and unknown token without consuming the valid proof', async () => {
    expect(await lockedProof('consume', 4, 2025, 'b'.repeat(64))).toBe('preview-changed');
    expect(await lockedProof('consume', 4, 2024)).toBe('preview-changed');
    expect(await lockedProof('consume', 999)).toBe('preview-changed');
    expect(
      (
        await admin`SELECT consumed_at FROM student_portal.year_reset_preview_proof WHERE token_digest=${proofDigest(4)}`
      )[0]?.consumed_at,
    ).toBeNull();
  });

  it('rejects same-count state changes, expiry and token replay', async () => {
    expect(await lockedProof('prepare', 5)).toBe('clear');
    await admin`UPDATE student_portal.academic_revision SET reset_counter=reset_counter+1 WHERE academic_year=2025`;
    expect(await lockedProof('consume', 5)).toBe('preview-changed');
    expect(await lockedProof('prepare', 6)).toBe('clear');
    await admin`UPDATE student_portal.year_reset_preview_proof
      SET issued_at=statement_timestamp()-interval '10 minutes',expires_at=statement_timestamp()-interval '5 minutes'
      WHERE token_digest=${proofDigest(6)}`;
    expect(await lockedProof('consume', 6)).toBe('preview-changed');
    expect(await lockedProof('prepare', 7)).toBe('clear');
    expect(await lockedProof('consume', 7)).toBe('clear');
    expect(await lockedProof('consume', 7)).toBe('preview-changed');
  });

  it('rolls back proof consumption with a failed physical transaction', async () => {
    expect(await lockedProof('prepare', 8)).toBe('clear');
    await expect(
      gradebook.begin(async (tx) => {
        await tx`SELECT pg_advisory_xact_lock(613,0)`;
        await tx`SELECT pg_advisory_xact_lock(613,2025)`;
        expect(
          (
            await tx`SELECT student_portal.consume_year_reset_v1(2025::smallint,${actorDigest},${proofDigest(8)}) AS state`
          )[0]?.state,
        ).toBe('clear');
        throw new Error('synthetic-reset-failure');
      }),
    ).rejects.toThrow('synthetic-reset-failure');
    expect(
      (
        await admin`SELECT consumed_at,consumed_transaction FROM student_portal.year_reset_preview_proof WHERE token_digest=${proofDigest(8)}`
      )[0],
    ).toMatchObject({ consumed_at: null, consumed_transaction: null });
  });

  it('requires deletion and consumption in the same transaction before removing durable coordination', async () => {
    expect(await lockedProof('prepare', 9, 2024)).toBe('clear');
    await gradebook.begin(async (tx) => {
      await tx`SELECT pg_advisory_xact_lock(613,0)`;
      await tx`SELECT pg_advisory_xact_lock(613,2024)`;
      expect(
        (
          await tx`SELECT student_portal.consume_year_reset_v1(2024::smallint,${actorDigest},${proofDigest(9)}) AS state`
        )[0]?.state,
      ).toBe('clear');
      await tx`DELETE FROM gradebook.ano_letivo WHERE ano=2024`;
      await tx`SELECT student_portal.complete_year_reset_v1(2024::smallint,${actorDigest},${proofDigest(9)})`;
    });
    expect(
      (
        await admin`SELECT
      (SELECT count(*)::int FROM student_portal.academic_revision WHERE academic_year=2024) AS revision,
      (SELECT count(*)::int FROM student_portal.revision_event WHERE academic_year=2024) AS events,
      (SELECT count(*)::int FROM student_portal.year_reset_preview_proof WHERE academic_year=2024) AS proofs`
      )[0],
    ).toMatchObject({ revision: 0, events: 0, proofs: 0 });
    await expect(
      gradebook.begin(async (tx) => {
        await tx`SELECT pg_advisory_xact_lock(613,0)`;
        await tx`SELECT pg_advisory_xact_lock(613,2024)`;
        await tx`SELECT student_portal.complete_year_reset_v1(2024::smallint,${actorDigest},${proofDigest(9)})`;
      }),
    ).rejects.toMatchObject({ code: '55000' });
    expect(
      (await admin`SELECT count(*)::int AS n FROM gradebook.ano_letivo WHERE ano IN (2025,2026)`)[0]
        ?.n,
    ).toBe(2);
  });

  it('rejects completion while the year exists without consuming a new proof', async () => {
    expect(await lockedProof('prepare', 10)).toBe('clear');
    await expect(
      gradebook.begin(async (tx) => {
        await tx`SELECT pg_advisory_xact_lock(613,0)`;
        await tx`SELECT pg_advisory_xact_lock(613,2025)`;
        await tx`SELECT student_portal.consume_year_reset_v1(2025::smallint,${actorDigest},${proofDigest(10)})`;
        await tx`SELECT student_portal.complete_year_reset_v1(2025::smallint,${actorDigest},${proofDigest(10)})`;
      }),
    ).rejects.toMatchObject({ code: '55000' });
    expect(
      (
        await admin`SELECT consumed_at FROM student_portal.year_reset_preview_proof WHERE token_digest=${proofDigest(10)}`
      )[0]?.consumed_at,
    ).toBeNull();
  });

  it('sees what whoever it waited for changed, and refuses the old preview', async () => {
    expect(await lockedProof('prepare', 11)).toBe('clear');
    const observer = asRole(target.username);
    const contender = asRole('gradebook_app');
    const pid = (await contender`SELECT pg_backend_pid() AS pid`)[0]?.pid as number;
    let outcome: Promise<unknown> | undefined;
    await admin.begin(async (held) => {
      await held`SELECT pg_advisory_xact_lock_shared(613,0)`;
      await held`SELECT pg_advisory_xact_lock(613,2025)`;
      outcome = contender.begin(async (tx) => {
        await tx`SET LOCAL lock_timeout='3s'`;
        await tx`SELECT pg_advisory_xact_lock(613,0)`;
        await tx`SELECT pg_advisory_xact_lock(613,2025)`;
        const [row] =
          await tx`SELECT student_portal.consume_year_reset_v1(2025::smallint,${actorDigest},${proofDigest(11)}) AS state`;
        return row?.state;
      });
      expect(await waitingV1(observer, pid)).toBe(true);
      await held`UPDATE student_portal.academic_revision SET reset_counter=reset_counter+1 WHERE academic_year=2025`;
    });
    expect(await outcome).toBe('preview-changed');
  });
});

describe('native removal of a school year', () => {
  it('removes only an empty school year, once, with nothing of the others or of the accounts', async () => {
    const database = gradebookOf(gradebook);
    const actor = '44444444-4444-4444-8444-444444444444';
    await admin`INSERT INTO gradebook.ano_letivo (ano,minimo_aprovacao,max_componentes_conselho) VALUES (2023,60000,2)`;
    // A year not yet coordinated still needs the reset locks; an existing one returns at once.
    await expect(
      gradebook.begin(
        (tx) => tx`SELECT student_portal.ensure_year_coordination_v1(2023::smallint)`,
      ),
    ).rejects.toThrow('year-reset-locks-required');
    await gradebook.begin(
      (tx) => tx`SELECT student_portal.ensure_year_coordination_v1(2026::smallint)`,
    );
    await gradebook.begin(async (tx) => {
      await tx`SELECT pg_advisory_xact_lock_shared(613,0)`;
      await tx`SELECT pg_advisory_xact_lock(613,2023)`;
      await tx`SELECT student_portal.ensure_year_coordination_v1(2023::smallint)`;
    });
    const command = await removalOf(database, actor, 2023);
    expect(await schoolYear(database, actor, command)).toEqual({
      contractVersion: 1,
      state: 'ready',
      operation: 'remove',
      year: 2023,
      deletedRows: 1,
      photoFilesLeft: 0,
    });
    expect(await schoolYear(database, actor, command)).toEqual({
      contractVersion: 1,
      state: 'preview-changed',
    });
    expect(
      (
        await admin`SELECT ano FROM gradebook.ano_letivo WHERE ano IN (2023,2025,2026) ORDER BY ano`
      ).map((row) => row.ano),
    ).toEqual([2025, 2026]);
    expect((await admin`SELECT id::text FROM student_portal.account`).map((row) => row.id)).toEqual(
      [ACCOUNT],
    );
  });
});

describe('native auxiliary reset revisions', () => {
  it('moves current diagnostic evidence across years and keeps identical observations unchanged', async () => {
    await admin`INSERT INTO gradebook.ano_letivo (ano,minimo_aprovacao,max_componentes_conselho)
      VALUES (2021,60000,2),(2022,60000,2)`;
    const database = createGradebookPostgresDatabaseFromSqlV1(
      gradebook as unknown as GradebookPostgresSqlV1,
    );
    const observation = (year: number) => ({
      version: 1 as const,
      academicYear: year,
      fileName: 'synthetic-reset-diagnostics.xlsx',
      sha256: 'e'.repeat(64),
      diagnostics: [
        {
          key: 'synthetic-finding',
          severity: 'blocking-error' as const,
          code: 'invalid-text' as const,
          message: 'Synthetic finding',
          recommendedAction: 'Check synthetic fixture',
          fieldKind: 'assessment' as const,
        },
      ],
    });
    expect(await replaceGradebookImportDiagnosticsSnapshotV1(database, observation(2021))).toBe(1);
    const before =
      await admin`SELECT reset_counter FROM student_portal.academic_revision WHERE academic_year=2021`;
    expect(await replaceGradebookImportDiagnosticsSnapshotV1(database, observation(2021))).toBe(0);
    expect(
      await admin`SELECT reset_counter FROM student_portal.academic_revision WHERE academic_year=2021`,
    ).toEqual(before);
    expect(await replaceGradebookImportDiagnosticsSnapshotV1(database, observation(2022))).toBe(2);
    expect(
      (
        await admin`SELECT count(*)::integer AS n FROM gradebook.importacao_diagnostico WHERE ano=2021`
      )[0]?.n,
    ).toBe(0);
    expect(
      (
        await admin`SELECT count(*)::integer AS n FROM gradebook.importacao_diagnostico WHERE ano=2022`
      )[0]?.n,
    ).toBe(1);
    expect(
      (
        await admin`SELECT count(*)::integer AS n FROM student_portal.revision_event WHERE academic_year IN (2021,2022) AND NOT affects_academic`
      )[0]?.n,
    ).toBe(3);
  });
});

describe('native import reset revisions', () => {
  it('commits buffered writes before one revision and does not revise an identical import', async () => {
    await admin`SELECT setval(pg_get_serial_sequence('gradebook.aluno','id'),100)`;
    const queries: string[] = [];
    let failRevision = false;
    const database = createGradebookPostgresDatabaseFromSqlV1({
      unsafe: () => {
        throw new Error('outside-import-transaction');
      },
      begin: (operation) =>
        gradebook.begin(async (tx) =>
          operation({
            typed: (value, oid) => tx.typed(value, oid),
            async unsafe(query, parameters = []) {
              queries.push(query);
              if (failRevision && query.includes('record_gradebook_change_v1'))
                throw new Error('synthetic-finalizer-failure');
              return tx.unsafe(query, [...parameters] as never[]);
            },
          }),
        ) as ReturnType<GradebookPostgresSqlV1['begin']>,
    } as GradebookPostgresSqlV1);
    const service = createGradebookImportService(database);
    const manifest = {
      fileName: 'synthetic-reset-import.xlsx',
      sha256: 'f'.repeat(64),
      parserVersion: 'synthetic-v1',
    };
    expect(
      await service.execute({
        transportVersion: 9,
        operation: 'persist-relacao',
        manifest,
        ano: 2020,
        turmas: [
          {
            codigo: 'T20',
            nome: 'SYNTHETIC CLASS',
            etapa: 6,
            turno: 'MATUTINO',
            alunos: [[1, 'SYNTHETIC IMPORT STUDENT', 0]],
          },
        ],
      }),
    ).toMatchObject({ state: 'applied' });
    const term = (trimestre: 1 | 2 | 3) => ({
      trimestre,
      definitionSnapshotVersion: 1 as const,
      instrumentos: [[1, 10000, 'SYNTHETIC ASSESSMENT']] as const,
      alunos: [[1, [3000], 3000]] as const,
    });
    const notes = {
      transportVersion: 9 as const,
      operation: 'persist-notas' as const,
      granularObservationVersion: 1 as const,
      manifest,
      ano: 2020,
      professor: 'SYNTHETIC TEACHER',
      ofertas: [
        {
          turmaCodigo: 'T20',
          disciplina: 'SYNTHETIC SUBJECT',
          trimestres: [term(1), term(2), term(3)] as const,
          recuperacao: [],
        },
      ],
    };
    queries.length = 0;
    expect(await service.execute(notes)).toMatchObject({ state: 'applied' });
    const eventIndex = queries.findIndex((query) => query.includes('record_gradebook_change_v1'));
    const bufferIndexes = queries.flatMap((query, index) =>
      query.includes('jsonb_to_recordset') ? [index] : [],
    );
    expect(bufferIndexes.length).toBeGreaterThan(0);
    expect(bufferIndexes.every((index) => index < eventIndex)).toBe(true);
    expect(queries.filter((query) => query.includes('record_gradebook_change_v1'))).toHaveLength(1);
    // #1225: logical refusals must reach the physical rollback boundary as well.
    const snapshot = async () => {
      const tables = await admin`SELECT table_schema,table_name FROM information_schema.tables
        WHERE table_schema IN ('gradebook','student_portal') AND table_type='BASE TABLE'
        ORDER BY table_schema,table_name`;
      const state: Record<string, unknown> = {};
      for (const table of tables) {
        const schema = String(table.table_schema),
          name = String(table.table_name);
        if (!/^[a-z_][a-z_0-9]*$/u.test(schema) || !/^[a-z_][a-z_0-9]*$/u.test(name))
          throw new Error('unsafe-fixture-table');
        state[schema + '.' + name] = await admin.unsafe(
          `SELECT to_jsonb(t) AS row FROM ${schema}.${name} t ORDER BY to_jsonb(t)::text`,
        );
      }
      return state;
    };
    const stable = await snapshot();
    const absent = { ...notes.ofertas[0]!, turmaCodigo: 'SYNTHETIC-MISSING' };
    const unbound = {
      ...notes.ofertas[0]!,
      disciplina: 'SYNTHETIC NEW SUBJECT',
      trimestres: [
        { ...term(1), alunos: [[99, [3000], 3000]] as const },
        term(2),
        term(3),
      ] as const,
    };
    const changedBeforeRefusal = {
      ...notes.ofertas[0]!,
      trimestres: [{ ...term(1), alunos: [[1, [4000], 4000]] as const }, term(2), term(3)] as const,
    };
    for (const ofertas of [[absent], [changedBeforeRefusal, unbound], [unbound]]) {
      queries.length = 0;
      expect(
        await service.execute({ ...notes, professor: 'SYNTHETIC REFUSED TEACHER', ofertas }),
      ).toMatchObject({ state: 'blocked' });
      expect(await snapshot()).toEqual(stable);
      if (ofertas[0] === changedBeforeRefusal)
        expect(
          queries.some(
            (query) =>
              query.includes('jsonb_to_recordset') &&
              /(?:INSERT INTO|UPDATE) gradebook\.nota/u.test(query),
          ),
        ).toBe(true);
      expect(queries.some((query) => query.includes('record_gradebook_change_v1'))).toBe(false);
    }
    const before =
      await admin`SELECT reset_counter FROM student_portal.academic_revision WHERE academic_year=2020`;
    expect(await service.execute(notes)).toMatchObject({ state: 'no-changes' });
    expect(
      await admin`SELECT reset_counter FROM student_portal.academic_revision WHERE academic_year=2020`,
    ).toEqual(before);
    failRevision = true;
    const changed = {
      ...notes,
      ofertas: [
        {
          ...notes.ofertas[0]!,
          trimestres: [
            { ...term(1), alunos: [[1, [4000], 4000]] as const },
            term(2),
            term(3),
          ] as const,
        },
      ],
    };
    await expect(service.execute(changed)).rejects.toThrow('synthetic-finalizer-failure');
    failRevision = false;
    expect(
      await admin`SELECT reset_counter FROM student_portal.academic_revision WHERE academic_year=2020`,
    ).toEqual(before);
    expect(
      (
        await admin`SELECT count(*)::integer AS n FROM gradebook.nota n JOIN gradebook.instrumento i ON i.id=n.instrumento_id JOIN gradebook.oferta o ON o.id=i.oferta_id WHERE o.ano=2020 AND n.valor<>3000`
      )[0]?.n,
    ).toBe(0);
  });
});

describe('native contention of a removal with who writes in the year', () => {
  it('sees what was written while it waited: a grade keeps the year, any other change asks for a new preview', async () => {
    const writer = asRole('student_portal_app');
    const contender = asRole('gradebook_app');
    const database = gradebookOf(contender);
    const actor = '55555555-5555-4555-8555-555555555555';
    const pid = (await contender`SELECT pg_backend_pid() AS pid`)[0]!.pid;
    for (const graded of [true, false]) {
      const command = await removalOf(database, actor, 2026);
      let pending: ReturnType<typeof schoolYear> | undefined;
      await writer.unsafe('BEGIN');
      try {
        await writer`SELECT pg_advisory_xact_lock_shared(613,0)`;
        await writer`SELECT pg_advisory_xact_lock(613,2026)`;
        if (graded) await admin.unsafe(GRADE_2026);
        await writer`UPDATE student_portal.academic_revision SET reset_counter=reset_counter+1 WHERE academic_year=2026`;
        pending = schoolYear(database, actor, command);
        expect(await waitingV1(admin, pid)).toBe(true);
        await writer.unsafe('COMMIT');
        expect(await pending).toEqual({
          contractVersion: 1,
          state: graded ? 'has-grades' : 'preview-changed',
        });
      } finally {
        await writer.unsafe('ROLLBACK');
        await pending?.catch(() => undefined);
        await admin.unsafe(NO_GRADE_2026);
      }
    }
    expect(
      (await admin`SELECT count(*)::integer AS n FROM gradebook.aluno WHERE ano=2026`)[0]?.n,
    ).toBe(1);
  });

  it('leaves nothing of what was still being saved in the year when it was asked', async () => {
    const writer = asRole('student_portal_app');
    const contender = asRole('gradebook_app');
    const database = gradebookOf(contender);
    const actor = '66666666-6666-4666-8666-666666666666';
    const pid = (await contender`SELECT pg_backend_pid() AS pid`)[0]!.pid;
    await adminDatabase.exec(
      inYearSqlV1(2027, 'SELECT student_portal.open_school_year_v1(2027::smallint);'),
    );
    const command = await removalOf(database, actor, 2027);
    let pending: ReturnType<typeof schoolYear> | undefined;
    await writer.begin(async (tx) => {
      await tx`SELECT pg_advisory_xact_lock_shared(613,0)`;
      await tx`SELECT pg_advisory_xact_lock(613,2027)`;
      pending = schoolYear(database, actor, command);
      expect(await waitingV1(admin, pid)).toBe(true);
      await tx`INSERT INTO student_portal.school_calendar_v1(academic_year,days_json,version,updated_by)
        VALUES (2027,'[]',1,${actor})`;
    });
    expect(await pending).toMatchObject({ state: 'ready', operation: 'remove' });
    expect(
      await admin`SELECT 1 FROM student_portal.school_calendar_v1 WHERE academic_year=2027`,
    ).toHaveLength(0);
  });

  it('times out behind a different-year writer without consuming the preview', async () => {
    const writer = asRole('gradebook_app');
    const contender = asRole('gradebook_app');
    const database = gradebookOf(contender);
    const actor = '77777777-7777-4777-8777-777777777777';
    const command = await removalOf(database, actor, 2025);
    await contender.unsafe("SET lock_timeout='100ms'");
    await writer.unsafe('BEGIN');
    try {
      await writer`SELECT pg_advisory_xact_lock_shared(613,0)`;
      await writer`SELECT pg_advisory_xact_lock(613,2026)`;
      await expect(schoolYear(database, actor, command)).rejects.toMatchObject({ code: '55P03' });
    } finally {
      await writer.unsafe('ROLLBACK');
    }
    const digest = await yearResetDigestV1(command.previewRevision);
    expect(
      (
        await admin`SELECT consumed_at FROM student_portal.year_reset_preview_proof WHERE token_digest=${digest}`
      )[0]?.consumed_at,
    ).toBeNull();
    expect(
      (await admin`SELECT count(*)::integer AS n FROM gradebook.ano_letivo WHERE ano=2025`)[0]?.n,
    ).toBe(1);
  });
});

describe('native diagnostic scope race', () => {
  it('restarts before deleting a newly discovered year instead of acquiring locks out of order', async () => {
    await admin`INSERT INTO gradebook.ano_letivo (ano,minimo_aprovacao,max_componentes_conselho)
      VALUES (2027,60000,2),(2028,60000,2)`;
    const connection = asRole('gradebook_app');
    const concurrent = asRole('gradebook_app');
    const other = createGradebookPostgresDatabaseFromSqlV1(
      concurrent as unknown as GradebookPostgresSqlV1,
    );
    const observation = (year: number) => ({
      version: 1 as const,
      academicYear: year,
      fileName: 'synthetic-scope-race.xlsx',
      sha256: '9'.repeat(64),
      diagnostics: [
        {
          key: 'synthetic-scope',
          severity: 'blocking-error' as const,
          code: 'invalid-text' as const,
          message: 'Synthetic',
          recommendedAction: 'Synthetic',
          fieldKind: 'assessment' as const,
        },
      ],
    });
    let injected = false;
    let attempts = 0;
    const database = createGradebookPostgresDatabaseFromSqlV1({
      unsafe: () => {
        throw new Error('outside-transaction');
      },
      begin: (operation) => {
        attempts++;
        return connection.begin(async (tx) =>
          operation({
            typed: (value, oid) => tx.typed(value, oid),
            async unsafe(query, parameters = []) {
              const result = await tx.unsafe(query, [...parameters] as never[]);
              if (!injected && query.includes('SELECT DISTINCT ano')) {
                injected = true;
                await replaceGradebookImportDiagnosticsSnapshotV1(other, observation(2028));
              }
              return result;
            },
          }),
        ) as ReturnType<GradebookPostgresSqlV1['begin']>;
      },
    } as GradebookPostgresSqlV1);
    expect(await replaceGradebookImportDiagnosticsSnapshotV1(database, observation(2027))).toBe(2);
    expect(attempts).toBe(2);
    expect(
      (
        await admin`SELECT ano FROM gradebook.importacao_diagnostico WHERE hash=decode(repeat('9',64),'hex')`
      ).map((row) => row.ano),
    ).toEqual([2027]);
    expect(
      (
        await admin`SELECT count(*)::integer AS n FROM student_portal.revision_event WHERE academic_year IN (2027,2028)`
      )[0]?.n,
    ).toBe(3);
  });
});

describe('native policy persistence and concurrency', () => {
  const school = { kind: 'school' as const, academicYear: 2026 as const };
  const actor = '99999999-9999-4999-8999-999999999999';
  const policy = new PolicyServiceV1(portal as unknown as StudentPortalPostgresSqlV1);

  it('persists complete defaults as JSON and serializes competing CAS commands on real connections', async () => {
    const initialized = await initializePolicyDefaultsFixtureV1(
      portal as unknown as StudentPortalPostgresSqlV1,
    );
    expect(initialized.settings.version).toBe(1);
    expect(
      (
        await portal`SELECT jsonb_typeof(value_json) AS value_kind,jsonb_typeof(source_scope_json) AS source_kind
      FROM student_portal.setting WHERE scope_key='school:2026' AND field_key='accessEnabled'`
      )[0],
    ).toMatchObject({ value_kind: 'boolean', source_kind: 'object' });
    const other = new PolicyServiceV1(
      asRole('student_portal_app') as unknown as StudentPortalPostgresSqlV1,
    );
    const command = (value: Record<string, boolean>) => ({
      contractVersion: 1,
      operation: 'settings-set',
      scope: school,
      value,
      expectedVersion: 1,
      acknowledgeImmediateEffect: true,
      idempotencyKey: crypto.randomUUID(),
    });
    const commands = [command({ accessEnabled: true }), command({ showPartials: true })];
    const results = await Promise.allSettled([
      policy.mutate(actor, commands[0]),
      other.mutate(actor, commands[1]),
    ]);
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    const rejected = results.find((result) => result.status === 'rejected');
    expect(rejected?.status === 'rejected' && rejected.reason.message).toBe(
      'student-portal-policy-version-conflict',
    );
    const winner = results.findIndex((result) => result.status === 'fulfilled');
    const won = results[winner]!;
    expect(await policy.mutate(actor, commands[winner])).toEqual(
      won.status === 'fulfilled' ? won.value : null,
    );
    expect((await policy.read(school)).version).toBe(2);
  });

  it('follows the student to another class in the next read, without a new version of their own options', async () => {
    await adminDatabase.exec(`INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES
        (900010,2026,'S707','SYNTHETIC POLICY CLASS',6,'TESTE'),(900011,2026,'S708','SYNTHETIC POLICY NEXT CLASS',6,'TESTE');
      INSERT INTO gradebook.aluno(id,ano,nome) VALUES (900021,2026,'SYNTHETIC POLICY NATIVE STUDENT');
      INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id) VALUES (2026,900010,2,900021);
      INSERT INTO student_portal.account(id,student_uid,auth_state)
        SELECT student_uid,student_uid,'pending-activation' FROM gradebook.aluno WHERE id=900021;`);
    const [row] =
      await portal`SELECT account_id FROM student_portal.student_year_v1 WHERE student_id=900021`;
    const scope = {
      kind: 'account' as const,
      academicYear: 2026,
      accountId: String(row!.account_id),
    };
    const next = { kind: 'class' as const, academicYear: 2026, classId: 900011 };
    await policy.mutate(actor, {
      contractVersion: 1,
      operation: 'settings-set',
      scope: next,
      value: { showFinalResult: true },
      expectedVersion: (await policy.read(next)).version,
      acknowledgeImmediateEffect: true,
      idempotencyKey: crypto.randomUUID(),
    });
    const before = await policy.readSnapshot(scope);
    expect(before.classId).toBe(900010);
    expect(before.settings.value.showFinalResult).toBe(false);
    await gradebook.begin(async (tx) => {
      await tx`SELECT pg_advisory_xact_lock_shared(613,0)`;
      await tx`SELECT pg_advisory_xact_lock(613,2026)`;
      await tx`UPDATE gradebook.vinculo SET turma_id=900011 WHERE aluno_id=900021`;
    });
    const after = await policy.readSnapshot(scope);
    expect(after.classId).toBe(900011);
    expect(after.settings.value.showFinalResult).toBe(true);
    expect(after.policyVersion).not.toBe(before.policyVersion);
    expect(after.settings.version).toBe(before.settings.version);
  });

  it('rolls back policy and command receipt with a failed publication composition', async () => {
    const before = await policy.readSnapshot(school);
    const key = crypto.randomUUID();
    await expect(
      portal.begin(async (tx) => {
        await policy.mutateInTransaction(tx as unknown as StudentPortalPostgresSqlV1, actor, {
          contractVersion: 1,
          operation: 'settings-set',
          scope: school,
          value: { showFinalResult: true },
          expectedVersion: before.settings.version,
          acknowledgeImmediateEffect: true,
          idempotencyKey: key,
        });
        throw new Error('synthetic-native-policy-publication-rollback');
      }),
    ).rejects.toThrow('synthetic-native-policy-publication-rollback');
    expect(await policy.readSnapshot(school)).toEqual(before);
    expect(
      (
        await portal`SELECT count(*)::integer AS n FROM student_portal.operation_receipt WHERE idempotency_key=${key}`
      )[0]?.n,
    ).toBe(0);
  });
});

describe('native first card and exit from the school', () => {
  const actor = '88888888-8888-4888-8888-888888888888';
  const cryptography = new PortalCryptoV1(
    new Map([[1, new Uint8Array(32).fill(21)]]),
    new Map([[1, new Uint8Array(32).fill(22)]]),
  );
  let accountId: string;

  it('opens one account for two first cards asked at once', async () => {
    await adminDatabase.exec(`INSERT INTO gradebook.aluno(id,ano,nome) VALUES (900020,2026,'SYNTHETIC LIFECYCLE STUDENT');
      INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id) VALUES (2026,900010,1,900020);`);
    await registerStudentsV1(adminDatabase);
    const [student] =
      await portal`SELECT account_id,has_account FROM student_portal.student_year_v1 WHERE student_id=900020`;
    expect(student!.has_account).toBe(false);
    accountId = String(student!.account_id);
    const outcomes = await Promise.allSettled(
      [portal, asRole('student_portal_app')].map((connection) =>
        new QrServiceV1(
          connection as unknown as StudentPortalPostgresSqlV1,
          cryptography,
          1,
        ).command(actor, {
          contractVersion: 1,
          operation: 'qr-issue',
          academicYear: 2026,
          accountId,
          expectedVersion: 0,
          idempotencyKey: crypto.randomUUID(),
        }),
      ),
    );
    expect(outcomes.filter((outcome) => outcome.status === 'fulfilled')).toHaveLength(1);
    expect(outcomes.find((outcome) => outcome.status === 'rejected')).toMatchObject({
      reason: { message: 'student-portal-qr-version-conflict' },
    });
    expect(
      await portal`SELECT a.version::integer AS version,q.state FROM student_portal.account a
        JOIN student_portal.qr_credential q ON q.account_id=a.id WHERE a.id=${accountId}`,
    ).toEqual([{ version: 1, state: 'active' }]);
  });

  it('finds the account that another year is opening at the same time', async () => {
    await adminDatabase.exec(`INSERT INTO gradebook.aluno(id,ano,nome) VALUES (900039,2026,'SYNTHETIC SECOND STUDENT');
      INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id) VALUES (2026,900010,2,900039);`);
    const [student] =
      await portal`SELECT account_id FROM student_portal.student_year_v1 WHERE student_id=900039`;
    const ids = [String(student!.account_id)];
    const other = asRole('student_portal_app');
    const pid = (await other`SELECT pg_backend_pid() AS pid`)[0]!.pid;
    let second: Promise<unknown> | undefined;
    await persistenceSql.begin(async (tx) => {
      await openAccountsV1(tx, 2026, ids);
      second = (other as unknown as StudentPortalPostgresSqlV1).begin((next) =>
        openAccountsV1(next, 2026, ids),
      );
      expect(await waitingV1(admin, pid)).toBe(true);
    });
    await second;
    expect(await portal`SELECT 1 FROM student_portal.account WHERE id=${ids[0]!}`).toHaveLength(1);
    await admin`DELETE FROM student_portal.account WHERE id=${ids[0]!}`;
  });

  it('refuses at once the session of who left, and an import that fails at the end changes nothing', async () => {
    await openSyntheticSchoolV1(persistenceSql);
    await portal`UPDATE student_portal.account SET auth_state='active' WHERE id=${accountId}`;
    const token = cryptography.randomToken(32);
    await portal`INSERT INTO student_portal.session(id,account_id,token_hash,security_version,expires_at,persistent)
      SELECT gen_random_uuid(),id,${await cryptography.hashOpaqueToken(token)},security_version,now()+interval '1 day',false
      FROM student_portal.account WHERE id=${accountId}`;
    const sessions = new SessionServiceV1(persistenceSql, cryptography);
    let failAtTheEnd = true;
    const database = createGradebookPostgresDatabaseFromSqlV1({
      unsafe: () => {
        throw new Error('outside-transaction');
      },
      begin: (operation) =>
        gradebook.begin(async (tx) =>
          operation({
            typed: (value, oid) => tx.typed(value, oid),
            async unsafe(query, parameters = []) {
              const result = await tx.unsafe(query, [...parameters] as never[]);
              if (failAtTheEnd && query.includes('record_gradebook_change_v1'))
                throw new Error('synthetic-native-after-the-change');
              return result;
            },
          }),
        ) as ReturnType<GradebookPostgresSqlV1['begin']>,
    } as GradebookPostgresSqlV1);
    const service = createGradebookImportService(database);
    const request = {
      transportVersion: 9 as const,
      operation: 'persist-relacao' as const,
      ano: 2026,
      manifest: {
        fileName: 'synthetic-707.xlsx',
        sha256: '7'.repeat(64),
        parserVersion: 'synthetic-v1',
      },
      turmas: [
        {
          codigo: 'S707',
          nome: 'SYNTHETIC POLICY CLASS',
          etapa: 6,
          turno: 'TESTE',
          alunos: [[1, 'SYNTHETIC LIFECYCLE STUDENT', 3] as const],
        },
      ],
    };
    const revision = () =>
      portal`SELECT academic_counter,reset_counter FROM student_portal.academic_revision WHERE academic_year=2026`;
    const before = await revision();
    await expect(service.execute(request)).rejects.toThrow('synthetic-native-after-the-change');
    expect(await revision()).toEqual(before);
    expect(await sessions.read(token, crypto.randomUUID())).toMatchObject({
      state: 'authenticated',
    });
    failAtTheEnd = false;
    expect(await service.execute(request)).toMatchObject({ state: 'applied' });
    expect(await revision()).not.toEqual(before);
    expect(await sessions.read(token, crypto.randomUUID())).toBeNull();
  });
});

describe('native official academic reader and query plan', () => {
  const portalSql = portal as unknown as StudentPortalPostgresSqlV1;
  let revision: string;
  it('reads through only approved views with the production Portal role and preserves source facts', async () => {
    await admin.unsafe(ACADEMIC_FIXTURE_SQL_V1);
    revision = String(
      (
        await portal`SELECT academic_generation||':'||academic_counter::text AS revision FROM student_portal.academic_revision WHERE academic_year=2026`
      )[0]!.revision,
    );
    const result = await readOfficialV1(
      portalSql,
      { academicYear: 2026, studentId: 910001 },
      revision,
    );
    expect(result!.subjects.map((subject) => subject.label)).toEqual(['PORTUGUES', 'MATEMATICA']);
    expect(result!.subjects[1]!.periods[0]!.final).toMatchObject({
      kind: 'score',
      value: 25,
      maximum: 30,
      meetsMinimum: true,
    });
    expect(result!.subjects[1]!.periods[1]!.final).toEqual({ kind: 'absent' });
    expect(result!.subjects[1]!.periods[2]!.final).toMatchObject({
      kind: 'score',
      value: 0,
      meetsMinimum: false,
    });
    const official = await readOfficialInTransactionV1(
      portalSql,
      { academicYear: 2026, studentId: 910001 },
      revision,
    );
    expect(official!.subjects[1]!.officialAnnual).toEqual({
      kind: 'score',
      valueMilli: 99000,
      maximumMilli: null,
      meetsMinimum: null,
    });
    expect(JSON.stringify(result)).not.toMatch(
      /PRIVATE TEACHER|ACADEMIC OTHER|officialAnnual|sourceAm|offerId/,
    );
    expect(
      await readOfficialV1(
        portalSql,
        { academicYear: 2026, studentId: 910001 },
        `${'b'.repeat(32)}:999`,
      ),
    ).toBeNull();
  });
  it('executes a bounded statement plan and rejects a fresh exit', async () => {
    const plan = await portal.unsafe(
      `EXPLAIN (ANALYZE,BUFFERS,FORMAT JSON) ${ACADEMIC_STUDENT_QUERY_V1}`,
      [2026, 910001],
    );
    const report = plan[0]!['QUERY PLAN'][0];
    expect(report.Plan['Actual Rows']).toBe(1);
    expect(report['Execution Time']).toBeLessThan(5000);
    await admin`UPDATE gradebook.vinculo SET situacao=3 WHERE aluno_id=910001`;
    expect(
      await readOfficialV1(portalSql, { academicYear: 2026, studentId: 910001 }, revision),
    ).toBeNull();
  });
});

describe('native authentication locks with real scrypt and separate connections', () => {
  const actor = '88888888-8888-4888-8888-888888888888';
  const cryptography = new PortalCryptoV1(
    new Map([[1, new Uint8Array(32).fill(31)]]),
    new Map([[1, new Uint8Array(32).fill(32)]]),
  );
  const connection = asRole('student_portal_app');
  const primary = persistenceSql;
  const secondary = connection as unknown as StudentPortalPostgresSqlV1;
  const auth = new AuthServiceV1(primary, cryptography, 1, { verify: async () => true });
  const other = new AuthServiceV1(secondary, cryptography, 1, { verify: async () => true });
  const qrService = new QrServiceV1(secondary, cryptography, 1);
  const sessions = new SessionServiceV1(primary, cryptography);
  const readSelf = (
    context: Parameters<typeof readSelfForAccessContextV1>[1],
    tx: StudentPortalPostgresQueryV1,
  ) => readSelfForAccessContextV1(tx, context, crypto.randomUUID());
  let number = 0;
  /** A student with the card in hand, about to create the password. */
  async function fixture() {
    await openSyntheticSchoolV1(primary);
    const studentId = 920001 + number++;
    await admin`INSERT INTO gradebook.aluno(id,ano,nome) VALUES (${studentId},2026,'SYNTHETIC NATIVE AUTH')`;
    await admin`INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id) VALUES (2026,900011,${30 + number},${studentId})`;
    await registerStudentsV1(adminDatabase);
    const accountId = String(
      (
        await portal`SELECT account_id FROM student_portal.student_year_v1 WHERE student_id=${studentId}`
      )[0]!.account_id,
    );
    const scope = { kind: 'account', academicYear: 2026, accountId } as const;
    const version = async () =>
      Number(
        (await portal`SELECT version::text FROM student_portal.account WHERE id=${accountId}`)[0]
          ?.version ?? 0,
      );
    const command = async (operation: string, extra: Record<string, unknown> = {}) => ({
      contractVersion: 1,
      operation,
      academicYear: 2026,
      accountId,
      expectedVersion: await version(),
      idempotencyKey: crypto.randomUUID(),
      ...extra,
    });
    const qr = (await qrService.command(actor, await command('qr-issue'))).qr!;
    const challenge = await auth.challenge(
      { contractVersion: 1, qr, pin: '2001' },
      crypto.randomUUID(),
    );
    if (challenge.state !== 'password-creation')
      throw new Error('synthetic-native-challenge-failed');
    const activate = {
      contractVersion: 1,
      challenge: challenge.challenge,
      password: '482913',
      confirmation: '482913',
      keepConnected: false,
    };
    return { accountId, studentId, scope, version, command, qr, activate };
  }

  it('serves another account login, session, Self and logout while the first login holds its account lock', async () => {
    const first = await fixture(),
      second = await fixture();
    await auth.activate(first.activate, crypto.randomUUID());
    const initial = await auth.activate(second.activate, crypto.randomUUID());
    if (!('token' in initial)) throw new Error('Synthetic activation failed');
    // The account lock of the persistence port (lockAccounts), one statement for every account.
    const pause = pausedPortalQueryV1(primary, (query) =>
      query.includes('ORDER BY a.id FOR UPDATE OF a'),
    );
    const delayed = new AuthServiceV1(pause.sql, cryptography, 1, { verify: async () => true });
    const pending = delayed.login(
      { contractVersion: 1, qr: first.qr, password: '482913', keepConnected: false },
      crypto.randomUUID(),
    );
    try {
      await pause.entered(pending);
      await connection.unsafe("SET lock_timeout='1500ms'");
      const login = await other.login(
        { contractVersion: 1, qr: second.qr, password: '482913', keepConnected: false },
        crypto.randomUUID(),
      );
      expect(login).toHaveProperty('token');
      const concurrentSessions = new SessionServiceV1(secondary, cryptography);
      expect(await concurrentSessions.read(initial.token, crypto.randomUUID())).toMatchObject({
        state: 'authenticated',
      });
      expect(await concurrentSessions.withAuthorized(initial.token, readSelf)).toMatchObject({
        profile: { accountId: second.accountId },
      });
      await concurrentSessions.logout(initial.token, crypto.randomUUID());
      expect(await concurrentSessions.read(initial.token, crypto.randomUUID())).toBeNull();
    } finally {
      pause.release();
      await pending;
      await connection.unsafe('RESET lock_timeout');
    }
  }, 30_000);

  const tenant = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  /** As the composition serves the ADM: the audit wrapper has already queried when it starts. */
  const adminApi = (sql: StudentPortalPostgresSqlV1) =>
    new PortalAdminApiV1(withAuditSqlV1(sql, null), {
      tenantId: tenant,
      cryptoPort: cryptography,
      qrKeyVersion: 1,
      cursorSecret: 'synthetic-native-cursor-1660-'.repeat(3),
    });
  const adminContext = () => ({
    actorId: actor,
    tenantId: tenant,
    requestId: crypto.randomUUID(),
    authenticatedAt: new Date().toISOString(),
    capability: 'platform.settings.write',
  });
  /** A connection with the limits of the production one (runtime/database-v1.ts). */
  async function productionConnection() {
    const sql = asRole('student_portal_app');
    await sql.unsafe("SET lock_timeout='1500ms'");
    await sql.unsafe("SET statement_timeout='5000ms'");
    return sql as unknown as StudentPortalPostgresSqlV1;
  }
  /** Holds the year as a spreadsheet write does, until released. */
  function holdYear() {
    let release!: () => void;
    let entered!: () => void;
    const released = new Promise<void>((resolve) => {
      release = resolve;
    });
    const acquired = new Promise<void>((resolve) => {
      entered = resolve;
    });
    const writer = admin.begin(async (tx) => {
      await tx.unsafe('SELECT pg_advisory_xact_lock_shared(613,0)');
      await tx.unsafe('SELECT pg_advisory_xact_lock(613,2026)');
      await tx.unsafe(
        'SELECT 1 FROM student_portal.academic_revision WHERE academic_year=2026 FOR UPDATE',
      );
      entered();
      await released;
    });
    return { acquired: Promise.race([acquired, writer]), release, writer };
  }

  // Owner request 11/12/2026: 18 spreadsheets saved at once held the year about 3.6 s each, and
  // sign-ins and reads of the ADM gave up behind them.
  it('signs in, reads the marks and serves the ADM reads while a spreadsheet write holds the year', async () => {
    const student = await fixture();
    const signedIn = await auth.activate(student.activate, crypto.randomUUID());
    if (!('token' in signedIn)) throw new Error('synthetic-native-activation-failed');
    const sql = await productionConnection();
    const hold = holdYear();
    try {
      await hold.acquired;
      const started = Date.now();
      const signIns = new AuthServiceV1(sql, cryptography, 1, { verify: async () => true });
      expect(
        await signIns.login(
          { contractVersion: 1, qr: student.qr, password: '482913', keepConnected: false },
          crypto.randomUUID(),
        ),
      ).toHaveProperty('token');
      expect(
        await new SessionServiceV1(sql, cryptography, null, true).withAuthorized(
          signedIn.token,
          readSelf,
        ),
      ).toMatchObject({ profile: { accountId: student.accountId } });
      for (const [operation, scope] of [
        ['birth-year', student.scope],
        ['settings', student.scope],
        ['audit', { kind: 'class', academicYear: 2026, classId: 900011 }],
      ] as const)
        expect(
          await adminApi(sql).query(adminContext(), {
            contractVersion: 1,
            operation,
            scope,
            page: {},
          }),
        ).toMatchObject({ state: operation });
      expect(Date.now() - started).toBeLessThan(3000);
    } finally {
      hold.release();
      await hold.writer;
    }
  }, 30_000);

  it("gives up a change of the ADM at the connection's 1.5 s while the year stays held, and answers unavailable", async () => {
    const student = await fixture();
    const api = adminApi(await productionConnection());
    const block = async () =>
      api.command(
        adminContext(),
        await student.command('block', { blocked: true, confirmed: true }),
      );
    const hold = holdYear();
    try {
      await hold.acquired;
      const started = Date.now();
      expect(await block()).toMatchObject({ state: 'unavailable' });
      const waited = Date.now() - started;
      // The wait for the year ended it, not the statement limit of 5 s.
      expect(waited).toBeGreaterThanOrEqual(1400);
      expect(waited).toBeLessThan(4000);
    } finally {
      hold.release();
      await hold.writer;
    }
    expect(await block()).toMatchObject({ state: 'committed' });
  }, 30_000);

  it('only one concurrent activation commits its single-use proof and session', async () => {
    const fixtureData = await fixture();
    const results = await Promise.all([
      auth.activate(fixtureData.activate, crypto.randomUUID()),
      other.activate(fixtureData.activate, crypto.randomUUID()),
    ]);
    expect(results.filter((result) => 'token' in result)).toHaveLength(1);
    expect(
      results.filter((result) => 'state' in result && result.state === 'unauthenticated'),
    ).toHaveLength(1);
    expect(
      (
        await portal`SELECT count(*)::integer AS n FROM student_portal.session WHERE account_id=${fixtureData.accountId}`
      )[0]?.n,
    ).toBe(1);
  });

  it('login racing with password reset, blocking or QR rotation cannot leave an authorized old session', async () => {
    for (const operation of ['password-reset', 'block', 'qr-regenerate']) {
      const data = await fixture();
      const initial = await auth.activate(data.activate, crypto.randomUUID());
      if (!('token' in initial)) throw new Error('synthetic-native-activation-failed');
      const command = await data.command(operation, {
        confirmed: true,
        ...(operation === 'block' ? { blocked: true } : {}),
      });
      const [login] = await Promise.all([
        auth.login(
          { contractVersion: 1, qr: data.qr, password: '482913', keepConnected: false },
          crypto.randomUUID(),
        ),
        qrService.command(actor, command),
      ]);
      expect(await sessions.read(initial.token, crypto.randomUUID())).toBeNull();
      if ('token' in login)
        expect(await sessions.read(login.token, crypto.randomUUID())).toBeNull();
      if (operation === 'qr-regenerate') {
        const old = await auth.login(
          { contractVersion: 1, qr: data.qr, password: '482913', keepConnected: false },
          crypto.randomUUID(),
        );
        expect(old).toMatchObject({ state: 'unauthenticated' });
      }
    }
  }, 30_000);

  it('asks for the birth year the school has now, and a correction reaches nobody already signed in', async () => {
    const birth = (studentId: number, date: string) =>
      adminDatabase.exec(`SET session_replication_role=replica;
        UPDATE gradebook.student_source_observation_v1 SET birth_date='${date}'
          WHERE id=md5('o'||${studentId})::uuid;
        SET session_replication_role=origin;`);
    const pending = await fixture();
    await birth(pending.studentId, '2002-05-10');
    const pin = (value: string) =>
      auth.challenge({ contractVersion: 1, qr: pending.qr, pin: value }, crypto.randomUUID());
    expect(await pin('2001')).toMatchObject({ state: 'unauthenticated' });
    expect(await pin('2002')).toMatchObject({ state: 'password-creation' });
    const active = await fixture();
    const signed = await auth.activate(active.activate, crypto.randomUUID());
    if (!('token' in signed)) throw new Error('synthetic-native-activation-failed');
    const [login] = await Promise.all([
      auth.login(
        { contractVersion: 1, qr: active.qr, password: '482913', keepConnected: false },
        crypto.randomUUID(),
      ),
      birth(active.studentId, '2003-05-10'),
    ]);
    if (!('token' in login)) throw new Error('synthetic-native-login-failed');
    for (const { token } of [signed, login])
      expect(await sessions.read(token, crypto.randomUUID())).toMatchObject({
        state: 'authenticated',
      });
  });

  it('commits distributed failure counters without losing increments and revokes only the selected session', async () => {
    const data = await fixture();
    const signed = await auth.activate(data.activate, crypto.randomUUID());
    if (!('token' in signed)) throw new Error('synthetic-native-activation-failed');
    const bad = { contractVersion: 1, qr: data.qr, password: '000000', keepConnected: false };
    await Promise.all([
      auth.login(bad, crypto.randomUUID()),
      other.login(bad, crypto.randomUUID()),
    ]);
    expect(
      (
        await portal`SELECT failures FROM student_portal.auth_attempt WHERE account_id=${data.accountId}`
      )[0]?.failures,
    ).toBe(2);
    const second = await auth.login({ ...bad, password: '482913' }, crypto.randomUUID());
    if (!('token' in second)) throw new Error('synthetic-native-login-failed');
    const hash = await cryptography.hashOpaqueToken(signed.token);
    const sessionId = String(
      (await portal`SELECT id FROM student_portal.session WHERE token_hash=${hash}`)[0]!.id,
    );
    const result = await sessions.revoke(actor, {
      contractVersion: 1,
      operation: 'sessions-revoke',
      scope: data.scope,
      sessionId,
      expectedVersion: await data.version(),
      confirmed: true,
      idempotencyKey: crypto.randomUUID(),
    });
    expect(result.version).toBeGreaterThan(0);
    expect(await sessions.read(signed.token, crypto.randomUUID())).toBeNull();
    expect(await sessions.read(second.token, crypto.randomUUID())).toMatchObject({
      state: 'authenticated',
    });
    const classScope = { kind: 'class', academicYear: 2026, classId: 900011 } as const;
    await sessions.revoke(actor, {
      contractVersion: 1,
      operation: 'sessions-revoke',
      scope: classScope,
      expectedVersion: await accountsScopeVersionV1(primary, 2026),
      confirmed: true,
      idempotencyKey: crypto.randomUUID(),
    });
    expect(await sessions.read(second.token, crypto.randomUUID())).toBeNull();
  });
});

describe('native administrative facade and atomic batch receipts', () => {
  const actor = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const tenant = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  const cryptography = new PortalCryptoV1(
    new Map([[1, new Uint8Array(32).fill(41)]]),
    new Map([[1, new Uint8Array(32).fill(42)]]),
  );
  const options = {
    tenantId: tenant,
    cryptoPort: cryptography,
    qrKeyVersion: 1,
    cursorSecret: 'synthetic-native-cursor-713-'.repeat(3),
  };
  const api = new PortalAdminApiV1(persistenceSql, options);
  const other = new PortalAdminApiV1(
    asRole('student_portal_app') as unknown as StudentPortalPostgresSqlV1,
    options,
  );
  const context = () => ({
    actorId: actor,
    tenantId: tenant,
    requestId: crypto.randomUUID(),
    authenticatedAt: new Date().toISOString(),
    capability: 'platform.settings.write',
  });
  const scope = { kind: 'class', academicYear: 2026, classId: 910001 } as const;
  const school = { kind: 'school', academicYear: 2026 } as const;
  let accountIds: string[];
  // An earlier suite marks 910001 as desistente; the admin lists hide students who left the school,
  // so this suite starts from both synthetic students enrolled again.
  beforeAll(async () => {
    await admin`UPDATE gradebook.vinculo SET situacao=NULL WHERE aluno_id IN (910001,910002)`;
    await registerStudentsV1(adminDatabase);
  });

  it('executes the accounts SQL under the restricted role and commits one QR batch across competing connections', async () => {
    const accounts = await api.query(context(), {
      contractVersion: 2,
      operation: 'accounts-read',
      scope,
      page: { limit: 100 },
    });
    if (accounts.state !== 'accounts-read')
      throw new Error(`synthetic-native-accounts-${accounts.state}`);
    // Nobody has an account yet: the two of the class are born with the cards.
    expect(accounts.items.map((item) => item.state)).toEqual([null, null]);
    accountIds = accounts.items.map((item) => item.accountId);
    const request = {
      contractVersion: 1,
      operation: 'qr-batch',
      academicYear: 2026,
      classId: scope.classId,
      accountIds,
      expectedVersion: accounts.scopeVersion,
      mode: 'qr-name',
      confirmed: true,
      idempotencyKey: crypto.randomUUID(),
    };
    const [first, replay] = await Promise.all([
      api.command(context(), request),
      other.command(context(), request),
    ]);
    if (first.state !== 'qr' || replay.state !== 'qr')
      throw new Error(`synthetic-native-qr-${first.state}-${replay.state}`);
    expect(first.cards).toHaveLength(2);
    expect(replay.cards).toEqual(first.cards);
    expect(replay.version).toBe(first.version);
    expect(JSON.stringify(first)).not.toMatch(/birth|password|verifier|pin|tokenHash/);
    expect(
      await portal`SELECT count(*)::integer AS n FROM student_portal.account
        WHERE id IN ${portal(accountIds)}`,
    ).toEqual([{ n: 2 }]);
    expect(
      await api.query(context(), {
        contractVersion: 1,
        operation: 'birth-year',
        scope: { kind: 'account', academicYear: 2026, accountId: accountIds[0] },
        page: {},
      }),
    ).toMatchObject({ state: 'birth-year', year: '2001' });
    const sessions = await api.query(context(), {
      contractVersion: 2,
      operation: 'sessions-read',
      scope,
      page: {},
    });
    expect(sessions.state).toBe('sessions-read');
  });

  it('keeps timestamp microseconds in scoped audit cursors and exposes raw IP only within retention', async () => {
    await portal.unsafe(
      `UPDATE student_portal.audit_event SET occurred_at=date_trunc('second',statement_timestamp())+interval '0.123456 seconds',
      raw_ip='192.0.2.21',masked_ip='192.0.2.0/24',ip_expires_at=statement_timestamp()+interval '1 day'
      WHERE account_id IN (SELECT value::uuid FROM jsonb_array_elements_text($1::text::jsonb)) AND kind='qr-issued'`,
      [JSON.stringify(accountIds)],
    );
    const request = {
      contractVersion: 1,
      operation: 'audit',
      scope,
      event: 'qr-issued',
      page: { limit: 1 },
    };
    const first = await api.query(context(), request);
    if (first.state !== 'audit') throw new Error(`synthetic-native-audit-${first.state}`);
    expect(first.items).toHaveLength(1);
    expect(first.nextCursor).not.toBeNull();
    const second = await api.query(context(), {
      ...request,
      page: { limit: 1, cursor: first.nextCursor },
    });
    if (second.state !== 'audit') throw new Error(`synthetic-native-audit-page-${second.state}`);
    expect(second.items).toHaveLength(1);
    expect(second.items[0]!.eventId).not.toBe(first.items[0]!.eventId);
    const detail = {
      contractVersion: 1,
      operation: 'audit-detail',
      scope,
      page: {},
      eventId: first.items[0]!.eventId,
    };
    const visible = await api.query(context(), detail);
    expect(visible).toMatchObject({ state: 'audit-detail', ip: '192.0.2.21' });
    await portal`UPDATE student_portal.audit_event SET occurred_at=statement_timestamp()-interval '91 days' WHERE event_id=${detail.eventId}`;
    expect(await api.query(context(), detail)).toMatchObject({
      state: 'audit-detail',
      ip: null,
      ipExpiresAt: null,
    });
    expect(
      await api.query({ ...context(), capability: 'platform.settings.read' }, detail),
    ).toMatchObject({ state: 'forbidden' });
  });

  it('reads accounts, audit and the calendar while a family signs in (owner report 09/11/2026)', async () => {
    await admin.begin(async (tx) => {
      // What the sign-in holds until it commits: no year is removed meanwhile, and its own account.
      await tx.unsafe('SELECT pg_advisory_xact_lock_shared(613,0)');
      await tx.unsafe('SELECT id FROM student_portal.account WHERE id=$1::uuid FOR UPDATE', [
        accountIds[0]!,
      ]);
      await portal.unsafe("SET lock_timeout='200ms'");
      try {
        const reads = await Promise.all([
          api.query(context(), {
            contractVersion: 2,
            operation: 'accounts-read',
            scope,
            page: { limit: 100 },
          }),
          api.query(context(), {
            contractVersion: 1,
            operation: 'audit',
            scope,
            page: { limit: 100 },
          }),
          api.query(context(), {
            contractVersion: 1,
            operation: 'school-calendar',
            scope: school,
            page: {},
          }),
        ]);
        expect(reads.map((read) => read.state)).toEqual([
          'accounts-read',
          'audit',
          'school-calendar',
        ]);
      } finally {
        await portal.unsafe('RESET lock_timeout');
      }
    });
  });

  it('removes the accounts of who left once, across competing connections, with the academic records in place', async () => {
    const students = async () =>
      (await admin`SELECT count(*)::integer AS n FROM gradebook.aluno`)[0]!.n;
    const before = await students();
    await admin`UPDATE gradebook.vinculo SET situacao=4 WHERE aluno_id IN (910001,910002)`;
    const removable = async () => {
      const read = await api.query(context(), {
        contractVersion: 2,
        operation: 'removable-accounts',
        scope: school,
        page: {},
      });
      if (read.state !== 'removable-accounts')
        throw new Error(`synthetic-native-removable-${read.state}`);
      return read;
    };
    const offered = await removable();
    expect(offered.items.map((item) => item.accountId)).toEqual(expect.arrayContaining(accountIds));
    const request = {
      contractVersion: 1,
      operation: 'accounts-remove',
      academicYear: 2026,
      accountIds: offered.items.map((item) => item.accountId),
      expectedVersion: offered.scopeVersion,
      confirmed: true,
      idempotencyKey: crypto.randomUUID(),
    };
    const [first, replay] = await Promise.all([
      api.command(context(), request),
      other.command(context(), request),
    ]);
    if (first.state !== 'committed' || replay.state !== 'committed')
      throw new Error(`synthetic-native-removal-${first.state}-${replay.state}`);
    expect(replay.operationId).toBe(first.operationId);
    expect(replay.version).toBe(first.version);
    expect((await removable()).items).toEqual([]);
    expect(
      await portal`SELECT count(*)::integer AS n FROM student_portal.audit_event WHERE kind='account-removed'`,
    ).toEqual([{ n: offered.items.length }]);
    expect(await students()).toBe(before);
  });
});

describe('H audit retention through native restricted PostgreSQL connections', () => {
  it('isolates concurrent IP metadata, rolls back with the event and physically purges bounded expired data', async () => {
    const other = asRole('student_portal_app');
    const ids = [crypto.randomUUID(), crypto.randomUUID()] as const;
    const make = (eventId: string) =>
      ({
        eventId,
        at: new Date().toISOString(),
        actorId: ACCOUNT,
        accountId: null,
        scope: { kind: 'school', academicYear: 2026 },
        kind: 'settings-changed',
        result: 'success',
        requestId: crypto.randomUUID(),
        version: 1,
        maskedIp: null,
      }) as const;
    await Promise.all(
      [portal, other].map((connection, i) =>
        storeTransactionV1(
          withAuditSqlV1(
            connection as unknown as StudentPortalPostgresSqlV1,
            i ? '2001:db8:abcd:1234::1' : '192.0.2.55',
          ),
          (tx) => tx.appendAudit(make(ids[i]!)),
        ),
      ),
    );
    const rows =
      await portal`SELECT event_id,host(raw_ip) AS ip,masked_ip FROM student_portal.audit_event WHERE event_id IN (${ids[0]},${ids[1]})`;
    expect(rows.find((r) => r.event_id === ids[0])).toMatchObject({
      ip: '192.0.2.55',
      masked_ip: '192.0.2.0/24',
    });
    expect(rows.find((r) => r.event_id === ids[1])).toMatchObject({
      ip: '2001:db8:abcd:1234::1',
      masked_ip: '2001:db8:abcd::/48',
    });
    const clean = crypto.randomUUID();
    await storeTransactionV1(persistenceSql, (tx) => tx.appendAudit(make(clean)));
    expect(
      (await portal`SELECT raw_ip FROM student_portal.audit_event WHERE event_id=${clean}`)[0]!
        .raw_ip,
    ).toBeNull();
    const failed = crypto.randomUUID();
    await expect(
      storeTransactionV1(
        withAuditSqlV1(portal as unknown as StudentPortalPostgresSqlV1, '192.0.2.99'),
        async (tx) => {
          await tx.appendAudit(make(failed));
          throw new Error('synthetic-rollback');
        },
      ),
    ).rejects.toThrow('synthetic-rollback');
    expect(
      await portal`SELECT event_id FROM student_portal.audit_event WHERE event_id=${failed}`,
    ).toHaveLength(0);
    await portal`UPDATE student_portal.audit_event SET occurred_at=statement_timestamp()-interval '91 days',ip_expires_at=statement_timestamp()-interval '1 day'
      WHERE event_id IN (${ids[0]},${ids[1]})`;
    const a = await cleanupPortalV1(portal as unknown as StudentPortalPostgresSqlV1, 1);
    expect(Object.values(a).every((n) => n <= 1)).toBe(true);
    // Other scenarios intentionally left expired synthetic audit; repeated bounded passes drain all.
    for (let i = 0; i < 10; i++)
      await cleanupPortalV1(portal as unknown as StudentPortalPostgresSqlV1, 100);
    expect(
      (
        await portal`SELECT count(*)::integer AS n FROM student_portal.audit_event WHERE raw_ip IS NOT NULL
      AND (ip_expires_at<=statement_timestamp() OR occurred_at<=statement_timestamp()-interval '90 days')`
      )[0]!.n,
    ).toBe(0);
    expect(
      await portal`SELECT event_id FROM student_portal.audit_event WHERE event_id IN (${ids[0]},${ids[1]},${clean})`,
    ).toHaveLength(3);
  });
});

describe('H actual workerd and PostgreSQL application harness', () => {
  it('reaches the restricted database through the real bundled runtime factory', async () => {
    const harness = await createLocalPortalHarnessV1(urlAs('student_portal_app'));
    try {
      const response = await harness.runtime.dispatchFetch(
        'https://aluno.escolaieda.com/harness/admin/query',
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            contractVersion: 1,
            operation: 'health',
            scope: { kind: 'school', academicYear: 2026 },
            page: {},
          }),
        },
      );
      expect(response.status).toBe(200);
      const body = adminResponseV1.parse(await response.json());
      expect(body.state).toBe('health');
      expect(Number(response.headers.get('x-harness-queries'))).toBeGreaterThan(0);
    } finally {
      await harness.close();
    }
  }, 90_000);
});

it('runs synthetic account activation, sessions and bounded load through real workerd/PostgreSQL', async () => {
  await openSyntheticSchoolV1(persistenceSql);
  await admin.unsafe(`INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES(950001,2026,'HLOAD','SYNTHETIC WORKER LOAD',6,'TESTE');
    INSERT INTO gradebook.aluno(id,ano,nome) SELECT 950000+i,2026,'SYNTHETIC WORKER '||i FROM generate_series(1,5) i;
    INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id) SELECT 2026,950001,i,950000+i FROM generate_series(1,5) i;`);
  await registerStudentsV1(adminDatabase);
  // Export is owned by the harness finally, including partial runs and rejected performance gates.
  await runPortalHarnessScenariosV1(urlAs('student_portal_app'));
}, 120_000);

it('quarantines an old synthetic security snapshot before reopening and preserves academic data', async () => {
  const account = (
    await portal`SELECT a.id,a.security_version FROM student_portal.account a
      JOIN student_portal.student_year_v1 s ON s.account_id=a.id WHERE s.student_id=950002`
  )[0]!;
  const cryptography = new PortalCryptoV1(
    new Map([[1, new Uint8Array(32).fill(51)]]),
    new Map([[1, new Uint8Array(32).fill(52)]]),
  );
  const token = cryptography.randomToken(32);
  const tokenHash = await cryptography.hashOpaqueToken(token);
  await portal`INSERT INTO student_portal.session(id,account_id,token_hash,security_version,expires_at,persistent)
    VALUES(gen_random_uuid(),${account.id},${tokenHash},${account.security_version},statement_timestamp()+interval '1 day',true)`;
  const qr = (
    await portal`SELECT credential_id,key_version FROM student_portal.qr_credential WHERE account_id=${account.id} AND state='active'`
  )[0]!;
  const signedQr = `https://aluno.escolaieda.com/access#v1.${qr.credential_id}.${qr.key_version}.${await cryptography.signQr(String(qr.credential_id), Number(qr.key_version))}`;
  const sessions = new SessionServiceV1(persistenceSql, cryptography);
  expect(await sessions.read(token, crypto.randomUUID())).not.toBeNull();
  const academicBefore = (await admin`SELECT count(*)::integer AS n FROM gradebook.aluno`)[0]!.n;
  // An actual SQL snapshot of synthetic security state, restored after a later revocation.
  // This exercises stale data restoration, not a managed pg_dump backup/RPO/RTO service.
  await admin.unsafe(
    'CREATE TEMP TABLE recovery_old_session AS SELECT * FROM student_portal.session',
  );
  await admin.unsafe(
    'CREATE TEMP TABLE recovery_old_qr AS SELECT * FROM student_portal.qr_credential',
  );
  await portal`UPDATE student_portal.session SET revoked_at=statement_timestamp() WHERE token_hash=${tokenHash}`;
  await portal`UPDATE student_portal.qr_credential SET state='revoked',revoked_at=statement_timestamp() WHERE credential_id=${qr.credential_id}`;
  expect(await sessions.read(token, crypto.randomUUID())).toBeNull();
  const closed = await createLocalPortalHarnessV1(urlAs('student_portal_app'), 'false');
  try {
    await admin.unsafe(`UPDATE student_portal.session s SET revoked_at=old.revoked_at FROM recovery_old_session old WHERE old.id=s.id;
      UPDATE student_portal.qr_credential q SET state=old.state,revoked_at=old.revoked_at FROM recovery_old_qr old WHERE old.credential_id=q.credential_id`);
    const response = await closed.runtime.dispatchFetch(
      'https://aluno.escolaieda.com/api/student/session',
      { headers: { cookie: `__Host-student_portal_session=${token}` } },
    );
    expect(response.status).toBe(503);
    // Restoring/quarantining this synthetic backup is owner-only setup, never a Portal API operation.
    const sql = admin as unknown as StudentPortalPostgresSqlV1;
    const failing: StudentPortalPostgresSqlV1 = {
      unsafe: (query, args) => sql.unsafe(query, args),
      begin: (op) =>
        sql.begin((tx) =>
          op({
            unsafe: (query, args) => {
              if (query.includes('UPDATE student_portal.password_credential'))
                throw new Error('synthetic-quarantine-crash');
              return tx.unsafe(query, args);
            },
          }),
        ),
    };
    await expect(quarantineSyntheticRestoreV1(failing, 'closed')).rejects.toThrow(
      'synthetic-quarantine-crash',
    );
    expect(
      (await portal`SELECT blocked FROM student_portal.account WHERE id=${account.id}`)[0]!.blocked,
    ).toBe(false);
    await quarantineSyntheticRestoreV1(sql, 'closed');
    expect(await sessions.read(token, crypto.randomUUID())).toBeNull();
    expect(
      await new AuthServiceV1(sql, cryptography, 1, { verify: async () => false }).login(
        { contractVersion: 1, qr: signedQr, password: '013579', keepConnected: false },
        crypto.randomUUID(),
      ),
    ).toMatchObject({ state: 'unauthenticated' });
    expect(
      (
        await portal`SELECT count(*)::integer AS n FROM student_portal.qr_credential WHERE state='active'`
      )[0]!.n,
    ).toBe(0);
    expect(
      (
        await portal`SELECT count(*)::integer AS n FROM student_portal.password_credential WHERE password_verifier IS NOT NULL`
      )[0]!.n,
    ).toBe(0);
    expect((await admin`SELECT count(*)::integer AS n FROM gradebook.aluno`)[0]!.n).toBe(
      academicBefore,
    );
  } finally {
    await closed.close();
  }
}, 90_000);

it('releases approved BN data and unpublishes it through actual workerd and PostgreSQL', async () => {
  await admin.unsafe(
    ACADEMIC_FIXTURE_SQL_V1.replaceAll('910', '960')
      .replaceAll('S710', 'H714A')
      .replaceAll('S712', 'H714B')
      .replaceAll('SYNTHETIC PRIVATE TEACHER', 'SYNTHETIC H WORKER TEACHER')
      .replaceAll('MATEMATICA', 'SYNTHETIC WORKER MATH')
      .replaceAll('PORTUGUES', 'SYNTHETIC WORKER LANGUAGE'),
  );
  const account = (
    await admin`INSERT INTO student_portal.account(id,student_uid,auth_state)
      SELECT student_uid,student_uid,'active' FROM gradebook.aluno WHERE id=960001 RETURNING id`
  )[0]!;
  const cryptography = new PortalCryptoV1(
    new Map([[1, new Uint8Array(32).fill(51)]]),
    new Map([[1, new Uint8Array(32).fill(52)]]),
  );
  const token = cryptography.randomToken(32);
  await portal`INSERT INTO student_portal.session(id,account_id,token_hash,security_version,expires_at,persistent)
    VALUES(gen_random_uuid(),${account.id},${await cryptography.hashOpaqueToken(token)},0,statement_timestamp()+interval '1 day',true)`;
  // Like a real import, the recorded change prepares the V2 edition that the release will approve.
  await recordMarksV1(adminDatabase, 2026);
  await proveWorkerPublicationV1(urlAs('student_portal_app'), String(account.id), token);
}, 90_000);

it('fails closed at native lock timeout and keeps maintenance diagnostics readable', async () => {
  const account = (
    await portal`SELECT a.id,a.security_version FROM student_portal.account a
      JOIN student_portal.student_year_v1 s ON s.account_id=a.id WHERE s.student_id=960001`
  )[0]!;
  const cryptography = new PortalCryptoV1(
    new Map([[1, new Uint8Array(32).fill(51)]]),
    new Map([[1, new Uint8Array(32).fill(52)]]),
  );
  const token = cryptography.randomToken(32);
  await portal`INSERT INTO student_portal.session(id,account_id,token_hash,security_version,expires_at,persistent)
    VALUES(gen_random_uuid(),${account.id},${await cryptography.hashOpaqueToken(token)},${account.security_version},statement_timestamp()+interval '1 day',true)`;
  await proveWorkerLockTimeoutV1(
    urlAs('student_portal_app'),
    portal as unknown as StudentPortalPostgresSqlV1,
    asRole('student_portal_app') as unknown as StudentPortalPostgresSqlV1,
    token,
  );
}, 90_000);
