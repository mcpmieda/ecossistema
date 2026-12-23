import { z } from 'zod';
import { printCardV1 } from '../../../../shared/student-portal-contracts/admin-v1';
export type PrintCardV1 = z.infer<typeof printCardV1>;
export type PrintModeV1 = PrintCardV1['mode'];
const printCardsV1 = z.array(printCardV1).min(1).max(100);
export type QrArtifactV1 = { blob: Blob; format: 'pdf' | 'png'; count: number; pages: number };
export const PRINT_MODES_V1: Record<PrintModeV1, string> = {
  'qr-only': 'Somente QR',
  'qr-name': 'QR + nome',
};
export class QrArtifactErrorV1 extends Error {
  constructor(readonly kind: 'invalid-cards' | 'render-unavailable' | 'text-does-not-fit') {
    super('portal-qr-artifact-' + kind);
  }
}
/** The cards of a class: one of each student, all printed the same way. */
export function validatePrintCardsV1(input: unknown): PrintCardV1[] {
  const parsed = printCardsV1.safeParse(input);
  if (
    !parsed.success ||
    new Set(parsed.data.map((c) => c.accountId.toLowerCase())).size !== parsed.data.length ||
    new Set(parsed.data.map((c) => c.qr)).size !== parsed.data.length ||
    parsed.data.some((c) => c.mode !== parsed.data[0]!.mode)
  )
    throw new QrArtifactErrorV1('invalid-cards');
  return parsed.data;
}
