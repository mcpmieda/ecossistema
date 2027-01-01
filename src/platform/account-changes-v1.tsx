import { useCallback, useState, type ComponentProps } from 'react';
import type {
  AccountGroupV1,
  AccountMethodV1,
  AccountViewV1,
} from '../../shared/platform-accounts-v1';
import { lockActV1 } from '../../shared/platform-lock-v1';
import { GivenPasswordV1 } from './account-form-v1';
import { AccountConfirmV1, type AccountAskV1 } from './account-panel-v1';
import { accountsFailureV1, requestAccountsV1, undoneV1 } from './accounts-client-v1';
import type { Notice } from './groups-setting-v1';
import { askedNoticeV1 } from './lock-requests-v1';
import { usePasswordV1 } from './password-window-v1';

/** A window that keeps what it shows while it plays its closing. */
export function useWindowV1<T>() {
  const [shown, setShown] = useState<T | null>(null);
  const [isOpen, setOpen] = useState(false);
  const open = useCallback((next: T) => {
    setShown(next);
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);
  return { shown, isOpen, open, close };
}

/** Its job title put it in the group whose members administer the Centro. */
const isOfSecretariaV1 = (account: AccountViewV1, groups: readonly AccountGroupV1[]) =>
  groups.some(
    ({ id, role }) =>
      role === 'ADMINISTRADOR' && account.titleGroups.some((group) => group.id === id),
  );

type ChangeV1 = AccountAskV1 | 'enable';
/** What the question takes: the name, to delete; whether the person makes a password of their own. */
type TypedV1 = { confirmName: string; mustChange: boolean };
/**
 * What the Secretaria does to an account that exists, wherever it is shown: the question, the password
 * typed at Microsoft, the change and how it went. Draw `windows` once in the screen.
 */
export function useAccountChangesV1({
  groups,
  onTold,
  onDone,
}: Readonly<{
  groups: readonly AccountGroupV1[];
  /** How it went, to be shown; null takes away what was said before. */
  onTold: (notice: Notice) => void;
  /** `remaining`: what was left of an MFA redone. */
  onDone?: (change: ChangeV1, account: AccountViewV1, remaining: AccountMethodV1[]) => void;
}>) {
  const password = usePasswordV1();
  const confirm = useWindowV1<{ ask: AccountAskV1; account: AccountViewV1; key: number }>();
  const [busy, setBusy] = useState(false);
  // The password just given: forgotten as soon as its window closes.
  const [given, setGiven] = useState<Omit<
    ComponentProps<typeof GivenPasswordV1>,
    'onClose'
  > | null>(null);

  async function make(
    change: ChangeV1,
    account: AccountViewV1,
    { confirmName, mustChange }: TypedV1,
  ): Promise<Notice> {
    const accountId = account.id;
    switch (change) {
      case 'enable':
      case 'disable': {
        const enabled = change === 'enable';
        await requestAccountsV1({ operation: 'set-enabled', accountId, enabled });
        onDone?.(change, account, []);
        return {
          tone: 'success',
          text: enabled
            ? `${account.name} pode entrar de novo.`
            : `${account.name} não entra mais.`,
        };
      }
      case 'reset-password': {
        const answer = await requestAccountsV1({ operation: change, accountId, mustChange });
        setGiven({ ...answer, undone: null });
        return null;
      }
      case 'end-sessions':
        await requestAccountsV1({ operation: change, accountId });
        return { tone: 'success', text: 'Sessões encerradas.' };
      case 'reset-mfa': {
        const answer = await requestAccountsV1({ operation: change, accountId });
        onDone?.(change, account, answer.remaining);
        const undone = undoneV1(answer);
        return undone
          ? { tone: 'warning', text: undone }
          : { tone: 'success', text: 'No próximo login a pessoa cadastra o MFA de novo.' };
      }
      case 'delete':
        await requestAccountsV1({
          operation: change,
          accountId,
          confirmName: confirmName.trim(),
        });
        onDone?.(change, account, []);
        return { tone: 'success', text: `A conta de ${account.name} foi excluída.` };
    }
  }

  /** What was confirmed is done here; the answer is why it did not work, or null. */
  async function run(
    change: ChangeV1,
    account: AccountViewV1,
    typed: TypedV1,
  ): Promise<string | null> {
    const notConfirmed = await password.ask(
      change === 'reset-password' || change === 'reset-mfa' || change === 'delete'
        ? lockActV1(change, account.id)
        : null,
    );
    if (notConfirmed !== null) return notConfirmed;
    try {
      onTold(await make(change, account, typed));
    } catch (error) {
      const asked = askedNoticeV1(error);
      if (!asked) return accountsFailureV1(error);
      onTold(asked);
    }
    confirm.close();
    return null;
  }

  return {
    askPassword: password.ask,
    busy,
    /** The account last asked about. */
    asked: confirm.shown?.account,
    ask: (ask: AccountAskV1, account: AccountViewV1) =>
      confirm.open({ ask, account, key: Date.now() }),
    /** Nothing to confirm: it only gives back. */
    enable: async (account: AccountViewV1) => {
      setBusy(true);
      const failure = await run('enable', account, { confirmName: '', mustChange: false });
      if (failure !== null) onTold({ tone: 'danger', text: failure });
      setBusy(false);
    },
    give: setGiven,
    windows: (
      <>
        {confirm.shown ? (
          <AccountConfirmV1
            key={confirm.shown.key}
            ask={confirm.shown.ask}
            account={confirm.shown.account}
            isOfSecretaria={isOfSecretariaV1(confirm.shown.account, groups)}
            isOpen={confirm.isOpen}
            onClose={confirm.close}
            onConfirm={(typed) => run(confirm.shown!.ask, confirm.shown!.account, typed)}
          />
        ) : null}
        {given ? <GivenPasswordV1 {...given} onClose={() => setGiven(null)} /> : null}
        {password.dialog}
      </>
    ),
  };
}
