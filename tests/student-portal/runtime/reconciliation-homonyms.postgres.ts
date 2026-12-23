import { afterAll, beforeAll, expect, it } from 'vitest';
import type {
  ReconciliationContextV1,
  ReportRowV1,
} from '../../../shared/student-identity/reconciliation-v1';
import {
  applyRequestV1,
  preparedV1,
  reconciliationSchoolV1,
  type PreparedV1,
  type ReconciliationSchoolV1,
} from './reconciliation-support-v1';

let school: ReconciliationSchoolV1;
let owner: ReconciliationSchoolV1['owner'];
let service: ReconciliationSchoolV1['service'];
beforeAll(async () => {
  school = await reconciliationSchoolV1();
  ({ owner, service } = school);
  await school.exec(`INSERT INTO gradebook.ano_letivo(ano,minimo_aprovacao,max_componentes_conselho) VALUES(2026,60000,2);
    INSERT INTO gradebook.turma(id,ano,codigo,nome,etapa,turno)
    VALUES(710901,2026,'7H','SYNTHETIC HOMONYM CLASS',7,'MATUTINO');`);
}, 60_000);
afterAll(() => school?.drop());
const base = { contractVersion: 1 as const, academicYear: 2026 as const };
async function context(): Promise<ReconciliationContextV1> {
  const result = await service.execute({ ...base, operation: 'catalog' });
  if (result.state !== 'ready' || result.operation !== 'catalog')
    throw new Error('catalog missing');
  return result.context;
}
async function prepare(rows: ReportRowV1[], reverse: boolean): Promise<PreparedV1> {
  const c = await context();
  return preparedV1(
    await service.execute({
      ...base,
      operation: 'prepare',
      generation: c.generation,
      expectedRevision: c.revision,
      idempotencyKey: crypto.randomUUID(),
      normalizationVersion: 1,
      sourceFormat: 'smecel-report-v1',
      date1904: false,
      sourceYear: 2026,
      confirmYear: true,
      sourceGeneratedAt: new Date(Date.now() - 60000).toISOString(),
      rows: reverse ? [...rows].reverse() : rows,
      classLinks: [
        {
          classLabel: '7H 2026 - MATUTINO',
          shift: 'MATUTINO',
          stageLabel: 'Ensino Fundamental de 9 anos - 7º Ano',
          gradebookClassId: 710901,
          confirmRegular: false,
        },
      ],
    }),
  );
}
async function apply(p: PreparedV1) {
  expect((await service.execute(applyRequestV1(p))).state).toBe('committed');
}
const cases = [
  { kind: 'swapped', reverse: false, difference: 'both' },
  { kind: 'swapped', reverse: true, difference: 'both' },
  { kind: 'reused', reverse: false, difference: 'both' },
  { kind: 'reused', reverse: true, difference: 'both' },
  { kind: 'historical', reverse: false, difference: 'both' },
  { kind: 'historical', reverse: true, difference: 'both' },
  { kind: 'swapped', reverse: false, difference: 'inep' },
  { kind: 'swapped', reverse: true, difference: 'filiation' },
  { kind: 'reused', reverse: false, difference: 'empty' },
].map((scenario, index) => ({ ...scenario, studentId: 770100 + index, number: 100 + index }));

it.each(cases)(
  'preserves both origins and the profile for $kind/$difference hashes, reverse $reverse',
  async (scenario) => {
    const prefix = `SYNTHETIC HOMONYM ${scenario.studentId}`;
    await owner.unsafe('INSERT INTO gradebook.aluno(id,ano,nome) VALUES($1,2026,$2)', [
      scenario.studentId,
      prefix,
    ]);
    await owner.unsafe(
      'INSERT INTO gradebook.vinculo(ano,turma_id,aluno_id,numero,situacao) VALUES(2026,710901,$1,$2,NULL)',
      [scenario.studentId, scenario.number],
    );
    const [student] = await owner.unsafe('SELECT student_uid FROM gradebook.aluno WHERE id=$1', [
      scenario.studentId,
    ]);
    const uid = String(student!.student_uid);
    const a: ReportRowV1 = {
      sourceRow: 2,
      name: prefix,
      birthDate: '2011-03-04',
      filiation1: `${prefix} GUARDIAN A`,
      inep: `${scenario.studentId}1`,
      enrollmentHash: `${prefix}-a`,
      classLabel: '7H 2026 - MATUTINO',
      shift: 'MATUTINO',
      stageLabel: 'Ensino Fundamental de 9 anos - 7º Ano',
      status: 'CURSANDO',
      enrolledAt: null,
      transferredAt: null,
    };
    let b: ReportRowV1 = {
      ...a,
      sourceRow: 3,
      name: `${prefix} OUTSIDE`,
      enrollmentHash: `${prefix}-b`,
      inep: scenario.difference === 'filiation' ? a.inep : `${scenario.studentId}2`,
      filiation1: scenario.difference === 'inep' ? a.filiation1 : `${prefix} GUARDIAN B`,
    };
    const first = await prepare([a, b], scenario.reverse);
    expect(first.counts).toEqual({ rows: 2, linked: 1, pending: 1 });
    await apply(first);
    const [rejected] = await owner.unsafe(
      `SELECT r.id FROM gradebook.student_source_record_v1 r
    JOIN gradebook.student_source_observation_v1 o ON o.id=r.current_observation_id WHERE o.enrollment_hash=$1`,
      [b.enrollmentHash],
    );
    const c = await context();
    expect(
      (
        await service.execute({
          ...base,
          operation: 'resolve',
          action: 'reject',
          generation: c.generation,
          expectedRevision: c.revision,
          idempotencyKey: crypto.randomUUID(),
          sourceId: rejected!.id,
          studentUid: uid,
          expectedLinkVersion: 0,
          revertsDecisionId: null,
        })
      ).state,
    ).toBe('committed');
    // Establish the reported homonym through the real pending-source path, not a fabricated link.
    b = { ...b, name: prefix };
    const homonyms = await prepare([a, b], scenario.reverse);
    expect(homonyms.counts).toEqual({ rows: 2, linked: 1, pending: 1 });
    await apply(homonyms);
    if (scenario.kind === 'historical') {
      await apply(
        await prepare(
          [
            { ...a, enrollmentHash: `${prefix}-current-a` },
            { ...b, name: `${prefix} RENAMED OUTSIDE` },
          ],
          scenario.reverse,
        ),
      );
    }
    const snapshot = () =>
      owner.unsafe(
        `SELECT to_jsonb(p) AS profile,to_jsonb(l) AS link,
    to_jsonb(r) AS source,to_jsonb(o) AS observation,to_jsonb(v) AS enrollment
    FROM gradebook.student_report_profile_v1 p
    JOIN gradebook.student_source_link_v1 l ON l.source_id=p.source_id
    JOIN gradebook.student_source_record_v1 r ON r.id=p.source_id
    JOIN gradebook.student_source_observation_v1 o ON o.id=r.current_observation_id
    JOIN gradebook.vinculo v ON v.aluno_id=$2 WHERE p.student_uid=$1`,
        [uid, scenario.studentId],
      );
    const rejectedSnapshot = () =>
      owner.unsafe(
        `SELECT to_jsonb(r) AS source,to_jsonb(o) AS observation,to_jsonb(d) AS decision
    FROM gradebook.student_source_record_v1 r
    JOIN gradebook.student_source_observation_v1 o ON o.id=r.current_observation_id
    JOIN gradebook.student_reconciliation_decision_v1 d ON d.source_id=r.id AND d.action='reject'
    WHERE r.id=$1`,
        [rejected!.id],
      );
    const before = await snapshot();
    const rejectedBefore = await rejectedSnapshot();
    expect(before).toHaveLength(1);
    expect(rejectedBefore).toHaveLength(1);
    const changed = [
      { ...a, enrollmentHash: scenario.kind === 'swapped' ? b.enrollmentHash : `${prefix}-new-a` },
      {
        ...b,
        enrollmentHash: a.enrollmentHash,
        ...(scenario.difference === 'empty' ? { inep: null, filiation1: null } : {}),
      },
    ];
    for (let attempt = 0; attempt < 2; attempt++) {
      const p = await prepare(changed, scenario.reverse);
      expect(p.counts).toEqual({ rows: 2, linked: 0, pending: 2 });
      const pending = await owner.unsafe(
        `SELECT target_source_id,target_uid,pending_reason,selected_profile
      FROM gradebook.student_report_pending_row_v1 WHERE batch_id=$1 ORDER BY source_row`,
        [p.batchId],
      );
      expect(pending).toHaveLength(2);
      expect(pending[1]).toMatchObject({
        target_uid: null,
        pending_reason: 'rejected',
        selected_profile: false,
      });
      expect(pending.every((entry) => entry.target_source_id !== rejected!.id)).toBe(true);
      await apply(p);
      expect(await snapshot()).toEqual(before);
      expect(await rejectedSnapshot()).toEqual(rejectedBefore);
      expect(
        await owner.unsafe(`SELECT 1 FROM gradebook.student_source_link_v1 WHERE source_id=$1`, [
          rejected!.id,
        ]),
      ).toHaveLength(0);
    }
  },
);
