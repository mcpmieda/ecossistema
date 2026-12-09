import { z } from 'zod';

/** The report cards' "Avisos e informações": one text for the whole school. */
export const REPORT_CARD_NOTICE_MAX_V1 = 300;
/** The notice's letter size on the cards. */
export const reportCardNoticeSizeSchemaV1 = z.enum(['small', 'medium', 'large']);
export type ReportCardNoticeSizeV1 = z.infer<typeof reportCardNoticeSizeSchemaV1>;

export const reportCardNoticeSaveSchemaV1 = z
  .object({
    contractVersion: z.literal(1),
    notice: z.string().max(REPORT_CARD_NOTICE_MAX_V1),
    size: reportCardNoticeSizeSchemaV1,
  })
  .strict();

export const reportCardNoticeResponseSchemaV1 = z.discriminatedUnion('state', [
  z
    .object({
      contractVersion: z.literal(1),
      state: z.literal('ready'),
      notice: z.string(),
      size: reportCardNoticeSizeSchemaV1,
    })
    .strict(),
  z
    .object({
      contractVersion: z.literal(1),
      state: z.enum(['invalid-request', 'not-authorized', 'unavailable']),
    })
    .strict(),
]);

export type ReportCardNoticeResponseV1 = z.infer<typeof reportCardNoticeResponseSchemaV1>;
