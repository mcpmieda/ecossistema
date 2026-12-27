import { z } from 'zod';
import {
  SCHOOL_YEAR_CONTRACT_VERSION_V1,
  schoolYearRequestSchemaV1,
  schoolYearResponseSchemaV1,
  type SchoolYearRequestV1,
  type SchoolYearResponseV1,
} from '../../../../shared/gradebook-contracts/settings/school-year-contract-v1';
import {
  dayAfterV1,
  nextWeekdayV1,
  schoolCalendarDaysV1,
  schoolYearSpanOfV1,
} from '../../../../shared/student-portal-contracts/school-calendar-v1';
import { FIRST_RECONCILIATION_YEAR_V1 } from '../../../../shared/student-identity/reconciliation-v1';
import { pendingCountV1 } from '../../../student-identity/reconciliation/queries-v1';
import { lockYearResetV1 } from '../../../student-portal/integration/year-reset/proof-v1';
import type { PortalAuditActorV1 } from '../../../student-portal/integration/year-reset/writer-v1';
import {
  requireTransactionDatabaseV1,
  type GradebookPostgresTransactionV1,
  type GradebookPostgresWritePortV1,
} from '../../persistence/postgres/postgres-database-v1';
import { SCHOOL_TODAY_SQL_V1 } from '../school-year-v1';
import { removeSchoolYearV1 } from './school-year-removal-v1';

const rowsV1 = z.array(
  z
    .object({
      year: z.number().int(),
      starts_on: z.iso.date().nullable(),
      // The database port gives a boolean as 0 or 1 and a JSON column as text.
      started: z.coerce.boolean(),
      days_json: z
        .string()
        .transform((text) => schoolCalendarDaysV1.parse(JSON.parse(text)))
        .nullable(),
      list_until: z.iso.date().nullable(),
      today: z.iso.date(),
    })
    .transform(({ starts_on, days_json, list_until, ...row }) => ({
      ...row,
      listUntil: list_until,
      startsOn: starts_on,
      lastDay: starts_on && days_json ? schoolYearSpanOfV1(days_json)!.lastDay : null,
    })),
);

/**
 * The years, newest first, and when the next one can be opened: once the last reading of the
 * frequência of the newest is behind, on the weekday after its last school day, so the two years
 * never dispute the Coletor.
 */
async function schoolYearsV1(tx: GradebookPostgresTransactionV1) {
  const rows = rowsV1.parse(
    await tx.query(
      `SELECT y.academic_year::integer AS year,y.starts_on::text AS starts_on,y.started,
        c.days_json,a.lista_alunos_ate::text AS list_until,${SCHOOL_TODAY_SQL_V1}::text AS today
      FROM student_portal.school_year_v1 y LEFT JOIN student_portal.school_calendar_v1 c USING(academic_year)
        LEFT JOIN gradebook.ano_letivo a ON a.ano=y.academic_year
      ORDER BY y.academic_year DESC`,
      [],
    ),
  );
  const years = rows.map(({ today: _today, ...row }) => row);
  const [newest] = rows;
  if (!newest) return { years, next: null };
  const opensOn = newest.lastDay && dayAfterV1(nextWeekdayV1(newest.lastDay));
  return {
    years,
    next: {
      year: newest.year + 1,
      opensOn,
      open: opensOn !== null && opensOn <= newest.today,
      pending: await pendingCountV1(tx, newest.year),
    },
  };
}

/** Until when the Coletor reads the year's student list, from its next question on. */
async function saveListUntilV1(
  tx: GradebookPostgresTransactionV1,
  { year, listUntil }: Extract<SchoolYearRequestV1, { operation: 'save-list-until' }>,
): Promise<SchoolYearResponseV1> {
  const contractVersion = SCHOOL_YEAR_CONTRACT_VERSION_V1;
  const { rows } = await tx.executeNative(
    'UPDATE gradebook.ano_letivo SET lista_alunos_ate=NULLIF($2::date,make_date(ano,12,31)) WHERE ano=$1 AND ano>=$3 RETURNING ano',
    [year, listUntil, FIRST_RECONCILIATION_YEAR_V1],
  );
  if (!rows.length) return { contractVersion, state: 'not-found' };
  return { contractVersion, state: 'ready', operation: 'save-list-until', year, listUntil };
}

/** Lists, opens, sets and removes school years. `photoPaths` are the files to erase from the Storage once
 * the removal is committed. */
export async function executeSchoolYearV1(
  database: GradebookPostgresWritePortV1,
  actor: PortalAuditActorV1,
  input: unknown,
): Promise<{ response: SchoolYearResponseV1; photoPaths: readonly string[] }> {
  const parsed = schoolYearRequestSchemaV1.safeParse(input);
  const contractVersion = SCHOOL_YEAR_CONTRACT_VERSION_V1;
  if (!parsed.success)
    return { response: { contractVersion, state: 'invalid-request' }, photoPaths: [] };
  const request = parsed.data;
  const transactional = requireTransactionDatabaseV1(database);
  if (request.operation === 'preview-removal' || request.operation === 'remove') {
    const { response, photoPaths } = await removeSchoolYearV1(transactional, actor, request);
    return { response: schoolYearResponseSchemaV1.parse(response), photoPaths };
  }
  const response = await transactional.transaction(async (tx) => {
    if (request.operation === 'list')
      return {
        contractVersion,
        state: 'ready',
        operation: 'list',
        ...(await schoolYearsV1(tx)),
      };
    await lockYearResetV1(tx, request.year, 'preview');
    if (request.operation === 'save-list-until') return saveListUntilV1(tx, request);
    const { next } = await schoolYearsV1(tx);
    if (!next?.open || next.year !== request.year) return { contractVersion, state: 'not-yet' };
    await tx.query('SELECT student_portal.open_school_year_v1($1::smallint)', [request.year]);
    return { contractVersion, state: 'ready', operation: 'open', year: request.year };
  });
  return { response: schoolYearResponseSchemaV1.parse(response), photoPaths: [] };
}
