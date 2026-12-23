import { afterAll, beforeAll, expect, it } from 'vitest';
import { executeSchoolYearV1 } from '../../../server/gradebook/application/settings/school-years-v1';
import type {
  ReconciliationContextV1,
  ReconciliationPrepareV1,
  ReportRowV1,
} from '../../../shared/student-identity/reconciliation-v1';
import {
  applyRequestV1,
  preparedV1,
  RECONCILIATION_ACTOR_V1,
  reconciliationSchoolV1,
  type ReconciliationSchoolV1,
} from './reconciliation-support-v1';

const base = { contractVersion: 1 as const, academicYear: 2026 as const };
const declaredDate = '2026-01-02T00:00:00.000Z';
let pendingFirst: ReconciliationSchoolV1, relationFirst: ReconciliationSchoolV1;
beforeAll(async () => {
  pendingFirst = await reconciliationSchoolV1();
  relationFirst = await reconciliationSchoolV1();
}, 60_000);
afterAll(async () => {
  await pendingFirst?.drop();
  await relationFirst?.drop();
});

const reportRow = (patch: Partial<ReportRowV1> = {}): ReportRowV1 => ({
  sourceRow: 2,
  name: 'SYNTHETIC PENDING ALPHA',
  birthDate: '2012-02-03',
  filiation1: 'SYNTHETIC GUARDIAN ALPHA',
  inep: '00007101',
  enrollmentHash: 'synthetic-pending-alpha',
  classLabel: '7A 2026 - MATUTINO',
  shift: 'MATUTINO',
  stageLabel: 'Ensino Fundamental de 9 anos - 7º Ano',
  status: 'CURSANDO',
  enrolledAt: null,
  transferredAt: null,
  ...patch,
});
const reportRows = () => [
  reportRow(),
  reportRow({
    sourceRow: 3,
    name: 'SYNTHETIC EXTERNAL BETA',
    inep: '00007102',
    filiation1: 'SYNTHETIC GUARDIAN BETA',
    enrollmentHash: 'synthetic-pending-beta',
  }),
];
const mapping = [
  {
    classLabel: '7A 2026 - MATUTINO',
    shift: 'MATUTINO',
    stageLabel: 'Ensino Fundamental de 9 anos - 7º Ano',
    gradebookClassId: 730001,
    confirmRegular: false,
  },
];
async function catalog(f: ReconciliationSchoolV1) {
  const r = await f.service.execute({ ...base, operation: 'catalog' });
  if (r.state !== 'ready' || r.operation !== 'catalog')
    throw new Error('synthetic-catalog-missing');
  return r;
}
async function list(f: ReconciliationSchoolV1) {
  const r = await f.service.execute({ ...base, operation: 'list' });
  if (r.state !== 'ready' || r.operation !== 'list') throw new Error('synthetic-list-missing');
  return r;
}
// The count of the side column and the list follow the same pending rule.
async function expectPendingCount(f: ReconciliationSchoolV1) {
  const rows = (await list(f)).items.length;
  expect(await f.service.execute({ ...base, operation: 'pending-count' })).toEqual({
    contractVersion: 1,
    state: 'ready',
    operation: 'pending-count',
    pending: rows,
  });
  return rows;
}
async function prepareInput(
  f: ReconciliationSchoolV1,
  rows = reportRows(),
  sourceGeneratedAt: string | null = declaredDate,
): Promise<ReconciliationPrepareV1> {
  const { context } = await catalog(f);
  return {
    ...base,
    operation: 'prepare',
    generation: context.generation,
    expectedRevision: context.revision,
    idempotencyKey: crypto.randomUUID(),
    normalizationVersion: 1,
    sourceFormat: 'smecel-report-v1',
    date1904: false,
    sourceYear: 2026,
    confirmYear: true,
    sourceGeneratedAt,
    rows,
    classLinks: context.relationAvailable ? mapping : [],
  };
}
const mutation = (context: ReconciliationContextV1) => ({
  ...base,
  generation: context.generation,
  expectedRevision: context.revision,
  idempotencyKey: crypto.randomUUID(),
});
async function insertRelation(f: ReconciliationSchoolV1) {
  await f.inYear(
    2026,
    `INSERT INTO gradebook.ano_letivo(ano,minimo_aprovacao,max_componentes_conselho) VALUES(2026,60000,2);
    INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES(730001,2026,'7A','SYNTHETIC PENDING CLASS',7,'MATUTINO');
    INSERT INTO gradebook.aluno(id,ano,nome) VALUES(730001,2026,'SYNTHETIC PENDING ALPHA');
    INSERT INTO gradebook.vinculo(ano,turma_id,aluno_id,numero) VALUES(2026,730001,730001,1);
    SELECT student_portal.record_gradebook_change_v1(gen_random_uuid(),2026::smallint,
      'relation',true,ARRAY[730001],statement_timestamp());`,
  );
  return String(
    (await f.owner.unsafe('SELECT student_uid FROM gradebook.aluno WHERE id=730001'))[0]!
      .student_uid,
  );
}
/** The every-minute cleanup, as the Portal's Worker runs it. */
const cleanUp = async (f: ReconciliationSchoolV1, limit = 100) =>
  Number(
    (
      await f.portal.unsafe('SELECT student_portal.cleanup_reconciliation_pending_v1($1) AS n', [
        limit,
      ])
    )[0]!.n,
  );
async function currentFacts(f: ReconciliationSchoolV1) {
  return Array.from(
    await f.owner.unsafe(`SELECT o.name,o.birth_date::text,o.enrollment_hash,c.class_key,
    l.student_uid IS NOT NULL AS linked,COALESCE(p.observation_id=o.id,false) AS selected
    FROM gradebook.student_source_record_v1 r JOIN gradebook.student_source_observation_v1 o ON o.id=r.current_observation_id
    JOIN gradebook.student_report_class_v1 c ON c.id=o.report_class_id
    LEFT JOIN gradebook.student_source_link_v1 l ON l.source_id=r.id AND l.academic_year=r.academic_year
    LEFT JOIN gradebook.student_report_profile_v1 p ON p.student_uid=l.student_uid AND p.academic_year=l.academic_year
    ORDER BY o.name`),
  );
}

it('warns after 27 days, hides expired pre-Relação data and cleans it at 30 days without creating identities', async () => {
  const input = await prepareInput(pendingFirst);
  const p = preparedV1(await pendingFirst.service.execute(input));
  expect(p.batchState).toBe('awaiting_relation');
  expect(p.counts).toEqual({ rows: 2, linked: 0, pending: 2 });
  const [ttl] = await pendingFirst.owner.unsafe(
    `SELECT extract(epoch FROM expires_at-received_at)/86400 AS days
    FROM gradebook.student_report_batch_v1 WHERE id=$1`,
    [p.batchId],
  );
  expect(Number(ttl!.days)).toBeGreaterThan(29.99);
  expect(Number(ttl!.days)).toBeLessThanOrEqual(30);
  await pendingFirst.owner.unsafe(
    `UPDATE gradebook.student_report_batch_v1
    SET received_at=clock_timestamp()-interval '26 days 23 hours',expires_at=clock_timestamp()+interval '3 days 1 hour'
    WHERE id=$1`,
    [p.batchId],
  );
  expect(
    (await list(pendingFirst)).items.every((item) => item.kind === 'external' && !item.warning),
  ).toBe(true);
  await pendingFirst.owner.unsafe(
    `UPDATE gradebook.student_report_batch_v1
    SET received_at=clock_timestamp()-interval '27 days 1 second',expires_at=clock_timestamp()+interval '3 days'-interval '1 second'
    WHERE id=$1`,
    [p.batchId],
  );
  const warned = await list(pendingFirst);
  expect(warned.items).toHaveLength(2);
  expect(
    warned.items.every(
      (item) => item.kind === 'external' && item.warning && item.sourceId === null,
    ),
  ).toBe(true);
  await pendingFirst.owner.unsafe(
    `UPDATE gradebook.student_report_batch_v1
    SET received_at=clock_timestamp()-interval '30 days 1 second',expires_at=clock_timestamp()-interval '1 second'
    WHERE id=$1`,
    [p.batchId],
  );
  expect((await list(pendingFirst)).items).toEqual([]);
  expect((await catalog(pendingFirst)).reportClasses).toEqual([]);
  expect(await pendingFirst.service.execute(input)).toMatchObject({ state: 'expired' });
  const before = (await catalog(pendingFirst)).context;
  expect(await cleanUp(pendingFirst)).toBe(1);
  expect((await catalog(pendingFirst)).context.revision).toBeGreaterThan(before.revision);
  expect(
    (
      await pendingFirst.owner.unsafe(
        'SELECT state,class_links FROM gradebook.student_report_batch_v1 WHERE id=$1',
        [p.batchId],
      )
    )[0],
  ).toMatchObject({ state: 'expired', class_links: [] });
  for (const table of [
    'student_report_pending_row_v1',
    'student_source_observation_v1',
    'student_report_profile_v1',
    'student_identity',
    'aluno',
  ])
    expect(await pendingFirst.owner.unsafe('SELECT 1 FROM gradebook.' + table)).toHaveLength(0);
  expect(await pendingFirst.owner.unsafe('SELECT 1 FROM student_portal.account')).toHaveLength(0);
});

it('a report waiting for a year nobody opened leaves with "Excluir ano", and its generation with it', async () => {
  const f = pendingFirst;
  const { context } = preparedV1(await f.service.execute(await prepareInput(f)));
  const run = async (input: object) =>
    (
      await executeSchoolYearV1(
        f.database,
        { id: RECONCILIATION_ACTOR_V1, name: null },
        { contractVersion: 1, year: 2026, ...input },
      )
    ).response;
  const removal = async () => {
    const response = await run({ operation: 'preview-removal' });
    if (response.state !== 'ready' || response.operation !== 'preview-removal')
      throw new Error(response.state);
    const { previewRevision, confirmationPhrase } = response;
    expect(response.counts).toMatchObject({ academicYear: 0, students: 0 });
    expect(response.counts.reconciliation).toBeGreaterThan(0);
    return {
      operation: 'remove',
      previewRevision,
      confirmationPhrase,
      understandsIrreversible: true,
    };
  };
  const old = await removal();
  // Another report after the preview: what was shown is no longer what would go.
  preparedV1(await f.service.execute(await prepareInput(f)));
  expect(await run(old)).toMatchObject({ state: 'preview-changed' });
  expect(await run(await removal())).toMatchObject({ state: 'ready', operation: 'remove' });
  expect((await catalog(f)).context.generation).not.toBe(context.generation);
  expect((await list(f)).items).toEqual([]);
  expect(await run({ operation: 'preview-removal' })).toMatchObject({ state: 'not-found' });
});

let pendingOrderFacts: Awaited<ReturnType<typeof currentFacts>> = [];
it('receives a report before the Relação, activates its mapped batch atomically and replays the activation receipt', async () => {
  const input = await prepareInput(pendingFirst);
  const p = preparedV1(await pendingFirst.service.execute(input));
  expect(p.context.relationAvailable).toBe(false);
  const available = await catalog(pendingFirst);
  expect(available.classes).toEqual([]);
  expect(available.reportClasses).toEqual([
    expect.objectContaining({ classId: null, label: mapping[0]!.classLabel }),
  ]);
  const external = (await list(pendingFirst)).items;
  expect(external).toHaveLength(2);
  expect(
    external.every(
      (item) => item.kind === 'external' && item.sourceId === null && item.batchId === p.batchId,
    ),
  ).toBe(true);
  expect(await expectPendingCount(pendingFirst)).toBe(2);
  expect(await pendingFirst.owner.unsafe('SELECT 1 FROM gradebook.aluno')).toHaveLength(0);
  const studentUid = await insertRelation(pendingFirst);
  const c = (await catalog(pendingFirst)).context;
  expect(c.relationAvailable).toBe(true);
  const activate = {
    ...mutation(c),
    operation: 'activate-pending',
    batchId: p.batchId,
    classLinks: mapping,
  };
  const activated = preparedV1(await pendingFirst.service.execute(activate));
  expect(activated.batchId).not.toBe(p.batchId);
  expect(activated.counts).toEqual({ rows: 2, linked: 1, pending: 1 });
  expect(preparedV1(await pendingFirst.service.execute(activate)).batchId).toBe(activated.batchId);
  expect(
    await pendingFirst.owner.unsafe('SELECT 1 FROM gradebook.student_source_observation_v1'),
  ).toHaveLength(0);
  const command = applyRequestV1(activated, { confirmDifferences: false });
  expect(await pendingFirst.service.execute(command)).toMatchObject({ state: 'committed' });
  expect(await pendingFirst.service.execute(command)).toMatchObject({ state: 'committed' });
  expect(await pendingFirst.service.execute(activate)).toMatchObject({
    state: 'committed',
    operationId: activated.batchId,
  });
  expect(
    await pendingFirst.owner.unsafe('SELECT 1 FROM gradebook.student_report_pending_row_v1'),
  ).toHaveLength(0);
  expect(
    await pendingFirst.owner.unsafe('SELECT 1 FROM gradebook.student_source_observation_v1'),
  ).toHaveLength(2);
  const people = (await list(pendingFirst)).items;
  // Reconciled, the student leaves the list of pending rows; the external row stays.
  expect(people.some((item) => item.kind === 'person' && item.studentUid === studentUid)).toBe(
    false,
  );
  expect(people.filter((item) => item.kind === 'external')).toHaveLength(1);
  expect(await expectPendingCount(pendingFirst)).toBe(1);
  expect(await pendingFirst.owner.unsafe('SELECT 1 FROM student_portal.account')).toHaveLength(0);
  pendingOrderFacts = await currentFacts(pendingFirst);
});

it('produces equivalent reconciled facts when the Relação arrives before the same report', async () => {
  await insertRelation(relationFirst);
  const p = preparedV1(await relationFirst.service.execute(await prepareInput(relationFirst)));
  expect(p.counts).toEqual({ rows: 2, linked: 1, pending: 1 });
  expect(
    await relationFirst.service.execute(applyRequestV1(p, { confirmDifferences: false })),
  ).toMatchObject({ state: 'committed' });
  expect(pendingOrderFacts).toHaveLength(2);
  expect(await currentFacts(relationFirst)).toEqual(pendingOrderFacts);
  expect(await relationFirst.owner.unsafe('SELECT 1 FROM student_portal.account')).toHaveLength(0);
});

it.each(['older', 'unknown'] as const)(
  'requires confirmation for changed content with %s source metadata',
  async (kind) => {
    const rows = reportRows();
    rows[0] = reportRow({ enrollmentHash: 'synthetic-pending-' + kind });
    const before = await currentFacts(pendingFirst);
    const p = preparedV1(
      await pendingFirst.service.execute(
        await prepareInput(
          pendingFirst,
          rows,
          kind === 'older' ? '2026-01-01T00:00:00.000Z' : null,
        ),
      ),
    );
    expect(p.batchState).toBe('review_required');
    expect(p.differences).toContain(
      kind === 'older'
        ? 'Relatório anterior ao vigente. Confira as alterações.'
        : 'Data do relatório não confirmada. Confira as alterações.',
    );
    const command = applyRequestV1(p, { confirmDifferences: false });
    expect(await pendingFirst.service.execute(command)).toMatchObject({ state: 'conflict' });
    expect(await currentFacts(pendingFirst)).toEqual(before);
    expect(
      await pendingFirst.service.execute({ ...command, confirmDifferences: true }),
    ).toMatchObject({ state: 'committed' });
    expect(
      await pendingFirst.service.execute({ ...command, confirmDifferences: true }),
    ).toMatchObject({ state: 'committed' });
    expect(await pendingFirst.owner.unsafe('SELECT 1 FROM student_portal.account')).toHaveLength(0);
  },
);

it('keeps a report row "Somente no Smecel" out of the pending view until the Relação has the student', async () => {
  const f = relationFirst;
  const beta = (await list(f)).items.find((item) => item.kind === 'external');
  if (beta?.kind !== 'external' || !beta.sourceId) throw new Error('synthetic-external-missing');
  const mark = async (smecelOnly: boolean) =>
    f.service.execute({
      ...mutation((await catalog(f)).context),
      operation: 'smecel-only',
      sourceId: beta.sourceId!,
      smecelOnly,
    });
  expect(await expectPendingCount(f)).toBe(1);
  expect(await mark(true)).toMatchObject({ state: 'committed' });
  expect(await mark(true)).toMatchObject({ state: 'conflict' });
  expect(
    (await list(f)).items.some(
      (item) => item.kind === 'external' && item.sourceId === beta.sourceId,
    ),
  ).toBe(false);
  expect(await expectPendingCount(f)).toBe(0);
  expect(await mark(false)).toMatchObject({ state: 'committed' });
  expect(await expectPendingCount(f)).toBe(1);
  expect(await mark(true)).toMatchObject({ state: 'committed' });
  // The student enters the Relação: the next report links the row as usual and clears the mark.
  await f.inYear(
    2026,
    `INSERT INTO gradebook.aluno(id,ano,nome) VALUES(730002,2026,'SYNTHETIC EXTERNAL BETA');
    INSERT INTO gradebook.vinculo(ano,turma_id,aluno_id,numero) VALUES(2026,730001,730002,2);
    SELECT student_portal.record_gradebook_change_v1(gen_random_uuid(),2026::smallint,
      'relation',true,ARRAY[730001],statement_timestamp());`,
  );
  const p = preparedV1(await f.service.execute(await prepareInput(f)));
  expect(p.counts).toEqual({ rows: 2, linked: 2, pending: 0 });
  expect(await f.service.execute(applyRequestV1(p))).toMatchObject({ state: 'committed' });
  expect((await list(f)).items.filter((item) => item.kind === 'external')).toEqual([]);
  expect(
    await f.owner.unsafe('SELECT 1 FROM gradebook.student_source_record_v1 WHERE smecel_only'),
  ).toHaveLength(0);
});

it('settles a record without a class nor an account; with an account it stays', async () => {
  const f = relationFirst;
  await f.exec(
    `INSERT INTO gradebook.aluno(id,ano,nome) VALUES(730009,2026,'SYNTHETIC REPEATED RECORD')`,
  );
  const listed = async () =>
    (await list(f)).items.find(
      (item) => item.kind === 'person' && item.name === 'SYNTHETIC REPEATED RECORD',
    );
  expect(await listed()).toBeUndefined();
  const settled = await expectPendingCount(f);
  await f.exec(`INSERT INTO student_portal.account(id,student_uid,auth_state)
    SELECT student_uid,student_uid,'pending-activation' FROM gradebook.aluno WHERE id=730009`);
  expect(await listed()).toMatchObject({ classId: null, reconciliation: 'without-report' });
  expect(await expectPendingCount(f)).toBe(settled + 1);
});

/** A report prepared and never applied, whose time is over. */
async function expiredBatch(f: ReconciliationSchoolV1) {
  const { batchId } = preparedV1(await f.service.execute(await prepareInput(f)));
  await f.owner.unsafe(
    "UPDATE gradebook.student_report_batch_v1 SET expires_at=clock_timestamp()-interval '1 second' WHERE id=$1",
    [batchId],
  );
  return batchId;
}
const batchOf = async (f: ReconciliationSchoolV1, id: string) => ({
  ...(
    await f.owner.unsafe(
      `SELECT state,(SELECT count(*)::integer FROM gradebook.student_report_pending_row_v1 WHERE batch_id=b.id) AS rows
      FROM gradebook.student_report_batch_v1 b WHERE id=$1`,
      [id],
    )
  )[0],
});

it('expires only what was not applied, so many at a time, and keeps what was', async () => {
  const f = relationFirst;
  const before = await currentFacts(f);
  const expired = [await expiredBatch(f), await expiredBatch(f)];
  expect(await cleanUp(f, 1)).toBe(1);
  expect(await batchOf(f, expired[0]!)).toEqual({ state: 'expired', rows: 0 });
  expect(await batchOf(f, expired[1]!)).toMatchObject({ rows: 2 });
  expect(await cleanUp(f)).toBe(1);
  expect(await batchOf(f, expired[1]!)).toEqual({ state: 'expired', rows: 0 });
  expect(await currentFacts(f)).toEqual(before);
});

it('runs the cleanup without the year lock when nothing expired, and with it otherwise', async () => {
  const f = relationFirst;
  // An ADM writer holds the 2026 year lock (owner request of 09/11/2026).
  const held = <T>(run: () => Promise<T>) =>
    f.owner.begin(async (tx) => {
      await tx.unsafe('SELECT pg_advisory_xact_lock(613,2026)');
      return run();
    });
  await f.portal.unsafe("SET lock_timeout='300ms'");
  expect(await held(() => cleanUp(f))).toBe(0);
  const expired = await expiredBatch(f);
  await expect(held(() => cleanUp(f))).rejects.toMatchObject({ code: '55P03' });
  expect(await cleanUp(f)).toBe(1);
  expect(await batchOf(f, expired)).toEqual({ state: 'expired', rows: 0 });
});
