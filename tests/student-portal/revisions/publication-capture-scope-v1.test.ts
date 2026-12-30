// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import {
  applyMigrationV1,
  installSchoolSchemaV1,
  schoolMigrationsV1,
} from '../../support/school-database-v1';
import { POINTS_V1 } from '../../support/year-points-v1';

// The publication the Portal shows, built before the Portal by school year and then after it (0055)
// on the same synthetic school: two classes, marks, blanks and closings.
const ACTOR = '11111111-1111-4111-8111-111111111111';
const CLASS_A = [751001, 751002, 751003];
const CLASS_B = [751004, 751005];
let pg: PGlite;
let before: Map<number, string>;

/** The school of 2026 as it was, and the migrations that bring the Portal by school year. */
const migrations = schoolMigrationsV1();
const byYear = migrations.indexOf('student-portal/0055_portal_by_year_v1.sql');

/** What each student would see now; `students` are the arguments for everybody. */
async function sources(students: string) {
  const rows = await pg.query<{ student_id: number; source: string }>(
    `SELECT student_id,payload_json::text||':'||period_mask AS source
    FROM student_portal.publication_source_rows_v3(${students}) ORDER BY student_id`,
  );
  return new Map(rows.rows.map((row) => [row.student_id, row.source]));
}

async function metrics(year = 2026) {
  return (
    await pg.query<{ mode: string; scanned_students: number; written_sources: number }>(
      `SELECT mode,scanned_students,written_sources FROM student_portal.publication_preparation_metrics_v3
      WHERE academic_year=$1`,
      [year],
    )
  ).rows[0];
}

async function latest(studentId: number) {
  return (
    await pg.query<{ payload: { decision: number | null; name: string; bindings: unknown[] } }>(
      `SELECT payload_json AS payload FROM student_portal.publication_source_v2
      WHERE student_id=$1 ORDER BY revision DESC LIMIT 1`,
      [studentId],
    )
  ).rows[0]?.payload;
}

/** One academic write as the Banco does it: the facts and their revision in one transaction. */
async function write(
  statement: string,
  changes: [cause: string, studentIds: number[]][],
  year = 2026,
) {
  await pg.transaction(async (tx) => {
    await tx.query('SELECT pg_advisory_xact_lock_shared(613,0)');
    await tx.query('SELECT pg_advisory_xact_lock(613,$1)', [year]);
    await tx.exec(statement);
    for (const [cause, studentIds] of changes)
      await tx.query(
        `SELECT * FROM student_portal.record_gradebook_change_v1($1::uuid,$4::smallint,$2,true,
        $3::integer[],statement_timestamp())`,
        [crypto.randomUUID(), cause, studentIds, year],
      );
  });
}

async function head() {
  return Number(
    (
      await pg.query<{ revision: string }>(
        'SELECT revision::text FROM student_portal.publication_source_head_v2',
      )
    ).rows[0]!.revision,
  );
}

async function editions(studentId: number) {
  return (
    await pg.query<{ n: number }>(
      'SELECT count(*)::integer AS n FROM student_portal.publication_source_v2 WHERE student_id=$1',
      [studentId],
    )
  ).rows[0]!.n;
}

/** The hourly pruning, an hour after the last edition: one just taken the place of stays a while. */
const prune = async () => {
  await pg.exec(
    "UPDATE student_portal.publication_source_v2 SET prepared_at=prepared_at-interval '1 hour'",
  );
  return pruneNow();
};
const pruneNow = async () =>
  (
    await pg.query<{ removed: number }>(
      'SELECT student_portal.prune_publication_source_v1() AS removed',
    )
  ).rows[0]!.removed;

/** A later migration as production applies them: under the year's locks, ending with the capture. */
async function migrate(statement: string) {
  await pg.transaction(async (tx) => {
    await tx.query('SELECT pg_advisory_xact_lock_shared(613,0)');
    await tx.query('SELECT pg_advisory_xact_lock(613,2026)');
    await tx.exec(statement);
    await tx.query('SELECT student_portal.capture_publication_source_v2(2026::smallint)');
  });
}

beforeAll(async () => {
  pg = new PGlite();
  await installSchoolSchemaV1(pg, migrations.slice(0, byYear));
  await pg.exec(`
    INSERT INTO gradebook.ano_letivo(ano,minimo_aprovacao,max_componentes_conselho) VALUES (2026,60000,2);
    INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES
      (751001,2026,'7A','TURMA SINTETICA A',7,'MATUTINO'),(751002,2026,'7B','TURMA SINTETICA B',7,'VESPERTINO');
    INSERT INTO gradebook.professor(id,ano,nome) VALUES (751001,2026,'DOCENTE SINTETICO');
    INSERT INTO gradebook.disciplina(id,ano,nome) VALUES (751001,2026,'MATEMATICA'),(751002,2026,'HISTORIA');
    INSERT INTO gradebook.oferta(id,ano,turma_id,professor_id,disciplina_id) VALUES
      (751001,2026,751001,751001,751001),(751002,2026,751001,751001,751002),(751003,2026,751002,751001,751001);
    INSERT INTO gradebook.aluno(id,ano,nome)
      SELECT id,2026,'ALUNO SINTETICO '||id FROM unnest(ARRAY[${[...CLASS_A, ...CLASS_B]}]) id;
    INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id,situacao) VALUES
      (2026,751001,1,751001,NULL),(2026,751001,2,751002,NULL),(2026,751001,3,751003,4),
      (2026,751002,1,751004,NULL),(2026,751002,2,751005,NULL);
    -- Two assessments and the qualitative one per term; a slot past 10 named only by its number
    -- shows only where some student has a mark in it.
    INSERT INTO gradebook.instrumento(id,oferta_id,trimestre,slot,maximo,descricao)
      SELECT o*1000+t*100+s-751000000,o,t,s,CASE WHEN s=12 THEN NULL ELSE 10000 END,
        CASE WHEN s=12 THEN '2' ELSE 'AVALIACAO '||s END
      FROM unnest(ARRAY[751001,751002,751003]) o CROSS JOIN generate_series(1,3) t
        CROSS JOIN (VALUES(1),(2),(11),(12)) slots(s);
    INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor)
      SELECT i.id,v.aluno_id,CASE WHEN (i.id+v.aluno_id)%7=0 THEN NULL ELSE 4000+(i.id*13+v.aluno_id)%6000 END
      FROM gradebook.instrumento i JOIN gradebook.oferta o ON o.id=i.oferta_id
      JOIN gradebook.vinculo v ON v.turma_id=o.turma_id
      WHERE (i.id+v.aluno_id)%5<>0 AND (i.slot<12 OR (o.id=751001 AND v.aluno_id=751002));
    INSERT INTO gradebook.fechamento(oferta_id,aluno_id,am1_fonte,am2_fonte,rec1,rec_nc_mask,u_fonte)
      SELECT o.id,v.aluno_id,7000,5000,CASE WHEN v.aluno_id%2=0 THEN 6000 END,v.aluno_id%3,6000
      FROM gradebook.oferta o JOIN gradebook.vinculo v ON v.turma_id=o.turma_id;
    INSERT INTO gradebook.conselho_decisao(aluno_id,decisao,registrado_por,registrado_em)
      VALUES (751003,2,'${ACTOR}',now());
    UPDATE gradebook.ano_letivo SET bloquear_conselho_anterior=true WHERE ano=2026;
    UPDATE gradebook.aluno SET conselho_anterior=true,conselho_anterior_por='${ACTOR}',
      conselho_anterior_em=now() WHERE id=751004;
  `);
  // As in production: every student has a source of the capture before 0055, and the revision
  // moved on after it. A capture at the revision of a stored source keeps that source whatever it
  // builds, so only then does the full capture of 0055 compare every student.
  await write('SELECT 1', [['relation', []]]);
  await write('SELECT 1', [['marks', [CLASS_A[0]!]]]);
  before = await sources('NULL');
  for (const path of migrations.slice(byYear)) await applyMigrationV1(pg, path);
}, 60_000);

afterAll(async () => pg?.close());

it('builds every student of 2026 exactly as before the Portal by year, and its full capture writes nothing', async () => {
  const sample = [...before.values()].join('\n');
  // The school covers what a source carries: marks, observed blanks, an assessment shown only for
  // its marks, closings and both councils.
  expect(sample).toContain('"value": null, "maximum": 10000, "observed": true');
  expect(sample).toContain('"slot": 12');
  expect(sample).toContain('"decision": 2');
  expect(sample).toContain('"previous_council": true');
  expect(before.size).toBe(CLASS_A.length + CLASS_B.length);
  expect(await sources('2026::smallint,NULL')).toEqual(before);
  expect(await metrics()).toMatchObject({
    mode: 'full',
    scanned_students: before.size,
    written_sources: 0,
  });
});

it('builds a Conselho decision for its student alone', async () => {
  await write(
    `INSERT INTO gradebook.conselho_decisao(aluno_id,decisao,registrado_por,registrado_em)
    VALUES (751001,1,'${ACTOR}',now())`,
    [['council', [751001]]],
  );
  expect(await metrics()).toMatchObject({
    mode: 'incremental',
    scanned_students: 1,
    written_sources: 1,
  });
  expect((await latest(751001))?.decision).toBe(1);
});

it('still builds the whole class of a grade change, and a decision beside it alone', async () => {
  await write(
    `UPDATE gradebook.nota SET valor=9000 WHERE aluno_id=751002 AND instrumento_id=
      (SELECT min(instrumento_id) FROM gradebook.nota WHERE aluno_id=751002);
    INSERT INTO gradebook.conselho_decisao(aluno_id,decisao,registrado_por,registrado_em)
      VALUES (751005,1,'${ACTOR}',now());`,
    [
      ['marks', [751002]],
      ['council', [751005]],
    ],
  );
  expect(await metrics()).toMatchObject({
    mode: 'incremental',
    scanned_students: CLASS_A.length + 1,
  });
  expect((await latest(751005))?.decision).toBe(1);
});

it('takes a new format to every student at a new revision, also to those captured at the current one', async () => {
  const revision = await head();
  // The write leaves a source at the current revision; the format changes right after it.
  await write(
    `INSERT INTO gradebook.conselho_decisao(aluno_id,decisao,registrado_por,registrado_em)
    VALUES (751004,1,'${ACTOR}',now())`,
    [['council', [751004]]],
  );
  const { rows } = await pg.query<{ definition: string }>(
    `SELECT pg_get_functiondef(
      'student_portal.publication_source_rows_v3(smallint,integer[])'::regprocedure) AS definition`,
  );
  await migrate(rows[0]!.definition.replace("'name',target.name", "'name',target.name||' *'"));
  expect(await head()).toBe(revision + 2);
  expect(await metrics()).toMatchObject({ mode: 'full', written_sources: 5 });
  for (const id of [...CLASS_A, ...CLASS_B]) expect((await latest(id))?.name).toMatch(/ \*$/u);
});

it('prunes every source of a student the Conciliação removed, and keeps the others', async () => {
  // As the Conciliação removes a student: out of the class first, then out of the Banco.
  await write('DELETE FROM gradebook.vinculo WHERE aluno_id=751003', [['relation', [751003]]]);
  expect((await latest(751003))?.bindings).toEqual([]);
  await write(
    `DELETE FROM gradebook.conselho_decisao WHERE aluno_id=751003;
    DELETE FROM gradebook.nota WHERE aluno_id=751003;
    DELETE FROM gradebook.fechamento WHERE aluno_id=751003;
    DELETE FROM gradebook.aluno WHERE id=751003;`,
    [['relation', [751001, 751002]]],
  );
  expect(await editions(751003)).toBeGreaterThan(0);
  // One call: the school is far below a batch.
  expect(await prune()).toBeGreaterThan(0);
  expect(await editions(751003)).toBe(0);
  for (const id of [751001, 751002, 751004, 751005]) expect(await editions(id)).toBeGreaterThan(0);
});

it('prepares and prunes each school year on its own, one year at a time', async () => {
  await write(
    `SELECT student_portal.open_school_year_v1(2027::smallint);
    INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno)
      VALUES (751027,2027,'7A','TURMA SINTETICA 2027',7,'MATUTINO');
    INSERT INTO gradebook.aluno(id,ano,nome) VALUES (751027,2027,'ALUNO SINTETICO 2027');
    INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id) VALUES (2027,751027,1,751027);`,
    [['relation', []]],
    2027,
  );
  // Two editions of one student in each year: the newest is the only one still to be shown.
  for (const [year, id] of [
    [2026, 751001],
    [2027, 751027],
  ] as const)
    await write(
      `INSERT INTO gradebook.conselho_decisao(aluno_id,decisao,registrado_por,registrado_em)
      VALUES (${id},3,'${ACTOR}',now()) ON CONFLICT (aluno_id) DO UPDATE SET decisao=3`,
      [['council', [id]]],
      year,
    );
  expect((await latest(751027))?.bindings).toMatchObject([{ academicYear: 2027, classId: 751027 }]);
  // The points of a year go with its editions when the grades are typed in the site; 2026 has them
  // in workbooks.
  expect(await latest(751027)).toMatchObject({ points: POINTS_V1 });
  expect(await latest(751001)).not.toHaveProperty('points');
  const [before, next] = [await editions(751001), await editions(751027)];
  // Who releases an edition read it a moment before: the last ones wait for the next hour.
  while (await pruneNow());
  expect(await editions(751027)).toBe(next);
  expect(await prune()).toBeGreaterThan(0);
  expect(await editions(751001)).toBeLessThan(before);
  expect(await editions(751027)).toBe(next);
  expect(await prune()).toBeGreaterThan(0);
  expect(await editions(751027)).toBe(1);
  expect((await latest(751027))?.decision).toBe(3);
  expect(await prune()).toBe(0);
});

it('builds a grade typed in the site for its student alone, and one who changes class with both classes', async () => {
  await write(
    `INSERT INTO gradebook.aluno(id,ano,nome) VALUES (751028,2027,'ALUNO SINTETICO 2028');
    INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id) VALUES (2027,751027,2,751028);`,
    [['relation', [751028]]],
    2027,
  );
  expect(await metrics(2027)).toMatchObject({ mode: 'incremental', scanned_students: 2 });
  await write(
    `INSERT INTO gradebook.professor(id,ano,nome) VALUES (751027,2027,'DOCENTE SINTETICO');
    INSERT INTO gradebook.disciplina(id,ano,nome) VALUES (751027,2027,'MATEMATICA');
    INSERT INTO gradebook.oferta(id,ano,turma_id,professor_id,disciplina_id) VALUES (751027,2027,751027,751027,751027);
    INSERT INTO gradebook.instrumento(id,oferta_id,trimestre,slot,maximo) VALUES (751027,751027,1,1,10000);`,
    [['marks', [751027, 751028]]],
    2027,
  );
  await write(
    'INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor) VALUES (751027,751028,7000)',
    [['marks', [751028]]],
    2027,
  );
  expect(await metrics(2027)).toEqual({
    mode: 'incremental',
    scanned_students: 1,
    written_sources: 1,
  });
});

it('lets go of the events of more than three months, once captured', async () => {
  const events = async () =>
    (
      await pg.query<{ old: number; recent: number }>(
        `SELECT count(*) FILTER (WHERE occurred_at<now()-interval '90 days')::integer AS old,
          count(*) FILTER (WHERE occurred_at>=now()-interval '90 days')::integer AS recent
        FROM student_portal.revision_event`,
      )
    ).rows[0]!;
  await pg.exec(`UPDATE student_portal.revision_event SET occurred_at=now()-interval '91 days'
    WHERE academic_year=2026`);
  const before = await events();
  expect(before.old).toBeGreaterThan(0);
  while (await prune());
  expect(await events()).toEqual({ old: 0, recent: before.recent });
  // The next grade is captured as before.
  await write('UPDATE gradebook.nota SET valor=9500 WHERE aluno_id=751002', [['marks', [751002]]]);
  expect(await metrics()).toMatchObject({ mode: 'incremental' });
});
