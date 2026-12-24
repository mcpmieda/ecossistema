// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  installCurrentGradebookSchemaV1,
  installReconciliationSchemaFixtureV1,
  installResetSchemaFixtureV1,
  pgliteGradebookSqlV1,
} from '../../student-portal/year-reset/schema-fixture';
import { createRelationalCouncilV3 } from '../../../server/gradebook/application/council/relational-council-v3';
import { createGradebookImportService } from '../../../server/gradebook/application/import/import-service';
import { createRelationalPerformanceV2 } from '../../../server/gradebook/application/read-models/performance/relational-performance-v2';
import { createRegistrationsServiceV1 } from '../../../server/gradebook/application/registrations/registrations-v1';
import {
  createGradebookPostgresDatabaseFromSqlV1,
  type GradebookPostgresDatabaseV1,
} from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
import type { GradebookImportRecoveryCellV9 } from '../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';

const ACTOR = '11111111-1111-4111-8111-111111111111';
let pg: PGlite;
let database: GradebookPostgresDatabaseV1;

beforeAll(async () => {
  pg = new PGlite();
  await installCurrentGradebookSchemaV1(pg);
  await installResetSchemaFixtureV1(pg);
  await installReconciliationSchemaFixtureV1(pg);
  // Invented data: 6A with three active students (one ESTAVA NO), a transferred one and one gone
  // to another class; 6B with nobody active; a student of another year.
  await pg.exec(`
    INSERT INTO gradebook.ano_letivo VALUES (2027,60000,2),(2026,60000,2),(2025,60000,2);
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
  database = createGradebookPostgresDatabaseFromSqlV1(pgliteGradebookSqlV1(pg));
}, 30_000);
afterAll(async () => {
  await database?.close();
});
beforeEach(async () => {
  await pg.exec(
    'UPDATE gradebook.aluno SET conselho_anterior=NULL,conselho_anterior_por=NULL WHERE conselho_anterior IS NOT NULL',
  );
});

const service = () => createRegistrationsServiceV1(database, ACTOR);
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
      reorganizable: false,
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
        { id: 1, number: 1, name: 'ALUNO SINTETICO UM', value: null, inherited: false },
        { id: 2, number: 2, name: 'ALUNO SINTETICO DOIS', value: true, inherited: false },
        { id: 3, number: 3, name: 'ALUNO SINTETICO TRES', value: null, inherited: false },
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
      inherited: false,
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
        { id: 1, number: 1, name: 'ALUNO SINTETICO UM', value: false, inherited: false },
        { id: 2, number: 2, name: 'ALUNO SINTETICO DOIS', value: false, inherited: false },
        { id: 3, number: 3, name: 'ALUNO SINTETICO TRES', value: false, inherited: false },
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

/** Enrols in a year, as the list of students does, a person of another one or somebody new. */
async function enrol(
  id: number,
  year: number,
  classId: number,
  number: number,
  {
    from,
    name = `ALUNO SINTETICO ${id}`,
    situation = null,
    related = null,
    decision,
  }: {
    from?: number;
    name?: string;
    situation?: number | null;
    related?: number | null;
    decision?: number;
  } = {},
) {
  await pg.query(
    `INSERT INTO gradebook.aluno(id,ano,nome,student_uid)
    VALUES($1,$2,$3,(SELECT student_uid FROM gradebook.aluno WHERE id=$4))`,
    [id, year, name, from ?? null],
  );
  await pg.query(
    `INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id,situacao,turma_relacionada_id)
    VALUES($1,$2,$3,$4,$5,$6)`,
    [year, classId, number, id, situation, related],
  );
  if (decision !== undefined)
    await pg.query(
      `INSERT INTO gradebook.conselho_decisao(aluno_id,decisao,registrado_por) VALUES($1,$2,$3::uuid)`,
      [id, decision, ACTOR],
    );
}

/** The workbook of a class of 2026 with one student, whose terms add up to 24 points: brings the
 * recoveries and the year's total given. */
function workbookOf(classCode: string) {
  const term = (trimestre: 1 | 2 | 3) => {
    const written = trimestre === 3 ? 9_000 : 6_750;
    return {
      definitionSnapshotVersion: 1 as const,
      trimestre,
      instrumentos: [
        [1, written, 'AV1'],
        [2, written, 'AV2'],
        [11, trimestre === 3 ? 22_000 : 16_500, 'ATIVIDADES'],
      ] as const,
      alunos: [[1, [2_000, 2_000, 4_000], 8_000]] as const,
    };
  };
  return async (
    [first, second, third]: readonly [
      GradebookImportRecoveryCellV9,
      GradebookImportRecoveryCellV9,
      GradebookImportRecoveryCellV9,
    ],
    total: number,
  ) =>
    expect(
      await createGradebookImportService(database).execute({
        transportVersion: 9,
        operation: 'persist-notas',
        granularObservationVersion: 1,
        manifest: { fileName: 'SINTETICO.xlsb', sha256: 'a'.repeat(64), parserVersion: 'teste' },
        ano: 2026,
        professor: 'DOCENTE SINTETICO',
        ofertas: [
          {
            turmaCodigo: classCode,
            disciplina: 'COMPONENTE SINTETICO',
            trimestres: [term(1), term(2), term(3)],
            recuperacao: [[1, first, second, third, total]],
          },
        ],
      }),
    ).toMatchObject({ state: 'applied' });
}

describe('Cadastros from 2027 on: the year before says who its Conselho approved', () => {
  const YEAR = 2027;
  const readClass = async (classId = 30, year = YEAR) => {
    const read = await service().execute({
      contractVersion: 1,
      operation: 'students',
      year,
      classId,
    });
    if (read.state !== 'ready' || read.operation !== 'students') throw new Error(read.state);
    return read.students;
  };
  const marks = async (classId?: number, year?: number) =>
    Object.fromEntries(
      (await readClass(classId, year)).map((student) => [student.id, student.value]),
    );

  beforeAll(async () => {
    await pg.exec(`INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES
      (30,2027,'7A','7º ANO A',7,'M'),(21,2025,'5A','5º ANO A',5,'M'),(12,2026,'6C','6º ANO C',6,'M')`);
    // The year before of each student of 2027 (30x comes from 20x).
    await enrol(201, 2026, 12, 1, { decision: 1 });
    await enrol(202, 2026, 12, 2, { situation: 7, related: 10, decision: 1 });
    await enrol(203, 2026, 12, 3, { decision: 2 });
    await enrol(204, 2026, 12, 4);
    await enrol(205, 2026, 12, 5, { situation: 1, decision: 1 });
    await enrol(206, 2026, 12, 6, { situation: 4, decision: 1 });
    // Here in 2025 and not in 2026; and here in both.
    await enrol(107, 2025, 21, 1, { decision: 1 });
    await enrol(108, 2025, 21, 2, { decision: 1 });
    await enrol(208, 2026, 12, 7, { from: 108 });
    for (const [id, from] of [
      [301, 201],
      [302, 202],
      [303, 203],
      [304, 204],
      [305, 205],
      [306, 206],
      [307, 107],
      [308, undefined],
    ] as const)
      await enrol(id, YEAR, 30, id - 300, { from });
  });

  it('approved by it, not approved, or nothing known: not here that year, or left for another school', async () => {
    expect(await marks()).toEqual({
      301: true,
      302: true,
      303: false,
      304: false,
      305: false,
      306: null,
      307: null,
      308: null,
    });
    const inherited = (await readClass()).filter((student) => student.inherited);
    expect(inherited.map((student) => student.id)).toEqual([301, 302, 303, 304, 305]);
    // Nothing was written, and who has a mark is counted as registered.
    expect(
      (
        await pg.query(
          'SELECT 1 FROM gradebook.aluno WHERE ano=2027 AND conselho_anterior IS NOT NULL',
        )
      ).rows,
    ).toEqual([]);
    expect(
      await service().execute({ contractVersion: 1, operation: 'classes', year: YEAR }),
    ).toMatchObject({ classes: [{ id: 30, total: 8, registered: 5 }] });
  });

  it('never before 2027: the 2025 of the tests says nothing about 2026', async () => {
    expect(await marks(12, 2026)).toMatchObject({ 201: null, 208: null });
  });

  it('the mark made by hand is worth more, and taking it back gives the one of the year before', async () => {
    const byHand = { state: 'ready', inherited: false };
    expect(await save(301, false, YEAR)).toMatchObject({ ...byHand, value: false });
    expect(await save(304, true, YEAR)).toMatchObject({ ...byHand, value: true });
    expect(await marks()).toMatchObject({ 301: false, 304: true });
    const ofTheYearBefore = { state: 'ready', inherited: true };
    expect(await save(301, null, YEAR)).toMatchObject({ ...ofTheYearBefore, value: true });
    expect(await save(304, null, YEAR)).toMatchObject({ ...ofTheYearBefore, value: false });
    // Nothing to take back, nor to write over the same mark: nothing is published.
    const before = await republished();
    for (const value of [null, true])
      expect(await save(301, value, YEAR)).toMatchObject({ ...ofTheYearBefore, value: true });
    expect(await since(before)).toEqual([]);
  });

  it('marking the whole class leaves alone who already reads so: they go on following the year before', async () => {
    const all = (value: boolean | null) =>
      service().execute({
        contractVersion: 1,
        operation: 'save-class',
        year: YEAR,
        classId: 30,
        value,
      });
    const byHand = async () =>
      (
        await pg.query<{ id: number }>(
          'SELECT id FROM gradebook.aluno WHERE conselho_anterior IS NOT NULL ORDER BY id',
        )
      ).rows.map((row) => row.id);
    const before = await republished();
    const read = await marks();
    expect(await all(false)).toMatchObject({ state: 'ready' });
    expect(Object.values(await marks())).toEqual(Array(8).fill(false));
    expect(await byHand()).toEqual([301, 302, 306, 307, 308]);
    expect(await since(before)).toEqual([[301, 302, 306, 307, 308]]);
    // The Conselho of 2026 approves one of the others later on: 2027 reads it.
    await pg.query(
      'INSERT INTO gradebook.conselho_decisao(aluno_id,decisao,registrado_por) VALUES(204,1,$1::uuid)',
      [ACTOR],
    );
    expect(await marks()).toMatchObject({ 303: false, 304: true, 308: false });
    await pg.exec('DELETE FROM gradebook.conselho_decisao WHERE aluno_id=204');
    // Taken back, the marks made by hand go and each student reads as before.
    expect(await all(null)).toMatchObject({ state: 'ready' });
    expect(await byHand()).toEqual([]);
    expect(await marks()).toEqual(read);
    expect(await since(before)).toHaveLength(2);
  });

  it('a grade that comes after the vote leaves the mark for the school to say', async () => {
    await pg.exec(`INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES
      (13,2026,'6D','6º ANO D',6,'M'),(31,2027,'7B','7º ANO B',7,'M')`);
    await enrol(209, 2026, 13, 1);
    await enrol(309, YEAR, 31, 1, { from: 209 });
    const mark = async () => (await marks(31))[309];
    const workbook = workbookOf('6D');
    const council = createRelationalCouncilV3(database, ACTOR);
    const ask = async (request: Record<string, unknown>) =>
      expect(
        await council.execute({ contractVersion: 3, year: 2026, classId: 13, ...request }),
      ).toMatchObject({ state: 'ready' });
    const vote = (approve: number, reject: number) =>
      ask({ operation: 'vote', studentId: 209, approve, reject });
    /** The year before, as the Desempenho has it. */
    const result = async () => {
      const matrix = await createRelationalPerformanceV2(database).execute({
        transportVersion: 2,
        operation: 'matrix',
        year: 2026,
        classId: 13,
        period: 'annual',
        mode: 'regular',
        statuses: [null],
      });
      if (matrix.state !== 'ready' || matrix.operation !== 'matrix') throw new Error(matrix.state);
      const [row] = matrix.rows;
      return row!.formalCouncilDecision?.label ?? row!.calculatedAnnual?.label;
    };
    // Approved with the recoveries still blank.
    await workbook([null, null, null], 24_000);
    await ask({ operation: 'open' });
    await vote(3, 1);
    expect([await result(), await mark()]).toEqual(['APROVADO PELO CONSELHO', true]);
    // The total the workbook writes by itself decides nothing.
    await workbook([null, null, null], 60_000);
    expect([await result(), await mark()]).toEqual(['APROVADO PELO CONSELHO', true]);
    // The recoveries come: the student passed by them, and nobody was approved by the Conselho.
    await workbook([25_000, 25_000, 35_000], 85_000);
    expect([await result(), await mark()]).toEqual(['APROVADO PELA RECUPERAÇÃO', null]);
    await workbook([['n'], 25_000, 35_000], 85_000);
    expect([await result(), await mark()]).toEqual(['REPROVADO POR NÃO COMPARECIMENTO', null]);
    // Corrected to one that sends the student back to the Conselho: only that year's calculation
    // knows that the vote stands, until the Conselho says it again.
    await workbook([5_000, 5_000, 5_000], 15_000);
    expect([await result(), await mark()]).toEqual(['APROVADO PELO CONSELHO', null]);
    await vote(3, 1);
    expect([await result(), await mark()]).toEqual(['APROVADO PELO CONSELHO', true]);
    // Who it did not approve stays so, whatever comes later.
    await vote(1, 3);
    await workbook([25_000, 25_000, 35_000], 85_000);
    expect([await result(), await mark()]).toEqual(['APROVADO PELA RECUPERAÇÃO', false]);
  });

  it('a decision of the year before that changes is read as it is now', async () => {
    await pg.exec('UPDATE gradebook.conselho_decisao SET decisao=2 WHERE aluno_id=201');
    expect(await marks()).toMatchObject({ 301: false });
    await pg.exec('UPDATE gradebook.conselho_decisao SET decisao=1 WHERE aluno_id=201');
  });

  it('the Desempenho and the Conselho read the same mark', async () => {
    const approved = async (year: number, classId: number) => {
      const matrix = await createRelationalPerformanceV2(database).execute({
        transportVersion: 2,
        operation: 'matrix',
        year,
        classId,
        period: 'annual',
        mode: 'regular',
        statuses: [null, 1, 2, 3, 4, 5, 7],
        previousCouncil: true,
      });
      if (matrix.state !== 'ready' || matrix.operation !== 'matrix') throw new Error(matrix.state);
      return matrix.rows.filter((row) => row.student.previousCouncil).map((row) => row.student.id);
    };
    expect(await approved(YEAR, 30)).toEqual([301, 302]);
    expect(await approved(2026, 12)).toEqual([]);
  });
});

describe('Cadastros: the roll call', () => {
  const YEAR = 2027;
  const ask = (request: Record<string, unknown>) =>
    service().execute({ contractVersion: 1, year: YEAR, ...request });
  const preview = async (classId: number | null) => {
    const read = await ask({ operation: 'reorganize-preview', classId });
    if (read.state !== 'ready' || read.operation !== 'reorganize-preview')
      throw new Error(read.state);
    return read;
  };
  /** Number, student and situation of every line of the class, as the database has them. */
  const lines = async (classId: number) =>
    (
      await pg.query<{ line: string }>(
        `SELECT v.numero||' '||a.nome||COALESCE(' ('||v.situacao||COALESCE(' '||v.turma_relacionada_id,'')||')','') AS line
        FROM gradebook.vinculo v JOIN gradebook.aluno a ON a.id=v.aluno_id WHERE v.turma_id=$1 ORDER BY v.numero`,
        [classId],
      )
    ).rows.map((row) => row.line);

  beforeAll(async () => {
    await pg.exec(`INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES
      (40,2027,'8A','8º ANO A',8,'M'),(41,2027,'8B','8º ANO B',8,'M'),(42,2027,'6A','6º ANO A',6,'M')`);
    await enrol(401, YEAR, 40, 1, { name: 'BRUNO' });
    await enrol(402, YEAR, 40, 2, { name: 'DIEGO', situation: 4 });
    await enrol(403, YEAR, 40, 3, { name: 'ZECA' });
    await enrol(404, YEAR, 40, 4, { name: 'CARLA', situation: 6, related: 41 });
    await enrol(405, YEAR, 40, 5, { name: 'ANA' });
    await enrol(406, YEAR, 40, 6, { name: 'ÉRICA', situation: 1 });
    await enrol(407, YEAR, 41, 2, { name: 'YARA' });
    await enrol(409, YEAR, 42, 2, { name: 'IVO' });
    await pg.query(
      `INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id,situacao,turma_relacionada_id)
      VALUES(2027,41,1,404,7,40)`,
    );
  });

  it('goes to paper with who is in the classroom, by number', async () => {
    expect(await ask({ operation: 'roll', classId: 40 })).toEqual({
      contractVersion: 1,
      state: 'ready',
      operation: 'roll',
      year: YEAR,
      classId: 40,
      students: [
        { number: 1, name: 'BRUNO' },
        { number: 3, name: 'ZECA' },
        { number: 5, name: 'ANA' },
        { number: 6, name: 'ÉRICA' },
      ],
    });
    // A class of another year is not one of this.
    expect(await ask({ operation: 'roll', classId: 40, year: 2026 })).toEqual({
      contractVersion: 1,
      state: 'not-found',
    });
  });

  it('has the same names on paper as on the screen, in any year', async () => {
    const [shown] = (
      await pg.query<{ view: string }>(
        "SELECT pg_get_viewdef('gradebook.student_presentation_v1') AS view",
      )
    ).rows;
    await pg.exec(`CREATE OR REPLACE VIEW gradebook.student_presentation_v1 AS
      SELECT id AS student_id,ano AS academic_year,'NOME CONFIGURADO '||id AS name FROM gradebook.aluno`);
    try {
      const names = [
        { number: 1, name: 'NOME CONFIGURADO 1' },
        { number: 2, name: 'NOME CONFIGURADO 2' },
        { number: 3, name: 'NOME CONFIGURADO 3' },
      ];
      expect(await ask({ operation: 'students', classId: 10, year: 2026 })).toMatchObject({
        students: names,
      });
      expect(await ask({ operation: 'roll', classId: 10, year: 2026 })).toMatchObject({
        students: names,
      });
    } finally {
      await pg.exec(`CREATE OR REPLACE VIEW gradebook.student_presentation_v1 AS ${shown!.view}`);
    }
  });

  it('shows who changes number before anything changes, gone students included', async () => {
    const before = await lines(40);
    const read = await preview(40);
    expect(read.classes).toEqual([
      {
        id: 40,
        name: '8º ANO A',
        changes: [
          { name: 'ANA', from: 5, to: 1 },
          { name: 'BRUNO', from: 1, to: 2 },
          { name: 'ÉRICA', from: 6, to: 3 },
          { name: 'ZECA', from: 3, to: 4 },
          { name: 'DIEGO', from: 2, to: 5 },
          { name: 'CARLA', from: 4, to: 6 },
        ],
      },
    ]);
    expect(await lines(40)).toEqual(before);
    // Every class, in the order of the page; the ones already in order are left out.
    expect((await preview(null)).classes).toEqual([
      { id: 42, name: '6º ANO A', changes: [{ name: 'IVO', from: 2, to: 1 }] },
      ...read.classes,
    ]);
    expect((await preview(41)).classes).toEqual([]);
  });

  it('does what the preview showed: only the numbers change, and nothing is published', async () => {
    const { digest } = await preview(40);
    const events = async () =>
      (await pg.query('SELECT cause,affects_academic FROM student_portal.revision_event')).rows;
    const before = await events();
    const other = await lines(41);
    expect(await ask({ operation: 'reorganize', classId: 40, digest })).toEqual({
      contractVersion: 1,
      state: 'ready',
      operation: 'reorganize',
      year: YEAR,
      classId: 40,
    });
    expect(await lines(40)).toEqual([
      '1 ANA',
      '2 BRUNO',
      '3 ÉRICA (1)',
      '4 ZECA',
      '5 DIEGO (4)',
      '6 CARLA (6 41)',
    ]);
    expect(await lines(41)).toEqual(other);
    expect((await events()).slice(before.length)).toEqual([
      { cause: 'relation', affects_academic: false },
    ]);
    expect((await preview(40)).classes).toEqual([]);
  });

  it('refuses when the roll call changed since the preview', async () => {
    await pg.exec('UPDATE gradebook.vinculo SET numero=9 WHERE turma_id=41 AND numero=2');
    const { digest } = await preview(41);
    await enrol(408, YEAR, 41, 10, { name: 'BIA' });
    const before = await lines(41);
    expect(await ask({ operation: 'reorganize', classId: 41, digest })).toEqual({
      contractVersion: 1,
      state: 'conflict',
    });
    expect(await lines(41)).toEqual(before);
    // The one shown then is the one that is done; here, for every class at once.
    const again = await preview(null);
    expect(
      await ask({ operation: 'reorganize', classId: null, digest: again.digest }),
    ).toMatchObject({ state: 'ready', classId: null });
    expect(await lines(41)).toEqual(['1 BIA', '2 CARLA (7 40)', '3 YARA']);
  });

  it('is of the years without a Relação, until a workbook of grades is read', async () => {
    const offered = async (year: number) => {
      const read = await ask({ operation: 'classes', year });
      return read.state === 'ready' && read.operation === 'classes' && read.reorganizable;
    };
    const refused = { contractVersion: 1, state: 'invalid-request' };
    const reorganize = { operation: 'reorganize', classId: null, digest: 'a'.repeat(64) };
    expect([await offered(2025), await offered(2026), await offered(YEAR)]).toEqual([
      false,
      false,
      true,
    ]);
    for (const year of [2025, 2026]) {
      expect(await ask({ operation: 'reorganize-preview', classId: null, year })).toEqual(refused);
      expect(await ask({ ...reorganize, year })).toEqual(refused);
    }
    const { digest } = await preview(null);
    const imported = (tipo: number) =>
      pg.query(
        `INSERT INTO gradebook.importacao(ano,tipo,arquivo,hash) VALUES(2027,$1,'SINTETICO.xlsb',decode(repeat('a',64),'hex'))`,
        [tipo],
      );
    await imported(1);
    expect(await offered(YEAR)).toBe(true);
    await imported(2);
    expect(await offered(YEAR)).toBe(false);
    expect(await ask({ operation: 'reorganize-preview', classId: null })).toEqual(refused);
    expect(await ask({ ...reorganize, digest })).toEqual(refused);
  });
});

describe('Cadastros: "Não reprova" and Assistido (BN-DEC-139)', () => {
  const YEAR = 2027;
  const ask = (request: Record<string, unknown>, onChanged?: () => void) =>
    service().execute({ contractVersion: 1, year: YEAR, ...request }, onChanged);
  const mark = (studentId: number, value: 1 | 2 | null, onChanged?: () => void) =>
    ask({ operation: 'mark', studentId, mark: value }, onChanged);
  const lines = async (studentId: number) =>
    (
      await pg.query(
        `SELECT turma_id AS class,numero AS number,situacao AS situation,turma_relacionada_id AS related
        FROM gradebook.vinculo WHERE aluno_id=$1 ORDER BY turma_id`,
        [studentId],
      )
    ).rows;

  beforeAll(async () => {
    await pg.exec(`INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES
      (50,2027,'9A','9º ANO A',9,'M'),(51,2027,'9B','9º ANO B',9,'M')`);
    await enrol(501, YEAR, 50, 1, { name: 'PRIMEIRO' });
    await enrol(502, YEAR, 50, 2, { name: 'SEGUNDO', situation: 4 });
    await enrol(503, YEAR, 51, 1, { name: 'TERCEIRO', situation: 6, related: 50 });
    await pg.query(`INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id,situacao,turma_relacionada_id)
      VALUES(2027,50,3,503,7,51)`);
  });

  it('marks with who and when, takes the mark back, and republishes only that student', async () => {
    const changed = vi.fn();
    const events = async () =>
      (
        await pg.query<{ cause: string; ids: number[] }>(
          "SELECT cause,student_ids AS ids FROM student_portal.revision_event WHERE affects_academic AND cause='relation'",
        )
      ).rows;
    const before = (await events()).length;
    expect(await mark(501, 1, changed)).toMatchObject({
      state: 'ready',
      operation: 'mark',
      studentId: 501,
      classId: 50,
      students: [
        { id: 501, number: 1, mark: 1 },
        { id: 503, number: 3 },
      ],
    });
    expect(await lines(501)).toEqual([{ class: 50, number: 1, situation: 1, related: null }]);
    const kept = async () =>
      (
        await pg.query(
          'SELECT marca_escola AS mark,marca_escola_por AS by,marca_escola_em IS NOT NULL AS at FROM gradebook.aluno WHERE id=501',
        )
      ).rows[0];
    expect(await kept()).toEqual({ mark: 1, by: ACTOR, at: true });
    // The same again writes nothing.
    await mark(501, 1, changed);
    expect((await events()).slice(before)).toEqual([{ cause: 'relation', ids: [501] }]);
    expect(changed).toHaveBeenCalledOnce();
    await mark(501, null, changed);
    expect(await kept()).toEqual({ mark: null, by: null, at: false });
    expect(await lines(501)).toEqual([{ class: 50, number: 1, situation: null, related: null }]);
  });

  it('who came from another class goes back to "estava no" when the mark is taken', async () => {
    const before = await lines(503);
    await mark(503, 2);
    expect(await lines(503)).toEqual([
      { class: 50, number: 3, situation: 2, related: null },
      { class: 51, number: 1, situation: 6, related: 50 },
    ]);
    await mark(503, null);
    expect(await lines(503)).toEqual(before);
  });

  it('is listed only for who asks, and out of what the previous Conselho is asked about', async () => {
    await mark(501, 1);
    const names = async (request: Record<string, unknown>) => {
      const read = await ask({ classId: 50, ...request });
      return read.state === 'ready' && 'students' in read
        ? read.students.map((item) => `${item.name} ${'value' in item ? String(item.value) : ''}`)
        : read.state;
    };
    expect(await names({ operation: 'students' })).toEqual(['TERCEIRO null']);
    expect(await names({ operation: 'students', marked: true })).toEqual([
      'PRIMEIRO null',
      'TERCEIRO null',
    ]);
    expect(await names({ operation: 'save-class', value: true, marked: true })).toEqual([
      'PRIMEIRO null',
      'TERCEIRO true',
    ]);
    const read = await ask({ operation: 'classes' });
    expect(read.state === 'ready' && read.operation === 'classes' && read.classes).toContainEqual({
      id: 50,
      label: '9A',
      name: '9º ANO A',
      total: 1,
      registered: 1,
    });
    // The class on paper has the student, and nothing about the mark.
    expect(await ask({ operation: 'roll', classId: 50 })).toMatchObject({
      students: [
        { number: 1, name: 'PRIMEIRO' },
        { number: 3, name: 'TERCEIRO' },
      ],
    });
  });

  it('refuses who left, another year and a year of the Relação', async () => {
    const missing = { contractVersion: 1, state: 'not-found' };
    expect(await mark(502, 1)).toEqual(missing);
    expect(await mark(1, 1)).toEqual(missing);
    expect(await ask({ operation: 'mark', year: 2026, studentId: 1, mark: 1 })).toEqual({
      contractVersion: 1,
      state: 'invalid-request',
    });
    expect(await ask({ operation: 'mark', studentId: 501, mark: 3 })).toEqual({
      contractVersion: 1,
      state: 'invalid-request',
    });
  });
});
