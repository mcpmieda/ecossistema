import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  Alert,
  AlertDialog,
  Button,
  Card,
  Chip,
  Input,
  Label,
  Modal,
  SearchField,
  Spinner,
  Table,
  TextField,
} from '@heroui/react';
import { History, Plus, Trash2, UserPlus, UsersRound } from 'lucide-react';
import {
  GROUP_DELETE_RESULTS_V1,
  GROUP_DESCRIPTION_MAX_V1,
  GROUP_NAME_MAX_V1,
  type GroupDeleteResultV1,
  type GroupChangeV1,
  type GroupPersonV1,
  type GroupRoleV1,
  type GroupViewV1,
} from '../../shared/platform-groups-v1';
import { ACCOUNT_EMAIL_PATTERN_V1 } from '../../shared/platform-access-v1';
import { failureTextV1, requestGroupsV1 } from './groups-client-v1';
import { askedNoticeV1, useLockApprovalsV1 } from './lock-requests-v1';
import { usePasswordV1, type AskPasswordV1 } from './password-window-v1';
import { takeReturnV1 } from './platform-call-v1';
import { formatDate } from './presentation';

/** A name compared without accents and without case. */
const normalizeNameV1 = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR');

const ROLE_LABELS_V1: Record<GroupRoleV1, string> = {
  ADMINISTRADOR: 'Secretaria',
  PROFESSOR: 'Professores',
  ALUNO: 'Alunos',
  APOIO: 'Apoio',
  VISITANTE: 'Visitante',
};
const ACTION_LABELS_V1: Record<GroupChangeV1['action'], string> = {
  'create-group': 'Criou o grupo',
  'add-member': 'Adicionou',
  'remove-member': 'Removeu',
  'delete-group': 'Excluiu o grupo',
  'save-rule': 'Salvou a regra',
  'delete-rule': 'Removeu a regra',
};
const OUTCOME_LABELS_V1: Record<GroupChangeV1['outcome'], string | null> = {
  done: null,
  unchanged: 'sem mudança',
  failed: 'falhou',
};

export type Notice = { tone: 'success' | 'warning' | 'danger'; text: string } | null;

const DELETE_NOTICES_V1: Record<GroupDeleteResultV1, NonNullable<Notice>> = {
  excluido: { tone: 'success', text: 'Grupo excluído.' },
  recusado: { tone: 'danger', text: 'A Microsoft recusou a exclusão para esta conta.' },
  cancelado: { tone: 'warning', text: 'Exclusão cancelada.' },
  falhou: { tone: 'danger', text: 'Não foi possível excluir o grupo. Tente de novo.' },
  'com-regras': {
    tone: 'warning',
    text: 'O grupo não foi excluído: uma regra por cargo ainda adiciona pessoas a ele.',
  },
};

function takeDeleteResultV1(): Notice {
  const result = takeReturnV1('grupos', GROUP_DELETE_RESULTS_V1);
  return result && DELETE_NOTICES_V1[result];
}

/** The result of a change in Grupos and Regras de grupos. */
export function NoticeV1({ notice }: Readonly<{ notice: Notice }>) {
  if (!notice) return null;
  return (
    <Alert status={notice.tone}>
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>{notice.text}</Alert.Title>
      </Alert.Content>
    </Alert>
  );
}

function countText(group: GroupViewV1) {
  if (group.memberCount === null) return null;
  const noun = group.memberCount === 1 ? 'membro' : 'membros';
  return `${group.memberCount.toLocaleString('pt-BR')} ${noun}`;
}

/** Configurações › Grupos (#1513): the Microsoft 365 groups the Secretaria manages from the Centro. */
export function GroupsSettingV1() {
  const [groups, setGroups] = useState<GroupViewV1[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [deleteNotice, setDeleteNotice] = useState<Notice>(takeDeleteResultV1);
  const password = usePasswordV1();
  const approvals = useLockApprovalsV1();

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const answer = await requestGroupsV1({ operation: 'list' }, signal);
      setGroups(answer.groups);
      setCanDelete(answer.canDelete);
      setFailed(false);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setFailed(true);
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load, approvals]);
  // Back from a deletion without reloading the page (the address changes only after the '#').
  useEffect(() => {
    const onHash = () => {
      const notice = takeDeleteResultV1();
      if (!notice) return;
      setDeleteNotice(notice);
      setSelected(null);
      void load();
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [load]);

  const current = groups?.find((group) => group.id === selected) ?? null;
  const updateCount = useCallback((groupId: string, delta: number) => {
    setGroups(
      (list) =>
        list?.map((group) =>
          group.id === groupId && group.memberCount !== null
            ? { ...group, memberCount: Math.max(0, group.memberCount + delta) }
            : group,
        ) ?? null,
    );
  }, []);

  return (
    <Card variant="default" className="mt-5 overflow-hidden">
      <Card.Header className="border-b border-border/60">
        <div className="flex w-full flex-wrap items-center gap-3">
          <UsersRound className="size-5 text-accent" aria-hidden="true" />
          <Card.Title>Grupos</Card.Title>
          <Button
            size="sm"
            variant="secondary"
            className="ml-auto"
            onPress={() => setCreating(true)}
          >
            <Plus className="size-4" aria-hidden="true" />
            Novo grupo
          </Button>
        </div>
      </Card.Header>
      <Card.Content className="grid gap-5 p-5 sm:p-6">
        <NoticeV1 notice={deleteNotice} />
        {groups === null && !failed ? <Spinner size="sm" aria-label="Carregando grupos" /> : null}
        {failed ? (
          <Alert status="danger">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>Grupos indisponíveis</Alert.Title>
            </Alert.Content>
          </Alert>
        ) : null}
        {groups ? (
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3" aria-label="Grupos">
            {groups.map((group) => (
              <li key={group.id}>
                <Button
                  variant={group.id === selected ? 'primary' : 'secondary'}
                  className="h-auto w-full flex-col items-start gap-1 whitespace-normal px-4 py-3 text-left"
                  aria-pressed={group.id === selected}
                  onPress={() => setSelected(group.id === selected ? null : group.id)}
                >
                  <span className="font-medium">{group.name}</span>
                  <span className="flex flex-wrap items-center gap-2 text-xs font-normal opacity-80">
                    {group.role ? ROLE_LABELS_V1[group.role] : 'Criado no Centro'}
                    {countText(group) ? <span>· {countText(group)}</span> : null}
                    {group.available ? null : <span>· indisponível</span>}
                  </span>
                </Button>
              </li>
            ))}
          </ul>
        ) : null}
        {current ? (
          <GroupDetailV1
            key={current.id}
            group={current}
            canDelete={canDelete && current.role === null}
            approvals={approvals}
            askPassword={password.ask}
            onCountChange={updateCount}
          />
        ) : null}
      </Card.Content>
      <CreateGroupV1
        isOpen={creating}
        askPassword={password.ask}
        onClose={() => setCreating(false)}
        onCreated={(group) => {
          setGroups((list) => [...(list ?? []), group]);
          setSelected(group.id);
          setCreating(false);
        }}
      />
      {password.dialog}
    </Card>
  );
}

function CreateGroupV1({
  isOpen,
  askPassword,
  onClose,
  onCreated,
}: Readonly<{
  isOpen: boolean;
  askPassword: AskPasswordV1;
  onClose: () => void;
  onCreated: (group: GroupViewV1) => void;
}>) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const close = () => {
    if (saving) return;
    setName('');
    setDescription('');
    setNotice(null);
    onClose();
  };
  const submitOnEnter = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' || saving || name.trim().length === 0) return;
    event.preventDefault();
    void create();
  };
  async function create() {
    setSaving(true);
    setNotice(null);
    const notConfirmed = await askPassword();
    if (notConfirmed !== null) {
      setNotice({ tone: 'danger', text: notConfirmed });
      setSaving(false);
      return;
    }
    try {
      const answer = await requestGroupsV1({
        operation: 'create-group',
        name: name.trim(),
        ...(description.trim() ? { description: description.trim() } : {}),
      });
      setName('');
      setDescription('');
      onCreated(answer.group);
    } catch (error) {
      setNotice({ tone: 'danger', text: failureTextV1(error) });
    } finally {
      setSaving(false);
    }
  }
  return (
    <Modal.Backdrop isOpen={isOpen} onOpenChange={(open) => (open ? undefined : close())}>
      <Modal.Container size="md" placement="center">
        <Modal.Dialog aria-label="Novo grupo">
          <Modal.Header>
            <Modal.Heading>Novo grupo</Modal.Heading>
          </Modal.Header>
          <Modal.Body className="grid gap-4">
            <TextField fullWidth isRequired>
              <Label>Nome</Label>
              <Input
                autoFocus
                value={name}
                maxLength={GROUP_NAME_MAX_V1}
                onChange={(event) => setName(event.currentTarget.value)}
                onKeyDown={submitOnEnter}
                autoComplete="off"
              />
            </TextField>
            <TextField fullWidth>
              <Label>Descrição</Label>
              <Input
                value={description}
                maxLength={GROUP_DESCRIPTION_MAX_V1}
                onChange={(event) => setDescription(event.currentTarget.value)}
                onKeyDown={submitOnEnter}
                autoComplete="off"
              />
            </TextField>
            <NoticeV1 notice={notice} />
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onPress={close} isDisabled={saving}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              isPending={saving}
              isDisabled={name.trim().length === 0}
              onPress={() => void create()}
            >
              Criar grupo
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

function GroupDetailV1({
  group,
  canDelete,
  approvals,
  askPassword,
  onCountChange,
}: Readonly<{
  group: GroupViewV1;
  canDelete: boolean;
  /** Goes up when a request is approved: the members may be others. */
  approvals: number;
  askPassword: AskPasswordV1;
  onCountChange: (groupId: string, delta: number) => void;
}>) {
  const [members, setMembers] = useState<GroupPersonV1[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState('');
  const [notice, setNotice] = useState<Notice>(null);
  const [removing, setRemoving] = useState<GroupPersonV1 | null>(null);
  const [removeOpen, setRemoveOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyVersion, setHistoryVersion] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    requestGroupsV1({ operation: 'members', groupId: group.id }, controller.signal)
      .then((answer) => {
        setMembers(answer.members);
        setFailed(false);
      })
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setFailed(true);
      });
    return () => controller.abort();
  }, [group.id, approvals, attempt]);

  const memberIds = useMemo(() => new Set(members?.map((member) => member.id)), [members]);
  const shown = useMemo(() => {
    const text = normalizeNameV1(filter.trim());
    if (!members || !text) return members ?? [];
    return members.filter((member) =>
      normalizeNameV1(
        `${member.name ?? ''} ${member.email ?? ''} ${member.jobTitle ?? ''}`,
      ).includes(text),
    );
  }, [members, filter]);

  /** The password first; what stopped it is told, and nothing is done. */
  async function begin(target: string): Promise<boolean> {
    setBusy(target);
    setNotice(null);
    const notConfirmed = await askPassword();
    if (notConfirmed === null) return true;
    setNotice({ tone: 'danger', text: notConfirmed });
    setBusy(null);
    return false;
  }

  async function add(email: string): Promise<boolean> {
    if (!(await begin(email))) return false;
    try {
      const answer = await requestGroupsV1({ operation: 'add-member', groupId: group.id, email });
      const name = answer.person.name ?? answer.person.email ?? email;
      // Shown once even if the list arrived meanwhile; the count changes only when Entra did.
      setMembers((list) =>
        list && !list.some((member) => member.id === answer.person.id)
          ? [...list, answer.person]
          : list,
      );
      if (answer.result === 'added') onCountChange(group.id, 1);
      setNotice({
        tone: 'success',
        text: answer.result === 'added' ? `${name} entrou no grupo.` : `${name} já está no grupo.`,
      });
      setHistoryVersion((value) => value + 1);
      return true;
    } catch (error) {
      const asked = askedNoticeV1(error);
      setNotice(asked ?? { tone: 'danger', text: failureTextV1(error) });
      return asked !== null;
    } finally {
      setBusy(null);
    }
  }

  async function remove(person: GroupPersonV1) {
    if (!(await begin(person.id))) return;
    try {
      const answer = await requestGroupsV1({
        operation: 'remove-member',
        groupId: group.id,
        personId: person.id,
      });
      setMembers((list) => list?.filter((member) => member.id !== person.id) ?? null);
      if (answer.result === 'removed') onCountChange(group.id, -1);
      setNotice({
        tone: 'success',
        text:
          answer.result === 'removed'
            ? `${person.name ?? person.email ?? 'A pessoa'} saiu do grupo.`
            : `${person.name ?? person.email ?? 'A pessoa'} já não estava no grupo.`,
      });
      setHistoryVersion((value) => value + 1);
    } catch (error) {
      setNotice({ tone: 'danger', text: failureTextV1(error) });
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="grid gap-4 rounded-2xl border border-border p-4" aria-label={group.name}>
      <header className="flex flex-wrap items-center gap-2">
        <h3 className="text-base font-semibold">{group.name}</h3>
        <Chip size="sm" variant="soft">
          <Chip.Label>{group.role ? ROLE_LABELS_V1[group.role] : 'Criado no Centro'}</Chip.Label>
        </Chip>
        {group.mail ? <span className="text-xs text-muted">{group.mail}</span> : null}
      </header>
      {group.description ? <p className="text-sm text-muted">{group.description}</p> : null}

      <AddPersonV1 memberIds={memberIds} busy={busy} onAdd={add} />
      <NoticeV1 notice={notice} />

      {members === null && !failed ? <Spinner size="sm" aria-label="Carregando membros" /> : null}
      {failed ? (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Membros indisponíveis</Alert.Title>
          </Alert.Content>
          <Button
            size="sm"
            variant="secondary"
            onPress={() => {
              setFailed(false);
              setAttempt((value) => value + 1);
            }}
          >
            Tentar novamente
          </Button>
        </Alert>
      ) : null}
      {members ? (
        <>
          {members.length > 8 || filter !== '' ? (
            <SearchField
              aria-label={`Filtrar membros de ${group.name}`}
              value={filter}
              onChange={setFilter}
              className="max-w-sm"
            >
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input placeholder="Filtrar membros" />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>
          ) : null}
          <Table>
            <Table.ScrollContainer className="max-h-[28rem] overflow-auto">
              <Table.Content aria-label={`Membros de ${group.name}`} className="min-w-[560px]">
                <Table.Header>
                  <Table.Column id="name" isRowHeader>
                    Nome
                  </Table.Column>
                  <Table.Column id="email">E-mail</Table.Column>
                  <Table.Column id="job">Cargo</Table.Column>
                  <Table.Column id="actions" className="w-12">
                    <span className="sr-only">Ações</span>
                  </Table.Column>
                </Table.Header>
                <Table.Body items={shown} renderEmptyState={() => 'Nenhum membro.'}>
                  {(member) => (
                    <Table.Row id={member.id} textValue={member.name ?? member.email ?? member.id}>
                      <Table.Cell>
                        <span className="font-medium">{member.name ?? '—'}</span>
                        {member.byRule ? (
                          <Chip size="sm" variant="soft" className="ml-2">
                            <Chip.Label>Por cargo</Chip.Label>
                          </Chip>
                        ) : null}
                        {member.enabled === false ? (
                          <Chip size="sm" variant="soft" color="warning" className="ml-2">
                            <Chip.Label>Conta desativada</Chip.Label>
                          </Chip>
                        ) : null}
                      </Table.Cell>
                      <Table.Cell>{member.email ?? '—'}</Table.Cell>
                      <Table.Cell>{member.jobTitle ?? '—'}</Table.Cell>
                      <Table.Cell>
                        <Button
                          size="sm"
                          variant="ghost"
                          isIconOnly
                          aria-label={`Remover ${member.name ?? member.email ?? ''} de ${group.name}`}
                          isPending={busy === member.id}
                          isDisabled={busy !== null}
                          onPress={() => {
                            setRemoving(member);
                            setRemoveOpen(true);
                          }}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </Button>
                      </Table.Cell>
                    </Table.Row>
                  )}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        </>
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <Button size="sm" variant="ghost" onPress={() => setHistoryOpen((open) => !open)}>
            <History className="size-4" aria-hidden="true" />
            {historyOpen ? 'Ocultar histórico' : 'Histórico'}
          </Button>
          {historyOpen ? <GroupHistoryV1 groupId={group.id} version={historyVersion} /> : null}
        </div>
        {canDelete ? (
          <Button size="sm" variant="danger-soft" onPress={() => setDeleting(true)}>
            <Trash2 className="size-4" aria-hidden="true" />
            Excluir grupo
          </Button>
        ) : null}
      </div>
      <DeleteGroupV1
        group={group}
        isOpen={deleting}
        askPassword={askPassword}
        onClose={() => setDeleting(false)}
      />

      <AlertDialog.Backdrop
        isOpen={removeOpen}
        onOpenChange={(open) => (open ? undefined : setRemoveOpen(false))}
      >
        <AlertDialog.Container size="sm" placement="center">
          <AlertDialog.Dialog>
            <AlertDialog.Header>
              <AlertDialog.Heading>Remover do grupo?</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              <p>
                {removing?.name ?? removing?.email} sai de {group.name}.
              </p>
              {removing?.byRule ? (
                <p className="mt-2">
                  O cargo desta pessoa tem uma regra para este grupo: a automação vai adicioná-la de
                  novo.
                </p>
              ) : null}
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button autoFocus variant="secondary" onPress={() => setRemoveOpen(false)}>
                Cancelar
              </Button>
              <Button
                variant="danger"
                onPress={() => {
                  setRemoveOpen(false);
                  if (removing) void remove(removing);
                }}
              >
                Remover
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </section>
  );
}

/** Finds a person by the start of the name or e-mail, or takes a whole e-mail as typed. */
function AddPersonV1({
  memberIds,
  busy,
  onAdd,
}: Readonly<{
  memberIds: ReadonlySet<string>;
  busy: string | null;
  onAdd: (email: string) => Promise<boolean>;
}>) {
  const [text, setText] = useState('');
  const [people, setPeople] = useState<GroupPersonV1[]>([]);
  const [searched, setSearched] = useState<string | null>(null);
  const [searchFailure, setSearchFailure] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const query = text.trim();
    if (timer.current) clearTimeout(timer.current);
    if (query.length < 2) {
      setPeople([]);
      setSearched(null);
      setSearchFailure(null);
      return;
    }
    const controller = new AbortController();
    timer.current = setTimeout(() => {
      requestGroupsV1({ operation: 'find-people', query }, controller.signal)
        .then((answer) => {
          setPeople(answer.people);
          setSearched(query);
          setSearchFailure(null);
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === 'AbortError') return;
          setPeople([]);
          setSearched(null);
          setSearchFailure(failureTextV1(error));
        });
    }, 300);
    return () => {
      controller.abort();
      if (timer.current) clearTimeout(timer.current);
    };
  }, [text]);

  const typed = text.trim().toLowerCase();
  const typedIsListed = people.some((person) => person.email?.toLowerCase() === typed);
  const addThen = (email: string) => {
    void onAdd(email).then((added) => {
      if (added) setText('');
    });
  };
  const nobody =
    searched !== null &&
    searched === text.trim() &&
    people.length === 0 &&
    !ACCOUNT_EMAIL_PATTERN_V1.test(typed);

  return (
    <div className="grid gap-2">
      <TextField fullWidth>
        <Label className="text-sm font-medium">Adicionar pessoa</Label>
        <Input
          value={text}
          placeholder="Nome ou e-mail"
          maxLength={100}
          onChange={(event) => setText(event.currentTarget.value)}
          autoComplete="off"
          spellCheck={false}
        />
      </TextField>
      {people.length > 0 || (ACCOUNT_EMAIL_PATTERN_V1.test(typed) && !typedIsListed) ? (
        <ul className="grid divide-y divide-border/60 rounded-xl border border-border">
          {people.map((person) => {
            const email = person.email ?? '';
            const member = memberIds.has(person.id);
            return (
              <li key={person.id} className="flex flex-wrap items-center gap-3 px-3 py-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{person.name ?? email}</p>
                  <p className="truncate text-xs text-muted">
                    {email}
                    {person.jobTitle ? ` · ${person.jobTitle}` : ''}
                  </p>
                </div>
                {member ? (
                  <Chip size="sm" variant="soft">
                    <Chip.Label>No grupo</Chip.Label>
                  </Chip>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    aria-label={`Adicionar ${person.name ?? email}`}
                    isPending={busy === email}
                    isDisabled={busy !== null || !email}
                    onPress={() => addThen(email)}
                  >
                    <UserPlus className="size-4" aria-hidden="true" />
                    Adicionar
                  </Button>
                )}
              </li>
            );
          })}
          {ACCOUNT_EMAIL_PATTERN_V1.test(typed) && !typedIsListed ? (
            <li className="flex flex-wrap items-center gap-3 px-3 py-2">
              <p className="min-w-0 flex-1 truncate text-sm">{typed}</p>
              <Button
                size="sm"
                variant="secondary"
                aria-label={`Adicionar ${typed}`}
                isPending={busy === typed}
                isDisabled={busy !== null}
                onPress={() => addThen(typed)}
              >
                <UserPlus className="size-4" aria-hidden="true" />
                Adicionar
              </Button>
            </li>
          ) : null}
        </ul>
      ) : null}
      {nobody ? <p className="text-sm text-muted">Nenhuma pessoa encontrada.</p> : null}
      {searchFailure ? <p className="text-sm text-danger">{searchFailure}</p> : null}
    </div>
  );
}

function GroupHistoryV1({ groupId, version }: Readonly<{ groupId: string; version: number }>) {
  const [changes, setChanges] = useState<GroupChangeV1[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    requestGroupsV1({ operation: 'history', groupId }, controller.signal)
      .then((answer) => {
        setChanges(answer.changes);
        setFailed(false);
      })
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === 'AbortError')) setFailed(true);
      });
    return () => controller.abort();
  }, [groupId, version]);

  if (failed) return <p className="mt-2 text-sm text-danger">Histórico indisponível.</p>;
  if (changes === null) return <Spinner size="sm" aria-label="Carregando histórico" />;
  if (changes.length === 0) return <p className="mt-2 text-sm text-muted">Nenhuma mudança.</p>;
  return (
    <ul className="mt-2 grid gap-1 text-sm" aria-label="Histórico do grupo">
      {changes.map((change, index) => {
        const outcome = OUTCOME_LABELS_V1[change.outcome];
        return (
          <li key={`${change.at}-${index}`} className="flex flex-wrap gap-x-2">
            <span className="tabular-nums text-muted">{formatDate(change.at)}</span>
            <span>
              {change.actor} · {ACTION_LABELS_V1[change.action]}
              {change.target ? ` ${change.target}` : ''}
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

/** Deleting needs the group's name typed, then the person's own Microsoft sign-in. */
function DeleteGroupV1({
  group,
  isOpen,
  askPassword,
  onClose,
}: Readonly<{
  group: GroupViewV1;
  isOpen: boolean;
  askPassword: AskPasswordV1;
  onClose: () => void;
}>) {
  const [typed, setTyped] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const close = () => {
    if (sending) return;
    setTyped('');
    setNotice(null);
    onClose();
  };
  useEffect(() => {
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) setSending(false);
    };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);
  async function start() {
    setSending(true);
    setNotice(null);
    const notConfirmed = await askPassword();
    if (notConfirmed !== null) {
      setNotice({ tone: 'danger', text: notConfirmed });
      setSending(false);
      return;
    }
    try {
      const answer = await requestGroupsV1({
        operation: 'delete-start',
        groupId: group.id,
        confirmName: typed.trim(),
      });
      window.location.assign(answer.authorizeUrl);
    } catch (error) {
      setNotice({ tone: 'danger', text: failureTextV1(error) });
      setSending(false);
    }
  }
  return (
    <AlertDialog.Backdrop isOpen={isOpen} onOpenChange={(open) => (open ? undefined : close())}>
      <AlertDialog.Container size="md" placement="center">
        <AlertDialog.Dialog>
          <AlertDialog.Header>
            <AlertDialog.Heading>Excluir {group.name}?</AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body className="grid gap-4">
            <p>
              O site do SharePoint e a caixa de e-mail do grupo também são excluídos. Tudo fica 30
              dias na lixeira do Microsoft 365.
            </p>
            <TextField fullWidth>
              <Label>Digite o nome do grupo</Label>
              <Input
                value={typed}
                onChange={(event) => setTyped(event.currentTarget.value)}
                autoComplete="off"
                spellCheck={false}
              />
            </TextField>
            <NoticeV1 notice={notice} />
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button autoFocus variant="secondary" onPress={close} isDisabled={sending}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              isPending={sending}
              isDisabled={typed.trim() !== group.name.trim()}
              onPress={() => void start()}
            >
              Excluir
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}
