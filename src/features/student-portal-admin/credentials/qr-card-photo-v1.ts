import { PhotoAdminClientErrorV1 } from '../../student-photos/admin-client-v1';
import { readCurrentPhotoV1 } from '../../student-photos/catalog-client-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';

const RETRY_DELAYS_MS = [400, 1_200] as const;

const waitV1 = (milliseconds: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    signal.throwIfAborted();
    const timer = setTimeout(done, milliseconds);
    function done() {
      signal.removeEventListener('abort', abort);
      resolve();
    }
    function abort() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal.addEventListener('abort', abort, { once: true });
  });

export type QrCardPhotoReadsV1 = { readPhoto: typeof readCurrentPhotoV1; wait: typeof waitV1 };
export const QR_CARD_PHOTO_READS_V1: QrCardPhotoReadsV1 = {
  readPhoto: readCurrentPhotoV1,
  wait: waitV1,
};

/** The portrait of a student's card. One that keeps failing leaves the card without it; only lost
 * access stops the card. */
export async function readQrCardPhotoV1(
  accountId: string,
  academicYear: number,
  signal: AbortSignal,
  { readPhoto, wait }: QrCardPhotoReadsV1 = QR_CARD_PHOTO_READS_V1,
): Promise<Blob | 'none' | 'unavailable'> {
  for (let attempt = 0; ; attempt++) {
    try {
      const subject = { source: 'portal' as const, academicYear, accountIds: [accountId] };
      return (await readPhoto(subject, null, signal)) ?? 'none';
    } catch (error) {
      signal.throwIfAborted();
      if (
        error instanceof PhotoAdminClientErrorV1 &&
        (error.code === 'unauthenticated' || error.code === 'forbidden')
      )
        throw new PortalClientErrorV1(error.code);
      const delay = RETRY_DELAYS_MS[attempt];
      if (delay === undefined) return 'unavailable';
      await wait(delay, signal);
    }
  }
}
