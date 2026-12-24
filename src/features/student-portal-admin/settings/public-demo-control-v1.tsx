import { useEffect, useState } from 'react';
import { Button, Switch, buttonVariants } from '@heroui/react';
import { ExternalLink, Presentation } from 'lucide-react';
import {
  PUBLIC_DEMO_ADMIN_PATH_V1,
  PUBLIC_DEMO_URL_V1,
  publicDemoStateSchemaV1,
  type PublicDemoStateV1,
} from '../../../../shared/public-demo-control-v1';
import { DeskCardV1 } from '../../../shared/ui/desk-v1';

async function request(path: string, body: unknown, signal?: AbortSignal) {
  const response = await fetch(path, {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  if (!response.headers.get('cache-control')?.includes('no-store')) throw new Error('unavailable');
  if (!response.ok && response.status !== 409) throw new Error('unavailable');
  return { status: response.status, value: (await response.json()) as unknown };
}

/** The public demonstration's switch: it shows the state the server confirmed, never the one
 * just asked for. */
function PublicDemoSwitchV1({ canWrite }: Readonly<{ canWrite: boolean }>) {
  const [state, setState] = useState<PublicDemoStateV1 | null>(null);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setBusy(true);
    setMessage('Consultando estado…');
    void request(PUBLIC_DEMO_ADMIN_PATH_V1, {}, controller.signal)
      .then(({ value }) => {
        if (!controller.signal.aborted) {
          setState(publicDemoStateSchemaV1.parse(value));
          setMessage('');
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setMessage('Demonstração pública indisponível.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, [attempt]);
  async function change() {
    if (!state || busy) return;
    setBusy(true);
    setMessage('Aguardando confirmação…');
    try {
      const { value, status } = await request(PUBLIC_DEMO_ADMIN_PATH_V1, {
        enabled: !state.enabled,
        expectedRevision: state.revision,
      });
      const result = value as { ok?: unknown; state?: unknown };
      if (typeof result.ok !== 'boolean' || (status === 409) === result.ok)
        throw new Error('invalid');
      setState(publicDemoStateSchemaV1.parse(result.state));
      setMessage(
        result.ok ? '' : 'O estado mudou em outra sessão. Confira antes de tentar novamente.',
      );
    } catch {
      setState(null);
      setMessage('Não foi possível confirmar o estado.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Switch
        size="sm"
        isSelected={state?.enabled ?? false}
        isDisabled={!canWrite || !state || busy}
        onChange={() => void change()}
      >
        <Switch.Content>
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
          Aberta ao público
        </Switch.Content>
      </Switch>
      {message ? (
        <p className="text-xs text-muted">
          <output className="contents">{message}</output>
        </p>
      ) : null}
      {state || busy ? null : (
        <Button size="sm" variant="secondary" onPress={() => setAttempt((value) => value + 1)}>
          Tentar novamente
        </Button>
      )}
      {state?.enabled ? <PublicDemoLinkV1 /> : null}
    </>
  );
}

function PublicDemoLinkV1() {
  return (
    <a
      className={buttonVariants({ size: 'sm', variant: 'secondary' })}
      href={PUBLIC_DEMO_URL_V1}
      target="_blank"
      rel="noreferrer noopener"
    >
      <ExternalLink size={15} aria-hidden />
      Abrir como aluno
    </a>
  );
}

/** The demonstration in the Visão geral. The switch that opens it is the Secretaria's
 * (#1530 A4); the others have its link. */
export function PublicDemoControlV1({
  canWrite,
  controls,
}: Readonly<{ canWrite: boolean; controls: boolean }>) {
  return (
    <DeskCardV1 icon={Presentation} title="Demonstração do Portal">
      {controls ? <PublicDemoSwitchV1 canWrite={canWrite} /> : <PublicDemoLinkV1 />}
    </DeskCardV1>
  );
}
