import { readFileSync, readdirSync } from 'node:fs';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  applyCurrentGradebookSchemaV1,
  applyReconciliationCandidateSchemaV1,
} from '../../../server/gradebook/recovery/current-gradebook-schema-v1';
import { createGradebookPostgresDatabaseV1 } from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
import { StudentReconciliationServiceV1 } from '../../../server/student-identity/reconciliation/service-v1';
import {
  readSchoolCalendarV1,
  setSchoolCalendarV1,
} from '../../../server/student-portal/admin/school-documents-v1';
import { prepareReconciliationCredentialsV1 } from '../../../server/student-portal/birth-year/reconciliation-credentials-v1';
import { PortalCryptoV1 } from '../../../server/student-portal/crypto/crypto-v1';
import type { StudentPortalPostgresSqlV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import type {
  ReconciliationResponseV1,
  ReportRowV1,
} from '../../../shared/student-identity/reconciliation-v1';

const target = new URL(process.env.PORTAL_TEST_DATABASE_URL ?? 'http://invalid');
if (
  target.protocol !== 'postgres:' ||
  target.hostname !== '127.0.0.1' ||
  target.pathname !== '/portal705_test'
)
  throw new Error('Roster tests require disposable local PostgreSQL');
const cluster = postgres(target.toString(), { max: 1, onnotice: () => undefined });
const databaseName = 'portal1269_roster_' + crypto.randomUUID().replaceAll('-', '').slice(0, 12);
let owner: ReturnType<typeof postgres>, portal: ReturnType<typeof postgres>;
let database: Awaited<ReturnType<typeof createGradebookPostgresDatabaseV1>>;
let service: StudentReconciliationServiceV1;
const actor = '11111111-1111-4111-8111-111111111111';
const YEAR = 2027;
const cryptography = new PortalCryptoV1(
  new Map([[1, new Uint8Array(32).fill(17)]]),
  new Map([[1, new Uint8Array(32).fill(19)]]),
);
const exec = (sql: string) => owner.unsafe(sql, [], { prepare: false });
const query = async (sql: string, params: readonly unknown[] = []) =>
  Array.from(await owner.unsafe(sql, params as never[]));

/** A person of the report by a letter: every datum of one is different from every other's. */
const person = (letter: string): Partial<ReportRowV1> => ({
  name: `SYNTHETIC ${letter}`,
  birthDate: `2013-03-${String(letter.charCodeAt(0) - 64).padStart(2, '0')}`,
  filiation1: `SYNTHETIC GUARDIAN ${letter}`,
  inep: `9000${letter.charCodeAt(0)}`,
});
const inClass = (code: string, year = YEAR, shift = 'MATUTINO'): Partial<ReportRowV1> => ({
  classLabel: `${code} ${year} - ${shift}`,
  shift,
  stageLabel: `Ensino Fundamental de 9 anos - ${code[0]}º Ano`,
});
let enrollment = 0;
const row = (letter: string, code: string, change: Partial<ReportRowV1> = {}): ReportRowV1 => ({
  sourceRow: 0,
  name: '',
  birthDate: null,
  filiation1: null,
  inep: null,
  enrollmentHash: `synthetic-enrollment-${(enrollment += 1)}`,
  classLabel: '',
  shift: '',
  stageLabel: '',
  status: 'Matriculado',
  enrolledAt: '2026-12-01',
  transferredAt: null,
  ...person(letter),
  ...inClass(code),
  ...change,
});

type Ready<O extends string> = Extract<ReconciliationResponseV1, { operation: O }>;
type PreparedV1 = Ready<'prepare' | 'activate-pending'>;
async function read<O extends 'catalog' | 'list' | 'detail' | 'pending-count'>(
  request: Record<string, unknown> & { operation: O },
  academicYear = YEAR,
): Promise<Ready<O>> {
  const response = await service.execute({ contractVersion: 1, academicYear, ...request });
  if (response.state !== 'ready' || response.operation !== request.operation)
    throw new Error(JSON.stringify(response));
  return response as Ready<O>;
}
/** A mutation prepared from the context of now, as the screen sends it. */
async function mutate(request: Record<string, unknown>, academicYear = YEAR) {
  const { context } = await read({ operation: 'catalog' }, academicYear);
  return service.execute({
    contractVersion: 1,
    academicYear,
    generation: context.generation,
    expectedRevision: context.revision,
    idempotencyKey: crypto.randomUUID(),
    ...request,
  });
}
const prepare = (rows: readonly ReportRowV1[], academicYear = YEAR, classLinks: unknown[] = []) =>
  mutate(
    {
      operation: 'prepare',
      normalizationVersion: 1,
      sourceFormat: 'smecel-report-v1',
      date1904: false,
      sourceYear: academicYear,
      confirmYear: true,
      sourceGeneratedAt: null,
      rows: rows.map((item, index) => ({ ...item, sourceRow: index + 2 })),
      classLinks,
    },
    academicYear,
  );
function prepared(response: ReconciliationResponseV1): PreparedV1 {
  if (response.state !== 'ready' || response.operation !== 'prepare')
    throw new Error(JSON.stringify(response));
  return response;
}
const apply = ({ batchId, context }: PreparedV1, academicYear = YEAR) =>
  service.execute({
    contractVersion: 1,
    academicYear,
    operation: 'apply',
    generation: context.generation,
    expectedRevision: context.revision,
    idempotencyKey: crypto.randomUUID(),
    batchId,
    confirmDifferences: true,
  });
async function report(rows: readonly ReportRowV1[]) {
  const batch = prepared(await prepare(rows));
  expect(await apply(batch)).toMatchObject({ state: 'committed' });
  return batch.counts;
}
/** A decision about one student is prepared and then applied, as the screen does. */
async function decide(request: Record<string, unknown>) {
  const batch = prepared(await mutate(request));
  expect(await apply(batch)).toMatchObject({ state: 'committed' });
}

/** The class rolls of the year: class, number, name and situation. */
const rolls = async () =>
  (
    await query(
      `SELECT t.codigo||' '||v.numero||' '||replace(a.nome,'SYNTHETIC ','')||COALESCE(' ('||v.situacao||COALESCE(' '||r.codigo,'')||')','') AS line
      FROM gradebook.vinculo v JOIN gradebook.turma t ON t.id=v.turma_id JOIN gradebook.aluno a ON a.id=v.aluno_id
      LEFT JOIN gradebook.turma r ON r.id=v.turma_relacionada_id WHERE v.ano=$1 ORDER BY t.codigo,v.numero`,
      [YEAR],
    )
  ).map((item) => String(item.line));
const uidOf = async (letter: string, year = YEAR) =>
  (
    await query('SELECT student_uid::text FROM gradebook.aluno WHERE ano=$1 AND nome=$2', [
      year,
      `SYNTHETIC ${letter}`,
    ])
  ).map((item) => String(item.student_uid));
const pendingNames = async (search = '') =>
  (await read({ operation: 'list', search })).items.map(
    (item) =>
      `${item.name.replace('SYNTHETIC ', '')}: ${item.kind === 'person' ? item.reconciliation : item.reason}`,
  );
const sourceOf = async (letter: string) => {
  const items = (await read({ operation: 'list', search: `SYNTHETIC ${letter}` })).items;
  const item = items.find((entry) => entry.kind === 'external');
  if (item?.kind !== 'external' || !item.sourceId) throw new Error(`${letter} is not pending`);
  return item.sourceId;
};
const linkedSourceOf = async (letter: string) => {
  const [studentUid] = await uidOf(letter);
  return (await read({ operation: 'detail', studentUid })).sources[0]!;
};
const firstSchoolDay = (date: string) =>
  query(
    `INSERT INTO student_portal.school_calendar_v1(academic_year,days_json,version,updated_by)
    VALUES($1,jsonb_build_array(jsonb_build_object('date','2000-01-01','kind','feriado'),jsonb_build_object('date',$2::text,'kind','letivo')),1,$3::uuid)
    ON CONFLICT(academic_year) DO UPDATE SET days_json=EXCLUDED.days_json`,
    [YEAR, date, actor],
  );
/** What 2026 has in the Banco: nothing of it may change when 2027 arrives. */
const year2026 = () =>
  query(`SELECT (SELECT jsonb_agg(a ORDER BY a.id) FROM gradebook.aluno a WHERE a.ano=2026) AS students,
    (SELECT jsonb_agg(v ORDER BY v.turma_id,v.numero) FROM gradebook.vinculo v WHERE v.ano=2026) AS rolls,
    (SELECT jsonb_agg(t ORDER BY t.id) FROM gradebook.turma t WHERE t.ano=2026) AS classes,
    (SELECT jsonb_agg(l ORDER BY l.source_id) FROM gradebook.student_source_link_v1 l WHERE l.academic_year=2026) AS links,
    (SELECT revision FROM gradebook.student_reconciliation_scope_v1 WHERE academic_year=2026) AS revision`);

beforeAll(async () => {
  await cluster.unsafe('CREATE DATABASE ' + databaseName);
  const url = new URL(target);
  url.pathname = '/' + databaseName;
  owner = postgres(url.toString(), { max: 1, onnotice: () => undefined });
  const schema = {
    unsafe: (sql: string, params: readonly unknown[] = []) =>
      owner.unsafe(sql, [...params] as never[], { prepare: false }),
  };
  await applyCurrentGradebookSchemaV1(schema, process.cwd());
  for (const file of readdirSync('migrations/student-portal')
    .filter((f) => /^\d{4}_.*\.sql$/u.test(f) && Number(f.slice(0, 4)) <= 24)
    .sort()) {
    if (file.startsWith('0019_'))
      await exec('UPDATE student_portal.publication_control_v2 SET enabled=true');
    await exec(readFileSync('migrations/student-portal/' + file, 'utf8'));
  }
  await applyReconciliationCandidateSchemaV1(schema, process.cwd());
  for (const file of [
    'student-portal/0029_school_calendar_v1.sql',
    'attendance/0035_school_calendar_read_for_records_v2.sql',
    'student-portal/0053_report_roster_v1.sql',
  ])
    await exec(readFileSync('migrations/' + file, 'utf8'));
  await exec(`INSERT INTO gradebook.ano_letivo(ano,minimo_aprovacao,max_componentes_conselho,nomes_avaliacoes,max_recuperacoes_regimento,bloquear_conselho_anterior)
      VALUES(2025,50000,3,'{}',18,false),(2026,60000,2,'{"1:1":"SYNTHETIC EXAM"}',17,true);
    INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno)
      VALUES(710001,2026,'7A','7º ANO A',7,'MATUTINO');
    INSERT INTO gradebook.aluno(id,ano,nome) VALUES(710001,2026,'SYNTHETIC A'),(710002,2026,'SYNTHETIC B'),(710003,2026,'SYNTHETIC C');
    INSERT INTO gradebook.vinculo(ano,turma_id,aluno_id,numero,situacao)
      VALUES(2026,710001,710001,1,NULL),(2026,710001,710002,2,NULL),(2026,710001,710003,3,NULL);`);
  url.username = 'student_portal_app';
  portal = postgres(url.toString(), { max: 1, onnotice: () => undefined });
  url.username = target.username;
  url.searchParams.set('options', '-c role=gradebook_app');
  database = await createGradebookPostgresDatabaseV1(url.toString());
  service = new StudentReconciliationServiceV1(database, actor, 'synthetic-cursor-key-'.repeat(3));
  // 2026 as it is today: the Relação, completed by a report that recognized each student.
  const last = inClass('7A', 2026);
  const batch = prepared(
    await prepare([row('A', '7A', last), row('B', '7A', last), row('C', '7A', last)], 2026, [
      { ...last, gradebookClassId: 710001 },
    ]),
  );
  await prepareReconciliationCredentialsV1(
    portal as unknown as StudentPortalPostgresSqlV1,
    cryptography,
    1,
    actor,
    {
      contractVersion: 1,
      batchId: batch.batchId,
      generation: batch.context.generation,
      expectedScopeRevision: batch.context.revision,
    },
  );
  expect(await apply(batch, 2026)).toMatchObject({ state: 'committed' });
}, 60_000);

afterAll(async () => {
  await database?.close();
  await portal?.end({ timeout: 2 });
  await owner?.end({ timeout: 2 });
  await cluster.unsafe('DROP DATABASE ' + databaseName);
  await cluster.end({ timeout: 2 });
});

// A comes back, B without INEP; D and E are new; F has the INEP of C and no other datum of C.
const a = row('A', '8A');
const b = row('B', '8A', { inep: null });
const d = row('D', '6A', inClass('6A', YEAR, 'VESPERTINO'));
const e = row('E', '8A');
const f = row('F', '8A', { inep: person('C').inep });
const first = [e, b, d, a, f];
// H is new and has two registrations; "BA" has the birth and the guardian of C, not the name.
const h = row('H', '8A');
const ba = row('C', '8A', { name: 'SYNTHETIC BA', inep: '1' });
const second = [...first, h, { ...h, enrollmentHash: 'synthetic-second' }, ba];
// G is in one report and leaves the next ones.
const g = row('G', '8A');
// Who arrives after the classes started, first in the alphabet.
const i = row('I', '8A', { name: 'SYNTHETIC AI' });
const j = row('J', '6A', { ...inClass('6A', YEAR, 'VESPERTINO'), name: 'SYNTHETIC AJ' });
const everybody = [...second, i, j];
// K and L are sisters: same birth and guardian. K came to 6A from 8A, with another registration.
const sisters = { birthDate: '2015-04-05', filiation1: 'SYNTHETIC GUARDIAN KL' };
const k = row('K', '6A', { ...inClass('6A', YEAR, 'VESPERTINO'), ...sisters });
const l = row('L', '6A', { ...inClass('6A', YEAR, 'VESPERTINO'), ...sisters });
const kBefore = {
  ...k,
  ...inClass('8A'),
  enrollmentHash: 'synthetic-k-before',
  status: 'Transferido',
  enrolledAt: '2026-11-01',
};

describe('o relatório do Smecel abre o ano', () => {
  it('recusa o que não sabe ler, sem gravar nada', async () => {
    expect(await prepare([a, row('D', '8A', { status: 'SYNTHETIC STATUS' })])).toMatchObject({
      state: 'validation-failed',
      errors: [
        { sourceRow: 3, field: 'status', reason: 'situação desconhecida: SYNTHETIC STATUS.' },
      ],
    });
    expect(await prepare([a, row('E', '8A', inClass('8A', YEAR, 'VESPERTINO'))])).toMatchObject({
      state: 'validation-failed',
      errors: [{ sourceRow: 2, field: 'class' }],
    });
    expect(await prepare([a, row('E', '8A', inClass('8A', YEAR, 'INTEGRAL'))])).toMatchObject({
      state: 'validation-failed',
      errors: [{ sourceRow: 3, field: 'class' }],
    });
    expect(await prepare([a], YEAR, [{ ...inClass('8A'), gradebookClassId: null }])).toMatchObject({
      state: 'invalid-request',
    });
    // Each year has its own decisions: with a Relação the class is linked, without one the student is new.
    const id = crypto.randomUUID();
    const link = { operation: 'class-link', reportClassId: id, gradebookClassId: null };
    expect(await mutate(link)).toMatchObject({ state: 'invalid-request' });
    expect(await mutate({ operation: 'new-student', sourceId: id }, 2026)).toMatchObject({
      state: 'invalid-request',
    });
    expect(await query('SELECT 1 FROM gradebook.ano_letivo WHERE ano=2027')).toHaveLength(0);
  });

  it('cria as turmas e os alunos, reconhece quem já estudava e não toca em 2026', async () => {
    const before = await year2026();
    const [aUid] = await uidOf('A', 2026);
    const [bUid] = await uidOf('B', 2026);
    const batch = prepared(await prepare(first));
    expect(batch).toMatchObject({
      batchState: 'preparing',
      counts: { rows: 5, linked: 2, newStudents: 2, pending: 1 },
      credentialsReady: true,
    });
    // Until it is applied nobody is in the year.
    expect(await query('SELECT 1 FROM gradebook.aluno WHERE ano=2027')).toHaveLength(0);
    expect(await apply(batch)).toMatchObject({ state: 'committed' });
    // The planner already knows the year: its first lists do not wait for the next autovacuum.
    expect(
      await query(
        `SELECT tablename FROM pg_stats WHERE schemaname='gradebook' AND attname IN('ano','academic_year')
        AND most_common_vals::text LIKE '%2027%' ORDER BY tablename`,
      ),
    ).toEqual(
      [
        'aluno',
        'student_report_class_v1',
        'student_report_profile_v1',
        'student_source_link_v1',
        'student_source_observation_v1',
        'student_source_record_v1',
        'turma',
        'vinculo',
      ].map((tablename) => ({ tablename })),
    );

    expect(await uidOf('A')).toEqual([aUid]);
    expect(await uidOf('B')).toEqual([bUid]);
    expect(await rolls()).toEqual(['6A 1 D', '8A 1 A', '8A 2 B', '8A 3 E']);
    expect(
      await query(
        'SELECT codigo,nome,etapa,turno FROM gradebook.turma WHERE ano=2027 ORDER BY codigo',
      ),
    ).toEqual([
      { codigo: '6A', nome: '6º ANO A', etapa: 6, turno: 'VESPERTINO' },
      { codigo: '8A', nome: '8º ANO A', etapa: 8, turno: 'MATUTINO' },
    ]);
    // The rules of 2026 stay for 2027.
    const rules = (year: number) =>
      query(
        `SELECT minimo_aprovacao,max_componentes_conselho,nomes_avaliacoes,max_recuperacoes_regimento,bloquear_conselho_anterior
        FROM gradebook.ano_letivo WHERE ano=$1`,
        [year],
      );
    expect(await rules(YEAR)).toEqual(await rules(2026));
    expect(await year2026()).toEqual(before);
    expect(await pendingNames()).toEqual(['F: birth_conflict']);
    expect(await read({ operation: 'pending-count' })).toMatchObject({ pending: 1 });
  });

  it('o mesmo relatório de novo não cria nem renumera ninguém', async () => {
    const state = () =>
      query(`SELECT (SELECT count(*)::integer FROM gradebook.aluno) AS students,(SELECT count(*)::integer FROM gradebook.student_identity) AS people,
        (SELECT jsonb_agg(jsonb_build_array(v.turma_id,v.numero,v.aluno_id,v.xmin::text) ORDER BY v.turma_id,v.numero) FROM gradebook.vinculo v WHERE v.ano=2027) AS rolls`);
    const before = await state();
    expect(await report(first)).toEqual({ rows: 5, linked: 4, newStudents: 0, pending: 1 });
    expect(await state()).toEqual(before);
  });

  it('uma decisão de 2026 depois de preparar o relatório pede para preparar de novo', async () => {
    const batch = prepared(await prepare([a]));
    // The plan was made with who was linked in 2026 before this.
    const [studentUid] = await uidOf('A', 2026);
    const [source] = (await read({ operation: 'detail', studentUid }, 2026)).sources;
    const confirm = {
      operation: 'resolve',
      action: 'confirm',
      sourceId: source!.id,
      studentUid,
      expectedLinkVersion: source!.version,
      revertsDecisionId: null,
    };
    expect(await mutate(confirm, 2026)).toMatchObject({ state: 'committed' });
    expect(await apply(batch)).toMatchObject({ state: 'conflict' });
  });

  it('o calendário do ano é marcado no ADM, à parte do de 2026', async () => {
    const sql = portal as unknown as StudentPortalPostgresSqlV1;
    const official = await readSchoolCalendarV1(sql, 2026);
    expect(await readSchoolCalendarV1(sql, YEAR)).toBeNull();
    const days = [{ date: '2027-02-22', kind: 'letivo' as const }];
    await setSchoolCalendarV1(sql, actor, {
      contractVersion: 1,
      operation: 'school-calendar-set',
      academicYear: YEAR,
      expectedVersion: 0,
      idempotencyKey: crypto.randomUUID(),
      days,
    });
    expect(await readSchoolCalendarV1(sql, YEAR)).toEqual({
      academicYear: YEAR,
      version: 1,
      days,
    });
    expect(await readSchoolCalendarV1(sql, 2026)).toEqual(official);
  });

  it('até o primeiro dia de aula do calendário a chamada é alfabética', async () => {
    await firstSchoolDay('9999-01-01');
    const mistyped = { ...e, name: 'SYNTHETIC XE' };
    await report([...second.filter((item) => item !== e), mistyped, g]);
    expect(await rolls()).toEqual(['6A 1 D', '8A 1 A', '8A 2 B', '8A 3 G', '8A 4 H', '8A 5 XE']);
    // The name corrected in the Smecel is corrected here, and with it the order.
    await report([...second, g]);
    expect(await rolls()).toEqual(['6A 1 D', '8A 1 A', '8A 2 B', '8A 3 E', '8A 4 G', '8A 5 H']);
  });

  it('depois dele o número é do aluno: quem chega vai para o fim, quem sai deixa o seu', async () => {
    await firstSchoolDay('2000-01-02');
    // G is no longer in the report: the student stays until the school says otherwise.
    await report([
      ...second.filter((item) => item !== a && item !== b),
      { ...a, ...inClass('8B') },
      { ...b, status: 'Transferido', transferredAt: '2026-12-10' },
      i,
    ]);
    expect(await rolls()).toEqual([
      '6A 1 D',
      '8A 1 A (6 8B)',
      '8A 2 B (4)',
      '8A 3 E',
      '8A 4 G',
      '8A 5 H',
      '8A 6 AI',
      '8B 1 A (7 8A)',
    ]);
    expect(await pendingNames()).toEqual(
      expect.arrayContaining([
        'BA: birth_conflict',
        'F: birth_conflict',
        'G: missing-current-report',
      ]),
    );
    // Back in the first class, the first number.
    await report([...second, i]);
    expect((await rolls()).filter((line) => / [AB]( |$)/u.test(line))).toEqual([
      '8A 1 A (7 8B)',
      '8A 2 B',
      '8B 1 A (6 8A)',
    ]);
  });

  it('a primeira nota do ano também fixa os números; a planilha ainda em branco, não', async () => {
    await firstSchoolDay('9999-01-01');
    await query(`WITH subject AS (INSERT INTO gradebook.disciplina(ano,nome) VALUES(2027,'SYNTHETIC SUBJECT') RETURNING id),
      teacher AS (INSERT INTO gradebook.professor(ano,nome) VALUES(2027,'SYNTHETIC TEACHER') RETURNING id),
      offer AS (INSERT INTO gradebook.oferta(ano,turma_id,professor_id,disciplina_id)
        SELECT 2027,t.id,teacher.id,subject.id FROM gradebook.turma t,teacher,subject WHERE t.ano=2027 AND t.codigo='8A' RETURNING id),
      exam AS (INSERT INTO gradebook.instrumento(oferta_id,trimestre,slot,maximo) SELECT id,1,1,10000 FROM offer RETURNING id)
      INSERT INTO gradebook.nota(instrumento_id,aluno_id,valor)
        SELECT exam.id,v.aluno_id,NULL FROM exam,gradebook.vinculo v JOIN gradebook.turma t ON t.id=v.turma_id
        WHERE t.ano=2027 AND t.codigo='8A'`);
    await report([...second, i]);
    const before = await rolls();
    expect(before).toEqual(['6A 1 D', '8A 1 A', '8A 2 AI', '8A 3 B', '8A 4 E', '8A 5 G', '8A 6 H']);
    await query(
      `UPDATE gradebook.nota SET valor=7000 WHERE aluno_id=(SELECT id FROM gradebook.aluno WHERE ano=2027 AND nome='SYNTHETIC E')`,
    );
    await report(everybody);
    expect(await rolls()).toEqual([before[0], '6A 2 AJ', ...before.slice(1)]);
  });
});

describe('o que ficou para conferir', () => {
  it('é aluno novo: entra na turma com o próximo número', async () => {
    await decide({ operation: 'new-student', sourceId: await sourceOf('F') });
    expect(await rolls()).toContain('8A 7 F');
    expect(await uidOf('F')).not.toEqual(await uidOf('C', 2026));
    expect(await pendingNames()).not.toContain('F: birth_conflict');
  });

  it('já estudava aqui: volta com a mesma identidade, pelos dados que aparecem para comparar', async () => {
    const sourceId = await sourceOf('BA');
    const [studentUid] = await uidOf('C', 2026);
    expect((await read({ operation: 'detail', sourceId })).candidates).toEqual([
      {
        studentUid,
        name: 'SYNTHETIC C',
        classLabel: '7A 2026 - MATUTINO',
        birthDate: '2013-03-03',
        filiation1: 'SYNTHETIC GUARDIAN C',
        inep: '900067',
      },
    ]);
    await decide({
      operation: 'resolve',
      action: 'associate',
      sourceId,
      studentUid,
      expectedLinkVersion: 0,
    });
    expect(await uidOf('BA')).toEqual([studentUid]);
    expect(await rolls()).toContain('8A 8 BA');
    expect(await uidOf('C', 2026)).toEqual([studentUid]);
  });

  it('separar tira da turma; depois a matrícula pode ser de um aluno novo', async () => {
    const [studentUid] = await uidOf('D');
    const source = await linkedSourceOf('D');
    expect(
      await mutate({
        operation: 'resolve',
        action: 'separate',
        sourceId: source.id,
        studentUid,
        expectedLinkVersion: source.version,
        revertsDecisionId: source.decisionId,
      }),
    ).toMatchObject({ state: 'committed' });
    expect(await rolls()).not.toContain('6A 1 D');
    expect(await pendingNames('SYNTHETIC D')).toEqual(['D: separated']);
    // Who was separated can still be chosen, though no other row says who it was.
    expect((await read({ operation: 'detail', sourceId: source.id })).candidates).toMatchObject([
      { studentUid, name: 'SYNTHETIC D', birthDate: '2013-03-04' },
    ]);
    await decide({ operation: 'new-student', sourceId: source.id });
    expect(await rolls()).toContain('6A 3 D');
    expect(await pendingNames('SYNTHETIC D')).toEqual(['D: reconciled']);
  });

  it('separar por engano: vincular de novo basta, e o relatório seguinte mantém', async () => {
    const [studentUid] = await uidOf('A', 2026);
    const source = await linkedSourceOf('A');
    const linesOfA = async () => (await rolls()).filter((line) => / A( |$)/u.test(line));
    const resolve = (action: string, expectedLinkVersion: number) => ({
      operation: 'resolve',
      action,
      sourceId: source.id,
      studentUid,
      expectedLinkVersion,
      revertsDecisionId: action === 'separate' ? source.decisionId : null,
    });
    // The reports have already changed the class of A twice, and the workbook has A without a grade.
    expect(await mutate(resolve('separate', source.version))).toMatchObject({ state: 'committed' });
    expect(await linesOfA()).toEqual([]);
    // Until the school says who it is, no report links them again.
    await report(everybody);
    expect(await linesOfA()).toEqual([]);
    await decide(resolve('associate', 0));
    const back = await linesOfA();
    expect(back).toHaveLength(1);
    expect(await uidOf('A')).toEqual([studentUid]);
    await report(everybody);
    expect(await linesOfA()).toEqual(back);
    expect(await pendingNames('SYNTHETIC A')).toContain('A: reconciled');
  });

  it('separar uma de duas matrículas não derruba a outra no relatório seguinte', async () => {
    const [studentUid] = await uidOf('H');
    const cards = async () => (await read({ operation: 'detail', studentUid })).sources;
    const [, other] = await cards();
    const resolve = {
      operation: 'resolve',
      sourceId: other!.id,
      studentUid,
      revertsDecisionId: null,
    };
    const separate = {
      action: 'separate',
      expectedLinkVersion: other!.version,
      revertsDecisionId: other!.decisionId,
    };
    expect(await mutate({ ...resolve, ...separate })).toMatchObject({ state: 'committed' });
    const before = await rolls();
    await report(everybody);
    expect(await cards()).toHaveLength(1);
    expect((await pendingNames('SYNTHETIC H')).sort()).toEqual(['H: reconciled', 'H: rejected']);
    expect(await rolls()).toEqual(before);
    await decide({ ...resolve, action: 'associate', expectedLinkVersion: 0 });
    expect(await cards()).toHaveLength(2);
  });

  it('desfazer um vínculo errado devolve o nome do aluno', async () => {
    const p = row('P', '8B');
    const q = row('Q', '8B', { birthDate: p.birthDate, filiation1: p.filiation1 });
    await report([...everybody, p]);
    await report([...everybody, p, q]);
    const [studentUid] = await uidOf('P');
    const sourceId = await sourceOf('Q');
    const resolve = { operation: 'resolve', sourceId, studentUid, revertsDecisionId: null };
    await decide({ ...resolve, action: 'associate', expectedLinkVersion: 0 });
    expect(await uidOf('Q')).toEqual([studentUid]);
    const link = (await read({ operation: 'detail', studentUid })).sources.find(
      (card) => card.id === sourceId,
    )!;
    expect(
      await mutate({
        ...resolve,
        action: 'separate',
        expectedLinkVersion: link.version,
        revertsDecisionId: link.decisionId,
      }),
    ).toMatchObject({ state: 'committed' });
    expect(await uidOf('P')).toEqual([studentUid]);
    await decide({ operation: 'new-student', sourceId });
    expect((await rolls()).filter((line) => / [PQ]$/u.test(line))).toHaveLength(2);
  });

  it('não estuda aqui: sai da turma e não volta com o relatório, até desfazer', async () => {
    const { id: sourceId } = await linkedSourceOf('AJ');
    const mark = (smecelOnly: boolean) =>
      mutate({ operation: 'smecel-only', sourceId, smecelOnly });
    expect(await mark(true)).toMatchObject({ state: 'committed' });
    const without = await rolls();
    expect(without).toEqual(expect.not.arrayContaining(['6A 2 AJ']));
    expect(await pendingNames('SYNTHETIC AJ')).toEqual(['AJ: smecel-only']);
    expect(await pendingNames()).not.toContain('AJ: smecel-only');
    await report(everybody);
    expect(await rolls()).toEqual(without);
    expect(await mark(false)).toMatchObject({ state: 'committed' });
    expect(await rolls()).toContain('6A 4 AJ');
    expect(await pendingNames('SYNTHETIC AJ')).toEqual(['AJ: reconciled']);
  });

  it('não estuda aqui é do aluno: vale para todas as matrículas, as de agora e a que chegar', async () => {
    const [studentUid] = await uidOf('H');
    const linesOfH = async () => (await rolls()).filter((line) => / H( |$)/u.test(line));
    const cards = async () => (await read({ operation: 'detail', studentUid })).sources;
    const marks = async () => (await cards()).map((card) => card.smecelOnly);
    const [one, other] = await cards();
    const mark = (sourceId: string, smecelOnly: boolean) =>
      mutate({ operation: 'smecel-only', sourceId, smecelOnly });
    expect(await mark(one!.id, true)).toMatchObject({ state: 'committed' });
    expect(await linesOfH()).toEqual([]);
    expect(await marks()).toEqual([true, true]);
    await report([...everybody, { ...h, enrollmentHash: 'synthetic-third' }]);
    expect(await linesOfH()).toEqual([]);
    expect(await marks()).toEqual([true, true, true]);
    expect(await pendingNames('SYNTHETIC H')).toEqual(['H: smecel-only']);
    // Taken back on any of them.
    expect(await mark(other!.id, true)).toMatchObject({ state: 'conflict' });
    expect(await mark(other!.id, false)).toMatchObject({ state: 'committed' });
    expect(await linesOfH()).toHaveLength(1);
    expect(await marks()).toEqual([false, false, false]);
  });

  it('a matrícula de alguém daqui, com quase todos os dados trocados, diz de quem era', async () => {
    const [studentUid] = await uidOf('G');
    const changed = { ...g, name: 'SYNTHETIC CHANGED', inep: null, filiation1: null };
    await report([...everybody, changed]);
    const sourceId = await sourceOf('CHANGED');
    expect((await read({ operation: 'detail', sourceId })).candidates).toMatchObject([
      { studentUid, name: 'SYNTHETIC G' },
    ]);
  });

  it('a matrícula em conferência não tira o aluno de onde estava', async () => {
    await report([...everybody, kBefore, k, l]);
    const before = await rolls();
    expect(before).toEqual(expect.arrayContaining([expect.stringMatching(/^6A \d K$/u)]));
    // K with the INEP of the sister agrees with both.
    await report([...everybody, kBefore, { ...k, inep: l.inep }, l]);
    expect(await pendingNames('SYNTHETIC K')).toContain('K: identity_conflict');
    expect(await rolls()).toEqual(before);
  });

  it('a ficha oferece também quem se parece menos, quando a regra aponta outra pessoa', async () => {
    const renamed = { ...k, name: 'SYNTHETIC XK', inep: l.inep, enrollmentHash: 'synthetic-xk' };
    await report([...everybody, k, l, renamed]);
    const { candidates } = await read({ operation: 'detail', sourceId: await sourceOf('XK') });
    expect(candidates.map((candidate) => candidate.name).sort()).toEqual([
      'SYNTHETIC K',
      'SYNTHETIC L',
    ]);
  });

  it('quem já tem nota no ano não sai da turma', async () => {
    const before = await rolls();
    const { id: sourceId } = await linkedSourceOf('E');
    expect(await mutate({ operation: 'smecel-only', sourceId, smecelOnly: true })).toEqual({
      contractVersion: 1,
      state: 'conflict',
      reason: 'O aluno já tem notas neste ano e não pode sair da turma.',
    });
    expect(await rolls()).toEqual(before);
    expect((await linkedSourceOf('E')).smecelOnly).toBe(false);
  });
});

describe('no banco', () => {
  const enrol = async (letter: string, year = YEAR) => {
    const [studentUid] = await uidOf(letter, 2026);
    return database.query(
      'INSERT INTO gradebook.aluno(ano,nome,student_uid) VALUES($1,$2,$3::uuid)',
      [year, 'SYNTHETIC REUSED', studentUid!],
    );
  };
  const REFUSED = 'student-identity-reuse-requires-owner-restore';

  it('só um relatório preparado, para quem está nele e no ano dele, deixa matricular de novo', async () => {
    await expect(enrol('B')).rejects.toThrow(REFUSED);
    const { batchId } = prepared(await prepare(everybody.filter((item) => item !== a)));
    const batch = (change: string) =>
      query(`UPDATE gradebook.student_report_batch_v1 SET ${change} WHERE id=$1::uuid`, [batchId]);
    // As applying it does.
    await batch(`state='preparing'`);
    await expect(enrol('A')).rejects.toThrow(REFUSED);
    await expect(enrol('B', 2028)).rejects.toThrow(REFUSED);
    // Past the guard: B is already in 2027.
    await expect(enrol('B')).rejects.toThrow('aluno_student_uid_year_uk_v1');
    await batch(`expires_at=clock_timestamp()-interval '1 minute'`);
    await expect(enrol('B')).rejects.toThrow(REFUSED);
  });

  it('um relatório de 2027 vencido e não aplicado perde os dados', async () => {
    const batch = prepared(await prepare(everybody));
    const left = () =>
      query(
        `SELECT state,(SELECT count(*)::integer FROM gradebook.student_report_pending_row_v1 WHERE batch_id=b.id) AS rows
        FROM gradebook.student_report_batch_v1 b WHERE id=$1::uuid`,
        [batch.batchId],
      );
    expect(await left()).toEqual([{ state: batch.batchState, rows: everybody.length }]);
    await query(
      `UPDATE gradebook.student_report_batch_v1 SET expires_at=clock_timestamp()-interval '1 minute' WHERE id=$1::uuid`,
      [batch.batchId],
    );
    await portal.unsafe('SELECT student_portal.cleanup_reconciliation_pending_v1(100)');
    expect(await left()).toEqual([{ state: 'expired', rows: 0 }]);
  });
});
