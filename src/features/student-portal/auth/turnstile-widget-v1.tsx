import { useEffect, useRef, useState } from 'react';
import { Button } from '@heroui/react/button';
import { TURNSTILE_ACTION_V1 } from '../../../../shared/student-portal-contracts/auth-v1';
import { PORTAL_ORIGIN_V1 } from '../../../../shared/student-portal-contracts/core-v1';

interface TurnstileApiV1 {
  render(container: HTMLElement, options: Record<string, unknown>): string | undefined;
  remove(id: string): void;
}
type RiskCallbacksV1 = {
  token: (token: string) => void;
  unavailable: () => void;
  expired: () => void;
};
export type RiskMountV1 = (
  container: HTMLElement,
  sitekey: string,
  callbacks: RiskCallbacksV1,
) => () => void;
declare global {
  interface Window {
    turnstile?: TurnstileApiV1;
  }
}

const PORTAL_HOSTNAME_V1 = new URL(PORTAL_ORIGIN_V1).hostname;

/** Public sitekey only. The widget's single-use token is verified by the existing server. */
const mountTurnstileV1: RiskMountV1 = (container, sitekey, callbacks) => {
  let disposed = false,
    widget: string | undefined,
    script: HTMLScriptElement | undefined,
    timer: ReturnType<typeof setTimeout> | undefined;
  const fail = () => {
    clearTimeout(timer);
    if (!disposed) callbacks.unavailable();
  };
  const expire = () => {
    clearTimeout(timer);
    if (!disposed) callbacks.expired();
  };
  const render = () => {
    if (disposed) return;
    if (!window.turnstile) {
      fail();
      return;
    }
    try {
      widget = window.turnstile.render(container, {
        sitekey,
        action: TURNSTILE_ACTION_V1,
        size: 'flexible',
        language: 'pt-BR',
        'response-field': false,
        retry: 'never',
        'refresh-expired': 'never',
        'refresh-timeout': 'never',
        callback: (token: string) => {
          if (!disposed) {
            clearTimeout(timer);
            callbacks.token(token);
          }
        },
        'error-callback': fail,
        'unsupported-callback': fail,
        'expired-callback': expire,
        'timeout-callback': expire,
      });
      if (!widget) fail();
    } catch {
      fail();
    }
  };
  timer = setTimeout(fail, 120_000);
  if (!sitekey || location.hostname !== PORTAL_HOSTNAME_V1) fail();
  else if (window.turnstile) render();
  else {
    script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.onload = render;
    script.onerror = fail;
    document.head.appendChild(script);
  }
  return () => {
    disposed = true;
    clearTimeout(timer);
    if (widget) window.turnstile?.remove(widget);
    script?.remove();
    container.replaceChildren();
  };
};

export function StudentRiskWidgetV1({
  sitekey,
  onToken,
  mount = mountTurnstileV1,
}: Readonly<{
  sitekey: string;
  onToken: (token: string | null) => void;
  mount?: RiskMountV1;
}>) {
  const container = useRef<HTMLDivElement>(null);
  const callback = useRef(onToken);
  callback.current = onToken;
  const [retry, setRetry] = useState(0);
  const [message, setMessage] = useState<string>();
  useEffect(() => {
    callback.current(null);
    setMessage(undefined);
    return mount(container.current!, sitekey, {
      token: (token) => {
        setMessage(undefined);
        callback.current(token);
      },
      unavailable: () => {
        callback.current(null);
        setMessage('A verificação de segurança está indisponível.');
      },
      expired: () => {
        callback.current(null);
        setMessage('A verificação terminou. Faça uma nova verificação.');
      },
    });
  }, [sitekey, mount, retry]);
  return (
    <div className="pa-risk-widget">
      <div ref={container} aria-label="Verificação de segurança" />
      {message ? (
        <div role="alert">
          <p>{message}</p>
          <Button size="sm" variant="secondary" onPress={() => setRetry((v) => v + 1)}>
            Verificar novamente
          </Button>
        </div>
      ) : null}
    </div>
  );
}
