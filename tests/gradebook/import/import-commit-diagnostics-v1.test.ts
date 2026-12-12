// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createImportPerformanceObserverV1 } from '../../../server/gradebook/persistence/postgres/import-performance-observer-v1';
import { createGradebookPostgresDatabaseFromSqlV1 } from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
import type { GradebookPostgresWritePortV1 } from '../../../server/gradebook/persistence/postgres/postgres-database-v1';
import { createBufferedRelationalImportDatabaseV11 } from '../../../server/gradebook/persistence/postgres/relational-import-write-buffer-v11';
import { persistGradebookCanonicalImportV9 } from '../../../src/features/gradebook/import/import-persistence-client-v9';
import type { GradebookRelationImportRequestV9 } from '../../../shared/gradebook-contracts/imports/import-persistence-transport-v9';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const request: GradebookRelationImportRequestV9 = {
  transportVersion: 9,
  operation: 'persist-relacao',
  ano: 2026,
  manifest: {
    fileName: 'PRIVATE-SYNTHETIC-FILE.xlsx',
    sha256: 'a'.repeat(64),
    parserVersion: 'synthetic',
  },
  turmas: [
    {
      codigo: 'SYN-A',
      nome: 'PRIVATE-SYNTHETIC-CLASS',
      etapa: 6,
      turno: 'Matutino',
      alunos: [[1, 'PRIVATE-SYNTHETIC-STUDENT', 0]],
    },
  ],
};

describe('physical affected rows below the existing V11 buffer', () => {
  it('counts 512 inserted notes by actual adapter rows, without counting buffered writes twice', async () => {
    const physical = vi.fn(async (_sql: string, parameters: readonly unknown[] = []) => {
      const count = JSON.parse(String(parameters[0])).length;
      return Object.assign([], { count });
    });
    const database = createGradebookPostgresDatabaseFromSqlV1({
      unsafe: physical,
      begin: (run) => run({ unsafe: physical }),
    });
    const observer = createImportPerformanceObserverV1();
    const buffer = createBufferedRelationalImportDatabaseV11(observer.wrap(database), observer);
    await buffer.transaction(async (tx) => {
      for (let student = 1; student <= 512; student++)
        await tx.executeNative(
          'INSERT INTO gradebook.nota (instrumento_id, aluno_id, valor) VALUES ($1, $2, $3)',
          [1, student, 123],
        );
    });
    expect(observer.commitDiagnostics('applied', true)).toMatchObject({
      coverage: 'complete',
      transaction: 'committed',
      attempted: { nota: { insert: 512 } },
      confirmed: { nota: { insert: 512 } },
    });
    expect(observer.snapshot().bufferedLogicalMutations).toBe(512);
    expect(observer.snapshot().sqlCalls).toBe(physical.mock.calls.length);
    expect(physical.mock.calls.length).toBeLessThan(512);
  });
  it('counts RETURNING only once, classifies history/import and other direct tables, and does not mistake UPDATE for value differences', async () => {
    const physical = vi.fn(async () => Object.assign([{ id: 'PRIVATE-ID' }], { count: 3 }));
    const database = createGradebookPostgresDatabaseFromSqlV1({
      unsafe: physical,
      begin: (run) => run({ unsafe: physical }),
    });
    const observer = createImportPerformanceObserverV1();
    await observer.wrap(database).transaction(async (tx) => {
      await tx.executeNative(
        'INSERT INTO gradebook.importacao (ano) VALUES ($1) RETURNING id',
        [2026],
      );
      await tx.executeNative('UPDATE gradebook.nota SET valor = valor', []);
      await tx.executeNative(
        'DELETE FROM gradebook.fechamento_historico WHERE importacao_id=$1',
        [99],
      );
      await tx.executeNative('UPDATE gradebook.aluno SET nome=$1 WHERE id=$2', [
        'PRIVATE-STUDENT',
        99,
      ]);
      await tx.query('UPDATE gradebook.professor SET nome=$1 RETURNING id', ['PRIVATE-TEACHER']);
    });
    const value = observer.commitDiagnostics('applied', true);
    expect(value.attempted).toMatchObject({
      'history-import': { insert: 3, delete: 3 },
      nota: { update: 3 },
      other: { update: 3 },
      professor: { update: 1 },
    });
    expect(value.confirmed).toEqual(value.attempted);
    expect(physical).toHaveBeenCalledTimes(5);
    expect(JSON.stringify(value)).not.toMatch(
      /PRIVATE|SELECT|UPDATE|INSERT|aluno_id|importacao_id/u,
    );
    expect(observer.commitDiagnostics('applied').confirmed).toBeNull();
    expect(observer.commitDiagnostics('unavailable', true).confirmed).toBeNull();
  });
  it('reports partial coverage rather than zero for DML without available cardinality or unclassified compound statements', async () => {
    const physical = async () => Object.assign([], { count: 2 });
    const database = createGradebookPostgresDatabaseFromSqlV1({
      unsafe: physical,
      begin: (run) => run({ unsafe: physical }),
    });
    const observer = createImportPerformanceObserverV1();
    await observer.wrap(database).transaction(async (tx) => {
      await tx.query('UPDATE gradebook.professor SET nome=$1', ['PRIVATE-TEACHER']);
      await tx.executeNative(
        'WITH x AS (UPDATE gradebook.nota SET valor=$1 RETURNING *) SELECT * FROM x',
        [99],
      );
    });
    expect(observer.commitDiagnostics('applied', true)).toMatchObject({
      coverage: 'partial',
      unmeasuredStatements: 2,
    });
  });
  it.each(['finalizer', 'commit'])(
    'never confirms successful flushes when the %s later fails and preserves the original exception',
    async (failure) => {
      const original = new Error('PRIVATE-ORIGINAL');
      const physical = async (sql: string) => {
        if (sql.includes('record_gradebook_change') && failure === 'finalizer') throw original;
        return Object.assign([], { count: 1 });
      };
      const database = createGradebookPostgresDatabaseFromSqlV1({
        unsafe: physical,
        async begin(run) {
          const value = await run({ unsafe: physical });
          if (failure === 'commit') throw original;
          return value;
        },
      });
      const observer = createImportPerformanceObserverV1();
      const buffer = createBufferedRelationalImportDatabaseV11(observer.wrap(database), observer);
      await expect(
        buffer.transaction(async (tx) => {
          await tx.executeNative(
            'INSERT INTO gradebook.nota (instrumento_id, aluno_id, valor) VALUES ($1, $2, $3)',
            [1, 2, 3],
          );
          (
            tx as typeof buffer & {
              afterImportFlush(
                run: (connection: GradebookPostgresWritePortV1) => Promise<void>,
              ): void;
            }
          ).afterImportFlush(async (connection) => {
            await connection.executeNative(
              'SELECT reset_version FROM student_portal.record_gradebook_change_v1($1)',
              ['PRIVATE-TOKEN'],
            );
          });
        }),
      ).rejects.toBe(original);
      expect(observer.commitDiagnostics('applied', true)).toMatchObject({
        transaction: failure === 'commit' ? 'unknown' : 'rejected',
        attempted: { nota: { insert: 1 } },
        confirmed: null,
      });
    },
  );
  it('keeps previously rolled-back attempts separate from a later confirmed transaction', async () => {
    const physical = async () => Object.assign([], { count: 1 });
    const database = createGradebookPostgresDatabaseFromSqlV1({
      unsafe: physical,
      begin: (run) => run({ unsafe: physical }),
    });
    const observer = createImportPerformanceObserverV1();
    const wrapped = observer.wrap(database);
    await expect(
      wrapped.transaction(async (tx) => {
        await tx.executeNative('INSERT INTO gradebook.nota VALUES ($1)', [1]);
        throw new Error('synthetic-rollback');
      }),
    ).rejects.toThrow('synthetic-rollback');
    await wrapped.transaction((tx) =>
      tx.executeNative('INSERT INTO gradebook.nota VALUES ($1)', [2]),
    );
    expect(observer.commitDiagnostics('applied', true)).toMatchObject({
      attempted: { nota: { insert: 2 } },
      confirmed: { nota: { insert: 1 } },
    });
  });
});

describe('import client transport', () => {
  it('preserves body/status/single POST of a refusal', async () => {
    const value = { transportVersion: 9, state: 'blocked', reason: 'synthetic' };
    const fetch = vi.fn(async () => Response.json(value, { status: 409 }));
    vi.stubGlobal('fetch', fetch);
    expect((await persistGradebookCanonicalImportV9(request)).response).toEqual(value);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(
      '/api/gradebook/import-persistence',
      expect.objectContaining({
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        body: JSON.stringify(request),
        headers: { 'Content-Type': 'application/json' },
      }),
    );
  });
  it('returns an academically confirmed result as received, without logging', async () => {
    const consoleInfo = vi.spyOn(console, 'info');
    const source = {
      transportVersion: 9,
      state: 'no-changes',
      summary: { committedWrites: { academicRecordVersions: 0, total: 0 } },
    };
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json(source)),
    );
    const result = await persistGradebookCanonicalImportV9(request);
    expect(result.response).toEqual(source);
    expect(consoleInfo).not.toHaveBeenCalled();
  });
});
