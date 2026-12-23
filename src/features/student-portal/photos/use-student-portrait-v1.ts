import { useEffect, useState } from 'react';
import {
  createPortraitClientV1,
  type PortraitClientV1,
  type PortraitObjectV1,
} from './portrait-client-v1';

const defaultClient = createPortraitClientV1();
const dispose = (photo: PortraitObjectV1 | undefined) => {
  try {
    photo?.dispose();
  } catch {
    /* Optional media cleanup cannot interrupt logout. */
  }
};

/** Read once for the signed-in account, whatever school year is on screen. No polling, persistence,
 * focus listener, session transition or academic dependency. */
export function useStudentPortraitV1(
  accountId: string | null,
  client: PortraitClientV1 = defaultClient,
): string | undefined {
  const [shown, setShown] = useState<{
    accountId: string;
    client: PortraitClientV1;
    photo: PortraitObjectV1;
  }>();
  useEffect(() => {
    if (!accountId) return;
    const controller = new AbortController();
    let held: PortraitObjectV1 | undefined;
    // StrictMode's abandoned initial setup must not cause a duplicate network download.
    void Promise.resolve()
      .then(() => (controller.signal.aborted ? undefined : client(accountId, controller.signal)))
      .then((photo) => {
        if (controller.signal.aborted) {
          dispose(photo);
          return;
        }
        held = photo;
        setShown(photo && { accountId, client, photo });
      })
      .catch(() => undefined);
    // The account owns the photo on screen: another one or a logout releases it at once.
    return () => {
      controller.abort();
      dispose(held);
      setShown(undefined);
    };
  }, [accountId, client]);
  return accountId && shown?.accountId === accountId && shown.client === client
    ? shown.photo.src
    : undefined;
}
