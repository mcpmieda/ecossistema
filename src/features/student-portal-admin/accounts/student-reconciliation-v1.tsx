import './student-reconciliation-v1.css';
import { Fragment, useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { Button, Chip, Disclosure, SearchField, Skeleton, Table } from '@heroui/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  FileX2,
  History,
  Link2,
  ListChecks,
  RefreshCw,
  SearchX,
  Unlink,
  UserRoundCheck,
  UserRoundX,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type {
  ReconciliationContextV1,
  ReconciliationListItemV1,
  ReconciliationRequestV1,
  ReconciliationResponseV1,
  ReportClassLinkV1,
} from '../../../../shared/student-identity/reconciliation-v1';
import { isReportYearV1 } from '../../../../shared/student-identity/report-year-v1';
import { schoolShortDateTimeTextV1 } from '../../../../shared/locale-format-v1';
import {
  reconciliationFailureMessageV1,
  reconciliationMessageV1,
  reconciliationMutationV1,
  type PreparedReconciliationV1,
  type ReconciliationClientV1,
} from '../shared/reconciliation-client-v1';
import { AutomaticReportPanelV1 } from './automatic-report-v1';
import { RemoveStudentV1 } from './remove-student-v1';
import {
  NameMarkV1,
  PersonRecordV1,
  ReportCandidatesV1,
  type OtherRecordV1,
} from './report-candidates-v1';
import { ImportNoticeV1 } from '../../gradebook/import/import-notice-v1';
import { ReportClassLinksV1 } from '../../gradebook/import/report-class-links-v1';
import { PreparedReportV1 } from '../../gradebook/import/student-report-import-v1';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskEmptyV1,
  DeskGroupV1,
  DeskLinesSkeletonV1,
  DeskPanelV1,
  DeskPersonV1,
  DeskV1,
  DeskValueV1,
  type DeskToneV1,
} from '../../../shared/ui/desk-v1';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import {
  reconciliationPendingLabelV1,
  recountReconciliationPendingV1,
  useLaterPendingV1,
} from '../../../platform/reconciliation-pending-v1';
import { ReadingTraceV1 } from '../../../shared/ui/reading-trace-v1';
import { useHistoryStepV1 } from '../../../shared/ui/history-step-v1';
import { allowDraftNavigationV1 } from '../../../shared/forms/draft-navigation-v1';

type CatalogV1 = Extract<ReconciliationResponseV1, { operation: 'catalog' }>;
type DetailV1 = Extract<ReconciliationResponseV1, { operation: 'detail' }>;
type SourceV1 = DetailV1['sources'][number];
interface StateV1 {
  readonly tone: DeskToneV1;
  readonly text: string;
}
const pendingV1: StateV1 = { tone: 'warning', text: 'Pendente' };
const statusV1: Record<string, StateV1> = {
  'without-report': { tone: 'warning', text: 'Sem registro Smecel' },
  pending: pendingV1,
  reconciled: { tone: 'success', text: 'Conciliado' },
  'review-required': { tone: 'warning', text: 'Revisão necessária' },
  'missing-current-report': { tone: 'warning', text: 'Ausente no relatório atual' },
  awaiting_relation: { tone: 'accent', text: 'Aguardando Relação' },
  birth_conflict: { tone: 'danger', text: 'Nascimento divergente' },
  homonym: { tone: 'danger', text: 'Homônimo' },
  identity_conflict: { tone: 'danger', text: 'Conferir identidade' },
  source_conflict: { tone: 'danger', text: 'Conferir matrícula' },
  source_review: { tone: 'warning', text: 'Revisão necessária' },
  rejected: { tone: 'neutral', text: 'Associação rejeitada' },
  sibling_candidate: { tone: 'danger', text: 'Conferir identidade' },
  no_match: { tone: 'warning', text: 'Sem correspondência' },
  profile_conflict: { tone: 'accent', text: 'Escolher dados cadastrais' },
};
/** A report row that is no student of the year: from 2027 on, who does not study here. */
const smecelOnlyLabelV1 = (year: number) =>
  isReportYearV1(year) ? 'Não estuda aqui' : 'Somente no Smecel';
const failureMessageV1 = (cause: unknown) =>
  reconciliationFailureMessageV1(cause, 'Consulta indisponível.');

type MutateV1 = (input: ReconciliationRequestV1) => void;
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
/** What a decision takes away from 2027 on, when the class comes from the report. */
const classLossV1: Partial<Record<DecisionActionV1, string>> = {
  separate: 'Pode sair da turma e perder o número da chamada e a conta do Portal.',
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
/** The id of the button that opens a row, where the focus returns to. */
const rowIdV1 = (key: string) => `reconciliation-row-${key}`;
function itemStateV1(item: ReconciliationListItemV1, year: number): StateV1 {
  const state = item.kind === 'person' ? item.reconciliation : item.reason;
  if (state === 'smecel-only' || state === 'smecel_only')
    return { tone: 'neutral', text: smecelOnlyLabelV1(year) };
  return statusV1[state] ?? pendingV1;
}

function focusVisibleV1(element: HTMLElement | null) {
  element?.focus({ preventScroll: true });
  element?.scrollIntoView?.({ block: 'nearest' });
}

/** How what was asked ended. A failure takes the focus once nothing else is on its way; a success
 * leaves the person where they were in the list. */
function FeedbackV1({
  tone,
  text,
  waiting,
  repeat,
}: Readonly<{
  tone: 'success' | 'danger';
  text: string;
  waiting: boolean;
  /** Asks the same again, while nobody knows whether it was done. */
  repeat: (() => void) | null;
}>) {
  const target = useRef<HTMLDivElement>(null);
  const focused = useRef(false);
  useEffect(() => {
    if (tone === 'success' || waiting || focused.current) return;
    focusVisibleV1(target.current);
    focused.current = true;
  }, [tone, waiting]);
  return (
    <ImportNoticeV1
      ref={target}
      tone={tone}
      actions={
        repeat && !waiting ? (
          <Button size="sm" variant="tertiary" onPress={repeat}>
            Repetir mesma solicitação
          </Button>
        ) : null
      }
    >
      {text}
    </ImportNoticeV1>
  );
}

/** The list is asked for when the typing pauses, not at each letter. */
function SearchV1({
  disabled,
  onSearch,
}: Readonly<{ disabled: boolean; onSearch: (text: string) => void }>) {
  const [text, setText] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => onSearch(text.trim()), 250);
    return () => clearTimeout(timer);
  }, [text, onSearch]);
  return (
    <SearchField
      aria-label="Buscar aluno ou pendência"
      value={text}
      onChange={setText}
      isDisabled={disabled}
    >
      <SearchField.Group>
        <SearchField.SearchIcon />
        <SearchField.Input maxLength={200} placeholder="Buscar aluno" />
        <SearchField.ClearButton aria-label="Limpar busca" />
      </SearchField.Group>
    </SearchField>
  );
}

/** Which of a student's two names the Centro shows, while the year has a Relação. */
function NameSourceV1({
  year,
  context,
  failed,
  disabled,
  mutate,
}: Readonly<{
  year: number;
  /** None until it is read. */
  context?: ReconciliationContextV1;
  failed: boolean;
  disabled: boolean;
  mutate: MutateV1;
}>) {
  if (isReportYearV1(year) || (failed && !context)) return null;
  return (
    <DeskGroupV1 label="Nome exibido">
      {context ? (
        <DeskChoiceV1
          label="Fonte do nome exibido"
          items={[
            { id: 'report', label: 'Relatório' },
            { id: 'relation', label: 'Relação' },
          ]}
          value={context.nameSource}
          disabled={disabled}
          onChange={(nameSource) =>
            mutate({
              ...reconciliationMutationV1(year, context),
              operation: 'name-source',
              nameSource,
            })
          }
        />
      ) : (
        <Skeleton className="reconciliation-choice" />
      )}
    </DeskGroupV1>
  );
}

/** Until when a row waits for the Relação; null when it does not. */
function deadlineV1(item: ReconciliationListItemV1): ReactNode {
  if (item.kind === 'person' || !item.expiresAt) return null;
  const until = schoolShortDateTimeTextV1(item.expiresAt);
  return item.warning ? (
    <>
      <DeskValueV1 tone="warning">Prazo próximo: {until}</DeskValueV1>{' '}
      <small className="inline-block">Reenvie após a expiração.</small>
    </>
  ) : (
    <DeskValueV1 tone="accent">Até {until}</DeskValueV1>
  );
}

function ReconciliationListV1({
  year,
  items,
  open,
}: Readonly<{
  year: number;
  items: readonly ReconciliationListItemV1[];
  open: (item: ReconciliationListItemV1) => void;
}>) {
  // Only a report that waits for the Relação has a deadline.
  const deadline = !isReportYearV1(year);
  return (
    <Table>
      <Table.ScrollContainer
        className="desk-scroll"
        tabIndex={0}
        role="region"
        aria-label="Pendências de conciliação"
      >
        <Table.Content
          aria-label="Pendências de conciliação"
          onRowAction={(key) => {
            const item = items.find((row) => itemKeyV1(row) === key);
            if (item) open(item);
          }}
        >
          <Table.Header>
            <Table.Column isRowHeader>Aluno</Table.Column>
            <Table.Column>Turma</Table.Column>
            {deadline ? <Table.Column className="desk-extra">Prazo</Table.Column> : null}
          </Table.Header>
          <Table.Body items={items}>
            {(item) => {
              const id = rowIdV1(itemKeyV1(item));
              const { tone, text } = itemStateV1(item, year);
              return (
                <Table.Row
                  key={itemKeyV1(item)}
                  id={itemKeyV1(item)}
                  className="desk-line"
                  data-tone={tone}
                >
                  <Table.Cell focusMode="child" className="desk-line__lead">
                    <Button
                      id={id}
                      variant="ghost"
                      size="sm"
                      className="desk-open"
                      aria-label={item.name}
                      aria-describedby={`${id}-state`}
                      onPress={() => open(item)}
                    >
                      <DeskPersonV1
                        name={item.name}
                        note={
                          <span id={`${id}-state`}>
                            {text}
                            {item.kind === 'person' && item.possibleSamePerson ? (
                              <span> · Mesmo nome em outra turma</span>
                            ) : null}
                            <span className="reconciliation-until">{deadlineV1(item)}</span>
                          </span>
                        }
                      />
                    </Button>
                  </Table.Cell>
                  <Table.Cell className="reconciliation-class">{item.classLabel ?? '—'}</Table.Cell>
                  {deadline ? (
                    <Table.Cell className="desk-extra">{deadlineV1(item) ?? '—'}</Table.Cell>
                  ) : null}
                </Table.Row>
              );
            }}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  );
}

/** The rows on screen, and what was searched to find them. */
interface ListV1 {
  readonly search: string;
  readonly context: ReconciliationContextV1;
  readonly items: readonly ReconciliationListItemV1[];
  readonly cursor: string | null;
  /** How many rows each request brings: a cursor only holds for the same number. */
  readonly limit: number;
}
/** What the list is of: the rows to settle, or who a search found. */
const PENDING_WORDS_V1 = {
  title: 'Pendências',
  one: 'pendência carregada',
  many: 'pendências carregadas',
  none: 'Nenhuma pendência encontrada.',
};
const FOUND_WORDS_V1 = {
  title: 'Alunos encontrados',
  one: 'aluno encontrado',
  many: 'alunos encontrados',
  none: 'Nenhum aluno encontrado.',
};

/** Who waits in the years after this one, and the way there. */
function LaterYearsV1() {
  const scope = useGradebookYear();
  return useLaterPendingV1().map(({ academicYear, pending }) => (
    <Button
      key={academicYear}
      size="sm"
      variant="tertiary"
      className="reconciliation-later"
      onPress={() => scope?.selectYear(academicYear)}
    >
      <span>
        {reconciliationPendingLabelV1(pending)} <span className="desk-extra">para conferir</span> em{' '}
        {academicYear}
      </span>
      <ArrowRight size={14} aria-hidden="true" />
    </Button>
  ));
}

/** The card of the list, with as many rows as were asked for so far. */
function PendingRowsV1({
  year,
  list,
  reading,
  deciding,
  error,
  open,
  readMore,
  readAgain,
}: Readonly<{
  year: number;
  /** Null until it is read. */
  list: ListV1 | null;
  reading: boolean;
  deciding: boolean;
  /** Why the last read did not come. */
  error: string;
  open: (item: ReconciliationListItemV1) => void;
  readMore: () => void;
  readAgain: () => void;
}>) {
  // From 2027 on a search also brings who is already settled.
  const words = isReportYearV1(year) && list?.search ? FOUND_WORDS_V1 : PENDING_WORDS_V1;
  function content() {
    if (!list)
      return error ? (
        <ImportNoticeV1
          tone="danger"
          actions={
            <Button size="sm" variant="tertiary" onPress={readAgain}>
              Tentar novamente
            </Button>
          }
        >
          {error}
        </ImportNoticeV1>
      ) : (
        <DeskLinesSkeletonV1 lines={12} />
      );
    if (list.items.length === 0)
      return (
        <DeskEmptyV1 icon={list.search ? SearchX : CircleCheck}>
          <output className="contents">{words.none}</output>
        </DeskEmptyV1>
      );
    return <ReconciliationListV1 year={year} items={list.items} open={open} />;
  }
  const more = list?.cursor ? '+' : '';
  return (
    <DeskCardV1
      icon={ListChecks}
      title={words.title}
      count={list && `${list.items.length}${more}`}
      actions={<LaterYearsV1 />}
      reading={reading || deciding}
    >
      {list ? (
        <output className="sr-only">
          {list.items.length} {list.items.length === 1 ? words.one : words.many}
        </output>
      ) : null}
      {content()}
      {more ? (
        <div className="reconciliation-more">
          {error ? <ImportNoticeV1 tone="danger">{error}</ImportNoticeV1> : null}
          <Button size="sm" variant="tertiary" isPending={reading} onPress={readMore}>
            Carregar mais
          </Button>
        </div>
      ) : null}
    </DeskCardV1>
  );
}

/** A card that says only its name until it is opened. */
function FoldedCardV1({
  icon: Icon,
  title,
  count,
  note,
  children,
}: Readonly<{
  icon: LucideIcon;
  title: string;
  count: number;
  note?: ReactNode;
  children: ReactNode;
}>) {
  return (
    <Disclosure className="desk-card reconciliation-fold">
      <Disclosure.Heading>
        <Disclosure.Trigger className="desk-card__head">
          <span className="desk-icon" aria-hidden="true">
            <Icon size={16} />
          </span>
          <span>{title}</span>
          <span className="desk-count">{count}</span>
          {note}
          <Disclosure.Indicator />
        </Disclosure.Trigger>
      </Disclosure.Heading>
      <Disclosure.Content>
        <Disclosure.Body>{children}</Disclosure.Body>
      </Disclosure.Content>
    </Disclosure>
  );
}

/** How many rows come at first, and with each "Carregar mais". */
const PAGE_ROWS_V1 = 50;
/** The most the server answers at a time. */
const MOST_ROWS_V1 = 100;
/** The rows `shown` and, after them, the ones of the answer. */
function withPageV1(shown: ListV1 | null, result: ReconciliationResponseV1) {
  if (result.state !== 'ready' || result.operation !== 'list')
    throw new Error(reconciliationMessageV1(result));
  return {
    context: result.context,
    items: [...(shown?.items ?? []), ...result.items],
    cursor: result.nextCursor,
  };
}
/** The row open in the place of the list. */
interface OpenedV1 {
  readonly item: ReconciliationListItemV1;
  readonly detail?: DetailV1;
  readonly prepared?: PreparedReconciliationV1;
}
/** A decision on its way or not confirmed, and the row it was taken in. */
interface DecisionV1 {
  readonly request: ReconciliationRequestV1;
  readonly item: ReconciliationListItemV1 | null;
}
const UNCONFIRMED_V1 = {
  tone: 'danger',
  text: 'Resposta não confirmada. Tente novamente.',
} as const;

/** The Conciliação of one school year. */
export function StudentReconciliationV1({
  client,
  year,
  classId,
  about = 'Escola',
  canWrite,
  children,
}: Readonly<{
  client: ReconciliationClientV1;
  year: number;
  /** Null: every class. */
  classId: number | null;
  /** The class, when it is of one. */
  about?: string;
  canWrite: boolean;
  /** What else its panel chooses. */
  children?: ReactNode;
}>) {
  const [query, setQuery] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [list, setList] = useState<ListV1 | null>(null);
  const [reading, setReading] = useState(true);
  const [readError, setReadError] = useState('');
  const [catalog, setCatalog] = useState<CatalogV1 | 'failed' | null>(null);
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const [opened, setOpened] = useState<OpenedV1 | null>(null);
  // A decision is apart from the list read, which a search or a class change restarts.
  const [decision, setDecision] = useState<DecisionV1 | null>(null);
  const [deciding, setDeciding] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'danger'; text: string } | null>(
    null,
  );
  const active = useRef<AbortController | null>(null);
  // A decision outlives the list read: a search or a class change must not cancel it.
  const decisionAbort = useRef<AbortController | null>(null);
  const detailRead = useRef<AbortController | null>(null);
  const returnFocus = useRef<string | null>(null);
  const rowsToRead = useRef(PAGE_ROWS_V1);
  const titleId = useId();
  const reportIsRoster = isReportYearV1(year);
  // A report that waits for the Relação has no record to read yet: only its classes.
  const waitingBatch =
    opened?.item.kind === 'external' && !opened.item.sourceId ? opened.item.batchId : null;
  const opening = opened !== null && !opened.detail && waitingBatch === null;
  const locked = decision !== null;
  const unconfirmed = locked && !deciding;
  // A decision not confirmed holds the screen: what repeats it stays, whoever is opened meanwhile.
  const notice = unconfirmed ? UNCONFIRMED_V1 : feedback;
  const working = reading || opening || deciding;
  const listed = list !== null || readError !== '';
  useEffect(() => {
    const controller = new AbortController();
    decisionAbort.current = controller;
    return () => controller.abort();
  }, []);
  /** The first `rows`, in as few requests as the server allows; or the page after what is `shown`. */
  const load = useCallback(
    async function read(
      rows: number,
      signal: AbortSignal,
      shown: ListV1 | null = null,
    ): Promise<void> {
      const requests = shown ? 1 : Math.ceil(rows / MOST_ROWS_V1);
      const limit = shown?.limit ?? Math.ceil(rows / requests);
      let current = shown;
      setReading(true);
      setReadError('');
      try {
        for (let sent = 0; sent < requests && (!current || current.cursor); sent += 1) {
          const result = await client.request(
            {
              contractVersion: 1,
              academicYear: year,
              operation: 'list',
              classId,
              search: query,
              cursor: current?.cursor ?? null,
              limit,
            },
            signal,
          );
          signal.throwIfAborted();
          // Minutes later, or after somebody's decision, the next page no longer holds: from the start.
          if (result.state === 'conflict' && shown) return await read(rows, signal);
          current = { search: query, limit, ...withPageV1(current, result) };
        }
      } catch (cause) {
        if (signal.aborted) return;
        setReadError(failureMessageV1(cause));
      }
      // What was read before a failure stays on screen. Its table takes two passes to be drawn: in one
      // go, or the first list would show empty for a moment and pull up what is under it.
      flushSync(() => setList(current));
      setReading(false);
    },
    [client, year, classId, query],
  );
  useEffect(() => {
    const controller = new AbortController();
    active.current = controller;
    setOpened(null);
    void load(rowsToRead.current, controller.signal);
    rowsToRead.current = PAGE_ROWS_V1;
    return () => {
      controller.abort();
      detailRead.current?.abort();
    };
  }, [load, refresh]);
  // The catalog only depends on the year: a search or a class change does not read it again. It links
  // the classes of the report to the Relação's, which the report that is the roster does not need.
  useEffect(() => {
    if (reportIsRoster) return undefined;
    const controller = new AbortController();
    void client
      .request({ contractVersion: 1, academicYear: year, operation: 'catalog' }, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return;
        setCatalog(result.state === 'ready' && result.operation === 'catalog' ? result : 'failed');
      })
      .catch(() => {
        if (!controller.signal.aborted) setCatalog('failed');
      });
    return () => controller.abort();
  }, [client, year, reportIsRoster, refresh, catalogAttempt]);
  /** What the server last said the Conciliação is at. */
  const learn = (context: ReconciliationContextV1) =>
    setList((current) => current && { ...current, context });
  async function open(item: ReconciliationListItemV1) {
    setFeedback(null);
    detailRead.current?.abort();
    returnFocus.current = null;
    setOpened({ item });
    if (item.kind === 'external' && !item.sourceId) return;
    const controller = new AbortController();
    detailRead.current = controller;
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
      setOpened({ item, detail: result });
      learn(result.context);
    } catch (cause) {
      if (controller.signal.aborted) return;
      setOpened(null);
      setFeedback({ tone: 'danger', text: failureMessageV1(cause) });
    }
  }
  /** Back to the list, on the row that was open. */
  function back() {
    detailRead.current?.abort();
    returnFocus.current = opened && itemKeyV1(opened.item);
    setOpened(null);
  }
  /** Reads all again, as far down the list as it was, and with it the count of the tab. */
  function reload() {
    rowsToRead.current = Math.max(PAGE_ROWS_V1, list?.items.length ?? 0);
    setOpened(null);
    setRefresh((value) => value + 1);
    void recountReconciliationPendingV1(client);
  }
  function readMore() {
    if (list && active.current)
      void load(list.items.length + PAGE_ROWS_V1, active.current.signal, list);
  }
  function decided() {
    back();
    reload();
  }
  /** A decision that no longer holds: back to the list as it is now, saying why. */
  function stale(reason: string) {
    setFeedback({ tone: 'danger', text: reason });
    reload();
  }
  function settle(result: ReconciliationResponseV1, { request, item }: DecisionV1) {
    if (result.state === 'committed') {
      learn(result.context);
      if (request.operation === 'remove-student')
        setFeedback({ tone: 'success', text: 'Aluno excluído.' });
      decided();
      return;
    }
    if (
      result.state === 'ready' &&
      (result.operation === 'prepare' || result.operation === 'activate-pending')
    ) {
      // Only in the row it was taken in: another may be open by now.
      setOpened((current) => (current?.item === item ? { ...current, prepared: result } : current));
      return;
    }
    if (result.state === 'conflict' || result.state === 'expired') {
      stale(reconciliationMessageV1(result));
      return;
    }
    setFeedback({ tone: 'danger', text: reconciliationMessageV1(result) });
  }
  async function decide(next: DecisionV1) {
    if (deciding || (decision && decision !== next)) return;
    setDeciding(true);
    setDecision(next);
    setFeedback(null);
    const signal = decisionAbort.current?.signal;
    try {
      const result = await client.request(next.request, signal);
      setDecision(null);
      settle(result, next);
    } catch {
      // Not confirmed: it stays as the decision, which `notice` offers to repeat.
    } finally {
      if (!signal?.aborted) setDeciding(false);
    }
  }
  const mutate: MutateV1 = (request) => void decide({ request, item: opened?.item ?? null });
  // The phone's back button returns from a student to the list (or reopens the one seen before).
  useHistoryStepV1(
    'reconciliation-item',
    { item: opened ? itemKeyV1(opened.item) : null },
    (restored) => {
      if (locked || !allowDraftNavigationV1()) return false;
      const item = list?.items.find((row) => itemKeyV1(row) === restored.item);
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
  // The row that was open takes the focus back. The browser, which goes back one step along, then
  // puts the page where that step left it: the row is brought to sight again before it is seen.
  useEffect(() => {
    if (opened || !returnFocus.current) return undefined;
    const row = document.getElementById(rowIdV1(returnFocus.current));
    returnFocus.current = null;
    focusVisibleV1(row);
    const show = () => requestAnimationFrame(() => row?.scrollIntoView?.({ block: 'nearest' }));
    show();
    window.addEventListener('popstate', show, { once: true });
    return () => window.removeEventListener('popstate', show);
  }, [opened]);
  const catalogFailed = (
    <ImportNoticeV1
      tone="warning"
      actions={
        <Button
          size="sm"
          variant="tertiary"
          onPress={() => {
            setCatalog(null);
            setCatalogAttempt((value) => value + 1);
          }}
        >
          Tentar novamente
        </Button>
      }
    >
      Ligações de turmas indisponíveis.
    </ImportNoticeV1>
  );
  function openedContent({ item, detail, prepared }: OpenedV1) {
    if (prepared)
      return (
        <PreparedReportV1
          key={prepared.batchId}
          client={client}
          year={year}
          prepared={prepared}
          decision={waitingBatch === null}
          onCommitted={decided}
          onStale={stale}
        />
      );
    if (detail)
      return (
        <ReconciliationDetailV1
          year={year}
          detail={detail}
          selected={item}
          canWrite={canWrite}
          busy={locked}
          mutate={mutate}
        />
      );
    if (waitingBatch === null || !catalog || !list) return <DeskLinesSkeletonV1 lines={3} />;
    if (catalog === 'failed') return catalogFailed;
    return (
      <PendingBatchV1
        key={waitingBatch}
        year={year}
        batchId={waitingBatch}
        catalog={catalog}
        context={list.context}
        canWrite={canWrite}
        busy={locked}
        mutate={mutate}
      />
    );
  }
  function openedRow(current: OpenedV1) {
    const { item, detail } = current;
    const { tone, text } = itemStateV1(item, year);
    return (
      <>
        <section className="desk-card" aria-labelledby={titleId} aria-busy={working || undefined}>
          <ReadingTraceV1 active={working} share={null} />
          <header className="desk-card__head reconciliation-head">
            <Button
              isIconOnly
              size="sm"
              variant="tertiary"
              aria-label="Voltar aos alunos"
              isDisabled={locked}
              onPress={back}
            >
              <ArrowLeft size={16} aria-hidden="true" />
            </Button>
            <h3 key={itemKeyV1(item)} id={titleId} ref={focusVisibleV1} tabIndex={-1}>
              {item.name}
            </h3>
            <DeskValueV1 tone={tone}>{text}</DeskValueV1>
            <p className="desk-card__note">{item.classLabel ?? 'Sem turma'}</p>
            {item.kind === 'person' && !reportIsRoster && item.relationName !== item.name ? (
              <p className="desk-card__note">Relação: {item.relationName}</p>
            ) : null}
            {item.kind === 'person' && canWrite && detail?.removable ? (
              <div className="desk-card__actions">
                <RemoveStudentV1
                  name={item.name}
                  disabled={locked}
                  onConfirm={() =>
                    mutate({
                      ...reconciliationMutationV1(year, detail.context),
                      operation: 'remove-student',
                      studentUid: item.studentUid,
                    })
                  }
                />
              </div>
            ) : null}
          </header>
          {openedContent(current)}
        </section>
        {detail && detail.history.length > 0 ? (
          <FoldedCardV1 icon={History} title="Histórico de decisões" count={detail.history.length}>
            <ul className="reconciliation-history">
              {detail.history.map((entry) => (
                <li key={entry.id} title={`${entry.action}: ${entry.reason}`}>
                  <time dateTime={entry.at}>{schoolShortDateTimeTextV1(entry.at)}</time>
                  <span>{historyEntryLabelV1(entry, year)}</span>
                </li>
              ))}
            </ul>
          </FoldedCardV1>
        ) : null}
        {/* The same way back, where the thumb is on a phone. */}
        <Button
          isIconOnly
          variant="secondary"
          className="reconciliation-thumb"
          aria-label="Voltar à lista de alunos"
          isDisabled={locked}
          onPress={back}
        >
          <ArrowLeft size={18} aria-hidden="true" />
        </Button>
      </>
    );
  }
  function classLinks() {
    if (!listed || !canWrite || !catalog) return null;
    if (catalog === 'failed') return catalogFailed;
    return (
      <ClassLinksV1
        year={year}
        catalog={catalog}
        context={list?.context ?? catalog.context}
        busy={locked}
        mutate={mutate}
      />
    );
  }
  return (
    <section className="reconciliation" aria-label="Conciliação">
      <DeskV1
        panel={
          <DeskPanelV1
            icon={Users}
            title="Conciliação"
            note={`${about} · ${year}`}
            action={
              <Button
                isIconOnly
                size="sm"
                variant="tertiary"
                aria-label="Atualizar"
                isDisabled={deciding}
                onPress={reload}
              >
                <RefreshCw size={15} aria-hidden="true" />
              </Button>
            }
          >
            {canWrite ? null : (
              <Chip size="sm" variant="soft">
                Somente leitura
              </Chip>
            )}
            <SearchV1 disabled={locked} onSearch={setQuery} />
            {children}
            <NameSourceV1
              year={year}
              context={list?.context}
              failed={readError !== ''}
              disabled={locked || !canWrite}
              mutate={mutate}
            />
          </DeskPanelV1>
        }
        under={
          // The last card of the page: it comes when what stands over it is there, and stays put.
          <div className="contents" hidden={!listed || !(catalog || reportIsRoster)}>
            <AutomaticReportPanelV1 client={client} year={year} refresh={refresh} />
          </div>
        }
      >
        {working ? <output className="sr-only">Carregando…</output> : null}
        {notice ? (
          <FeedbackV1
            key={notice.text}
            {...notice}
            waiting={working}
            repeat={unconfirmed ? () => void decide(decision) : null}
          />
        ) : null}
        {opened ? openedRow(opened) : null}
        {/* Kept as it was while a row is open: going back shows it at once. */}
        <div className="contents" hidden={opened !== null}>
          <PendingRowsV1
            year={year}
            list={list}
            reading={reading}
            deciding={deciding}
            error={readError}
            open={(item) => void open(item)}
            readMore={readMore}
            readAgain={reload}
          />
          {classLinks()}
        </div>
      </DeskV1>
    </section>
  );
}

interface PendingConfirmationV1 {
  readonly source: SourceV1;
  readonly uid: string;
  readonly action: DecisionActionV1;
}

const smecelOnlyRequestV1 = (
  year: number,
  detail: DetailV1,
  source: SourceV1,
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
  source: SourceV1;
  busy: boolean;
  mutate: MutateV1;
}>) {
  if (selected.kind !== 'external' || selected.sourceId !== source.id) return null;
  const marked = selected.reason === 'smecel_only';
  return (
    <div className="person-record__actions">
      <Button
        size="sm"
        variant="tertiary"
        isDisabled={busy}
        onPress={() => mutate(smecelOnlyRequestV1(year, detail, source, !marked))}
      >
        {marked ? 'Voltar a pendente' : 'Somente no Smecel'}
      </Button>
      <p>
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
  source: SourceV1;
  busy: boolean;
  choice: string;
  onChoice: (studentUid: string) => void;
  onConfirm: (confirmation: PendingConfirmationV1, trigger: Element) => void;
  mutate: MutateV1;
}>) {
  const linkedUid = source.studentUid;
  const choiceDescriptionId = useId();
  if (source.smecelOnly)
    return (
      <div className="person-record__actions">
        <Button
          size="sm"
          variant="secondary"
          isDisabled={busy}
          onPress={() => mutate(smecelOnlyRequestV1(year, detail, source, false))}
        >
          <UserRoundCheck size={14} aria-hidden="true" />
          Estuda aqui
        </Button>
      </div>
    );
  if (!linkedUid) {
    const candidate = detail.candidates.find((item) => item.studentUid === choice);
    return (
      <>
        <select
          className="import-select import-select--wide"
          aria-label={`Aluno da Relação para ${source.name}`}
          aria-describedby={candidate ? choiceDescriptionId : undefined}
          value={choice}
          disabled={busy}
          onChange={(event) => onChoice(event.target.value)}
        >
          <option value="">Escolha o aluno da Relação</option>
          {detail.candidates.map((item) => (
            <option key={item.studentUid} value={item.studentUid}>
              {item.name} — {item.classLabel}
            </option>
          ))}
        </select>
        {candidate ? (
          <p id={choiceDescriptionId} className="break-words" aria-live="polite">
            {candidate.name} - {candidate.classLabel}
            <NameMarkV1 name={candidate.name} than={source.name} />
          </p>
        ) : null}
        <div className="person-record__actions">
          {(['associate', 'reject', 'release'] as const).map((action) => (
            <Button
              key={action}
              size="sm"
              variant={action === 'associate' ? 'primary' : 'tertiary'}
              isDisabled={busy || !choice}
              onPress={(event) => onConfirm({ source, uid: choice, action }, event.target)}
            >
              {actionLabelV1[action]}
            </Button>
          ))}
        </div>
        <SmecelOnlyV1
          year={year}
          detail={detail}
          selected={selected}
          source={source}
          busy={busy}
          mutate={mutate}
        />
      </>
    );
  }
  const canSelectData =
    selected.kind === 'person' &&
    (source.observationId !== detail.selectedObservationId ||
      selected.reconciliation === 'pending' ||
      selected.reconciliation === 'review-required');
  return (
    <div className="person-record__actions">
      {source.reviewRequired ? (
        <Button
          size="sm"
          isDisabled={busy}
          onPress={(event) =>
            onConfirm({ source, uid: linkedUid, action: 'confirm' }, event.target)
          }
        >
          <Check size={14} aria-hidden="true" />
          Confirmar vínculo
        </Button>
      ) : null}
      {canSelectData && selected.kind === 'person' ? (
        <Button
          size="sm"
          variant="secondary"
          isDisabled={busy || source.reviewRequired}
          onPress={() =>
            mutate({
              ...reconciliationMutationV1(year, detail.context),
              operation: 'select-observation',
              studentUid: selected.studentUid,
              observationId: source.observationId,
            })
          }
        >
          <UserRoundCheck size={14} aria-hidden="true" />
          Usar estes dados
        </Button>
      ) : null}
      <Button
        size="sm"
        variant="tertiary"
        isDisabled={busy}
        onPress={(event) => onConfirm({ source, uid: linkedUid, action: 'separate' }, event.target)}
      >
        <Unlink size={14} aria-hidden="true" />
        Separar
      </Button>
      {isReportYearV1(year) ? (
        <Button
          size="sm"
          variant="tertiary"
          isDisabled={busy}
          onPress={(event) =>
            onConfirm({ source, uid: linkedUid, action: 'smecel-only' }, event.target)
          }
        >
          <UserRoundX size={14} aria-hidden="true" />
          Não estuda aqui
        </Button>
      ) : null}
    </div>
  );
}

/** What a record of the Smecel is compared with: among those of one student, the data in use; and
 * the student's name in the Relação. */
function otherRecordV1(
  year: number,
  detail: DetailV1,
  selected: ReconciliationListItemV1,
  source: SourceV1,
): OtherRecordV1 {
  const inUse =
    detail.sources.find((item) => item.observationId === detail.selectedObservationId) ??
    detail.sources[0];
  const other: OtherRecordV1 = inUse && inUse !== source ? inUse : {};
  return selected.kind === 'person' && !isReportYearV1(year)
    ? { ...other, name: selected.relationName }
    : other;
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
  function ask(confirmation: PendingConfirmationV1, trigger: Element) {
    confirmationTrigger.current = trigger instanceof HTMLElement ? trigger : null;
    setConfirm(confirmation);
  }
  function cancelConfirmation() {
    setConfirm(null);
    focusVisibleV1(confirmationTrigger.current);
  }
  function decide({ source, uid, action }: PendingConfirmationV1) {
    setConfirm(null);
    mutate(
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
  const candidate = (uid?: string | null) =>
    detail.candidates.find((item) => item.studentUid === uid);
  const person = candidate(confirm?.uid);
  const classLoss = reportIsRoster && confirm ? classLossV1[confirm.action] : undefined;
  if (detail.sources.length === 0)
    return <DeskEmptyV1 icon={FileX2}>Sem registro Smecel.</DeskEmptyV1>;
  return (
    <>
      <div className="person-records">
        <h4 className="desk-group__label">No Smecel</h4>
        {detail.sources.map((source) => {
          const linked = selected.kind === 'external' ? candidate(source.studentUid) : undefined;
          const compared = reportIsRoster && !source.studentUid && !source.smecelOnly;
          return (
            <Fragment key={source.id}>
              <PersonRecordV1
                person={source}
                than={otherRecordV1(year, detail, selected, source)}
                tone="accent"
                note={
                  detail.sources.length > 1 &&
                  source.observationId === detail.selectedObservationId ? (
                    <DeskValueV1 tone="success">Dados em uso</DeskValueV1>
                  ) : null
                }
              >
                {linked ? (
                  <p>
                    Vinculado a {linked.name} — {linked.classLabel}
                    <NameMarkV1 name={linked.name} than={source.name} />
                  </p>
                ) : null}
                {canWrite && !compared ? (
                  <SourceActionsV1
                    year={year}
                    detail={detail}
                    selected={selected}
                    source={source}
                    busy={busy}
                    choice={chosen[source.id] ?? ''}
                    onChoice={(uid) => setChosen((previous) => ({ ...previous, [source.id]: uid }))}
                    onConfirm={ask}
                    mutate={mutate}
                  />
                ) : null}
              </PersonRecordV1>
              {canWrite && compared ? (
                <ReportCandidatesV1
                  row={source}
                  candidates={detail.candidates}
                  busy={busy}
                  onLink={(uid, trigger) => ask({ source, uid, action: 'associate' }, trigger)}
                  onNewStudent={() =>
                    mutate({
                      ...reconciliationMutationV1(year, detail.context),
                      operation: 'new-student',
                      sourceId: source.id,
                    })
                  }
                  onNotStudying={() => mutate(smecelOnlyRequestV1(year, detail, source, true))}
                />
              ) : null}
            </Fragment>
          );
        })}
      </div>
      {confirm ? (
        <div // NOSONAR an alert dialog closes with Escape (WAI-ARIA dialog pattern)
          ref={focusVisibleV1}
          tabIndex={-1}
          role="alertdialog"
          aria-modal="false"
          aria-labelledby="reconciliation-confirm-title"
          className="reconciliation-confirm"
          data-tone={classLoss ? 'warning' : 'accent'}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && !busy) {
              event.preventDefault();
              event.stopPropagation();
              cancelConfirmation();
            }
          }}
        >
          <div>
            <h4 id="reconciliation-confirm-title">Confirmar {confirmNounV1[confirm.action]}?</h4>
            <p>
              {confirm.source.name} — {confirm.source.classLabel}
            </p>
            {person ? (
              <p>
                com {person.name} — {person.classLabel}
              </p>
            ) : null}
            {classLoss ? <p>{classLoss}</p> : null}
          </div>
          <div className="person-record__actions">
            <Button size="sm" isDisabled={busy} onPress={() => decide(confirm)}>
              Confirmar
            </Button>
            <Button size="sm" variant="tertiary" isDisabled={busy} onPress={cancelConfirmation}>
              Cancelar
            </Button>
          </div>
        </div>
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
  const disabled = !canWrite || busy || !context.relationAvailable;
  return (
    <>
      <p className="desk-card__note">Aguardando confirmação das turmas.</p>
      <ReportClassLinksV1
        label="Turmas do relatório"
        classes={catalog.classes}
        disabled={disabled}
        lines={links.map((link, index) => ({
          id: String(index),
          label: link.classLabel,
          classId: link.gradebookClassId,
        }))}
        onChange={(id, gradebookClassId) =>
          setLinks((previous) =>
            previous.map((item, index) =>
              String(index) === id ? { ...item, gradebookClassId } : item,
            ),
          )
        }
      />
      <div className="import-form__end">
        <Button
          size="sm"
          isDisabled={disabled || !links.some((item) => item.gradebookClassId !== null)}
          onPress={() =>
            mutate({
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
    </>
  );
}

function classLinkStateV1(changed: boolean, reviewRequired: boolean): StateV1 | undefined {
  if (changed) return { tone: 'accent', text: 'Ligação não salva' };
  return reviewRequired ? statusV1.source_review : undefined;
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
  const [edits, setEdits] = useState<Record<string, number | null>>({});
  const activeClasses = catalog.reportClasses.filter((item) => !item.id.startsWith('pending:'));
  if (!activeClasses.length) return null;
  const toReview = activeClasses.filter((item) => item.reviewRequired).length;
  return (
    <FoldedCardV1
      icon={Link2}
      title="Ligações de turmas"
      count={activeClasses.length}
      note={
        toReview > 0 ? <DeskValueV1 tone="warning">{toReview} para conferir</DeskValueV1> : null
      }
    >
      <ReportClassLinksV1
        label="Ligações de turmas"
        classes={catalog.classes}
        disabled={busy}
        lines={activeClasses.map((source) => {
          const { [source.id]: classId = source.classId } = edits;
          const changed = classId !== source.classId;
          return {
            id: source.id,
            label: source.label,
            classId,
            state: classLinkStateV1(changed, source.reviewRequired),
            action: (
              <Button
                size="sm"
                className={changed ? undefined : 'invisible'}
                isDisabled={busy || !changed}
                onPress={() =>
                  mutate({
                    ...reconciliationMutationV1(year, context),
                    operation: 'class-link',
                    reportClassId: source.id,
                    gradebookClassId: classId,
                  })
                }
              >
                Salvar ligação
              </Button>
            ),
          };
        })}
        onChange={(id, classId) => setEdits((previous) => ({ ...previous, [id]: classId }))}
      />
    </FoldedCardV1>
  );
}
