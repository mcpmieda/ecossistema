import { z } from 'zod';
import type { AdminCommandV1 } from '../../../shared/student-portal-contracts/admin-v1';
import {
  ADMIN_OVERVIEW_ACCOUNT_LIMIT_V2,
  adminReadResponseV2,
} from '../../../shared/student-portal-contracts/admin-read-v2';
import { academicVersionSchemaV1 } from '../../../shared/gradebook-contracts/student-portal/academic-revision-v1';
import { SCHOOL_YEAR_SQL_V1 } from '../../gradebook/application/school-year-v1';
import { AcademicStudentReaderPostgresV1 } from '../academic/academic-reader-v1';
import { schoolYearInCourseV1 } from '../auth/student-years-v1';
import { accountScopeV1, authNowV1, yearTransactionV1 } from '../auth/transaction-v1';
import {
  appendAuditEventsV1,
  receiptExpiresAtV1,
  replayReceiptV1,
  type StudentPortalPostgresQueryV1,
  type StudentPortalPostgresSqlV1,
} from '../persistence/postgres-persistence-v1';
import { readLatestSourceBatchV2 } from '../publication/scoped-source-v2';
import { accountsScopeVersionV1, adminDigestV1 } from './common-v1';

/**
 * An account nobody can open any more: its student is not enrolled in the school year in course nor
 * in a later one. Before the classes of a new year begin the year in course is still the one before,
 * so who finished it, or is only enrolled for the next one, is never here. With no year in course,
 * whoever is enrolled in any of them stays.
 */
const REMOVABLE_SQL_V1 = `NOT EXISTS(SELECT 1 FROM student_portal.student_year_v1 s
    WHERE s.student_uid=a.student_uid AND s.academic_year>=COALESCE(${SCHOOL_YEAR_SQL_V1},0)
      AND s.class_id IS NOT NULL AND COALESCE(s.status,0) NOT IN (3,4,5))`;

const rowsV1 = z.array(
  z.object({
    id: z.uuid(),
    academic_year: z.number().int().nullable(),
    student_id: z.number().int().nullable(),
    name: z.string().nullable(),
    class_name: z.string().nullable(),
    status: z.number().int().nullable(),
    last_grade: z.boolean().nullable(),
  }),
);

/** Who of these students the school approved in that year, by the same reading of the Portal. */
async function approvedV1(
  tx: StudentPortalPostgresQueryV1,
  students: readonly { accountId: string; academicYear: number; studentId: number }[],
) {
  const approved = new Set<string>();
  const reader = new AcademicStudentReaderPostgresV1();
  const byStudent = new Map(students.map((student) => [student.studentId, student]));
  for (const row of await readLatestSourceBatchV2(tx, [...byStudent.keys()])) {
    const { accountId, academicYear, studentId } = byStudent.get(Number(row.student_id))!;
    const revision = academicVersionSchemaV1.parse(row.revision);
    const source = reader.projectPreparedSourceV2({ academicYear, studentId }, revision, {
      ...z.record(z.string(), z.unknown()).parse(row.payload_json),
      year_points: row.year_points,
      closed_terms: row.closed_terms,
      account_id: accountId,
      data_version: revision,
    });
    if (source?.student.profile.result === 'approved') approved.add(accountId);
  }
  return approved;
}

/** The accounts to remove, each with the last class of its student and why it is here. */
export async function readRemovableAccountsV1(
  tx: StudentPortalPostgresQueryV1,
  requestId: string,
  now: Date,
) {
  const rows = rowsV1.parse(
    Array.from(
      await tx.unsafe(
        `SELECT a.id,l.academic_year,l.student_id,l.name,l.class_name,l.status,l.grade=y.last_grade AS last_grade
        FROM student_portal.account a
        LEFT JOIN LATERAL (SELECT * FROM student_portal.student_year_v1 s WHERE s.student_uid=a.student_uid
          ORDER BY s.class_id IS NOT NULL DESC,s.academic_year DESC LIMIT 1) l ON true
        LEFT JOIN (SELECT academic_year,max(grade) AS last_grade FROM student_portal.student_year_v1
          GROUP BY academic_year) y ON y.academic_year=l.academic_year
        WHERE ${REMOVABLE_SQL_V1} ORDER BY l.class_name,l.name,a.id LIMIT ${ADMIN_OVERVIEW_ACCOUNT_LIMIT_V2}`,
      ),
    ),
  );
  const academicYear = await schoolYearInCourseV1(tx);
  const leftV1 = (status: number | null) => [3, 4, 5].includes(status ?? 0);
  const finished = await approvedV1(
    tx,
    rows.flatMap((row) =>
      row.last_grade && !leftV1(row.status)
        ? [{ accountId: row.id, academicYear: row.academic_year!, studentId: row.student_id! }]
        : [],
    ),
  );
  const reasonOf = (row: (typeof rows)[number]) => {
    if (leftV1(row.status)) return 'left' as const;
    return finished.has(row.id) ? ('finished' as const) : ('without-class' as const);
  };
  return adminReadResponseV2.parse({
    contractVersion: 2,
    requestId,
    observedAt: now.toISOString(),
    state: 'removable-accounts',
    academicYear,
    scopeVersion: await accountsScopeVersionV1(tx, academicYear),
    items: rows.map((row) => ({
      accountId: row.id,
      name: row.name ?? '',
      classLabel: row.class_name ?? '',
      academicYear: row.academic_year ?? academicYear,
      reason: reasonOf(row),
    })),
  });
}

/** Removes the accounts, with their cards, passwords and sessions; the marks, the photo and the books
 * are the person's and stay. Each one is in the audit with the student's name. */
export async function removeAccountsV1(
  sql: StudentPortalPostgresSqlV1,
  actor: string,
  command: Extract<AdminCommandV1, { operation: 'accounts-remove' }>,
) {
  const { academicYear } = command;
  const ids = command.accountIds.map((id) => id.toLowerCase());
  return yearTransactionV1(sql, academicYear, async (tx, store) => {
    const now = await authNowV1(tx);
    const digest = adminDigestV1(command);
    const receiptActor = `accounts-remove:${actor}`;
    const replay = await replayReceiptV1(
      tx,
      store,
      command.idempotencyKey,
      receiptActor,
      digest,
      now,
      'student-portal-accounts-remove-conflict',
    );
    if (replay) return replay;
    // Another year may be changing the same accounts: the rows of all of them, then the accounts.
    await tx.unsafe(
      'SELECT academic_year FROM student_portal.academic_revision ORDER BY academic_year FOR UPDATE',
    );
    if (
      (await schoolYearInCourseV1(tx)) !== academicYear ||
      (await accountsScopeVersionV1(tx, academicYear)) !== command.expectedVersion
    )
      throw new Error('student-portal-accounts-remove-conflict');
    const locked = await tx.unsafe(
      `SELECT a.id,a.version::text FROM student_portal.account a
      WHERE a.id IN (SELECT value::uuid FROM jsonb_array_elements_text($1::text::jsonb)) AND ${REMOVABLE_SQL_V1}
      ORDER BY a.id FOR UPDATE OF a`,
      [JSON.stringify(ids)],
    );
    if (locked.length !== ids.length) throw new Error('student-portal-accounts-remove-conflict');
    await appendAuditEventsV1(
      tx,
      locked.map((account) => ({
        eventId: crypto.randomUUID(),
        at: now.toISOString(),
        actorId: actor,
        accountId: String(account.id),
        scope: accountScopeV1(academicYear, String(account.id)),
        kind: 'account-removed',
        result: 'success',
        requestId: command.idempotencyKey,
        version: Number(account.version),
        maskedIp: null,
      })),
    );
    await tx.unsafe(
      `DELETE FROM student_portal.account
      WHERE id IN (SELECT value::uuid FROM jsonb_array_elements_text($1::text::jsonb))`,
      [JSON.stringify(ids)],
    );
    // The version of every year's list sums the accounts: what these summed goes on in its own count,
    // or a list read before could look current again.
    await tx.unsafe(
      'UPDATE student_portal.academic_revision SET portal_link_counter=portal_link_counter+$1::bigint,updated_at=now()',
      [locked.reduce((sum, account) => sum + Number(account.version), 1)],
    );
    const operationId = crypto.randomUUID();
    const version = await accountsScopeVersionV1(tx, academicYear);
    await store.saveIdempotency({
      key: command.idempotencyKey,
      actorId: receiptActor,
      requestDigest: digest,
      operationId,
      version,
      expiresAt: receiptExpiresAtV1(now),
    });
    return { operationId, version };
  });
}
