import type {
  AccountChangeActionV1,
  AccountChangeOutcomeV1,
  AccountChangeV1,
} from '../../../shared/platform-accounts-v1';
import type { RuntimeEnv } from '../../env';
import {
  prodDbConnectionStringV1,
  withShortDatabaseV1,
  type GradebookPostgresDatabaseV1,
} from '../../gradebook/persistence/postgres/postgres-database-v1';

/** Who changed which account, and how it ended (#1744). A password never comes here. */
export type AccountChangeRecordV1 = {
  actorOid: string;
  actorName: string;
  action: AccountChangeActionV1;
  accountId: string | null;
  account: string;
  detail: string | null;
  outcome: AccountChangeOutcomeV1;
  correlationId: string;
};
export type AccountsStorePortV1 = {
  record(change: AccountChangeRecordV1): Promise<void>;
  history(limit: number): Promise<AccountChangeV1[]>;
};

/** `run` gives each statement its database: a short connection of its own in the Centro. */
export function postgresAccountsStoreV1(
  run: <T>(work: (db: GradebookPostgresDatabaseV1) => Promise<T>) => Promise<T>,
): AccountsStorePortV1 {
  return {
    record: (change) =>
      run(async (db) => {
        await db.executeNative(
          `INSERT INTO admin_access.account_change_v1
             (actor_oid, actor_name, action, account_id, account, detail, outcome, correlation_id)
           VALUES ($1::uuid, $2, $3, $4::uuid, $5, $6, $7, $8)`,
          [
            change.actorOid,
            change.actorName.slice(0, 200) || '—',
            change.action,
            change.accountId,
            change.account.slice(0, 320) || '—',
            change.detail?.slice(0, 300) ?? null,
            change.outcome,
            change.correlationId,
          ],
        );
      }),
    history: (limit) =>
      run(async (db) => {
        const rows = await db.query<
          Omit<AccountChangeV1, 'at' | 'actor'> & { at: Date | string; actor_name: string }
        >(
          `SELECT at, actor_name, action, account, detail, outcome
             FROM admin_access.account_change_v1
            ORDER BY at DESC, id DESC
            LIMIT $1`,
          [limit],
        );
        return rows.map(({ at, actor_name: actor, action, account, detail, outcome }) => ({
          at: new Date(at).toISOString(),
          actor,
          action,
          account,
          detail,
          outcome,
        }));
      }),
  };
}

let overrideStoreV1: AccountsStorePortV1 | null | undefined;
/** Tests replace the database; `undefined` restores it. */
export function setAccountsStoreForTestsV1(port: AccountsStorePortV1 | null | undefined): void {
  overrideStoreV1 = port;
}

export function accountsStoreV1(env: RuntimeEnv): AccountsStorePortV1 | null {
  if (overrideStoreV1 !== undefined) return overrideStoreV1;
  const connectionString = prodDbConnectionStringV1(env);
  return connectionString
    ? postgresAccountsStoreV1((work) => withShortDatabaseV1(connectionString, work))
    : null;
}
