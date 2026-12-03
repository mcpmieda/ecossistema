import { readFileSync, readdirSync } from 'node:fs';
import postgres from 'postgres';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { applyCurrentGradebookSchemaV1 } from '../../../server/gradebook/recovery/current-gradebook-schema-v1';
import {
  createGradebookPostgresDatabaseFromSqlV1,
  type GradebookPostgresSqlV1,
} from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
import { StudentReconciliationServiceV1 } from '../../../server/student-identity/reconciliation/service-v1';
import { resolveReconciledSourcesV2 } from '../../../server/student-identity/reconciliation/resolve-source-batch-v2';
import { prepareReconciliationCredentialsV1 } from '../../../server/student-portal/birth-year/reconciliation-credentials-v1';
import { PortalCryptoV1 } from '../../../server/student-portal/crypto/crypto-v1';
import type { StudentPortalPostgresSqlV1 } from '../../../server/student-portal/persistence/postgres-persistence-v1';
import type {
  ReconciliationContextV1,
  ReconciliationResponseV1,
  ReportRowV1,
  ReportClassLinkV1,
} from '../../../shared/student-identity/reconciliation-v1';

const resolveOneSource = async (
  tx: Parameters<typeof resolveReconciledSourcesV2>[0],
  evidence: Parameters<typeof resolveReconciledSourcesV2>[1][number],
) => (await resolveReconciledSourcesV2(tx, [evidence]))[0]!;

const target = new URL(process.env.PORTAL_TEST_DATABASE_URL ?? 'http://invalid');
if (
  target.protocol !== 'postgres:' ||
  target.hostname !== '127.0.0.1' ||
  target.pathname !== '/portal705_test'
)
  throw new Error('Core tests require disposable local PostgreSQL');
const cluster = postgres(target.toString(), { max: 1, onnotice: () => undefined });
const databaseName = 'portal1269_core_' + crypto.randomUUID().replaceAll('-', '').slice(0, 12);
let owner: ReturnType<typeof postgres>,
  app: ReturnType<typeof postgres>,
  portal: ReturnType<typeof postgres>;
let service: StudentReconciliationServiceV1;
const actor = '11111111-1111-4111-8111-111111111111';
const cryptography = new PortalCryptoV1(
  new Map([[1, new Uint8Array(32).fill(17)]]),
  new Map([[1, new Uint8Array(32).fill(19)]]),
);
const exec = (sql: string) => owner.unsafe(sql, [], { prepare: false });
let firstUid: string;
beforeAll(async () => {
  await cluster.unsafe('CREATE DATABASE ' + databaseName);
  const url = new URL(target);
  url.pathname = '/' + databaseName;
  owner = postgres(url.toString(), { max: 1, onnotice: () => undefined });
  await applyCurrentGradebookSchemaV1(
    { unsafe: (sql, params = []) => owner.unsafe(sql, [...params] as never[], { prepare: false }) },
    process.cwd(),
  );
  for (const file of readdirSync('migrations/student-portal')
    .filter((f) => /^\d{4}_.*\.sql$/u.test(f) && Number(f.slice(0, 4)) <= 24)
    .sort()) {
    if (file.startsWith('0019_'))
      await exec('UPDATE student_portal.publication_control_v2 SET enabled=true');
    await exec(readFileSync('migrations/student-portal/' + file, 'utf8'));
  }
  await exec(
    readFileSync('migrations/gradebook-simplified/0015_student_reconciliation_v1.sql', 'utf8'),
  );
  await exec(
    readFileSync('migrations/student-portal/0025_reconciliation_credentials_v1.sql', 'utf8'),
  );
  await exec(
    readFileSync('migrations/gradebook-simplified/0018_smecel_only_source_v1.sql', 'utf8'),
  );
  await exec(`INSERT INTO gradebook.ano_letivo VALUES(2026,60000,2);
    INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno) VALUES(710001,2026,'7A','SYNTHETIC CLASS A',7,'MATUTINO'),(710002,2026,'7B','SYNTHETIC CLASS B',7,'MATUTINO');
    INSERT INTO gradebook.aluno(id,ano,nome) VALUES(710001,2026,'SYNTHETIC PERSON ALPHA'),(710002,2026,'SYNTHETIC PERSON BETA');
    INSERT INTO gradebook.vinculo(ano,turma_id,aluno_id,numero,situacao) VALUES(2026,710001,710001,1,NULL),(2026,710001,710002,2,NULL);`);
  firstUid = String(
    (await owner.unsafe('SELECT student_uid FROM gradebook.aluno WHERE id=710001'))[0]!.student_uid,
  );
  app = postgres(url.toString(), { max: 1, onnotice: () => undefined });
  await app.unsafe('SET ROLE gradebook_app');
  url.username = 'student_portal_app';
  portal = postgres(url.toString(), { max: 1, onnotice: () => undefined });
  service = new StudentReconciliationServiceV1(
    createGradebookPostgresDatabaseFromSqlV1(app as unknown as GradebookPostgresSqlV1),
    actor,
    'synthetic-cursor-key-only-'.repeat(3),
  );
}, 60000);
afterAll(async () => {
  await app?.end({ timeout: 2 });
  await portal?.end({ timeout: 2 });
  await owner?.end({ timeout: 2 });
  await cluster.unsafe('DROP DATABASE ' + databaseName);
  await cluster.end({ timeout: 2 });
});
const base = { contractVersion: 1 as const, academicYear: 2026 as const };
async function context(): Promise<ReconciliationContextV1> {
  const response = await service.execute({ ...base, operation: 'catalog' });
  expect(response.state).toBe('ready');
  if (response.state !== 'ready' || response.operation !== 'catalog')
    throw new Error('catalog missing');
  return response.context;
}
const row = (patch: Partial<ReportRowV1> = {}): ReportRowV1 => ({
  sourceRow: 2,
  name: 'SYNTHETIC PERSON ALPHA',
  birthDate: '2012-02-03',
  filiation1: 'SYNTHETIC GUARDIAN ALPHA',
  inep: '00001234',
  enrollmentHash: 'synthetic-hash-alpha',
  classLabel: '7A 2026 - MATUTINO',
  shift: 'MATUTINO',
  stageLabel: 'Ensino Fundamental de 9 anos - 7º Ano',
  status: 'CURSANDO',
  enrolledAt: null,
  transferredAt: null,
  ...patch,
});
const mapping: ReportClassLinkV1[] = [
  {
    classLabel: '7A 2026 - MATUTINO',
    shift: 'MATUTINO',
    stageLabel: 'Ensino Fundamental de 9 anos - 7º Ano',
    gradebookClassId: 710001,
    confirmRegular: false,
  },
];
async function request(rows: ReportRowV1[]) {
  const c = await context();
  return {
    ...base,
    operation: 'prepare' as const,
    generation: c.generation,
    expectedRevision: c.revision,
    idempotencyKey: crypto.randomUUID(),
    normalizationVersion: 1,
    sourceFormat: 'smecel-report-v1',
    date1904: false,
    sourceYear: 2026,
    confirmYear: true,
    sourceGeneratedAt: null,
    rows,
    classLinks: mapping,
  };
}
type Prepared = Extract<
  ReconciliationResponseV1,
  { state: 'ready'; operation: 'prepare' | 'activate-pending' }
>;
function prepared(r: ReconciliationResponseV1): Prepared {
  expect(r.state).toBe('ready');
  if (r.state !== 'ready' || (r.operation !== 'prepare' && r.operation !== 'activate-pending'))
    throw new Error('prepare missing');
  return r;
}
async function stage(p: Prepared) {
  return prepareReconciliationCredentialsV1(
    portal as unknown as StudentPortalPostgresSqlV1,
    cryptography,
    1,
    actor,
    {
      contractVersion: 1,
      batchId: p.batchId,
      generation: p.context.generation,
      expectedScopeRevision: p.context.revision,
    },
  );
}
const applyRequest = (p: Prepared) => ({
  ...base,
  operation: 'apply',
  generation: p.context.generation,
  expectedRevision: p.context.revision,
  idempotencyKey: crypto.randomUUID(),
  batchId: p.batchId,
  confirmDifferences: true,
});
/** What the last write published to the Portal: the cause and the academic ids (DES-022). */
async function lastPublication() {
  const [event] = await owner.unsafe(
    `SELECT cause,affects_academic,ARRAY(SELECT unnest(student_ids) ORDER BY 1) AS ids FROM student_portal.revision_event
     ORDER BY split_part(reset_version,':',2)::numeric DESC LIMIT 1`,
  );
  return {
    cause: event!.cause,
    academic: event!.affects_academic,
    ids: (event!.ids as number[]).map(Number),
  };
}
async function yearIds() {
  return (await owner.unsafe('SELECT id FROM gradebook.aluno WHERE ano=2026 ORDER BY id')).map(
    (r) => Number(r.id),
  );
}
async function count(table: string) {
  return Number(
    (await owner.unsafe('SELECT count(*)::integer AS n FROM gradebook.' + table))[0]!.n,
  );
}

it('validates every eligible birth before persisting any personal row or batch, ignoring excluded modalities', async () => {
  const input = await request([
    row({ birthDate: null }),
    row({ sourceRow: 3, name: 'SYNTHETIC PERSON BETA', birthDate: '2026-02-30' }),
    row({ sourceRow: 4, classLabel: 'MULTIFUNCIONAL MATUTINO', birthDate: null }),
    row({ sourceRow: 5, classLabel: 'SYNTHETIC UNKNOWN EXCLUDED', birthDate: null }),
  ]);
  input.classLinks = [
    ...mapping,
    {
      ...mapping[0]!,
      classLabel: 'SYNTHETIC UNKNOWN EXCLUDED',
      gradebookClassId: null,
    },
  ];
  const result = await service.execute(input);
  expect(result.state).toBe('validation-failed');
  if (result.state === 'validation-failed')
    expect(result.errors.map((e) => e.sourceRow)).toEqual([2, 3]);
  expect(await count('student_report_batch_v1')).toBe(0);
  expect(await count('student_report_pending_row_v1')).toBe(0);
});
it('rejects another academic year before discarding explicitly unlinked classes', async () => {
  const input = await request([
    row(),
    row({ sourceRow: 3, classLabel: '7B 2025 - MATUTINO', birthDate: null }),
  ]);
  input.classLinks = [
    ...mapping,
    { ...mapping[0]!, classLabel: '7B 2025 - MATUTINO', gradebookClassId: null },
  ];
  const before = await context();
  const batches = await count('student_report_batch_v1');
  const pending = await count('student_report_pending_row_v1');
  expect((await service.execute(input)).state).toBe('invalid-request');
  expect(await count('student_report_batch_v1')).toBe(batches);
  expect(await count('student_report_pending_row_v1')).toBe(pending);
  expect(await context()).toEqual(before);
});

it('still requires explicit regular confirmation and valid birth for linked unknown classes', async () => {
  const input = await request([row({ classLabel: 'SYNTHETIC UNKNOWN LINKED', birthDate: null })]);
  const withoutMapping = await service.execute(input);
  expect(withoutMapping).toMatchObject({
    state: 'validation-failed',
    errors: [{ field: 'class' }],
  });
  input.classLinks = [{ ...mapping[0]!, classLabel: 'SYNTHETIC UNKNOWN LINKED' }];
  const unconfirmed = await service.execute(input);
  expect(unconfirmed).toMatchObject({ state: 'validation-failed', errors: [{ field: 'class' }] });
  input.classLinks[0]!.confirmRegular = true;
  input.idempotencyKey = crypto.randomUUID();
  const confirmed = await service.execute(input);
  expect(confirmed).toMatchObject({ state: 'validation-failed', errors: [{ field: 'birthDate' }] });
  expect(await count('student_report_batch_v1')).toBe(0);
  expect(await count('student_report_pending_row_v1')).toBe(0);
});
it('activates linked people and external pending without accounts in one commit and safely retries receipts', async () => {
  const input = await request([
    row(),
    row({
      sourceRow: 3,
      name: 'SYNTHETIC OUTSIDE PERSON',
      enrollmentHash: 'synthetic-outside',
      inep: '0000999',
      classLabel: '7A  2026 - MATUTINO',
    }),
  ]);
  const p = prepared(await service.execute(input));
  expect(p.counts).toEqual({ rows: 2, linked: 1, pending: 1 });
  expect(await count('student_source_observation_v1')).toBe(0);
  expect(await stage(p)).toMatchObject({ state: 'ready', remainingCount: 0 });
  const apply = applyRequest(p);
  const result = await service.execute(apply);
  expect(result.state).toBe('committed');
  expect((await service.execute(apply)).state).toBe('committed');
  expect((await service.execute(input)).state).toBe('committed');
  expect(await count('student_source_observation_v1')).toBe(2);
  expect(await count('student_report_profile_v1')).toBe(1);
  expect(await owner.unsafe('SELECT 1 FROM student_portal.account')).toHaveLength(0);
  const list = await service.execute({ ...base, operation: 'list' });
  expect(list.state).toBe('ready');
  if (list.state === 'ready' && list.operation === 'list') {
    // The list shows pending rows only: the reconciled student leaves it, as the counter says.
    expect(list.items.filter((i) => i.kind === 'person')).toHaveLength(1);
    expect(list.items.some((i) => i.kind === 'person' && i.studentUid === firstUid)).toBe(false);
    expect(await service.execute({ ...base, operation: 'pending-count' })).toMatchObject({
      pending: list.items.length,
    });
    expect(list.items.find((i) => i.kind === 'external')).toMatchObject({
      sourceId: expect.any(String),
      name: 'SYNTHETIC OUTSIDE PERSON',
    });
  }
});
it('reordered identical content creates no extra observation or UID and accepts metadata-free content idempotency', async () => {
  const before = await count('student_source_observation_v1');
  const p = prepared(
    await service.execute(
      await request([
        row({ sourceRow: 3 }),
        row({
          sourceRow: 2,
          name: 'SYNTHETIC OUTSIDE PERSON',
          enrollmentHash: 'synthetic-outside',
          inep: '0000999',
          classLabel: '7A  2026 - MATUTINO',
        }),
      ]),
    ),
  );
  expect(p.differences).toEqual([]);
  await stage(p);
  const classVersions = () =>
    owner.unsafe('SELECT id,xmin::text AS xmin FROM gradebook.student_report_class_v1 ORDER BY id');
  const classesBefore = await classVersions();
  expect((await service.execute(applyRequest(p))).state).toBe('committed');
  expect(await count('student_source_observation_v1')).toBe(before);
  expect(await count('aluno')).toBe(2);
  // An unchanged class mapping is not rewritten, and each origin keeps its current observation.
  expect(await classVersions()).toEqual(classesBefore);
  const origins = await owner.unsafe(
    `SELECT o.id IS NOT NULL AS current FROM gradebook.student_source_record_v1 r
      LEFT JOIN gradebook.student_source_observation_v1 o ON o.id=r.current_observation_id AND o.source_id=r.id
      WHERE r.last_batch_id=$1::uuid`,
    [p.batchId],
  );
  expect(origins.map((row) => row.current)).toEqual([true, true]);
});
it('loads confirmed legacy birth through the private reader and blocks only a conflicting first association', async () => {
  const accountId = crypto.randomUUID();
  await exec(`INSERT INTO gradebook.aluno(id,ano,nome) VALUES(740000,2026,'SYNTHETIC LEGACY PERSON');
    INSERT INTO gradebook.vinculo(ano,turma_id,aluno_id,numero,situacao) VALUES(2026,710001,740000,3,NULL);`);
  await owner.unsafe(
    `INSERT INTO student_portal.account(id,academic_year,gradebook_student_id,auth_state,eligibility)
    VALUES($1,2026,740000,'pending-activation','eligible')`,
    [accountId],
  );
  await owner.unsafe(
    `INSERT INTO student_portal.account_access_data(account_id,birth_year,confirmation)
    VALUES($1,2012,'confirmed')`,
    [accountId],
  );
  const legacy = row({
    name: 'SYNTHETIC LEGACY PERSON',
    filiation1: 'SYNTHETIC LEGACY GUARDIAN',
    enrollmentHash: 'synthetic-legacy-first',
    inep: '00005555',
    birthDate: '2013-02-03',
  });
  const conflict = prepared(await service.execute(await request([legacy])));
  expect(conflict.counts).toEqual({ rows: 1, linked: 0, pending: 1 });
  expect(
    (
      await owner.unsafe(
        'SELECT pending_reason FROM gradebook.student_report_pending_row_v1 WHERE batch_id=$1',
        [conflict.batchId],
      )
    )[0]!.pending_reason,
  ).toBe('birth_conflict');
  expect(
    (
      await owner.unsafe(
        'SELECT birth_year FROM student_portal.account_access_data WHERE account_id=$1',
        [accountId],
      )
    )[0]!.birth_year,
  ).toBe(2012);
  const sameYear = prepared(
    await service.execute(await request([{ ...legacy, birthDate: '2012-02-03' }])),
  );
  expect(sameYear.counts).toEqual({ rows: 1, linked: 1, pending: 0 });
});
it('rejects stale preparation and payload reuse of an idempotency key without partial activation', async () => {
  const input = await request([row()]);
  const p = prepared(await service.execute(input));
  expect(
    (await service.execute({ ...input, rows: [row({ name: 'SYNTHETIC CHANGED' })] })).state,
  ).toBe('conflict');
  const c = await context();
  expect(
    (
      await service.execute({
        ...base,
        operation: 'name-source',
        generation: c.generation,
        expectedRevision: c.revision,
        idempotencyKey: crypto.randomUUID(),
        nameSource: 'relation',
      })
    ).state,
  ).toBe('committed');
  // The adopted name of every student may change.
  expect(await lastPublication()).toEqual({
    cause: 'relation',
    academic: true,
    ids: await yearIds(),
  });
  expect((await service.execute(applyRequest(p))).state).toBe('conflict');
  expect(await count('student_report_profile_v1')).toBe(1);
});
it('rolls back source, history, profile and the final receipt when activation fails, then retries same command', async () => {
  const p = prepared(await service.execute(await request([row({ birthDate: '2012-02-04' })])));
  await stage(p);
  const before = await count('student_source_observation_v1'),
    apply = applyRequest(p);
  await exec(`CREATE FUNCTION public.synthetic_profile_failure() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'synthetic-profile-failure'; END $$;
    CREATE TRIGGER synthetic_profile_failure BEFORE INSERT OR UPDATE ON gradebook.student_report_profile_v1 FOR EACH ROW EXECUTE FUNCTION public.synthetic_profile_failure();`);
  await expect(service.execute(apply)).rejects.toThrow('synthetic-profile-failure');
  expect(await count('student_source_observation_v1')).toBe(before);
  expect(
    (
      await owner.unsafe('SELECT state FROM gradebook.student_report_batch_v1 WHERE id=$1', [
        p.batchId,
      ])
    )[0]!.state,
  ).toBe(p.batchState);
  await exec(
    'DROP TRIGGER synthetic_profile_failure ON gradebook.student_report_profile_v1;DROP FUNCTION public.synthetic_profile_failure()',
  );
  expect((await service.execute(apply)).state).toBe('committed');
});
it('binds pagination cursors to actor/query/revision and stores no forbidden report fields', async () => {
  const first = await service.execute({ ...base, operation: 'list', limit: 1 });
  expect(first.state).toBe('ready');
  if (first.state !== 'ready' || first.operation !== 'list') return;
  expect(first.nextCursor).toBeTruthy();
  expect(
    (
      await service.execute({
        ...base,
        operation: 'list',
        limit: 1,
        cursor: first.nextCursor,
        search: 'different',
      })
    ).state,
  ).toBe('conflict');
  const input = await request([row()]);
  expect(
    (await service.execute({ ...input, rows: [{ ...row(), cpf: 'synthetic-forbidden' }] })).state,
  ).toBe('invalid-request');
});

async function mutate(command: Record<string, unknown>) {
  const c = await context();
  return service.execute({
    ...base,
    ...command,
    generation: c.generation,
    expectedRevision: c.revision,
    idempotencyKey: crypto.randomUUID(),
  });
}
it('records manual separation durably, recognizes changed hashes, requires explicit release and does not restore later corrections', async () => {
  const [external] = await owner.unsafe(
    `SELECT r.id FROM gradebook.student_source_record_v1 r JOIN gradebook.student_source_observation_v1 o ON o.id=r.current_observation_id WHERE o.name='SYNTHETIC OUTSIDE PERSON'`,
  );
  const beta = String(
    (await owner.unsafe('SELECT student_uid FROM gradebook.aluno WHERE id=710002'))[0]!.student_uid,
  );
  const p = prepared(
    await mutate({
      operation: 'resolve',
      action: 'associate',
      sourceId: external!.id,
      studentUid: beta,
      expectedLinkVersion: 0,
      revertsDecisionId: null,
    }),
  );
  await stage(p);
  expect((await service.execute(applyRequest(p))).state).toBe('committed');
  const [link] = await owner.unsafe(
    'SELECT version,decision_id FROM gradebook.student_source_link_v1 WHERE source_id=$1',
    [external!.id],
  );
  expect(
    (
      await mutate({
        operation: 'resolve',
        action: 'separate',
        sourceId: external!.id,
        studentUid: beta,
        expectedLinkVersion: Number(link!.version),
        revertsDecisionId: link!.decision_id,
      })
    ).state,
  ).toBe('committed');
  // Only the separated student's publication changes.
  expect(await lastPublication()).toEqual({ cause: 'relation', academic: true, ids: [710002] });
  const changed = prepared(
    await service.execute(
      await request([
        row({ birthDate: '2012-02-04' }),
        row({
          sourceRow: 3,
          name: 'SYNTHETIC OUTSIDE PERSON',
          enrollmentHash: 'synthetic-changed-hash',
          inep: '0000999',
        }),
      ]),
    ),
  );
  await stage(changed);
  expect((await service.execute(applyRequest(changed))).state).toBe('committed');
  expect(
    await owner.unsafe('SELECT 1 FROM gradebook.student_source_link_v1 WHERE source_id=$1', [
      external!.id,
    ]),
  ).toHaveLength(0);
  expect(
    (
      await mutate({
        operation: 'resolve',
        action: 'associate',
        sourceId: external!.id,
        studentUid: beta,
        expectedLinkVersion: 0,
        revertsDecisionId: null,
      })
    ).state,
  ).toBe('conflict');
  expect(
    (
      await mutate({
        operation: 'resolve',
        action: 'release',
        sourceId: external!.id,
        studentUid: beta,
        expectedLinkVersion: 0,
        revertsDecisionId: null,
      })
    ).state,
  ).toBe('committed');
  // A release only records the decision: nothing is published.
  expect(await lastPublication()).toEqual({ cause: 'audit-treatment', academic: false, ids: [] });
  const relink = prepared(
    await mutate({
      operation: 'resolve',
      action: 'associate',
      sourceId: external!.id,
      studentUid: beta,
      expectedLinkVersion: 0,
      revertsDecisionId: null,
    }),
  );
  await stage(relink);
  expect((await service.execute(applyRequest(relink))).state).toBe('committed');
  // An applied decision publishes its student only.
  expect(await lastPublication()).toEqual({ cause: 'relation', academic: true, ids: [710002] });
  const [alpha] = await owner.unsafe(
    'SELECT source_id,version,decision_id FROM gradebook.student_source_link_v1 WHERE student_uid=$1',
    [firstUid],
  );
  expect(
    (
      await mutate({
        operation: 'resolve',
        action: 'separate',
        sourceId: alpha!.source_id,
        studentUid: firstUid,
        expectedLinkVersion: Number(alpha!.version),
        revertsDecisionId: alpha!.decision_id,
      })
    ).state,
  ).toBe('conflict');
  expect(
    await owner.unsafe('SELECT 1 FROM gradebook.student_source_link_v1 WHERE student_uid=$1', [
      firstUid,
    ]),
  ).toHaveLength(1);
});
it('resolves historical source evidence only to one central UID and marks affected class links for explicit review', async () => {
  const db = createGradebookPostgresDatabaseFromSqlV1(app as unknown as GradebookPostgresSqlV1);
  const evidence = {
    academicYear: 2026 as const,
    sourceSnapshotRef: 'synthetic-snapshot',
    sourceRecordRef: 'synthetic-record',
    name: 'SYNTHETIC PERSON ALPHA',
    classLabel: '7A 2026 - MATUTINO',
  };
  const resolved = await db.transaction((tx) =>
    resolveOneSource(tx, {
      ...evidence,
      name: 'synthetic person alpha',
      classLabel: '7a 2026 - matutino',
    }),
  );
  expect(resolved).toMatchObject({ state: 'resolved', studentUid: firstUid });
  const [reportClass] = await owner.unsafe(
    'SELECT id FROM gradebook.student_report_class_v1 LIMIT 1',
  );
  expect(
    (
      await mutate({
        operation: 'class-link',
        reportClassId: reportClass!.id,
        gradebookClassId: 710002,
      })
    ).state,
  ).toBe('committed');
  // The students linked through that report class (their birth confirmation goes back to review).
  const linked = await owner.unsafe(
    `SELECT DISTINCT a.id FROM gradebook.student_source_link_v1 l
     JOIN gradebook.student_source_record_v1 r ON r.id=l.source_id
     JOIN gradebook.student_source_observation_v1 o ON o.id=r.current_observation_id
     JOIN gradebook.aluno a ON a.ano=l.academic_year AND a.student_uid=l.student_uid
     WHERE o.report_class_id=$1 ORDER BY a.id`,
    [reportClass!.id],
  );
  expect(await lastPublication()).toEqual({
    cause: 'relation',
    academic: true,
    ids: linked.map((r) => Number(r.id)),
  });
  expect(linked.map((r) => Number(r.id))).toContain(710001);
  expect(linked.length).toBeLessThan((await yearIds()).length);
  const list = await service.execute({ ...base, operation: 'list' });
  if (list.state !== 'ready' || list.operation !== 'list') throw new Error('list missing');
  expect(list.items.find((i) => i.kind === 'person' && i.studentUid === firstUid)).toMatchObject({
    reconciliation: 'review-required',
  });
  expect((await db.transaction((tx) => resolveOneSource(tx, evidence))).state).toBe('ambiguous');
  const [link] = await owner.unsafe(
    'SELECT source_id,version FROM gradebook.student_source_link_v1 WHERE student_uid=$1',
    [firstUid],
  );
  expect(
    (
      await mutate({
        operation: 'resolve',
        action: 'confirm',
        sourceId: link!.source_id,
        studentUid: firstUid,
        expectedLinkVersion: Number(link!.version),
        revertsDecisionId: null,
      })
    ).state,
  ).toBe('committed');
  expect(await lastPublication()).toEqual({ cause: 'relation', academic: true, ids: [710001] });
  expect((await db.transaction((tx) => resolveOneSource(tx, evidence))).state).toBe('resolved');
});

it('uses bounded SQL for a synthetic school-size batch and the normalized lookup index', async () => {
  const size = 512;
  await exec(`INSERT INTO gradebook.aluno(id,ano,nome) SELECT 720000+n,2026,'SYNTHETIC LOAD PERSON '||n FROM generate_series(1,${size}) n;
    INSERT INTO gradebook.vinculo(ano,turma_id,aluno_id,numero,situacao) SELECT 2026,710001,720000+n,100+n,NULL FROM generate_series(1,${size}) n;`);
  const db = createGradebookPostgresDatabaseFromSqlV1(app as unknown as GradebookPostgresSqlV1);
  let statements = 0;
  const measured = new StudentReconciliationServiceV1(
    {
      ...db,
      transaction: (operation) =>
        db.transaction((tx) =>
          operation(
            new Proxy(tx, {
              get(target, key) {
                const member = Reflect.get(target, key);
                return typeof member === 'function'
                  ? (...args: unknown[]) => {
                      statements++;
                      return Reflect.apply(member, target, args);
                    }
                  : member;
              },
            }),
          ),
        ),
    },
    actor,
    'synthetic-cursor-key-only-'.repeat(3),
  );
  const input = await request(
    Array.from({ length: size }, (_, n) =>
      row({
        sourceRow: n + 2,
        name: `SYNTHETIC LOAD PERSON ${n + 1}`,
        enrollmentHash: `synthetic-load-${n + 1}`,
        inep: String(9000000 + n),
        filiation1: null,
        classLabel: '7C 2026 - MATUTINO',
      }),
    ),
  );
  input.classLinks = [{ ...mapping[0]!, classLabel: '7C 2026 - MATUTINO' }];
  const p = prepared(await measured.execute(input));
  expect(p.counts.linked).toBe(size);
  await stage(p);
  expect((await measured.execute(applyRequest(p))).state).toBe('committed');
  expect(statements).toBeLessThan(70);
  await exec('ANALYZE gradebook.student_source_observation_v1');
  const explain = await owner.unsafe(
    `EXPLAIN (ANALYZE,BUFFERS,FORMAT JSON) SELECT id FROM gradebook.student_source_observation_v1 WHERE academic_year=2026 AND name_key='SYNTHETIC LOAD PERSON 257'`,
  );
  const plan = JSON.stringify(explain[0]!['QUERY PLAN']);
  expect(plan).toMatch(/Index (?:Only )?Scan|Bitmap Index Scan/u);
});

it('requires an explicit whole observation for conflicting N-to-one profiles and retains an unchanged choice', async () => {
  await exec(`INSERT INTO gradebook.aluno(id,ano,nome) VALUES(730001,2026,'SYNTHETIC MULTI ORIGIN PERSON');
    INSERT INTO gradebook.vinculo(ano,turma_id,aluno_id,numero,situacao) VALUES(2026,710001,730001,900,NULL);`);
  const [student] = await owner.unsafe('SELECT student_uid FROM gradebook.aluno WHERE id=730001');
  const uid = String(student!.student_uid);
  const original = [
    row({
      name: 'SYNTHETIC MULTI ORIGIN PERSON',
      enrollmentHash: 'synthetic-multi-a',
      classLabel: '7D 2026 - MATUTINO',
      inep: '7000001',
      filiation1: 'SYNTHETIC GUARDIAN MULTI',
    }),
    row({
      sourceRow: 3,
      name: 'SYNTHETIC MULTI ORIGIN PERSON',
      enrollmentHash: 'synthetic-multi-b',
      classLabel: '7D 2026 - MATUTINO',
      inep: '7000001',
      filiation1: 'SYNTHETIC GUARDIAN MULTI',
    }),
  ];
  async function importRows(rows: ReportRowV1[]) {
    const input = await request(rows);
    input.classLinks = [{ ...mapping[0]!, classLabel: '7D 2026 - MATUTINO' }];
    const p = prepared(await service.execute(input));
    await stage(p);
    expect((await service.execute(applyRequest(p))).state).toBe('committed');
  }
  await importRows(original);
  const [before] = await owner.unsafe(
    'SELECT observation_id FROM gradebook.student_report_profile_v1 WHERE student_uid=$1',
    [uid],
  );
  const changed = [original[0]!, { ...original[1]!, inep: '7000002', filiation1: null }];
  await importRows(changed);
  const list = await service.execute({
    ...base,
    operation: 'list',
    search: 'SYNTHETIC MULTI ORIGIN PERSON',
  });
  if (list.state !== 'ready' || list.operation !== 'list') throw new Error('list missing');
  expect(list.items.find((item) => item.kind === 'person')).toMatchObject({
    reconciliation: 'review-required',
  });
  const [pending] = await owner.unsafe(
    'SELECT observation_id,review_required FROM gradebook.student_report_profile_v1 WHERE student_uid=$1',
    [uid],
  );
  expect(pending).toMatchObject({ observation_id: before!.observation_id, review_required: true });
  const detail = await service.execute({ ...base, operation: 'detail', studentUid: uid });
  if (detail.state !== 'ready' || detail.operation !== 'detail') throw new Error('detail missing');
  const target = detail.sources.find((source) => source.inep === '7000002')!;
  const p = prepared(
    await mutate({
      operation: 'select-observation',
      studentUid: uid,
      observationId: target.observationId,
    }),
  );
  await stage(p);
  expect((await service.execute(applyRequest(p))).state).toBe('committed');
  await importRows([...changed].reverse());
  const [selected] = await owner.unsafe(
    `SELECT p.observation_id,p.review_required,o.inep,o.filiation1 FROM gradebook.student_report_profile_v1 p
    JOIN gradebook.student_source_observation_v1 o ON o.id=p.observation_id WHERE p.student_uid=$1`,
    [uid],
  );
  expect(selected).toMatchObject({
    observation_id: target.observationId,
    review_required: false,
    inep: '7000002',
    filiation1: null,
  });
});

it.each([
  {
    studentId: 740001,
    number: 901,
    name: 'SYNTHETIC CLOSED CONFLICT',
    birthDate: '2013-02-03',
    linked: 0,
  },
  {
    studentId: 740002,
    number: 902,
    name: 'SYNTHETIC CLOSED SAME YEAR',
    birthDate: '2012-02-03',
    linked: 1,
  },
])(
  'retains closed-account birth evidence for $birthDate without changing account or PIN',
  async (scenario) => {
    const accountId = crypto.randomUUID();
    const verifier = await cryptography.deriveVerifier('2012', 1);
    await owner.unsafe('INSERT INTO gradebook.aluno(id,ano,nome) VALUES($1,2026,$2)', [
      scenario.studentId,
      scenario.name,
    ]);
    await owner.unsafe(
      'INSERT INTO gradebook.vinculo(ano,turma_id,aluno_id,numero,situacao) VALUES(2026,710001,$1,$2,NULL)',
      [scenario.studentId, scenario.number],
    );
    await owner.unsafe(
      `INSERT INTO student_portal.account(id,academic_year,gradebook_student_id,auth_state,eligibility)
    VALUES($1,2026,$2,'pending-activation','eligible')`,
      [accountId, scenario.studentId],
    );
    await owner.unsafe(
      `INSERT INTO student_portal.account_access_data(account_id,birth_year,confirmation)
    VALUES($1,2012,'confirmed')`,
      [accountId],
    );
    await owner.unsafe(
      `INSERT INTO student_portal.password_credential(account_id,pin_verifier)
    VALUES($1,$2::text::jsonb)`,
      [accountId, JSON.stringify(verifier)],
    );
    await owner.unsafe(
      `INSERT INTO student_portal.link_closure(account_id,academic_year,gradebook_student_id,closed_at,version)
    VALUES($1,2026,$2,clock_timestamp(),1)`,
      [accountId, scenario.studentId],
    );
    await owner.unsafe(
      `UPDATE student_portal.account SET gradebook_student_id=NULL,eligibility='unlinked',
    closed_at=clock_timestamp(),version=version+1,security_version=security_version+1 WHERE id=$1`,
      [accountId],
    );
    const snapshot = () =>
      owner.unsafe(
        `SELECT a.id,a.student_uid,a.gradebook_student_id,a.eligibility,a.auth_state,a.closed_at::text,
      a.version,a.pin_version,a.security_version,c.pin_verifier,c.password_verifier,
      d.birth_year,d.confirmation,d.version AS birth_version
      FROM student_portal.account a JOIN student_portal.password_credential c ON c.account_id=a.id
      JOIN student_portal.account_access_data d ON d.account_id=a.id WHERE a.id=$1`,
        [accountId],
      );
    const before = await snapshot();
    const legacy = row({
      name: scenario.name,
      filiation1: `${scenario.name} GUARDIAN`,
      enrollmentHash: `synthetic-closed-legacy-${scenario.studentId}`,
      inep: String(scenario.studentId),
      birthDate: scenario.birthDate,
      classLabel: '7E 2026 - MATUTINO',
    });
    const input = await request([legacy]);
    input.classLinks = [{ ...mapping[0]!, classLabel: '7E 2026 - MATUTINO' }];
    const p = prepared(await service.execute(input));
    expect(p.counts).toEqual({ rows: 1, linked: scenario.linked, pending: 1 - scenario.linked });
    if (scenario.linked === 0) {
      expect(
        (
          await owner.unsafe(
            'SELECT pending_reason FROM gradebook.student_report_pending_row_v1 WHERE batch_id=$1',
            [p.batchId],
          )
        )[0]!.pending_reason,
      ).toBe('birth_conflict');
    }
    expect(await stage(p)).toMatchObject({ state: 'ready', remainingCount: 0 });
    expect((await service.execute(applyRequest(p))).state).toBe('committed');
    const profiles = await owner.unsafe(
      'SELECT student_uid FROM gradebook.student_report_profile_v1 WHERE student_uid=$1',
      [before[0]!.student_uid],
    );
    expect(profiles).toHaveLength(scenario.linked);
    if (scenario.linked === 1) expect(profiles[0]!.student_uid).toBe(before[0]!.student_uid);
    expect(await snapshot()).toEqual(before);
  },
);

it.each([
  { studentId: 760001, number: 951, kind: 'swapped', reverse: false },
  { studentId: 760002, number: 952, kind: 'swapped', reverse: true },
  { studentId: 760003, number: 953, kind: 'reused', reverse: false },
  { studentId: 760004, number: 954, kind: 'reused', reverse: true },
])(
  'keeps a rejected person unlinked through prepare/apply with $kind hashes, reverse $reverse',
  async (scenario) => {
    const accountId = crypto.randomUUID();
    const prefix = `SYNTHETIC HASH CASE ${scenario.studentId}`;
    await owner.unsafe('INSERT INTO gradebook.aluno(id,ano,nome) VALUES($1,2026,$2)', [
      scenario.studentId,
      `${prefix} A`,
    ]);
    await owner.unsafe(
      'INSERT INTO gradebook.vinculo(ano,turma_id,aluno_id,numero,situacao) VALUES(2026,710001,$1,$2,NULL)',
      [scenario.studentId, scenario.number],
    );
    await owner.unsafe(
      `INSERT INTO student_portal.account(id,academic_year,gradebook_student_id,auth_state,eligibility)
    VALUES($1,2026,$2,'pending-activation','eligible')`,
      [accountId, scenario.studentId],
    );
    await owner.unsafe(
      `INSERT INTO student_portal.account_access_data(account_id,birth_year,confirmation)
    VALUES($1,2011,'confirmed')`,
      [accountId],
    );
    await owner.unsafe(
      'INSERT INTO student_portal.password_credential(account_id,pin_verifier) VALUES($1,$2::text::jsonb)',
      [accountId, JSON.stringify(await cryptography.deriveVerifier('2011', 1))],
    );
    const [account] = await owner.unsafe(
      'SELECT student_uid FROM student_portal.account WHERE id=$1',
      [accountId],
    );
    const uid = String(account!.student_uid);
    const original = [
      row({
        name: `${prefix} A`,
        birthDate: '2011-03-04',
        filiation1: `${prefix} GUARDIAN`,
        inep: `${scenario.studentId}1`,
        enrollmentHash: `${prefix}-a`,
        classLabel: '7F 2026 - MATUTINO',
      }),
      row({
        sourceRow: 3,
        name: `${prefix} B`,
        birthDate: '2011-03-04',
        filiation1: `${prefix} GUARDIAN`,
        inep: `${scenario.studentId}2`,
        enrollmentHash: `${prefix}-b`,
        classLabel: '7F 2026 - MATUTINO',
      }),
    ];
    const prepareRows = async (rows: ReportRowV1[]) => {
      const input = await request(scenario.reverse ? [...rows].reverse() : rows);
      input.classLinks = [{ ...mapping[0]!, classLabel: original[0]!.classLabel }];
      return prepared(await service.execute(input));
    };
    const first = await prepareRows(original);
    expect(first.counts).toEqual({ rows: 2, linked: 1, pending: 1 });
    await stage(first);
    expect((await service.execute(applyRequest(first))).state).toBe('committed');
    const [rejected] = await owner.unsafe(
      `SELECT r.id FROM gradebook.student_source_record_v1 r
    JOIN gradebook.student_source_observation_v1 o ON o.id=r.current_observation_id WHERE o.name=$1`,
      [`${prefix} B`],
    );
    expect(
      (
        await mutate({
          operation: 'resolve',
          action: 'reject',
          sourceId: rejected!.id,
          studentUid: uid,
          expectedLinkVersion: 0,
          revertsDecisionId: null,
        })
      ).state,
    ).toBe('committed');
    const snapshot = () =>
      owner.unsafe(
        `SELECT to_jsonb(p) AS profile,to_jsonb(a) AS account,to_jsonb(c) AS credential,
    to_jsonb(l) AS link,to_jsonb(v) AS enrollment
    FROM student_portal.account a JOIN student_portal.password_credential c ON c.account_id=a.id
    JOIN gradebook.student_report_profile_v1 p ON p.student_uid=a.student_uid
    JOIN gradebook.student_source_link_v1 l ON l.source_id=p.source_id
    JOIN gradebook.vinculo v ON v.aluno_id=a.gradebook_student_id WHERE a.id=$1`,
        [accountId],
      );
    const rejectionSnapshot = () =>
      owner.unsafe(
        "SELECT * FROM gradebook.student_reconciliation_decision_v1 WHERE source_id=$1 AND action='reject'",
        [rejected!.id],
      );
    const before = await snapshot();
    const rejectionBefore = await rejectionSnapshot();
    expect(before).toHaveLength(1);
    expect(rejectionBefore).toHaveLength(1);
    const identities = await count('student_identity');
    const changed = [
      {
        ...original[0]!,
        enrollmentHash:
          scenario.kind === 'swapped' ? original[1]!.enrollmentHash : `${prefix}-new-a`,
      },
      { ...original[1]!, enrollmentHash: original[0]!.enrollmentHash },
    ];
    // Repeating the accepted report must not erase the rejection or turn its pending origins into a link.
    for (let attempt = 0; attempt < 2; attempt++) {
      const p = await prepareRows(changed);
      expect(p.counts).toEqual({ rows: 2, linked: 0, pending: 2 });
      const [pending] = await owner.unsafe(
        'SELECT target_uid,pending_reason FROM gradebook.student_report_pending_row_v1 WHERE batch_id=$1 AND name=$2',
        [p.batchId, `${prefix} B`],
      );
      expect(pending).toMatchObject({ target_uid: null, pending_reason: 'rejected' });
      expect(await stage(p)).toMatchObject({ state: 'ready', remainingCount: 0 });
      expect((await service.execute(applyRequest(p))).state).toBe('committed');
      expect(await snapshot()).toEqual(before);
      expect(await rejectionSnapshot()).toEqual(rejectionBefore);
      expect(await count('student_identity')).toBe(identities);
      expect(
        await owner.unsafe(
          `SELECT l.student_uid FROM gradebook.student_source_link_v1 l
      JOIN gradebook.student_source_record_v1 r ON r.id=l.source_id
      JOIN gradebook.student_source_observation_v1 o ON o.id=r.current_observation_id WHERE o.name=$1`,
          [`${prefix} B`],
        ),
      ).toHaveLength(0);
    }
    expect(
      (
        await mutate({
          operation: 'resolve',
          action: 'associate',
          sourceId: rejected!.id,
          studentUid: uid,
          expectedLinkVersion: 0,
          revertsDecisionId: null,
        })
      ).state,
    ).toBe('conflict');
  },
);

it.each([false, true])(
  'retains both settled twins through prepare/apply and new hashes, reverse %s',
  async (reverse) => {
    const studentId = reverse ? 761003 : 761001;
    const number = reverse ? 973 : 971;
    const prefix = `SYNTHETIC SETTLED TWINS ${studentId}`;
    await owner.unsafe('INSERT INTO gradebook.aluno(id,ano,nome) VALUES($1,2026,$2),($3,2026,$4)', [
      studentId,
      `${prefix} A`,
      studentId + 1,
      `${prefix} B`,
    ]);
    await owner.unsafe(
      'INSERT INTO gradebook.vinculo(ano,turma_id,aluno_id,numero,situacao) VALUES(2026,710001,$1,$2,NULL),(2026,710001,$3,$4,NULL)',
      [studentId, number, studentId + 1, number + 1],
    );
    const original = [
      row({
        name: `${prefix} A`,
        birthDate: '2011-04-05',
        filiation1: `${prefix} GUARDIAN`,
        inep: `${studentId}1`,
        enrollmentHash: `${prefix}-a`,
        classLabel: '7G 2026 - MATUTINO',
      }),
      row({
        sourceRow: 3,
        name: `${prefix} B`,
        birthDate: '2011-04-05',
        filiation1: `${prefix} GUARDIAN`,
        inep: `${studentId}2`,
        enrollmentHash: `${prefix}-b`,
        classLabel: '7G 2026 - MATUTINO',
      }),
    ];
    const prepareRows = async (rows: ReportRowV1[]) => {
      const input = await request(reverse ? [...rows].reverse() : rows);
      input.classLinks = [{ ...mapping[0]!, classLabel: original[0]!.classLabel }];
      return prepared(await service.execute(input));
    };
    const first = await prepareRows(original);
    expect(first.counts).toEqual({ rows: 2, linked: 2, pending: 0 });
    await stage(first);
    expect((await service.execute(applyRequest(first))).state).toBe('committed');
    const links = await owner.unsafe(
      `SELECT l.source_id,l.student_uid,l.version FROM gradebook.student_source_link_v1 l
    JOIN gradebook.aluno a ON a.student_uid=l.student_uid WHERE a.id IN($1,$2) ORDER BY a.id`,
      [studentId, studentId + 1],
    );
    expect(links).toHaveLength(2);
    for (const [index, link] of links.entries()) {
      expect(
        (
          await mutate({
            operation: 'resolve',
            action: 'reject',
            sourceId: link.source_id,
            studentUid: links[1 - index]!.student_uid,
            expectedLinkVersion: Number(link.version),
            revertsDecisionId: null,
          })
        ).state,
      ).toBe('committed');
    }
    for (const rows of [
      original,
      original.map((entry) => ({ ...entry, enrollmentHash: `${entry.enrollmentHash}-new` })),
    ]) {
      const p = await prepareRows(rows);
      expect(p.counts).toEqual({ rows: 2, linked: 2, pending: 0 });
      const pending = await owner.unsafe(
        'SELECT target_source_id,target_uid,target_rule FROM gradebook.student_report_pending_row_v1 WHERE batch_id=$1 ORDER BY source_row',
        [p.batchId],
      );
      expect(pending).toEqual(
        links.map((link) => ({
          target_source_id: link.source_id,
          target_uid: link.student_uid,
          target_rule: 'continuity',
        })),
      );
      await stage(p);
      expect((await service.execute(applyRequest(p))).state).toBe('committed');
      expect(
        await owner.unsafe(
          `SELECT l.source_id,l.student_uid,l.version FROM gradebook.student_source_link_v1 l
      JOIN gradebook.aluno a ON a.student_uid=l.student_uid WHERE a.id IN($1,$2) ORDER BY a.id`,
          [studentId, studentId + 1],
        ),
      ).toEqual(links);
    }
    expect(
      await owner.unsafe(
        "SELECT id FROM gradebook.student_reconciliation_decision_v1 WHERE source_id IN($1,$2) AND action='reject'",
        [links[0]!.source_id, links[1]!.source_id],
      ),
    ).toHaveLength(2);
  },
);

it('compares a changed report with the current one only and never offers a student without a class', async () => {
  await exec(`INSERT INTO gradebook.aluno(id,ano,nome) VALUES(750001,2026,'SYNTHETIC WITHOUT CLASS'),(750002,2026,'SYNTHETIC CLASS B PERSON');
    INSERT INTO gradebook.vinculo(ano,turma_id,aluno_id,numero,situacao) VALUES(2026,710002,750002,961,NULL);`);
  const classLabel = '7Z 2026 - MATUTINO';
  const people = [
    row({
      name: 'SYNTHETIC REPORT ONLY X',
      enrollmentHash: 'synthetic-x',
      inep: '7500001',
      classLabel,
    }),
    row({
      sourceRow: 3,
      name: 'SYNTHETIC REPORT ONLY Y',
      enrollmentHash: 'synthetic-y',
      inep: '7500002',
      classLabel,
    }),
  ];
  async function report(rows: ReportRowV1[], generatedAt: string) {
    const input = await request(rows);
    input.classLinks = [{ ...mapping[0]!, classLabel }];
    return prepared(await service.execute({ ...input, sourceGeneratedAt: generatedAt }));
  }
  async function apply(p: Prepared) {
    await stage(p);
    expect((await service.execute(applyRequest(p))).state).toBe('committed');
  }
  await apply(await report(people, '2026-02-01T10:00:00Z'));
  const withoutY = await report([people[0]!], '2026-02-02T10:00:00Z');
  expect(withoutY.differences).toEqual(['1 origem(ns) não encontrada(s) no relatório.']);
  await apply(withoutY);
  // Y left in the previous report: a later change of X alone has nothing to confer.
  const changed = await report(
    [{ ...people[0]!, birthDate: '2012-02-05' }],
    '2026-02-03T10:00:00Z',
  );
  expect(changed.differences).toEqual([]);
  expect(changed.batchState).toBe('preparing');
  await apply(changed);

  // A report class without a class in the Relação offers nobody, never the students without one.
  const [reportClass] = await owner.unsafe(
    `SELECT id FROM gradebook.student_report_class_v1 WHERE label=$1`,
    [classLabel],
  );
  expect(
    (
      await mutate({
        operation: 'class-link',
        reportClassId: reportClass!.id,
        gradebookClassId: null,
      })
    ).state,
  ).toBe('committed');
  // No student is linked through it: nothing is published.
  expect(await lastPublication()).toEqual({ cause: 'audit-treatment', academic: false, ids: [] });
  const [source] = await owner.unsafe(
    `SELECT r.id FROM gradebook.student_source_record_v1 r JOIN gradebook.student_source_observation_v1 o ON o.id=r.current_observation_id
     WHERE o.name='SYNTHETIC REPORT ONLY X'`,
  );
  const external = await service.execute({ ...base, operation: 'detail', sourceId: source!.id });
  if (external.state !== 'ready' || external.operation !== 'detail') throw new Error('detail');
  expect(external.candidates).toEqual([]);
  // A student asked for is its own candidate, with its class.
  for (const [id, name, classLabel] of [
    [750001, 'SYNTHETIC WITHOUT CLASS', ''],
    [750002, 'SYNTHETIC CLASS B PERSON', '7B'],
  ] as const) {
    const [student] = await owner.unsafe(
      'SELECT student_uid::text FROM gradebook.aluno WHERE id=$1',
      [id],
    );
    const person = await service.execute({
      ...base,
      operation: 'detail',
      studentUid: student!.student_uid,
    });
    if (person.state !== 'ready' || person.operation !== 'detail') throw new Error('detail');
    expect(person.candidates).toEqual([{ studentUid: student!.student_uid, name, classLabel }]);
  }
});
