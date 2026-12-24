import './account-detail-v1.css';
import { AccountOpenContextV1 } from '../shared/account-open-v1';
import {
  CircleCheck,
  CircleHelp,
  DoorClosed,
  DoorOpen,
  Eye,
  GraduationCap,
  History,
  Info,
  KeyRound,
  LockKeyhole,
  LockKeyholeOpen,
  MonitorSmartphone,
  QrCode,
  RotateCcw,
  ScrollText,
  ShieldCheck,
  Star,
  UserX,
  type LucideIcon,
} from 'lucide-react';
import { useSealCountsV1 } from './brilliant-seals-v1';
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { Button, Drawer, Skeleton, Spinner, Tabs } from '@heroui/react';
import type { AdminAccountReadV2 } from '../../../../shared/student-portal-contracts/admin-read-v2';
import type { ScopeV1 } from '../../../../shared/student-portal-contracts/core-v1';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import { StudentAvatarV1 } from '../shared/student-avatar-v1';
import { useRetryReadyV1 } from '../shared/use-retry-ready-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { StudentPhotoPanelV1 } from '../../student-photos/student-photo-panel-v1';
import {
  allowDraftNavigationV1,
  useDraftNavigationGuardV1,
} from '../../../shared/forms/draft-navigation-v1';
import { LiveReadNoticeV1 } from '../../../shared/live-data/live-read-notice-v1';
import { centerInStripV1 } from '../../../shared/ui/center-in-strip-v1';
import {
  DeskEmptyV1,
  DeskLinesSkeletonV1,
  DeskStatsV1,
  DeskStatV1,
  DeskValueV1,
  type DeskToneV1,
} from '../../../shared/ui/desk-v1';
import type { PolicyCategoryV1 } from '../settings/policy-layout-v1';
import { settingsScopeKeyV1 } from '../settings/settings-values-v1';
import type { PortalAdminReadClientV2 } from './accounts-client-v2';
import { createAccountMutationV1, type AccountMutationStateV1 } from './account-mutation-v1';
import { accountStateV1 } from './account-filters-v1';
import { useAccountsReadV1 } from './accounts-read-v1';
import { RecordBirthV1 } from './record-birth-v1';
import {
  AccountFailureNoticeV1,
  AccountReviewDialogV1,
  type AccountReviewV1,
} from './account-review-v1';
import { LiveRefreshScopeV1 } from '../../../shared/live-data/live-refresh-scope-v1';
import { AccountsErrorV1 } from './accounts-presentation-v1';
import {
  ACCOUNT_ACTIONS_V1,
  accountAccessOriginV1,
  accountCommandV1,
  accountEnrolmentLabelV1,
  accountManageableV1,
  accountPageMatchesV1,
  lastAuthenticationLabelV1,
  type AccountActionV1,
  type AccountCommandV1,
} from './accounts-values-v1';

export interface AccountSlotContextV1 {
  account: AdminAccountReadV2;
  scope: Extract<ScopeV1, { kind: 'account' }>;
  canWrite: boolean;
  refresh: () => void;
  /** Grows after each confirmed action and each reload of the record: a slot whose read depends
   * on access or policies reads again. */
  revision: number;
  /** The subject Políticas opens on. */
  initialSubject?: PolicyCategoryV1;
  /** "Mudar QR" lives in the QR code tab; it opens the record's review. `waiting`: an action may
   * have changed the QR, and the record does not show its result yet. */
  regenerateQr: { disabled: boolean; waiting: boolean; open: () => void };
}
export type AccountSlotsV1 = Partial<
  Record<
    'credentials' | 'sessions' | 'closing' | 'audit' | 'settings',
    (context: AccountSlotContextV1) => ReactNode
  >
>;
export interface AccountDetailPropsV1 {
  accountId: string;
  parentScope: ScopeV1;
  reader: PortalAdminReadClientV2;
  client: PortalAdminClientV1;
  canWrite: boolean;
  onClose: () => void;
  onChanged: () => void;
  onAuthorizationLost?: (error: PortalClientErrorV1) => void;
  slots?: AccountSlotsV1;
  initialSlot?: SlotV1;
  initialSubject?: AccountSlotContextV1['initialSubject'];
  /** The account as the list that opened the record already shows it: displayed at once, while
   * the record's own read confirms it. Actions and tabs wait for that read. */
  known?: AdminAccountReadV2;
}
type SlotV1 = keyof AccountSlotsV1;
const SLOTS_V1: readonly { id: SlotV1; label: string; icon: LucideIcon }[] = [
  { id: 'credentials', label: 'QR code', icon: QrCode },
  { id: 'sessions', label: 'Sessões', icon: MonitorSmartphone },
  { id: 'closing', label: 'Relatório de notas', icon: GraduationCap },
  { id: 'audit', label: 'Auditoria', icon: ScrollText },
  { id: 'settings', label: 'Políticas', icon: ShieldCheck },
];
/** What these tabs show is of the account, which is born with the first card. */
const ACCOUNT_SLOTS_V1: ReadonlySet<SlotV1> = new Set(['closing', 'settings']);
/** The tab a record opens on: the one asked for, else the first one this record has. The QR code
 * tab is never opened by itself: showing the current QR asks the server for a reprint, which is
 * recorded, so it only happens when someone opens that tab. */
function startSlotV1(slots: AccountSlotsV1 | undefined, initialSlot?: SlotV1): SlotV1 {
  if (initialSlot && slots?.[initialSlot]) return initialSlot;
  return SLOTS_V1.find(({ id }) => id !== 'credentials' && slots?.[id])?.id ?? 'credentials';
}
/** Recovery actions (and a QR change on a not yet active account) wait for recovery data. */
function accountActionBlockedV1(account: AdminAccountReadV2, action: AccountActionV1) {
  const needsRecovery =
    action === 'password-reset' ||
    action === 'account-reset' ||
    (action === 'qr-regenerate' && account.state !== 'active');
  return needsRecovery && !account.firstAccess.recoveryReady;
}
export function AccountDetailV1(props: Readonly<AccountDetailPropsV1>) {
  return (
    <Drawer.Backdrop
      isOpen
      onOpenChange={(open) => {
        if (!open && allowDraftNavigationV1()) props.onClose();
      }}
    >
      <Drawer.Content placement="right">
        <Drawer.Dialog aria-label="Ficha do aluno" className="pa-student-drawer">
          <AccountDetailBodyV1
            key={
              props.accountId +
              ':' +
              settingsScopeKeyV1(props.parentScope) +
              ':' +
              props.canWrite +
              ':' +
              startSlotV1(props.slots, props.initialSlot)
            }
            {...props}
          />
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}

const stillReadingV1 = (state: string) => state === 'idle' || state === 'loading';

/** What the list already shows, while the record's own first read is pending. */
function listedAccountV1<T extends { accountId: string }>(
  firstRead: boolean,
  known: T | undefined,
  accountId: string,
) {
  return firstRead && known?.accountId === accountId ? known : null;
}

/** An action ends when the record shows its version: the next one is written over it. */
function settledV1(mutation: AccountMutationStateV1, account: AdminAccountReadV2 | null) {
  if (mutation.state === 'committed')
    return account !== null && account.version >= mutation.version;
  return mutation.state !== 'pending' && mutation.state !== 'error';
}

/** What went wrong: an action without its answer, a read that failed, or nobody found. */
function RecordNoticesV1({
  mutation,
  read,
  protectedFailure,
  onRetry,
  onReload,
}: Readonly<{
  mutation: AccountMutationStateV1;
  read: ReturnType<typeof useAccountsReadV1<AdminAccountReadV2 | null>>;
  /** The action was refused for lack of a session or permission: how the read went is left out. */
  protectedFailure: boolean;
  onRetry: () => void;
  onReload: () => void;
}>) {
  const retryReady = useRetryReadyV1(mutation.state === 'error' ? mutation.retryAt : 0);
  const canReload = read.canReload && mutation.state !== 'pending';
  return (
    <>
      {mutation.state === 'error' ? (
        <AccountFailureNoticeV1
          mutation={mutation}
          protectedFailure={protectedFailure}
          retryReady={retryReady}
          onRetry={onRetry}
          onReload={onReload}
        />
      ) : null}
      {!protectedFailure && read.refreshError ? (
        <div className="pa-account-notice">
          <LiveReadNoticeV1 failed />
          <Button variant="secondary" isDisabled={!canReload} onPress={onReload}>
            Recarregar ficha
          </Button>
        </div>
      ) : null}
      {!protectedFailure && read.state.state === 'error' ? (
        <AccountsErrorV1 error={read.state.error} canReload={canReload} onReload={onReload} />
      ) : null}
      {!protectedFailure && read.state.state === 'ready' && !read.state.data ? (
        <DeskEmptyV1 icon={UserX}>
          <output>Conta não encontrada neste escopo.</output>
        </DeskEmptyV1>
      ) : null}
    </>
  );
}

function AccountDetailBodyV1({
  accountId,
  parentScope,
  reader,
  client,
  canWrite,
  onChanged,
  onAuthorizationLost,
  slots,
  initialSlot,
  initialSubject,
  known,
}: Readonly<AccountDetailPropsV1>) {
  const { academicYear } = parentScope;
  const ownScope = useMemo(
    () => ({ kind: 'account' as const, academicYear, accountId }),
    [academicYear, accountId],
  );
  const parentKey = settingsScopeKeyV1(parentScope);
  const load = useCallback(
    async (signal: AbortSignal) => {
      const result = await reader.query(
        { contractVersion: 2, operation: 'accounts-read', scope: ownScope, page: { limit: 100 } },
        signal,
      );
      if (result.state !== 'accounts-read') throw new PortalClientErrorV1('invalid-response');
      accountPageMatchesV1(result, ownScope);
      return result.items[0] ?? null;
    },
    [reader, ownScope],
  );
  const read = useAccountsReadV1(load);
  const [mutation, setMutation] = useState<AccountMutationStateV1>({ state: 'idle' });
  const [review, setReview] = useState<AccountReviewV1 | null>(null);
  const [activeSlot, setActiveSlot] = useState<SlotV1>(() => startSlotV1(slots, initialSlot));
  const [openedSlots, setOpenedSlots] = useState<ReadonlySet<SlotV1>>(
    () => new Set([startSlotV1(slots, initialSlot)]),
  );
  useEffect(() => {
    setOpenedSlots((previous) =>
      previous.has(activeSlot) ? previous : new Set([...previous, activeSlot]),
    );
  }, [activeSlot]);
  const [revision, setRevision] = useState(0);
  const writer = useMemo(
    () => createAccountMutationV1(client, accountId, setMutation),
    [client, accountId],
  );
  const handledVersion = useRef<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const focused = useRef(false);
  useEffect(() => {
    if (focused.current || (read.state.state !== 'ready' && read.state.state !== 'error')) return;
    focused.current = true;
    heading.current?.focus({ preventScroll: true });
  }, [read.state.state]);
  useEffect(() => () => writer.clear(), [writer, parentKey]);
  useEffect(() => {
    if (mutation.state === 'committed' && handledVersion.current !== mutation.version) {
      handledVersion.current = mutation.version;
      // Never dropped behind an older read or a failed read's wait: the screen must show the write.
      read.reloadNow();
      setRevision((value) => value + 1);
      onChanged();
    }
  }, [mutation, read, onChanged]);
  const pending = mutation.state === 'pending';
  // While an action is saving the record stays open: leaving would abort a write the server may
  // already have applied, with nothing said about it.
  useDraftNavigationGuardV1(pending);
  const failed = mutation.state === 'error';
  const protectedFailure =
    failed && ['unauthenticated', 'forbidden'].includes(mutation.error.state);
  useEffect(() => {
    let error;
    if (mutation.state === 'error') {
      error = mutation.error;
    } else if (read.state.state === 'error') {
      error = read.state.error;
    } else {
      error = null;
    }
    if (error && ['unauthenticated', 'forbidden'].includes(error.state))
      onAuthorizationLost?.(error);
  }, [mutation, read.state, onAuthorizationLost]);
  const account = !protectedFailure && read.state.state === 'ready' ? read.state.data : null;
  const waiting = !protectedFailure && stillReadingV1(read.state.state);
  // Until the record's own read first answers, what the list already shows is on screen. A later
  // reload never falls back to the list: it could be older than what this record has shown.
  const [answered, setAnswered] = useState(false);
  if (!answered && !stillReadingV1(read.state.state)) setAnswered(true);
  const shown = account ?? listedAccountV1(waiting && !answered, known, accountId);
  const settled = settledV1(mutation, account);
  useEffect(() => {
    // The button of the action was off while it saved, and could not take the focus back.
    if ((settled || failed) && document.activeElement === document.body)
      heading.current?.focus({ preventScroll: true });
  }, [settled, failed]);
  const editable = canWrite && settled && account !== null && accountManageableV1(account);
  function refresh() {
    if (pending || (failed && Date.now() < mutation.retryAt)) return;
    writer.clear();
    setReview(null);
    read.reload();
    setRevision((value) => value + 1);
    onChanged();
  }
  // The record's account is passed in: these run only once the record has read it.
  const actionDisabled = (target: AdminAccountReadV2, action: AccountActionV1) =>
    !editable || accountActionBlockedV1(target, action);
  /** One access action, opened for review first. */
  const openReview = (target: AdminAccountReadV2, action: AccountActionV1) =>
    setReview({
      action,
      command: accountCommandV1(target, action),
      name: target.name || 'Nome indisponível',
    });
  const context: AccountSlotContextV1 | null = account
    ? {
        account,
        scope: ownScope,
        canWrite: editable,
        refresh,
        revision,
        initialSubject,
        regenerateQr: {
          disabled: actionDisabled(account, 'qr-regenerate'),
          waiting: !settled,
          open: () => openReview(account, 'qr-regenerate'),
        },
      }
    : null;
  return (
    <>
      <Drawer.CloseTrigger
        aria-label="Fechar ficha"
        className="pa-record-close"
        isDisabled={pending}
      />
      <Drawer.Body>
        <div className="desk pa-record">
          <RecordHeadV1
            account={shown}
            waiting={waiting}
            heading={heading}
            reader={reader}
            client={client}
            scope={ownScope}
            canWrite={canWrite}
          />
          {shown ? (
            <>
              <RecordStandingV1 account={shown} academicYear={academicYear} />
              <ReadOnlyNoticesV1 account={shown} canWrite={canWrite} />
            </>
          ) : null}
          {waiting ? <RecordWaitV1 known={shown !== null} /> : null}
          {account ? (
            <RecordActionsV1
              account={account}
              mutation={mutation}
              isDisabled={(action) => actionDisabled(account, action)}
              onOpen={(action) => openReview(account, action)}
            />
          ) : null}
          <RecordNoticesV1
            mutation={mutation}
            read={read}
            protectedFailure={protectedFailure}
            onRetry={() => void writer.retry()}
            onReload={refresh}
          />
          {context ? (
            <RecordTabsV1
              context={context}
              slots={slots}
              active={activeSlot}
              opened={openedSlots}
              onChange={setActiveSlot}
            />
          ) : null}
        </div>
        <AccountReviewDialogV1
          review={review}
          confirmable={editable}
          pending={pending}
          onCancel={() => setReview(null)}
          onConfirm={(command) => {
            setReview(null);
            void writer.submit(command);
          }}
        />
      </Drawer.Body>
    </>
  );
}

/** Who the record is of: the photo and its button, the name and how the account stands, the
 * class, the birth year and the seals. */
function RecordHeadV1({
  account,
  waiting,
  heading,
  reader,
  client,
  scope,
  canWrite,
}: Readonly<{
  account: AdminAccountReadV2 | null;
  waiting: boolean;
  heading: RefObject<HTMLHeadingElement | null>;
  reader: PortalAdminReadClientV2;
  client: PortalAdminClientV1;
  scope: AccountSlotContextV1['scope'];
  canWrite: boolean;
}>) {
  const standing = account ? accountStateV1(account) : null;
  return (
    <header className="pa-record__head">
      {account ? (
        <StudentAvatarV1 academicYear={scope.academicYear} id={account.accountId} detail />
      ) : null}
      {!account && waiting ? <Skeleton className="pa-record__photo rounded-full" /> : null}
      <div className="pa-record__who">
        <div className="pa-record__name">
          <Drawer.Heading ref={heading} tabIndex={-1}>
            {account ? account.name || 'Nome indisponível' : 'Ficha do aluno'}
          </Drawer.Heading>
          {standing ? <DeskValueV1 tone={standing.tone}>{standing.label}</DeskValueV1> : null}
        </div>
        {account ? (
          <>
            <p className="pa-record__line">
              <strong>{account.classLabel || `Sem turma em ${scope.academicYear}`}</strong>
              <RecordBirthV1 client={client} scope={scope} />
              <RecordSealsV1 reader={reader} scope={scope} />
            </p>
            {canWrite && account.eligibility !== 'exit' ? (
              <StudentPhotoPanelV1
                subject={{
                  source: 'portal',
                  academicYear: scope.academicYear,
                  accountIds: [account.accountId],
                }}
              />
            ) : null}
          </>
        ) : null}
        {!account && waiting ? <Skeleton className="pa-record__wait-line" /> : null}
      </div>
    </header>
  );
}

/** The Selos brilhantes the student sees on the Portal. */
function RecordSealsV1({
  reader,
  scope: { academicYear, accountId },
}: Readonly<{ reader: PortalAdminReadClientV2; scope: AccountSlotContextV1['scope'] }>) {
  const seals = useSealCountsV1(reader, academicYear, { accountId });
  const count = seals.state === 'ready' ? seals.counts.get(accountId) : undefined;
  if (count === undefined || count === null) return null;
  // No seal yet: plain grey text, the gold is kept for a real seal.
  if (count === 0) return <span>Sem selos</span>;
  return (
    <span className="pa-record__seals">
      <Star size={13} fill="currentColor" aria-hidden="true" />
      <strong>{count}</strong>
      <span>{count === 1 ? 'selo Brilhante' : 'selos Brilhante'}</span>
    </span>
  );
}

/** Whether the student gets in now, in the words of the list. */
function accessNowV1(account: AdminAccountReadV2): {
  label: string;
  tone: DeskToneV1;
  icon: LucideIcon;
} {
  if (account.blocked) return { label: 'Bloqueado', tone: 'danger', icon: LockKeyhole };
  if (account.access.state !== 'resolved')
    return { label: 'Indisponível', tone: 'neutral', icon: CircleHelp };
  return account.access.accessPermitted
    ? { label: 'Permitido', tone: 'success', icon: DoorOpen }
    : { label: 'Fechado', tone: 'neutral', icon: DoorClosed };
}
/** Where the first access stands, or what is missing for it. */
function firstAccessV1({ firstAccess }: AdminAccountReadV2): { label: string; tone: DeskToneV1 } {
  if (firstAccess.state === 'ready') return { label: 'Pronto', tone: 'accent' };
  if (firstAccess.state === 'birth-missing')
    return { label: 'Falta o nascimento', tone: 'warning' };
  if (firstAccess.state === 'qr-missing') return { label: 'Falta emitir o QR', tone: 'warning' };
  return firstAccess.qrIssued
    ? { label: 'Conta ativa com QR', tone: 'success' }
    : { label: 'Conta ativa sem QR', tone: 'warning' };
}

/** The account's access, in four tiles; the enrolment and the rule in a line under them. */
function RecordStandingV1({
  account,
  academicYear,
}: Readonly<{ account: AdminAccountReadV2; academicYear: number }>) {
  const access = accessNowV1(account);
  const firstAccess = firstAccessV1(account);
  return (
    <>
      <DeskStatsV1 label="Acesso do aluno">
        <DeskStatV1
          icon={access.icon}
          tone={access.tone}
          label="Acesso agora"
          value={access.label}
        />
        <DeskStatV1
          icon={History}
          tone="neutral"
          label="Último acesso"
          value={lastAuthenticationLabelV1(account.lastAuthenticationAt)}
        />
        <DeskStatV1
          icon={MonitorSmartphone}
          tone={account.validSessionCount > 0 ? 'accent' : 'neutral'}
          label="Sessões ativas"
          value={account.validSessionCount}
        />
        <DeskStatV1
          icon={QrCode}
          tone={firstAccess.tone}
          label="Primeiro acesso"
          value={firstAccess.label}
        />
      </DeskStatsV1>
      <dl className="pa-record__facts">
        <div>
          <dt>Matrícula em {academicYear}</dt>
          <dd>{accountEnrolmentLabelV1(account)}</dd>
        </div>
        <div>
          <dt>Regra de acesso</dt>
          <dd>{accountAccessOriginV1(account.access.source)}</dd>
        </div>
      </dl>
    </>
  );
}

/** Why this record cannot be changed here: read-only mode, or a student who left or has no class. */
function ReadOnlyNoticesV1({
  account,
  canWrite,
}: Readonly<{ account: AdminAccountReadV2; canWrite: boolean }>) {
  const reasons = [
    canWrite ? null : 'Modo somente leitura.',
    account.eligibility === 'exit'
      ? 'Aluno com saída da escola: ficha somente para consulta.'
      : null,
    account.classId === null
      ? `Aluno sem turma em ${account.link.academicYear}: ficha somente para consulta.`
      : null,
  ].filter((reason) => reason !== null);
  return reasons.map((reason) => (
    <p key={reason} className="pa-record__note">
      <Eye size={14} aria-hidden="true" />
      <span>{reason}</span>
    </p>
  ));
}

const ACTION_ICONS_V1 = {
  'password-reset': KeyRound,
  block: LockKeyhole,
  unblock: LockKeyholeOpen,
  'account-reset': RotateCcw,
} as const;

/** What the school does next after a saved action, when there is something to do. */
const NEXT_STEPS_V1: Partial<Record<AccountCommandV1['operation'], string>> = {
  'account-reset':
    'Conta redefinida: o QR anterior, a senha e as sessões foram invalidados. O cartão novo está na aba QR code; o aluno lê e entra com o ano de nascimento.',
  'password-reset':
    'Senha redefinida e sessões invalidadas. O aluno lê o mesmo QR e entra com o ano de nascimento.',
  'qr-regenerate':
    'QR trocado: o cartão impresso antes não funciona mais. O novo está na aba QR code.',
};

/** The access actions in one low row, and how the last one went at its end. */
function RecordActionsV1({
  account,
  mutation,
  isDisabled,
  onOpen,
}: Readonly<{
  account: AdminAccountReadV2;
  mutation: AccountMutationStateV1;
  isDisabled: (action: AccountActionV1) => boolean;
  onOpen: (action: AccountActionV1) => void;
}>) {
  const button = (
    action: keyof typeof ACTION_ICONS_V1,
    variant: 'primary' | 'secondary' | 'outline',
  ) => {
    const Icon = ACTION_ICONS_V1[action];
    return (
      <Button variant={variant} isDisabled={isDisabled(action)} onPress={() => onOpen(action)}>
        <Icon aria-hidden="true" />
        {ACCOUNT_ACTIONS_V1[action].label}
      </Button>
    );
  };
  const next = mutation.state === 'committed' ? NEXT_STEPS_V1[mutation.operation] : null;
  return (
    <>
      <fieldset className="pa-record__actions" aria-label="Ações de acesso">
        {/* Order and colours: the everyday action first, in green; none in red. The QR actions
            live in the QR code tab. */}
        {button('password-reset', 'primary')}
        {button(account.blocked ? 'unblock' : 'block', 'secondary')}
        {button('account-reset', 'outline')}
        <output className="pa-record__status">
          {mutation.state === 'pending' ? (
            <>
              <Spinner size="sm" color="current" /> Salvando…
            </>
          ) : null}
          {mutation.state === 'committed' ? (
            <>
              <CircleCheck size={14} aria-hidden="true" /> Alteração salva.
            </>
          ) : null}
        </output>
      </fieldset>
      {next ? (
        <output className="pa-record__note">
          <Info size={14} aria-hidden="true" />
          <span>{next}</span>
        </output>
      ) : null}
    </>
  );
}

/** The record's areas. Each one mounts when first opened and stays mounted, hidden, with whatever
 * is being written in it. */
function RecordTabsV1({
  context,
  slots,
  active,
  opened,
  onChange,
}: Readonly<{
  context: AccountSlotContextV1;
  slots: AccountSlotsV1 | undefined;
  active: SlotV1;
  opened: ReadonlySet<SlotV1>;
  onChange: (slot: SlotV1) => void;
}>) {
  const offered = SLOTS_V1.filter(
    ({ id }) => slots?.[id] && (context.account.state !== null || !ACCOUNT_SLOTS_V1.has(id)),
  );
  if (!Object.keys(slots ?? {}).length) return null;
  return (
    <Tabs
      className="pa-record__tabs"
      selectedKey={active}
      onSelectionChange={(key) => {
        const next = offered.find(({ id }) => id === key);
        if (next && next.id !== active && allowDraftNavigationV1()) onChange(next.id);
      }}
    >
      <Tabs.ListContainer>
        <Tabs.List aria-label="Dados do aluno">
          {offered.map(({ id, label, icon: Icon }) => (
            <Tabs.Tab key={id} id={id} ref={id === active ? centerInStripV1 : undefined}>
              <Icon aria-hidden="true" />
              {label}
              <Tabs.Indicator />
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs.ListContainer>
      {SLOTS_V1.filter(({ id }) => opened.has(id) || id === active).map(({ id }) => (
        <Tabs.Panel
          key={id}
          id={id}
          shouldForceMount
          className="pa-record__slot"
          hidden={id !== active}
        >
          {/* Inside a record every row is this student: names are plain text, so a click never
              stacks a second record over this one. */}
          <AccountOpenContextV1.Provider value={null}>
            <LiveRefreshScopeV1 active={id === active}>
              {/* An area whose code is still on its way waits here, not in place of the page. */}
              <Suspense fallback={<DeskLinesSkeletonV1 lines={4} />}>
                {slots?.[id]?.(context)}
              </Suspense>
            </LiveRefreshScopeV1>
          </AccountOpenContextV1.Provider>
        </Tabs.Panel>
      ))}
    </Tabs>
  );
}

/** The places of what the record's own read brings: nothing moves when it arrives. */
function RecordWaitV1({ known }: Readonly<{ known: boolean }>) {
  return (
    <>
      {known ? null : (
        <>
          <output className="sr-only">Carregando aluno…</output>
          <div className="desk-stats" aria-hidden="true">
            {[0, 1, 2, 3].map((tile) => (
              <Skeleton key={tile} className="pa-record__wait-tile" />
            ))}
          </div>
          <Skeleton className="pa-record__wait-line" />
        </>
      )}
      <div className="pa-record__actions" aria-hidden="true">
        {[0, 1, 2].map((action) => (
          <Skeleton key={action} className="pa-record__wait-action" />
        ))}
      </div>
      <Skeleton className="pa-record__wait-tabs" />
      <DeskLinesSkeletonV1 lines={4} />
    </>
  );
}
