import { schoolDateTimeTextV1 } from '../../shared/locale-format-v1';
import { useState } from 'react';
import { Button, Card, Chip, Table } from '@heroui/react';
import type { HealthStateV1 } from '../../shared/system-health-v1';
import {
  HEALTH_HISTORY_BODY_BYTES_V1,
  HEALTH_HISTORY_RETENTION_MS_V1,
  isPortalHistoryV1,
  portalHistoryChangeV1,
  portalHistoryFreshV1,
  portalHistoryPointStateV1,
  type PortalHistoryPointV1,
  type PortalHistoryV1,
} from '../../shared/system-health-history-v1';
import { HealthCompactRowsV1 } from './system-health-compact-rows-v1';
import { postHealthV1 } from './system-health-controller-v1';
import { useHealthReadV1, type HealthReadStateV1 } from './system-health-on-demand-v1';
/** A page of the history: before which point, and the last point already shown above it. */
type Page = { before: string | null; previous: PortalHistoryPointV1 | null };
const FIRST_PAGE_V1: Page = { before: null, previous: null };
const labels: Record<HealthStateV1, string> = {
  normal: 'Normal',
  attention: 'Atenção',
  critical: 'Crítico',
  unknown: 'Sem confirmação',
};
const colors = {
  normal: 'success',
  attention: 'warning',
  critical: 'danger',
  unknown: 'default',
} as const;
const date = (at: string) => schoolDateTimeTextV1(at);
async function fetchHistory({ before }: Page, signal: AbortSignal): Promise<PortalHistoryV1> {
  const data = await postHealthV1(
    '/api/platform/system-health/history',
    { before },
    isPortalHistoryV1,
    signal,
    HEALTH_HISTORY_BODY_BYTES_V1,
  );
  if (
    before !== null &&
    data.points.some((point) => Date.parse(point.bucketAt) >= Date.parse(before))
  )
    throw new Error('history-unavailable');
  return data;
}
function notice(state: HealthReadStateV1<PortalHistoryV1, Page>, now: number): string {
  if (state.loading) return 'Consultando histórico…';
  if (state.error === 'denied') return 'Acesso ao histórico não autorizado.';
  if (state.error || state.data?.state === 'unavailable')
    return 'Histórico indisponível. Não há confirmação de normalidade.';
  if (!state.data) return 'Consulte o histórico para ver os registros.';
  if (state.data.state === 'unconfigured') return 'Histórico ainda não configurado.';
  if (!state.data.points.length) return 'Sem registros neste intervalo.';
  if (state.arg.before !== null) return 'Registros anteriores.';
  if (!portalHistoryFreshV1(state.data, now)) return 'Confirmação expirada. Atualize o histórico.';
  const point = state.data.points[0]!,
    status = portalHistoryPointStateV1(point);
  if (status === 'critical') return 'A última verificação exige intervenção.';
  if (status === 'attention') return 'A última verificação encontrou pontos de atenção.';
  if (status === 'unknown') return 'Falha parcial: a amostra não confirma todos os sinais.';
  const change = portalHistoryChangeV1(point, state.data.points[1]);
  if (change === 'gap') return 'Coleta retomada após intervalo sem confirmação.';
  if (change === 'recovered') return 'Os sinais voltaram ao normal na última verificação.';
  return 'Última amostra sem ocorrência nos sinais verificados.';
}
function HistoryReader({ onDenied }: Readonly<{ onDenied: () => void }>) {
  const { state, now, read } = useHealthReadV1(fetchHistory, FIRST_PAGE_V1, onDenied);
  const [important, setImportant] = useState(false);
  // The last point of the previous page joins this one, so a change across pages is not lost.
  const boundary =
    state.arg.before !== null && state.arg.previous?.bucketAt === state.arg.before
      ? state.arg.previous
      : null;
  const page = state.data?.points ?? [];
  const points = (page.length && boundary ? [boundary, ...page] : page).filter(
    (point) => Date.parse(point.observedAt) > now - HEALTH_HISTORY_RETENTION_MS_V1,
  );
  // Classify before either filtering or visual pagination; hidden normal rows cannot create a gap.
  const classified = points.map((point, index) => ({
    point,
    status: portalHistoryPointStateV1(point),
    change: portalHistoryChangeV1(point, points[index + 1]),
  }));
  const changes = classified.filter((r) => r.status !== 'normal' || r.change !== 'sample');
  const rows = important ? changes : classified;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <p role={state.error ? 'alert' : 'status'} className="text-sm">
          {notice(state, now)}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            isDisabled={state.loading || state.error === 'denied'}
            onPress={() => {
              void read(FIRST_PAGE_V1);
            }}
          >
            Atualizar histórico
          </Button>
          {state.data?.nextBefore ? (
            <Button
              size="sm"
              variant="secondary"
              isDisabled={state.loading}
              onPress={() => {
                void read({
                  before: state.data!.nextBefore,
                  previous: state.data!.points.at(-1) ?? null,
                });
              }}
            >
              Mais antigos
            </Button>
          ) : null}
        </div>
      </div>
      {points.length ? (
        <>
          <div className="flex flex-wrap items-center gap-3 px-4 pb-3">
            <Button
              size="sm"
              variant="secondary"
              aria-pressed={important}
              onPress={() => setImportant((v) => !v)}
            >
              Só alterações e atenção
            </Button>
            <p className="text-xs text-muted">
              {changes.length} registros destacados nesta consulta
            </p>
          </div>
          <HealthCompactRowsV1
            key={`${state.data?.generatedAt}|${state.arg.before}|${important}`}
            rows={rows}
            label="Páginas do histórico"
          >
            {(visible) => (
              <Table variant="secondary">
                <Table.ScrollContainer className="max-h-96 overflow-auto">
                  <Table.Content aria-label="Histórico operacional do Portal">
                    <Table.Header>
                      <Table.Column id="date" isRowHeader>
                        Verificação (Bahia)
                      </Table.Column>
                      <Table.Column id="state">Estado na amostra</Table.Column>
                      <Table.Column id="connections">Conexões em espera</Table.Column>
                      <Table.Column id="duration">Leitura de filas</Table.Column>
                    </Table.Header>
                    <Table.Body>
                      {visible.map(({ point, status, change }) => (
                        <Table.Row id={point.bucketAt} key={point.bucketAt}>
                          <Table.Cell className="whitespace-nowrap py-2">
                            {date(point.observedAt)}
                          </Table.Cell>
                          <Table.Cell className="py-2">
                            <Chip size="sm" variant="soft" color={colors[status]}>
                              {labels[status]}
                            </Chip>
                            {change === 'gap' ? (
                              <p className="mt-1 text-xs text-muted">Intervalo sem confirmação</p>
                            ) : null}
                            {change === 'recovered' ? (
                              <p className="mt-1 text-xs text-muted">Recuperação observada</p>
                            ) : null}
                          </Table.Cell>
                          <Table.Cell className="py-2">
                            {point.waitingConnections.toLocaleString('pt-BR')}
                          </Table.Cell>
                          <Table.Cell className="whitespace-nowrap py-2">
                            {point.readDurationMs.toLocaleString('pt-BR')} ms
                          </Table.Cell>
                        </Table.Row>
                      ))}
                    </Table.Body>
                  </Table.Content>
                </Table.ScrollContainer>
              </Table>
            )}
          </HealthCompactRowsV1>
        </>
      ) : null}
    </>
  );
}
export function SystemHealthHistoryPanelV1({ onDenied }: Readonly<{ onDenied: () => void }>) {
  return (
    <Card variant="default" className="mt-3 min-w-0 overflow-hidden">
      <Card.Header>
        <Card.Title>Histórico operacional</Card.Title>
        <Card.Description>Últimos 30 dias · configuração e filas</Card.Description>
      </Card.Header>
      <Card.Content className="p-0">
        <HistoryReader onDenied={onDenied} />
      </Card.Content>
    </Card>
  );
}
