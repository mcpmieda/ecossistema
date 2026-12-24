import './import-panel-v1.css';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button, Checkbox, CloseButton, Table } from '@heroui/react';
import { FileUser } from 'lucide-react';
import { schoolShortDateTimeTextV1 } from '../../../../shared/locale-format-v1';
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
import { recountReconciliationPendingV1 } from '../../../platform/reconciliation-pending-v1';
import {
  createReconciliationClientV1,
  reconciliationApplyV1,
  reconciliationFailureMessageV1,
  reconciliationMessageV1,
  reconciliationMutationV1,
  type PreparedReconciliationV1,
  type ReconciliationClientV1,
} from '../../student-portal-admin/shared/reconciliation-client-v1';
import {
  DeskCardV1,
  DeskLinesSkeletonV1,
  DeskPersonV1,
  DeskSplitV1,
  DeskValueV1,
} from '../../../shared/ui/desk-v1';
import { ImportNoticeV1 } from './import-notice-v1';
import { ReportClassLinksV1 } from './report-class-links-v1';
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

/** The lines the Smecel has to correct before the report goes in. */
export function ReportValidationErrorsV1({
  errors,
}: Readonly<{
  errors: readonly ReconciliationValidationErrorV1[];
}>) {
  return (
    <>
      <ImportNoticeV1 tone="danger" title="Relatório não importado.">
        Corrija no Smecel e reenvie.
      </ImportNoticeV1>
      <Table>
        <Table.ScrollContainer
          className="desk-scroll"
          tabIndex={0}
          role="region"
          aria-label="Tabela de linhas recusadas"
        >
          <Table.Content aria-label="Linhas recusadas do relatório">
            <Table.Header>
              <Table.Column isRowHeader>Aluno</Table.Column>
              <Table.Column>Relatório</Table.Column>
            </Table.Header>
            <Table.Body>
              {errors.map((error) => (
                <Table.Row
                  key={`${error.sourceRow}:${error.field}`}
                  className="desk-line"
                  data-tone="danger"
                >
                  <Table.Cell className="desk-line__lead">
                    <DeskPersonV1
                      name={`${error.name} — ${error.classLabel}`}
                      note={error.reason}
                    />
                  </Table.Cell>
                  <Table.Cell>
                    <DeskValueV1 tone="danger">{`Linha ${error.sourceRow}`}</DeskValueV1>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </>
  );
}

/** A tick before what the person declares. */
function DeclareV1({
  selected,
  disabled,
  onChange,
  children,
}: Readonly<{
  selected: boolean;
  disabled: boolean;
  onChange: (selected: boolean) => void;
  children: ReactNode;
}>) {
  return (
    <Checkbox
      className="import-declare"
      isSelected={selected}
      isDisabled={disabled}
      onChange={onChange}
    >
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
        <span>{children}</span>
      </Checkbox.Content>
    </Checkbox>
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

function applyLabelV1(busy: boolean, decision: boolean): string {
  if (busy) return 'Aplicando…';
  return decision ? 'Confirmar decisão' : 'Aplicar relatório';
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
  const [error, setError] = useState('');
  const request = useRef<ReconciliationRequestV1 | null>(null);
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
    request.current ??= reconciliationApplyV1(year, prepared, confirmed);
    try {
      const result = await client.request(request.current, controller.signal);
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
  const { linked, newStudents = 0, pending } = prepared.counts;
  const differences = prepared.differences.length > 0;
  return (
    <section
      className="import-prepared"
      aria-label={decision ? 'Conferência da decisão' : 'Conferência do relatório'}
    >
      <div className="import-prepared__head">
        <output>
          {preparedTitleV1(year, awaiting, decision)} — {prepared.counts.rows} registros.
        </output>
        <span>Prazo: {schoolShortDateTimeTextV1(prepared.expiresAt)}</span>
      </div>
      <DeskSplitV1
        parts={(
          [
            { id: 'linked', label: 'Reconhecidos', tone: 'success', value: linked },
            { id: 'new', label: 'Novos', tone: 'accent', value: newStudents },
            { id: 'pending', label: 'Para conferir', tone: 'warning', value: pending },
          ] as const
        ).filter((part) => part.value > 0)}
      />
      <p>{countsTextV1(prepared.counts)}</p>
      {differences ? (
        <ul>
          {prepared.differences.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
      {error ? <ImportNoticeV1 tone="danger">{error}</ImportNoticeV1> : null}
      {expired ? (
        <ImportNoticeV1 tone="danger">Prazo encerrado. Prepare novamente.</ImportNoticeV1>
      ) : null}
      {awaiting ? (
        <p>Envie a Relação e confirme as turmas na aba Conciliação antes do prazo.</p>
      ) : (
        <div className="import-form__end">
          {differences ? (
            <DeclareV1
              selected={confirmed}
              disabled={busy || request.current !== null}
              onChange={setConfirmed}
            >
              {decision ? 'Conferi as alterações' : 'Conferi as alterações do relatório'}
            </DeclareV1>
          ) : null}
          <Button
            size="sm"
            isPending={busy}
            isDisabled={expired || (!confirmed && differences)}
            onPress={() => void apply()}
          >
            {applyLabelV1(busy, decision)}
          </Button>
        </div>
      )}
    </section>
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
  const updateLink = (key: string, change: Partial<ReportClassLinkV1>) =>
    setLinks((previous) =>
      previous.map((item, at) =>
        data?.report.classes[at]?.key === key ? { ...item, ...change } : item,
      ),
    );
  function classLinks({ report, catalog }: ReportDataV1) {
    const { relationAvailable } = catalog.context;
    return (
      <ReportClassLinksV1
        label="Ligação de turmas"
        classes={catalog.classes}
        disabled={busy || !relationAvailable}
        onChange={(key, gradebookClassId) =>
          updateLink(key, { gradebookClassId, confirmRegular: false })
        }
        lines={links.map((link, index) => {
          const { key, classification } = report.classes[index]!;
          const suggestion = link.gradebookClassId === null ? suggestions[index] : null;
          return {
            id: key,
            label: link.classLabel,
            classId: link.gradebookClassId,
            state: relationAvailable
              ? undefined
              : ({ tone: 'neutral', text: 'Aguardando Relação' } as const),
            action: (
              <>
                {suggestion ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    isDisabled={busy}
                    onPress={() => updateLink(key, { gradebookClassId: suggestion.id })}
                  >
                    Ligar a {suggestion.label}
                  </Button>
                ) : null}
                {classification.kind === 'unknown' ? (
                  <DeclareV1
                    selected={link.confirmRegular}
                    disabled={busy || link.gradebookClassId === null}
                    onChange={(confirmRegular) => updateLink(key, { confirmRegular })}
                  >
                    Confirmo turma regular
                  </DeclareV1>
                ) : null}
              </>
            ),
          };
        })}
      />
    );
  }
  function content() {
    if (done) return <ImportNoticeV1 tone="success">Relatório aplicado.</ImportNoticeV1>;
    if (!data) return busy ? <DeskLinesSkeletonV1 lines={6} /> : null;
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
            void recountReconciliationPendingV1(client);
            // The Centro goes to the year of the list, where what is left to confer is.
            if (reportIsRoster) void schoolYear?.refreshYears(year);
          }}
          onStale={() => void refreshCatalog(year)}
        />
      );
    if (reportIsRoster && busy) return <DeskLinesSkeletonV1 lines={6} />;
    return (
      <>
        {reportIsRoster ? null : classLinks(data)}
        <div className="import-form__end">
          {report.sourceYear === null ? (
            <DeclareV1 selected={confirmYear} disabled={busy} onChange={setConfirmYear}>
              Confirmo o ano de {year}
            </DeclareV1>
          ) : null}
          <Button
            size="sm"
            isPending={busy}
            isDisabled={report.sourceYear === null && !confirmYear}
            onPress={() => void prepare(data, links)}
          >
            Preparar relatório
          </Button>
        </div>
      </>
    );
  }
  const read = data ? `${data.year} · ${data.report.rows.length} registros` : file.name;
  return (
    <DeskCardV1
      icon={FileUser}
      title="Relatório de alunos"
      note={<output>{busy ? 'Lendo e preparando relatório…' : read}</output>}
      reading={busy}
      actions={<CloseButton aria-label="Fechar" isDisabled={busy} onPress={onClose} />}
    >
      {error ? <ImportNoticeV1 tone="danger">{error}</ImportNoticeV1> : null}
      {errors.length ? <ReportValidationErrorsV1 errors={errors} /> : null}
      {content()}
    </DeskCardV1>
  );
}
