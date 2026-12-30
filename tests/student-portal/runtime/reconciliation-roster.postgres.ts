import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createRegistrationsServiceV1 } from '../../../server/gradebook/application/registrations/registrations-v1';
import {
  readSchoolCalendarV1,
  setSchoolCalendarV1,
} from '../../../server/student-portal/admin/school-documents-v1';
import { applyStudentReportV2 } from '../../../server/attendance/student-report-v2';
import {
  StudentReportPendingV2,
  type StudentReportPreviousV2,
} from '../../../server/attendance/service-v2';
import type {
  ReconciliationResponseV1,
  ReportRowV1,
} from '../../../shared/student-identity/reconciliation-v1';
import {
  applyRequestV1,
  preparedV1,
  RECONCILIATION_ACTOR_V1 as actor,
  reconciliationSchoolV1,
  type PreparedV1,
  type ReconciliationSchoolV1,
} from './reconciliation-support-v1';

let school: ReconciliationSchoolV1;
let owner: ReconciliationSchoolV1['owner'];
let service: ReconciliationSchoolV1['service'];
const YEAR = 2027;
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
const apply = (batch: PreparedV1, academicYear = YEAR) =>
  service.execute(applyRequestV1(batch, { academicYear }));
async function report(rows: readonly ReportRowV1[], academicYear = YEAR) {
  const batch = preparedV1(await prepare(rows, academicYear));
  expect(await apply(batch, academicYear)).toMatchObject({ state: 'committed' });
  return batch.counts;
}
/** A decision about one student is prepared and then applied, as the screen does. */
async function decide(request: Record<string, unknown>) {
  const batch = preparedV1(await mutate(request));
  expect(await apply(batch)).toMatchObject({ state: 'committed' });
}

/** The class rolls of the year: class, number, name and situation. */
const rolls = async (year = YEAR) =>
  (
    await query(
      `SELECT t.codigo||' '||v.numero||' '||replace(a.nome,'SYNTHETIC ','')||COALESCE(' ('||v.situacao||COALESCE(' '||r.codigo,'')||')','') AS line
      FROM gradebook.vinculo v JOIN gradebook.turma t ON t.id=v.turma_id JOIN gradebook.aluno a ON a.id=v.aluno_id
      LEFT JOIN gradebook.turma r ON r.id=v.turma_relacionada_id WHERE v.ano=$1 ORDER BY t.codigo,v.numero`,
      [year],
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
/** The account of the student's first card. */
const giveAccount = (studentUid: string) =>
  query(
    "INSERT INTO student_portal.account(id,student_uid,auth_state) VALUES($1::uuid,$1::uuid,'active')",
    [studentUid],
  );
const hasAccount = async (studentUid: string) =>
  (await query('SELECT 1 FROM student_portal.account WHERE student_uid=$1::uuid', [studentUid]))
    .length === 1;
const firstSchoolDay = (date: string) =>
  query(
    `INSERT INTO student_portal.school_calendar_v1(academic_year,days_json,version,updated_by,starts_on)
    VALUES($1,'[]',1,$3::uuid,$2) ON CONFLICT(academic_year) DO UPDATE SET starts_on=EXCLUDED.starts_on`,
    [YEAR, date, actor],
  );
/** What 2026 has in the Banco: nothing of it may change when 2027 arrives. */
const year2026 = () =>
  query(`SELECT (SELECT jsonb_agg(a ORDER BY a.id) FROM gradebook.aluno a WHERE a.ano=2026) AS students,
    (SELECT jsonb_agg(v ORDER BY v.turma_id,v.numero) FROM gradebook.vinculo v WHERE v.ano=2026) AS rolls,
    (SELECT jsonb_agg(t ORDER BY t.id) FROM gradebook.turma t WHERE t.ano=2026) AS classes,
    (SELECT jsonb_agg(l ORDER BY l.source_id) FROM gradebook.student_source_link_v1 l WHERE l.academic_year=2026) AS links,
    (SELECT revision FROM gradebook.student_reconciliation_scope_v1 WHERE academic_year=2026) AS revision`);

async function openSchoolV1() {
  school = await reconciliationSchoolV1();
  ({ owner, service } = school);
  await school.exec(`INSERT INTO gradebook.ano_letivo(ano,minimo_aprovacao,max_componentes_conselho,nomes_avaliacoes,max_recuperacoes_regimento,bloquear_conselho_anterior)
      VALUES(2025,50000,3,'{}',18,false),(2026,60000,2,'{"1:1":"SYNTHETIC EXAM"}',17,true);
    INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno,sala)
      VALUES(710001,2026,'7A','7º ANO A',7,'MATUTINO',NULL),(710002,2026,'6A','6º ANO A',6,'VESPERTINO',3),
        (710003,2026,'8A','8º ANO A',8,'VESPERTINO',2);
    INSERT INTO gradebook.aluno(id,ano,nome) VALUES(710001,2026,'SYNTHETIC A'),(710002,2026,'SYNTHETIC B'),(710003,2026,'SYNTHETIC C');
    INSERT INTO gradebook.vinculo(ano,turma_id,aluno_id,numero,situacao)
      VALUES(2026,710001,710001,1,NULL),(2026,710001,710002,2,NULL),(2026,710001,710003,3,NULL);`);
  // 2026 as it is today: the Relação, completed by a report that recognized each student. S is only
  // in the report.
  const last = inClass('7A', 2026);
  const batch = preparedV1(
    await prepare(
      ['A', 'B', 'C', 'S'].map((letter) => row(letter, '7A', last)),
      2026,
      [{ ...last, gradebookClassId: 710001 }],
    ),
  );
  expect(await apply(batch, 2026)).toMatchObject({ state: 'committed' });
  const [kept] = (await read({ operation: 'list', search: 'SYNTHETIC S' }, 2026)).items;
  expect(
    await mutate(
      {
        operation: 'smecel-only',
        sourceId: kept?.kind === 'external' ? kept.sourceId : null,
        smecelOnly: true,
      },
      2026,
    ),
  ).toMatchObject({ state: 'committed' });
}

beforeAll(openSchoolV1, 60_000);
afterAll(() => school?.drop());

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

describe('o relatório do Smecel é a lista do ano', () => {
  it('não cria o ano: enquanto ele não existe é recusado, sem gravar nada', async () => {
    const refused = {
      contractVersion: 1,
      state: 'conflict',
      reason: 'Crie 2027 em Configurações.',
    };
    const ask = (request: Record<string, unknown>) =>
      service.execute({ contractVersion: 1, academicYear: YEAR, ...request });
    const list = {
      operation: 'prepare',
      generation: crypto.randomUUID(),
      expectedRevision: 0,
      idempotencyKey: crypto.randomUUID(),
      normalizationVersion: 1,
      sourceFormat: 'smecel-report-v1',
      date1904: false,
      sourceYear: YEAR,
      confirmYear: true,
      sourceGeneratedAt: null,
      rows: [{ ...a, sourceRow: 2 }],
      classLinks: [],
    };
    expect(await ask({ operation: 'catalog' })).toEqual(refused);
    expect(await ask(list)).toEqual(refused);
    const traces = () =>
      query(`SELECT 'year' AS trace FROM gradebook.ano_letivo WHERE ano=2027
        UNION ALL SELECT 'scope' FROM gradebook.student_reconciliation_scope_v1 WHERE academic_year=2027
        UNION ALL SELECT 'revision' FROM student_portal.academic_revision WHERE academic_year=2027
        UNION ALL SELECT 'batch' FROM gradebook.student_report_batch_v1 WHERE academic_year=2027`);
    expect(await traces()).toEqual([]);
    // A year taken away leaves the Conciliação's row behind: the same answer.
    await query(
      'INSERT INTO gradebook.student_reconciliation_scope_v1(academic_year) VALUES(2027)',
    );
    expect(await ask({ operation: 'catalog' })).toEqual(refused);
    expect(await ask(list)).toEqual(refused);
    // As the Configurações opens it.
    await school.inYear(YEAR, `SELECT student_portal.open_school_year_v1(${YEAR}::smallint);`);
    expect(await ask({ operation: 'catalog' })).toMatchObject({ state: 'ready', classes: [] });
  });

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
    expect(
      await query('SELECT 1 FROM gradebook.student_report_batch_v1 WHERE academic_year=2027'),
    ).toEqual([]);
  });

  it('cria as turmas e os alunos, reconhece quem já estudava e não toca em 2026', async () => {
    const before = await year2026();
    const [aUid] = await uidOf('A', 2026);
    const [bUid] = await uidOf('B', 2026);
    const batch = preparedV1(await prepare(first));
    expect(batch).toMatchObject({
      batchState: 'preparing',
      counts: { rows: 5, linked: 2, newStudents: 2, pending: 1 },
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
        'SELECT codigo,nome,etapa,turno,sala FROM gradebook.turma WHERE ano=2027 ORDER BY codigo',
      ),
    ).toEqual([
      // In the room of 2026; the 8A changed shift, and there its room may be another class's.
      { codigo: '6A', nome: '6º ANO A', etapa: 6, turno: 'VESPERTINO', sala: 3 },
      { codigo: '8A', nome: '8º ANO A', etapa: 8, turno: 'MATUTINO', sala: null },
    ]);
    expect(await year2026()).toEqual(before);
    expect(await pendingNames()).toEqual(['F: birth_conflict']);
    expect(await read({ operation: 'pending-count' })).toMatchObject({ pending: 1 });
  });

  it('o mesmo relatório de novo não cria nem renumera ninguém, nem muda a sala escolhida', async () => {
    await query('UPDATE gradebook.turma SET sala=5 WHERE ano=2027 AND codigo=$1', ['6A']);
    const state = () =>
      query(`SELECT (SELECT count(*)::integer FROM gradebook.aluno) AS students,(SELECT count(*)::integer FROM gradebook.student_identity) AS people,
        (SELECT jsonb_agg(jsonb_build_array(v.turma_id,v.numero,v.aluno_id,v.xmin::text) ORDER BY v.turma_id,v.numero) FROM gradebook.vinculo v WHERE v.ano=2027) AS rolls`);
    const before = await state();
    expect(await report(first)).toEqual({ rows: 5, linked: 4, newStudents: 0, pending: 1 });
    expect(await state()).toEqual(before);
    expect(await query("SELECT sala FROM gradebook.turma WHERE ano=2027 AND codigo='6A'")).toEqual([
      { sala: 5 },
    ]);
  });

  it('uma decisão de 2026 depois de preparar o relatório pede para preparar de novo', async () => {
    const batch = preparedV1(await prepare([a]));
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
    const sql = school.portal;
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
      startsOn: null,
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
    await giveAccount(studentUid!);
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
    // The card of this year may be with somebody else: the account goes, and the audit says who did it.
    expect(await hasAccount(studentUid!)).toBe(false);
    expect(
      await query(
        `SELECT actor_id::text,actor_name,subject_name,scope_json->'academicYear' AS year
        FROM student_portal.audit_event WHERE kind='account-removed'`,
      ),
    ).toEqual([
      { actor_id: actor, actor_name: 'SYNTHETIC PERSON', subject_name: 'SYNTHETIC D', year: YEAR },
    ]);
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
    await giveAccount(studentUid!);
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
    expect(await hasAccount(studentUid!)).toBe(true);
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
    // Back in the class, the student is prepared again for the Portal.
    const [student] = await query('SELECT id FROM gradebook.aluno WHERE ano=$1 AND nome=$2', [
      YEAR,
      'SYNTHETIC AJ',
    ]);
    expect(await school.lastPublication(YEAR)).toEqual({
      cause: 'relation',
      academic: true,
      ids: [Number(student!.id)],
    });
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

  it('quem ficou "Somente no Smecel" em 2026 não entra sozinho; a decisão vale daí em diante', async () => {
    const s = row('S', '8A');
    const linesOfS = async () => (await rolls()).filter((line) => / S( |$)/u.test(line));
    // It waits in every list, until the school says who it is.
    for (let list = 1; list <= 2; list += 1) {
      await report([...everybody, s]);
      expect(await pendingNames()).toContain('S: no_match');
      expect(await linesOfS()).toEqual([]);
    }
    expect((await read({ operation: 'detail', sourceId: await sourceOf('S') })).candidates).toEqual(
      [],
    );
    await decide({ operation: 'new-student', sourceId: await sourceOf('S') });
    const enrolled = await linesOfS();
    expect(enrolled).toHaveLength(1);
    await report([...everybody, s]);
    expect(await linesOfS()).toEqual(enrolled);
    expect(await pendingNames('SYNTHETIC S')).toEqual(['S: reconciled']);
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

describe('reorganizar a chamada, em Cadastros', () => {
  const ask = (request: Record<string, unknown>) =>
    createRegistrationsServiceV1(school.database, actor).execute({
      contractVersion: 1,
      year: YEAR,
      ...request,
    });
  const preview = async () => {
    const read = await ask({ operation: 'reorganize-preview', classId: null });
    if (read.state !== 'ready' || read.operation !== 'reorganize-preview')
      throw new Error(read.state);
    return read;
  };

  it('só os números mudam: nota e troca de turma ficam, e o relatório seguinte não muda nada', async () => {
    // B leaves the school and AI goes to 8B, with the classes already started.
    const list = [
      ...everybody.filter((item) => item !== b && item !== i),
      { ...b, status: 'Transferido' },
      { ...i, ...inClass('8B') },
    ];
    await report(list);
    const before = await rolls();
    expect(before).toEqual([
      '6A 3 D',
      '6A 4 AJ',
      '6A 5 K',
      '6A 6 L',
      '8A 2 AI (6 8B)',
      '8A 3 B (4)',
      '8A 4 E',
      '8A 5 G',
      '8A 7 F',
      '8A 8 BA',
      '8A 9 A',
      '8A 10 H',
      '8A 11 S',
      '8B 1 P',
      '8B 2 Q',
      '8B 3 AI (7 8A)',
    ]);
    const grades = () =>
      query('SELECT instrumento_id,aluno_id,valor FROM gradebook.nota ORDER BY 1,2');
    const written = await grades();
    expect(await ask({ operation: 'classes' })).toMatchObject({ reorganizable: true });
    const { digest } = await preview();
    expect(await rolls()).toEqual(before);
    expect(await ask({ operation: 'reorganize', classId: null, digest })).toMatchObject({
      state: 'ready',
    });
    const after = await rolls();
    expect(after).toEqual([
      '6A 1 AJ',
      '6A 2 D',
      '6A 3 K',
      '6A 4 L',
      '8A 1 A',
      '8A 2 BA',
      '8A 3 E',
      '8A 4 F',
      '8A 5 G',
      '8A 6 H',
      '8A 7 S',
      '8A 8 AI (6 8B)',
      '8A 9 B (4)',
      '8B 1 AI (7 8A)',
      '8B 2 P',
      '8B 3 Q',
    ]);
    expect(await grades()).toEqual(written);
    expect((await preview()).classes).toEqual([]);
    await report(list);
    expect(await rolls()).toEqual(after);
  });
});

describe('no banco', () => {
  const enrol = async (letter: string, year = YEAR) => {
    const [studentUid] = await uidOf(letter, 2026);
    return school.database.query(
      'INSERT INTO gradebook.aluno(ano,nome,student_uid) VALUES($1,$2,$3::uuid)',
      [year, 'SYNTHETIC REUSED', studentUid!],
    );
  };
  const REFUSED = 'student-identity-reuse-requires-owner-restore';

  it('só um relatório preparado, para quem está nele e no ano dele, deixa matricular de novo', async () => {
    await expect(enrol('B')).rejects.toThrow(REFUSED);
    const { batchId } = preparedV1(await prepare(everybody.filter((item) => item !== a)));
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
    const batch = preparedV1(await prepare(everybody));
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
    await school.portal.unsafe('SELECT student_portal.cleanup_reconciliation_pending_v1(100)');
    expect(await left()).toEqual([{ state: 'expired', rows: 0 }]);
  });
});

describe('a lista do ano seguinte', () => {
  const NEXT = 2028;

  it('quem terminou o ano em "Não estuda aqui" e volta entra direto na turma', async () => {
    // AJ is a student; T, who came in 2027 with the INEP of somebody else, was never linked to one.
    await report([...everybody, row('T', '8A', { inep: person('C').inep })]);
    const studentUid = await uidOf('AJ');
    for (const sourceId of [(await linkedSourceOf('AJ')).id, await sourceOf('T')])
      expect(await mutate({ operation: 'smecel-only', sourceId, smecelOnly: true })).toMatchObject({
        state: 'committed',
      });
    await school.inYear(NEXT, `SELECT student_portal.open_school_year_v1(${NEXT}::smallint);`);
    const list = [
      row('J', '7A', { ...inClass('7A', NEXT), name: 'SYNTHETIC AJ' }),
      row('T', '9A', inClass('9A', NEXT)),
    ];
    expect(await report(list, NEXT)).toMatchObject({ linked: 1, newStudents: 1, pending: 0 });
    expect(await rolls(NEXT)).toEqual(['7A 1 AJ', '9A 1 T']);
    expect(await uidOf('AJ', NEXT)).toEqual(studentUid);
  });
});

describe('a lista do Coletor', () => {
  beforeAll(async () => {
    await school.drop();
    await openSchoolV1();
    await school.inYear(YEAR, `SELECT student_portal.open_school_year_v1(${YEAR}::smallint);`);
  }, 60_000);
  let previous: StudentReportPreviousV2 | null = null;
  /** What the Coletor sends every half hour, applied over the Conciliação itself. */
  const collected = async (rows: readonly ReportRowV1[]) => {
    const outcome = await applyStudentReportV2(
      service,
      {
        operation: 'student-report-collect',
        academicYear: YEAR,
        requestId: crypto.randomUUID(),
        fencingToken: 1,
        sourceVersion: `sha256:${'f'.repeat(64)}`,
        observedAt: new Date().toISOString(),
        rows: rows.map((item, index) => ({ ...item, sourceRow: index + 2 })),
      },
      new StudentReportPendingV2('h'.repeat(43), previous),
    );
    previous = { ...outcome, coreHash: null };
    return outcome;
  };

  it('espera quem falta conferir em 2026 e depois entra sozinha; repetida, não muda nada', async () => {
    // X came to the 2026 report after the Relação and nobody said who it is.
    const last = inClass('7A', 2026);
    const known = ['A', 'B', 'C', 'S'].map((letter) => row(letter, '7A', last));
    const batch = preparedV1(
      await prepare([...known, row('X', '7A', last)], 2026, [
        { ...last, gradebookClassId: 710001 },
      ]),
    );
    expect(await apply(batch, 2026)).toMatchObject({ state: 'committed' });
    const list = ['A', 'B', 'X'].map((letter) => row(letter, '8A'));
    const waiting = {
      outcome: 'awaiting_relation',
      notes: { differences: ['A lista de 2027 espera a Conciliação de 2026: 1 para conferir.'] },
    };
    expect(await collected(list)).toMatchObject({ ...waiting, changed: true });
    expect(await collected(list)).toMatchObject({ ...waiting, changed: false });
    expect(await rolls()).toEqual([]);
    const [item] = (await read({ operation: 'list', search: 'SYNTHETIC X' }, 2026)).items;
    const sourceId = item?.kind === 'external' ? item.sourceId : null;
    expect(
      await mutate({ operation: 'smecel-only', sourceId, smecelOnly: true }, 2026),
    ).toMatchObject({ state: 'committed' });
    expect(await collected(list)).toMatchObject({
      outcome: 'applied',
      notes: { counts: { rows: 3, linked: 2, newStudents: 0, pending: 1 } },
    });
    // A and B are who they were; X, who was only in the Smecel, waits for somebody to say.
    expect(await rolls()).toEqual(['8A 1 A', '8A 2 B']);
    for (const letter of ['A', 'B']) expect(await uidOf(letter)).toEqual(await uidOf(letter, 2026));
    // The Centro, still open in 2026, says who waits in the next year.
    expect(await read({ operation: 'pending-count' }, 2026)).toMatchObject({
      pending: 0,
      later: [{ academicYear: YEAR, pending: 1 }],
    });
    expect(await collected(list)).toMatchObject({ outcome: 'applied' });
    expect(await rolls()).toEqual(['8A 1 A', '8A 2 B']);
  });

  it('com a turma em dois turnos nada entra', async () => {
    const list = [
      row('A', '8A'),
      row('D', '9A'),
      row('E', '9A', inClass('9A', YEAR, 'VESPERTINO')),
    ];
    expect(await collected(list)).toMatchObject({
      outcome: 'review',
      notes: { invalid: [{ field: 'class', reason: 'turma em dois turnos.' }] },
    });
    expect(await rolls()).toEqual(['8A 1 A', '8A 2 B']);
  });
});

describe('"Não reprova" e Assistido, marcados pela escola', () => {
  const LAST = YEAR + 1;
  const mark = async (letter: string, value: 1 | 2 | null, year = YEAR) => {
    const [student] = await query('SELECT id FROM gradebook.aluno WHERE ano=$1 AND nome=$2', [
      year,
      `SYNTHETIC ${letter}`,
    ]);
    return createRegistrationsServiceV1(school.database, actor).execute({
      contractVersion: 1,
      operation: 'mark',
      year,
      studentId: Number(student!.id),
      mark: value,
    });
  };
  const marks = (year = YEAR) =>
    query(
      `SELECT replace(nome,'SYNTHETIC ','')||' '||marca_escola||CASE WHEN marca_escola_por IS NULL THEN '' ELSE ' marcado' END AS line
      FROM gradebook.aluno WHERE ano=$1 AND marca_escola IS NOT NULL ORDER BY 1`,
      [year],
    ).then((found) => found.map(({ line }) => line));
  const list = [a, b, d, e];

  beforeAll(async () => {
    await school.drop();
    await openSchoolV1();
    // In 2026 the Relação says it.
    await query('UPDATE gradebook.vinculo SET situacao=1 WHERE ano=2026 AND aluno_id=710001');
    await query('UPDATE gradebook.vinculo SET situacao=2 WHERE ano=2026 AND aluno_id=710002');
    await school.inYear(YEAR, `SELECT student_portal.open_school_year_v1(${YEAR}::smallint);`);
  }, 60_000);

  it('quem estava marcado em 2026 entra marcado em 2027', async () => {
    await report(list);
    expect(await rolls()).toEqual(['6A 1 D', '8A 1 A (1)', '8A 2 B (2)', '8A 3 E']);
    expect(await marks()).toEqual(['A 1', 'B 2']);
  });

  it('a lista seguinte, a troca de turma, a saída e a volta não apagam a marca', async () => {
    await firstSchoolDay('2000-01-02');
    expect(await mark('E', 1)).toMatchObject({ state: 'ready', operation: 'mark' });
    expect(await mark('A', null)).toMatchObject({ state: 'ready' });
    const marked = ['6A 1 D', '8A 1 A', '8A 2 B (2)', '8A 3 E (1)'];
    expect(await rolls()).toEqual(marked);
    await report(list);
    expect(await rolls()).toEqual(marked);
    const moved = { ...e, ...inClass('8B') };
    await report([a, { ...b, status: 'Transferido' }, d, moved]);
    expect(await rolls()).toEqual([
      '6A 1 D',
      '8A 1 A',
      '8A 2 B (4)',
      '8A 3 E (6 8B)',
      '8B 1 E (1)',
    ]);
    await report([a, b, d, moved]);
    expect(await rolls()).toEqual([
      '6A 1 D',
      '8A 1 A',
      '8A 2 B (2)',
      '8A 3 E (6 8B)',
      '8B 1 E (1)',
    ]);
    // Taken back, the change of class is there again.
    await mark('E', null);
    expect((await rolls()).at(-1)).toBe('8B 1 E (7 8A)');
    await mark('E', 1);
  });

  it('o ano seguinte começa com as marcas do anterior, e mudar um não muda o outro', async () => {
    await school.inYear(LAST, `SELECT student_portal.open_school_year_v1(${LAST}::smallint);`);
    await report(
      ['A', 'B', 'E'].map((letter) =>
        row(letter, '9A', { ...inClass('9A', LAST), ...(letter === 'B' ? { inep: null } : {}) }),
      ),
      LAST,
    );
    expect(await rolls(LAST)).toEqual(['9A 1 A', '9A 2 B (2)', '9A 3 E (1)']);
    expect(await marks(LAST)).toEqual(['B 2', 'E 1 marcado']);
    await mark('B', null, LAST);
    expect(await marks()).toEqual(['B 2', 'E 1 marcado']);
  });
});
