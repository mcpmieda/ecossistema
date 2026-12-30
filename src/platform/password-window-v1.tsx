import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AlertDialog, Button } from '@heroui/react';
import {
  LOCK_OPEN_SECONDS_V1,
  LOCK_SIGN_IN_RESULTS_V1,
  type LockSignInResultV1,
} from '../../shared/platform-lock-v1';
import { lockFailureV1, requestLockV1 } from './lock-client-v1';
import { keepPasswordV1, passwordServesV1 } from './password-kept-v1';

/** The page the small window ends on (public/senha-confirmada.js) speaks here. */
export const PASSWORD_CHANNEL_V1 = 'ecossistema-senha';

const NOT_CONFIRMED_V1: Record<LockSignInResultV1, string | null> = {
  confirmado: null,
  cancelado: 'Senha não confirmada: nada mudou.',
  recusado: 'A Microsoft não confirmou que é você: nada mudou.',
  falhou: 'Não foi possível confirmar sua senha. Tente de novo.',
};

/** A small window over the middle of this one; a phone opens a tab. Null when the browser held it. */
function openSmallV1(url: string): Window | null {
  const [width, height] = [500, 680];
  const left = window.screenX + Math.max(0, (window.outerWidth - width) / 2);
  const top = window.screenY + Math.max(0, (window.outerHeight - height) / 2);
  return window.open(
    url,
    PASSWORD_CHANNEL_V1,
    `popup,width=${width},height=${height},left=${left},top=${top}`,
  );
}

/** Asks for the password; resolves with why it was not confirmed, or null. `act`: for one change only. */
export type AskPasswordV1 = (act?: string | null) => Promise<string | null>;

/**
 * The person's Microsoft password, typed at Microsoft in a small window over the Centro (owner decision
 * of 30/12/2026): the page stays where it is, and the password never goes through it. Call `ask` in the
 * click itself, and draw `dialog` once in the screen.
 */
export function usePasswordV1(): { ask: AskPasswordV1; dialog: ReactNode } {
  const [url, setUrl] = useState<string | null>(null);
  const end = useRef<(result: LockSignInResultV1) => void>(() => undefined);
  useEffect(() => () => end.current('cancelado'), []);

  const ask = useCallback<AskPasswordV1>(async (act = null) => {
    if (act === null && passwordServesV1()) return null;
    // Opened in the click: a browser holds back a window that opens by itself later.
    const small = openSmallV1('about:blank');
    try {
      const { authorizeUrl } = await requestLockV1({ operation: 'sign-in', act });
      // Typed minutes ago, in another tab.
      if (authorizeUrl === null) return null;
      const result = await new Promise<LockSignInResultV1>((resolve) => {
        const channel = new BroadcastChannel(PASSWORD_CHANNEL_V1);
        end.current = (how) => {
          channel.close();
          resolve(how);
        };
        channel.onmessage = ({ data }) =>
          end.current(LOCK_SIGN_IN_RESULTS_V1.find((known) => known === data) ?? 'falhou');
        setUrl(authorizeUrl);
        small?.location.replace(authorizeUrl);
      });
      if (result === 'confirmado') keepPasswordV1(LOCK_OPEN_SECONDS_V1);
      return NOT_CONFIRMED_V1[result];
    } catch (error) {
      return lockFailureV1(error);
    } finally {
      setUrl(null);
      small?.close();
    }
  }, []);

  const giveUp = () => end.current('cancelado');
  return {
    ask,
    dialog: (
      <AlertDialog.Backdrop
        isOpen={url !== null}
        onOpenChange={(open) => (open ? undefined : giveUp())}
      >
        <AlertDialog.Container size="sm" placement="center">
          <AlertDialog.Dialog>
            <AlertDialog.Header>
              <AlertDialog.Heading>Confirme que é você</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              <p>Digite sua senha na janela da Microsoft.</p>
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button variant="secondary" onPress={giveUp}>
                Cancelar
              </Button>
              <Button variant="secondary" onPress={() => url && openSmallV1(url)}>
                Abrir a janela
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    ),
  };
}
