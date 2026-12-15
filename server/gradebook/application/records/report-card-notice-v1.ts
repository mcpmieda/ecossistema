import {
  recordsReferenceDateSchemaV1,
  reportCardNoticeSaveSchemaV1,
  reportCardNoticeSizeSchemaV1,
  type ReportCardNoticeResponseV1,
} from '../../../../shared/gradebook-contracts/records/report-card-notice-v1';
import type { GradebookPostgresTransactionalPortV1 } from '../../persistence/postgres/postgres-database-v1';

const failure = (
  state: Exclude<ReportCardNoticeResponseV1['state'], 'ready'>,
): ReportCardNoticeResponseV1 => ({ contractVersion: 1, state });

/** The row as the screens take it; no row yet is an empty notice of medium letters, dated today. */
function readyV1(row: { notice: unknown; size: unknown; day: unknown } | undefined) {
  const size = reportCardNoticeSizeSchemaV1.safeParse(row?.size);
  const day = recordsReferenceDateSchemaV1.safeParse(row?.day);
  return {
    contractVersion: 1,
    state: 'ready',
    notice: typeof row?.notice === 'string' ? row.notice : '',
    size: size.success ? size.data : 'medium',
    referenceDate: day.success ? day.data : '',
  } satisfies ReportCardNoticeResponseV1;
}

/** The one row of admin-preferences 0003/0004: the report cards' notice and the Ficha's date, read
 * by whoever opens Boletim e ficha, written by any of them; the last one written is the school's. */
export function createReportCardNoticeServiceV1(database: GradebookPostgresTransactionalPortV1) {
  return {
    async read(): Promise<ReportCardNoticeResponseV1> {
      try {
        const rows = await database.query<{ notice: unknown; size: unknown; day: unknown }>(
          `SELECT notice,size,to_char(reference_date,'YYYY-MM-DD') AS day
           FROM admin_preferences.report_card_notice_v1 WHERE id=1`,
          [],
        );
        return readyV1(rows[0]);
      } catch {
        return failure('unavailable');
      }
    },

    /** Keeps what the save carries (the notice and its size, or the Ficha's date) and answers the
     * row as it is now, the other's latest choices included. */
    async save(actorId: string, input: unknown): Promise<ReportCardNoticeResponseV1> {
      const parsed = reportCardNoticeSaveSchemaV1.safeParse(input);
      if (!parsed.success) return failure('invalid-request');
      const save = parsed.data;
      try {
        type RowV1 = { notice: unknown; size: unknown; day: unknown };
        const written = await database.transaction((db) =>
          'referenceDate' in save
            ? db.executeNative<RowV1>(
                `INSERT INTO admin_preferences.report_card_notice_v1(id,notice,reference_date,updated_by)
                 VALUES(1,'',NULLIF($1,'')::date,$2::uuid)
                 ON CONFLICT(id) DO UPDATE SET reference_date=excluded.reference_date,
                   updated_by=excluded.updated_by,updated_at=statement_timestamp()
                 RETURNING notice,size,to_char(reference_date,'YYYY-MM-DD') AS day`,
                [save.referenceDate, actorId],
              )
            : db.executeNative<RowV1>(
                `INSERT INTO admin_preferences.report_card_notice_v1(id,notice,size,updated_by)
                 VALUES(1,$1,$2,$3::uuid)
                 ON CONFLICT(id) DO UPDATE SET notice=excluded.notice,size=excluded.size,
                   updated_by=excluded.updated_by,updated_at=statement_timestamp()
                 RETURNING notice,size,to_char(reference_date,'YYYY-MM-DD') AS day`,
                [save.notice, save.size, actorId],
              ),
        );
        return readyV1(written.rows[0]);
      } catch {
        return failure('unavailable');
      }
    },
  };
}
