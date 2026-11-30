import { schoolDateTimeTextV1 } from '../../shared/locale-format-v1';
import { useState } from 'react';
import { Button, Card, Table } from '@heroui/react';
import {
  isPortalSignalsPageV1,
  signalKeyV1,
  SIGNAL_BODY_BYTES_V1,
  type PortalSignalPointV1,
} from '../../shared/portal-signals-v1';
import { HEALTH_HISTORY_RETENTION_MS_V1 } from '../../shared/system-health-history-v1';
import { HealthCompactRowsV1 } from './system-health-compact-rows-v1';
import { postHealthV1 } from './system-health-controller-v1';
import { useHealthReadV1 } from './system-health-on-demand-v1';
const names: Record<PortalSignalPointV1['source'], string> = {
  challenge: 'Leitura do acesso',
  login: 'Entrada com senha',
  activation: 'Ativação',
  session: 'Verificação da sessão',
  profile: 'Carregamento dos dados',
  'browser-module': 'Navegador: módulo não carregou',
  'browser-render': 'Navegador: erro na tela',
  'browser-read': 'Navegador: falha de leitura',
};
const outcomes = {
  ok: 'Respondeu',
  refused: 'Recusado / sem sessão',
  limited: 'Limite de tentativas',
  failed: 'Falha / indisponível',
};
async function fetchSignals(before: string | null, signal: AbortSignal) {
  const value = await postHealthV1(
    '/api/platform/system-health/signals',
    { before },
    isPortalSignalsPageV1,
    signal,
    SIGNAL_BODY_BYTES_V1,
  );
  if (before !== null && value.points.some((point) => point.bucketAt >= before))
    throw new Error('signals-invalid');
  return value;
}
function SignalReader({ onDenied }: Readonly<{ onDenied: () => void }>) {
  const { state, now, read } = useHealthReadV1(fetchSignals, null, onDenied);
  const [important, setImportant] = useState(false);
  let message = 'Observações recebidas; não representam todos os acessos nem quantidade de alunos.';
  if (state.loading) message = 'Consultando ocorrências…';
  else if (state.error === 'denied') message = 'Acesso às ocorrências não autorizado.';
  else if (state.error || state.data?.state === 'unavailable')
    message = 'Ocorrências indisponíveis.';
  else if (state.data?.state === 'unconfigured')
    message = 'Coleta de ocorrências ainda não configurada.';
  else if (!state.data?.points.length)
    message = 'Nenhuma observação disponível. Isso não confirma ausência de falhas.';
  else if (
    now - Date.parse(state.data.generatedAt) > 120_000 ||
    Date.parse(state.data.generatedAt) > now + 5000
  )
    message = 'Consulta desatualizada. Atualize as ocorrências.';
  const points =
    state.data?.points.filter(
      (point) =>
        Date.parse(point.bucketAt) > now - HEALTH_HISTORY_RETENTION_MS_V1 &&
        Date.parse(point.bucketAt) <= now + 5000,
    ) ?? [];
  const flagged = points.filter((p) => p.outcome === 'failed' || p.outcome === 'limited');
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <p role={state.error ? 'alert' : 'status'} className="text-sm">
          {message}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            isDisabled={state.loading || state.error === 'denied'}
            onPress={() => {
              void read(null);
            }}
          >
            Atualizar ocorrências
          </Button>
          {state.data?.nextBefore ? (
            <Button
              size="sm"
              variant="secondary"
              isDisabled={state.loading}
              onPress={() => {
                void read(state.data!.nextBefore);
              }}
            >
              Ocorrências anteriores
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
              Só falhas e limites
            </Button>
            <p className="text-xs text-muted">{flagged.length} grupos destacados nesta consulta</p>
          </div>
          <HealthCompactRowsV1
            key={`${state.data?.generatedAt}|${state.data?.points[0]?.bucketAt}|${important}`}
            rows={important ? flagged : points}
            label="Páginas das ocorrências"
          >
            {(visible) => (
              <Table variant="secondary">
                <Table.ScrollContainer className="max-h-96 overflow-auto">
                  <Table.Content aria-label="Ocorrências de entrada e carregamento">
                    <Table.Header>
                      <Table.Column id="time" isRowHeader>
                        Janela (Bahia)
                      </Table.Column>
                      <Table.Column id="source">Etapa</Table.Column>
                      <Table.Column id="outcome">Resultado observado</Table.Column>
                      <Table.Column id="samples">Observações</Table.Column>
                      <Table.Column id="max">Maior tempo</Table.Column>
                      <Table.Column id="slow">3 segundos ou mais</Table.Column>
                    </Table.Header>
                    <Table.Body>
                      {visible.map((point) => (
                        <Table.Row id={signalKeyV1(point)} key={signalKeyV1(point)}>
                          <Table.Cell className="whitespace-nowrap py-2">
                            {schoolDateTimeTextV1(point.bucketAt)}
                          </Table.Cell>
                          <Table.Cell className="py-2">{names[point.source]}</Table.Cell>
                          <Table.Cell className="py-2">
                            {point.source.startsWith('browser-')
                              ? 'Relato do navegador'
                              : outcomes[point.outcome]}
                          </Table.Cell>
                          <Table.Cell className="py-2">
                            {point.samples}
                            {point.capped ? '+' : ''}
                          </Table.Cell>
                          <Table.Cell className="py-2">
                            {point.source.startsWith('browser-') ? '—' : maxMsText(point.maxMs)}
                          </Table.Cell>
                          <Table.Cell className="py-2">
                            {point.source.startsWith('browser-') ? '—' : point.slow}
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
/** The slowest time; 60 s is the cap, so it may have been longer. */
const maxMsText = (ms: number) => `${ms}${ms === 60_000 ? '+' : ''} ms`;

export function SystemHealthSignalsPanelV1({ onDenied }: Readonly<{ onDenied: () => void }>) {
  return (
    <Card variant="default" className="mt-3 min-w-0 overflow-hidden">
      <Card.Header>
        <Card.Title>Entrada e carregamento</Card.Title>
        <Card.Description>Últimos 30 dias · observações parciais</Card.Description>
      </Card.Header>
      <Card.Content className="p-0">
        <SignalReader onDenied={onDenied} />
      </Card.Content>
    </Card>
  );
}
