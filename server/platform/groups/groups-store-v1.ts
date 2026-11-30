import type {
  GroupChangeActionV1,
  GroupChangeOutcomeV1,
  GroupChangeV1,
} from '../../../shared/platform-groups-v1';
import type { RuntimeEnv } from '../../env';
import { lazyGradebookDatabaseV1 } from '../../gradebook/persistence/postgres/lazy-gradebook-database-v1';
import {
  createGradebookPostgresDatabaseV1,
  prodDbConnectionStringV1,
  SHORT_DATABASE_OPTIONS_V1,
} from '../../gradebook/persistence/postgres/postgres-database-v1';

/** The groups the Centro created, and the history of every change made from it (#1513). */
export type ManagedGroupV1 = { id: string; name: string; createdBy: string; createdAt: string };

export type GroupChangeRecordV1 = {
  actorOid: string;
  actorName: string;
  action: GroupChangeActionV1;
  groupId: string | null;
  groupName: string | null;
  target: string | null;
  outcome: GroupChangeOutcomeV1;
  correlationId: string | null;
};

export type GroupsStorePortV1 = {
  managedGroups(): Promise<ManagedGroupV1[]>;
  addManagedGroup(group: { id: string; name: string; createdBy: string }): Promise<void>;
  removeManagedGroup(id: string): Promise<void>;
  record(change: GroupChangeRecordV1): Promise<void>;
  history(groupId: string | null, limit: number): Promise<GroupChangeV1[]>;
  /**
   * Runs one rule save at a time across every instance (a transaction-scoped advisory lock), so two
   * saves never both pass the duplicate check (#1530 S1). The lock ends with the transaction.
   */
  serializeRuleSaves<T>(run: () => Promise<T>): Promise<T>;
  /** Ends the request's connections. */
  close(): Promise<void>;
};

/** The database could not even be reached for the lock: nothing ran under it. */
export class RuleLockUnreachableV1 extends Error {
  override readonly name = 'RuleLockUnreachableV1';
  constructor() {
    super('rule-lock-unreachable');
  }
}

const clip = (value: string | null, length: number) =>
  value === null ? null : value.slice(0, length);

/**
 * The store of one request: its reads and writes share a connection opened at the first of them,
 * and a second one serves what runs while the rules lock holds the first (the history line, the
 * Centro's groups).
 */
function postgresGroupsStoreV1(connectionString: string): GroupsStorePortV1 {
  const db = lazyGradebookDatabaseV1(() =>
    createGradebookPostgresDatabaseV1(connectionString, {
      ...SHORT_DATABASE_OPTIONS_V1,
      maximumConnections: 2,
    }),
  );
  return {
    managedGroups: async () => {
      const rows = await db.query<{
        group_id: string;
        name: string;
        created_by: string;
        created_at: Date | string;
      }>(
        'SELECT group_id::text AS group_id, name, created_by, created_at FROM admin_access.managed_group_v1 ORDER BY name',
        [],
      );
      return rows.map((row) => ({
        id: row.group_id,
        name: row.name,
        createdBy: row.created_by,
        createdAt: new Date(row.created_at).toISOString(),
      }));
    },
    addManagedGroup: async ({ id, name, createdBy }) => {
      await db.executeNative(
        `INSERT INTO admin_access.managed_group_v1 (group_id, name, created_by)
           VALUES ($1::uuid, $2, $3) ON CONFLICT (group_id) DO NOTHING`,
        [id, clip(name, 120), clip(createdBy, 200)],
      );
    },
    removeManagedGroup: async (id) => {
      await db.executeNative(
        'DELETE FROM admin_access.managed_group_v1 WHERE group_id = $1::uuid',
        [id],
      );
    },
    record: async (change) => {
      await db.executeNative(
        `INSERT INTO admin_access.group_change_v1
             (actor_oid, actor_name, action, group_id, group_name, target, outcome, correlation_id)
           VALUES ($1::uuid, $2, $3, $4::uuid, $5, $6, $7, $8)`,
        [
          change.actorOid,
          clip(change.actorName, 200) || '—',
          change.action,
          change.groupId,
          clip(change.groupName, 120),
          clip(change.target, 320),
          change.outcome,
          clip(change.correlationId, 64),
        ],
      );
    },
    serializeRuleSaves: async (run) => {
      let reached = false;
      try {
        return await db.transaction(async (transaction) => {
          reached = true;
          // Waiting for another save may take longer than one statement usually does: the lock
          // wait is bounded by lock_timeout (5 s for the connection), so both are raised here,
          // and the save itself calls Entra while the transaction stays open.
          await transaction.executeNative(
            `SELECT set_config('statement_timeout', '15s', true),
                    set_config('lock_timeout', '15s', true),
                    set_config('idle_in_transaction_session_timeout', '60s', true)`,
            [],
          );
          await transaction.executeNative(
            "SELECT pg_advisory_xact_lock(hashtext('admin_access.group-rules'))",
            [],
          );
          return run();
        });
      } catch (error) {
        // Only a database that never answered lets the caller go on without the lock; a lock held
        // too long by another save, or any later failure, is a failure.
        if (!reached) throw new RuleLockUnreachableV1();
        throw error;
      }
    },
    history: async (groupId, limit) => {
      const rows = await db.query<{
        at: Date | string;
        actor_name: string;
        action: GroupChangeActionV1;
        group_id: string | null;
        group_name: string | null;
        target: string | null;
        outcome: GroupChangeOutcomeV1;
      }>(
        `SELECT at, actor_name, action, group_id::text AS group_id, group_name, target, outcome
             FROM admin_access.group_change_v1
            WHERE $1::uuid IS NULL OR group_id = $1::uuid
            ORDER BY at DESC, id DESC
            LIMIT $2`,
        [groupId, limit],
      );
      return rows.map((row) => ({
        at: new Date(row.at).toISOString(),
        actor: row.actor_name,
        action: row.action,
        groupId: row.group_id,
        groupName: row.group_name,
        target: row.target,
        outcome: row.outcome,
      }));
    },
    close: () => db.close().catch(() => undefined),
  };
}

let overrideStoreV1: GroupsStorePortV1 | null | undefined;
/** Tests replace the database; `undefined` restores it. */
export function setGroupsStoreForTestsV1(port: GroupsStorePortV1 | null | undefined): void {
  overrideStoreV1 = port;
}

export function groupsStoreV1(env: RuntimeEnv): GroupsStorePortV1 | null {
  if (overrideStoreV1 !== undefined) return overrideStoreV1;
  const connectionString = prodDbConnectionStringV1(env);
  return connectionString ? postgresGroupsStoreV1(connectionString) : null;
}
