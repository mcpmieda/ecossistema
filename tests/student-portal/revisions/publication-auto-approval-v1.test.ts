// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { readScopedSourcesV2 } from '../../../server/student-portal/publication/scoped-source-v2';
import {
  applyMigrationV1,
  installSchoolSchemaV1,
  roleSqlV1,
  schoolMigrationsV1,
} from '../../support/school-database-v1';

// Who the auto-update approves in a school year (Portal 0055), against the first rule (0022), which
// read each student's link from its newest payload. A synthetic school crosses every level of the
// policy (account, shift, class, school) and every kind of link.
const [A, B, C] = [752001, 752002, 752003];
// a1: account OFF over the school's ON. a2: situation 4, not approved. a3: ON by the school.
// b1, b2: class B OFF, but its shift ON wins. b3: left B for C. c1: class C OFF.
const S = { a1: 752101, a2: 752102, a3: 752103, b1: 752201, b2: 752202, b3: 752203, c1: 752301 };
const account = (n: number) => `75200000-0000-4000-8000-${String(n).padStart(12, '0')}`;
let pg: PGlite;
let before: { student_id: number; class_id: number }[];

/** The school of 2026 as it was, and the migrations that bring the Portal by school year. */
const migrations = schoolMigrationsV1();
const byYear = migrations.indexOf('student-portal/0055_portal_by_year_v1.sql');

/** 0022's rule: the link of each student read from its newest payload. */
async function payloadRule() {
  return (
    await pg.query<{ student_id: number; class_id: number }>(`SELECT s.student_id,s.class_id
    FROM student_portal.publication_source_head_v2 h
    CROSS JOIN LATERAL (SELECT DISTINCT ON(student_id) student_id,class_id,payload_json
      FROM student_portal.publication_source_v2 WHERE academic_year=2026 AND generation=h.generation AND revision<=h.revision
      ORDER BY student_id,revision DESC) s
    JOIN gradebook.aluno st ON st.id=s.student_id
    LEFT JOIN student_portal.account a ON a.student_uid=st.student_uid
    LEFT JOIN student_portal.setting sa ON sa.scope_key='account:2026:'||a.id::text AND sa.field_key='autoUpdate'
    LEFT JOIN student_portal.academic_class_v1 c ON c.academic_year=2026 AND c.class_id=s.class_id
    LEFT JOIN student_portal.setting sh ON sh.scope_key='shift:2026:'||c.shift AND sh.field_key='autoUpdate'
    LEFT JOIN student_portal.setting sc ON sc.scope_key='class:2026:'||s.class_id::text AND sc.field_key='autoUpdate'
    LEFT JOIN student_portal.setting ss ON ss.scope_key='school:2026' AND ss.field_key='autoUpdate'
    WHERE h.academic_year=2026 AND s.class_id IS NOT NULL AND jsonb_array_length(s.payload_json->'bindings')=1
      AND (s.payload_json#>>'{bindings,0,status}' IS NULL OR (s.payload_json#>>'{bindings,0,status}')::integer IN(1,2,7))
      AND COALESCE(sa.value_json,sh.value_json,sc.value_json,ss.value_json,'false'::jsonb)='true'::jsonb
    ORDER BY s.student_id`)
  ).rows;
}

/** The students whose newest edition is approved: only who was prepared again is approved again. */
async function approved() {
  return (
    await pg.query<{ student_id: number; class_id: number }>(`SELECT p.student_id,p.class_id
    FROM student_portal.publication_auto_approval_v2 p JOIN student_portal.publication_source_head_v2 h
      ON h.academic_year=p.academic_year AND h.generation=p.generation
    CROSS JOIN LATERAL (SELECT s.class_id,s.revision FROM student_portal.publication_source_v2 s
      WHERE s.academic_year=p.academic_year AND s.generation=p.generation AND s.student_id=p.student_id
      ORDER BY s.revision DESC LIMIT 1) newest
    WHERE newest.class_id=p.class_id AND newest.revision<=p.revision ORDER BY p.student_id`)
  ).rows;
}

/** One academic write as the Banco does it: the facts and their revision in one transaction. */
async function write(statement: string, cause: string, studentIds: number[]) {
  await pg.transaction(async (tx) => {
    await tx.query('SELECT pg_advisory_xact_lock(613,2026)');
    await tx.exec(statement);
    await tx.query(
      `SELECT * FROM student_portal.record_gradebook_change_v1($1::uuid,2026::smallint,$2,true,
      $3::integer[],statement_timestamp())`,
      [crypto.randomUUID(), cause, studentIds],
    );
  });
}

/** A policy row as the Portal stores it; its change approves again, as in production. */
async function autoUpdate(scope: string, value: boolean | null) {
  const [kind] = scope.split(':') as [string];
  if (value === null)
    await pg.query(
      `DELETE FROM student_portal.setting WHERE scope_key=$1 AND field_key='autoUpdate'`,
      [scope],
    );
  else
    await pg.query(
      `INSERT INTO student_portal.setting(scope_key,field_key,scope_kind,academic_year,class_id,account_id,value_json,source_scope_json,version)
      VALUES($1,'autoUpdate',$2,2026,$3,$4,$5::jsonb,'{}'::jsonb,1)
      ON CONFLICT(scope_key,field_key) DO UPDATE SET value_json=EXCLUDED.value_json`,
      [
        scope,
        kind,
        kind === 'class' ? Number(scope.split(':')[2]) : null,
        kind === 'account' ? scope.split(':')[2] : null,
        String(value),
      ],
    );
}

beforeAll(async () => {
  pg = new PGlite();
  await installSchoolSchemaV1(pg, migrations.slice(0, byYear));
  await pg.exec(`
    INSERT INTO gradebook.ano_letivo(ano,minimo_aprovacao,max_componentes_conselho) VALUES (2026,60000,2)
      ON CONFLICT DO NOTHING;
    INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES
      (${A},2026,'8A','TURMA SINTETICA A',8,'MATUTINO'),(${B},2026,'8B','TURMA SINTETICA B',8,'VESPERTINO'),
      (${C},2026,'8C','TURMA SINTETICA C',8,'NOTURNO');
    INSERT INTO gradebook.professor(id,ano,nome) VALUES (752001,2026,'DOCENTE SINTETICO');
    INSERT INTO gradebook.disciplina(id,ano,nome) VALUES (752001,2026,'MATEMATICA');
    INSERT INTO gradebook.oferta(id,ano,turma_id,professor_id,disciplina_id) VALUES
      (752001,2026,${A},752001,752001),(752002,2026,${B},752001,752001),(752003,2026,${C},752001,752001);
    INSERT INTO gradebook.aluno(id,ano,nome)
      SELECT id,2026,'ALUNO SINTETICO '||id FROM unnest(ARRAY[${Object.values(S)}]) id;
    INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id,situacao,turma_relacionada_id) VALUES
      (2026,${A},1,${S.a1},NULL,NULL),(2026,${A},2,${S.a2},4,NULL),(2026,${A},3,${S.a3},7,${B}),
      (2026,${B},1,${S.b1},1,NULL),(2026,${B},2,${S.b2},2,NULL),(2026,${B},3,${S.b3},6,${C}),
      (2026,${C},1,${S.b3},NULL,NULL),(2026,${C},2,${S.c1},NULL,NULL);
    INSERT INTO gradebook.fechamento(oferta_id,aluno_id,am1_fonte)
      SELECT o.id,v.aluno_id,7000 FROM gradebook.oferta o JOIN gradebook.vinculo v ON v.turma_id=o.turma_id
      WHERE v.situacao IS DISTINCT FROM 6;
    INSERT INTO student_portal.account(id,gradebook_student_id,auth_state,eligibility) VALUES
      ('${account(1)}',${S.a1},'active','eligible'),('${account(2)}',${S.b1},'active','eligible'),
      ('${account(3)}',${S.c1},'pending-activation','eligible');
  `);
  await autoUpdate('school:2026', true);
  await autoUpdate(`class:2026:${B}`, false);
  await autoUpdate('shift:2026:VESPERTINO', true);
  await autoUpdate(`class:2026:${C}`, false);
  await autoUpdate(`account:2026:${account(1)}`, false);
  // A write captures the school and approves it as before the Portal by year.
  await write('SELECT 1', 'relation', []);
  before = await approved();
  for (const path of migrations.slice(byYear)) await applyMigrationV1(pg, path);
}, 60_000);

afterAll(async () => pg?.close());

it('approves the same students as the payloads did, and the migration changes no approval', async () => {
  expect(before).toEqual([
    { student_id: S.a3, class_id: A },
    { student_id: S.b1, class_id: B },
    { student_id: S.b2, class_id: B },
  ]);
  expect(await approved()).toEqual(before);
  expect(await payloadRule()).toEqual(before);
});

it('goes on agreeing with the payloads as links and policies change', async () => {
  const agree = async () => expect(await approved()).toEqual(await payloadRule());
  await write(`UPDATE gradebook.vinculo SET situacao=NULL WHERE aluno_id=${S.a2}`, 'relation', [
    S.a2,
  ]);
  await agree();
  expect((await approved()).map((row) => row.student_id)).toContain(S.a2);
  // a3 moves to class C, which is OFF: no longer approved at the new head.
  await write(
    `UPDATE gradebook.vinculo SET situacao=6,turma_relacionada_id=${C} WHERE aluno_id=${S.a3};
    INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id) VALUES (2026,${C},3,${S.a3});`,
    'relation',
    [S.a3],
  );
  await agree();
  expect((await approved()).map((row) => row.student_id)).not.toContain(S.a3);
  // The account's own choice goes, the school's ON reaches a1.
  await autoUpdate(`account:2026:${account(1)}`, null);
  await agree();
  expect((await approved()).map((row) => row.student_id)).toContain(S.a1);
  // Class C ON: b3, c1 and a3 there.
  await autoUpdate(`class:2026:${C}`, true);
  await agree();
  expect((await approved()).map((row) => row.student_id)).toEqual(
    expect.arrayContaining([S.b3, S.c1, S.a3]),
  );
  // b1 leaves its class with no other: no class, no approval.
  await write(
    `UPDATE gradebook.vinculo SET situacao=6,turma_relacionada_id=${A} WHERE aluno_id=${S.b1}`,
    'relation',
    [S.b1],
  );
  await agree();
  expect((await approved()).map((row) => row.student_id)).not.toContain(S.b1);
});

/** What the family of a student sees of the 1º trimestre: the edition the reader chooses, in its class. */
async function shown(studentId: number, classId: number) {
  const rows = await readScopedSourcesV2(roleSqlV1(pg, 'student_portal_app'), {
    academicYear: 2026,
    accountId: account(9),
    studentId,
    classId,
  });
  const row = rows.find(({ period }) => period === 'T1')!;
  return row.edition_class_id === classId ? String(row.edition_revision) : null;
}
const pins = async () =>
  (
    await pg.query<{
      student_id: number;
      behind: boolean;
    }>(`SELECT p.student_id,p.revision<h.revision AS behind
    FROM student_portal.publication_auto_approval_v2 p JOIN student_portal.publication_source_head_v2 h
      ON h.academic_year=p.academic_year AND h.generation=p.generation ORDER BY 1`)
  ).rows;

it('leaves nobody behind the others when the approval is turned off', async () => {
  // A grade moves only the approval of its class: everybody else's is still of an older revision.
  await write(`UPDATE gradebook.fechamento SET am1_fonte=6500 WHERE aluno_id=${S.a1}`, 'marks', [
    S.a1,
  ]);
  expect((await pins()).some(({ behind }) => behind)).toBe(true);
  for (const scope of ['school:2026', 'shift:2026:VESPERTINO', `class:2026:${C}`])
    await autoUpdate(scope, false);
  // But for b1, whose newest edition is of nobody's class.
  const behind = async () =>
    (await pins()).filter((row) => row.behind).map(({ student_id }) => student_id);
  expect(await behind()).toEqual([S.b1]);
  // One with a newer edition, which is not approved, stays where it was turned off.
  await write(`UPDATE gradebook.fechamento SET am1_fonte=6000 WHERE aluno_id=${S.a1}`, 'marks', [
    S.a1,
  ]);
  await autoUpdate(`class:2026:${B}`, null);
  expect(await behind()).toEqual([S.a1, S.b1]);
});

it('keeps what a family sees when the student changed class after the release', async () => {
  const release = async () =>
    pg.exec(`INSERT INTO student_portal.publication_release_v2(scope_key,scope_kind,academic_year,period,target_revision,version,released_at)
      SELECT 'school:2026','school',2026,'T1',generation||':'||revision,1,now() FROM student_portal.publication_source_head_v2`);
  await autoUpdate('school:2026', true);
  await autoUpdate(`class:2026:${B}`, true);
  await release();
  await write(
    `UPDATE gradebook.vinculo SET situacao=6,turma_relacionada_id=${B} WHERE aluno_id=${S.a2};
    INSERT INTO gradebook.vinculo(ano,turma_id,numero,aluno_id) VALUES (2026,${B},9,${S.a2});
    INSERT INTO gradebook.fechamento(oferta_id,aluno_id,am1_fonte) VALUES (752002,${S.a2},8000);`,
    'relation',
    [S.a2],
  );
  await autoUpdate('shift:2026:VESPERTINO', null);
  await autoUpdate('school:2026', false);
  await autoUpdate(`class:2026:${B}`, false);
  const before = await shown(S.a2, B);
  expect(before).not.toBeNull();
  // A grade typed later is not approved, and the hourly pruning runs over the three editions.
  await write(`UPDATE gradebook.fechamento SET am1_fonte=9000 WHERE aluno_id=${S.a2}`, 'marks', [
    S.a2,
  ]);
  expect(await shown(S.a2, B)).toBe(before);
  await pg.exec(
    "UPDATE student_portal.publication_source_v2 SET prepared_at=prepared_at-interval '1 hour'",
  );
  const { rows } = await pg.query<{ removed: number }>(
    'SELECT student_portal.prune_publication_source_v1() AS removed',
  );
  expect(rows[0]!.removed).toBeGreaterThan(0);
  expect(await shown(S.a2, B)).toBe(before);
});
