// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { applyStudentReportV2 } from '../../server/attendance/student-report-v2';
import {
  StudentReportPendingV2,
  type StudentReportPreviousV2,
} from '../../server/attendance/service-v2';
import {
  frequencyRequestV2,
  type FrequencyStudentReportV2,
} from '../../shared/attendance-contracts/frequency-v2';
import { STUDENT_REPORT_PROFILE_SYNTHETIC_V2 } from './synthetic-fixture-v2';
import type {
  ReconciliationRequestV1,
  ReconciliationResponseV1,
} from '../../shared/student-identity/reconciliation-v1';

const context = {
  generation: '70000000-0000-4000-8000-000000000001',
  revision: 4,
  nameSource: 'relation' as const,
  relationAvailable: true,
};
const row = (sourceRow: number, fields: Record<string, unknown> = {}) => ({
  sourceRow,
  name: `ALUNA SINTETICA ${sourceRow}`,
  birthDate: 41640,
  filiation1: null,
  inep: null,
  enrollmentHash: `hash-${sourceRow}`,
  classLabel: '6A 2026 - MATUTINO',
  shift: 'MATUTINO',
  stageLabel: 'ENSINO FUNDAMENTAL DE 9 ANOS - 6º ANO',
  status: 'MATRICULADO',
  enrolledAt: 46023,
  transferredAt: null,
  ...fields,
});
const input = (rows = [row(2), row(3)]) =>
  ({
    operation: 'student-report-collect',
    academicYear: 2026,
    requestId: '80000000-0000-4000-8000-000000000001',
    fencingToken: 1,
    sourceVersion: `sha256:${'f'.repeat(64)}`,
    observedAt: '2026-01-10T12:00:00Z',
    rows,
  }) as FrequencyStudentReportV2;
const catalog: ReconciliationResponseV1 = {
  contractVersion: 1,
  state: 'ready',
  operation: 'catalog',
  context,
  classes: [{ id: 101, label: '6A', stage: 6 }],
  reportClasses: [
    {
      id: 'c1',
      label: '6A 2026 - MATUTINO',
      shift: 'MATUTINO',
      stageLabel: 'ENSINO FUNDAMENTAL DE 9 ANOS - 6º ANO',
      classId: 101,
      reviewRequired: false,
    },
  ],
};
const prepared = (fields: Record<string, unknown> = {}) =>
  ({
    contractVersion: 1,
    state: 'ready',
    operation: 'prepare',
    context: { ...context, revision: 5 },
    batchId: '90000000-0000-4000-8000-000000000001',
    batchState: 'preparing',
    expiresAt: '2026-01-11T12:00:00Z',
    differences: [],
    counts: { rows: 2, linked: 2, pending: 0 },
    ...fields,
  }) as ReconciliationResponseV1;

/** A Conciliação that answers each operation from a queue, recording every request. */
function fake(
  answers: Partial<Record<ReconciliationRequestV1['operation'], ReconciliationResponseV1[]>>,
) {
  const requests: ReconciliationRequestV1[] = [];
  return {
    requests,
    reconciliation: {
      async execute(request: unknown) {
        const value = request as ReconciliationRequestV1;
        requests.push(value);
        const queue = answers[value.operation];
        if (!queue?.length) throw new Error(`unexpected ${value.operation}`);
        return queue.length > 1 ? queue.shift()! : queue[0]!;
      },
    },
  };
}
const pending = (previous: StudentReportPreviousV2 | null = null) =>
  new StudentReportPendingV2('h'.repeat(43), previous);
const committed = {
  contractVersion: 1,
  state: 'committed',
  context,
  operationId: 'x',
} as ReconciliationResponseV1;

describe('automatic student report (Conciliação steps)', () => {
  it('prepares with the linked classes and applies in the same call, confirming the differences', async () => {
    const { reconciliation, requests } = fake({
      catalog: [catalog],
      prepare: [
        prepared({
          batchState: 'review_required',
          differences: ['1 origem(ns) não encontrada(s) no relatório.'],
        }),
      ],
      apply: [committed],
    });
    // An AEE class is left out before anything is prepared, as the ADM's reader does.
    const outcome = await applyStudentReportV2(
      reconciliation,
      input([row(2), row(3), row(4, { classLabel: 'AEE - SALA MULTIFUNCIONAL' })]),
      pending(),
    );
    expect(outcome).toMatchObject({
      outcome: 'applied',
      changed: true,
      batchId: '90000000-0000-4000-8000-000000000001',
      notes: {
        counts: { linked: 2 },
        differences: ['1 origem(ns) não encontrada(s) no relatório.'],
        invalid: [],
      },
    });
    expect(requests.map((r) => r.operation)).toEqual(['catalog', 'prepare', 'apply']);
    const prepare = requests.find((r) => r.operation === 'prepare') as Extract<
      ReconciliationRequestV1,
      { operation: 'prepare' }
    >;
    expect(prepare).toMatchObject({
      sourceYear: 2026,
      confirmYear: false,
      date1904: false,
      expectedRevision: 4,
      classLinks: [{ classLabel: '6A 2026 - MATUTINO', gradebookClassId: 101 }],
    });
    expect(prepare.rows.map((r) => r.sourceRow)).toEqual([2, 3]);
    expect(Date.parse(prepare.sourceGeneratedAt!)).toBeLessThanOrEqual(
      Date.parse('2026-01-10T12:00:00Z'),
    );
    expect(requests.find((r) => r.operation === 'apply')).toMatchObject({
      confirmDifferences: true,
      expectedRevision: 5,
    });
  });

  it('sets a row with an invalid cell aside, lists it and applies the rest', async () => {
    const invalid: ReconciliationResponseV1 = {
      contractVersion: 1,
      state: 'validation-failed',
      errors: [
        {
          sourceRow: 3,
          name: 'ALUNA SINTETICA 3',
          classLabel: '6A 2026 - MATUTINO',
          field: 'birthDate',
          reason: 'nascimento ausente.',
        },
      ],
    };
    const { reconciliation, requests } = fake({
      catalog: [catalog],
      prepare: [invalid, prepared()],
      apply: [committed],
    });
    const outcome = await applyStudentReportV2(reconciliation, input(), pending());
    expect(outcome.outcome).toBe('applied');
    expect(outcome.notes.invalid).toEqual([
      {
        sourceRow: 3,
        name: 'ALUNA SINTETICA 3',
        classLabel: '6A 2026 - MATUTINO',
        field: 'birthDate',
        reason: 'nascimento ausente.',
      },
    ]);
    const prepares = requests.filter((r) => r.operation === 'prepare') as Extract<
      ReconciliationRequestV1,
      { operation: 'prepare' }
    >[];
    expect(prepares.map((r) => r.rows.map((x) => x.sourceRow))).toEqual([[2, 3], [2]]);
  });

  it('nothing right: everything goes to the Conciliação and nothing is applied', async () => {
    const invalid: ReconciliationResponseV1 = {
      contractVersion: 1,
      state: 'validation-failed',
      errors: [2, 3].map((sourceRow) => ({
        sourceRow,
        name: `ALUNA SINTETICA ${sourceRow}`,
        classLabel: '6A 2026 - MATUTINO',
        field: 'birthDate' as const,
        reason: 'nascimento ausente.',
      })),
    };
    const { reconciliation, requests } = fake({ catalog: [catalog], prepare: [invalid] });
    const outcome = await applyStudentReportV2(reconciliation, input(), pending());
    expect(outcome).toMatchObject({ outcome: 'review', batchId: null, changed: true });
    expect(outcome.notes.invalid).toHaveLength(2);
    expect(outcome.notes.differences).toEqual(['Nenhuma linha do relatório pôde ser aplicada.']);
    expect(requests.some((r) => r.operation === 'apply')).toBe(false);
  });

  it('an unlinked class is listed; its rows wait for the link', async () => {
    const { reconciliation, requests } = fake({
      catalog: [catalog],
      prepare: [prepared()],
      apply: [committed],
    });
    const outcome = await applyStudentReportV2(
      reconciliation,
      input([row(2), row(3, { classLabel: '6Z 2026 - MATUTINO' })]),
      pending(),
    );
    expect(outcome.notes.differences[0]).toContain('6Z 2026 - MATUTINO sem ligação');
    const prepare = requests.find((r) => r.operation === 'prepare') as Extract<
      ReconciliationRequestV1,
      { operation: 'prepare' }
    >;
    expect(
      prepare.classLinks.find((l) => l.classLabel === '6Z 2026 - MATUTINO')?.gradebookClassId,
    ).toBeNull();
  });

  it('a Conciliação changed under it is read again and prepared anew', async () => {
    const conflict = { contractVersion: 1, state: 'conflict' } as ReconciliationResponseV1;
    const { reconciliation, requests } = fake({
      catalog: [catalog],
      prepare: [prepared()],
      apply: [conflict, committed],
    });
    const outcome = await applyStudentReportV2(reconciliation, input(), pending());
    expect(outcome.outcome).toBe('applied');
    expect(requests.filter((r) => r.operation === 'prepare')).toHaveLength(2);
  });

  it('still before the Relação, the same report is only freshness', async () => {
    const { reconciliation, requests } = fake({
      catalog: [
        {
          ...catalog,
          context: { ...context, relationAvailable: false },
        } as ReconciliationResponseV1,
      ],
    });
    const notes = { counts: { rows: 2, linked: 0, pending: 2 }, differences: [], invalid: [] };
    const outcome = await applyStudentReportV2(
      reconciliation,
      input(),
      pending({
        evidenceHash: 'h'.repeat(43),
        coreHash: null,
        outcome: 'awaiting_relation',
        batchId: 'b',
        notes,
      }),
    );
    expect(outcome).toMatchObject({ outcome: 'awaiting_relation', changed: false, notes });
    expect(requests.map((r) => r.operation)).toEqual(['catalog']);
  });

  describe('from 2027 on, when the list is the roster of the school', () => {
    const in2027 = (rows = [row(2, inClass()), row(3, inClass())]) => ({
      ...input(rows),
      academicYear: 2027,
    });
    const inClass = (shift = 'MATUTINO') => ({ classLabel: `6A 2027 - ${shift}`, shift });
    const toSettle = (pending: number): ReconciliationResponseV1 => ({
      contractVersion: 1,
      state: 'ready',
      operation: 'pending-count',
      pending,
    });

    it('applies the list of its year, with no class to link', async () => {
      const { reconciliation, requests } = fake({
        catalog: [{ ...catalog, reportClasses: [] } as ReconciliationResponseV1],
        'pending-count': [toSettle(0)],
        prepare: [prepared({ counts: { rows: 2, linked: 0, newStudents: 2, pending: 0 } })],
        apply: [committed],
      });
      const outcome = await applyStudentReportV2(reconciliation, in2027(), pending());
      expect(outcome).toMatchObject({
        outcome: 'applied',
        notes: { counts: { linked: 0, newStudents: 2 }, differences: [], invalid: [] },
      });
      expect(requests.map((r) => [r.operation, r.academicYear])).toEqual([
        ['catalog', 2027],
        ['pending-count', 2026],
        ['prepare', 2027],
        ['apply', 2027],
      ]);
      expect(requests[2]).toMatchObject({ sourceYear: 2027, classLinks: [] });
    });

    it('waits while the year before has somebody to settle, and goes on by itself after', async () => {
      const { reconciliation, requests } = fake({
        catalog: [catalog],
        'pending-count': [toSettle(3), toSettle(51), toSettle(0)],
        prepare: [prepared()],
        apply: [committed],
      });
      const first = await applyStudentReportV2(reconciliation, in2027(), pending());
      expect(first).toEqual({
        evidenceHash: 'h'.repeat(43),
        outcome: 'awaiting_relation',
        batchId: null,
        notes: {
          counts: null,
          differences: ['A lista de 2027 espera a Conciliação de 2026: 3 para conferir.'],
          invalid: [],
        },
        changed: true,
      });
      // The same list, read again: still waiting is no news, but how many are left is said.
      const same = pending({ ...first, coreHash: null });
      expect(await applyStudentReportV2(reconciliation, in2027(), same)).toMatchObject({
        outcome: 'awaiting_relation',
        changed: false,
        notes: {
          differences: ['A lista de 2027 espera a Conciliação de 2026: mais de 50 para conferir.'],
        },
      });
      expect(requests.some((r) => r.operation === 'prepare')).toBe(false);
      expect(await applyStudentReportV2(reconciliation, in2027(), same)).toMatchObject({
        outcome: 'applied',
        changed: true,
      });
    });

    it('a class in doubt holds the whole list; another invalid cell, only its row', async () => {
      const refused = (field: 'class' | 'birthDate'): ReconciliationResponseV1 => ({
        contractVersion: 1,
        state: 'validation-failed',
        errors: [
          { sourceRow: 3, name: 'ALUNA', classLabel: '6A 2027 - VESPERTINO', field, reason: 'x' },
        ],
      });
      const rows = [row(2, inClass()), row(3, inClass('VESPERTINO'))];
      const held = fake({
        catalog: [catalog],
        'pending-count': [toSettle(0)],
        prepare: [refused('class')],
      });
      expect(
        await applyStudentReportV2(held.reconciliation, in2027(rows), pending()),
      ).toMatchObject({ outcome: 'review', notes: { invalid: [{ sourceRow: 3 }] } });
      expect(held.requests.filter((r) => r.operation === 'prepare')).toHaveLength(1);
      const aside = fake({
        catalog: [catalog],
        'pending-count': [toSettle(0)],
        prepare: [refused('birthDate'), prepared()],
        apply: [committed],
      });
      expect(
        await applyStudentReportV2(aside.reconciliation, in2027(rows), pending()),
      ).toMatchObject({ outcome: 'applied', notes: { invalid: [{ sourceRow: 3 }] } });
    });

    it('never applies the list of another year, whichever was asked for', async () => {
      const { reconciliation, requests } = fake({ catalog: [catalog] });
      expect(
        await applyStudentReportV2(reconciliation, in2027([row(2), row(3)]), pending()),
      ).toMatchObject({
        outcome: 'review',
        notes: { differences: ['O relatório não é de 2027. Nada foi aplicado.'] },
      });
      expect(
        await applyStudentReportV2(reconciliation, input(in2027().rows as never), pending()),
      ).toMatchObject({
        outcome: 'review',
        notes: { differences: ['O relatório não é de 2026. Nada foi aplicado.'] },
      });
      expect(requests.map((r) => r.operation)).toEqual(['catalog', 'catalog']);
    });
  });

  it('a waiting report whose enrolment form alone changed goes on with the batch it kept', async () => {
    // Another report hash (a phone changed in the Smecel), the same rows for the Conciliação.
    const other = 'x'.repeat(43);
    const core = 'c'.repeat(43);
    const notes = { counts: { rows: 2, linked: 0, pending: 2 }, differences: [], invalid: [] };
    const catalogWaiting = {
      ...catalog,
      context: { ...context, relationAvailable: false },
    } as ReconciliationResponseV1;
    const report = (coreHash: string) =>
      new StudentReportPendingV2(
        'h'.repeat(43),
        { evidenceHash: other, coreHash: core, outcome: 'awaiting_relation', batchId: 'b', notes },
        coreHash,
      );
    const waiting = fake({ catalog: [catalogWaiting] });
    expect(await applyStudentReportV2(waiting.reconciliation, input(), report(core))).toMatchObject(
      { outcome: 'awaiting_relation', changed: false, batchId: 'b' },
    );
    expect(waiting.requests.map((r) => r.operation)).toEqual(['catalog']);
    // Other rows for the Conciliação: prepared anew, still waiting.
    const changed = fake({
      catalog: [catalogWaiting],
      prepare: [prepared({ batchState: 'awaiting_relation' })],
    });
    expect(
      await applyStudentReportV2(changed.reconciliation, input(), report('d'.repeat(43))),
    ).toMatchObject({
      outcome: 'awaiting_relation',
      changed: true,
      batchId: '90000000-0000-4000-8000-000000000001',
    });
    expect(changed.requests.map((r) => r.operation)).toEqual(['catalog', 'prepare']);
  });
});

describe('the report hash is the Coletor one', () => {
  it('studentReportHashV2 matches the value pinned in the Coletor (tests/test_student_report.py)', async () => {
    const { studentReportHashV2 } = await import('../../server/attendance/service-v2');
    const rows = [2, 3].map((sourceRow) => ({
      sourceRow,
      name: sourceRow === 2 ? 'ALUNA SINTETICA UM' : 'ALUNO SINTETICO DOIS',
      classLabel: '6A 2026 - MATUTINO',
      shift: 'MATUTINO',
      stageLabel: 'ENSINO FUNDAMENTAL DE 9 ANOS - 6º ANO',
      status: sourceRow === 2 ? 'MATRICULADO' : 'TRANSFERIDO',
      enrollmentHash: 'hash-sintetico',
      filiation1: 'MAE SINTETICA',
      inep: 123456789012,
      birthDate: 41640,
      enrolledAt: 46023,
      transferredAt: sourceRow === 2 ? null : 46300,
      profile: STUDENT_REPORT_PROFILE_SYNTHETIC_V2,
    }));
    expect(await studentReportHashV2({ rows: [...rows].reverse() })).toBe(
      'UJiS35CRBdZZ0j-atvPpsO-81chuk_CexsuqK7DbnUI',
    );
    // The Smecel swaps rows that tie from one export to the next: the position never counts.
    const moved = [
      { ...rows[0]!, sourceRow: 3 },
      { ...rows[1]!, sourceRow: 2 },
    ];
    expect(await studentReportHashV2({ rows: moved })).toBe(
      'UJiS35CRBdZZ0j-atvPpsO-81chuk_CexsuqK7DbnUI',
    );
  });
});

describe("the enrolment form's data (coletor#91)", () => {
  const profile = STUDENT_REPORT_PROFILE_SYNTHETIC_V2;
  const parse = (rows: unknown[]) => frequencyRequestV2.safeParse({ ...input(), rows }).success;

  it('is optional per row, complete when present and already normalized', () => {
    expect(parse([row(2), row(3, { profile })])).toBe(true);
    const { autism: _missing, ...incomplete } = profile;
    expect(parse([row(2, { profile: incomplete })])).toBe(false);
    for (const wrong of [
      { cpf: '1234567890' },
      { cpf: '012.345.678-90' },
      { cep: '5990000' },
      { mobile: '(73) 99999-0000' },
      { guardianDegree: 5 },
      { allergy: 'NAO' },
      { address: '' },
      { nis: '12345678901' },
    ])
      expect(parse([row(2, { profile: { ...profile, ...wrong } })])).toBe(false);
  });

  it('never reaches the Conciliação', async () => {
    const { reconciliation, requests } = fake({
      catalog: [catalog],
      prepare: [prepared()],
      apply: [committed],
    });
    await applyStudentReportV2(
      reconciliation,
      input([row(2, { profile }), row(3, { profile })]),
      pending(),
    );
    const sent = requests.find((r) => r.operation === 'prepare');
    expect(sent?.operation === 'prepare' && sent.rows).toEqual([row(2), row(3)]);
    expect(JSON.stringify(requests)).not.toContain(profile.cpf);
  });

  it('changes the report hash and leaves the hash the Conciliação reads alone', async () => {
    const { studentReportHashV2, studentReportCoreHashV2 } =
      await import('../../server/attendance/service-v2');
    const plain = input([row(2), row(3)]);
    const filled = input([row(2, { profile }), row(3, { profile })]);
    const moved = input([
      row(2, { profile }),
      row(3, { profile: { ...profile, mobile: '73999990002' } }),
    ]);
    expect(await studentReportHashV2(filled)).not.toBe(await studentReportHashV2(plain));
    expect(await studentReportHashV2(moved)).not.toBe(await studentReportHashV2(filled));
    expect(await studentReportCoreHashV2(moved)).toBe(await studentReportHashV2(plain));
    expect(await studentReportCoreHashV2(plain)).toBe(await studentReportHashV2(plain));
  });
});
