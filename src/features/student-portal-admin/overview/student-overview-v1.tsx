import { useCallback, type ReactNode } from 'react';
import { Button, Chip } from '@heroui/react';
import { Activity, LayoutDashboard } from 'lucide-react';
import { DeskCardV1, DeskV1 } from '../../../shared/ui/desk-v1';
import { LiveReadNoticeV1 } from '../../../shared/live-data/live-read-notice-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { AccountsErrorV1 } from '../accounts/accounts-presentation-v1';
import { PortalPanelV1, usePanelScopeV1 } from '../shared/panel-scope-v1';
import {
  OverviewDashboardV1,
  type AccountsViewV1,
  type OverviewCountsV1,
} from './overview-dashboard-v1';
import { OverviewClassesV1, ZERO_COUNTS_V1 } from './overview-classes-v1';
import {
  operationDateV1,
  authorizationLostV1,
  useOperationalReadV1,
  type OperationsPropsV1,
} from './operations-values-v1';
import './student-overview-v1.css';

const healthLabels = {
  normal: 'Operando normalmente',
  attention: 'Atenção',
  intervention: 'Intervenção necessária',
} as const;
const healthColors = { normal: 'success', attention: 'warning', intervention: 'danger' } as const;

/** The Visão geral reads the whole school, every class at once: choosing a class only changes
 * whose numbers are shown. */
type OverviewPropsV1 = Omit<OperationsPropsV1, 'scope' | 'scopeLabel'> & {
  academicYear: number;
  /** The Portal's public demonstration, under the panel. */
  demo?: ReactNode;
  onOpenAccounts?: (view: AccountsViewV1) => void;
  onOpenSessions?: () => void;
};

export function StudentOverviewV1(props: Readonly<OverviewPropsV1>) {
  return <OverviewBodyV1 key={props.identityKey + props.canWrite} {...props} />;
}
/** A lost authorization, a rate limit or no network ends the whole read (the summary on screen
 * stays with its notice); other failures leave a part empty. */
const stopsReadV1 = (reason: unknown) =>
  reason instanceof PortalClientErrorV1 &&
  (authorizationLostV1(reason) || ['rate-limited', 'network-error'].includes(reason.state));

/** The fallback keeps health observable when the business summary is unavailable. */
async function fallbackHealthV1(
  { client, academicYear }: Readonly<OverviewPropsV1>,
  signal: AbortSignal,
) {
  let health = null;
  try {
    const result = await client.query(
      {
        contractVersion: 1,
        operation: 'health',
        scope: { kind: 'school', academicYear },
        page: { limit: 1 },
      },
      signal,
    );
    if (result.state === 'health') health = result.status;
  } catch (error) {
    if (stopsReadV1(error)) throw error;
  }
  signal.throwIfAborted();
  return health;
}

/** The service's own state, apart from what each student may do. */
function HealthV1({ health }: Readonly<{ health: keyof typeof healthLabels | null }>) {
  if (!health) return <p role="alert">Saúde indisponível.</p>;
  return (
    <>
      <Chip variant="soft" color={healthColors[health]}>
        <span className="pa-overview-pulse" aria-hidden="true" />
        {healthLabels[health]}
      </Chip>
      {health === 'attention' ? (
        <p>Há trabalho pendente além da janela esperada. Confira de novo após o processamento.</p>
      ) : null}
      {health === 'intervention' ? <p>A operação requer investigação administrativa.</p> : null}
    </>
  );
}

/** Funcionamento: the service's state and the moment the numbers are of. */
function HealthCardV1({
  data,
  reading,
  failed,
}: Readonly<{
  data: {
    overview: { observedAt: string } | null;
    health: keyof typeof healthLabels | null;
  } | null;
  reading: boolean;
  failed: boolean;
}>) {
  return (
    <DeskCardV1 icon={Activity} title="Funcionamento" reading={reading}>
      <div className="pa-overview-health">
        {data ? (
          <HealthV1 health={data.health} />
        ) : (
          <output className="text-muted">Consultando operação…</output>
        )}
        {data?.overview ? (
          <p>
            Consultado em <time>{operationDateV1(data.overview.observedAt)}</time>
          </p>
        ) : null}
        <LiveReadNoticeV1 failed={failed} />
      </div>
    </DeskCardV1>
  );
}

function OverviewBodyV1(props: Readonly<OverviewPropsV1>) {
  const { academicYear } = props;
  const panel = usePanelScopeV1();
  const classId = panel?.scope.kind === 'class' ? panel.scope.classId : null;
  const load = useCallback(
    async (signal: AbortSignal) => {
      try {
        const overview = await props.reader.query(
          {
            contractVersion: 2,
            operation: 'overview',
            scope: { kind: 'school', academicYear },
            page: { limit: 100 },
          },
          signal,
        );
        if (overview.state === 'overview') return { overview, health: overview.health };
      } catch (error) {
        signal.throwIfAborted();
        if (stopsReadV1(error)) throw error;
      }
      return { overview: null, health: await fallbackHealthV1(props, signal) };
    },
    [props.reader, props.client, academicYear],
  );
  const read = useOperationalReadV1(load, props.onAuthorizationLost);
  const reading = read.state.state === 'loading' || read.state.state === 'idle';
  const data = read.state.state === 'ready' ? read.state.data : null;
  const overview = data?.overview ?? null;
  let counts: OverviewCountsV1 | null = overview?.counts ?? null;
  if (overview && classId !== null)
    counts = overview.classes.find((row) => row.classId === classId)?.counts ?? ZERO_COUNTS_V1;
  return (
    <DeskV1
      panel={
        <PortalPanelV1
          icon={LayoutDashboard}
          title="Visão geral"
          academicYear={academicYear}
          classes
        />
      }
      under={
        <>
          {data || reading ? (
            <HealthCardV1 data={data} reading={reading} failed={Boolean(read.refreshError)} />
          ) : null}
          {props.demo}
        </>
      }
    >
      {read.state.state === 'error' ? (
        <AccountsErrorV1
          error={read.state.error}
          canReload={read.canReload}
          onReload={read.reload}
        />
      ) : null}
      {overview || reading ? (
        <OverviewDashboardV1
          counts={counts}
          reading={reading}
          onOpenAccounts={props.onOpenAccounts}
          onOpenSessions={props.onOpenSessions}
        />
      ) : null}
      {overview?.counts.accounts === 0 ? <p>Nenhum aluno em {academicYear}.</p> : null}
      {overview && overview.classes.length > 0 && panel?.classes.length ? (
        <OverviewClassesV1
          classes={overview.classes}
          labels={panel.classes}
          selectedId={classId}
          onChoose={panel.chooseClass}
        />
      ) : null}
      {data && !overview ? (
        <div role="alert" className="pa-account-notice">
          <p>Resumo indisponível.</p>
          <Button variant="secondary" isDisabled={!read.canReload} onPress={read.reload}>
            Consultar novamente
          </Button>
        </div>
      ) : null}
    </DeskV1>
  );
}
