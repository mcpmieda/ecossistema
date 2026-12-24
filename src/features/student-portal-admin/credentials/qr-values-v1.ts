import { z } from 'zod';
import { printCardV1 } from '../../../../shared/student-portal-contracts/admin-v1';

export type PrintCardV1 = z.infer<typeof printCardV1>;
/** What was drawn: the file a person keeps, made when asked for, and one card's image on screen. */
export type QrArtifactV1 = { file: () => Blob; imageUrl?: string };
const printCardsV1 = z.array(printCardV1).min(1).max(100);
export class QrArtifactErrorV1 extends Error {
  constructor(readonly kind: 'invalid-cards' | 'render-unavailable') {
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
