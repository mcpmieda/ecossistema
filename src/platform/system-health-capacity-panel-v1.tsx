import { PT_BR_UP_TO_2_DECIMALS_V1 } from '../../shared/locale-format-v1';
import {
  CAPACITY_BODY_BYTES_V1,
  CAPACITY_ROUTE_V1,
  isPortalCapacitySampleV1,
  type PortalCapacityMetricsV1,
} from '../../shared/portal-capacity-v1';
import { HealthOnDemandPanelV1 } from './system-health-on-demand-v1';

const count = (value: number) => value.toLocaleString('pt-BR');
function CapacityValues({ metrics }: Readonly<{ metrics: PortalCapacityMetricsV1 }>) {
  const values = [
    [
      'Tamanho do banco',
      `${PT_BR_UP_TO_2_DECIMALS_V1.format(metrics.databaseBytes / 1_000_000)} MB`,
    ],
    [
      'Conexões do Portal',
      `${count(metrics.portalConnections)} · ${count(metrics.portalActive)} em atividade`,
    ],
    ['Aguardando liberação', count(metrics.portalWaiting)],
    [
      'Limite da conta do Portal',
      metrics.portalConnectionLimit === null
        ? 'Sem limite próprio'
        : count(metrics.portalConnectionLimit),
    ],
    ['Limite compartilhado do servidor', count(metrics.serverMaxConnections)],
    ['Reservadas para administração', count(metrics.serverReservedConnections)],
  ];
  return (
    <dl
      aria-label="Medição do banco e conexões"
      className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {values.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="mt-1 break-words font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
export function SystemHealthCapacityPanelV1({ onDenied }: Readonly<{ onDenied: () => void }>) {
  return (
    <HealthOnDemandPanelV1
      title="Banco de dados e conexões"
      description="Supabase / PostgreSQL"
      refreshLabel="Atualizar medição"
      route={CAPACITY_ROUTE_V1}
      bytes={CAPACITY_BODY_BYTES_V1}
      validate={isPortalCapacitySampleV1}
      onDenied={onDenied}
    >
      {(data) =>
        data.state === 'ok' ? (
          <>
            <CapacityValues metrics={data.metrics} />
            <p className="text-xs text-muted">
              Conexões não são alunos online e incluem esta consulta. Limites configurados não
              indicam vagas livres ou cotas do plano.
            </p>
          </>
        ) : null
      }
    </HealthOnDemandPanelV1>
  );
}
