import { useCallback, useEffect, useId, useRef, useState, type RefObject } from 'react';
import { Button, Card, SearchField, Table } from '@heroui/react';
import { ArrowLeft } from 'lucide-react';
import type {
  ReconciliationContextV1,
  ReconciliationListItemV1,
  ReconciliationRequestV1,
  ReconciliationResponseV1,
  ReportClassLinkV1,
} from '../../../../shared/student-identity/reconciliation-v1';
import { isReportYearV1 } from '../../../../shared/student-identity/report-year-v1';
import { schoolDateTimeTextV1 } from '../../../../shared/locale-format-v1';
import {
  reconciliationFailureMessageV1,
  reconciliationMessageV1,
  reconciliationMutationV1,
  type PreparedReconciliationV1,
  type ReconciliationClientV1,
} from '../shared/reconciliation-client-v1';
import { AutomaticReportPanelV1 } from './automatic-report-v1';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import type { PortalAdminReadClientV2 } from './accounts-client-v2';
import { AccountCloseV1 } from './account-close-v1';
import { RemoveStudentV1 } from './remove-student-v1';
import { PersonDataV1, ReportCandidatesV1 } from './report-candidates-v1';
import { PreparedReportV1 } from '../../gradebook/import/student-report-import-v1';
import { useHistoryStepV1 } from '../../../shared/ui/history-step-v1';
import { allowDraftNavigationV1 } from '../../../shared/forms/draft-navigation-v1';

type CatalogV1 = Extract<ReconciliationResponseV1, { operation: 'catalog' }>;
type DetailV1 = Extract<ReconciliationResponseV1, { operation: 'detail' }>;
const statusV1: Record<string, string> = {
  'without-report': 'Sem registro Smecel',
  pending: 'Pendente',
  reconciled: 'Conciliado',
  'review-required': 'Revisão necessária',
  'missing-current-report': 'Ausente no relatório atual',
  awaiting_relation: 'Aguardando Relação',
  birth_conflict: 'Nascimento divergente',
  homonym: 'Homônimo',
  identity_conflict: 'Conferir identidade',
  source_conflict: 'Conferir matrícula',
  source_review: 'Revisão necessária',
  rejected: 'Associação rejeitada',
  sibling_candidate: 'Conferir identidade',
  no_match: 'Sem correspondência',
  profile_conflict: 'Escolher dados cadastrais',
};
/** A report row that is no student of the year: from 2027 on, who does not study here. */
const smecelOnlyLabelV1 = (year: number) =>
  isReportYearV1(year) ? 'Não estuda aqui' : 'Somente no Smecel';
const failureMessageV1 = (cause: unknown) =>
  reconciliationFailureMessageV1(cause, 'Consulta indisponível.');

type MutateV1 = (input: ReconciliationRequestV1) => Promise<void>;
type DecisionActionV1 = 'associate' | 'reject' | 'separate' | 'release' | 'confirm' | 'smecel-only';
const actionLabelV1 = {
  associate: 'Vincular',
  reject: 'Rejeitar',
  release: 'Liberar rejeição',
} as const;
const confirmNounV1: Record<DecisionActionV1, string> = {
  separate: 'separação',
  reject: 'rejeição',
  release: 'liberação da rejeição',
  associate: 'vínculo',
  confirm: 'vínculo',
  'smecel-only': 'que não estuda aqui',
};
/** What a decision does to the class, which from 2027 on comes from the report. */
const classLossV1: Partial<Record<DecisionActionV1, string>> = {
  separate: 'Pode sair da turma e perder o número da chamada.',
  'smecel-only': 'Sai da turma e perde o número da chamada.',
};
/** The decision history in words; the stored codes stay only in the entry's tooltip. */
const historyActionV1: Record<string, string> = {
  associate: 'Vínculo',
  reject: 'Rejeição',
  separate: 'Separação',
  release: 'Liberação da rejeição',
  confirm: 'Confirmação do vínculo',
  'select-observation': 'Escolha dos dados',
  'class-link': 'Associação de turma',
  'name-source': 'Fonte do nome',
};
const historyReasonV1: Record<string, string> = {
  operator: 'pelo operador',
  continuity: 'automático (continuidade)',
  name_class: 'automático (nome e turma)',
  inep_birth: 'automático (INEP e nascimento)',
  name_birth_filiation: 'automático (nome, nascimento e filiação)',
  new_student: 'automático (aluno novo)',
  undone: 'desfeito pelo operador',
};
function historyEntryLabelV1(entry: { action: string; reason: string }, year: number) {
  const action =
    entry.action === 'smecel-only'
      ? smecelOnlyLabelV1(year)
      : (historyActionV1[entry.action] ?? 'Decisão');
  // Settings changes record their own operation as the reason: the operator made them.
  const reason =
    entry.reason === entry.action ? historyReasonV1.operator : historyReasonV1[entry.reason];
  return reason ? `${action} ${reason}` : action;
}
const itemKeyV1 = (item: ReconciliationListItemV1) =>
  item.kind === 'person' ? item.studentUid : item.id;
function itemStateV1(item: ReconciliationListItemV1, year: number) {
  const state = item.kind === 'person' ? item.reconciliation : item.reason;
  if (state === 'smecel-only' || state === 'smecel_only') return smecelOnlyLabelV1(year);
  return statusV1[state] ?? 'Pendente';
}

function focusVisibleV1(element: HTMLElement | null) {
  element?.focus({ preventScroll: true });
  element?.scrollIntoView?.({ block: 'nearest' });
}

function ReconciliationFeedbackV1({
  message,
  busy,
  focus,
}: Readonly<{ message: string; busy: boolean; focus: boolean }>) {
  const target = useRef<HTMLParagraphElement>(null);
  const focused = useRef(false);
  useEffect(() => {
    if (focus && !busy && !focused.current) {
      focusVisibleV1(target.current);
      focused.current = true;
    }
  }, [busy, focus]);
  return (
    <p ref={target} role="alert" tabIndex={-1}>
      {message}
    </p>
  );
}

function PortalCellV1({ item }: Readonly<{ item: ReconciliationListItemV1 }>) {
  if (item.kind === 'person')
    return <>{item.portal === 'with-portal' ? 'Com Portal' : 'Sem Portal'}</>;
  if (!item.expiresAt) return <>—</>;
  return (
    <span>
      {item.warning ? 'Prazo próximo: ' : 'Até '}
      {schoolDateTimeTextV1(item.expiresAt)}
      {item.warning ? '. Reenvie após a expiração.' : ''}
    </span>
  );
}

function ReconciliationListV1({
  year,
  items,
  busy,
  open,
  returnFocus,
  emptyText,
}: Readonly<{
  year: number;
  items: readonly ReconciliationListItemV1[];
  busy: boolean;
  open: (item: ReconciliationListItemV1) => Promise<void>;
  returnFocus: RefObject<string | null>;
  /** Null: nothing is said, the list was not read. */
  emptyText: string | null;
}>) {
  const [focusTarget, setFocusTarget] = useState<HTMLElement | null>(null);
  // The Portal has no accounts yet in the years whose roster is the report.
  const portal = !isReportYearV1(year);
  useEffect(() => {
    if (focusTarget?.isConnected && returnFocus.current) {
      // Let the grid establish its focused cell before moving focus to its button.
      focusVisibleV1(focusTarget);
      returnFocus.current = null;
    }
  }, [focusTarget, returnFocus]);
  if (items.length === 0)
    return busy || emptyText === null ? null : <p className="text-sm text-muted">{emptyText}</p>;
  return (
    <Table variant="secondary">
      <Table.ScrollContainer tabIndex={0} role="region" aria-label="Pendências de conciliação">
        <Table.Content aria-label="Pendências de conciliação">
          <Table.Header>
            <Table.Column isRowHeader>Aluno</Table.Column>
            <Table.Column>Turma</Table.Column>
            <Table.Column>Conciliação</Table.Column>
            {portal ? <Table.Column>Portal / prazo</Table.Column> : null}
          </Table.Header>
          <Table.Body>
            {items.map((item) => (
              <Table.Row key={itemKeyV1(item)} id={itemKeyV1(item)}>
                <Table.Cell
                  focusMode="child"
                  ref={(element) => {
                    if (element && returnFocus.current === itemKeyV1(item)) {
                      setFocusTarget(element);
                    }
                  }}
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-auto whitespace-normal text-left"
                    onPress={() => void open(item)}
                  >
                    <strong className="break-words">{item.name}</strong>
                  </Button>
                  {item.kind === 'person' && item.possibleSamePerson ? (
                    <p className="text-xs">Mesmo nome em outra turma</p>
                  ) : null}
                </Table.Cell>
                <Table.Cell>{item.classLabel ?? '—'}</Table.Cell>
                <Table.Cell>{itemStateV1(item, year)}</Table.Cell>
                {portal ? (
                  <Table.Cell>
                    <PortalCellV1 item={item} />
                  </Table.Cell>
                ) : null}
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  );
}

export function StudentReconciliationV1({
  client,
  year,
  classId,
  canWrite,
  accountClose,
}: Readonly<{
  client: ReconciliationClientV1;
  year: number;
  /** Null: every class. */
  classId: number | null;
  canWrite: boolean;
  /** Offers "Encerrar conta" on a record without a class, as the Portal record does. */
  accountClose?: { client: PortalAdminClientV1; reader: PortalAdminReadClientV2 };
}>) {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [items, setItems] = useState<ReconciliationListItemV1[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [context, setContext] = useState<ReconciliationContextV1 | null>(null);
  const [catalog, setCatalog] = useState<CatalogV1 | null>(null);
  const [detail, setDetail] = useState<DetailV1 | null>(null);
  const [selected, setSelected] = useState<ReconciliationListItemV1 | null>(null);
  const [prepared, setPrepared] = useState<PreparedReconciliationV1 | null>(null);
  const [pendingBatch, setPendingBatch] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // A decision in flight is apart from the list read, which a search or a class change restarts.
  const [mutating, setMutating] = useState(false);
  const [error, setError] = useState('');
  const [mutationRetry, setMutationRetry] = useState<ReconciliationRequestV1 | null>(null);
  const [notice, setNotice] = useState('');
  const [focusFeedback, setFocusFeedback] = useState(false);
  const active = useRef<AbortController | null>(null);
  // A decision outlives the list read: a search or a class change must not cancel it.
  const mutationAbort = useRef<AbortController | null>(null);
  const detailRead = useRef<AbortController | null>(null);
  const returnFocus = useRef<string | null>(null);
  const reportIsRoster = isReportYearV1(year);
  const locked = busy || Boolean(mutationRetry);
  const working = busy || mutating;
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 250);
    return () => clearTimeout(timer);
  }, [search]);
  const reload = useCallback(() => {
    setDetail(null);
    setSelected(null);
    setPrepared(null);
    setPendingBatch(null);
    setRefresh((value) => value + 1);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    mutationAbort.current = controller;
    return () => controller.abort();
  }, []);
  const load = useCallback(
    async (next: string | null, signal: AbortSignal) => {
      setBusy(true);
      setError('');
      try {
        const result = await client.request(
          {
            contractVersion: 1,
            academicYear: year,
            operation: 'list',
            classId,
            search: query,
            cursor: next,
            limit: 50,
          },
          signal,
        );
        signal.throwIfAborted();
        if (result.state !== 'ready' || result.operation !== 'list')
          throw new Error(reconciliationMessageV1(result));
        setContext(result.context);
        setItems((previous) => (next ? [...previous, ...result.items] : result.items));
        setCursor(result.nextCursor);
      } catch (cause) {
        if (!signal.aborted) {
          setItems([]);
          setCursor(null);
          setDetail(null);
          setSelected(null);
          setPendingBatch(null);
          setPrepared(null);
          setContext(null);
          setFocusFeedback(false);
          setError(failureMessageV1(cause));
        }
      } finally {
        if (!signal.aborted) setBusy(false);
      }
    },
    [client, year, classId, query],
  );
  useEffect(() => {
    const controller = new AbortController();
    active.current = controller;
    setItems([]);
    setCursor(null);
    setContext(null);
    setDetail(null);
    setSelected(null);
    setPendingBatch(null);
    setPrepared(null);
    void load(null, controller.signal);
    return () => {
      controller.abort();
      detailRead.current?.abort();
    };
  }, [client, load, refresh]);
  // The catalog only depends on the year: a search or a class change does not read it again. It links
  // the classes of the report to the Relação's, which the report that is the roster does not need.
  useEffect(() => {
    if (reportIsRoster) return undefined;
    const controller = new AbortController();
    void client
      .request({ contractVersion: 1, academicYear: year, operation: 'catalog' }, controller.signal)
      .then((result) => {
        if (
          !controller.signal.aborted &&
          result.state === 'ready' &&
          result.operation === 'catalog'
        )
          setCatalog(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setCatalog(null);
      });
    return () => controller.abort();
  }, [client, year, reportIsRoster, refresh]);
  async function open(item: ReconciliationListItemV1) {
    setNotice('');
    detailRead.current?.abort();
    setDetail(null);
    setSelected(item);
    setPrepared(null);
    setError('');
    setPendingBatch(null);
    if (item.kind === 'external' && !item.sourceId) {
      setPendingBatch(item.batchId);
      return;
    }
    const controller = new AbortController();
    detailRead.current = controller;
    setBusy(true);
    try {
      const result = await client.request(
        {
          contractVersion: 1,
          academicYear: year,
          operation: 'detail',
          ...(item.kind === 'person'
            ? { studentUid: item.studentUid }
            : { sourceId: item.sourceId! }),
        },
        controller.signal,
      );
      controller.signal.throwIfAborted();
      if (result.state !== 'ready' || result.operation !== 'detail')
        throw new Error(reconciliationMessageV1(result));
      setDetail(result);
      setContext(result.context);
    } catch (cause) {
      if (!controller.signal.aborted) {
        setSelected(null);
        setFocusFeedback(true);
        setError(failureMessageV1(cause));
      }
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  /** A decision that no longer holds: back to the list as it is now, saying why. */
  function stale(reason: string) {
    setFocusFeedback(true);
    setNotice(reason);
    reload();
  }
  function settle(result: ReconciliationResponseV1, request: ReconciliationRequestV1) {
    if (result.state === 'committed') {
      // The removed student leaves the list: back to it, with what happened to the Portal account.
      if (request.operation === 'remove-student') {
        back();
        setFocusFeedback(true);
        setNotice(
          result.accountClosed === false
            ? 'A posição na turma foi apagada, mas a conta do Portal não foi encerrada. Exclua de novo.'
            : 'Aluno excluído.',
        );
      }
      reload();
      return;
    }
    if (
      result.state === 'ready' &&
      (result.operation === 'prepare' || result.operation === 'activate-pending')
    ) {
      setPrepared(result);
      return;
    }
    if (result.state === 'conflict' || result.state === 'expired') {
      stale(reconciliationMessageV1(result));
      return;
    }
    setFocusFeedback(true);
    setError(reconciliationMessageV1(result));
  }
  async function mutate(request: ReconciliationRequestV1) {
    if (working || (mutationRetry && mutationRetry !== request)) return;
    setMutating(true);
    setMutationRetry(request);
    setNotice('');
    setError('');
    const signal = mutationAbort.current?.signal;
    try {
      const result = await client.request(request, signal);
      setMutationRetry(null);
      settle(result, request);
    } catch {
      if (!signal?.aborted) {
        setFocusFeedback(true);
        setError('Resposta não confirmada. Tente novamente.');
      }
    } finally {
      if (!signal?.aborted) setMutating(false);
    }
  }
  // The closed record leaves the list: the Conciliação counts it as settled.
  const accountClosed = useCallback(() => {
    setFocusFeedback(true);
    setNotice('Conta encerrada. O cadastro saiu da Conciliação; o registro fica na Auditoria.');
    reload();
  }, [reload]);
  const back = () => {
    returnFocus.current = selected ? itemKeyV1(selected) : null;
    detailRead.current?.abort();
    setSelected(null);
    setDetail(null);
    setPrepared(null);
    setPendingBatch(null);
    setBusy(false);
  };
  // The phone's back button returns from a student to the list (or reopens the one seen before).
  useHistoryStepV1(
    'reconciliation-item',
    { item: selected ? itemKeyV1(selected) : null },
    (restored) => {
      if (locked || !allowDraftNavigationV1()) return false;
      const item =
        restored.item === null ? undefined : items.find((row) => itemKeyV1(row) === restored.item);
      if (item) void open(item);
      else back();
    },
    (value) =>
      value !== null && typeof value === 'object' && 'item' in value
        ? {
            item:
              typeof (value as { item: unknown }).item === 'string'
                ? (value as { item: string }).item
                : null,
          }
        : null,
  );
  function selectedContent(current: ReconciliationListItemV1) {
    if (prepared)
      return (
        <PreparedReportV1
          key={prepared.batchId}
          client={client}
          year={year}
          prepared={prepared}
          decision={!pendingBatch}
          onCommitted={reload}
          onStale={stale}
        />
      );
    if (detail)
      return (
        <ReconciliationDetailV1
          year={year}
          detail={detail}
          selected={current}
          canWrite={canWrite}
          busy={locked}
          mutate={mutate}
        />
      );
    if (pendingBatch && catalog && context)
      return (
        <PendingBatchV1
          key={pendingBatch}
          year={year}
          batchId={pendingBatch}
          catalog={catalog}
          context={context}
          canWrite={canWrite}
          busy={locked}
          mutate={mutate}
        />
      );
    return null;
  }
  function selectedCard(current: ReconciliationListItemV1) {
    const closable =
      accountClose &&
      current.kind === 'person' &&
      current.accountId &&
      current.classId === null &&
      current.portal === 'with-portal'
        ? current.accountId
        : null;
    return (
      <Card>
        <Card.Content className="space-y-4">
          <Button size="sm" variant="secondary" isDisabled={locked} onPress={back}>
            Voltar aos alunos
          </Button>
          <h3 ref={focusVisibleV1} tabIndex={-1} className="break-words text-lg font-semibold">
            {current.name}
          </h3>
          {current.kind === 'person' && !reportIsRoster && current.relationName !== current.name ? (
            <p className="break-words text-sm">Relação: {current.relationName}</p>
          ) : null}
          {closable && accountClose ? (
            <AccountCloseV1
              client={accountClose.client}
              reader={accountClose.reader}
              accountId={closable}
              canWrite={canWrite}
              onClosed={accountClosed}
            />
          ) : null}
          {current.kind === 'person' && canWrite && detail?.removable ? (
            <RemoveStudentV1
              name={current.name}
              disabled={locked}
              onConfirm={() =>
                void mutate({
                  ...reconciliationMutationV1(year, detail.context),
                  operation: 'remove-student',
                  studentUid: current.studentUid,
                  // A closed account no longer holds the student (a removal left halfway).
                  accountId: current.portal === 'with-portal' ? current.accountId : null,
                })
              }
            />
          ) : null}
          {selectedContent(current)}
          {/* The same way back, where the thumb is on a phone. */}
          <Button
            isIconOnly
            variant="secondary"
            aria-label="Voltar à lista de alunos"
            isDisabled={locked}
            onPress={back}
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </Button>
        </Card.Content>
      </Card>
    );
  }
  function listSection() {
    // From 2027 on a search also brings who is already settled.
    const words =
      reportIsRoster && query !== ''
        ? {
            one: 'aluno encontrado',
            many: 'alunos encontrados',
            none: 'Nenhum aluno encontrado.',
          }
        : {
            one: 'pendência carregada',
            many: 'pendências carregadas',
            none: 'Nenhuma pendência encontrada.',
          };
    const read = context !== null && !error;
    return (
      <>
        {read ? (
          <p className="text-sm text-muted">
            <output className="contents">
              {items.length} {items.length === 1 ? words.one : words.many}
            </output>
          </p>
        ) : null}
        <ReconciliationListV1
          year={year}
          items={items}
          busy={busy}
          open={open}
          returnFocus={returnFocus}
          emptyText={read ? words.none : null}
        />
        {cursor ? (
          <Button
            variant="secondary"
            isPending={busy}
            onPress={() => {
              if (active.current) void load(cursor, active.current.signal);
            }}
          >
            Carregar mais
          </Button>
        ) : null}
        {catalog && canWrite ? (
          <ClassLinksV1
            year={year}
            catalog={catalog}
            context={context ?? catalog.context}
            busy={locked}
            mutate={mutate}
          />
        ) : null}
      </>
    );
  }
  return (
    <section className="space-y-4" aria-label="Conciliação">
      <AutomaticReportPanelV1 client={client} year={year} refresh={refresh} />
      <Card>
        <Card.Content className="flex flex-wrap items-center gap-3">
          <SearchField
            aria-label="Buscar aluno ou pendência"
            value={search}
            onChange={setSearch}
            isDisabled={Boolean(mutationRetry)}
            className="min-w-48 flex-1"
          >
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input maxLength={200} placeholder="Buscar aluno" />
              <SearchField.ClearButton aria-label="Limpar busca" />
            </SearchField.Group>
          </SearchField>
          <Button variant="secondary" isDisabled={working} onPress={reload}>
            Atualizar
          </Button>
          {context && !reportIsRoster ? (
            <label className="flex items-center gap-2 text-sm">
              <span>Nome exibido</span>
              <select
                className="rounded-lg border border-default bg-surface p-2"
                aria-label="Fonte do nome exibido"
                value={context.nameSource}
                disabled={locked || !canWrite}
                onChange={(event) =>
                  void mutate({
                    ...reconciliationMutationV1(year, context),
                    operation: 'name-source',
                    nameSource: event.target.value as 'relation' | 'report',
                  })
                }
              >
                <option value="report">Relatório</option>
                <option value="relation">Relação</option>
              </select>
            </label>
          ) : null}
        </Card.Content>
      </Card>
      {error || notice ? (
        <ReconciliationFeedbackV1
          key={error || notice}
          message={error || notice}
          busy={working}
          focus={focusFeedback}
        />
      ) : null}
      {mutationRetry && !working ? (
        <Button variant="secondary" onPress={() => void mutate(mutationRetry)}>
          Repetir mesma solicitação
        </Button>
      ) : null}
      {working ? <output className="block">Carregando…</output> : null}
      {selected ? selectedCard(selected) : listSection()}
    </section>
  );
}

interface PendingConfirmationV1 {
  readonly source: DetailV1['sources'][number];
  readonly uid: string;
  readonly action: DecisionActionV1;
}

const smecelOnlyRequestV1 = (
  year: number,
  detail: DetailV1,
  source: DetailV1['sources'][number],
  smecelOnly: boolean,
): ReconciliationRequestV1 => ({
  ...reconciliationMutationV1(year, detail.context),
  operation: 'smecel-only',
  sourceId: source.id,
  smecelOnly,
});

/**
 * A report row with no student in the Relação that stays only in the Smecel: marked, it leaves the
 * pending view, the Frequência's unrecognized list and the Coletor's notices. The next report that
 * finds the student in the Relação links it as usual and clears the mark.
 */
function SmecelOnlyV1({
  year,
  detail,
  selected,
  source,
  busy,
  mutate,
}: Readonly<{
  year: number;
  detail: DetailV1;
  selected: ReconciliationListItemV1;
  source: DetailV1['sources'][number];
  busy: boolean;
  mutate: MutateV1;
}>) {
  if (selected.kind !== 'external' || selected.sourceId !== source.id) return null;
  const marked = selected.reason === 'smecel_only';
  return (
    <div className="w-full space-y-1">
      <Button
        size="sm"
        variant="secondary"
        isDisabled={busy}
        onPress={() => void mutate(smecelOnlyRequestV1(year, detail, source, !marked))}
      >
        {marked ? 'Voltar a pendente' : 'Somente no Smecel'}
      </Button>
      <p className="text-xs text-muted">
        {marked
          ? 'Sem aviso enquanto não estiver na Relação. Quando entrar, é vinculado sozinho.'
          : 'Para quem só será cadastrado no Smecel: tira o aviso e vincula sozinho se entrar na Relação.'}
      </p>
    </div>
  );
}

function SourceActionsV1({
  year,
  detail,
  selected,
  source,
  busy,
  choice,
  onChoice,
  onConfirm,
  mutate,
}: Readonly<{
  year: number;
  detail: DetailV1;
  selected: ReconciliationListItemV1;
  source: DetailV1['sources'][number];
  busy: boolean;
  choice: string;
  onChoice: (studentUid: string) => void;
  onConfirm: (confirmation: PendingConfirmationV1, trigger: Element) => void;
  mutate: MutateV1;
}>) {
  const linkedUid = source.studentUid;
  const choiceDescriptionId = useId();
  const candidate = detail.candidates.find((item) => item.studentUid === choice);
  const reportIsRoster = isReportYearV1(year);
  if (source.smecelOnly)
    return (
      <Button
        size="sm"
        variant="secondary"
        isDisabled={busy}
        onPress={() => void mutate(smecelOnlyRequestV1(year, detail, source, false))}
      >
        Estuda aqui
      </Button>
    );
  if (!linkedUid && reportIsRoster)
    return (
      <ReportCandidatesV1
        candidates={detail.candidates}
        busy={busy}
        onLink={(uid, trigger) => onConfirm({ source, uid, action: 'associate' }, trigger)}
        onNewStudent={() =>
          void mutate({
            ...reconciliationMutationV1(year, detail.context),
            operation: 'new-student',
            sourceId: source.id,
          })
        }
        onNotStudying={() => void mutate(smecelOnlyRequestV1(year, detail, source, true))}
      />
    );
  if (!linkedUid)
    return (
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <select
          className="max-w-full rounded-lg border border-default bg-surface p-2"
          aria-label={`Aluno da Relação para ${source.name}`}
          aria-describedby={candidate ? choiceDescriptionId : undefined}
          value={choice}
          disabled={busy}
          onChange={(event) => onChoice(event.target.value)}
        >
          <option value="">Escolha o aluno da Relação</option>
          {detail.candidates.map((candidate) => (
            <option key={candidate.studentUid} value={candidate.studentUid}>
              {candidate.name} — {candidate.classLabel}
            </option>
          ))}
        </select>
        {candidate ? (
          <p
            id={choiceDescriptionId}
            className="w-full min-w-0 break-words text-sm"
            aria-live="polite"
          >
            {candidate.name} - {candidate.classLabel}
          </p>
        ) : null}
        {(['associate', 'reject', 'release'] as const).map((action) => (
          <Button
            key={action}
            size="sm"
            variant="secondary"
            isDisabled={busy || !choice}
            onPress={(event) => onConfirm({ source, uid: choice, action }, event.target)}
          >
            {actionLabelV1[action]}
          </Button>
        ))}
        <SmecelOnlyV1
          year={year}
          detail={detail}
          selected={selected}
          source={source}
          busy={busy}
          mutate={mutate}
        />
      </div>
    );
  const canSelectData =
    selected.kind === 'person' &&
    (source.observationId !== detail.selectedObservationId ||
      selected.reconciliation === 'pending' ||
      selected.reconciliation === 'review-required');
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        size="sm"
        variant="secondary"
        isDisabled={busy}
        onPress={(event) => onConfirm({ source, uid: linkedUid, action: 'separate' }, event.target)}
      >
        Separar
      </Button>
      {source.reviewRequired ? (
        <Button
          size="sm"
          variant="secondary"
          isDisabled={busy}
          onPress={(event) =>
            onConfirm({ source, uid: linkedUid, action: 'confirm' }, event.target)
          }
        >
          Confirmar vínculo
        </Button>
      ) : null}
      {canSelectData && selected.kind === 'person' ? (
        <Button
          size="sm"
          variant="secondary"
          isDisabled={busy || source.reviewRequired}
          onPress={() =>
            void mutate({
              ...reconciliationMutationV1(year, detail.context),
              operation: 'select-observation',
              studentUid: selected.studentUid,
              observationId: source.observationId,
            })
          }
        >
          Usar estes dados
        </Button>
      ) : null}
      {reportIsRoster ? (
        <Button
          size="sm"
          variant="secondary"
          isDisabled={busy}
          onPress={(event) =>
            onConfirm({ source, uid: linkedUid, action: 'smecel-only' }, event.target)
          }
        >
          Não estuda aqui
        </Button>
      ) : null}
    </div>
  );
}

function ReconciliationDetailV1({
  year,
  detail,
  selected,
  canWrite,
  busy,
  mutate,
}: Readonly<{
  year: number;
  detail: DetailV1;
  selected: ReconciliationListItemV1;
  canWrite: boolean;
  busy: boolean;
  mutate: MutateV1;
}>) {
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [confirm, setConfirm] = useState<PendingConfirmationV1 | null>(null);
  const confirmationTrigger = useRef<HTMLElement | null>(null);
  function cancelConfirmation() {
    setConfirm(null);
    focusVisibleV1(confirmationTrigger.current);
  }
  function decide({ source, uid, action }: PendingConfirmationV1) {
    setConfirm(null);
    void mutate(
      action === 'smecel-only'
        ? smecelOnlyRequestV1(year, detail, source, true)
        : {
            ...reconciliationMutationV1(year, detail.context),
            operation: 'resolve',
            sourceId: source.id,
            studentUid: uid,
            action,
            expectedLinkVersion: source.version,
            revertsDecisionId: action === 'separate' ? source.decisionId : null,
          },
    );
  }
  const reportIsRoster = isReportYearV1(year);
  // Until 2026 the choice stays on screen, in the list it was made in.
  const person =
    reportIsRoster && confirm?.action === 'associate'
      ? detail.candidates.find((candidate) => candidate.studentUid === confirm.uid)
      : undefined;
  const classLoss = reportIsRoster && confirm ? classLossV1[confirm.action] : undefined;
  return (
    <>
      {detail.sources.length === 0 ? <p>Sem registro Smecel.</p> : null}
      {detail.sources.map((source) => (
        <div key={source.id} className="space-y-3 rounded-xl border border-default p-4">
          <strong className="break-words">
            {source.name} — {source.classLabel}
          </strong>
          <PersonDataV1 {...source} />
          {canWrite ? (
            <SourceActionsV1
              year={year}
              detail={detail}
              selected={selected}
              source={source}
              busy={busy}
              choice={chosen[source.id] ?? ''}
              onChoice={(uid) => setChosen((previous) => ({ ...previous, [source.id]: uid }))}
              onConfirm={(confirmation, trigger) => {
                confirmationTrigger.current = trigger instanceof HTMLElement ? trigger : null;
                setConfirm(confirmation);
              }}
              mutate={mutate}
            />
          ) : null}
        </div>
      ))}
      {confirm ? (
        <div // NOSONAR an alert dialog closes with Escape (WAI-ARIA dialog pattern)
          ref={focusVisibleV1}
          tabIndex={-1}
          role="alertdialog"
          aria-modal="false"
          aria-labelledby="reconciliation-confirm-title"
          className="space-y-3 rounded-xl border border-default p-4"
          onKeyDown={(event) => {
            if (event.key === 'Escape' && !busy) {
              event.preventDefault();
              event.stopPropagation();
              cancelConfirmation();
            }
          }}
        >
          <h4 id="reconciliation-confirm-title" className="font-semibold">
            Confirmar {confirmNounV1[confirm.action]}?
          </h4>
          <p className="break-words">
            {confirm.source.name} — {confirm.source.classLabel}
          </p>
          {person ? (
            <p className="break-words">
              com {person.name} — {person.classLabel}
            </p>
          ) : null}
          {classLoss ? <p>{classLoss}</p> : null}
          <div className="flex gap-2">
            <Button isDisabled={busy} onPress={() => decide(confirm)}>
              Confirmar
            </Button>
            <Button variant="secondary" isDisabled={busy} onPress={cancelConfirmation}>
              Cancelar
            </Button>
          </div>
        </div>
      ) : null}
      {detail.history.length ? (
        <details>
          <summary className="cursor-pointer text-sm">Histórico de decisões</summary>
          <ul className="mt-3 space-y-2 text-sm">
            {detail.history.map((entry) => (
              <li key={entry.id} title={`${entry.action}: ${entry.reason}`}>
                {schoolDateTimeTextV1(entry.at)} — {historyEntryLabelV1(entry, year)}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </>
  );
}

function PendingBatchV1({
  year,
  batchId,
  catalog,
  context,
  canWrite,
  busy,
  mutate,
}: Readonly<{
  year: number;
  batchId: string;
  catalog: CatalogV1;
  context: ReconciliationContextV1;
  canWrite: boolean;
  busy: boolean;
  mutate: MutateV1;
}>) {
  const [links, setLinks] = useState<ReportClassLinkV1[]>(() =>
    catalog.reportClasses
      .filter((item) => item.id.startsWith(`pending:${batchId}:`))
      .map((item) => ({
        classLabel: item.label,
        shift: item.shift,
        stageLabel: item.stageLabel,
        gradebookClassId: item.classId,
        confirmRegular: false,
      })),
  );
  return (
    <div className="space-y-3">
      <p>Aguardando confirmação das turmas.</p>
      {links.map((link, index) => (
        <label
          key={`${link.classLabel}:${link.shift}`}
          className="flex flex-wrap items-center gap-3 text-sm"
        >
          <strong className="min-w-44 flex-1">{link.classLabel}</strong>
          <select
            aria-label={`Ligação de ${link.classLabel}`}
            className="rounded-lg border border-default bg-surface p-2"
            value={link.gradebookClassId ?? ''}
            disabled={!canWrite || busy || !context.relationAvailable}
            onChange={(event) =>
              setLinks((previous) =>
                previous.map((item, at) =>
                  at === index
                    ? {
                        ...item,
                        gradebookClassId: event.target.value ? Number(event.target.value) : null,
                      }
                    : item,
                ),
              )
            }
          >
            <option value="">Sem ligação</option>
            {catalog.classes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      ))}
      <Button
        isDisabled={
          !canWrite ||
          busy ||
          !context.relationAvailable ||
          !links.some((item) => item.gradebookClassId !== null)
        }
        onPress={() =>
          void mutate({
            ...reconciliationMutationV1(year, context),
            operation: 'activate-pending',
            batchId,
            classLinks: links,
          })
        }
      >
        Confirmar turmas e preparar
      </Button>
    </div>
  );
}

function ClassLinksV1({
  year,
  catalog,
  context,
  busy,
  mutate,
}: Readonly<{
  year: number;
  catalog: CatalogV1;
  context: ReconciliationContextV1;
  busy: boolean;
  mutate: MutateV1;
}>) {
  const [edits, setEdits] = useState<Record<string, string>>({});
  const activeClasses = catalog.reportClasses.filter((item) => !item.id.startsWith('pending:'));
  if (!activeClasses.length) return null;
  return (
    <details>
      <summary className="cursor-pointer text-sm">Ligações de turmas</summary>
      <div className="mt-3 space-y-3">
        {activeClasses.map((source) => (
          <div key={source.id} className="flex flex-wrap items-center gap-2">
            <strong className="min-w-44 flex-1">{source.label}</strong>
            <select
              className="rounded-lg border border-default bg-surface p-2"
              aria-label={`Alterar ligação de ${source.label}`}
              value={edits[source.id] ?? String(source.classId ?? '')}
              disabled={busy}
              onChange={(event) =>
                setEdits((previous) => ({ ...previous, [source.id]: event.target.value }))
              }
            >
              <option value="">Sem ligação</option>
              {catalog.classes.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <Button
              size="sm"
              variant="secondary"
              isDisabled={
                busy ||
                edits[source.id] === undefined ||
                edits[source.id] === String(source.classId ?? '')
              }
              onPress={() =>
                void mutate({
                  ...reconciliationMutationV1(year, context),
                  operation: 'class-link',
                  reportClassId: source.id,
                  gradebookClassId: edits[source.id] ? Number(edits[source.id]) : null,
                })
              }
            >
              Salvar ligação
            </Button>
            {source.reviewRequired ? <span className="text-sm">Revisão necessária</span> : null}
          </div>
        ))}
      </div>
    </details>
  );
}
