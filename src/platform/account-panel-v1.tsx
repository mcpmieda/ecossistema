import { useEffect, useState, type ReactNode } from 'react';
import { AlertDialog, Button, Chip, Drawer, Input, Label, Spinner, TextField } from '@heroui/react';
import {
  KeyRound,
  LogOut,
  Pencil,
  QrCode,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import {
  hasOnlySmsV1,
  REDONE_METHODS_V1,
  SMS_ENDS_V1,
  type AccountMethodV1,
  type AccountViewV1,
} from '../../shared/platform-accounts-v1';
import { KeepsPasswordV1 } from './account-form-v1';
import { accountsFailureV1, methodTextV1, requestAccountsV1 } from './accounts-client-v1';
import { NoticeV1, type Notice } from './groups-setting-v1';

/** What the panel asks to be confirmed before it is done. */
export type AccountAskV1 = 'reset-password' | 'end-sessions' | 'reset-mfa' | 'disable' | 'delete';

/** What tells an account apart from an ordinary one. */
export function AccountChipsV1({ account }: Readonly<{ account: AccountViewV1 }>) {
  return (
    <>
      {account.locked ? (
        <Chip size="sm" variant="soft" color={account.locked === 'admin' ? 'accent' : 'default'}>
          <Chip.Label>{account.locked === 'admin' ? 'Administrador' : 'Você'}</Chip.Label>
        </Chip>
      ) : null}
      {account.enabled ? null : (
        <Chip size="sm" variant="soft" color="warning">
          <Chip.Label>Desativada</Chip.Label>
        </Chip>
      )}
      {account.licensed ? null : (
        <Chip size="sm" variant="soft">
          <Chip.Label>Sem licença</Chip.Label>
        </Chip>
      )}
    </>
  );
}

/** The ways the person proves who they are, read when the panel opens. */
export function AccountMethodsV1({
  accountId,
  left,
  children,
}: Readonly<{
  accountId: string;
  /** What was left of the MFA just redone: Entra goes on telling the others for some seconds. */
  left: AccountMethodV1[] | null;
  /** The button, given whether there is something to redo. */
  children: (redoable: boolean) => ReactNode;
}>) {
  const [read, setRead] = useState<AccountMethodV1[] | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    requestAccountsV1({ operation: 'methods', accountId }, controller.signal)
      .then((answer) => {
        setRead(answer.methods);
        setFailure(null);
      })
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError'))
          setFailure(accountsFailureV1(error));
      });
    return () => controller.abort();
  }, [accountId]);
  const methods =
    read && left
      ? [...read.filter(({ kind }) => !REDONE_METHODS_V1.includes(kind)), ...left]
      : read;

  return (
    <section className="grid gap-3" aria-label="MFA">
      <h3 className="text-sm font-semibold">MFA</h3>
      {failure ? <p className="text-sm text-danger">{failure}</p> : null}
      {methods === null && !failure ? <Spinner size="sm" aria-label="Carregando MFA" /> : null}
      {methods ? (
        <ul className="grid gap-1 text-sm" aria-label="Métodos cadastrados">
          {methods.map((method, index) => (
            <li key={`${method.kind}-${index}`}>{methodTextV1(method)}</li>
          ))}
          {methods.length === 0 ? <li className="text-muted">Nada cadastrado.</li> : null}
        </ul>
      ) : null}
      {hasOnlySmsV1(methods?.map(({ kind }) => kind) ?? []) ? (
        <p className="text-sm text-muted">
          O SMS não vale a partir de {SMS_ENDS_V1}. Falta a chave de acesso.
        </p>
      ) : null}
      {children(methods?.some(({ kind }) => REDONE_METHODS_V1.includes(kind)) ?? false)}
    </section>
  );
}

/** One account: what it is, and what the Secretaria may do with it. */
export function AccountPanelV1({
  account,
  connected,
  notice,
  busy,
  methodsLeft,
  isOpen,
  onClose,
  onEdit,
  onEnable,
  onAsk,
  onQr,
}: Readonly<{
  account: AccountViewV1;
  connected: boolean;
  notice: Notice;
  busy: boolean;
  /** What was left of the MFA just redone; null when it was not. */
  methodsLeft: AccountMethodV1[] | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: () => void;
  onEnable: () => void;
  onAsk: (ask: AccountAskV1) => void;
  onQr: () => void;
}>) {
  const facts = [
    ['Cargo', account.jobTitle ?? '—'],
    ['Setor', account.department ?? '—'],
  ] as const;
  const action = (ask: AccountAskV1, icon: ReactNode, label: string) => (
    <Button
      variant="secondary"
      className="w-full justify-start"
      isDisabled={busy}
      onPress={() => onAsk(ask)}
    >
      {icon}
      {label}
    </Button>
  );
  return (
    <Drawer.Backdrop isOpen={isOpen} onOpenChange={(open) => (open ? undefined : onClose())}>
      <Drawer.Content placement="right">
        <Drawer.Dialog aria-label={`Conta de ${account.name}`}>
          <Drawer.CloseTrigger aria-label="Fechar" />
          <Drawer.Header>
            <Drawer.Heading>{account.name}</Drawer.Heading>
            <p className="break-all text-sm text-muted">{account.email}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              <AccountChipsV1 account={account} />
            </div>
          </Drawer.Header>
          <Drawer.Body className="grid content-start gap-6">
            <NoticeV1 notice={notice} />
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
              {facts.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-muted">{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {account.locked === 'admin' ? (
              <p className="text-sm text-muted">Só pode ser mudada no portal da Microsoft.</p>
            ) : null}
            {account.locked === 'self' ? (
              <p className="text-sm text-muted">Outra pessoa da Secretaria faz as mudanças.</p>
            ) : null}
            {account.enabled ? (
              <Button variant="secondary" className="w-full justify-start" onPress={onQr}>
                <QrCode className="size-4" aria-hidden="true" />
                QR para o celular
              </Button>
            ) : null}
            {connected && account.locked === null ? (
              <>
                <section className="grid gap-2" aria-label="Conta">
                  <Button
                    variant="primary"
                    className="w-full justify-start"
                    isDisabled={busy}
                    onPress={onEdit}
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                    Editar
                  </Button>
                  {action(
                    'reset-password',
                    <KeyRound className="size-4" aria-hidden="true" />,
                    'Trocar senha',
                  )}
                  {action(
                    'end-sessions',
                    <LogOut className="size-4" aria-hidden="true" />,
                    'Encerrar sessões',
                  )}
                  {account.enabled ? (
                    action('disable', <UserX className="size-4" aria-hidden="true" />, 'Desativar')
                  ) : (
                    <Button
                      variant="secondary"
                      className="w-full justify-start"
                      isPending={busy}
                      onPress={onEnable}
                    >
                      <UserCheck className="size-4" aria-hidden="true" />
                      Reativar
                    </Button>
                  )}
                </section>
                <AccountMethodsV1 accountId={account.id} left={methodsLeft}>
                  {(redoable) => (
                    <Button
                      variant="secondary"
                      className="w-full justify-start"
                      isDisabled={busy || !redoable}
                      onPress={() => onAsk('reset-mfa')}
                    >
                      <ShieldCheck className="size-4" aria-hidden="true" />
                      Refazer o MFA
                    </Button>
                  )}
                </AccountMethodsV1>
                <Button
                  variant="danger-soft"
                  className="w-full justify-start"
                  isDisabled={busy}
                  onPress={() => onAsk('delete')}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  Excluir conta
                </Button>
              </>
            ) : null}
          </Drawer.Body>
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  );
}

const ASKS_V1: Record<AccountAskV1, { title: string; body: string; confirm: string }> = {
  'reset-password': {
    title: 'Trocar a senha',
    body: 'A senha atual deixa de valer. A nova aparece uma vez só.',
    confirm: 'Trocar senha',
  },
  'end-sessions': {
    title: 'Encerrar as sessões',
    body: 'A pessoa sai de todos os aparelhos e precisa entrar de novo.',
    confirm: 'Encerrar sessões',
  },
  'reset-mfa': {
    title: 'Refazer o MFA',
    body: 'Os métodos cadastrados saem. A pessoa cadastra de novo no próximo login.',
    confirm: 'Refazer o MFA',
  },
  disable: {
    title: 'Desativar a conta',
    body: 'A pessoa deixa de entrar em tudo da escola. Nada é apagado.',
    confirm: 'Desativar',
  },
  delete: {
    title: 'Excluir a conta',
    body: 'Ela fica 30 dias em Excluídas. Depois, o e-mail e o OneDrive da pessoa são apagados.',
    confirm: 'Excluir',
  },
};

/** Asks before a change; deleting also asks for the person's name. */
export function AccountConfirmV1({
  ask,
  account,
  isOfSecretaria,
  isOpen,
  onClose,
  onConfirm,
}: Readonly<{
  ask: AccountAskV1;
  account: AccountViewV1;
  /** Somebody of the Secretaria always makes a password of their own. */
  isOfSecretaria: boolean;
  isOpen: boolean;
  onClose: () => void;
  /** Resolves with why it did not work, or null. */
  onConfirm: (typed: { confirmName: string; mustChange: boolean }) => Promise<string | null>;
}>) {
  const [typed, setTyped] = useState('');
  const [keepsPassword, setKeepsPassword] = useState(true);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const { title, body, confirm } = ASKS_V1[ask];
  const send = async () => {
    setSending(true);
    setFailure(null);
    setFailure(await onConfirm({ confirmName: typed, mustChange: !keepsPassword }));
    setSending(false);
  };
  return (
    <AlertDialog.Backdrop
      isOpen={isOpen}
      onOpenChange={(open) => (open || sending ? undefined : onClose())}
    >
      <AlertDialog.Container size="sm" placement="center">
        <AlertDialog.Dialog>
          <AlertDialog.Header>
            <AlertDialog.Heading>
              {title} de {account.name}?
            </AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body className="grid gap-4">
            <p>{body}</p>
            {ask === 'delete' ? (
              <TextField fullWidth value={typed} onChange={setTyped}>
                <Label>Digite o nome da conta</Label>
                <Input autoComplete="off" spellCheck={false} />
              </TextField>
            ) : null}
            {ask === 'reset-password' && !isOfSecretaria ? (
              <KeepsPasswordV1 isSelected={keepsPassword} onChange={setKeepsPassword} />
            ) : null}
            <NoticeV1 notice={failure ? { tone: 'danger', text: failure } : null} />
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button autoFocus variant="secondary" onPress={onClose} isDisabled={sending}>
              Cancelar
            </Button>
            <Button
              variant={ask === 'delete' || ask === 'disable' ? 'danger' : 'primary'}
              isPending={sending}
              isDisabled={ask === 'delete' && typed.trim() !== account.name.trim()}
              onPress={() => void send()}
            >
              {confirm}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}
