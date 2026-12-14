// @vitest-environment node
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, expect, it } from 'vitest';
import {
  installCurrentGradebookSchemaV1,
  installReconciliationSchemaFixtureV1,
  installResetSchemaFixtureV1,
} from '../year-reset/schema-fixture';

// Who the auto-update approves after Portal 0052, against the rule before it (0022), which read each
// student's link from its newest payload. A synthetic school crosses every level of the policy
// (account, shift, class, school) and every kind of link.
const [A, B, C] = [752001, 752002, 752003];
// a1: account OFF over the school's ON. a2: situation 4, not approved. a3: ON by the school.
// b1, b2: class B OFF, but its shift ON wins. b3: left B for C. c1: class C OFF.
const S = { a1: 752101, a2: 752102, a3: 752103, b1: 752201, b2: 752202, b3: 752203, c1: 752301 };
const account = (n: number) => `75200000-0000-4000-8000-${String(n).padStart(12, '0')}`;
let pg: PGlite;
let before: { student_id: number; class_id: number }[];

const migration = (file: string) => readFileSync('migrations/student-portal/' + file, 'utf8');

/** 0022's rule: the link of each student read from its newest payload. */
async function payloadRule() {
  return (
    await pg.query<{ student_id: number; class_id: number }>(`SELECT s.student_id,s.class_id
    FROM student_portal.publication_source_head_v2 h
    CROSS JOIN LATERAL (SELECT DISTINCT ON(student_id) student_id,class_id,payload_json
      FROM student_portal.publication_source_v2 WHERE academic_year=2026 AND generation=h.generation AND revision<=h.revision
      ORDER BY student_id,revision DESC) s
    LEFT JOIN student_portal.account a ON a.academic_year=2026 AND a.gradebook_student_id=s.student_id AND a.closed_at IS NULL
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

/** The students holding an approval of the current head. */
async function approved() {
  return (
    await pg.query<{ student_id: number; class_id: number }>(`SELECT p.student_id,p.class_id
    FROM student_portal.publication_auto_approval_v2 p JOIN student_portal.publication_source_head_v2 h
      ON h.academic_year=p.academic_year AND h.generation=p.generation AND h.revision=p.revision
    ORDER BY p.student_id`)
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
      `INSERT INTO student_portal.setting(scope_key,field_key,scope_kind,class_id,account_id,value_json,source_scope_json,version)
      VALUES($1,'autoUpdate',$2,$3,$4,$5::jsonb,'{}'::jsonb,1)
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
  await installCurrentGradebookSchemaV1(pg);
  await installResetSchemaFixtureV1(pg);
  await installReconciliationSchemaFixtureV1(pg);
  for (const file of [
    '0008_atomic_publication_v2.sql',
    '0009_publication_cutover_guard_v2.sql',
    '0010_incremental_publication_v3.sql',
    '0011_live_event_outbox_v1.sql',
    '0012_granular_observations_names_v1.sql',
    '0022_shift_policy_v1.sql',
    '0026_publication_source_retention_v1.sql',
    '0034_publication_work_mem_v1.sql',
    '0037_publication_prune_class_capture_trigger_v1.sql',
    '0045_regiment_publication_v1.sql',
    '0046_publication_format_full_capture_v1.sql',
    '0048_previous_council_publication_v1.sql',
    '0049_publication_prune_batches_v1.sql',
    '0050_publication_capture_faster_v1.sql',
    '0051_publication_format_new_revision_v1.sql',
  ])
    await pg.exec(migration(file));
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
  // A write captures the school and approves it with the rule before 0052.
  await write('SELECT 1', 'relation', []);
  before = await approved();
  await pg.exec(migration('0052_publication_auto_approval_live_link_v1.sql'));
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
