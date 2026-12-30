// @vitest-environment node
import { installResetSchemaFixtureV1 } from '../../student-portal/year-reset/schema-fixture';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRelationalCouncilV3 } from '../../../server/gradebook/application/council/relational-council-v3';
import { createCouncilWorkspaceRequestHandlerV1 } from '../../../server/gradebook/http/council-routes-v1';
import {
  ATTENDANCE_TURNS_V1,
  ATTENDANCE_TURN_WAIT_MS_V1,
  createStudentRecordsV1,
  readKeptFrequencyV1,
  takeAttendanceTurnV1,
} from '../../../server/gradebook/application/records/student-records-v1';
import { studentRecordsResponseMatchesV1 } from '../../../shared/gradebook-contracts/records/student-records-v1';
import {
  handleReportCardSealsRequestV1,
  handleStudentRecordsRequestV1,
} from '../../../server/gradebook/http/student-records-routes-v1';
import { adminSessionCookieV1, testEnv } from '../../fixtures';
import type { RuntimeEnv } from '../../../server/env';
import {
  createGradebookPostgresDatabaseFromSqlV1,
  type GradebookPostgresDatabaseV1,
} from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
import {
  COUNCIL_RESET_SCHOOL_PHRASE_V3,
  RELATIONAL_COUNCIL_LIMITS_V3,
  relationalCouncilBlankRecoveryV3,
  relationalCouncilVotableV3,
} from '../../../shared/gradebook-contracts/council/relational-council-v3';
import { YEAR_POINTS_COLUMNS_SQL_V1 } from '../../support/school-database-v1';

const ACTOR = '11111111-1111-4111-8111-111111111111';
const OTHER_ACTOR = '22222222-2222-4222-8222-222222222222';
// A year with one class more than a reading covers, and one whose only class is too large to read.
const CROWDED_YEAR = 2024;
const OVERSIZED_YEAR = 2023;
let pg: PGlite;
let database: GradebookPostgresDatabaseV1;
/** How many values went apart from each statement sent to the database. */
const boundV1: number[] = [];

beforeAll(async () => {
  pg = new PGlite();
  await pg.exec(readFileSync('migrations/gradebook-simplified/0001_current_schema.sql', 'utf8'));
  await pg.exec(YEAR_POINTS_COLUMNS_SQL_V1);
  await pg.exec(readFileSync('tests/gradebook/fixtures/student-presentation-relation.sql', 'utf8'));
  await pg.exec('CREATE ROLE gradebook_app NOLOGIN NOSUPERUSER NOBYPASSRLS;');
  await pg.exec('GRANT SELECT ON gradebook.student_presentation_v1 TO gradebook_app;');
  await pg.exec(
    readFileSync('migrations/gradebook-simplified/0003_council_session_v3.sql', 'utf8'),
  );
  await pg.exec(
    readFileSync('migrations/gradebook-simplified/0004_council_v3_least_privilege.sql', 'utf8'),
  );
  for (const file of [
    '0023_council_current_state_only_v1.sql',
    '0027_council_recovery_records_v1.sql',
    '0028_council_unused_v1.sql',
    '0029_regiment_recoveries_v1.sql',
    '0031_council_rules_v1.sql',
  ])
    await pg.exec(readFileSync(`migrations/gradebook-simplified/${file}`, 'utf8'));
  await installResetSchemaFixtureV1(pg);
  await pg.exec(`
    INSERT INTO gradebook.ano_letivo VALUES (2026,60000,2),(2025,60000,2),
      (${CROWDED_YEAR},60000,2),(${OVERSIZED_YEAR},60000,2);
    INSERT INTO gradebook.turma (id,ano,codigo,nome,etapa,turno) VALUES
      (10,2026,'6A','TURMA SINTETICA',6,'M'),(11,2026,'6B','TURMA SINTETICA B',6,'M'),
      (12,2026,'6C','TURMA SINTETICA C',6,'M'),
      (20,2025,'6A','TURMA ANTERIOR SINTETICA',6,'M'),
      (30,${OVERSIZED_YEAR},'9Z','TURMA GRANDE SINTETICA',9,'M');
    INSERT INTO gradebook.turma (id,ano,codigo,nome,etapa,turno)
      SELECT 1000+n,${CROWDED_YEAR},'T'||n,'TURMA SINTETICA '||n,6,'M'
      FROM generate_series(1,${RELATIONAL_COUNCIL_LIMITS_V3.classes + 1}) n;
    INSERT INTO gradebook.professor (id,ano,nome) VALUES (1,2026,'DOCENTE SINTETICO');
    INSERT INTO gradebook.disciplina (id,ano,nome) VALUES
      (1,2026,'MATEMATICA'),(2,2026,'PORTUGUES'),(3,2026,'CIENCIAS');
    INSERT INTO gradebook.oferta (id,ano,turma_id,professor_id,disciplina_id) VALUES
      (10,2026,10,1,1),(11,2026,11,1,1),(12,2026,12,1,1),(13,2026,12,1,2),(14,2026,12,1,3);
    INSERT INTO gradebook.aluno (id,ano,nome) VALUES
      (1,2026,'ALUNO ELEGIVEL'),(2,2026,'ALUNO APROVADO'),(3,2026,'ALUNO TRANSFERIDO'),
      (4,2026,'ALUNO AUSENTE NA RECUPERACAO'),(5,2026,'ALUNO SEM RECUPERACAO LANCADA'),
      (6,2026,'ALUNO COM RECUPERACAO PENDENTE'),(7,2026,'ALUNO APROVADO B'),
      (8,2026,'ALUNO COM RECUPERACAO E AUSENCIA');
    INSERT INTO gradebook.vinculo (ano,turma_id,numero,aluno_id,situacao) VALUES
      (2026,10,1,1,NULL),(2026,10,2,2,NULL),(2026,10,3,3,4),
      (2026,11,1,4,NULL),(2026,11,2,5,NULL),(2026,11,3,6,NULL),(2026,11,4,7,NULL),
      (2026,12,1,8,NULL);
    INSERT INTO gradebook.instrumento (id,oferta_id,trimestre,slot,maximo,descricao)
      SELECT o*100+t*10+s,o,t,s,15000,'AVALIACAO SINTETICA'
      FROM generate_series(10,14) o CROSS JOIN generate_series(1,3) t CROSS JOIN generate_series(1,2) s;
    -- Every mark at zero, except the approved students and the third component of class 6C,
    -- with every mark at its maximum.
    INSERT INTO gradebook.nota (instrumento_id,aluno_id,valor)
      SELECT i.id,v.aluno_id,CASE WHEN v.aluno_id IN (2,3,7) OR o.id=14 THEN 15000 ELSE 0 END
      FROM gradebook.instrumento i JOIN gradebook.oferta o ON o.id=i.oferta_id
      JOIN gradebook.vinculo v ON v.turma_id=o.turma_id;
    -- The recoveries: taken and not enough (1), missed in the first term (4) and, for students 5
    -- and 6, not recorded at all. Student 8 missed one in a component and has another still to
    -- be recorded. The regimento is off (a limit of 0) until a test turns it on.
    INSERT INTO gradebook.fechamento (oferta_id,aluno_id,rec1,rec2,rec3,rec_nc_mask,u_fonte)
      VALUES (10,1,10000,10000,10000,0,30000),(11,4,NULL,10000,10000,1,NULL),
        (13,8,NULL,10000,10000,1,NULL);
    INSERT INTO gradebook.aluno (id,ano,nome)
      SELECT 5000+n,${OVERSIZED_YEAR},'ALUNO SINTETICO '||n
      FROM generate_series(1,${RELATIONAL_COUNCIL_LIMITS_V3.students + 1}) n;
    INSERT INTO gradebook.vinculo (ano,turma_id,numero,aluno_id)
      SELECT ${OVERSIZED_YEAR},30,n,5000+n
      FROM generate_series(1,${RELATIONAL_COUNCIL_LIMITS_V3.students + 1}) n;
  `);
  database = createGradebookPostgresDatabaseFromSqlV1({
    async unsafe() {
      throw new Error('outside-transaction');
    },
    async begin(operation) {
      return pg.transaction(async (tx) =>
        operation({
          async unsafe(sql, values = []) {
            boundV1.push(values.length);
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
afterAll(async () => {
  await database?.close();
});

function request(operation: string, extra: Record<string, unknown> = {}) {
  return { contractVersion: 3, operation, year: 2026, classId: 10, ...extra };
}
const CLASSES = { contractVersion: 3, operation: 'classes', year: 2026 };
const mark = (valueMilli: number | null, state: string, level: string) => ({
  valueMilli,
  state,
  level,
});
const NOT_APPLICABLE = mark(null, 'not-applicable', 'not-classified');
const PENDING = mark(null, 'recovery-pending', 'not-classified');
const ZERO = mark(0, 'complete', 'below');

async function sessionRows() {
  return (
    await pg.query<Record<string, unknown>>(`SELECT ano::integer AS ano,turma_id,
      estado::integer AS estado,atualizado_por
      FROM gradebook.conselho_sessao ORDER BY ano DESC,turma_id`)
  ).rows;
}
/** The count the year reset keeps of the writes of a year. */
async function resetCounter(year = 2026) {
  return (
    await pg.query<{ reset: number }>(
      'SELECT reset_counter::integer AS reset FROM student_portal.academic_revision WHERE academic_year=$1',
      [year],
    )
  ).rows[0]!.reset;
}
/** The same database, with every reading of one class failing before it reaches PostgreSQL. */
/** The same database, with the statements `fails` picks breaking. */
function failingDatabase(fails: (sql: string, values: readonly unknown[]) => boolean) {
  return {
    ...database,
    transaction<T>(operation: Parameters<GradebookPostgresDatabaseV1['transaction']>[0]) {
      return database.transaction((db) =>
        operation(
          new Proxy(db, {
            get(target, key) {
              if (key === 'query')
                return async (sql: string, values: readonly unknown[] = []) => {
                  if (fails(sql, values)) throw new Error('synthetic-class-reading-failure');
                  return target.query(sql, values as never);
                };
              const value: unknown = Reflect.get(target, key, target);
              return typeof value === 'function' ? value.bind(target) : value;
            },
          }),
        ),
      ) as Promise<T>;
    },
  };
}
/** The reading of one class breaking. */
const failingClassDatabase = (classId: number) =>
  failingDatabase(
    (sql, values) => sql.includes('max_componentes_conselho') && values[1] === classId,
  );
/** The statements of each transaction opened through `recordingDatabase`, in order. */
const transactions: string[][] = [];
/** The same database, recording its statements. */
function recordingDatabase() {
  return {
    ...database,
    transaction<T>(operation: Parameters<GradebookPostgresDatabaseV1['transaction']>[0]) {
      const statements: string[] = [];
      transactions.push(statements);
      return database.transaction((db) =>
        operation(
          new Proxy(db, {
            get(target, key) {
              const value: unknown = Reflect.get(target, key, target);
              if (typeof value !== 'function') return value;
              if (key !== 'query' && key !== 'executeNative') return value.bind(target);
              return (sql: string, values: readonly unknown[] = []) => {
                statements.push(sql);
                return (value as (sql: string, values: readonly unknown[]) => unknown).call(
                  target,
                  sql,
                  values,
                );
              };
            },
          }),
        ),
      ) as Promise<T>;
    },
  };
}
const SEEDED_DECISION =
  'INSERT INTO gradebook.conselho_decisao (aluno_id,decisao,registrado_por) VALUES ($1,$2,$3)';
const INVALID = { contractVersion: 3, state: 'invalid-request' };
const SUPERSEDED = { contractVersion: 3, state: 'superseded' };
/** The workspace of a class, or the failure of the test when it could not be read. */
async function readWorkspace(classId: number) {
  const response = await createRelationalCouncilV3(database, ACTOR).execute(
    request('workspace', { classId }),
  );
  if (response.state !== 'ready' || !('workspace' in response))
    throw new Error('workspace-missing');
  return response.workspace;
}

describe('relational Council V3 lifecycle', () => {
  it('presents the shared configured name while preserving the imported name', async () => {
    await pg.exec(`CREATE OR REPLACE VIEW gradebook.student_presentation_v1 AS
      SELECT id AS student_id,ano AS academic_year,
      CASE WHEN id=1 THEN 'NOME CONSELHO SINTETICO' ELSE nome END AS name FROM gradebook.aluno`);
    try {
      const result = await createRelationalCouncilV3(database, ACTOR).execute(request('workspace'));
      expect(result).toMatchObject({
        state: 'ready',
        workspace: {
          students: expect.arrayContaining([
            expect.objectContaining({ id: 1, name: 'NOME CONSELHO SINTETICO' }),
          ]),
        },
      });
      expect((await pg.query('SELECT nome FROM gradebook.aluno WHERE id=1')).rows).toEqual([
        { nome: 'ALUNO ELEGIVEL' },
      ]);
    } finally {
      await pg.exec(`CREATE OR REPLACE VIEW gradebook.student_presentation_v1 AS
        SELECT id AS student_id,ano AS academic_year,nome AS name FROM gradebook.aluno`);
    }
  });
  it('retries one PostgreSQL serialization abort before returning the contracted response', async () => {
    let attempts = 0;
    const retryingDatabase = {
      ...database,
      async transaction<T>(
        operation: Parameters<GradebookPostgresDatabaseV1['transaction']>[0],
      ): Promise<T> {
        attempts += 1;
        if (attempts === 1) {
          throw Object.assign(new Error('synthetic-serialization-abort'), { code: '40001' });
        }
        return database.transaction(operation) as Promise<T>;
      },
    };
    const response = await createRelationalCouncilV3(retryingDatabase, ACTOR).execute(CLASSES);
    expect(response).toMatchObject({ state: 'ready', operation: 'classes' });
    expect(attempts).toBe(2);
  });

  it('keeps eligibility calculated and opens the meeting once', async () => {
    const service = createRelationalCouncilV3(database, ACTOR);
    const initial = await service.execute(request('workspace'));
    expect(initial).toMatchObject({
      state: 'ready',
      workspace: {
        context: { year: 2026 },
        classGroup: { id: 10, label: '6A', name: 'TURMA SINTETICA' },
        session: { state: 'not-opened' },
        summary: {
          total: 3,
          decided: 0,
          pending: 1,
          approved: 0,
          rejected: 0,
          absence: 0,
          forInformation: 0,
        },
      },
    });
    if (initial.state !== 'ready' || !('workspace' in initial))
      throw new Error('initial-workspace-missing');
    const eligibleStudent = initial.workspace.students.find((student) => student.id === 1);
    expect(eligibleStudent).toMatchObject({
      eligibility: { eligible: true, failedComponentCount: 1 },
    });
    expect(eligibleStudent?.components[0]).toMatchObject({ result: 'not-approved' });
    expect(eligibleStudent?.components[0]?.terms.map((term) => term.valueMilli)).toEqual([0, 0, 0]);
    // The approved and the transferred classmates are counted in the class and are not sent.
    expect(initial.workspace.students.map((student) => student.id)).toEqual([1]);

    const resetBefore = await resetCounter();
    const opened = await service.execute(request('open'));
    expect(opened).toMatchObject({
      state: 'ready',
      operation: 'open',
      workspace: { session: { state: 'open' }, summary: { total: 3, pending: 1 } },
    });
    const row = { ano: 2026, turma_id: 10, estado: 1, atualizado_por: ACTOR };
    expect(await sessionRows()).toEqual([row]);
    expect(await resetCounter()).toBe(resetBefore + 1);

    // Opening again, even by someone else, answers with the open meeting and writes nothing more.
    expect(
      await createRelationalCouncilV3(database, OTHER_ACTOR).execute(request('open')),
    ).toMatchObject({
      state: 'ready',
      operation: 'open',
      workspace: { session: { state: 'open' } },
    });
    expect(await sessionRows()).toEqual([row]);
    expect(await resetCounter()).toBe(resetBefore + 1);
    expect(await service.execute(request('workspace'))).toMatchObject({
      state: 'ready',
      operation: 'workspace',
      workspace: { session: { state: 'open' } },
    });

    // A field the contract does not have: no command.
    expect(await service.execute(request('open', { extra: 1 }))).toEqual({
      contractVersion: 3,
      state: 'invalid-request',
    });

    // Only the current state travels: no version, no timeline, no snapshots, no count.
    if (opened.state !== 'ready' || !('workspace' in opened))
      throw new Error('opened-workspace-missing');
    expect(Object.keys(opened.workspace).sort()).toEqual([
      'classGroup',
      'context',
      'session',
      'students',
      'summary',
    ]);
    expect(opened.workspace.context).toEqual({ year: 2026 });
    expect(opened.workspace.classGroup).toEqual({ id: 10, label: '6A', name: 'TURMA SINTETICA' });
    expect(opened.workspace.session).toEqual({ state: 'open' });
    expect(Object.keys(opened.workspace.students[0]!).sort()).toEqual([
      'components',
      'decision',
      'eligibility',
      'id',
      'name',
      'votes',
    ]);
    expect(await sessionRows()).toEqual([row]);
    expect(
      (await pg.query('SELECT count(*)::integer AS count FROM gradebook.conselho_votacao')).rows,
    ).toEqual([{ count: 0 }]);
  }, 30_000);

  it('brings each component as the report card lays it out, with the level of every mark', async () => {
    const students = (await readWorkspace(10)).students;
    // Recovered in the three terms and still below the minimum of the year.
    expect(students.find((student) => student.id === 1)).toEqual({
      id: 1,
      name: 'ALUNO ELEGIVEL',
      eligibility: { eligible: true, code: 'eligible', failedComponentCount: 1 },
      decision: null,
      votes: null,
      components: [
        {
          offerId: 10,
          subject: 'MATEMATICA',
          terms: [ZERO, ZERO, ZERO],
          termRecoveries: [
            mark(10_000, 'complete', 'below'),
            mark(10_000, 'complete', 'below'),
            mark(10_000, 'complete', 'below'),
          ],
          annual: ZERO,
          recovery: mark(30_000, 'complete', 'below'),
          result: 'not-approved',
        },
      ],
    });
    // A component approved without recovery: no REC applies, and the total is the one of the terms.
    const [both] = (await readWorkspace(12)).students;
    expect(both?.components.find((component) => component.offerId === 14)).toEqual({
      offerId: 14,
      subject: 'CIENCIAS',
      terms: [
        mark(30_000, 'complete', 'at-or-above'),
        mark(30_000, 'complete', 'at-or-above'),
        mark(30_000, 'complete', 'at-or-above'),
      ],
      termRecoveries: [NOT_APPLICABLE, NOT_APPLICABLE, NOT_APPLICABLE],
      annual: mark(90_000, 'complete', 'at-or-above'),
      recovery: NOT_APPLICABLE,
      result: 'approved-direct',
    });
  });

  it('takes notice of N/C without counting it, and deliberates on recoveries still to be recorded', async () => {
    const workspace = await readWorkspace(11);
    expect(workspace.classGroup).toEqual({ id: 11, label: '6B', name: 'TURMA SINTETICA B' });
    expect(workspace.session).toEqual({ state: 'not-opened' });
    expect(workspace.summary).toEqual({
      // The approved classmate is counted in the class and is not one of the students sent.
      total: 4,
      decided: 0,
      // The students whose recovery was not recorded.
      pending: 2,
      approved: 0,
      rejected: 0,
      absence: 0,
      forInformation: 1,
    });
    expect(
      workspace.students.map((student) => ({ id: student.id, ...student.eligibility })),
    ).toEqual([
      { id: 4, eligible: false, code: 'failed-no-show', failedComponentCount: 0 },
      { id: 5, eligible: false, code: 'recovery-pending', failedComponentCount: 0 },
      { id: 6, eligible: false, code: 'recovery-pending', failedComponentCount: 0 },
    ]);
    const component = (studentId: number) =>
      workspace.students.find((student) => student.id === studentId)!.components[0]!;
    // N/C in the first term: the recovery of the year has no total.
    expect(component(4)).toMatchObject({
      terms: [ZERO, ZERO, ZERO],
      termRecoveries: [
        mark(null, 'no-show', 'not-classified'),
        mark(10_000, 'complete', 'below'),
        mark(10_000, 'complete', 'below'),
      ],
      annual: ZERO,
      recovery: mark(null, 'no-show', 'not-classified'),
      result: 'failed-no-show',
    });
    for (const studentId of [5, 6])
      expect(component(studentId)).toMatchObject({
        termRecoveries: [PENDING, PENDING, PENDING],
        annual: ZERO,
        recovery: PENDING,
        result: 'recovery-pending',
      });
  });

  it("fails by the regimento whoever reaches the year's limit, before the recoveries and N/C, only for notice", async () => {
    await pg.exec('UPDATE gradebook.ano_letivo SET max_recuperacoes_regimento=3 WHERE ano=2026');
    try {
      const workspace = await readWorkspace(11);
      expect(workspace.summary).toEqual({
        total: 4,
        decided: 0,
        pending: 0,
        approved: 0,
        rejected: 0,
        absence: 0,
        forInformation: 3,
      });
      // Three trimester recoveries each, the year's limit: N/C and a recovery still to come alike.
      for (const student of workspace.students)
        expect(student.eligibility).toEqual({
          eligible: false,
          code: 'failed-repeat',
          failedComponentCount: 1,
          regiment: { count: 3, limit: 3 },
        });
      // No "R/R" is made up: each recovery reads as the sheet holds it (N/C, a grade), the ones
      // left blank and the year's total after them do not apply, and the result is the regimento's.
      const none = mark(null, 'not-applicable', 'not-classified');
      const componentOf = async (id: number) =>
        (await readWorkspace(11)).students.find((student) => student.id === id)!.components[0]!;
      expect(await componentOf(4)).toMatchObject({
        termRecoveries: [{ state: 'no-show' }, { state: 'complete' }, { state: 'complete' }],
        recovery: none,
        result: 'failed-repeat',
      });
      expect(await componentOf(5)).toMatchObject({
        termRecoveries: [none, none, none],
        recovery: none,
        result: 'failed-repeat',
      });
      expect(JSON.stringify(workspace.students)).not.toContain('repeat-failure');
      // "R/R" typed in the sheet is read where it was typed, and only there.
      const offerId = (await componentOf(5)).offerId;
      const had = (
        await pg.query('SELECT 1 FROM gradebook.fechamento WHERE oferta_id=$1 AND aluno_id=5', [
          offerId,
        ])
      ).rows.length;
      await pg.query(
        `INSERT INTO gradebook.fechamento (oferta_id,aluno_id,rec_rr_mask) VALUES ($1,5,1)
        ON CONFLICT (oferta_id,aluno_id) DO UPDATE SET rec_rr_mask=1`,
        [offerId],
      );
      try {
        expect((await componentOf(5)).termRecoveries.map((item) => item.state)).toEqual([
          'repeat-failure',
          'not-applicable',
          'not-applicable',
        ]);
        expect((await componentOf(5)).result).toBe('failed-repeat');
      } finally {
        await pg.query(
          had
            ? 'UPDATE gradebook.fechamento SET rec_rr_mask=0 WHERE oferta_id=$1 AND aluno_id=5'
            : 'DELETE FROM gradebook.fechamento WHERE oferta_id=$1 AND aluno_id=5',
          [offerId],
        );
      }
      // A limit above the count: the rule does not reach them.
      await pg.exec('UPDATE gradebook.ano_letivo SET max_recuperacoes_regimento=4 WHERE ano=2026');
      expect((await readWorkspace(11)).students.map((student) => student.eligibility.code)).toEqual(
        ['failed-no-show', 'recovery-pending', 'recovery-pending'],
      );
    } finally {
      await pg.exec('UPDATE gradebook.ano_letivo SET max_recuperacoes_regimento=0 WHERE ano=2026');
    }
  });

  it("takes notice, without counting nor voting, of a student above the year's limit (BN-DEC-070)", async () => {
    // Student 8 takes both recoveries of 6C and fails both components: two below the minimum.
    await pg.exec(`UPDATE gradebook.fechamento SET rec_nc_mask=0,rec1=10000 WHERE oferta_id=13 AND aluno_id=8;
      INSERT INTO gradebook.fechamento (oferta_id,aluno_id,rec1,rec2,rec3,rec_nc_mask,u_fonte)
      VALUES (12,8,10000,10000,10000,0,30000)`);
    const code = async (limit: number) => {
      await pg.exec(
        `UPDATE gradebook.ano_letivo SET max_componentes_conselho=${limit} WHERE ano=2026`,
      );
      return (await readWorkspace(12)).students[0]?.eligibility;
    };
    try {
      expect(await code(1)).toEqual({
        eligible: false,
        code: 'above-limit',
        failedComponentCount: 2,
        aboveLimit: { count: 2, limit: 1 },
      });
      expect((await readWorkspace(12)).summary).toMatchObject({ pending: 0, forInformation: 1 });
      const service = createRelationalCouncilV3(database, ACTOR);
      await service.execute(request('open', { classId: 12 }));
      expect(
        await service.execute(
          request('vote', { classId: 12, studentId: 8, approve: 1, reject: 0 }),
        ),
      ).toEqual(INVALID);
      expect(
        await service.execute(request('reason', { classId: 12, studentId: 8, reason: 'no-show' })),
      ).toEqual(INVALID);
      // Within the limit, and with the limit off (0), the Conselho deliberates on the student.
      expect(await code(2)).toMatchObject({ eligible: true, code: 'eligible' });
      expect(await code(0)).toMatchObject({ eligible: true, code: 'eligible' });
    } finally {
      await pg.exec(`UPDATE gradebook.ano_letivo SET max_componentes_conselho=2 WHERE ano=2026;
        DELETE FROM gradebook.fechamento WHERE oferta_id=12 AND aluno_id=8;
        UPDATE gradebook.fechamento SET rec_nc_mask=1,rec1=NULL WHERE oferta_id=13 AND aluno_id=8;
        DELETE FROM gradebook.conselho_sessao WHERE turma_id=12;
        DELETE FROM gradebook.conselho_decisao; DELETE FROM gradebook.conselho_votacao`);
    }
  });

  it('takes notice of who the previous Conselho approved once one component is lost, and votes on them until then (BN-DEC-070/100)', async () => {
    await pg.query(
      'UPDATE gradebook.aluno SET conselho_anterior=true,conselho_anterior_por=$1 WHERE id IN (1,6)',
      [ACTOR],
    );
    const service = createRelationalCouncilV3(database, ACTOR);
    try {
      // The marks alone change nothing while the rule is off.
      expect((await readWorkspace(10)).students[0]?.eligibility.code).toBe('eligible');
      await pg.exec(
        'UPDATE gradebook.ano_letivo SET bloquear_conselho_anterior=true WHERE ano=2026',
      );
      // One component below the minimum, nothing left to record: failed, only for notice.
      const decided = await readWorkspace(10);
      expect(decided.students.map((item) => [item.id, item.eligibility])).toEqual([
        [1, { eligible: false, code: 'previous-council', failedComponentCount: 1 }],
      ]);
      expect(decided.summary).toMatchObject({ pending: 0, decided: 0, forInformation: 1 });
      // Only a recovery still to come: voted on like any other, and the class says who it is.
      const sixth = async () => {
        const read = await readWorkspace(11);
        return { summary: read.summary, student: read.students.find((item) => item.id === 6) };
      };
      const before = await sixth();
      expect(before.student?.eligibility).toEqual({
        eligible: false,
        code: 'recovery-pending',
        failedComponentCount: 0,
        previousCouncil: true,
      });
      await service.execute(request('open', { classId: 11 }));
      await service.execute(request('vote', { classId: 11, studentId: 6, approve: 1, reject: 0 }));
      const voted = await sixth();
      expect(voted.student?.decision).toEqual({ code: 1 });
      expect(voted.summary).toMatchObject({
        approved: before.summary.approved + 1,
        pending: before.summary.pending - 1,
        forInformation: before.summary.forInformation,
      });
      // Missed, the Conselho says: the votes go and the N/C rule takes over.
      await service.execute(request('reason', { classId: 11, studentId: 6, reason: 'no-show' }));
      expect((await sixth()).student).toMatchObject({
        eligibility: { code: 'failed-no-show' },
        votes: null,
      });
      await service.execute(request('reason', { classId: 11, studentId: 6, reason: null }));
      await service.execute(request('vote', { classId: 11, studentId: 6, approve: 1, reject: 0 }));
      // The grade arrives and the component is lost: failed at once, whatever was voted.
      await pg.exec(`INSERT INTO gradebook.fechamento (oferta_id,aluno_id,rec1,rec2,rec3,rec_nc_mask,u_fonte)
        VALUES (11,6,10000,10000,10000,0,30000)`);
      expect((await sixth()).student).toMatchObject({
        eligibility: { eligible: false, code: 'previous-council', failedComponentCount: 1 },
        decision: null,
      });
      // The same when the Conselho had said it was missed: the grade that arrives is what counts.
      await pg.exec('DELETE FROM gradebook.fechamento WHERE oferta_id=11 AND aluno_id=6');
      await service.execute(request('reason', { classId: 11, studentId: 6, reason: 'no-show' }));
      expect((await sixth()).student?.eligibility.code).toBe('failed-no-show');
      await pg.exec(`INSERT INTO gradebook.fechamento (oferta_id,aluno_id,rec1,rec2,rec3,rec_nc_mask,u_fonte)
        VALUES (11,6,10000,10000,10000,0,30000)`);
      expect((await sixth()).student?.eligibility.code).toBe('previous-council');
      // Passed: out of the Conselho.
      await pg.exec(
        'UPDATE gradebook.fechamento SET rec1=30000,rec2=30000,rec3=30000 WHERE oferta_id=11 AND aluno_id=6',
      );
      expect((await sixth()).student).toBeUndefined();
    } finally {
      await pg.exec(`UPDATE gradebook.ano_letivo SET bloquear_conselho_anterior=false WHERE ano=2026;
        UPDATE gradebook.aluno SET conselho_anterior=NULL,conselho_anterior_por=NULL WHERE id IN (1,6);
        DELETE FROM gradebook.fechamento WHERE oferta_id=11 AND aluno_id=6;
        DELETE FROM gradebook.conselho_decisao; DELETE FROM gradebook.conselho_votacao;
        DELETE FROM gradebook.conselho_sessao WHERE turma_id IN (10,11)`);
    }
  });

  it('takes notice of a student an N/C already fails, even with a recovery still to be recorded', async () => {
    await pg.query(SEEDED_DECISION, [8, 1, ACTOR]);
    try {
      const workspace = await readWorkspace(12);
      expect(workspace.summary).toMatchObject({ pending: 0, approved: 0, forInformation: 1 });
      expect(workspace.students).toHaveLength(1);
      expect(workspace.students[0]).toMatchObject({
        id: 8,
        eligibility: { eligible: false, code: 'failed-no-show' },
        decision: null,
      });
      const results = Object.fromEntries(
        workspace.students[0]!.components.map((component) => [component.offerId, component.result]),
      );
      expect(results).toEqual({
        12: 'recovery-pending',
        13: 'failed-no-show',
        14: 'approved-direct',
      });
    } finally {
      await pg.exec('DELETE FROM gradebook.conselho_decisao WHERE aluno_id=8');
    }
  });

  it('answers not-found for a class of another year or an unknown one, and opens nothing', async () => {
    const service = createRelationalCouncilV3(database, ACTOR);
    const before = await sessionRows();
    const resetBefore = await resetCounter();
    for (const classId of [20, 999])
      for (const operation of ['workspace', 'open'])
        expect(await service.execute(request(operation, { classId }))).toEqual({
          contractVersion: 3,
          state: 'not-found',
        });
    expect(await sessionRows()).toEqual(before);
    expect(await resetCounter()).toBe(resetBefore);
  });

  it('records nothing in a class left closed, which opens again with the same command', async () => {
    const service = createRelationalCouncilV3(database, ACTOR);
    // No command closes a meeting any more; a class closed before stays so until it is opened.
    expect(await service.execute(request('close'))).toEqual(INVALID);
    await pg.query(
      `INSERT INTO gradebook.conselho_sessao (ano,turma_id,estado,atualizado_por)
      VALUES (2026,10,2,$1) ON CONFLICT (ano,turma_id) DO UPDATE SET estado=2,atualizado_por=$1`,
      [ACTOR],
    );
    const closed = { ano: 2026, turma_id: 10, estado: 2, atualizado_por: ACTOR };
    expect((await sessionRows()).find((row) => row.turma_id === 10)).toEqual(closed);
    const resetBefore = await resetCounter();
    expect(await service.execute(request('workspace'))).toMatchObject({
      workspace: { session: { state: 'closed' } },
    });
    expect(await service.execute(request('vote', { studentId: 1, approve: 1, reject: 0 }))).toEqual(
      INVALID,
    );
    expect(await service.execute(request('reason', { studentId: 1, reason: 'absence' }))).toEqual(
      INVALID,
    );
    expect((await sessionRows()).find((row) => row.turma_id === 10)).toEqual(closed);

    // Opening it again, by anyone, lets the votes go on.
    expect(
      await createRelationalCouncilV3(database, OTHER_ACTOR).execute(request('open')),
    ).toMatchObject({
      state: 'ready',
      operation: 'open',
      workspace: { session: { state: 'open' } },
    });
    expect((await sessionRows()).find((row) => row.turma_id === 10)).toEqual({
      ...closed,
      estado: 1,
      atualizado_por: OTHER_ACTOR,
    });
    expect(await resetCounter()).toBe(resetBefore + 1);
  });

  it('answers every class of the year with its tally, from the class reading itself', async () => {
    const service = createRelationalCouncilV3(database, ACTOR);
    // Nothing else travels with a class: no name, no state of the meeting, no next page.
    expect(await service.execute(CLASSES)).toEqual({
      contractVersion: 3,
      state: 'ready',
      operation: 'classes',
      year: 2026,
      classes: [
        // The only eligible student has no decision yet.
        { id: 10, label: '6A', tally: { approved: 0, rejected: 0, pending: 1, forInformation: 0 } },
        // The recoveries still to be recorded are pending; N/C is only for information.
        { id: 11, label: '6B', tally: { approved: 0, rejected: 0, pending: 2, forInformation: 1 } },
        { id: 12, label: '6C', tally: { approved: 0, rejected: 0, pending: 0, forInformation: 1 } },
      ],
    });
    // A class with nobody for the Conselho is listed too, with its tally at zero.
    expect(await service.execute({ ...CLASSES, year: 2025 })).toMatchObject({
      state: 'ready',
      classes: [{ id: 20, tally: { approved: 0, rejected: 0, pending: 0, forInformation: 0 } }],
    });
  });

  it('answers each class whole when asked, exactly as its own reading gives it', async () => {
    const response = await createRelationalCouncilV3(database, ACTOR).execute({
      ...CLASSES,
      whole: true,
    });
    if (response.state !== 'ready' || response.operation !== 'classes')
      throw new Error('classes-missing');
    expect(response.classes.map((item) => item.workspace)).toEqual([
      await readWorkspace(10),
      await readWorkspace(11),
      await readWorkspace(12),
    ]);
    expect(response.classes.map((item) => item.tally?.pending)).toEqual([1, 2, 0]);
    // A class it could not read comes without a reading, as without a count.
    expect(
      await createRelationalCouncilV3(failingClassDatabase(11), ACTOR).execute({
        ...CLASSES,
        whole: true,
      }),
    ).toMatchObject({ classes: [{ id: 10 }, { id: 11, label: '6B' }, { id: 12 }] });
  });

  it('sends the classes whole while the answer stays within its size, the others with their count', async () => {
    // Room for the 6A and not a character more: the classes after it come with their count.
    const room = JSON.stringify(await readWorkspace(10)).length;
    const response = await createRelationalCouncilV3(database, ACTOR, room).execute({
      ...CLASSES,
      whole: true,
    });
    expect(response).toMatchObject({
      state: 'ready',
      classes: [
        { id: 10, tally: { pending: 1 }, workspace: { classGroup: { id: 10 } } },
        { id: 11, tally: { pending: 2, forInformation: 1 } },
        { id: 12, tally: { forInformation: 1 } },
      ],
    });
    if (response.state !== 'ready' || response.operation !== 'classes')
      throw new Error('classes-missing');
    expect(response.classes.map((item) => 'workspace' in item)).toEqual([true, false, false]);
    // One character short, and not even the first class comes whole.
    expect(
      await createRelationalCouncilV3(database, ACTOR, room - 1).execute({
        ...CLASSES,
        whole: true,
      }),
    ).not.toMatchObject({ classes: [{ workspace: {} }, {}, {}] });
  });

  it('refuses a year with more classes than one reading covers, instead of cutting it short', async () => {
    const service = createRelationalCouncilV3(database, ACTOR);
    expect(await service.execute({ ...CLASSES, year: CROWDED_YEAR })).toEqual({
      contractVersion: 3,
      state: 'scope-too-large',
    });
  });

  it('lists a class it could not read without a tally, and answers its workspace as too large', async () => {
    const service = createRelationalCouncilV3(database, ACTOR);
    expect(await service.execute({ ...CLASSES, year: OVERSIZED_YEAR })).toEqual({
      contractVersion: 3,
      state: 'ready',
      operation: 'classes',
      year: OVERSIZED_YEAR,
      classes: [{ id: 30, label: '9Z' }],
    });
    expect(
      await service.execute(request('workspace', { year: OVERSIZED_YEAR, classId: 30 })),
    ).toEqual({ contractVersion: 3, state: 'scope-too-large' });
  });

  it('opens nothing when the class cannot be read', async () => {
    const service = createRelationalCouncilV3(database, ACTOR);
    const before = await sessionRows();
    const events = async () =>
      (await pg.query('SELECT count(*)::integer AS count FROM student_portal.revision_event')).rows;
    const eventsBefore = await events();
    const refused = () => service.execute(request('open', { year: OVERSIZED_YEAR, classId: 30 }));
    // The first writer to lock a year gives it its record, which is not a write of its own.
    expect(await refused()).toEqual({ contractVersion: 3, state: 'scope-too-large' });
    const resetBefore = await resetCounter(OVERSIZED_YEAR);
    expect(await refused()).toEqual({ contractVersion: 3, state: 'scope-too-large' });
    // Neither the meeting nor the write the year reset would have to know of.
    expect(await sessionRows()).toEqual(before);
    expect(await resetCounter(OVERSIZED_YEAR)).toBe(resetBefore);
    expect(await events()).toEqual(eventsBefore);
    // A reading that breaks instead of answering leaves nothing behind either.
    await expect(
      createRelationalCouncilV3(failingClassDatabase(11), ACTOR).execute(
        request('open', { classId: 11 }),
      ),
    ).rejects.toThrow('synthetic-class-reading-failure');
    expect(await sessionRows()).toEqual(before);
    expect(await events()).toEqual(eventsBefore);
  });

  it('lists every class without a tally when the reading of the year breaks, and keeps the list', async () => {
    // The marks of the whole year, read at once, break.
    const failing = failingDatabase(
      (sql) => sql.includes('AS facts_json') && !sql.includes('v.turma_id='),
    );
    expect(await createRelationalCouncilV3(failing, ACTOR).execute(CLASSES)).toEqual({
      contractVersion: 3,
      state: 'ready',
      operation: 'classes',
      year: 2026,
      classes: [
        { id: 10, label: '6A' },
        { id: 11, label: '6B' },
        { id: 12, label: '6C' },
      ],
    });
  });

  it('reads the whole year in the same statements whatever its number of classes', async () => {
    const service = createRelationalCouncilV3(recordingDatabase(), ACTOR);
    transactions.length = 0;
    await service.execute({ ...CLASSES, whole: true });
    await service.execute({ ...CLASSES, year: 2025, whole: true });
    const [threeClasses, oneClass] = transactions;
    // The list, the year, its classes, students, offers, marks, closings and what the Conselho
    // recorded, after the snapshot: read class by class it took 2 + 7 statements a class.
    expect(threeClasses).toHaveLength(9);
    expect(oneClass).toHaveLength(9);
    // None of them twice.
    expect(new Set(threeClasses).size).toBe(9);
  });

  it('reads a decision already in the table, in the workspace and in the tally', async () => {
    // Seeded as an earlier reading would find it.
    await pg.query(SEEDED_DECISION, [1, 1, ACTOR]);
    await createRelationalCouncilV3(database, ACTOR).execute(request('open'));
    try {
      const workspace = await readWorkspace(10);
      expect(workspace.session).toEqual({ state: 'open' });
      expect(workspace.summary).toEqual({
        total: 3,
        decided: 1,
        pending: 0,
        approved: 1,
        rejected: 0,
        absence: 0,
        forInformation: 0,
      });
      // Only the code travels: no label, no justification, no date.
      expect(workspace.students.map((student) => [student.id, student.decision])).toEqual([
        [1, { code: 1 }],
      ]);
      expect(await createRelationalCouncilV3(database, ACTOR).execute(CLASSES)).toMatchObject({
        state: 'ready',
        classes: [
          { id: 10, tally: { approved: 1, rejected: 0, pending: 0, forInformation: 0 } },
          { id: 11 },
          { id: 12 },
        ],
      });
    } finally {
      await pg.exec(`DELETE FROM gradebook.conselho_sessao WHERE turma_id=10;
        DELETE FROM gradebook.conselho_decisao; DELETE FROM gradebook.conselho_votacao`);
    }
  });

  it('stops counting a decision while the grades take the student out of the Conselho, without erasing it', async () => {
    const service = createRelationalCouncilV3(database, ACTOR);
    await pg.query(SEEDED_DECISION, [1, 1, ACTOR]);
    try {
      // A recovery of the decided student goes blank: the Conselho votes on that student too, so the
      // decision still counts.
      await pg.exec('UPDATE gradebook.fechamento SET rec1=NULL WHERE oferta_id=10 AND aluno_id=1');
      try {
        const workspace = await readWorkspace(10);
        expect(workspace.students).toMatchObject([
          {
            id: 1,
            eligibility: { eligible: false, code: 'recovery-pending' },
            decision: { code: 1 },
          },
        ]);
        expect(workspace.summary).toMatchObject({ decided: 1, approved: 1, pending: 0 });
      } finally {
        await pg.exec(
          'UPDATE gradebook.fechamento SET rec1=10000 WHERE oferta_id=10 AND aluno_id=1',
        );
      }
      // Recoveries that approve the student: the year is approved by the grades and the student is no
      // longer before the Conselho.
      await pg.exec(
        'UPDATE gradebook.fechamento SET rec1=30000,rec2=30000,rec3=30000 WHERE oferta_id=10 AND aluno_id=1',
      );
      try {
        const workspace = await readWorkspace(10);
        expect(workspace.students).toEqual([]);
        expect(workspace.summary).toEqual({
          total: 3,
          decided: 0,
          pending: 0,
          approved: 0,
          rejected: 0,
          absence: 0,
          forInformation: 0,
        });
        expect(await service.execute(CLASSES)).toMatchObject({
          state: 'ready',
          // The class is still listed, with nobody left to count.
          classes: [
            { id: 10, tally: { approved: 0, rejected: 0, pending: 0, forInformation: 0 } },
            { id: 11 },
            { id: 12 },
          ],
        });
      } finally {
        await pg.exec(
          'UPDATE gradebook.fechamento SET rec1=10000,rec2=10000,rec3=10000 WHERE oferta_id=10 AND aluno_id=1',
        );
      }
      // The row stayed where it was, and is in force again with the grades that made it.
      expect(
        (
          await pg.query(
            'SELECT aluno_id,decisao::integer AS decisao FROM gradebook.conselho_decisao',
          )
        ).rows,
      ).toEqual([{ aluno_id: 1, decisao: 1 }]);
      expect((await readWorkspace(10)).summary).toMatchObject({
        decided: 1,
        approved: 1,
        pending: 0,
      });
    } finally {
      await pg.exec('DELETE FROM gradebook.conselho_decisao WHERE aluno_id=1');
    }
  });

  it('keeps a failure for absence before the Conselho while the grades approve the student', async () => {
    // BN-DEC-108: only the Conselho takes it back, so it still sees the student.
    await pg.query(SEEDED_DECISION, [1, 3, ACTOR]);
    await pg.exec(
      'UPDATE gradebook.fechamento SET rec1=30000,rec2=30000,rec3=30000 WHERE oferta_id=10 AND aluno_id=1',
    );
    try {
      const workspace = await readWorkspace(10);
      expect(workspace.students).toMatchObject([
        { id: 1, eligibility: { eligible: true, code: 'eligible' }, decision: { code: 3 } },
      ]);
      expect(workspace.summary).toMatchObject({ decided: 1, absence: 1, pending: 0 });
      // There it keeps the absence or takes it back; a vote would not count, so none is taken.
      const service = createRelationalCouncilV3(database, ACTOR);
      await service.execute(request('open'));
      const vote = { studentId: 1, approve: 0, reject: 3 };
      expect(await service.execute(request('vote', vote))).toEqual(INVALID);
      expect(
        await service.execute(request('reason', { studentId: 1, reason: 'absence' })),
      ).toMatchObject({ state: 'ready', workspace: { summary: { absence: 1 } } });
      // Taken back, the grades give the year and the student leaves the Conselho.
      expect(
        await service.execute(request('reason', { studentId: 1, reason: null })),
      ).toMatchObject({ state: 'ready', workspace: { students: [] } });
    } finally {
      await pg.exec(
        'UPDATE gradebook.fechamento SET rec1=10000,rec2=10000,rec3=10000 WHERE oferta_id=10 AND aluno_id=1',
      );
      await pg.exec(`DELETE FROM gradebook.conselho_sessao WHERE turma_id=10;
        DELETE FROM gradebook.conselho_decisao; DELETE FROM gradebook.conselho_votacao`);
    }
  });

  it('honours a decision only for a student it deliberates on', async () => {
    // Rows for the N/C (4) of the sheet, which the Conselho only takes notice of, and for the
    // recoveries still to be recorded (5 and 6), which it votes on.
    for (const [studentId, decision] of [
      [4, 2],
      [5, 1],
      [6, 3],
    ])
      await pg.query(SEEDED_DECISION, [studentId, decision, ACTOR]);
    try {
      const workspace = await readWorkspace(11);
      expect(workspace.summary).toEqual({
        total: 4,
        decided: 2,
        pending: 0,
        approved: 1,
        rejected: 0,
        absence: 1,
        forInformation: 1,
      });
      expect(workspace.students.map((student) => [student.id, student.decision])).toEqual([
        [4, null],
        [5, { code: 1 }],
        [6, { code: 3 }],
      ]);
      expect(await createRelationalCouncilV3(database, ACTOR).execute(CLASSES)).toMatchObject({
        state: 'ready',
        classes: [
          { id: 10 },
          { id: 11, tally: { approved: 1, rejected: 1, pending: 0, forInformation: 1 } },
          { id: 12 },
        ],
      });
    } finally {
      await pg.exec('DELETE FROM gradebook.conselho_decisao WHERE aluno_id IN (4,5,6)');
    }
  });

  it('records a result of the live room only while the room holds it, never over a reason, and tells the room of clearings first', async () => {
    const held = new Set<string>();
    const asked: string[] = [];
    const ledger = {
      holds: vi.fn(
        async (code: string, at: { studentId: number; approve: number; reject: number }) => {
          asked.push(`holds ${code} ${at.studentId}`);
          return code === 'GHJK22' ? null : held.has(`${at.studentId}:${at.approve}:${at.reject}`);
        },
      ),
      forget: vi.fn(async (classIds: readonly number[], studentId?: number) => {
        asked.push(`forget ${classIds.join(',')} ${studentId ?? ''}`);
        return true;
      }),
    };
    const service = createRelationalCouncilV3(database, ACTOR, undefined, ledger);
    await service.execute(request('open'));
    try {
      const live = (studentId: number, approve: number, reject: number, code = 'ABC234') =>
        service.execute(request('vote', { studentId, approve, reject, live: { code } }));
      const decision = async () =>
        (
          await pg.query(
            'SELECT decisao::integer AS decisao FROM gradebook.conselho_decisao WHERE aluno_id=1',
          )
        ).rows;
      // A missed recovery recorded before the student's grade came is no longer in force: the
      // room's result replaces it instead of being dropped.
      await pg.query(
        `INSERT INTO gradebook.conselho_decisao (aluno_id,decisao,registrado_por,registrado_em)
        VALUES (1,4,$1,now())`,
        [ACTOR],
      );
      // Held by the room: recorded. Not held (cleared since): refused, nothing written.
      held.add('1:2:1');
      expect(await live(1, 2, 1)).toMatchObject({ state: 'ready' });
      expect(await decision()).toEqual([{ decisao: 1 }]);
      held.clear();
      expect(await live(1, 0, 3)).toEqual(SUPERSEDED);
      expect(await decision()).toEqual([{ decisao: 1 }]);
      // The room could not say: tried again later, nothing written.
      expect(await live(1, 0, 3, 'GHJK22')).toEqual({ contractVersion: 3, state: 'unavailable' });
      // A reason chosen after the result: the result on its way never replaces it.
      expect(
        await service.execute(request('reason', { studentId: 1, reason: 'absence' })),
      ).toMatchObject({ state: 'ready' });
      held.add('1:3:0');
      expect(await live(1, 3, 0)).toEqual(SUPERSEDED);
      expect(await decision()).toEqual([{ decisao: 3 }]);
      // A vote of the Centro's own page (not of the room) is not asked of it.
      asked.length = 0;
      expect(
        await service.execute(request('vote', { studentId: 1, approve: 1, reject: 0 })),
      ).toMatchObject({ state: 'ready' });
      expect(asked).toEqual([]);
      // Clearing tells the room first: a student, a class, the school.
      await service.execute(request('reason', { studentId: 1, reason: null }));
      await service.execute(request('reset'));
      await service.execute({
        contractVersion: 3,
        operation: 'reset-school',
        year: 2026,
        confirmation: COUNCIL_RESET_SCHOOL_PHRASE_V3,
      });
      expect(asked[0]).toBe('forget 10 1');
      expect(asked[1]).toBe('forget 10 ');
      expect(asked[2]).toMatch(/^forget (\d+,)*10(,\d+)* $/u);
      // A room that could not be told: nothing cleared.
      await service.execute(request('open'));
      await service.execute(request('vote', { studentId: 1, approve: 2, reject: 0 }));
      ledger.forget.mockResolvedValueOnce(false);
      expect(await service.execute(request('reason', { studentId: 1, reason: null }))).toEqual({
        contractVersion: 3,
        state: 'unavailable',
      });
      expect(await decision()).toEqual([{ decisao: 1 }]);
    } finally {
      await pg.exec(`DELETE FROM gradebook.conselho_votacao; DELETE FROM gradebook.conselho_decisao;
        DELETE FROM gradebook.conselho_sessao WHERE turma_id=10`);
    }
  });

  it('records votes and reasons only with the meeting open, each replacing what was recorded', async () => {
    const service = createRelationalCouncilV3(database, ACTOR);
    await service.execute(request('open'));
    try {
      const vote = (studentId: number, approve: number, reject: number, classId = 10) =>
        service.execute(request('vote', { classId, studentId, approve, reject }));
      const reason = (studentId: number, value: string | null, classId = 10) =>
        service.execute(request('reason', { classId, studentId, reason: value }));
      const student = async (studentId: number, classId = 10) =>
        (await readWorkspace(classId)).students.find((item) => item.id === studentId);
      const rows = async () => ({
        decisions: (
          await pg.query(
            'SELECT aluno_id,decisao::integer AS decisao FROM gradebook.conselho_decisao',
          )
        ).rows,
        votes: (
          await pg.query('SELECT aluno_id,favoraveis,contrarios FROM gradebook.conselho_votacao')
        ).rows,
      });
      // The meeting of 6B is not open: nothing is recorded there.
      expect(await vote(6, 1, 0, 11)).toEqual(INVALID);
      expect(await reason(6, 'no-show', 11)).toEqual(INVALID);
      expect(await rows()).toEqual({ decisions: [], votes: [] });

      // Votes decide by majority, and every write is one the year reset knows of.
      const resetBefore = await resetCounter();
      expect(await vote(1, 2, 1)).toMatchObject({
        state: 'ready',
        operation: 'vote',
        workspace: { summary: { decided: 1, approved: 1, pending: 0 } },
      });
      expect(await student(1)).toMatchObject({
        decision: { code: 1 },
        votes: { approve: 2, reject: 1 },
      });
      expect(await resetCounter()).toBe(resetBefore + 1);
      expect(await vote(1, 1, 3)).toMatchObject({ workspace: { summary: { rejected: 1 } } });
      expect(await student(1)).toMatchObject({
        decision: { code: 2 },
        votes: { approve: 1, reject: 3 },
      });
      // A tie decides nothing; the votes stay.
      await vote(1, 3, 3);
      expect(await student(1)).toMatchObject({ decision: null, votes: { approve: 3, reject: 3 } });
      expect(await rows()).toEqual({
        decisions: [],
        votes: [{ aluno_id: 1, favoraveis: 3, contrarios: 3 }],
      });
      // No vote at all records nothing.
      await vote(1, 0, 0);
      expect(await rows()).toEqual({ decisions: [], votes: [] });

      // A reason takes the place of the votes, and clearing takes everything away.
      await vote(1, 2, 0);
      expect(await reason(1, 'absence')).toMatchObject({
        operation: 'reason',
        workspace: { summary: { decided: 1, absence: 1 } },
      });
      expect(await student(1)).toMatchObject({ decision: { code: 3 }, votes: null });
      expect(await rows()).toEqual({ decisions: [{ aluno_id: 1, decisao: 3 }], votes: [] });
      // A missed recovery: not for a student whose recoveries are recorded. R/R is no reason the
      // Conselho records: the regimento is calculated.
      expect(await reason(1, 'no-show')).toEqual(INVALID);
      expect(await reason(1, 'repeat')).toEqual(INVALID);
      await reason(1, null);
      expect(await rows()).toEqual({ decisions: [], votes: [] });
      // Not for a student out of the class, nor for an unknown one.
      expect(await vote(4, 1, 0)).toEqual({ contractVersion: 3, state: 'not-found' });
    } finally {
      await pg.exec(`DELETE FROM gradebook.conselho_sessao WHERE turma_id=10;
        DELETE FROM gradebook.conselho_decisao; DELETE FROM gradebook.conselho_votacao`);
    }
  });

  it("checks a vote or reason on the student's own marks and reads the class's once, for the answer", async () => {
    const service = createRelationalCouncilV3(recordingDatabase(), ACTOR);
    await service.execute(request('open'));
    try {
      transactions.length = 0;
      expect(
        await service.execute(request('vote', { studentId: 1, approve: 2, reject: 1 })),
      ).toMatchObject({ state: 'ready', workspace: { summary: { approved: 1 } } });
      expect(
        await service.execute(request('reason', { studentId: 1, reason: 'absence' })),
      ).toMatchObject({ state: 'ready', workspace: { summary: { absence: 1 } } });
      // The marks are the heavy part of a reading; one transaction for each write.
      const marks = transactions.flat().filter((sql) => sql.includes('AS facts_json'));
      const ofTheStudent = marks.filter((sql) => sql.includes('AND v.aluno_id='));
      expect(transactions).toHaveLength(2);
      expect(ofTheStudent).toHaveLength(2);
      expect(marks.length - ofTheStudent.length).toBe(2);
    } finally {
      await pg.exec(`DELETE FROM gradebook.conselho_sessao WHERE turma_id=10;
        DELETE FROM gradebook.conselho_decisao; DELETE FROM gradebook.conselho_votacao`);
    }
  });

  it("checks a vote or reason exactly as the class's reading shows the student", async () => {
    const service = createRelationalCouncilV3(database, ACTOR);
    const outcomes: unknown[] = [];
    const expected: unknown[] = [];
    try {
      for (const classId of [10, 11, 12]) {
        await service.execute(request('open', { classId }));
        const workspace = await readWorkspace(classId);
        const roster = (
          await pg.query<{ aluno_id: number }>(
            'SELECT aluno_id FROM gradebook.vinculo WHERE turma_id=$1 ORDER BY aluno_id',
            [classId],
          )
        ).rows.map((row) => row.aluno_id);
        expect(roster.length).toBeGreaterThan(0);
        for (const studentId of roster) {
          const seen = workspace.students.find((item) => item.id === studentId);
          const fits = (accepted: boolean) => {
            if (!seen) return 'not-found';
            return accepted ? 'ready' : 'invalid-request';
          };
          for (const [fields, accepted] of [
            [{ operation: 'reason', reason: null }, true],
            [
              { operation: 'vote', approve: 1, reject: 0 },
              seen && relationalCouncilVotableV3(seen),
            ],
            [{ operation: 'reason', reason: 'absence' }, seen && relationalCouncilVotableV3(seen)],
            [
              { operation: 'reason', reason: 'no-show' },
              seen && relationalCouncilBlankRecoveryV3(seen),
            ],
          ] as const) {
            const { operation, ...rest } = fields;
            const response = await service.execute(
              request(operation, { classId, studentId, ...rest }),
            );
            outcomes.push([classId, studentId, fields, response.state]);
            expected.push([classId, studentId, fields, fits(accepted === true)]);
            await service.execute(request('reason', { classId, studentId, reason: null }));
          }
        }
      }
      expect(outcomes).toEqual(expected);
    } finally {
      await pg.exec(`DELETE FROM gradebook.conselho_sessao WHERE turma_id IN (10,11,12);
        DELETE FROM gradebook.conselho_decisao; DELETE FROM gradebook.conselho_votacao`);
    }
  });

  it('zeroes a class: votes, decisions, reasons and the meeting go, as if it never started', async () => {
    const service = createRelationalCouncilV3(database, ACTOR);
    await service.execute(request('open'));
    try {
      await service.execute(request('vote', { studentId: 1, approve: 2, reject: 1 }));
      expect((await readWorkspace(10)).summary.decided).toBe(1);
      const resetBefore = await resetCounter();

      expect(await service.execute(request('reset'))).toMatchObject({
        state: 'ready',
        operation: 'reset',
        workspace: { session: { state: 'not-opened' }, summary: { decided: 0 } },
      });
      expect((await readWorkspace(10)).students.find((item) => item.id === 1)).toMatchObject({
        decision: null,
        votes: null,
      });
      expect((await sessionRows()).filter((row) => row.turma_id === 10)).toEqual([]);
      // The Portal publishes the student again.
      expect(await resetCounter()).toBe(resetBefore + 1);
      // Nothing is recorded until the meeting opens again, as for a class never started.
      expect(
        await service.execute(request('vote', { studentId: 1, approve: 1, reject: 0 })),
      ).toEqual(INVALID);
      // A class with nothing to clear answers as it is; an unknown one is not found.
      expect(await service.execute(request('reset'))).toMatchObject({ state: 'ready' });
      expect(await service.execute(request('reset', { classId: 999 }))).toEqual({
        contractVersion: 3,
        state: 'not-found',
      });
    } finally {
      await pg.exec(`DELETE FROM gradebook.conselho_sessao WHERE turma_id=10;
        DELETE FROM gradebook.conselho_decisao; DELETE FROM gradebook.conselho_votacao`);
    }
  });

  it('zeroes the whole school with its phrase: every class of the year, and nothing else', async () => {
    const service = createRelationalCouncilV3(database, ACTOR);
    const recorded = async () =>
      (
        await pg.query<Record<string, number>>(`SELECT
          (SELECT count(*) FROM gradebook.conselho_decisao d JOIN gradebook.aluno a ON a.id=d.aluno_id WHERE a.ano=2026)::integer AS decisions,
          (SELECT count(*) FROM gradebook.conselho_votacao WHERE ano=2026)::integer AS votes,
          (SELECT count(*) FROM gradebook.conselho_sessao WHERE ano=2026)::integer AS meetings,
          (SELECT count(*) FROM gradebook.conselho_decisao WHERE aluno_id=90)::integer AS other_decisions,
          (SELECT count(*) FROM gradebook.conselho_votacao WHERE ano=2025)::integer AS other_votes,
          (SELECT count(*) FROM gradebook.conselho_sessao WHERE ano=2025)::integer AS other_meetings,
          (SELECT count(*) FROM gradebook.aluno WHERE conselho_anterior)::integer AS previous_council`)
      ).rows[0];
    const school = (confirmation?: string, year = 2026) =>
      service.execute({ contractVersion: 3, operation: 'reset-school', year, confirmation });
    await pg.exec(`
      INSERT INTO gradebook.aluno (id,ano,nome) VALUES (90,2025,'ALUNO DE OUTRO ANO');
      INSERT INTO gradebook.vinculo (ano,turma_id,numero,aluno_id) VALUES (2025,20,1,90);
      INSERT INTO gradebook.conselho_sessao (ano,turma_id,estado,atualizado_por) VALUES (2025,20,1,'${ACTOR}');
      INSERT INTO gradebook.conselho_decisao (aluno_id,decisao,registrado_por) VALUES (90,1,'${ACTOR}');
      INSERT INTO gradebook.conselho_votacao (ano,turma_id,aluno_id,favoraveis,contrarios,registrado_por,registrado_em)
        VALUES (2025,20,90,3,1,'${ACTOR}',now());
      UPDATE gradebook.aluno SET conselho_anterior=true,conselho_anterior_por='${ACTOR}' WHERE id=7;
    `);
    try {
      await service.execute(request('open'));
      await service.execute(request('open', { classId: 11 }));
      await service.execute(request('vote', { studentId: 1, approve: 2, reject: 1 }));
      // A tie: votes with no decision.
      await service.execute(request('vote', { classId: 11, studentId: 5, approve: 1, reject: 1 }));
      await service.execute(request('reason', { classId: 11, studentId: 6, reason: 'no-show' }));
      const full = {
        decisions: 2,
        votes: 2,
        meetings: 2,
        other_decisions: 1,
        other_votes: 1,
        other_meetings: 1,
        previous_council: 1,
      };
      expect(await recorded()).toEqual(full);
      // Without its phrase, or with another, nothing goes.
      for (const phrase of [undefined, '', 'ZERAR', 'zerar escola'])
        expect(await school(phrase)).toEqual(INVALID);
      expect(await school('ZERAR ESCOLA', 2031)).toEqual({
        contractVersion: 3,
        state: 'not-found',
      });
      expect(await recorded()).toEqual(full);
      const before = await resetCounter();

      expect(await school('ZERAR ESCOLA')).toEqual({
        contractVersion: 3,
        state: 'ready',
        operation: 'reset-school',
        year: 2026,
      });
      // The other year and who the previous Conselho approved stay.
      expect(await recorded()).toEqual({ ...full, decisions: 0, votes: 0, meetings: 0 });
      // The Portal publishes the students again.
      expect(await resetCounter()).toBe(before + 1);
      expect((await readWorkspace(11)).session.state).toBe('not-opened');
      // Nothing to clear: the same answer.
      expect(await school('ZERAR ESCOLA')).toMatchObject({ state: 'ready' });
    } finally {
      await pg.exec(`DELETE FROM gradebook.conselho_votacao; DELETE FROM gradebook.conselho_decisao;
        DELETE FROM gradebook.conselho_sessao; DELETE FROM gradebook.vinculo WHERE aluno_id=90;
        DELETE FROM gradebook.aluno WHERE id=90;
        UPDATE gradebook.aluno SET conselho_anterior=NULL,conselho_anterior_por=NULL WHERE id=7`);
    }
  });

  it('takes a blank recovery the Conselho records as missed into the calculation', async () => {
    const service = createRelationalCouncilV3(database, ACTOR);
    await service.execute(request('open', { classId: 11 }));
    try {
      const reason = (studentId: number, value: string | null) =>
        service.execute(request('reason', { classId: 11, studentId, reason: value }));
      const student = async (studentId: number) =>
        (await readWorkspace(11)).students.find((item) => item.id === studentId);
      // Student 6 has no recovery recorded in the sheet.
      expect(await student(6)).toMatchObject({
        eligibility: { code: 'recovery-pending' },
        decision: null,
      });
      await reason(6, 'no-show');
      const missed = await student(6);
      // As if the sheet said N/C in each recovery the student needed: failed, only for notice.
      expect(missed).toMatchObject({
        eligibility: { code: 'failed-no-show' },
        decision: { code: 4 },
      });
      expect(missed?.components[0]?.result).toBe('failed-no-show');
      expect(missed?.components[0]?.termRecoveries.map((item) => item.state)).toEqual([
        'no-show',
        'no-show',
        'no-show',
      ]);
      // Votes are not for a student only taken notice of.
      expect(
        await service.execute(
          request('vote', { classId: 11, studentId: 6, approve: 1, reject: 0 }),
        ),
      ).toEqual(INVALID);
      // Clearing gives the student back to the deliberation.
      await reason(6, null);
      expect(await student(6)).toMatchObject({
        eligibility: { code: 'recovery-pending' },
        decision: null,
      });
      // A student the sheet itself fails (N/C) is not changed by the Conselho.
      expect(await reason(4, 'no-show')).toEqual(INVALID);
    } finally {
      await pg.exec(`DELETE FROM gradebook.conselho_sessao WHERE turma_id=11;
        DELETE FROM gradebook.conselho_decisao; DELETE FROM gradebook.conselho_votacao`);
    }
  });
});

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
        oid: ACTOR,
        name: 'Synthetic',
        username: 'synthetic@example.test',
        roles: [role],
      }),
    );
  const handler = createCouncilWorkspaceRequestHandlerV1();
  const response = await handler(
    new Request(`${testEnv.OFFICIAL_ORIGIN}/api/gradebook/council-workspace`, {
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

describe('relational Council V3 HTTP boundary', () => {
  it('serves V3 only to the existing persistence administrator with no-store', async () => {
    const response = await http(CLASSES);
    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toContain('no-store');
    expect(await response.json()).toMatchObject({
      contractVersion: 3,
      state: 'ready',
      operation: 'classes',
    });
    expect((await http(CLASSES, 'PROFESSOR')).status).toBe(403);
    expect((await http(CLASSES, null)).status).toBe(401);
  });

  it('answers the open meeting with 200, an unknown class with 404 and a retired command with 400', async () => {
    const opened = await http(request('open'));
    expect(opened.status).toBe(200);
    expect(await opened.json()).toMatchObject({
      state: 'ready',
      operation: 'open',
      workspace: { session: { state: 'open' } },
    });
    const unknown = await http(request('open', { classId: 999 }));
    expect(unknown.status).toBe(404);
    expect(await unknown.json()).toEqual({ contractVersion: 3, state: 'not-found' });
    const refused = await http(request('open', { extra: 1 }));
    expect(refused.status).toBe(400);
    expect(await refused.json()).toEqual({ contractVersion: 3, state: 'invalid-request' });
  });

  it('answers what is too large to read with 422', async () => {
    for (const tooLarge of [
      { ...CLASSES, year: CROWDED_YEAR },
      request('workspace', { year: OVERSIZED_YEAR, classId: 30 }),
      request('open', { year: OVERSIZED_YEAR, classId: 30 }),
    ]) {
      const refused = await http(tooLarge);
      expect(refused.status).toBe(422);
      expect(refused.headers.get('Cache-Control')).toContain('no-store');
      expect(await refused.json()).toEqual({ contractVersion: 3, state: 'scope-too-large' });
    }
  });

  it('accepts another valid year scope and answers 503 without the official database', async () => {
    expect((await http({ ...CLASSES, year: 2025 })).status).toBe(200);
    const unavailable = await http(CLASSES, 'ADMINISTRADOR', { GRADEBOOK_DATABASE: undefined });
    expect(unavailable.status).toBe(503);
    expect(await unavailable.json()).toEqual({ contractVersion: 3, state: 'unavailable' });
  });
});

describe('student records (Ficha)', () => {
  const records = (classId: number, year = 2026) =>
    createStudentRecordsV1(database).execute({ contractVersion: 1, year, classId });

  it('tells the stamp of the data it reads, alone and taken before the sheets', async () => {
    const service = createStudentRecordsV1(database);
    const alone = await service.stamp({ contractVersion: 1, year: 2026, operation: 'stamp' });
    // The sheets' stamp and the gradebook's alone (the rosters' and the Desempenho's).
    expect(alone).toEqual({
      contractVersion: 1,
      state: 'stamp',
      stamp: expect.stringMatching(/^\d+$/u),
      grades: expect.stringMatching(/^\d+$/u),
    });
    const response = await records(10);
    expect(response.state === 'ready' && /^\d+$/u.test(response.stamp)).toBe(true);
    // The gradebook's stamp only for who asks for it: a page from before it reads on.
    expect(response).not.toHaveProperty('grades');
    expect(
      await createStudentRecordsV1(database).execute({
        contractVersion: 1,
        year: 2026,
        classId: 10,
        grades: true,
      }),
    ).toMatchObject({
      state: 'ready',
      stamp: expect.stringMatching(/^\d+$/u),
      grades: expect.stringMatching(/^\d+$/u),
    });
    expect(await service.stamp({ contractVersion: 1, year: 2026 })).toEqual({
      contractVersion: 1,
      state: 'invalid-request',
    });
  });

  it('never fails by the regimento who left the class, whatever it counts', async () => {
    const withMark = async () => {
      const response = await records(11);
      if (response.state !== 'ready') throw new Error('records-unavailable');
      return {
        ids: response.students
          .filter((student) => JSON.stringify(student).includes('failed-repeat'))
          .map((student) => student.id),
        situationOf: (id: number) => response.students.find((item) => item.id === id)?.situation,
      };
    };
    const stored = await pg.query<{ situacao: number | null }>(
      'SELECT situacao FROM gradebook.vinculo WHERE ano=2026 AND turma_id=11 AND aluno_id=4',
    );
    const situacao = stored.rows[0]?.situacao ?? null;
    await pg.exec('UPDATE gradebook.ano_letivo SET max_recuperacoes_regimento=3 WHERE ano=2026');
    try {
      // In the class, the student fails by the regimento, as its classmates do.
      const before = await withMark();
      expect(before.ids).toContain(4);
      expect(before.situationOf(4)).toBe('REPROVADO PELO REGIMENTO');
      // Transferred: the year is the status, and no component fails by the regimento.
      await pg.exec(
        'UPDATE gradebook.vinculo SET situacao=4 WHERE ano=2026 AND turma_id=11 AND aluno_id=4',
      );
      const after = await withMark();
      expect(after.situationOf(4)).toBe('TRANSFERIDO');
      expect(after.ids).toEqual(before.ids.filter((id) => id !== 4));
    } finally {
      await pg.query(
        'UPDATE gradebook.vinculo SET situacao=$1 WHERE ano=2026 AND turma_id=11 AND aluno_id=4',
        [situacao],
      );
      await pg.exec('UPDATE gradebook.ano_letivo SET max_recuperacoes_regimento=0 WHERE ano=2026');
    }
  });

  it('reads every student of the class, enrolled or not, with the year the Conselho reads', async () => {
    const response = await records(10);
    if (response.state !== 'ready') throw new Error('records-unavailable');
    expect(response.classGroup).toEqual({ id: 10, label: '6A', name: 'TURMA SINTETICA' });
    // The year's minimum (60 of 100) in proportion to what each term is worth.
    expect(response.regime).toEqual([
      { maximumMilli: 30000, minimumMilli: 18000 },
      { maximumMilli: 30000, minimumMilli: 18000 },
      { maximumMilli: 40000, minimumMilli: 24000 },
    ]);
    expect(response.schoolDays).toBeNull();
    expect(response.students.map((student) => [student.id, student.number])).toEqual([
      [1, 1],
      [2, 2],
      [3, 3],
    ]);
    const [waiting, approved, transferred] = response.students;
    // Before the Conselho with no decision: waiting for it, not the enrolment's "EM CURSO".
    const council = (await readWorkspace(10)).students.find((item) => item.id === waiting!.id);
    expect(council).toMatchObject({ eligibility: { code: 'eligible' }, decision: null });
    expect(waiting!.situation).toBe('AGUARDANDO CONSELHO');
    expect(approved).toMatchObject({
      situation: 'APROVADO DIRETO',
      // No attendance in this database: the sheet's attendance stays blank.
      frequency: null,
      components: [{ offerId: 10, subject: 'MATEMATICA', result: 'approved-direct' }],
    });
    expect(approved!.components[0]!.annual).toMatchObject({ state: 'complete' });
    expect(approved!.enrollment).toBeNull();
    // A transfer is the situation itself, with no line under it.
    expect(transferred).toMatchObject({ situation: 'TRANSFERIDO', enrollment: null });
  });

  it('puts under the situation the class a student was in, and nothing for "Não reprova"', async () => {
    await pg.exec(`UPDATE gradebook.vinculo SET situacao=7,turma_relacionada_id=11 WHERE aluno_id=1;
      UPDATE gradebook.vinculo SET situacao=1 WHERE aluno_id=2;`);
    try {
      const response = await records(10);
      if (response.state !== 'ready') throw new Error('records-unavailable');
      expect(response.students.map((student) => student.enrollment)).toEqual([
        'Estava no 6B',
        null,
        null,
      ]);
    } finally {
      await pg.exec(`UPDATE gradebook.vinculo SET situacao=NULL,turma_relacionada_id=NULL
        WHERE aluno_id IN (1,2)`);
    }
  });

  it('prints what the Smecel report brought, except for a profile waiting for a review', async () => {
    await pg.exec(`
      ALTER TABLE gradebook.aluno ADD COLUMN IF NOT EXISTS student_uid uuid;
      UPDATE gradebook.aluno SET student_uid=('70000000-0000-4000-8000-00000000000'||id)::uuid WHERE id IN (2,3);
      CREATE TABLE gradebook.student_source_observation_v1(
        id uuid PRIMARY KEY,academic_year smallint,birth_date date,filiation1 text,enrollment_hash text);
      CREATE TABLE gradebook.student_report_profile_v1(
        academic_year smallint,student_uid uuid,observation_id uuid,review_required boolean DEFAULT false);
      CREATE SCHEMA attendance;
      CREATE TABLE attendance.student_report_profile_v2(
        academic_year smallint,enrollment_hash text,profile_json jsonb);
      INSERT INTO gradebook.student_source_observation_v1 VALUES
        ('80000000-0000-4000-8000-000000000002',2026,'2014-03-09','RESPONSAVEL SINTETICO UM','hash-2'),
        ('80000000-0000-4000-8000-000000000003',2026,'2014-04-10','RESPONSAVEL SINTETICO TRES','hash-3');
      INSERT INTO gradebook.student_report_profile_v1 VALUES
        (2026,'70000000-0000-4000-8000-000000000002','80000000-0000-4000-8000-000000000002',false),
        (2026,'70000000-0000-4000-8000-000000000003','80000000-0000-4000-8000-000000000003',true);
      INSERT INTO attendance.student_report_profile_v2 VALUES (2026,'hash-2',
        '{"birthCity":"CIDADE SINTETICA","birthState":"BA","filiation2":"RESPONSAVEL SINTETICO DOIS",
          "address":"RUA SINTETICA","addressNumber":"10","addressComplement":null,"district":"CENTRO",
          "city":"CIDADE SINTETICA","state":"BA","cep":"45960000","cpf":"00000000000"}');
    `);
    const response = await records(10);
    if (response.state !== 'ready') throw new Error('records-unavailable');
    const [without, known, reviewed] = response.students;
    expect(known!.profile).toEqual({
      birthDate: '2014-03-09',
      birthPlace: 'CIDADE SINTETICA - BA',
      filiation: ['RESPONSAVEL SINTETICO UM', 'RESPONSAVEL SINTETICO DOIS'],
      address: 'RUA SINTETICA, 10 · CENTRO · CIDADE SINTETICA - BA · CEP 45960-000',
    });
    // Nothing else of the enrolment form leaves the server.
    expect(JSON.stringify(response)).not.toContain('00000000000');
    expect(without!.profile).toBeNull();
    expect(reviewed!.profile).toBeNull();
  });

  it('gives the roster, who the students are and their situations as the sheets give them', async () => {
    const service = createStudentRecordsV1(database);
    const ask = (classId: number, year = 2026) =>
      service.roster({ contractVersion: 1, year, classId, operation: 'roster' });
    // The stamp comes from the database's statistics, which reach it a moment after a write: the
    // roster is read between two stamps that agree, so that the writes of the tests before are in.
    const stampNow = () => service.stamp({ contractVersion: 1, year: 2026, operation: 'stamp' });
    let before = await stampNow();
    let read = await ask(10);
    let stamps = await stampNow();
    for (let tries = 0; tries < 20 && JSON.stringify(before) !== JSON.stringify(stamps); tries++) {
      before = stamps;
      read = await ask(10);
      stamps = await stampNow();
    }
    const sheets = await records(10);
    if (sheets.state !== 'ready') throw new Error('records-unavailable');
    expect(read).toEqual({
      contractVersion: 1,
      state: 'roster',
      year: 2026,
      stamp: expect.stringMatching(/^\d+$/u),
      classGroup: sheets.classGroup,
      students: sheets.students.map(({ id, name, situation }) => ({ id, name, situation })),
    });
    // The roster's stamp is the gradebook's, the one the stamp gives as `grades`.
    expect(read.state === 'roster' && stamps.state === 'stamp' && read.stamp).toBe(
      stamps.state === 'stamp' && stamps.grades,
    );
    // Nothing of the marks, the enrolment form or the attendance goes with it.
    expect(JSON.stringify(read)).not.toMatch(/MATEMATICA|RUA SINTETICA|birthDate|lessons/u);
    expect(await ask(10, 2025)).toEqual({ contractVersion: 1, state: 'not-found' });
    // The snapshot, the stamp and six readings, one round trip each: a value apart costs one more.
    boundV1.length = 0;
    await ask(10);
    expect(boundV1).toEqual([0, 0, 0, 0, 0, 0, 0, 0]);
    expect(await service.roster({ contractVersion: 1, year: 2026, classId: 10 })).toEqual({
      contractVersion: 1,
      state: 'invalid-request',
    });
  });

  it('gives the rosters of every class in one reading, each as its own reading gives it', async () => {
    const service = createStudentRecordsV1(database);
    boundV1.length = 0;
    const read = await service.rosters({ contractVersion: 1, year: 2026, operation: 'rosters' });
    // The snapshot, the stamp and the year's readings, however many classes there are.
    expect(boundV1.length).toBeLessThanOrEqual(9);
    if (read.state !== 'rosters') throw new Error('rosters-unavailable');
    expect(read.classes.length).toBeGreaterThan(1);
    for (const { classGroup, students } of read.classes)
      expect(
        await service.roster({
          contractVersion: 1,
          year: 2026,
          classId: classGroup.id,
          operation: 'roster',
        }),
      ).toMatchObject({ state: 'roster', classGroup, students });
    expect(await service.rosters({ contractVersion: 1, year: 2031, operation: 'rosters' })).toEqual(
      { contractVersion: 1, state: 'not-found' },
    );
    expect(await service.rosters({ contractVersion: 1, year: 2026 })).toEqual({
      contractVersion: 1,
      state: 'invalid-request',
    });
  });

  it('gives the sheets the totals the Conselho raised by approving the student, when asked', async () => {
    // Student 1 waits for the Conselho with a recovery that did not reach the minimum.
    await pg.exec(
      `INSERT INTO gradebook.conselho_decisao (aluno_id,decisao,registrado_por) VALUES (1,1,'${ACTOR}')`,
    );
    try {
      const service = createStudentRecordsV1(database);
      const request = { contractVersion: 1, year: 2026, classId: 10, councilTotals: true } as const;
      const asked = await service.execute(request);
      if (asked.state !== 'ready') throw new Error('ready');
      const approved = asked.students.find((item) => item.id === 1)!;
      expect(approved.situation).toBe('APROVADO PELO CONSELHO');
      // The component's own marks stay as they are; the raised total goes beside them.
      expect(approved.components[0]!.recovery.valueMilli).toBe(30000);
      expect(approved.councilTotals).toEqual([
        { offerId: approved.components[0]!.offerId, valueMilli: 60000 },
      ]);
      // Nobody else has one, and a reading that does not ask never brings it.
      expect(
        asked.students.filter((item) => item.id !== 1).every((item) => !item.councilTotals),
      ).toBe(true);
      const plain = await records(10);
      if (plain.state !== 'ready') throw new Error('ready');
      expect(plain.students.every((item) => item.councilTotals === undefined)).toBe(true);
      expect(studentRecordsResponseMatchesV1(request, asked)).toBe(true);
      expect(
        studentRecordsResponseMatchesV1({ contractVersion: 1, year: 2026, classId: 10 }, asked),
      ).toBe(false);
    } finally {
      await pg.exec('DELETE FROM gradebook.conselho_decisao WHERE aluno_id=1');
    }
  });

  it('reads a class attendance in one of two turns, waiting for one and never past its wait', async () => {
    const asked: string[] = [];
    let answers = [0, 0, 1];
    const db = {
      query: async (sql: string) => {
        asked.push(sql);
        return [{ taken: answers.shift() ?? 0 }];
      },
    } as unknown as Parameters<typeof takeAttendanceTurnV1>[0];
    const pauses: number[] = [];
    let clock = 0;
    const pause = async (ms: number) => {
      pauses.push(ms);
      clock += ms;
    };
    // Every turn taken twice: asked again a moment later, without a lock that waits.
    expect(await takeAttendanceTurnV1(db, pause, () => clock)).toBe(true);
    expect(pauses).toEqual([200, 200]);
    expect(asked[0]).toContain('pg_try_advisory_xact_lock');
    expect(asked[0]).not.toMatch(/pg_advisory_xact_lock\(/u);
    expect(asked[0]?.match(/pg_try_advisory_xact_lock/gu)).toHaveLength(ATTENDANCE_TURNS_V1);
    // No turn freed in its wait: read all the same, never left without the attendance.
    answers = [];
    clock = 0;
    pauses.length = 0;
    expect(await takeAttendanceTurnV1(db, pause, () => clock)).toBe(false);
    expect(clock).toBeGreaterThanOrEqual(ATTENDANCE_TURN_WAIT_MS_V1);
    expect(clock).toBeLessThan(ATTENDANCE_TURN_WAIT_MS_V1 + 250);
    // A real database gives a turn at once while one is free.
    expect(await database.transaction((port) => takeAttendanceTurnV1(port))).toBe(true);
  });

  it('gives the attendance it calculated again while nothing it is made of changed', async () => {
    const state = { stamp: '41', today: '2026-12-14', reads: 0 };
    const db = {
      query: async (sql: string) => {
        if (sql.includes('pg_stat_user_tables'))
          return [{ stamp: state.stamp, today: state.today }];
        if (sql.includes('pg_try_advisory_xact_lock')) return [{ taken: 1 }];
        // The class's students: none, so the attendance is calculated with no more reading.
        state.reads += 1;
        return [];
      },
    } as unknown as Parameters<typeof readKeptFrequencyV1>[0];
    const read = () => readKeptFrequencyV1(db, 2026, 9001, []);
    const first = await read();
    expect(state.reads).toBe(1);
    // The same tables and the same day: what was calculated, without reading the diary again.
    expect(await read()).toBe(first);
    expect(state.reads).toBe(1);
    // A table of the attendance changed: calculated again, and kept in place of the one before.
    state.stamp = '42';
    const second = await read();
    expect(second).not.toBe(first);
    expect(state.reads).toBe(2);
    expect(await read()).toBe(second);
    // Another day (today never counts) and other terms are another attendance.
    state.today = '2026-12-15';
    await read();
    expect(state.reads).toBe(3);
    await readKeptFrequencyV1(db, 2026, 9001, [
      { from: '2026-02-01', to: '2026-05-01' },
      null,
      null,
    ]);
    expect(state.reads).toBe(4);
    // However quiet the tables, calculated again once it is five minutes old.
    let clock = 0;
    const timed = () => readKeptFrequencyV1(db, 2026, 9002, [], { now: () => clock });
    await timed();
    clock += 4 * 60_000;
    await timed();
    expect(state.reads).toBe(5);
    clock += 60_000;
    await timed();
    expect(state.reads).toBe(6);
    // A database that keeps no counts tells nothing: nothing is kept.
    state.stamp = '0';
    await read();
    await read();
    expect(state.reads).toBe(8);
  });

  it('answers not-found for a class of another year and refuses a malformed request', async () => {
    expect(await records(10, 2025)).toEqual({ contractVersion: 1, state: 'not-found' });
    expect(await createStudentRecordsV1(database).execute({ year: 2026, classId: 10 })).toEqual({
      contractVersion: 1,
      state: 'invalid-request',
    });
  });

  it("reads the report cards' selos through the Portal's Worker binding, as production has it", async () => {
    // A Worker binding is a stub: any property of a method is another remote call, so `.call`
    // on it never reaches the method (the fault that hid the selos in production, 18-20/12/2026).
    const seen: unknown[] = [];
    const stub = new Proxy(
      {},
      {
        get: (_target, name) =>
          new Proxy(
            (context: unknown, input: unknown) => {
              seen.push(name, input);
              return Promise.resolve({
                contractVersion: 1,
                state: 'ready',
                seals: [{ studentId: 7, seals: 3 }],
              });
            },
            { get: () => () => Promise.reject(new Error('no-such-remote-method')) },
          ),
      },
    );
    const response = await handleReportCardSealsRequestV1(
      new Request(`${testEnv.OFFICIAL_ORIGIN}/api/gradebook/report-card-seals`, {
        method: 'POST',
        headers: {
          Origin: testEnv.OFFICIAL_ORIGIN,
          'Content-Type': 'application/json',
          Cookie: await adminSessionCookieV1({
            oid: ACTOR,
            name: 'Synthetic',
            username: 'synthetic@example.test',
            roles: ['ADMINISTRADOR'],
          }),
        },
        body: JSON.stringify({ contractVersion: 1, studentIds: [7] }),
      }),
      { ...testEnv, PORTAL_SERVICE: stub } as RuntimeEnv,
    );
    expect(response?.status).toBe(200);
    expect(await response?.json()).toEqual({
      contractVersion: 1,
      state: 'ready',
      seals: [{ studentId: 7, seals: 3 }],
    });
    expect(seen).toEqual(['reportCardSeals', { contractVersion: 1, studentIds: [7] }]);
  });

  it('serves the sheets only to who may read Desempenho, with no-store', async () => {
    const send = async (
      role: 'ADMINISTRADOR' | 'PROFESSOR' | null,
      body: Record<string, unknown> = { contractVersion: 1, year: 2026, classId: 10 },
    ) => {
      const headers = new Headers({
        Origin: testEnv.OFFICIAL_ORIGIN,
        'Content-Type': 'application/json',
      });
      if (role)
        headers.set(
          'Cookie',
          await adminSessionCookieV1({
            oid: ACTOR,
            name: 'Synthetic',
            username: 'synthetic@example.test',
            roles: [role],
          }),
        );
      const response = await handleStudentRecordsRequestV1(
        new Request(`${testEnv.OFFICIAL_ORIGIN}/api/gradebook/student-records`, {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
        }),
        { ...testEnv, GRADEBOOK_DATABASE: database } as RuntimeEnv,
      );
      if (!response) throw new Error('route-not-found');
      return response;
    };
    const served = await send('ADMINISTRADOR');
    expect(served.status).toBe(200);
    expect(served.headers.get('Cache-Control')).toContain('no-store');
    expect(await served.json()).toMatchObject({ contractVersion: 1, state: 'ready', year: 2026 });
    expect((await send('PROFESSOR')).status).toBe(403);
    expect((await send(null)).status).toBe(401);
    // The roster alone goes the same way.
    const roster = { contractVersion: 1, year: 2026, classId: 10, operation: 'roster' };
    const light = await send('ADMINISTRADOR', roster);
    expect(light.status).toBe(200);
    expect(light.headers.get('Cache-Control')).toContain('no-store');
    expect(await light.json()).toMatchObject({ state: 'roster' });
    expect((await send('ADMINISTRADOR', { ...roster, classId: 999 })).status).toBe(404);
    expect((await send('PROFESSOR', roster)).status).toBe(403);
    // The disciplinary records too; without the attendance (this database) they are unavailable,
    // never an empty list.
    const incidents = { ...roster, operation: 'incidents' };
    const refusals = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect((await send('PROFESSOR', incidents)).status).toBe(403);
    expect((await send(null, incidents)).status).toBe(401);
    const missing = await send('ADMINISTRADOR', incidents);
    expect(missing.status).toBe(503);
    expect(missing.headers.get('Cache-Control')).toContain('no-store');
    expect(await missing.json()).toEqual({ contractVersion: 1, state: 'unavailable' });
    refusals.mockRestore();
    // The operation it replaced is refused, not answered with the sheets.
    expect((await send('ADMINISTRADOR', { ...roster, operation: 'situations' })).status).toBe(400);
  });
});
