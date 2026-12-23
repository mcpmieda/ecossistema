import { OverviewDashboardV1 } from './overview-dashboard-v1';
import { OverviewClassesV1, type ClassLabelV1 } from './overview-classes-v1';
import { InfoV1 } from '../shared/info-v1';
import { LiveReadNoticeV1 } from '../../../shared/live-data/live-read-notice-v1';
import { useCallback } from 'react';
import { Button, Card, Chip } from '@heroui/react';
import {
  operationDateV1,
  authorizationLostV1,
  useOperationalReadV1,
  type OperationsPropsV1,
} from './operations-values-v1';
import { AccountsErrorV1 } from '../accounts/accounts-presentation-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import './student-operations-v1.css';
const healthLabels = {
  normal: 'Operando normalmente',
  attention: 'Atenção',
  intervention: 'Intervenção necessária',
} as const;
function healthColor(health: string) {
  if (health === 'normal') return 'success';
  return health === 'attention' ? 'warning' : 'danger';
}

/** The Visão geral reads the whole school, every class at once.
 * classLabels is null while the class catalog loads or after it failed: no table then. */
type OverviewPropsV1 = Omit<OperationsPropsV1, 'scope' | 'scopeLabel'> & {
  academicYear: number;
  classLabels?: readonly ClassLabelV1[] | null;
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

function OverviewBodyV1(props: Readonly<OverviewPropsV1>) {
  const { academicYear } = props;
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
  const data = read.state.state === 'ready' ? read.state.data : null;
  return (
    <Card className="pa-operations-card pa-overview">
      <Card.Content>
        {read.state.state === 'loading' && (
          <>
            <p className="sr-only">
              <output className="contents">Consultando operação…</output>
            </p>
            <div className="pa-overview-skeleton" aria-hidden="true">
              {Array.from({ length: 6 }, (_, index) => (
                <span key={index} />
              ))}
            </div>
          </>
        )}
        {read.state.state === 'error' && (
          <AccountsErrorV1
            error={read.state.error}
            canReload={read.canReload}
            onReload={read.reload}
          />
        )}
        {data && (
          <>
            <section className="pa-overview-hero pa-rise" aria-label="Funcionamento">
              <div className="pa-overview-hero-main">
                <p className="pa-overview-scope">Escola · {academicYear}</p>
                <div className="pa-overview-health">
                  <h3>Funcionamento</h3>
                  {data.health ? (
                    <Chip variant="soft" color={healthColor(data.health)}>
                      <span className="pa-overview-pulse" aria-hidden="true" />
                      {healthLabels[data.health]}
                    </Chip>
                  ) : null}
                  <InfoV1 label="Sobre o funcionamento">
                    Situação do serviço e das tarefas automáticas, independente das permissões de
                    cada aluno.
                  </InfoV1>
                </div>
                {!data.health && <p role="alert">Saúde indisponível.</p>}
                {data.health === 'attention' && (
                  <p>
                    Há trabalho pendente além da janela esperada. Confira novamente após o
                    processamento.
                  </p>
                )}
                {data.health === 'intervention' && (
                  <p>
                    A operação requer investigação administrativa. A liberação de acesso depende das
                    verificações próprias.
                  </p>
                )}
              </div>
              <div className="pa-overview-hero-side">
                <LiveReadNoticeV1 failed={Boolean(read.refreshError)} />
                {data.overview && (
                  <p className="pa-operations-muted">
                    Resumo consultado em {operationDateV1(data.overview.observedAt)}.
                  </p>
                )}
              </div>
            </section>
            {data.overview ? (
              <>
                <OverviewDashboardV1 counts={data.overview.counts} />
                {data.overview.counts.accounts === 0 ? (
                  <p>Nenhum aluno em {academicYear}.</p>
                ) : null}
                {data.overview.classes.length > 0 && props.classLabels ? (
                  <OverviewClassesV1 classes={data.overview.classes} labels={props.classLabels} />
                ) : null}
              </>
            ) : (
              <div role="alert" className="pa-account-notice">
                <p>Resumo indisponível.</p>
                <Button variant="secondary" isDisabled={!read.canReload} onPress={read.reload}>
                  Consultar novamente
                </Button>
              </div>
            )}
          </>
        )}
      </Card.Content>
    </Card>
  );
}
