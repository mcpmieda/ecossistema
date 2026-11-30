// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createGradebookPostgresDatabaseV1,
  type GradebookPostgresDatabaseV1,
} from '../server/gradebook/persistence/postgres/postgres-database-v1';
import { groupsStoreV1, RuleLockUnreachableV1 } from '../server/platform/groups/groups-store-v1';
import { testEnv } from './fixtures';

vi.mock(
  '../server/gradebook/persistence/postgres/postgres-database-v1',
  async (importOriginal) => ({
    ...(await importOriginal<object>()),
    createGradebookPostgresDatabaseV1: vi.fn(),
  }),
);

const env = { ...testEnv, PROD_DB: { connectionString: 'postgres://synthetic.invalid/db' } };

function fakeDatabase() {
  const statements: string[] = [];
  const database = {
    query: vi.fn(async (text: string) => {
      statements.push(text);
      return [];
    }),
    executeNative: vi.fn(async (text: string) => {
      statements.push(text);
      return { rows: [], changes: 0 };
    }),
    transaction: vi.fn(async (run: (tx: unknown) => Promise<unknown>) => run(database)),
    lastFailure: () => null,
    close: vi.fn(async () => undefined),
  };
  return { database: database as unknown as GradebookPostgresDatabaseV1, statements };
}

afterEach(() => vi.mocked(createGradebookPostgresDatabaseV1).mockReset());

describe('groups store of one request (audit DES-015, BUG-013)', () => {
  it('shares one database for the reads, the rule lock and the history, closed once', async () => {
    const { database, statements } = fakeDatabase();
    vi.mocked(createGradebookPostgresDatabaseV1).mockResolvedValue(database);
    const store = groupsStoreV1(env)!;
    await store.managedGroups();
    await store.serializeRuleSaves(() =>
      store.record({
        actorOid: '11111111-1111-4111-8111-111111111111',
        actorName: 'Pessoa',
        action: 'save-rule',
        groupId: null,
        groupName: null,
        target: 'zelador',
        outcome: 'done',
        correlationId: 'synthetic',
      }),
    );
    await store.history(null, 10);
    await store.close();
    expect(createGradebookPostgresDatabaseV1).toHaveBeenCalledOnce();
    // Two connections: the history line written under the lock never waits for the lock's own.
    expect(createGradebookPostgresDatabaseV1).toHaveBeenCalledWith(
      env.PROD_DB.connectionString,
      expect.objectContaining({ maximumConnections: 2 }),
    );
    expect(database.close).toHaveBeenCalledOnce();
    // The wait for another save is bounded by lock_timeout, raised before the lock is asked.
    const raised = statements.findIndex((text) => text.includes("'lock_timeout', '15s', true"));
    const lock = statements.findIndex((text) => text.includes('pg_advisory_xact_lock'));
    expect(raised).toBeGreaterThanOrEqual(0);
    expect(raised).toBeLessThan(lock);
  });

  it('tells a database it never reached from a lock it could not get', async () => {
    vi.mocked(createGradebookPostgresDatabaseV1).mockRejectedValue(new Error('connect timeout'));
    const run = vi.fn(async () => 'saved');
    await expect(groupsStoreV1(env)!.serializeRuleSaves(run)).rejects.toBeInstanceOf(
      RuleLockUnreachableV1,
    );
    expect(run).not.toHaveBeenCalled();
  });
});
