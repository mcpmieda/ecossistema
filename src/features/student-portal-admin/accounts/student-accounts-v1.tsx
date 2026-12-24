import {
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from 'react';
import { createPortal, flushSync } from 'react-dom';
import { Button, Checkbox, SearchField, Table } from '@heroui/react';
import { Tooltip } from '../../../shared/ui/tap-tooltip-v1';
import { ArrowDownAZ, Clock, QrCode, SearchX, Star, UsersRound, X } from 'lucide-react';
import {
  sealLabelV1,
  useSealCountsV1,
  useSealCountsCacheV1,
  type SealCountsV1,
  type SealCountsCacheV1,
  type SealReadStateV1,
} from './brilliant-seals-v1';
import type { ScopeV1 } from '../../../../shared/student-portal-contracts/core-v1';
import {
  type AdminAccountReadV2,
  type AdminReadQueryV2,
  ADMIN_ACCOUNTS_PAGE_SIZE_V2,
} from '../../../../shared/student-portal-contracts/admin-read-v2';

import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { settingsScopeKeyV1 } from '../settings/settings-values-v1';
import type { PortalAdminReadClientV2 } from './accounts-client-v2';
import { AccountDetailV1, type AccountDetailPropsV1 } from './account-detail-v1';
import { StudentBulkV1 } from './student-bulk-v1';
import type { BulkInterruptedV1 } from './student-bulk-controller-v1';
import { allowDraftNavigationV1 } from '../../../shared/forms/draft-navigation-v1';
import { useHistoryStepV1 } from '../../../shared/ui/history-step-v1';
import { useContinuousReadV1, ContinuousEndV1 } from '../shared/continuous-read-v1';
import { AccountsErrorV1 } from './accounts-presentation-v1';
import {
  accountCredentialPreparableV1,
  accountPageMatchesV1,
  lastAuthenticationLabelV1,
  selectedCountLabelV1,
} from './accounts-values-v1';
import { QrBatchToolsV1 } from '../credentials/qr-batch-tools-v1';
import { primePhotoMemoryV1 } from '../../student-photos/photo-memory-v1';
import { StudentAvatarV1, studentAvatarPhotoV1 } from '../shared/student-avatar-v1';
import { PortalPanelV1, usePanelScopeV1 } from '../shared/panel-scope-v1';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskEmptyV1,
  DeskGroupV1,
  DeskLinesSkeletonV1,
  DeskMoreV1,
  DeskPersonV1,
  DeskV1,
  DeskValueV1,
  type DeskChoiceItemV1,
} from '../../../shared/ui/desk-v1';
import { FilterTagsV1 } from '../../../shared/ui/filter-tags-v1';
import { LiveReadNoticeV1 } from '../../../shared/live-data/live-read-notice-v1';
import { useLiveRefreshScopeV1 } from '../../../shared/live-data/live-refresh-scope-v1';
import {
  panelHashAccountIdV1,
  readPanelFirstRowsV1,
  writePanelFirstRowsV1,
  writePanelHashParamsV1,
} from '../shared/panel-hash-v1';

import type { AccountsViewV1 } from '../overview/overview-dashboard-v1';
import {
  accountBlockOptionsV1,
  accountStateOptionsV1,
  accountStateV1,
  countAccountFiltersV1,
  matchesAccountFiltersV1,
} from './account-filters-v1';
import './student-accounts-v1.css';

interface StudentAccountsPropsV1 extends Pick<AccountDetailPropsV1, 'slots'> {
  reader: PortalAdminReadClientV2;
  client: PortalAdminClientV1;
  scope: ScopeV1;
  canWrite: boolean;
  identityKey: string;
  scopeLabel?: string;
  /** What the list opens filtered by. */
  view?: AccountsViewV1;
}
/** A class is a view of the school collection: changing class keeps what was already read. */
const readScopeV1 = (scope: ScopeV1): ScopeV1 =>
  scope.kind === 'class' ? { kind: 'school', academicYear: scope.academicYear } : scope;
/** The account's access right now, as the table says it. */
function AccessV1({ account }: Readonly<{ account: AdminAccountReadV2 }>) {
  if (account.blocked) return <DeskValueV1 tone="danger">Bloqueado</DeskValueV1>;
  if (account.access.state !== 'resolved') return <DeskValueV1>Indisponível</DeskValueV1>;
  return account.access.accessPermitted ? (
    <DeskValueV1 tone="success">Permitido</DeskValueV1>
  ) : (
    <DeskValueV1 tone="neutral">Fechado</DeskValueV1>
  );
}
/** What the account is now and, before the first access, what is missing for it. */
function standingV1(account: AdminAccountReadV2) {
  const { label } = accountStateV1(account);
  if (account.firstAccess.state === 'birth-missing') return `${label} · falta o ano de nascimento`;
  return account.state !== null && account.firstAccess.state === 'qr-missing'
    ? `${label} · falta emitir o QR`
    : label;
}

export function StudentAccountsV1(props: Readonly<StudentAccountsPropsV1>) {
  const authority = `${props.identityKey}:${props.canWrite}`;
  const [restorationAuthority, setRestorationAuthority] = useState<string | null>(authority);
  // Retire restoration before a new authority can mount a reader for the previous record.
  if (restorationAuthority !== null && restorationAuthority !== authority)
    setRestorationAuthority(null);
  const restoreAccountFromHash = restorationAuthority === authority;
  return (
    <AccountsBodyV1
      key={
        props.identityKey +
        ':' +
        settingsScopeKeyV1(readScopeV1(props.scope)) +
        ':' +
        props.canWrite
      }
      {...props}
      restoreAccountFromHash={restoreAccountFromHash}
    />
  );
}
/** Classificação da lista. */
type AccountOrderV1 = 'name' | 'seals' | 'last-access';
const ACCOUNT_ORDERS_V1 = [
  { id: 'name', label: 'Nome', icon: <ArrowDownAZ aria-hidden /> },
  { id: 'seals', label: 'Selos', icon: <Star aria-hidden /> },
  { id: 'last-access', label: 'Acesso', icon: <Clock aria-hidden /> },
] as const satisfies readonly DeskChoiceItemV1<AccountOrderV1>[];
type AccountsBodyPropsV1 = StudentAccountsPropsV1 & { restoreAccountFromHash: boolean };
const filterOfV1 = (id: string | undefined) => new Set(id ? [id] : []);
function AccountsBodyV1(props: AccountsBodyPropsV1) {
  const sealCache = useSealCountsCacheV1(props.reader);
  const [name, setName] = useState('');
  const [order, setOrder] = useState<AccountOrderV1>('name');
  const [states, setStates] = useState(() => filterOfV1(props.view?.state));
  const [blocks, setBlocks] = useState(() => filterOfV1(props.view?.block));
  // How many accounts each filter finds, once the whole list is read.
  const [counts, setCounts] = useState<ReturnType<typeof countAccountFiltersV1> | null>(null);
  const [toolsMount, setToolsMount] = useState<HTMLDivElement | null>(null);
  const [toolsOpen, setToolsOpen] = useState(false);
  const showTools = useCallback(() => {
    flushSync(() => setToolsOpen(true));
    toolsMount?.focus();
  }, [toolsMount]);
  // The controls answer the click at once; the list follows without blocking them.
  const listOrder = useDeferredValue(order);
  const listStates = useDeferredValue(states);
  const listBlocks = useDeferredValue(blocks);
  const listSearch = useDeferredValue(name.trim());
  // The class comes from the panel's tabs.
  const classId = props.scope.kind === 'class' ? props.scope.classId : null;
  const listClassId = useDeferredValue(classId);
  const listClassLabel = useDeferredValue(
    props.scope.kind === 'class' ? props.scopeLabel : undefined,
  );
  // One read brings the school; class, search, Situação and Bloqueio narrow what is already in
  // memory, so each of them answers without a request.
  const readKey = settingsScopeKeyV1(readScopeV1(props.scope));
  const readScope = useMemo(() => readScopeV1(props.scope), [readKey]);
  const query = useMemo<AdminReadQueryV2>(
    () => ({
      contractVersion: 2,
      operation: 'accounts-read',
      scope: readScope,
      page: { limit: ADMIN_ACCOUNTS_PAGE_SIZE_V2 },
    }),
    [readScope],
  );
  const { academicYear } = props.scope;
  return (
    <DeskV1
      panel={
        <PortalPanelV1
          icon={UsersRound}
          title="Alunos"
          academicYear={academicYear}
          classes
          lead={
            <SearchField
              aria-label="Buscar aluno"
              value={name}
              onChange={(value) => {
                if (allowDraftNavigationV1()) setName(value);
              }}
            >
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input maxLength={200} placeholder="Buscar aluno" />
                <SearchField.ClearButton aria-label="Limpar busca" />
              </SearchField.Group>
            </SearchField>
          }
        >
          <DeskMoreV1
            label={classId === null ? 'Filtros e ordem' : 'Filtros, QR e ações'}
            active={states.size + blocks.size}
            open={toolsOpen}
            onOpenChange={setToolsOpen}
          >
            <DeskGroupV1 columns={1}>
              <FilterTagsV1
                label="Situação"
                selected={states}
                onChange={(value) => {
                  if (allowDraftNavigationV1()) setStates(value);
                }}
                options={accountStateOptionsV1(counts)}
              />
              <FilterTagsV1
                label="Bloqueio"
                selected={blocks}
                onChange={(value) => {
                  if (allowDraftNavigationV1()) setBlocks(value);
                }}
                options={accountBlockOptionsV1(counts)}
              />
            </DeskGroupV1>
            <DeskGroupV1 label="Classificar por" columns={3}>
              <DeskChoiceV1
                label="Classificar por"
                items={ACCOUNT_ORDERS_V1}
                value={order}
                onChange={setOrder}
              />
            </DeskGroupV1>
            {classId === null ? null : (
              <div ref={setToolsMount} className="pa-account-tools" tabIndex={-1} />
            )}
          </DeskMoreV1>
        </PortalPanelV1>
      }
    >
      <AccountsResultsV1
        key={JSON.stringify(query)}
        {...props}
        query={query}
        sealCache={sealCache}
        order={listOrder}
        states={listStates}
        blocks={listBlocks}
        search={listSearch}
        classId={listClassId}
        toolsMount={toolsMount}
        onTools={showTools}
        onCounts={setCounts}
        listLabel={
          listClassLabel ?? props.scopeLabel ?? (listClassId === null ? 'Escola' : 'Turma')
        }
      />
    </DeskV1>
  );
}
function orderAccountsV1<
  T extends { accountId: string; name: string; lastAuthenticationAt: string | null },
>(items: readonly T[], order: AccountOrderV1, seals: SealCountsV1 | null): T[] {
  if (order === 'name') return [...items];
  const byName = (left: T, right: T) => left.name.localeCompare(right.name, 'pt-BR');
  if (order === 'last-access')
    return [...items].sort(
      (left, right) =>
        (right.lastAuthenticationAt ?? '').localeCompare(left.lastAuthenticationAt ?? '') ||
        byName(left, right),
    );
  if (!seals) return [...items];
  return [...items].sort(
    (left, right) =>
      (seals.get(right.accountId) ?? -1) - (seals.get(left.accountId) ?? -1) || byName(left, right),
  );
}
function SealCountV1({ count }: Readonly<{ count: number | null | undefined }>) {
  if (count === undefined || count === null) return null;
  return (
    <span className="pa-seal-count" role="img" aria-label={sealLabelV1(count)}>
      <Star size={12} fill="currentColor" aria-hidden="true" />
      {count}
    </span>
  );
}
type AccountRowV1 = AdminAccountReadV2 & { seals: number | null | undefined };
/** Rows on screen grow with the scroll: every row mounted is paid again on each sort, filter,
 * selection and re-read. Without an observer nothing would ask for more, so all rows mount. */
const ROW_WINDOW_V1 = 60;
const rowWindowV1 = () =>
  typeof IntersectionObserver === 'undefined' ? ADMIN_ACCOUNTS_PAGE_SIZE_V2 : ROW_WINDOW_V1;
/** An account whose content did not change keeps its row object across re-reads, filters and
 * sorting: React Aria re-renders only the rows that are new or different. */
function useStableRowsV1() {
  const saved = useRef(
    new Map<
      string,
      {
        account: AdminAccountReadV2;
        content: string;
        seals: AccountRowV1['seals'];
        row: AccountRowV1;
      }
    >(),
  );
  return useCallback((account: AdminAccountReadV2, seals: AccountRowV1['seals']) => {
    const previous = saved.current.get(account.accountId);
    if (previous?.account === account && previous.seals === seals) return previous.row;
    const content = JSON.stringify(account);
    const row =
      previous?.content === content && previous.seals === seals
        ? previous.row
        : { ...account, seals };
    saved.current.set(account.accountId, { account, content, seals, row });
    return row;
  }, []);
}
const NO_SELECTION_V1: Set<string> = new Set();
/** Accents and case do not separate what the operator types from the official name. */
const foldNameV1 = (value: string) =>
  value
    .normalize('NFD')
    .replaceAll(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR');
/** The accounts a view shows, before ordering: one rule for the list and for what it asks ahead. */
function narrowAccountsV1<T extends AdminAccountReadV2>(
  items: readonly T[],
  view: { search: string; states: ReadonlySet<string>; blocks: ReadonlySet<string> },
): T[] {
  const search = foldNameV1(view.search);
  return items.filter(
    (item) =>
      matchesAccountFiltersV1(item, view.states, view.blocks) &&
      (!search || foldNameV1(item.name).includes(search)),
  );
}
const inClassV1 = <T extends AdminAccountReadV2>(items: readonly T[], classId: number | null) =>
  classId === null ? [...items] : items.filter((item) => item.classId === classId);

/** The view a reload brings back: plain alphabetical order, no filter, the address's scope. */
function restorableViewV1(view: {
  order: AccountOrderV1;
  search: string;
  states: ReadonlySet<string>;
  blocks: ReadonlySet<string>;
  classId: number | null;
  scope: ScopeV1;
}) {
  return (
    view.order === 'name' &&
    view.search === '' &&
    view.states.size === 0 &&
    view.blocks.size === 0 &&
    (view.classId === null || view.scope.kind === 'class')
  );
}

function sealErrorV1(seals: SealReadStateV1) {
  if (seals.state === 'error') return seals.error;
  if (seals.state === 'ready') return seals.refreshError;
  return undefined;
}

/** What is still on its way for the list on screen. */
function listNoteV1(
  current: { nextCursor: string | null } | null,
  order: AccountOrderV1,
  sealsState: SealReadStateV1['state'],
) {
  if (!current) return null;
  if (current.nextCursor) return 'Lista em carregamento';
  return order === 'seals' && sealsState === 'loading' ? 'Contando selos' : null;
}

function liveReadFailedV1(
  refreshError: unknown,
  order: AccountOrderV1,
  sealError: PortalClientErrorV1 | undefined,
) {
  return Boolean(refreshError || (order === 'seals' && sealError));
}

/** A selection that belongs to one view: another view shows none, and the old keys are
 * discarded so returning to that view cannot restore a previous selection. A tick that loses
 * eligibility leaves it; when none is left, `lapsed` asks for a new selection, never the whole
 * list. */
function useOwnedSelectionV1(owner: string, eligible: ReadonlySet<string>) {
  const [selection, setSelection] = useState({ owner: '', keys: NO_SELECTION_V1, lapsed: false });
  const mine = selection.owner === owner;
  if (!mine && (selection.keys.size > 0 || selection.lapsed))
    setSelection({ owner, keys: NO_SELECTION_V1, lapsed: false });
  else if (mine && [...selection.keys].some((id) => !eligible.has(id))) {
    const keys = new Set([...selection.keys].filter((id) => eligible.has(id)));
    setSelection({ owner, keys, lapsed: keys.size === 0 });
  }
  return {
    selected: mine ? selection.keys : NO_SELECTION_V1,
    lapsed: mine && selection.lapsed,
    setSelected: useCallback(
      (keys: Set<string>) => setSelection({ owner, keys, lapsed: false }),
      [owner],
    ),
  };
}

/** Seals are counted only to order by them, once the accounts are listed. */
function sealTargetV1(order: AccountOrderV1, listed: boolean, accountIds: readonly string[]) {
  return order === 'seals' && listed && accountIds.length ? { accountIds } : null;
}

function readySealCountsV1(seals: SealReadStateV1) {
  return seals.state === 'ready' ? seals.counts : null;
}

/** The first read in progress, or why the list cannot be shown. */
function AccountsReadNoticesV1({
  readState,
  authorizationError,
  canReload,
  onReload,
}: Readonly<{
  readState:
    { state: 'error'; error: PortalClientErrorV1 } | { state: 'idle' | 'loading' | 'ready' };
  authorizationError: PortalClientErrorV1 | null;
  canReload: boolean;
  onReload: () => void;
}>) {
  if (authorizationError || readState.state === 'error')
    return (
      <AccountsErrorV1
        error={accountsErrorV1(authorizationError, readState)}
        canReload={canReload}
        onReload={onReload}
      />
    );
  if (readState.state === 'ready') return null;
  return (
    <>
      <output className="sr-only">Consultando contas…</output>
      <DeskLinesSkeletonV1 lines={12} />
    </>
  );
}

function accountsErrorV1(
  authorizationError: PortalClientErrorV1 | null,
  state: { state: 'error'; error: PortalClientErrorV1 } | { state: 'idle' | 'loading' | 'ready' },
) {
  return (
    authorizationError ??
    (state.state === 'error' ? state.error : new PortalClientErrorV1('forbidden'))
  );
}

/** Only accounts that can get a QR enter the selection ("all" means all of those). */
function qrSelectionV1(keys: 'all' | Iterable<unknown>, eligible: ReadonlySet<string>) {
  return new Set(
    keys === 'all' ? eligible : [...keys].map(String).filter((id) => eligible.has(id)),
  );
}

/** Focus returns to the row that opened the record, or to the list when that row is gone. */
function focusBackV1(trigger: HTMLElement | null, list: HTMLElement | null) {
  (trigger?.isConnected ? trigger : list)?.focus();
}

type AccountRowContextV1 = {
  /** The class's name in the list; null where the list is of one class and has the ticks. */
  classNameOf: ((account: AdminAccountReadV2) => string) | null;
  open: (accountId: string, trigger: HTMLElement | null) => void;
};

/** One account in the table; a class has the selection cell in place of its own name. */
function accountRowV1(account: AccountRowV1, row: AccountRowContextV1) {
  return (
    <Table.Row
      id={account.accountId}
      key={account.accountId}
      className="desk-line"
      data-tone={account.blocked ? 'danger' : accountStateV1(account).tone}
    >
      {row.classNameOf === null ? (
        <Table.Cell>
          <Checkbox slot="selection" aria-label="Selecionar para QR">
            <Checkbox.Content>
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
            </Checkbox.Content>
          </Checkbox>
        </Table.Cell>
      ) : null}
      <Table.Cell className="desk-line__lead">
        <div className="pa-account-lead">
          <Button
            variant="ghost"
            size="sm"
            className="desk-open"
            aria-label={'Abrir ficha de ' + (account.name || 'conta sem nome')}
            onPress={(event) => row.open(account.accountId, event.target as HTMLElement)}
          >
            <DeskPersonV1
              photo={
                <StudentAvatarV1 academicYear={account.link.academicYear} id={account.accountId} />
              }
              name={account.name || 'Nome indisponível'}
              note={standingV1(account)}
            />
          </Button>
          <SealCountV1 count={account.seals} />
        </div>
      </Table.Cell>
      {row.classNameOf ? <Table.Cell>{row.classNameOf(account)}</Table.Cell> : null}
      <Table.Cell>
        <AccessV1 account={account} />
      </Table.Cell>
      <Table.Cell className="desk-extra">
        {account.lastAuthenticationAt === null ? (
          <span className="text-muted">—</span>
        ) : (
          lastAuthenticationLabelV1(account.lastAuthenticationAt)
        )}
      </Table.Cell>
      <Table.Cell className="desk-extra">
        <DeskValueV1 tone={account.validSessionCount > 0 ? 'accent' : undefined}>
          {account.validSessionCount}
        </DeskValueV1>
      </Table.Cell>
    </Table.Row>
  );
}

/** The record open in a history step, or none. */
function studentStepV1(value: unknown): { aluno: string | null } | null {
  if (value === null || typeof value !== 'object') return null;
  const aluno = (value as { aluno?: unknown }).aluno;
  return { aluno: typeof aluno === 'string' && /^[0-9a-f-]{36}$/u.test(aluno) ? aluno : null };
}

/** A bulk operation cut short by the end of the session: how far it went. */
function BulkInterruptedNoticeV1({ interrupted }: Readonly<{ interrupted: BulkInterruptedV1 }>) {
  const { written, targets } = interrupted;
  return (
    <p role="alert">
      A sessão terminou durante a operação em massa:{' '}
      {written === 1
        ? `1 de ${targets} contas já foi alterada.`
        : `${written} de ${targets} contas já foram alteradas.`}
    </p>
  );
}

/** The data of a finished read, or none. */
function readyDataV1<T>(state: { state: string; data?: T }): T | null {
  return state.state === 'ready' ? (state.data ?? null) : null;
}

/** What narrows the list (class, search, situations, blocks), as one key. */
function narrowedKeyV1(view: {
  classId: number | null;
  search: string;
  states: Set<string>;
  blocks: Set<string>;
}): string {
  return [view.classId ?? '', view.search, ...view.states, '', ...view.blocks].join('|');
}

/**
 * The seal counts of the listed accounts. While the same accounts' seals are read again (a
 * record closed, the memory expired), the ranking keeps their last counts instead of falling
 * back to A–Z.
 */
function useRankingSealsV1(
  seals: SealReadStateV1,
  active: boolean,
  sealAccountIds: readonly string[],
): { counts: SealCountsV1 | null; forget: () => void } {
  const lastSealCounts = useRef<{ accountIds: readonly string[]; counts: SealCountsV1 } | null>(
    null,
  );
  // A write or a new session makes the kept counts stale: the next read starts from nothing.
  const forget = useCallback(() => {
    lastSealCounts.current = null;
  }, []);
  if (seals.state === 'ready' && active)
    lastSealCounts.current = { accountIds: sealAccountIds, counts: seals.counts };
  const ready = readySealCountsV1(seals);
  if (ready) return { counts: ready, forget };
  const kept = lastSealCounts.current;
  const counts =
    seals.state === 'loading' && kept?.accountIds === sealAccountIds ? kept.counts : null;
  return { counts, forget };
}

/** Asks for the avatars before the rows mount, so both appear together. */
function primeAvatarPhotosV1(academicYear: number, accountIds: readonly string[]) {
  try {
    primePhotoMemoryV1(
      accountIds.map((accountId) => studentAvatarPhotoV1(academicYear, accountId)),
    );
  } catch {
    /* Photos are optional; the rows ask when they mount. */
  }
}

/** Whether more rows can be shown and whether the next ones are still on their way. */
function rowWindowStateV1(
  ordered: number,
  limit: number,
  read: { readonly more: boolean; readonly refreshing: boolean },
  active: boolean,
) {
  return {
    moreRows: active && (ordered > limit || read.more),
    loadingRows: ordered <= limit && read.refreshing,
  };
}

/** The class a class view is about, for its QR tools. */
function classScopeOfV1(scope: ScopeV1): Extract<ScopeV1, { kind: 'class' }> | null {
  return scope.kind === 'class' ? scope : null;
}

/** One page of accounts; the first page also asks for the photos of the rows about to show. */
async function readAccountsPageV1(
  reader: AccountsBodyPropsV1['reader'],
  query: AdminReadQueryV2,
  cursor: string | undefined,
  signal: AbortSignal,
  onFirstPage: (items: readonly AdminAccountReadV2[]) => void,
) {
  const result = await reader.query(
    { ...query, page: { limit: ADMIN_ACCOUNTS_PAGE_SIZE_V2, ...(cursor ? { cursor } : {}) } },
    signal,
  );
  if (result.state !== 'accounts-read') throw new PortalClientErrorV1('invalid-response');
  const page = accountPageMatchesV1(result, query.scope);
  if (!cursor && !signal.aborted) onFirstPage(page.items);
  return page;
}

/** The class chosen in the school list is a view of the same collection, with its own tools. */
function resultsScopeV1(scope: ScopeV1, classId: number | null): ScopeV1 {
  return scope.kind === 'school' && classId !== null
    ? { kind: 'class', academicYear: scope.academicYear, classId }
    : scope;
}

/** The table or, in its place, why there is nothing to list. */
function AccountsListV1({
  rows,
  complete,
  table,
  end,
  control,
}: Readonly<{
  /** Null while nothing was read. */
  rows: number | null;
  /** Nothing more to read: an empty list is an answer. */
  complete: boolean;
  table: ReactNode;
  end: ReactNode;
  control: Ref<HTMLDivElement>;
}>) {
  return (
    <div className="pa-accounts" tabIndex={-1} ref={control}>
      {rows === 0 && complete ? (
        <DeskEmptyV1 icon={SearchX}>
          <output className="contents">Nenhum aluno encontrado.</output>
        </DeskEmptyV1>
      ) : null}
      {rows === 0 ? end : null}
      {rows ? table : null}
    </div>
  );
}

/** The ticked students over the list, where the operations are folded away from it. */
function MarkedBarV1({
  count,
  onTools,
  onClear,
}: Readonly<{ count: number; onTools: () => void; onClear: () => void }>) {
  if (count === 0) return null;
  return (
    <div className="desk-float pa-accounts-marked">
      <strong>{selectedCountLabelV1(count)}</strong>
      <Button size="sm" onPress={onTools}>
        <QrCode size={15} aria-hidden />
        QR e ações
      </Button>
      <Button isIconOnly size="sm" variant="ghost" aria-label="Limpar seleção" onPress={onClear}>
        <X size={16} aria-hidden />
      </Button>
    </div>
  );
}

const AccountsResultsV1 = memo(function AccountsResultsV1(
  props: AccountsBodyPropsV1 & {
    query: AdminReadQueryV2;
    sealCache: SealCountsCacheV1;
    order: AccountOrderV1;
    states: Set<string>;
    blocks: Set<string>;
    search: string;
    classId: number | null;
    /** Where the class's QR and bulk operations go, in the panel. */
    toolsMount: HTMLDivElement | null;
    /** Brings them into view: a phone keeps them folded over the list. */
    onTools: () => void;
    onCounts: (counts: ReturnType<typeof countAccountFiltersV1> | null) => void;
    listLabel: string;
  },
) {
  const [rowWindow] = useState(rowWindowV1);
  const { academicYear } = props.scope;
  const scope = useMemo(
    () => resultsScopeV1(props.query.scope, props.classId),
    [props.query.scope, props.classId],
  );
  const narrowed = narrowedKeyV1(props);
  // A new order or filter starts again from the first rows.
  const view = props.order + '|' + narrowed;
  const [shown, setShown] = useState({ view, limit: rowWindow });
  const visibleLimit = shown.view === view ? shown.limit : rowWindow;
  // Each request for more triples the rows, so the end of a long list is two scrolls away.
  const showMoreRows = () => setShown({ view, limit: visibleLimit * 3 });
  const stableRow = useStableRowsV1();
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    props.restoreAccountFromHash ? panelHashAccountIdV1('aluno') : null,
  );
  const active = useLiveRefreshScopeV1();
  useEffect(() => writePanelHashParamsV1({ aluno: selectedId }), [selectedId]);
  // The phone's back button closes the record (or reopens the one seen before).
  useHistoryStepV1(
    'panel-student',
    { aluno: selectedId },
    (restored) => {
      if (!allowDraftNavigationV1()) return false;
      setSelectedId(restored.aluno);
    },
    studentStepV1,
  );
  // Leaving the list (another area) forgets the record, so a reload does not reopen it elsewhere.
  useEffect(() => () => writePanelHashParamsV1({ aluno: null }), []);
  const selectedTrigger = useRef<HTMLElement | null>(null);
  const listControl = useRef<HTMLDivElement>(null);
  const [authorizationError, setAuthorizationError] = useState<PortalClientErrorV1 | null>(null);
  // The view a reload brings back: order and filters start again, the scope returns from the
  // address. Its first rows are most likely the ones left on screen, so after a reload their
  // photos are asked for together with the list and the rows mount with them.
  const restorable = restorableViewV1(props);
  const rowsView = props.identityKey + '|' + settingsScopeKeyV1(props.scope);
  useEffect(() => {
    if (restorable)
      primeAvatarPhotosV1(academicYear, readPanelFirstRowsV1(rowsView, ROW_WINDOW_V1));
    // Only when the list mounts: any later view is shown from what was already read.
  }, []);
  // The photos of the first rows are asked for when the accounts arrive, before the rows mount,
  // so both appear together. Ordering by seals waits for the counts and is left to the rows.
  const askPhotosAhead = useRef<(items: readonly AdminAccountReadV2[]) => void>(() => undefined);
  askPhotosAhead.current = (items) => {
    if (props.order === 'seals') return;
    const first = orderAccountsV1(
      narrowAccountsV1(inClassV1(items, props.classId), props),
      props.order,
      null,
    ).slice(0, rowWindow);
    primeAvatarPhotosV1(
      academicYear,
      first.map((account) => account.accountId),
    );
  };
  const load = useCallback(
    (cursor: string | undefined, signal: AbortSignal) =>
      readAccountsPageV1(props.reader, props.query, cursor, signal, (items) =>
        askPhotosAhead.current(items),
      ),
    [props.reader, props.query],
  );
  const read = useContinuousReadV1(
    load,
    'accountId',
    undefined,
    active,
    ADMIN_ACCOUNTS_PAGE_SIZE_V2,
  );
  const reloadList = useRef(read.reloadNow);
  reloadList.current = read.reloadNow;
  // A session that lost access shows no rows, even ones already read.
  const current = authorizationError ? null : readyDataV1(read.state);
  // A row hidden by a filter never stays selected for a QR or bulk operation. A live re-read (the
  // version counts every account of the school) keeps the ticks; a lost list drops them.
  const selectionOwner = (current ? 'list|' : 'none|') + narrowed;
  const classItems = useMemo(
    () => inClassV1(current?.items ?? [], props.classId),
    [current?.items, props.classId],
  );
  const { onCounts } = props;
  const wholeList = current?.nextCursor === null;
  useEffect(
    () => onCounts(wholeList ? countAccountFiltersV1(classItems) : null),
    [onCounts, wholeList, classItems],
  );
  const filteredItems = useMemo(
    () =>
      narrowAccountsV1(classItems, {
        search: props.search,
        states: props.states,
        blocks: props.blocks,
      }),
    [classItems, props.search, props.states, props.blocks],
  );
  // The first page shows at once and the others follow by themselves: the counts, the filters and
  // the order are of the whole school.
  const { more, refreshing, loadMore } = read;
  useEffect(() => {
    if (!authorizationError && more && !refreshing && !read.refreshError) loadMore();
  }, [authorizationError, more, refreshing, read.refreshError, loadMore]);
  const sealAccountIds = useMemo(() => classItems.map((item) => item.accountId), [classItems]);
  const seals = useSealCountsV1(
    props.reader,
    academicYear,
    sealTargetV1(props.order, current !== null, sealAccountIds),
    { active, revision: current?.scopeVersion, cache: props.sealCache },
  );
  const { counts: sealCounts, forget: forgetSeals } = useRankingSealsV1(
    seals,
    active,
    sealAccountIds,
  );
  // The seal count travels inside each row: React Aria re-renders a row only when its item changes.
  const orderedItems = useMemo(
    () =>
      orderAccountsV1(filteredItems, props.order, sealCounts).map((account) =>
        stableRow(
          account,
          props.order === 'seals' ? sealCounts?.get(account.accountId) : undefined,
        ),
      ),
    [filteredItems, props.order, sealCounts, stableRow],
  );
  const visibleItems = useMemo(
    () => orderedItems.slice(0, visibleLimit),
    [orderedItems, visibleLimit],
  );
  const firstRows = useMemo(
    () =>
      visibleItems
        .slice(0, ROW_WINDOW_V1)
        .map((account) => account.accountId)
        .join(','),
    [visibleItems],
  );
  const answered = current !== null;
  useEffect(() => {
    if (restorable && answered)
      writePanelFirstRowsV1(rowsView, firstRows ? firstRows.split(',') : []);
  }, [restorable, answered, rowsView, firstRows]);
  const { moreRows, loadingRows } = rowWindowStateV1(
    orderedItems.length,
    visibleLimit,
    read,
    active,
  );
  const loadRows = () => {
    if (orderedItems.length > visibleLimit) showMoreRows();
    else if (read.more && read.canReload) {
      showMoreRows();
      read.loadMore();
    }
  };
  const qrClass = classScopeOfV1(scope);
  const ofClass = qrClass !== null;
  const classes = usePanelScopeV1()?.classes;
  const row = useMemo<AccountRowContextV1>(
    () => ({
      classNameOf: ofClass
        ? null
        : (account) =>
            classes?.find((item) => item.id === account.classId)?.label ??
            (account.classLabel || 'Sem turma'),
      open: (accountId, trigger) => {
        selectedTrigger.current = trigger;
        setSelectedId(accountId);
      },
    }),
    [ofClass, classes],
  );
  const eligibleQr = useMemo(
    () =>
      new Set(
        orderedItems.filter(accountCredentialPreparableV1).map((account) => account.accountId),
      ),
    [orderedItems],
  );
  // The table, the QR and the bulk operations share these ticks.
  const {
    selected: selectedQr,
    lapsed: selectionLapsed,
    setSelected: setSelectedQr,
  } = useOwnedSelectionV1(selectionOwner, eligibleQr);
  // With a search or a filter and nothing ticked, the bulk operations act on what is listed, as the
  // PDF does, never on the rest of the class. Ticks that all left the list ask for new ones.
  const listed =
    selectedQr.size === 0 &&
    !selectionLapsed &&
    (props.search !== '' || props.states.size > 0 || props.blocks.size > 0);
  const bulkAccounts = useMemo(
    () => (listed ? new Set(orderedItems.map((account) => account.accountId)) : selectedQr),
    [listed, selectedQr, orderedItems],
  );
  const disabledRows = useMemo(
    () =>
      visibleItems
        .filter((account) => !props.canWrite || !eligibleQr.has(account.accountId))
        .map((account) => account.accountId),
    [visibleItems, props.canWrite, eligibleQr],
  );
  const protectedFailure =
    read.state.state === 'error' &&
    ['unauthenticated', 'forbidden'].includes(read.state.error.state);
  useEffect(() => {
    if (protectedFailure) props.sealCache.clear();
  }, [protectedFailure, props.sealCache]);
  // A write in the record or a bulk operation also reads the list again in the background: the
  // rows stay on screen until the new ones arrive.
  const onChanged = useCallback(() => {
    props.sealCache.clear();
    forgetSeals();
    reloadList.current();
  }, [props.sealCache, forgetSeals]);
  // A QR batch reads the list again in the background: its tools stay mounted with the PDF ready.
  const onQrCommitted = () => {
    props.sealCache.clear();
    forgetSeals();
    read.reloadNow();
  };
  const [bulkInterrupted, setBulkInterrupted] = useState<BulkInterruptedV1 | null>(null);
  const onAuthorizationLost = useCallback(
    (error: PortalClientErrorV1) => {
      props.sealCache.clear();
      forgetSeals();
      setAuthorizationError(error);
      setSelectedId(null);
    },
    [props.sealCache, forgetSeals],
  );
  const onBulkAuthorizationLost = useCallback(
    (error: PortalClientErrorV1, interrupted?: BulkInterruptedV1) => {
      setBulkInterrupted(interrupted ?? null);
      onAuthorizationLost(error);
    },
    [onAuthorizationLost],
  );
  const sealError = sealErrorV1(seals);
  useEffect(() => {
    if (sealError && ['unauthenticated', 'forbidden'].includes(sealError.state))
      onAuthorizationLost(sealError);
  }, [sealError, onAuthorizationLost]);
  const reload = () => {
    if (!read.canReload) return;
    props.sealCache.clear();
    forgetSeals();
    setAuthorizationError(null);
    setBulkInterrupted(null);
    read.clear();
    read.reload();
  };
  const liveFailed = liveReadFailedV1(read.refreshError, props.order, sealError);
  const lost = authorizationError !== null || protectedFailure;
  const latest = useRef({ loadRows, retry: read.reload });
  latest.current = { loadRows, retry: read.reload };
  const readFailed = Boolean(read.refreshError);
  const end = useMemo(
    () => (
      <ContinuousEndV1
        // Observed again after each growth: a tall screen may still show the end.
        key={visibleLimit}
        more={moreRows}
        busy={loadingRows}
        failed={readFailed}
        loadMore={() => latest.current.loadRows()}
        retry={() => latest.current.retry()}
      />
    ),
    [visibleLimit, moreRows, loadingRows, readFailed],
  );
  // Drawn again only when what it shows changes: opening or closing a record, or a read that brings
  // nothing new, leaves every row as it is.
  const table = useMemo(
    () => (
      // Rows are kept per account; a class swaps its column for the selection's, so its table is
      // another.
      <Table key={ofClass ? 'class' : 'all'}>
        <Table.ScrollContainer
          className="desk-scroll"
          tabIndex={0}
          role="region"
          aria-label="Tabela de contas"
        >
          <Table.Content
            aria-label="Contas do Portal"
            selectionMode={ofClass ? 'multiple' : 'none'}
            selectedKeys={selectedQr}
            disabledBehavior="selection"
            disabledKeys={disabledRows}
            onSelectionChange={(keys) => setSelectedQr(qrSelectionV1(keys, eligibleQr))}
            onRowAction={(key) =>
              row.open(String(key), document.activeElement as HTMLElement | null)
            }
          >
            <Table.Header>
              {ofClass ? (
                <Table.Column
                  id="selection"
                  className="pa-account-pick"
                  aria-label="Selecionar alunos para QR"
                >
                  <Checkbox
                    slot="selection"
                    aria-label="Selecionar alunos disponíveis"
                    isDisabled={!props.canWrite}
                  >
                    <Checkbox.Content>
                      <Checkbox.Control>
                        <Checkbox.Indicator />
                      </Checkbox.Control>
                    </Checkbox.Content>
                  </Checkbox>
                </Table.Column>
              ) : null}
              <Table.Column isRowHeader>Aluno</Table.Column>
              {ofClass ? null : <Table.Column>Turma</Table.Column>}
              <Table.Column>Acesso</Table.Column>
              <Table.Column className="desk-extra">
                <Tooltip>
                  <Tooltip.Trigger>Último acesso</Tooltip.Trigger>
                  <Tooltip.Content>
                    Último acesso bem-sucedido nos registros dos últimos 12 meses. Horário de
                    Brasília.
                  </Tooltip.Content>
                </Tooltip>
              </Table.Column>
              <Table.Column className="desk-extra">Sessões ativas</Table.Column>
            </Table.Header>
            <Table.Body items={visibleItems} dependencies={[row]}>
              {(account) => accountRowV1(account, row)}
            </Table.Body>
          </Table.Content>
          {end}
        </Table.ScrollContainer>
      </Table>
    ),
    [ofClass, selectedQr, disabledRows, eligibleQr, setSelectedQr, visibleItems, row, end],
  );
  return (
    <>
      {props.toolsMount && !lost && qrClass
        ? createPortal(
            <>
              {current ? (
                <QrBatchToolsV1
                  key={qrClass.classId}
                  client={props.client}
                  accounts={orderedItems}
                  selected={selectedQr}
                  academicYear={qrClass.academicYear}
                  classId={qrClass.classId}
                  scopeVersion={current.scopeVersion}
                  label={props.listLabel}
                  canWrite={props.canWrite}
                  pendingBirth={Boolean(read.refreshing || read.refreshError)}
                  // Ticks that all lost eligibility ask for a new selection, as a partial list does.
                  hasMore={Boolean(current.nextCursor) || selectionLapsed}
                  onCommitted={onQrCommitted}
                  onAuthorizationLost={onAuthorizationLost}
                />
              ) : null}
              <StudentBulkV1
                key={'bulk-' + qrClass.classId}
                client={props.client}
                scope={qrClass}
                scopeLabel={props.listLabel}
                canWrite={props.canWrite}
                selected={bulkAccounts}
                listed={listed}
                selectionLapsed={selectionLapsed || (listed && bulkAccounts.size === 0)}
                onAuthorizationLost={onBulkAuthorizationLost}
                onCommitted={onChanged}
              />
            </>,
            props.toolsMount,
          )
        : null}
      <DeskCardV1
        icon={UsersRound}
        title={qrClass ? props.listLabel : 'Todas as turmas'}
        count={current ? orderedItems.length : null}
        note={listNoteV1(current, props.order, seals.state)}
        actions={<LiveReadNoticeV1 failed={liveFailed} />}
        reading={!lost && ['idle', 'loading'].includes(read.state.state)}
      >
        <AccountsReadNoticesV1
          readState={read.state}
          authorizationError={authorizationError}
          canReload={read.canReload}
          onReload={reload}
        />
        {authorizationError && bulkInterrupted ? (
          <BulkInterruptedNoticeV1 interrupted={bulkInterrupted} />
        ) : null}
        <AccountsListV1
          rows={current ? visibleItems.length : null}
          complete={!current?.nextCursor}
          table={table}
          end={end}
          control={listControl}
        />
      </DeskCardV1>
      <MarkedBarV1
        count={selectedQr.size}
        onTools={props.onTools}
        onClear={() => {
          setSelectedQr(NO_SELECTION_V1);
          // The button leaves with the bar.
          listControl.current?.focus({ preventScroll: true });
        }}
      />
      {selectedId && !lost && (
        <AccountDetailV1
          accountId={selectedId}
          parentScope={scope}
          known={current?.items.find((account) => account.accountId === selectedId)}
          reader={props.reader}
          client={props.client}
          canWrite={props.canWrite}
          onClose={() => {
            setSelectedId(null);
            focusBackV1(selectedTrigger.current, listControl.current);
          }}
          onChanged={onChanged}
          onAuthorizationLost={onAuthorizationLost}
          slots={props.slots}
        />
      )}
    </>
  );
});
