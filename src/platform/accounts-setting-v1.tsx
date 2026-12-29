import { useCallback, useEffect, useMemo, useRef, useState, type ComponentProps } from 'react';
import {
  Alert,
  Button,
  Card,
  ListBox,
  SearchField,
  Select,
  Spinner,
  ToggleButton,
  ToggleButtonGroup,
} from '@heroui/react';
import { ChevronRight, History, IdCard, Plus, RotateCcw } from 'lucide-react';
import {
  ACCOUNTS_SIGN_IN_RESULTS_V1,
  DELETED_ACCOUNT_DAYS_V1,
  type AccountChangeV1,
  type AccountJobTitleV1,
  type AccountsSignInResultV1,
  type AccountViewV1,
  type DeletedAccountV1,
} from '../../shared/platform-accounts-v1';
import { PT_BR_COLLATOR_V1 } from '../../shared/locale-format-v1';
import { cargoKeyV1 } from '../../shared/platform-groups-v1';
import { SCHOOL_TIME_ZONE_V1 } from '../../shared/school-time-zone-v1';
import { AccountFormV1, ProvisionalPasswordV1, type AccountSavedV1 } from './account-form-v1';
import {
  AccountChipsV1,
  AccountConfirmV1,
  AccountPanelV1,
  type AccountAskV1,
} from './account-panel-v1';
import {
  AccountsClientErrorV1,
  accountsFailureV1,
  methodTextV1,
  plainTextV1,
  requestAccountsV1,
} from './accounts-client-v1';
import { NoticeV1, type Notice } from './groups-setting-v1';
import { takeReturnV1 } from './platform-call-v1';
import { formatDate } from './presentation';

/** What was about to happen when Microsoft asked for the password: this tab keeps it, by id. */
type PendingV1 = { ask: AccountAskV1; accountId: string } | { ask: 'create' };
const PENDING_KEY_V1 = 'accounts-pending-v1';
type ReturnedV1 = { result: AccountsSignInResultV1; pending: PendingV1 | null };

function takeSignInV1(): ReturnedV1 | null {
  const result = takeReturnV1('contas', ACCOUNTS_SIGN_IN_RESULTS_V1);
  if (!result) return null;
  const kept = window.sessionStorage.getItem(PENDING_KEY_V1);
  window.sessionStorage.removeItem(PENDING_KEY_V1);
  return { result, pending: kept ? (JSON.parse(kept) as PendingV1) : null };
}
const SIGN_IN_NOTICES_V1: Record<Exclude<AccountsSignInResultV1, 'confirmado'>, Notice> = {
  cancelado: { tone: 'warning', text: 'Senha não confirmada: nada mudou.' },
  recusado: { tone: 'danger', text: 'A Microsoft não confirmou que é você: nada mudou.' },
  falhou: { tone: 'danger', text: 'Não foi possível confirmar sua senha. Tente de novo.' },
};

/** A window that keeps what it shows while it plays its closing. */
function useWindowV1<T>() {
  const [shown, setShown] = useState<T | null>(null);
  const [isOpen, setOpen] = useState(false);
  const open = useCallback((next: T) => {
    setShown(next);
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);
  return { shown, isOpen, open, close };
}

type SituationV1 = 'todas' | 'ativas' | 'desativadas' | 'excluidas';
const SITUATIONS_V1: readonly (readonly [SituationV1, string])[] = [
  ['todas', 'Todas'],
  ['ativas', 'Ativas'],
  ['desativadas', 'Desativadas'],
  ['excluidas', 'Excluídas'],
];
const ALL_TITLES_V1 = 'todos';
const NO_TITLE_V1 = 'sem-cargo';

type DataV1 = { connected: boolean; accounts: AccountViewV1[]; jobTitles: AccountJobTitleV1[] };
const sortedV1 = (accounts: readonly AccountViewV1[]) =>
  [...accounts].sort((left, right) => PT_BR_COLLATOR_V1.compare(left.name, right.name));

/** Configurações › Contas (#1744): the school's Microsoft 365 accounts, managed by the Secretaria. */
export function AccountsSettingV1() {
  const [data, setData] = useState<DataV1 | null>(null);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);
  const [methodsVersion, setMethodsVersion] = useState(0);
  const [historyVersion, setHistoryVersion] = useState(0);
  const [returned, setReturned] = useState(takeSignInV1);
  const card = useRef<HTMLDivElement>(null);
  const panel = useWindowV1<string>();
  const form = useWindowV1<{ account: AccountViewV1 | null; key: number }>();
  const confirm = useWindowV1<{ ask: AccountAskV1; account: AccountViewV1; key: number }>();
  // The password just given: forgotten as soon as its window closes.
  const [given, setGiven] = useState<Omit<
    ComponentProps<typeof ProvisionalPasswordV1>,
    'onClose'
  > | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      setData(await requestAccountsV1({ operation: 'list' }, signal));
      setFailed(false);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setFailed(true);
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const { open: openForm } = form;
  const { open: openConfirm } = confirm;
  // Only the question: two windows opened at the same moment leave each other out of reach.
  const proceed = useCallback(
    (pending: PendingV1, accounts: readonly AccountViewV1[]) => {
      if (pending.ask === 'create') return openForm({ account: null, key: Date.now() });
      const account = accounts.find(({ id }) => id === pending.accountId);
      if (account) openConfirm({ ask: pending.ask, account, key: Date.now() });
    },
    [openForm, openConfirm],
  );
  // Back from Microsoft, with the page loaded again or not (the address changes only after the '#').
  useEffect(() => {
    const onHash = () => {
      const next = takeSignInV1();
      if (next) setReturned(next);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    if (!returned || !data) return;
    setReturned(null);
    card.current?.scrollIntoView?.({ block: 'start' });
    if (returned.result !== 'confirmado') setNotice(SIGN_IN_NOTICES_V1[returned.result]);
    else if (returned.pending) proceed(returned.pending, data.accounts);
  }, [returned, data, proceed]);

  /** A sensitive change opens once the person has confirmed their password in the last minutes:
   * otherwise the browser goes to Microsoft, and comes back to it. */
  async function begin(pending: PendingV1) {
    setNotice(null);
    setBusy(true);
    try {
      const { authorizeUrl } = await requestAccountsV1({ operation: 'sign-in' });
      if (authorizeUrl) {
        window.sessionStorage.setItem(PENDING_KEY_V1, JSON.stringify(pending));
        window.location.assign(authorizeUrl);
      } else proceed(pending, data?.accounts ?? []);
    } catch (error) {
      setNotice({ tone: 'danger', text: accountsFailureV1(error) });
    } finally {
      setBusy(false);
    }
  }

  const put = (account: AccountViewV1) =>
    setData(
      (current) =>
        current && {
          ...current,
          accounts: sortedV1([...current.accounts.filter(({ id }) => id !== account.id), account]),
        },
    );
  const changed = (next: Notice) => {
    setNotice(next);
    setHistoryVersion((version) => version + 1);
  };

  async function setEnabled(account: AccountViewV1, enabled: boolean) {
    await requestAccountsV1({ operation: 'set-enabled', accountId: account.id, enabled });
    put({ ...account, enabled });
    changed({
      tone: 'success',
      text: enabled ? `${account.name} pode entrar de novo.` : `${account.name} não entra mais.`,
    });
  }
  async function enable(account: AccountViewV1) {
    setBusy(true);
    try {
      await setEnabled(account, true);
    } catch (error) {
      setNotice({ tone: 'danger', text: accountsFailureV1(error) });
    } finally {
      setBusy(false);
    }
  }

  /** What was confirmed is done here; the answer is why it did not work, or null. */
  async function run(ask: AccountAskV1, account: AccountViewV1, confirmName: string) {
    const accountId = account.id;
    try {
      if (ask === 'disable') await setEnabled(account, false);
      if (ask === 'reset-password') {
        const { password } = await requestAccountsV1({ operation: ask, accountId });
        setGiven({ account, password, licenceRefused: false });
        changed(null);
      }
      if (ask === 'end-sessions') {
        await requestAccountsV1({ operation: ask, accountId });
        changed({ tone: 'success', text: 'Sessões encerradas.' });
      }
      if (ask === 'reset-mfa') {
        const { remaining } = await requestAccountsV1({ operation: ask, accountId });
        setMethodsVersion((version) => version + 1);
        changed(
          remaining.length === 0
            ? { tone: 'success', text: 'No próximo login a pessoa cadastra o MFA de novo.' }
            : {
                tone: 'warning',
                text: `A Microsoft não deixou tirar: ${remaining.map(methodTextV1).join(', ')}. Um administrador tira no portal do Entra, em Métodos de autenticação.`,
              },
        );
      }
      if (ask === 'delete') {
        await requestAccountsV1({ operation: ask, accountId, confirmName: confirmName.trim() });
        panel.close();
        setData(
          (current) =>
            current && {
              ...current,
              accounts: current.accounts.filter(({ id }) => id !== accountId),
            },
        );
        changed({ tone: 'success', text: `A conta de ${account.name} foi excluída.` });
      }
      confirm.close();
      return null;
    } catch (error) {
      // The ten minutes went by with the window open: the password is asked again.
      if (error instanceof AccountsClientErrorV1 && error.state === 'sign-in-required') {
        await begin({ ask, accountId });
        return null;
      }
      return accountsFailureV1(error);
    }
  }

  function saved({ account, password, notLeft, licenceRefused }: AccountSavedV1) {
    form.close();
    put(account);
    if (password) {
      setGiven({ account, password, licenceRefused });
      changed(null);
      return;
    }
    const missed = [
      ...notLeft.map((group) => `continua no grupo ${group}`),
      ...(licenceRefused ? ['a Microsoft não deu a licença'] : []),
    ];
    changed(
      missed.length === 0
        ? { tone: 'success', text: 'Conta salva.' }
        : { tone: 'warning', text: `Conta salva, mas ${missed.join(' e ')}.` },
    );
  }

  // Kept while the panel closes on a deleted account.
  const current = data?.accounts.find(({ id }) => id === panel.shown) ?? confirm.shown?.account;

  return (
    // Room for the fixed bar on top, when the page comes back to this card.
    <Card ref={card} variant="default" className="mt-5 scroll-mt-16 overflow-hidden">
      <Card.Header className="border-b border-border/60">
        <div className="flex w-full flex-wrap items-center gap-3">
          <IdCard className="size-5 text-accent" aria-hidden="true" />
          <Card.Title>Contas</Card.Title>
          {data?.connected ? (
            <Button
              size="sm"
              variant="secondary"
              className="ml-auto"
              isPending={busy && !panel.isOpen}
              onPress={() => void begin({ ask: 'create' })}
            >
              <Plus className="size-4" aria-hidden="true" />
              Nova conta
            </Button>
          ) : null}
        </div>
      </Card.Header>
      <Card.Content className="grid gap-5 p-5 sm:p-6">
        <NoticeV1 notice={panel.isOpen ? null : notice} />
        {data === null && !failed ? (
          // As tall as the list it waits for, so the cards below stay where they are.
          <div className="grid min-h-[49.5rem] place-items-center sm:min-h-[42.5rem]">
            <Spinner size="sm" aria-label="Carregando contas" />
          </div>
        ) : null}
        {failed ? (
          <Alert status="danger">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>Contas indisponíveis</Alert.Title>
            </Alert.Content>
          </Alert>
        ) : null}
        {data ? (
          <>
            {data.connected ? null : (
              <Alert status="warning">
                <Alert.Indicator />
                <Alert.Content>
                  <Alert.Title>As contas ainda não foram ligadas</Alert.Title>
                  <Alert.Description>Por enquanto a lista é só para consulta.</Alert.Description>
                </Alert.Content>
              </Alert>
            )}
            <AccountListV1
              accounts={data.accounts}
              connected={data.connected}
              onOpen={(account) => {
                setNotice(null);
                panel.open(account.id);
              }}
              onRestored={(name, account) => {
                changed({ tone: 'success', text: `A conta de ${name} voltou.` });
                if (account) put(account);
                else void load();
              }}
            />
            <AccountHistoryV1 version={historyVersion} />
          </>
        ) : null}
      </Card.Content>

      {current && data ? (
        <AccountPanelV1
          account={current}
          connected={data.connected}
          notice={notice}
          busy={busy}
          methodsVersion={methodsVersion}
          isOpen={panel.isOpen}
          onClose={() => {
            setNotice(null);
            panel.close();
          }}
          onEdit={() => form.open({ account: current, key: Date.now() })}
          onEnable={() => void enable(current)}
          onAsk={(ask) =>
            ask === 'disable'
              ? confirm.open({ ask, account: current, key: Date.now() })
              : void begin({ ask, accountId: current.id })
          }
        />
      ) : null}
      {confirm.shown ? (
        <AccountConfirmV1
          key={confirm.shown.key}
          ask={confirm.shown.ask}
          account={confirm.shown.account}
          isOpen={confirm.isOpen}
          onClose={confirm.close}
          onConfirm={(typed) => run(confirm.shown!.ask, confirm.shown!.account, typed)}
        />
      ) : null}
      {form.shown && data ? (
        <AccountFormV1
          key={form.shown.key}
          account={form.shown.account}
          accounts={data.accounts}
          jobTitles={data.jobTitles}
          isOpen={form.isOpen}
          onClose={form.close}
          onSaved={saved}
        />
      ) : null}
      {given ? <ProvisionalPasswordV1 {...given} onClose={() => setGiven(null)} /> : null}
    </Card>
  );
}

const ROW_V1 = 'flex w-full items-center gap-3 px-4 py-3';
/** Name and e-mail at the left; the job title beside them, or under them on a phone. */
const TEXTS_V1 = 'grid min-w-0 flex-1 gap-x-4 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]';

function AccountListV1({
  accounts,
  connected,
  onOpen,
  onRestored,
}: Readonly<{
  accounts: readonly AccountViewV1[];
  connected: boolean;
  onOpen: (account: AccountViewV1) => void;
  /** The account is null while Entra does not show it yet. */
  onRestored: (name: string, account: AccountViewV1 | null) => void;
}>) {
  const [text, setText] = useState('');
  const [title, setTitle] = useState(ALL_TITLES_V1);
  const [situation, setSituation] = useState<SituationV1>('todas');

  const titles = useMemo(() => {
    const found = new Map<string, string>();
    for (const { jobTitle } of accounts)
      if (jobTitle && !found.has(cargoKeyV1(jobTitle))) found.set(cargoKeyV1(jobTitle), jobTitle);
    return [...found].sort((left, right) => PT_BR_COLLATOR_V1.compare(left[1], right[1]));
  }, [accounts]);
  const matches = (item: Pick<AccountViewV1, 'name' | 'email' | 'jobTitle'>) => {
    const key = cargoKeyV1(item.jobTitle ?? '') || NO_TITLE_V1;
    return (
      (title === ALL_TITLES_V1 || title === key) &&
      plainTextV1(`${item.name} ${item.email}`).includes(plainTextV1(text.trim()))
    );
  };
  const shown = accounts.filter(
    (account) =>
      matches(account) && (situation === 'todas' || account.enabled === (situation === 'ativas')),
  );

  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SearchField fullWidth aria-label="Buscar conta" value={text} onChange={setText}>
          <SearchField.Group>
            <SearchField.SearchIcon />
            <SearchField.Input placeholder="Nome ou e-mail" />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>
        <Select
          aria-label="Cargo"
          selectedKey={title}
          onSelectionChange={(key) => setTitle(String(key ?? ALL_TITLES_V1))}
        >
          <Select.Trigger className="min-h-11 w-full items-center">
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>
          <Select.Popover>
            <ListBox>
              {[
                [ALL_TITLES_V1, 'Todos os cargos'] as const,
                ...titles,
                [NO_TITLE_V1, 'Sem cargo'] as const,
              ].map(([key, label]) => (
                <ListBox.Item key={key} id={key} textValue={label}>
                  {label}
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox>
          </Select.Popover>
        </Select>
      </div>
      <ToggleButtonGroup
        aria-label="Situação"
        className="grid w-full grid-cols-2 gap-2 sm:flex sm:justify-start"
        size="sm"
        isDetached
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={[situation]}
        onSelectionChange={(keys) => {
          const next = SITUATIONS_V1.find(([id]) => keys.has(id));
          if (next) setSituation(next[0]);
        }}
      >
        {SITUATIONS_V1.map(([id, label]) => (
          <ToggleButton key={id} id={id} className="max-sm:w-full">
            {label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {situation === 'excluidas' ? (
        <DeletedAccountsV1 connected={connected} matches={matches} onRestored={onRestored} />
      ) : (
        <ul
          className="grid max-h-[32rem] divide-y divide-border/60 overflow-y-auto rounded-xl border border-border"
          aria-label="Contas"
        >
          {shown.map((account) => (
            <li key={account.id}>
              <Button
                variant="ghost"
                className={`h-auto rounded-none text-left whitespace-normal ${ROW_V1}`}
                onPress={() => onOpen(account)}
              >
                <span className={TEXTS_V1}>
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium">
                      {account.name}
                      <AccountChipsV1 account={account} />
                    </span>
                    <span className="block truncate text-xs font-normal text-muted">
                      {account.email}
                    </span>
                  </span>
                  <span className="self-center truncate text-xs font-normal text-muted sm:text-sm">
                    {account.jobTitle ?? 'Sem cargo'}
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden="true" />
              </Button>
            </li>
          ))}
          {shown.length === 0 ? (
            <li className="px-4 py-3 text-sm text-muted">Nenhuma conta.</li>
          ) : null}
        </ul>
      )}
    </div>
  );
}

/** The day Entra forgets a deleted account for good. */
const lastDayV1 = (deletedAt: string) =>
  new Date(Date.parse(deletedAt) + DELETED_ACCOUNT_DAYS_V1 * 86_400_000).toLocaleDateString(
    'pt-BR',
    { timeZone: SCHOOL_TIME_ZONE_V1 },
  );

function DeletedAccountsV1({
  connected,
  matches,
  onRestored,
}: Readonly<{
  connected: boolean;
  matches: (account: DeletedAccountV1) => boolean;
  onRestored: (name: string, account: AccountViewV1 | null) => void;
}>) {
  const [accounts, setAccounts] = useState<DeletedAccountV1[] | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [restoring, setRestoring] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    requestAccountsV1({ operation: 'deleted' }, controller.signal)
      .then((answer) => setAccounts(answer.accounts))
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError'))
          setFailure(accountsFailureV1(error));
      });
    return () => controller.abort();
  }, []);

  async function restore({ id, name }: DeletedAccountV1) {
    setRestoring(id);
    setFailure(null);
    try {
      const answer = await requestAccountsV1({ operation: 'restore', accountId: id });
      setAccounts((list) => list?.filter((account) => account.id !== id) ?? null);
      onRestored(name, answer.account);
    } catch (error) {
      setFailure(accountsFailureV1(error));
    } finally {
      setRestoring(null);
    }
  }

  const shown = accounts?.filter(matches) ?? [];
  return (
    <>
      <NoticeV1 notice={failure ? { tone: 'danger', text: failure } : null} />
      {accounts === null && !failure ? (
        <Spinner size="sm" aria-label="Carregando contas excluídas" />
      ) : null}
      {accounts ? (
        <ul
          className="grid max-h-[32rem] divide-y divide-border/60 overflow-y-auto rounded-xl border border-border"
          aria-label="Contas excluídas"
        >
          {shown.map((account) => (
            <li key={account.id} className={ROW_V1}>
              <span className={TEXTS_V1}>
                <span className="min-w-0">
                  <span className="block text-sm font-medium">{account.name}</span>
                  <span className="block truncate text-xs text-muted">{account.email}</span>
                </span>
                <span className="self-center text-xs text-muted sm:text-sm">
                  Some de vez em {lastDayV1(account.deletedAt)}
                </span>
              </span>
              {connected ? (
                <Button
                  size="sm"
                  variant="secondary"
                  aria-label={`Restaurar ${account.name}`}
                  isPending={restoring === account.id}
                  isDisabled={restoring !== null}
                  onPress={() => void restore(account)}
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Restaurar
                </Button>
              ) : null}
            </li>
          ))}
          {shown.length === 0 ? (
            <li className="px-4 py-3 text-sm text-muted">Nenhuma conta excluída.</li>
          ) : null}
        </ul>
      ) : null}
    </>
  );
}

const ACTION_LABELS_V1: Record<AccountChangeV1['action'], string> = {
  create: 'Criou',
  edit: 'Editou',
  disable: 'Desativou',
  enable: 'Reativou',
  'reset-password': 'Trocou a senha de',
  'end-sessions': 'Encerrou as sessões de',
  'reset-mfa': 'Refez o MFA de',
  delete: 'Excluiu',
  restore: 'Restaurou',
};
const OUTCOME_LABELS_V1: Record<AccountChangeV1['outcome'], string | null> = {
  done: null,
  partial: 'em parte',
  failed: 'falhou',
};

function AccountHistoryV1({ version }: Readonly<{ version: number }>) {
  const [isOpen, setOpen] = useState(false);
  return (
    <div>
      <Button size="sm" variant="ghost" onPress={() => setOpen(!isOpen)}>
        <History className="size-4" aria-hidden="true" />
        {isOpen ? 'Ocultar histórico' : 'Histórico'}
      </Button>
      {isOpen ? <AccountChangesV1 version={version} /> : null}
    </div>
  );
}
function AccountChangesV1({ version }: Readonly<{ version: number }>) {
  const [changes, setChanges] = useState<AccountChangeV1[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    requestAccountsV1({ operation: 'history' }, controller.signal)
      .then((answer) => {
        setChanges(answer.changes);
        setFailed(false);
      })
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setFailed(true);
      });
    return () => controller.abort();
  }, [version]);

  if (failed) return <p className="mt-2 text-sm text-danger">Histórico indisponível.</p>;
  if (changes === null) return <Spinner size="sm" aria-label="Carregando histórico" />;
  if (changes.length === 0) return <p className="mt-2 text-sm text-muted">Nenhuma mudança.</p>;
  return (
    <ul className="mt-2 grid gap-1 text-sm" aria-label="Histórico de contas">
      {changes.map((change, index) => {
        const outcome = OUTCOME_LABELS_V1[change.outcome];
        return (
          <li key={`${change.at}-${index}`} className="flex flex-wrap gap-x-2">
            <span className="tabular-nums text-muted">{formatDate(change.at)}</span>
            <span>
              {change.actor} · {ACTION_LABELS_V1[change.action]} {change.account}
              {change.detail ? ` (${change.detail})` : ''}
            </span>
            {outcome ? (
              <span className={change.outcome === 'failed' ? 'text-danger' : 'text-muted'}>
                ({outcome})
              </span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
