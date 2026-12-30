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
  type AccountGroupV1,
  type AccountJobTitleV1,
  type AccountLicenceV1,
  type AccountsResponseV1,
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

/** What the form leaves once Microsoft took it. */
export type AccountSavedV1 = Extract<AccountsResponseV1, { operation: 'create' | 'edit' }>;

/** What a job title brings: the groups to enter, the ones of the old title to leave, a licence. */
function titleEffectsV1(
  jobTitle: string,
  account: AccountViewV1 | null,
  jobTitles: readonly AccountJobTitleV1[],
) {
  const key = cargoKeyV1(jobTitle);
  if (key === cargoKeyV1(account?.jobTitle ?? ''))
    return { givesAdmin: false, entering: [], leaving: [], byTitle: 'faculty' as const };
  const leadsTo = jobTitles.filter(({ title }) => cargoKeyV1(title) === key);
  return {
    givesAdmin: leadsTo.some(({ role }) => role === 'ADMINISTRADOR'),
    entering: leadsTo.map(({ groupId }) => groupId),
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

/** The next set, with this id in it or not. */
const withV1 = (id: string, isIn: boolean) => (current: ReadonlySet<string>) =>
  new Set(isIn ? [...current, id] : [...current].filter((other) => other !== id));

/** One check on its own line. */
function CheckV1({
  label,
  isSelected,
  isDisabled = false,
  onChange,
}: Readonly<{
  label: string;
  isSelected: boolean;
  isDisabled?: boolean;
  onChange: (selected: boolean) => void;
}>) {
  return (
    <Checkbox
      variant="secondary"
      isSelected={isSelected}
      isDisabled={isDisabled}
      onChange={onChange}
    >
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
        <span>{label}</span>
      </Checkbox.Content>
    </Checkbox>
  );
}

/** The same choice as in Microsoft's own screen: here it comes ticked, and the person goes on with the
 * password given. */
export const KeepsPasswordV1 = (
  props: Readonly<{ isSelected: boolean; onChange: (selected: boolean) => void }>,
) => <CheckV1 label="A pessoa não precisa criar outra senha" {...props} />;

/** A new account, or the name, job title and department of one. */
export function AccountFormV1({
  account,
  accounts,
  jobTitles,
  groups,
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
  groups: readonly AccountGroupV1[];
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
  const [chosenGroups, setChosenGroups] = useState<ReadonlySet<string>>(new Set());
  const [keepsPassword, setKeepsPassword] = useState(true);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const titleKey = cargoKeyV1(jobTitle);
  const effects = titleEffectsV1(jobTitle, account, jobTitles);
  const email = typedEmail ?? proposedEmailV1(name, accounts);
  const licence = chosenLicence ?? (account ? 'none' : effects.byTitle);
  const givesAdmin =
    effects.givesAdmin ||
    groups.some(({ id, role }) => role === 'ADMINISTRADOR' && chosenGroups.has(id));
  const isInGroup = groups.some(({ id }) => effects.entering.includes(id) || chosenGroups.has(id));
  const complete =
    account !== null || (titleKey !== '' && isInGroup && NEW_ACCOUNT_EMAIL_PATTERN_V1.test(email));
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
      const saved: AccountSavedV1 = account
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
        : await requestAccountsV1({
            operation: 'create',
            ...typed,
            ...person,
            email,
            groups: [...chosenGroups],
            mustChange: !keepsPassword,
          });
      onSaved(saved);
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
              {givesAdmin ? (
                <Alert status="warning">
                  <Alert.Indicator />
                  <Alert.Content>
                    <Alert.Title>A conta terá acesso de administrador ao Centro.</Alert.Title>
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
                  onChange={(selected) => setStaysIn(withV1(group.id, !selected))}
                />
              ))}
              {account || groups.length === 0 ? null : (
                <fieldset className="grid gap-2 sm:grid-cols-2">
                  <legend className="label label--required mb-2">Grupos</legend>
                  {groups.map((group) => {
                    // The flow would put the person back in the ones of the job title.
                    const isOfTitle = effects.entering.includes(group.id);
                    return (
                      <CheckV1
                        key={group.id}
                        label={group.name}
                        isSelected={isOfTitle || chosenGroups.has(group.id)}
                        isDisabled={isOfTitle}
                        onChange={(selected) => setChosenGroups(withV1(group.id, selected))}
                      />
                    );
                  })}
                </fieldset>
              )}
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
              {account || givesAdmin ? null : (
                <KeepsPasswordV1 isSelected={keepsPassword} onChange={setKeepsPassword} />
              )}
              <NoticeV1 notice={failure ? { tone: 'danger', text: failure } : null} />
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onPress={onClose} isDisabled={saving}>
                Cancelar
              </Button>
              <Button type="submit" variant="primary" isPending={saving} isDisabled={!valid}>
                {givesAdmin ? 'Pedir aprovação' : saves}
              </Button>
            </Modal.Footer>
          </form>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

/** The password of an account: on this screen once, and nowhere else. */
export function GivenPasswordV1({
  account,
  password,
  mustChange,
  undone,
  onClose,
}: Readonly<{
  account: Pick<AccountViewV1, 'name' | 'email'>;
  password: string;
  /** It opens only the first sign-in. */
  mustChange: boolean;
  /** What of the new account Microsoft did not do. */
  undone: string | null;
  onClose: () => void;
}>) {
  const [copied, setCopied] = useState(false);
  const heading = mustChange ? 'Senha provisória' : 'Senha da conta';
  return (
    <Modal.Backdrop
      isOpen
      isDismissable={false}
      isKeyboardDismissDisabled
      onOpenChange={(open) => (open ? undefined : onClose())}
    >
      <Modal.Container size="sm" placement="center">
        <Modal.Dialog aria-label={heading}>
          <Modal.Header>
            <Modal.Heading>{heading}</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="grid gap-3">
            <div>
              <p className="font-medium text-foreground">{account.name}</p>
              <p className="break-all text-sm text-muted">{account.email}</p>
            </div>
            <output className="block rounded-xl border border-border px-4 py-3 text-center font-mono text-xl tracking-wide text-foreground select-all">
              {password}
            </output>
            <p className="text-sm">
              Ela só aparece agora.{' '}
              {mustChange
                ? 'A pessoa cria a própria ao entrar.'
                : 'A pessoa entra com ela, sem criar outra.'}
            </p>
            <LoginQrV1 email={account.email} />
            <NoticeV1 notice={undone ? { tone: 'warning', text: undone } : null} />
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
