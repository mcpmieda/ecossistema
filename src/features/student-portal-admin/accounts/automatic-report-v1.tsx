import { schoolShortDateTimeTextV1 } from '../../../../shared/locale-format-v1';
import { useEffect, useState } from 'react';
import { Alert, Button, Card, Chip } from '@heroui/react';
import type { AutomaticReportV1 } from '../../../../shared/student-identity/reconciliation-v1';
import { isReportYearV1 } from '../../../../shared/student-identity/report-year-v1';
import type { ReconciliationClientV1 } from '../shared/reconciliation-client-v1';

const OUTCOME_V1: Record<
  AutomaticReportV1['outcome'],
  { label: string; color: 'success' | 'warning' }
> = {
  applied: { label: 'Aplicado', color: 'success' },
  awaiting_relation: { label: 'Aguardando', color: 'warning' },
  review: { label: 'Nada aplicado', color: 'warning' },
};
/** What the outcome means for the rows that were right: only `applied` has applied them. */
const SUMMARY_V1: Record<AutomaticReportV1['outcome'], string> = {
  applied: 'O que estava certo foi aplicado; confira abaixo o que ficou de fora.',
  awaiting_relation: 'Nada aplicado ainda; confira abaixo o que falta.',
  review: 'Nada foi aplicado; confira abaixo o motivo.',
};

/** The new students the last report that changed brought, and when. */
function newStudentsV1({ counts, changedAt }: AutomaticReportV1): string {
  const count = counts?.newStudents;
  if (!count) return '';
  return ` · ${count} ${count === 1 ? 'aluno novo' : 'alunos novos'} em ${schoolShortDateTimeTextV1(changedAt)}`;
}

/**
 * The Coletor's automatic "Relatório de alunos": what it applied, and
 * every difference it did not hold back on (rows with an invalid cell, unlinked classes, origins
 * missing from the report). Up to 2026 it is shown only when there is something to confer; from 2027
 * on, when the list is the school's roster, a line always says what it did.
 */
export function AutomaticReportPanelV1({
  client,
  year,
  refresh,
}: Readonly<{ client: ReconciliationClientV1; year: number; refresh: number }>) {
  const [report, setReport] = useState<AutomaticReportV1 | null>(null);
  // A failed read is said, never shown as "nothing to confer"; the last report stays below it.
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    void client
      .request(
        { contractVersion: 1, academicYear: year, operation: 'automatic-report' },
        controller.signal,
      )
      .then((result) => {
        if (controller.signal.aborted) return;
        if (result.state === 'ready' && result.operation === 'automatic-report') {
          setReport(result.report);
          setFailed(false);
        } else setFailed(true);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [client, year, refresh, attempt]);
  const failure = failed ? (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <p>
        <output className="contents">Não foi possível ler o relatório automático.</output>
      </p>
      <Button size="sm" variant="secondary" onPress={() => setAttempt((value) => value + 1)}>
        Tentar novamente
      </Button>
    </div>
  ) : null;
  const settled =
    report?.outcome === 'applied' && !report.differences.length && !report.invalid.length;
  if (!report || (settled && !isReportYearV1(year)))
    return failure ? (
      <Card aria-label="Relatório automático">
        <Card.Content>{failure}</Card.Content>
      </Card>
    ) : null;
  const outcome = OUTCOME_V1[report.outcome];
  return (
    <Card aria-label="Relatório automático">
      <Card.Content className="space-y-3">
        {failure}
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-semibold">Relatório automático do Coletor</h3>
          <Chip size="sm" variant="soft" color={outcome.color}>
            {outcome.label}
          </Chip>
        </div>
        <p className="text-sm text-muted">
          Lido no Smecel em {schoolShortDateTimeTextV1(report.observedAt)} · {report.rows} linhas
          {report.counts && !settled
            ? ` · ${report.counts.linked} conciliadas · ${report.counts.pending} pendentes`
            : ''}
          {newStudentsV1(report)}.{settled ? '' : ` ${SUMMARY_V1[report.outcome]}`}
        </p>
        {report.differences.length ? (
          <ul className="list-inside list-disc space-y-1 text-sm">
            {report.differences.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : null}
        {report.invalid.length ? (
          <Alert status="warning">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>
                {report.invalid.length === 1
                  ? '1 linha não aplicada'
                  : `${report.invalid.length} linhas não aplicadas`}
              </Alert.Title>
              <ul className="my-2 space-y-1">
                {report.invalid.map((item, index) => (
                  <li key={`${item.sourceRow}:${item.field}:${index}`} className="break-words">
                    <strong>
                      {item.name} — {item.classLabel}
                    </strong>
                    : {item.reason}
                    <span className="ml-2 text-xs text-muted">Linha {item.sourceRow}</span>
                  </li>
                ))}
              </ul>
              <Alert.Description>
                Corrija no Smecel: a próxima leitura aplica sozinha.
              </Alert.Description>
            </Alert.Content>
          </Alert>
        ) : null}
      </Card.Content>
    </Card>
  );
}
