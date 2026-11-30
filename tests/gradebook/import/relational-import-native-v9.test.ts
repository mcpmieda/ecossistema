// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createRelationalImportWriter } from '../../../server/gradebook/application/import/relational-import-writer';
import {
  createGradebookPostgresDatabaseFromSqlV1,
  type GradebookPostgresWritePortV1,
} from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
import type { GradebookRelationImportRequestV9 } from '../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';

const relation: GradebookRelationImportRequestV9 = {
  transportVersion: 9,
  operation: 'persist-relacao',
  manifest: {
    fileName: 'RELACAO SINTETICA.xlsb',
    sha256: 'a'.repeat(64),
    parserVersion: 'native-test',
  },
  ano: 2026,
  turmas: [
    {
      codigo: 'T26',
      nome: 'TURMA SINTETICA',
      etapa: 6,
      turno: 'MATUTINO',
      alunos: [[1, 'ALUNO SINTETICO', 0]],
    },
  ],
};

type NativeCallV9 = { text: string; values: readonly unknown[] };
type IdentityReadV9 = 'student_source_observation_v1' | 'student_reconciliation_decision_v1';

function fixture(
  options: {
    existing?: boolean;
    failure?: Error;
    identityFailure?: { relation: IdentityReadV9; error: Error };
  } = {},
) {
  const calls: NativeCallV9[] = [];
  const events: string[] = [];
  const database = createGradebookPostgresDatabaseFromSqlV1({
    unsafe: async () => {
      throw new Error('native-import-escaped-transaction');
    },
    async begin(operation) {
      events.push('begin');
      try {
        const result = await operation({
          typed: (value, oid) => ({ value, oid }),
          async unsafe(text, values = []) {
            calls.push({ text, values });
            let rows: Record<string, unknown>[] = [];
            if (
              options.identityFailure &&
              text.includes(`FROM gradebook.${options.identityFailure.relation}`)
            ) {
              throw options.identityFailure.error;
            }
            if (text.startsWith('INSERT INTO gradebook.vinculo') && options.failure)
              throw options.failure;
            if (
              text.startsWith('INSERT INTO gradebook.turma') ||
              (options.existing && text.startsWith('SELECT id, codigo, nome'))
            ) {
              rows = [
                { id: 10, codigo: 'T26', nome: 'TURMA SINTETICA', etapa: 6, turno: 'MATUTINO' },
              ];
            } else if (text.startsWith('INSERT INTO gradebook.aluno')) rows = [{ id: 20 }];
            else if (text.startsWith('SELECT reset_version')) rows = [{ reset_version: '2026:1' }];
            else if (text.includes('synchronize_gradebook_profiles_v1'))
              rows = [{ synchronized: 1 }];
            else if (options.existing && text.startsWith('SELECT ano FROM')) rows = [{ ano: 2026 }];
            else if (
              options.existing &&
              text.startsWith('SELECT v.turma_id, v.numero, v.aluno_id')
            ) {
              rows = [
                {
                  turma_id: 10,
                  numero: 1,
                  aluno_id: 20,
                  situacao: null,
                  turma_relacionada_id: null,
                  nome: 'ALUNO SINTETICO',
                  student_uid: '11111111-1111-4111-8111-111111111111',
                },
              ];
            }
            return Object.assign(rows, { count: text.startsWith('INSERT') ? 1 : rows.length });
          },
        });
        events.push('commit');
        return result;
      } catch (error) {
        events.push('rollback');
        throw error;
      }
    },
  });
  const native = {
    query: database.query.bind(database),
    executeNative: database.executeNative.bind(database),
    transaction<T>(operation: (transaction: GradebookPostgresWritePortV1) => Promise<T>) {
      return database.transaction((tx) =>
        operation({
          query: tx.query.bind(tx),
          executeNative: tx.executeNative.bind(tx),
        }),
      );
    },
  };
  return { service: createRelationalImportWriter(native), database, native, calls, events };
}

function expectValidatedRelationPreviewV9(calls: readonly NativeCallV9[]) {
  // Identity evidence is read under the annual lock, before materializing the year or classes.
  const texts = calls.map(({ text }) => text);
  const annualLock = texts.findIndex((text) => text.includes('pg_advisory_xact_lock(613'));
  const observations = texts.findIndex((text) =>
    text.includes('FROM gradebook.student_source_observation_v1'),
  );
  const decisions = texts.findIndex((text) =>
    text.includes('FROM gradebook.student_reconciliation_decision_v1'),
  );
  const firstMaterialization = texts.findIndex(
    (text) => text.includes('ensure_year_coordination_v1') || /^(INSERT|UPDATE|DELETE)/u.test(text),
  );
  expect(calls[annualLock]?.values).toEqual([2026]);
  expect(annualLock).toBeLessThan(observations);
  expect(observations).toBeLessThan(decisions);
  expect(decisions).toBeLessThan(firstMaterialization);
  expect(calls[observations]).toMatchObject({
    text: expect.stringContaining('WHERE o.academic_year=$1'),
    values: [2026],
  });
  expect(calls[decisions]).toMatchObject({
    text: expect.stringContaining(
      'ORDER BY source_id,student_uid,sequence DESC,recorded_at DESC,id DESC',
    ),
    values: [2026],
  });
}

function writesV9(calls: readonly NativeCallV9[]) {
  return calls
    .filter(({ text }) => text.startsWith('INSERT'))
    .map(({ text, values }) => [/^INSERT INTO (\S+)/u.exec(text)?.[1], values]);
}

describe('V9 native import port', () => {
  it('creates a relation with its native writes and logical counts without an import ledger', async () => {
    const { service, calls, events } = fixture();
    const response = await service.execute(relation);
    expect(response).toMatchObject({
      transportVersion: 9,
      state: 'applied',
      // A Relação writes no grade, so the screen shows "Dados atualizados" (BUG-057).
      summary: { committedWrites: { academicRecordVersions: 0, total: 4 } },
    });
    expect(events).toEqual(['begin', 'commit']);
    expectValidatedRelationPreviewV9(calls);
    expect(writesV9(calls)).toEqual([
      ['gradebook.ano_letivo', [2026]],
      ['gradebook.turma', [2026, 'T26', 'TURMA SINTETICA', 6, 'MATUTINO']],
      ['gradebook.aluno', [2026, 'ALUNO SINTETICO']],
      ['gradebook.vinculo', [2026, 10, 1, 20, null, null]],
    ]);
    expect(calls.at(-2)?.values).toEqual([
      expect.any(String),
      2026,
      'relation',
      1,
      { value: '[]', oid: 25 },
    ]);
    expect(calls.at(-1)?.text).toContain('synchronize_gradebook_profiles_v1');
  });

  it('keeps an identical relation read-only with no revision or import ledger write', async () => {
    const { service, calls, events } = fixture({ existing: true });
    expect(await service.execute(relation)).toMatchObject({
      state: 'no-changes',
      summary: { committedWrites: { total: 0 } },
    });
    expectValidatedRelationPreviewV9(calls);
    // Classes and student names come from the preview's reads, never one SELECT per row (DES-017).
    expect(calls.every(({ text }) => text.startsWith('SELECT'))).toBe(true);
    expect(calls.filter(({ text }) => text.startsWith('SELECT id, codigo'))).toHaveLength(1);
    expect(calls.some(({ text }) => text.includes('FROM gradebook.aluno WHERE id'))).toBe(false);
    // The places no longer in the Relação are read; with none to change, nothing is written.
    expect(calls.at(-1)?.text).toContain('fora_da_relacao');
    expect(events).toEqual(['begin', 'commit']);
  });

  it.each<IdentityReadV9>(['student_source_observation_v1', 'student_reconciliation_decision_v1'])(
    'rolls back before any write when identity evidence cannot be read: %s',
    async (identityRelation) => {
      const failure = Object.assign(new Error('synthetic identity read denied'), { code: '42501' });
      const { service, calls, events } = fixture({
        identityFailure: { relation: identityRelation, error: failure },
      });
      await expect(service.execute(relation)).rejects.toBe(failure);
      expect(events).toEqual(['begin', 'rollback']);
      expect(calls.at(-1)?.text).toContain(`FROM gradebook.${identityRelation}`);
      expect(calls.every(({ text }) => text.startsWith('SELECT'))).toBe(true);
      expect(
        calls.some(({ text }) =>
          /ensure_year_coordination_v1|record_gradebook_change_v1|synchronize_gradebook_profiles_v1/u.test(
            text,
          ),
        ),
      ).toBe(false);
    },
  );

  it.each(['23505', '23503', '23514'])(
    'preserves integrity conflict mapping and driver diagnostics: %s',
    async (code) => {
      const failure = Object.assign(new Error('synthetic integrity failure'), { code });
      const { service, database, calls, events } = fixture({ failure });
      expect(await service.execute(relation)).toMatchObject({
        transportVersion: 9,
        state: 'conflict',
      });
      expect(events).toEqual(['begin', 'rollback']);
      expect(calls.at(-1)?.text).toMatch(/^INSERT INTO gradebook.vinculo/u);
      expect(database.lastFailure()).toEqual({
        operation: 'INSERT',
        relation: 'vinculo',
        errorType: 'Error',
        sqlState: code,
        category: 'unknown',
      });
    },
  );

  it('rethrows other SQL failures unchanged and rejects roots without transactions', async () => {
    const failure = Object.assign(new Error('permission denied'), { code: '42501' });
    const { service, native } = fixture({ failure });
    await expect(service.execute(relation)).rejects.toBe(failure);
    await expect(
      createRelationalImportWriter({
        query: native.query,
        executeNative: native.executeNative,
      }).execute(relation),
    ).rejects.toThrow('gradebook-relational-import-requires-postgres');
  });
});
