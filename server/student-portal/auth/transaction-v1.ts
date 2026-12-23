import { z } from 'zod';
import type {
  AccountRecordV1,
  PortalTransactionV1,
} from '../../../shared/student-portal-contracts/ports-v1';
import type {
  AuditDetailV1,
  auditEventV1,
} from '../../../shared/student-portal-contracts/admin-v1';
import {
  portalStoreV1,
  type StudentPortalPostgresQueryV1,
  type StudentPortalPostgresSqlV1,
} from '../persistence/postgres-persistence-v1';
import { PolicyServiceV1 } from '../policies/policy-service-v1';
import { sessionExpiryV1 } from '../policies/calendar-v1';
import { PortalYearErrorV1 } from '../runtime/http-v1';
import { portalYearsV1, readStudentYearsV1, type StudentYearV1 } from './student-years-v1';

export const accountScopeV1 = (academicYear: number, accountId: string) =>
  ({ kind: 'account', academicYear, accountId }) as const;
/** What the school changes in one of its years: the year's writers go one at a time. */
export function yearTransactionV1<T>(
  sql: StudentPortalPostgresSqlV1,
  academicYear: number,
  operation: (tx: StudentPortalPostgresQueryV1, store: PortalTransactionV1) => Promise<T>,
): Promise<T> {
  return sql.begin(async (tx) => {
    const store = portalStoreV1(tx);
    await store.lockAcademicYear(academicYear);
    return operation(tx, store);
  });
}
/** The student's own work. An account is of no year: it waits only for a year being removed, and the
 * lock of the account orders whoever changes it. */
export function accountTransactionV1<T>(
  sql: StudentPortalPostgresSqlV1,
  operation: (tx: StudentPortalPostgresQueryV1, store: PortalTransactionV1) => Promise<T>,
): Promise<T> {
  return sql.begin(async (tx) => {
    await tx.unsafe('SELECT pg_advisory_xact_lock_shared(613,0)');
    return operation(tx, portalStoreV1(tx));
  });
}
export function authInstantV1(value: unknown): Date {
  const date = value instanceof Date ? value : new Date(z.string().parse(value));
  if (!Number.isFinite(date.getTime())) throw new Error('student-portal-auth-clock-unavailable');
  return date;
}
export async function authNowV1(tx: StudentPortalPostgresQueryV1): Promise<Date> {
  return authInstantV1((await tx.unsafe('SELECT statement_timestamp() AS now'))[0]?.now);
}

/**
 * Who is asking, already allowed in, and the school year being read: the one the Portal opens, or
 * `year`, another the student may read. The year that opens decides the entry (`entry`); each year is
 * shown under its own settings (`policy`). Null when the student does not enter.
 */
export async function accessContextV1(
  sql: StudentPortalPostgresSqlV1,
  tx: StudentPortalPostgresQueryV1,
  store: PortalTransactionV1,
  accountId: string,
  { includeClosed = false, year }: { includeClosed?: boolean; year?: number } = {},
) {
  const account = await store.findAccount(accountId);
  if (!account || account.blocked) return null;
  const years = portalYearsV1(await readStudentYearsV1(tx, account.studentUid));
  if (years.state !== 'open' && years.state !== 'waiting') return null;
  const policyOf = (student: StudentYearV1) =>
    new PolicyServiceV1(sql).readSnapshotInTransaction(
      tx,
      accountScopeV1(student.academicYear, accountId),
    );
  const entry = await policyOf(years.opens);
  const now = await authNowV1(tx);
  const accessOpen = sessionExpiryV1(entry.enforcedValue, now, false) !== null;
  if (!accessOpen && !includeClosed) return null;
  const readable = years.state === 'open' ? years.readable : [];
  const student =
    year === undefined ? years.opens : readable.find((item) => item.academicYear === year);
  if (!student) throw new PortalYearErrorV1();
  return {
    account,
    student,
    years: readable.map((item) => item.academicYear),
    /** The first school day the student waits for; until it comes there is nothing else to show. */
    startsOn: years.state === 'waiting' ? years.startsOn : null,
    entry,
    policy: student === years.opens ? entry : await policyOf(student),
    now,
    accessOpen,
  };
}
export type AccessContextV1 = NonNullable<Awaited<ReturnType<typeof accessContextV1>>>;

/** Who acted (the student by default), how it ended and its detail. */
type AuditOptionsV1 = { actorId?: string; result?: 'success' | 'denied'; detail?: AuditDetailV1 };
export async function authAuditV1(
  store: PortalTransactionV1,
  account: AccountRecordV1,
  academicYear: number,
  kind: z.infer<typeof auditEventV1>['kind'],
  now: Date,
  requestId: string,
  { actorId = account.id, result = 'success', detail }: AuditOptionsV1 = {},
) {
  await store.appendAudit({
    eventId: crypto.randomUUID(),
    at: now.toISOString(),
    actorId,
    accountId: account.id,
    scope: accountScopeV1(academicYear, account.id),
    kind,
    result,
    requestId,
    version: account.version,
    maskedIp: null,
    ...(detail && Object.keys(detail).length ? { detail } : {}),
  });
}
export async function revokeChallengesV1(
  tx: StudentPortalPostgresQueryV1,
  accountId: string,
  now: Date,
) {
  await tx.unsafe(
    'UPDATE student_portal.auth_challenge SET consumed_at=$2::timestamptz WHERE account_id=$1::uuid AND consumed_at IS NULL',
    [accountId, now.toISOString()],
  );
}
