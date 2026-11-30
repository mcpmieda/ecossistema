import { schoolDateTimeTextV1 } from '../../shared/locale-format-v1';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, Card } from '@heroui/react';
import { healthDeadlineV1 } from '../../shared/health-io-v1';
import { HealthAccessErrorV1, postHealthV1 } from './system-health-controller-v1';

export type HealthReadStateV1<T, A> = {
  data: T | null;
  /** What was asked (a page of the history or of the occurrences). */
  arg: A;
  loading: boolean;
  error: 'denied' | 'unavailable' | null;
};

/**
 * The read of one monitoring analysis, the same for all of them: once when it opens and on its
 * button, never on a clock. Hiding the page or the window cancels it and drops the data (a denial
 * stays shown); after a denial nothing is read again. `load` must be stable.
 */
export function useHealthReadV1<T, A>(
  load: (arg: A, signal: AbortSignal) => Promise<T>,
  first: NoInfer<A>,
  onDenied: () => void,
) {
  const [state, setState] = useState<HealthReadStateV1<T, A>>(() => ({
    data: null,
    arg: first,
    loading: false,
    error: null,
  }));
  const [now, setNow] = useState(Date.now);
  const active = useRef<AbortController | null>(null),
    denied = useRef(false);
  const read = useCallback(
    async (arg: A) => {
      if (active.current || denied.current || document.visibilityState === 'hidden') return;
      const controller = new AbortController();
      active.current = controller;
      setState({ data: null, arg, loading: true, error: null });
      try {
        const data = await healthDeadlineV1((signal) => load(arg, signal), 6000, controller.signal);
        if (controller.signal.aborted || active.current !== controller) return;
        setNow(Date.now());
        setState({ data, arg, loading: false, error: null });
      } catch (error) {
        if (controller.signal.aborted || active.current !== controller) return;
        denied.current = error instanceof HealthAccessErrorV1;
        setState({
          data: null,
          arg,
          loading: false,
          error: denied.current ? 'denied' : 'unavailable',
        });
        if (denied.current) onDenied();
      } finally {
        if (active.current === controller) active.current = null;
      }
    },
    [load, onDenied],
  );
  useEffect(() => {
    void read(first);
    const hide = () => {
      active.current?.abort();
      active.current = null;
      setState({ data: null, arg: first, loading: false, error: denied.current ? 'denied' : null });
    };
    const visibility = () => {
      if (document.visibilityState === 'hidden') hide();
      else setNow(Date.now());
    };
    window.addEventListener('pagehide', hide);
    document.addEventListener('visibilitychange', visibility);
    const timer = setInterval(() => setNow(Date.now()), 15_000);
    return () => {
      active.current?.abort();
      active.current = null;
      clearInterval(timer);
      window.removeEventListener('pagehide', hide);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [read, first]);
  return { state, now, read };
}

/** When the sample was taken: a summary says when it was generated, a measurement when observed. */
type Sample = { state: string; generatedAt?: string; observedAt?: string };
type Props<T extends Sample> = Readonly<{
  title: string;
  description: string;
  refreshLabel: string;
  route: string;
  bytes: number;
  freshMs?: number;
  validate: (input: unknown) => input is T;
  onDenied: () => void;
  children: (data: T) => ReactNode;
}>;
function Reader<T extends Sample>({
  route,
  bytes,
  validate,
  onDenied,
  refreshLabel,
  freshMs = 120_000,
  children,
}: Props<T>) {
  const load = useCallback(
    (_arg: null, signal: AbortSignal) => postHealthV1(route, {}, validate, signal, bytes),
    [route, bytes, validate],
  );
  const { state, now, read } = useHealthReadV1(load, null, onDenied);
  const stamp = state.data?.generatedAt ?? state.data?.observedAt;
  const age = stamp ? now - Date.parse(stamp) : Infinity;
  const fresh = age >= -5000 && age <= freshMs;
  let message = 'Consulte para obter os dados.';
  if (state.loading) message = 'Consultando…';
  else if (state.error === 'denied') message = 'Acesso não autorizado. Os dados foram removidos.';
  else if (state.error || state.data?.state === 'unavailable')
    message = 'Consulta indisponível. Nenhum valor foi estimado.';
  else if (state.data?.state === 'unconfigured') message = 'Fonte ainda não configurada.';
  else if (state.data && !fresh)
    message = 'Consulta desatualizada. Atualize para consultar os dados.';
  else if (stamp) message = `Consulta: ${schoolDateTimeTextV1(stamp)} (Bahia)`;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted" role={state.error ? 'alert' : 'status'}>
          {message}
        </p>
        <Button
          size="sm"
          variant="secondary"
          isDisabled={state.loading || state.error === 'denied'}
          onPress={() => {
            void read(null);
          }}
        >
          {refreshLabel}
        </Button>
      </div>
      {state.data && fresh && state.data.state === 'ok' ? children(state.data) : null}
    </div>
  );
}
/** One analysis of Saúde: it reads as soon as its tab is shown. */
export function HealthOnDemandPanelV1<T extends Sample>(props: Props<T>) {
  return (
    <Card variant="default" className="mt-3 min-w-0 overflow-hidden">
      <Card.Header>
        <Card.Title>{props.title}</Card.Title>
        <Card.Description>{props.description}</Card.Description>
      </Card.Header>
      <Card.Content>
        <Reader {...props} />
      </Card.Content>
    </Card>
  );
}
