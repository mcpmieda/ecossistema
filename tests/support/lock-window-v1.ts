import { vi } from 'vitest';
import type { LockSignInResultV1 } from '../../shared/platform-lock-v1';
import { PASSWORD_CHANNEL_V1 } from '../../src/platform/password-window-v1';

/** What the page the small window ends on tells the Centro (public/senha-confirmada.js). */
export function tellPasswordV1(result: string): void {
  const channel = new BroadcastChannel(PASSWORD_CHANNEL_V1);
  channel.postMessage(result);
  setTimeout(() => channel.close(), 50);
}

/** The small window of Microsoft, where the password ends this way as soon as the page is there. */
export function passwordWindowV1(result: LockSignInResultV1 | null = 'confirmado') {
  const went: string[] = [];
  const close = vi.fn();
  const open = vi.spyOn(window, 'open').mockImplementation(
    () =>
      ({
        close,
        location: {
          replace: (url: string) => {
            went.push(url);
            if (result) tellPasswordV1(result);
          },
        },
      }) as unknown as Window,
  );
  return { open, close, went };
}
