// @vitest-environment node
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { installResetSchemaFixtureV1 } from '../../student-portal/year-reset/schema-fixture';
import { createPreviousCouncilServiceV1 } from '../../../server/gradebook/application/registrations/previous-council-v1';
import {
  createGradebookPostgresDatabaseFromSqlV1,
  type GradebookPostgresDatabaseV1,
} from '../../../server/gradebook/persistence/postgres/postgres-database-v1';

const ACTOR = '11111111-1111-4111-8111-111111111111';
let pg: PGlite;
let database: GradebookPostgresDatabaseV1;

beforeAll(async () => {
  pg = new PGlite();
  await pg.exec(readFileSync('migrations/gradebook-simplified/0001_current_schema.sql', 'utf8'));
  await pg.exec(readFileSync('tests/gradebook/fixtures/student-presentation-relation.sql', 'utf8'));
  await pg.exec('CREATE ROLE gradebook_app NOLOGIN NOSUPERUSER NOBYPASSRLS;');
  await pg.exec('GRANT SELECT ON gradebook.student_presentation_v1 TO gradebook_app;');
  await installResetSchemaFixtureV1(pg);
  // Invented data: 6A with three active students (one ESTAVA NO), a transferred one and one gone
  // to another class; 6B with nobody active; a student of another year.
  await pg.exec(`
    INSERT INTO gradebook.ano_letivo VALUES (2026,60000,2),(2025,60000,2);
    INSERT INTO gradebook.turma (id,ano,codigo,nome,etapa,turno) VALUES
      (10,2026,'6A','6º ANO A',6,'M'),(11,2026,'6B','6º ANO B',6,'M'),
      (20,2025,'6A','6º ANO A',6,'M');
    INSERT INTO gradebook.aluno (id,ano,nome) VALUES
      (1,2026,'ALUNO SINTETICO UM'),(2,2026,'ALUNO SINTETICO DOIS'),(3,2026,'ALUNO SINTETICO TRES'),
      (4,2026,'ALUNO TRANSFERIDO'),(5,2026,'ALUNO QUE MUDOU'),(6,2026,'ALUNO SAIU DO 6B'),
      (9,2025,'ALUNO DE OUTRO ANO');
    INSERT INTO gradebook.vinculo (ano,turma_id,numero,aluno_id,situacao,turma_relacionada_id) VALUES
      (2026,10,1,1,NULL,NULL),(2026,10,2,2,NULL,NULL),(2026,10,3,3,7,11),(2026,10,4,4,4,NULL),
      (2026,10,5,5,6,11),(2026,11,1,6,4,NULL),(2025,20,1,9,NULL,NULL);
  `);
  database = createGradebookPostgresDatabaseFromSqlV1({
    async unsafe() {
      throw new Error('outside-transaction');
    },
    async begin(operation) {
      return pg.transaction(async (tx) =>
        operation({
          async unsafe(sql, values = []) {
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
beforeEach(async () => {
  await pg.exec(
    'UPDATE gradebook.aluno SET conselho_anterior=NULL,conselho_anterior_por=NULL WHERE conselho_anterior IS NOT NULL',
  );
});

const service = () => createPreviousCouncilServiceV1(database, ACTOR);
const save = (studentId: number, value: boolean | null, year = 2026) =>
  service().execute({ contractVersion: 1, operation: 'save', year, studentId, value });
const classes = () => service().execute({ contractVersion: 1, operation: 'classes', year: 2026 });
const students = (classId = 10) =>
  service().execute({ contractVersion: 1, operation: 'students', year: 2026, classId });
/** What the Portal was told to publish again: the student ids of each revision event. */
async function republished() {
  return new Map(
    (
      await pg.query<{ id: string; ids: number[] }>(
        "SELECT event_id AS id,student_ids AS ids FROM student_portal.revision_event WHERE cause='council'",
      )
    ).rows.map((row) => [row.id, row.ids]),
  );
}
/** The events written since `before`. */
async function since(before: Map<string, number[]>) {
  return [...(await republished())].filter(([id]) => !before.has(id)).map(([, ids]) => ids);
}

describe('Cadastros: previous Conselho (BN-DEC-070)', () => {
  it('counts the active students of each class and the registered ones, a class without any too', async () => {
    expect(await classes()).toEqual({
      contractVersion: 1,
      state: 'ready',
      operation: 'classes',
      year: 2026,
      classes: [
        { id: 10, label: '6A', name: '6º ANO A', total: 3, registered: 0 },
        { id: 11, label: '6B', name: '6º ANO B', total: 0, registered: 0 },
      ],
    });
    await save(1, true);
    await save(3, false);
    expect(await classes()).toMatchObject({
      classes: [{ id: 10, total: 3, registered: 2 }, { id: 11 }],
    });
  });

  it('lists only the active students, with their mark', async () => {
    await save(2, true);
    expect(await students()).toEqual({
      contractVersion: 1,
      state: 'ready',
      operation: 'students',
      year: 2026,
      classId: 10,
      students: [
        { id: 1, name: 'ALUNO SINTETICO UM', value: null },
        { id: 2, name: 'ALUNO SINTETICO DOIS', value: true },
        { id: 3, name: 'ALUNO SINTETICO TRES', value: null },
      ],
    });
    expect(await students(999)).toEqual({ contractVersion: 1, state: 'not-found' });
  });

  it('saves yes, no and no mark, with who and when, and republishes only that student', async () => {
    const before = await republished();
    expect(await save(1, true)).toEqual({
      contractVersion: 1,
      state: 'ready',
      operation: 'save',
      year: 2026,
      studentId: 1,
      value: true,
    });
    const row = async () =>
      (
        await pg.query<Record<string, unknown>>(
          'SELECT conselho_anterior AS v,conselho_anterior_por AS por,conselho_anterior_em IS NOT NULL AS em FROM gradebook.aluno WHERE id=1',
        )
      ).rows[0];
    expect(await row()).toEqual({ v: true, por: ACTOR, em: true });
    await save(1, false);
    expect(await row()).toEqual({ v: false, por: ACTOR, em: true });
    await save(1, null);
    expect(await row()).toEqual({ v: null, por: null, em: false });
    expect(await since(before)).toEqual([[1], [1], [1]]);
    // The same value writes nothing and republishes nothing.
    await save(1, null);
    expect(await since(before)).toHaveLength(3);
  });

  it('tells of a save only when it wrote something', async () => {
    const told = { count: 0 };
    const tell = () => {
      told.count += 1;
    };
    const run = (value: boolean | null) =>
      service().execute(
        { contractVersion: 1, operation: 'save', year: 2026, studentId: 2, value },
        tell,
      );
    await run(true);
    expect(told.count).toBe(1);
    await run(true);
    expect(told.count).toBe(1);
    await run(null);
    expect(told.count).toBe(2);
    await service().execute({ contractVersion: 1, operation: 'classes', year: 2026 }, tell);
    expect(told.count).toBe(2);
  });

  it('marks the whole class at once: only its active students, and republishes only who changed', async () => {
    const told = { count: 0 };
    const all = (value: boolean | null, classId = 10) =>
      service().execute(
        { contractVersion: 1, operation: 'save-class', year: 2026, classId, value },
        () => {
          told.count += 1;
        },
      );
    await save(2, false);
    const before = await republished();
    expect(await all(false)).toEqual({
      contractVersion: 1,
      state: 'ready',
      operation: 'save-class',
      year: 2026,
      classId: 10,
      students: [
        { id: 1, name: 'ALUNO SINTETICO UM', value: false },
        { id: 2, name: 'ALUNO SINTETICO DOIS', value: false },
        { id: 3, name: 'ALUNO SINTETICO TRES', value: false },
      ],
    });
    // Student 2 already had the mark; the transferred one and the one gone to another class stay out.
    expect(await since(before)).toEqual([[1, 3]]);
    expect(told.count).toBe(1);
    expect(
      (
        await pg.query(
          'SELECT id,conselho_anterior_por AS por FROM gradebook.aluno WHERE conselho_anterior IS NOT NULL ORDER BY id',
        )
      ).rows,
    ).toEqual([1, 2, 3].map((id) => ({ id, por: ACTOR })));
    // The same mark again writes nothing and tells nobody.
    await all(false);
    expect(await since(before)).toHaveLength(1);
    expect(told.count).toBe(1);
    // The other mark takes every student; none clears them.
    expect(await all(true)).toMatchObject({ students: [{ value: true }, { value: true }, {}] });
    expect(await all(null)).toMatchObject({ students: [{ value: null }, { value: null }, {}] });
    expect(await since(before)).toEqual([
      [1, 3],
      [1, 2, 3],
      [1, 2, 3],
    ]);
    expect(await all(true, 999)).toEqual({ contractVersion: 1, state: 'not-found' });
  });

  it('refuses a student who is not active this year', async () => {
    for (const studentId of [4, 5, 9, 999])
      expect(await save(studentId, true)).toEqual({ contractVersion: 1, state: 'not-found' });
    expect(await save(9, true, 2025)).toMatchObject({ state: 'ready', studentId: 9 });
    expect(
      (await pg.query('SELECT id FROM gradebook.aluno WHERE conselho_anterior IS NOT NULL')).rows,
    ).toEqual([{ id: 9 }]);
  });

  it('refuses a malformed request', async () => {
    for (const request of [
      { contractVersion: 1, operation: 'save', year: 2026, studentId: 1, value: 1 },
      { contractVersion: 1, operation: 'save', year: 2026, studentId: 1 },
      { contractVersion: 1, operation: 'students', year: 2026 },
      { contractVersion: 1, operation: 'classes', year: 2026, extra: 1 },
    ])
      expect(await service().execute(request)).toEqual({
        contractVersion: 1,
        state: 'invalid-request',
      });
  });
});
