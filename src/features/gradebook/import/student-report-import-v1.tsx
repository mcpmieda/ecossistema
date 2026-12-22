import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Button, Checkbox, Surface } from '@heroui/react';
import { schoolDateTimeTextV1 } from '../../../../shared/locale-format-v1';
import {
  FIRST_RECONCILIATION_YEAR_V1,
  type ReconciliationResponseV1,
  type ReconciliationRequestV1,
  type ReconciliationValidationErrorV1,
  type ReportClassLinkV1,
} from '../../../../shared/student-identity/reconciliation-v1';
import {
  normalizeStudentNameV1,
  reportClassReferenceV1,
} from '../../../../shared/student-identity/reconciliation-normalization-v1';
import { isReportYearV1 } from '../../../../shared/student-identity/report-year-v1';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import {
  createReconciliationActivationV1,
  createReconciliationClientV1,
  reconciliationFailureMessageV1,
  reconciliationMessageV1,
  reconciliationMutationV1,
  type PreparedReconciliationV1,
  type ReconciliationClientV1,
} from '../../student-portal-admin/shared/reconciliation-client-v1';
import { loadSheetJs } from './sheetjs-loader';
import { readStudentReportV1, type ReadStudentReportV1 } from './student-report-reader-v1';

type CatalogV1 = Extract<ReconciliationResponseV1, { operation: 'catalog' }>;
/** The report of the file and what the Conciliação has of the same year. */
interface ReportDataV1 {
  readonly report: ReadStudentReportV1;
  readonly year: number;
  readonly catalog: CatalogV1;
}
const defaultClient = createReconciliationClientV1();

async function readCatalogV1(
  client: ReconciliationClientV1,
  academicYear: number,
  signal: AbortSignal | undefined,
): Promise<CatalogV1> {
  const result = await client.request(
    { contractVersion: 1, academicYear, operation: 'catalog' },
    signal,
  );
  if (result.state !== 'ready' || result.operation !== 'catalog')
    throw new Error(reconciliationMessageV1(result));
  return result;
}

export function ReportValidationErrorsV1({
  errors,
}: Readonly<{
  errors: readonly ReconciliationValidationErrorV1[];
}>) {
  return (
    <Alert status="danger">
      <Alert.Content>
        <Alert.Title>Relatório não importado.</Alert.Title>
        <ul className="my-3 space-y-2">
          {errors.map((error, index) => (
            <li key={`${error.sourceRow}:${error.field}:${index}`} className="break-words">
              <strong>
                {error.name} — {error.classLabel}
              </strong>
              : {error.reason}
              <span className="ml-2 text-xs text-muted">Linha {error.sourceRow}</span>
            </li>
          ))}
        </ul>
        <p>Corrija no Smecel e reenvie.</p>
      </Alert.Content>
    </Alert>
  );
}

function preparedTitleV1(year: number, awaiting: boolean, decision: boolean): string {
  if (awaiting) return 'Aguardando Relação';
  return decision ? 'Decisão preparada' : `Relatório de ${year} preparado`;
}

/** From 2027 on the report also brings the new students. */
function countsTextV1({ linked, newStudents, pending }: PreparedReconciliationV1['counts']) {
  return newStudents === undefined
    ? `${linked} conciliados · ${pending} pendentes`
    : `Reconhecidos: ${linked} · Novos: ${newStudents} · Para conferir: ${pending}`;
}

function applyLabelV1(busy: boolean, remaining: number | null, decision: boolean): string {
  if (!busy) return decision ? 'Confirmar decisão' : 'Aplicar relatório';
  return remaining === null ? 'Preparando…' : `Preparando atualização: ${remaining} restantes`;
}

export function PreparedReportV1({
  prepared,
  year,
  client,
  onCommitted,
  onStale,
  decision = false,
}: Readonly<{
  prepared: PreparedReconciliationV1;
  year: number;
  client: ReconciliationClientV1;
  onCommitted: () => void;
  /** It can no longer be applied, and why. */
  onStale: (reason: string) => void;
  decision?: boolean;
}>) {
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [error, setError] = useState('');
  const activation = useRef<ReturnType<typeof createReconciliationActivationV1> | null>(null);
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);
  const expired = Date.parse(prepared.expiresAt) <= Date.now();
  const awaiting = prepared.batchState === 'awaiting_relation';
  async function apply() {
    if (busy || awaiting || expired) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setError('');
    activation.current ??= createReconciliationActivationV1(year, prepared, confirmed);
    try {
      const result = await activation.current(client, setRemaining, controller.signal);
      if (result.state === 'committed') onCommitted();
      else if (result.state === 'conflict' || result.state === 'expired')
        onStale(reconciliationMessageV1(result));
      else setError(reconciliationMessageV1(result));
    } catch {
      if (!controller.signal.aborted) setError('Resposta não confirmada. Tente novamente.');
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  return (
    <Surface
      variant="secondary"
      className="mt-4 space-y-4 rounded-2xl p-4"
      aria-label={decision ? 'Conferência da decisão' : 'Conferência do relatório'}
    >
      <output className="block">
        {preparedTitleV1(year, awaiting, decision)} — {prepared.counts.rows} registros.
      </output>
      <p className="text-sm">{countsTextV1(prepared.counts)}</p>
      <p className="text-sm">Prazo: {schoolDateTimeTextV1(prepared.expiresAt)}</p>
      {prepared.differences.length > 0 ? (
        <ul className="list-inside list-disc space-y-1 text-sm">
          {prepared.differences.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
      {!awaiting && prepared.differences.length > 0 ? (
        <Checkbox
          isSelected={confirmed}
          isDisabled={busy || activation.current !== null}
          onChange={setConfirmed}
        >
          <Checkbox.Content>
            <Checkbox.Control>
              <Checkbox.Indicator />
            </Checkbox.Control>
            <span>{decision ? 'Conferi as alterações' : 'Conferi as alterações do relatório'}</span>
          </Checkbox.Content>
        </Checkbox>
      ) : null}
      {error ? <p role="alert">{error}</p> : null}
      {expired ? <p role="alert">Prazo encerrado. Prepare novamente.</p> : null}
      {!awaiting ? (
        <Button
          isPending={busy}
          isDisabled={expired || (!confirmed && prepared.differences.length > 0)}
          onPress={() => void apply()}
        >
          {applyLabelV1(busy, remaining, decision)}
        </Button>
      ) : (
        <p className="text-sm">
          Envie a Relação e confirme as turmas na aba Alunos antes do prazo.
        </p>
      )}
    </Surface>
  );
}

export function StudentReportImportV1({
  file,
  onClose,
  client = defaultClient,
}: Readonly<{
  file: File;
  onClose: () => void;
  client?: ReconciliationClientV1;
}>) {
  const [data, setData] = useState<ReportDataV1 | null>(null);
  const [links, setLinks] = useState<ReportClassLinkV1[]>([]);
  const [confirmYear, setConfirmYear] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<ReconciliationValidationErrorV1[]>([]);
  const [prepared, setPrepared] = useState<PreparedReconciliationV1 | null>(null);
  const [done, setDone] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const preparedRequest = useRef<{ signature: string; request: ReconciliationRequestV1 } | null>(
    null,
  );
  const schoolYear = useGradebookYear();
  useEffect(() => {
    const current = new AbortController();
    controller.current = current;
    setData(null);
    setPrepared(null);
    setDone(false);
    setConfirmYear(false);
    setError('');
    setErrors([]);
    setBusy(true);
    preparedRequest.current = null;
    async function load() {
      try {
        const report = await readStudentReportV1(file, await loadSheetJs());
        const year = report.sourceYear ?? FIRST_RECONCILIATION_YEAR_V1;
        const catalog = await readCatalogV1(client, year, current.signal);
        current.signal.throwIfAborted();
        setData({ report, year, catalog });
        // The report that is the roster names its own classes: nothing to link before preparing it.
        if (isReportYearV1(year)) {
          setLinks([]);
          await prepare({ report, year, catalog }, []);
          return;
        }
        setLinks(
          report.classes.map((entry) => {
            const known = catalog.reportClasses.find(
              (item) =>
                reportClassReferenceV1(item.label, item.shift, item.stageLabel) === entry.key &&
                !item.reviewRequired,
            );
            return {
              classLabel: entry.classLabel,
              shift: entry.shift,
              stageLabel: entry.stageLabel,
              gradebookClassId: known?.classId ?? null,
              confirmRegular: false,
            };
          }),
        );
      } catch (cause) {
        if (!current.signal.aborted)
          setError(reconciliationFailureMessageV1(cause, 'Não foi possível ler o relatório.'));
      } finally {
        if (!current.signal.aborted) setBusy(false);
      }
    }
    void load();
    return () => current.abort();
  }, [file, client]);
  const suggestions = useMemo(
    () =>
      data?.report.classes.map((entry) => {
        if (entry.classification.kind !== 'regular') return null;
        const code = normalizeStudentNameV1(entry.classLabel).split(' ')[0];
        const stage = entry.classification.stage;
        const matches = data.catalog.classes.filter(
          (item) => normalizeStudentNameV1(item.label) === code && item.stage === stage,
        );
        return matches.length === 1 ? matches[0]! : null;
      }) ?? [],
    [data],
  );
  async function prepare({ report, year, catalog }: ReportDataV1, classLinks: ReportClassLinkV1[]) {
    const signal = controller.current?.signal;
    setBusy(true);
    setError('');
    setErrors([]);
    try {
      const signature = JSON.stringify([catalog.context, classLinks, confirmYear]);
      if (preparedRequest.current?.signature !== signature)
        preparedRequest.current = {
          signature,
          request: {
            ...reconciliationMutationV1(year, catalog.context),
            operation: 'prepare',
            normalizationVersion: 1,
            sourceFormat: 'smecel-report-v1',
            date1904: report.date1904,
            sourceYear: report.sourceYear,
            confirmYear,
            sourceGeneratedAt: null,
            rows: report.rows,
            classLinks,
          },
        };
      const result = await client.request(preparedRequest.current.request, signal);
      if (result.state === 'validation-failed') setErrors(result.errors);
      else if (
        result.state === 'ready' &&
        (result.operation === 'prepare' || result.operation === 'activate-pending')
      )
        setPrepared(result);
      else if (result.state === 'conflict' || result.state === 'expired')
        await refreshCatalog(year);
      else setError(reconciliationMessageV1(result));
    } catch {
      if (!signal?.aborted) setError('Resposta não confirmada. Tente novamente.');
    } finally {
      if (!signal?.aborted) setBusy(false);
    }
  }
  async function refreshCatalog(year: number) {
    setPrepared(null);
    setError(
      isReportYearV1(year)
        ? 'A lista mudou. Prepare novamente.'
        : 'A lista mudou. Confira as turmas e prepare novamente.',
    );
    setBusy(true);
    try {
      const catalog = await readCatalogV1(client, year, controller.current?.signal);
      if (!controller.current?.signal.aborted)
        setData((previous) => (previous ? { ...previous, catalog } : null));
    } catch {
      if (!controller.current?.signal.aborted) {
        setData(null);
        setError('Consulta indisponível. Reabra o relatório.');
      }
    } finally {
      if (!controller.current?.signal.aborted) setBusy(false);
    }
  }
  const updateLink = (index: number, change: Partial<ReportClassLinkV1>) =>
    setLinks((previous) =>
      previous.map((item, at) => (at === index ? { ...item, ...change } : item)),
    );
  function classLinks(current: ReportDataV1) {
    return (
      <>
        <fieldset className="min-w-0 space-y-3" aria-label="Ligação de turmas">
          {links.map((link, index) => (
            <div
              className="flex flex-wrap items-center gap-3 rounded-xl border border-default p-3"
              key={current.report.classes[index]!.key}
            >
              <strong className="min-w-44 flex-1 break-words">{link.classLabel}</strong>
              {current.catalog.context.relationAvailable ? (
                <label className="flex flex-col gap-1 text-sm">
                  <span>Turma da Relação</span>
                  <select
                    className="rounded-lg border border-default bg-surface p-2"
                    aria-label={`Turma da Relação para ${link.classLabel}`}
                    value={link.gradebookClassId ?? ''}
                    disabled={busy}
                    onChange={(event) =>
                      updateLink(index, {
                        gradebookClassId: event.target.value ? Number(event.target.value) : null,
                        confirmRegular: false,
                      })
                    }
                  >
                    <option value="">Sem ligação</option>
                    {current.catalog.classes.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <span className="text-sm">Aguardando Relação</span>
              )}
              {suggestions[index] && link.gradebookClassId === null ? (
                <Button
                  size="sm"
                  variant="secondary"
                  isDisabled={busy}
                  onPress={() => updateLink(index, { gradebookClassId: suggestions[index]!.id })}
                >
                  Ligar a {suggestions[index]!.label}
                </Button>
              ) : null}
              {current.report.classes[index]!.classification.kind === 'unknown' ? (
                <Checkbox
                  isSelected={link.confirmRegular}
                  isDisabled={busy || link.gradebookClassId === null}
                  onChange={(value) => updateLink(index, { confirmRegular: value })}
                >
                  <Checkbox.Content>
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                    <span>Confirmo turma regular</span>
                  </Checkbox.Content>
                </Checkbox>
              ) : null}
            </div>
          ))}
        </fieldset>
        {current.report.sourceYear === null ? (
          <Checkbox isSelected={confirmYear} isDisabled={busy} onChange={setConfirmYear}>
            <Checkbox.Content>
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
              <span>Confirmo o ano de 2026</span>
            </Checkbox.Content>
          </Checkbox>
        ) : null}
      </>
    );
  }
  function content() {
    if (done) return <output className="block">Relatório aplicado.</output>;
    if (!data) return null;
    const { report, year } = data;
    const reportIsRoster = isReportYearV1(year);
    if (prepared)
      return (
        <PreparedReportV1
          key={prepared.batchId}
          prepared={prepared}
          year={year}
          client={client}
          onCommitted={() => {
            setPrepared(null);
            setDone(true);
            // Applying it may have opened the year: the Centro goes to it, as after a new Relação.
            if (reportIsRoster) void schoolYear?.refreshYears(year);
          }}
          onStale={() => void refreshCatalog(year)}
        />
      );
    if (reportIsRoster && busy) return null;
    return (
      <>
        {reportIsRoster ? null : classLinks(data)}
        <Button
          isPending={busy}
          isDisabled={report.sourceYear === null && !confirmYear}
          onPress={() => void prepare(data, links)}
        >
          Preparar relatório
        </Button>
      </>
    );
  }
  return (
    <section
      className="mt-6 space-y-4 border-t border-default pt-5"
      aria-label="Relatório de alunos"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">Relatório</h3>
        <Button variant="ghost" size="sm" isDisabled={busy} onPress={onClose}>
          Fechar
        </Button>
      </div>
      {busy ? <output className="block">Lendo e preparando relatório…</output> : null}
      {error ? <p role="alert">{error}</p> : null}
      {errors.length ? <ReportValidationErrorsV1 errors={errors} /> : null}
      {content()}
    </section>
  );
}
