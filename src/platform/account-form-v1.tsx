import { useState, type FormEvent } from 'react';
import {
  Alert,
  Button,
  Checkbox,
  ComboBox,
  Input,
  Label,
  ListBox,
  Modal,
  Select,
  TextField,
} from '@heroui/react';
import { Copy } from 'lucide-react';
import {
  ACCOUNT_DEPARTMENT_MAX_V1,
  ACCOUNT_JOB_TITLE_MAX_V1,
  ACCOUNT_LICENCES_V1,
  ACCOUNT_NAME_MAX_V1,
  NEW_ACCOUNT_EMAIL_PATTERN_V1,
  type AccountJobTitleV1,
  type AccountLicenceV1,
  type AccountViewV1,
} from '../../shared/platform-accounts-v1';
import { cargoKeyV1 } from '../../shared/platform-groups-v1';
import { LoginQrV1 } from './access-qr-v1';
import { accountsFailureV1, proposedEmailV1, requestAccountsV1 } from './accounts-client-v1';
import { NoticeV1, type Notice } from './groups-setting-v1';
import { askedNoticeV1 } from './lock-requests-v1';
import type { AskPasswordV1 } from './password-window-v1';

const LICENCE_LABELS_V1: Record<AccountLicenceV1 | 'none', string> = {
  faculty: 'A1 de professores e equipe',
  student: 'A1 de alunos',
  none: 'Sem licença',
};

/** What the form leaves once Microsoft took it: a password only for a new account. */
export type AccountSavedV1 = {
  account: AccountViewV1;
  password: string | null;
  /** Names of the groups the account could not be taken out of. */
  notLeft: string[];
  licenceRefused: boolean;
};

/** What a job title brings: administrator access, the groups of the old one to leave, a licence. */
function titleEffectsV1(
  jobTitle: string,
  account: AccountViewV1 | null,
  jobTitles: readonly AccountJobTitleV1[],
) {
  const key = cargoKeyV1(jobTitle);
  if (key === cargoKeyV1(account?.jobTitle ?? ''))
    return { givesAdmin: false, leaving: [], byTitle: 'faculty' as const };
  const leadsTo = jobTitles.filter(({ title }) => cargoKeyV1(title) === key);
  return {
    givesAdmin: leadsTo.some(({ role }) => role === 'ADMINISTRADOR'),
    leaving: (account?.titleGroups ?? []).filter(
      ({ id }) => !leadsTo.some(({ groupId }) => groupId === id),
    ),
    byTitle: leadsTo.some(({ role }) => role === 'ALUNO')
      ? ('student' as const)
      : ('faculty' as const),
  };
}

/** The titles the rules know and the accounts already have, each in the first way it was written. */
function knownTitlesV1(
  jobTitles: readonly AccountJobTitleV1[],
  accounts: readonly AccountViewV1[],
): [key: string, title: string][] {
  const titles = new Map<string, string>();
  for (const title of [
    ...jobTitles.map((known) => known.title),
    ...accounts.map(({ jobTitle, locked }) => (locked === 'admin' ? '' : (jobTitle ?? ''))),
  ]) {
    const key = cargoKeyV1(title);
    if (key && !titles.has(key)) titles.set(key, title);
  }
  return [...titles];
}

/** One check on its own line. */
function CheckV1({
  label,
  isSelected,
  onChange,
}: Readonly<{ label: string; isSelected: boolean; onChange: (selected: boolean) => void }>) {
  return (
    <Checkbox variant="secondary" isSelected={isSelected} onChange={onChange}>
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
        <span>{label}</span>
      </Checkbox.Content>
    </Checkbox>
  );
}

/** A new account, or the name, job title and department of one. */
export function AccountFormV1({
  account,
  accounts,
  jobTitles,
  isOpen,
  askPassword,
  onClose,
  onSaved,
  onAsked,
}: Readonly<{
  /** Null for a new one. */
  account: AccountViewV1 | null;
  accounts: readonly AccountViewV1[];
  jobTitles: readonly AccountJobTitleV1[];
  isOpen: boolean;
  askPassword: AskPasswordV1;
  onClose: () => void;
  onSaved: (saved: AccountSavedV1) => void;
  /** The job title makes an administrator: it waits for a second person. */
  onAsked: (notice: Notice) => void;
}>) {
  const [name, setName] = useState(account?.name ?? '');
  const [typedEmail, setTypedEmail] = useState<string | null>(null);
  const [jobTitle, setJobTitle] = useState(account?.jobTitle ?? '');
  const [department, setDepartment] = useState(account?.department ?? '');
  const [chosenLicence, setChosenLicence] = useState<AccountLicenceV1 | 'none' | null>(null);
  const [staysIn, setStaysIn] = useState<ReadonlySet<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const titleKey = cargoKeyV1(jobTitle);
  const effects = titleEffectsV1(jobTitle, account, jobTitles);
  const email = typedEmail ?? proposedEmailV1(name, accounts);
  const licence = chosenLicence ?? (account ? 'none' : effects.byTitle);
  const complete =
    account !== null || (titleKey !== '' && NEW_ACCOUNT_EMAIL_PATTERN_V1.test(email));
  const valid = name.trim() !== '' && complete;

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!valid || saving) return;
    setSaving(true);
    setFailure(null);
    const notConfirmed = await askPassword();
    if (notConfirmed !== null) {
      setFailure(notConfirmed);
      setSaving(false);
      return;
    }
    const typed = {
      name: name.trim(),
      jobTitle: jobTitle.trim(),
      department: department.trim(),
    };
    const person = { licence: licence === 'none' ? null : licence };
    try {
      const saved = account
        ? await requestAccountsV1({
            operation: 'edit',
            accountId: account.id,
            ...person,
            ...(typed.name !== account.name && { name: typed.name }),
            ...(typed.jobTitle !== (account.jobTitle ?? '') && { jobTitle: typed.jobTitle }),
            ...(typed.department !== (account.department ?? '') && {
              department: typed.department,
            }),
            leaveGroups: effects.leaving.map(({ id }) => id).filter((id) => !staysIn.has(id)),
          })
        : await requestAccountsV1({ operation: 'create', ...typed, ...person, email });
      onSaved({
        account: saved.account,
        password: 'password' in saved ? saved.password : null,
        notLeft: 'notLeft' in saved ? saved.notLeft : [],
        licenceRefused: person.licence !== null && !saved.account.licensed,
      });
    } catch (error) {
      const asked = askedNoticeV1(error);
      if (asked) return onAsked(asked);
      setFailure(accountsFailureV1(error));
      setSaving(false);
    }
  }

  const [heading, saves] = account ? ['Editar conta', 'Salvar'] : ['Nova conta', 'Criar conta'];
  return (
    <Modal.Backdrop
      isOpen={isOpen}
      onOpenChange={(open) => (open || saving ? undefined : onClose())}
    >
      <Modal.Container size="md" placement="center">
        <Modal.Dialog aria-label={heading}>
          <form className="contents" onSubmit={(event) => void save(event)}>
            <Modal.Header>
              <Modal.Heading>{heading}</Modal.Heading>
            </Modal.Header>
            <Modal.Body className="grid gap-4">
              <TextField fullWidth isRequired value={name} onChange={setName}>
                <Label>Nome</Label>
                <Input autoFocus maxLength={ACCOUNT_NAME_MAX_V1} autoComplete="off" />
              </TextField>
              {account ? null : (
                <TextField
                  fullWidth
                  isRequired
                  value={email}
                  onChange={(value) => setTypedEmail(value.trim().toLowerCase())}
                >
                  <Label>E-mail</Label>
                  <Input type="email" autoComplete="off" spellCheck={false} />
                </TextField>
              )}
              <ComboBox
                fullWidth
                allowsCustomValue
                isRequired={account === null}
                menuTrigger="focus"
                inputValue={jobTitle}
                onInputChange={setJobTitle}
              >
                <Label>Cargo</Label>
                <ComboBox.InputGroup>
                  <Input maxLength={ACCOUNT_JOB_TITLE_MAX_V1} autoComplete="off" />
                  <ComboBox.Trigger />
                </ComboBox.InputGroup>
                <ComboBox.Popover>
                  <ListBox>
                    {knownTitlesV1(jobTitles, accounts).map(([key, title]) => (
                      <ListBox.Item key={key} id={key} textValue={title}>
                        {title}
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    ))}
                  </ListBox>
                </ComboBox.Popover>
              </ComboBox>
              {effects.givesAdmin ? (
                <Alert status="warning">
                  <Alert.Indicator />
                  <Alert.Content>
                    <Alert.Title>Este cargo dá acesso de administrador ao Centro.</Alert.Title>
                    <Alert.Description>
                      Outra pessoa da Secretaria precisa aprovar.
                      {account ? '' : ' É ela que recebe a senha provisória.'}
                    </Alert.Description>
                  </Alert.Content>
                </Alert>
              ) : null}
              {effects.leaving.map((group) => (
                <CheckV1
                  key={group.id}
                  label={`Tirar de ${group.name}`}
                  isSelected={!staysIn.has(group.id)}
                  onChange={(selected) =>
                    setStaysIn(
                      (current) =>
                        new Set(
                          selected
                            ? [...current].filter((id) => id !== group.id)
                            : [...current, group.id],
                        ),
                    )
                  }
                />
              ))}
              <TextField fullWidth value={department} onChange={setDepartment}>
                <Label>Setor</Label>
                <Input maxLength={ACCOUNT_DEPARTMENT_MAX_V1} autoComplete="off" />
              </TextField>
              {account?.licensed ? null : (
                <Select
                  fullWidth
                  selectedKey={licence}
                  onSelectionChange={(key) =>
                    setChosenLicence(ACCOUNT_LICENCES_V1.find((known) => known === key) ?? 'none')
                  }
                >
                  <Label>Licença</Label>
                  <Select.Trigger>
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>
                  <Select.Popover>
                    <ListBox>
                      {[...ACCOUNT_LICENCES_V1, 'none' as const].map((item) => (
                        <ListBox.Item key={item} id={item} textValue={LICENCE_LABELS_V1[item]}>
                          {LICENCE_LABELS_V1[item]}
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                      ))}
                    </ListBox>
                  </Select.Popover>
                </Select>
              )}
              <NoticeV1 notice={failure ? { tone: 'danger', text: failure } : null} />
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onPress={onClose} isDisabled={saving}>
                Cancelar
              </Button>
              <Button type="submit" variant="primary" isPending={saving} isDisabled={!valid}>
                {effects.givesAdmin ? 'Pedir aprovação' : saves}
              </Button>
            </Modal.Footer>
          </form>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

/** A provisional password: on this screen once, and nowhere else. */
export function ProvisionalPasswordV1({
  account,
  password,
  licenceRefused,
  onClose,
}: Readonly<{
  account: Pick<AccountViewV1, 'name' | 'email'>;
  password: string;
  licenceRefused: boolean;
  onClose: () => void;
}>) {
  const [copied, setCopied] = useState(false);
  return (
    <Modal.Backdrop
      isOpen
      isDismissable={false}
      isKeyboardDismissDisabled
      onOpenChange={(open) => (open ? undefined : onClose())}
    >
      <Modal.Container size="sm" placement="center">
        <Modal.Dialog aria-label="Senha provisória">
          <Modal.Header>
            <Modal.Heading>Senha provisória</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="grid gap-3">
            <div>
              <p className="font-medium text-foreground">{account.name}</p>
              <p className="break-all text-sm text-muted">{account.email}</p>
            </div>
            <output className="block rounded-xl border border-border px-4 py-3 text-center font-mono text-xl tracking-wide text-foreground select-all">
              {password}
            </output>
            <p className="text-sm">Ela só aparece agora. A pessoa cria a própria ao entrar.</p>
            <LoginQrV1 email={account.email} />
            {licenceRefused ? (
              <NoticeV1
                notice={{
                  tone: 'warning',
                  text: 'A Microsoft não deu a licença. Confira se há A1 livre e tente em Editar.',
                }}
              />
            ) : null}
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onPress={() =>
                void navigator.clipboard
                  .writeText(password)
                  .then(() => setCopied(true))
                  .catch(() => undefined)
              }
            >
              <Copy className="size-4" aria-hidden="true" />
              {copied ? 'Copiada' : 'Copiar'}
            </Button>
            <Button variant="primary" onPress={onClose}>
              Já anotei
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
