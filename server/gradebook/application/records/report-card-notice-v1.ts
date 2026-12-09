import {
  reportCardNoticeSaveSchemaV1,
  reportCardNoticeSizeSchemaV1,
  type ReportCardNoticeResponseV1,
} from '../../../../shared/gradebook-contracts/records/report-card-notice-v1';
import type { GradebookPostgresTransactionalPortV1 } from '../../persistence/postgres/postgres-database-v1';

const failure = (
  state: Exclude<ReportCardNoticeResponseV1['state'], 'ready'>,
): ReportCardNoticeResponseV1 => ({ contractVersion: 1, state });

/** The one row of admin-preferences 0003: read by whoever opens the Boletim, written by any of
 * them; the last text written is the school's. */
export function createReportCardNoticeServiceV1(database: GradebookPostgresTransactionalPortV1) {
  return {
    async read(): Promise<ReportCardNoticeResponseV1> {
      try {
        const rows = await database.query<{ notice: unknown; size: unknown }>(
          'SELECT notice,size FROM admin_preferences.report_card_notice_v1 WHERE id=1',
          [],
        );
        const notice = rows[0]?.notice;
        const size = reportCardNoticeSizeSchemaV1.safeParse(rows[0]?.size);
        return {
          contractVersion: 1,
          state: 'ready',
          notice: typeof notice === 'string' ? notice : '',
          size: size.success ? size.data : 'medium',
        };
      } catch {
        return failure('unavailable');
      }
    },

    async save(actorId: string, input: unknown): Promise<ReportCardNoticeResponseV1> {
      const parsed = reportCardNoticeSaveSchemaV1.safeParse(input);
      if (!parsed.success) return failure('invalid-request');
      try {
        await database.transaction((db) =>
          db.executeNative(
            `INSERT INTO admin_preferences.report_card_notice_v1(id,notice,size,updated_by)
             VALUES(1,$1,$2,$3::uuid)
             ON CONFLICT(id) DO UPDATE SET notice=excluded.notice,size=excluded.size,
               updated_by=excluded.updated_by,updated_at=statement_timestamp()`,
            [parsed.data.notice, parsed.data.size, actorId],
          ),
        );
        return {
          contractVersion: 1,
          state: 'ready',
          notice: parsed.data.notice,
          size: parsed.data.size,
        };
      } catch {
        return failure('unavailable');
      }
    },
  };
}
