import { z } from 'zod';
import {
  adminCommandV1,
  type AdminCommandV1,
} from '../../../shared/student-portal-contracts/admin-v1';
import {
  calendarStartV1,
  schoolCalendarDaysV1,
  type SchoolCalendarV1,
} from '../../../shared/student-portal-contracts/school-calendar-v1';
import {
  schoolBellsDaysV1,
  type SchoolBellsV1,
} from '../../../shared/student-portal-contracts/school-bells-v1';
import {
  receiptExpiresAtV1,
  replayReceiptV1,
  type StudentPortalPostgresQueryV1,
  type StudentPortalPostgresSqlV1,
} from '../persistence/postgres-persistence-v1';
import { schoolIsoDateV1 } from '../../../shared/locale-format-v1';
import { authNowV1, yearTransactionV1 } from '../auth/transaction-v1';
import { adminDigestV1 } from './common-v1';

/*
 * The school's documents of the year, marked in the ADM: the Calendário escolar (never more than
 * 200 school days) and the Horário das aulas (each lesson and the break, per shift and weekday, in
 * order, no overlap, one break at most); the contract checks both. Each is one row per year,
 * written whole with the version read (two admins never overwrite each other) and audited as a
 * settings change. Table and column names are literals here, never client input.
 */
const DOCUMENTS_V1 = {
  calendar: { table: 'school_calendar_v1', column: 'days_json', name: 'school-calendar' },
  bells: { table: 'school_bells_v1', column: 'bells_json', name: 'school-bells' },
} as const;
type DocumentV1 = (typeof DOCUMENTS_V1)[keyof typeof DOCUMENTS_V1];
type DocumentCommandV1 = Extract<
  AdminCommandV1,
  { operation: 'school-calendar-set' | 'school-bells-set' }
>;

async function readDocumentV1(
  tx: StudentPortalPostgresQueryV1,
  document: DocumentV1,
  academicYear: number,
) {
  const rows = await tx.unsafe(
    `SELECT ${document.column} AS value,version FROM student_portal.${document.table} WHERE academic_year=$1`,
    [academicYear],
  );
  if (!rows.length) return null;
  const row = rows[0]!;
  return {
    version: z.coerce.number().int().positive().parse(row.version),
    value: typeof row.value === 'string' ? JSON.parse(row.value) : row.value,
  };
}

/** The first school day in force of a year's calendar; null while it is a draft, or has none. */
async function readStartsOnV1(tx: StudentPortalPostgresQueryV1, academicYear: number) {
  const rows = await tx.unsafe(
    'SELECT starts_on::text AS starts_on FROM student_portal.school_calendar_v1 WHERE academic_year=$1',
    [academicYear],
  );
  return z.iso
    .date()
    .nullable()
    .parse(rows[0]?.starts_on ?? null);
}

export async function readSchoolCalendarV1(
  tx: StudentPortalPostgresQueryV1,
  academicYear: number,
): Promise<SchoolCalendarV1 | null> {
  const stored = await readDocumentV1(tx, DOCUMENTS_V1.calendar, academicYear);
  return (
    stored && {
      academicYear,
      version: stored.version,
      days: schoolCalendarDaysV1.parse(stored.value),
      startsOn: await readStartsOnV1(tx, academicYear),
    }
  );
}

export async function readSchoolBellsV1(
  tx: StudentPortalPostgresQueryV1,
  academicYear: number,
): Promise<SchoolBellsV1 | null> {
  const stored = await readDocumentV1(tx, DOCUMENTS_V1.bells, academicYear);
  return (
    stored && {
      academicYear,
      version: stored.version,
      bells: schoolBellsDaysV1.parse(stored.value),
    }
  );
}

function setDocumentV1(
  sql: StudentPortalPostgresSqlV1,
  actor: string,
  command: DocumentCommandV1,
  document: DocumentV1,
  value: unknown,
  settle?: (tx: StudentPortalPostgresQueryV1, now: Date) => Promise<void>,
) {
  return yearTransactionV1(sql, command.academicYear, async (tx, store) => {
    const now = await authNowV1(tx);
    const digest = adminDigestV1(command);
    const receiptActor = `${document.name}:${actor}`;
    const replay = await replayReceiptV1(
      tx,
      store,
      command.idempotencyKey,
      receiptActor,
      digest,
      now,
      `student-portal-${document.name}-idempotency-conflict`,
    );
    if (replay) return replay;
    const current = await tx.unsafe(
      `SELECT version FROM student_portal.${document.table} WHERE academic_year=$1 FOR UPDATE`,
      [command.academicYear],
    );
    const version = current.length ? Number(current[0]!.version) : 0;
    if (version !== command.expectedVersion)
      throw new Error(`student-portal-${document.name}-version-conflict`);
    const next = version + 1;
    await tx.unsafe(
      `INSERT INTO student_portal.${document.table}(academic_year,${document.column},version,updated_at,updated_by)
       VALUES($4,$1::text::jsonb,$2,statement_timestamp(),$3::uuid)
       ON CONFLICT(academic_year) DO UPDATE SET ${document.column}=EXCLUDED.${document.column},
         version=EXCLUDED.version,updated_at=EXCLUDED.updated_at,updated_by=EXCLUDED.updated_by`,
      [JSON.stringify(value), next, actor, command.academicYear],
    );
    await settle?.(tx, now);
    const operationId = crypto.randomUUID();
    await store.appendAudit({
      eventId: crypto.randomUUID(),
      at: now.toISOString(),
      actorId: actor,
      accountId: null,
      scope: { kind: 'school', academicYear: command.academicYear },
      kind: 'settings-changed',
      result: 'success',
      requestId: command.idempotencyKey,
      version: next,
      maskedIp: null,
    });
    await store.saveIdempotency({
      key: command.idempotencyKey,
      actorId: receiptActor,
      requestDigest: digest,
      operationId,
      version: next,
      expiresAt: receiptExpiresAtV1(now),
    });
    return { operationId, version: next };
  });
}

export async function setSchoolCalendarV1(
  sql: StudentPortalPostgresSqlV1,
  actorId: string,
  input: Extract<AdminCommandV1, { operation: 'school-calendar-set' }>,
) {
  const actor = z.uuid().parse(actorId).toLowerCase();
  const command = adminCommandV1.parse(input);
  if (command.operation !== 'school-calendar-set')
    throw new Error('student-portal-school-calendar-invalid-request');
  const days = [...command.days].sort((left, right) => left.date.localeCompare(right.date));
  return setDocumentV1(sql, actor, command, DOCUMENTS_V1.calendar, days, async (tx, now) => {
    const current = await readStartsOnV1(tx, command.academicYear);
    const startsOn = calendarStartV1(days, current, schoolIsoDateV1(now));
    if (startsOn === undefined) throw new Error('student-portal-school-calendar-invalid-request');
    if (startsOn === current) return;
    // Another first day turns the whole school to another year, on it or at once: never unasked.
    if (command.confirmStartsOn !== startsOn)
      throw new Error('student-portal-school-calendar-start-conflict');
    await tx.unsafe(
      'UPDATE student_portal.school_calendar_v1 SET starts_on=$2::date WHERE academic_year=$1',
      [command.academicYear, startsOn],
    );
  });
}

export async function setSchoolBellsV1(
  sql: StudentPortalPostgresSqlV1,
  actorId: string,
  input: Extract<AdminCommandV1, { operation: 'school-bells-set' }>,
) {
  const actor = z.uuid().parse(actorId).toLowerCase();
  const command = adminCommandV1.parse(input);
  if (command.operation !== 'school-bells-set')
    throw new Error('student-portal-school-bells-invalid-request');
  return setDocumentV1(sql, actor, command, DOCUMENTS_V1.bells, command.bells);
}
