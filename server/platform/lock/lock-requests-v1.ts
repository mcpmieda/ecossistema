import {
  LOCK_FRESH_DAYS_V1,
  LOCK_REQUEST_HOURS_V1,
  lockRequestTextV1,
  type LockRequestChangeV1,
  type LockRequestViewV1,
} from '../../../shared/platform-lock-v1';
import type { Session } from '../../auth/session';
import type { RuntimeEnv } from '../../env';
import {
  prodDbConnectionStringV1,
  withShortDatabaseV1,
  type GradebookPostgresDatabaseV1,
} from '../../gradebook/persistence/postgres/postgres-database-v1';
import { tellSecretariaV1 } from './lock-notice-v1';
import { LockRefusalV1 } from './lock-sign-in-v1';

/** A change as it was asked: its own API reads `input` again, whole, when it is approved. */
export type HeldChangeV1 = {
  change: LockRequestChangeV1;
  input: object;
  subject: string;
  detail: string | null;
};
export type AnsweredChangeV1 = HeldChangeV1 & {
  askedBy: string;
  answer: 'approved' | 'refused' | 'withdrawn';
};
type PersonV1 = Pick<Session, 'oid' | 'name'>;
export type LockRequestsPortV1 = {
  /** False when the same change already waits. */
  add(held: HeldChangeV1, by: PersonV1): Promise<boolean>;
  waiting(by: PersonV1): Promise<LockRequestViewV1[]>;
  /** The request, answered by this person; null when it no longer waits, or when whoever asked for it
   * tries to approve it. */
  answer(id: string, approve: boolean, by: PersonV1): Promise<AnsweredChangeV1 | null>;
  /** An approved change that did not happen waits again. */
  reopen(id: string): Promise<void>;
};

const WAITS_V1 = `answer IS NULL
  AND asked_at > statement_timestamp() - interval '${LOCK_REQUEST_HOURS_V1} hours'`;
const nameV1 = (name: string) => name.slice(0, 200) || '—';

/** `run` gives each statement its database: a short connection of its own in the Centro. */
export function postgresLockRequestsV1(
  run: <T>(work: (db: GradebookPostgresDatabaseV1) => Promise<T>) => Promise<T>,
): LockRequestsPortV1 {
  return {
    add: (held, by) =>
      run(async (db) => {
        const added = await db.query(
          `INSERT INTO admin_access.lock_request_v1
             (asked_by_oid, asked_by, change, input, subject, detail)
           SELECT $1::uuid, $2::text, $3::text, $4::text::jsonb, $5::text, $6::text
            WHERE NOT EXISTS (
              SELECT 1 FROM admin_access.lock_request_v1
               WHERE ${WAITS_V1} AND change = $3::text AND input = $4::text::jsonb)
           RETURNING id::text AS id`,
          [
            by.oid,
            nameV1(by.name),
            held.change,
            JSON.stringify(held.input),
            held.subject.slice(0, 320),
            held.detail?.slice(0, 300) ?? null,
          ],
        );
        return added.length > 0;
      }),
    waiting: (by) =>
      run(async (db) => {
        const rows = await db.query<
          Omit<LockRequestViewV1, 'askedAt' | 'askedBy' | 'mine' | 'isFresh'> & {
            asked_at: string;
            asked_by: string;
            mine: number;
            fresh: number;
          }
        >(
          `SELECT id::text AS id, asked_at, asked_by, asked_by_oid = $1::uuid AS mine,
                  change, subject, detail, EXISTS (
                    SELECT 1 FROM admin_access.account_change_v1 AS done
                     WHERE done.account_id = coalesce(input->>'accountId', input->>'personId')::uuid
                       AND done.action IN ('create', 'reset-password', 'reset-mfa')
                       AND done.outcome <> 'failed'
                       AND done.at > statement_timestamp() - interval '${LOCK_FRESH_DAYS_V1} days'
                  ) AS fresh
             FROM admin_access.lock_request_v1
            WHERE ${WAITS_V1}
            ORDER BY asked_at`,
          [by.oid],
        );
        return rows.map((row) => ({
          id: row.id,
          askedAt: new Date(row.asked_at).toISOString(),
          askedBy: row.asked_by,
          mine: row.mine === 1,
          change: row.change,
          subject: row.subject,
          detail: row.detail,
          isFresh: row.fresh === 1,
        }));
      }),
    answer: (id, approve, by) =>
      run(async (db) => {
        const [row] = await db.query<
          Omit<AnsweredChangeV1, 'input' | 'askedBy'> & { asked_by: string; input_json: string }
        >(
          `UPDATE admin_access.lock_request_v1
              SET answer = coalesce($2::text, CASE WHEN asked_by_oid = $3::uuid
                                                   THEN 'withdrawn' ELSE 'refused' END),
                  answered_at = statement_timestamp(),
                  answered_by_oid = $3::uuid,
                  answered_by = $4::text
            WHERE id = $1::uuid AND ${WAITS_V1}
              AND ($2::text IS NULL OR asked_by_oid <> $3::uuid)
            RETURNING asked_by, change, input AS input_json, subject, detail, answer`,
          [id, approve ? 'approved' : null, by.oid, nameV1(by.name)],
        );
        return row
          ? {
              askedBy: row.asked_by,
              change: row.change,
              input: JSON.parse(row.input_json) as object,
              subject: row.subject,
              detail: row.detail,
              answer: row.answer,
            }
          : null;
      }),
    reopen: (id) =>
      run(async (db) => {
        await db.executeNative(
          `UPDATE admin_access.lock_request_v1
              SET answer = NULL, answered_at = NULL, answered_by_oid = NULL, answered_by = NULL
            WHERE id = $1::uuid AND answer = 'approved'`,
          [id],
        );
      }),
  };
}

let overrideV1: LockRequestsPortV1 | null | undefined;
/** Tests replace the database; `undefined` restores it. */
export function setLockRequestsForTestsV1(port: LockRequestsPortV1 | null | undefined): void {
  overrideV1 = port;
}
/** Without a database nobody can be asked: the change is refused. */
export function lockRequestsV1(env: RuntimeEnv): LockRequestsPortV1 {
  const connectionString = prodDbConnectionStringV1(env);
  const port =
    overrideV1 === undefined && connectionString
      ? postgresLockRequestsV1((work) => withShortDatabaseV1(connectionString, work))
      : overrideV1;
  if (!port) throw new LockRefusalV1('unavailable', 503);
  return port;
}

/** How a change runs: approved by the second person or not, and where what follows the answer goes. */
export type LockContextV1 = {
  approved: boolean;
  later: (work: Promise<unknown>) => void;
};

/**
 * What makes somebody an administrator of the Centro, or takes over the account of one, waits for
 * another person of the Secretaria (owner decision of 30/12/2026): one password, stolen or misused,
 * is not enough. Approved, the change goes on from here.
 */
export async function needSecondPersonV1(
  { env, session, approved, later }: LockContextV1 & { env: RuntimeEnv; session: Session },
  held: HeldChangeV1,
): Promise<void> {
  if (approved) return;
  if (await lockRequestsV1(env).add(held, session))
    later(
      tellSecretariaV1(
        env,
        'Pedido para aprovar no Centro',
        `${session.name} pede: ${lockRequestTextV1(held)}.\n\nOutra pessoa da Secretaria aprova ou recusa em até ${LOCK_REQUEST_HOURS_V1 / 24} dias.`,
      ),
    );
  throw new LockRefusalV1('approval-requested', 202);
}
