import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Button, Input, Label, Modal, TextField } from '@heroui/react';
import {
  Bot,
  ChevronRight,
  Cloud,
  ExternalLink,
  Folder,
  FolderOpen,
  FolderPlus,
  History,
  House,
  Link2,
  PanelsTopLeft,
  School,
  UserRoundX,
} from 'lucide-react';
import {
  TEACHERS_CLOUD_PANEL_PATH_V1,
  type CloudChangeLineV1,
  type CloudFolderOfV1,
  type CloudIndexV1,
  type CloudPanelChangeV1,
  type CloudPanelV1,
  type CloudPickV1,
  type CloudRefusalV1,
  type CloudTeacherV1,
} from '../../../shared/teachers/cloud-v1';
import { teachersPortalOfV1 } from '../../../shared/teachers/portal-v1';
import { inThisYearV1, isInTestYearV1 } from '../../shared/test-year/test-year-v1';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskEmptyV1,
  DeskGroupV1,
  DeskLinesSkeletonV1,
  DeskPanelV1,
  DeskPersonV1,
  DeskStatsV1,
  DeskStatV1,
  DeskTableV1,
  DeskV1,
  DeskValueV1,
} from '../../shared/ui/desk-v1';
import { usePanel } from './panel-data';
import { Confirm, Line, nameOf, Pick, TeacherAvatar, Toggle, when } from './parts';

const WHY: Readonly<Partial<Record<CloudRefusalV1, string>>> = {
  taken: 'Já existe uma pasta com esse nome.',
  gone: 'A pasta não está mais lá.',
  name: 'Esse nome não serve para uma pasta.',
  off: 'Escolha antes a pasta dos professores.',
  'inside-itself':
    'A pasta dos professores e as mostradas a todos não podem ficar uma dentro da outra.',
};
const AWAY = 'O OneDrive não respondeu.';
class CloudPanelError extends Error {}
async function ask<Answer>(
  query = '',
  change?: CloudPanelChangeV1,
  patience = 40_000,
): Promise<Answer> {
  const response = await fetch(`${TEACHERS_CLOUD_PANEL_PATH_V1}${query}`, {
    credentials: 'same-origin',
    cache: 'no-store',
    signal: AbortSignal.timeout(patience),
    ...(change && {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(change),
    }),
  });
  if (response.ok) return (await response.json()) as Answer;
  const told = (await response.json().catch(() => null)) as { reason?: CloudRefusalV1 } | null;
  throw new CloudPanelError((told?.reason && WHY[told.reason]) ?? AWAY);
}
const whyOf = (cause: unknown) => (cause instanceof CloudPanelError ? cause.message : AWAY);

type CloudValue = {
  cloud: CloudPanelV1;
  isBusy: boolean;
  change: (change: CloudPanelChangeV1) => Promise<boolean>;
};

/** Where it went, when it was to a folder of everybody. */
const into = ({ before }: CloudChangeLineV1) => (before ? ` em ${before}` : '');
/** What a change did, as the history tells it. */
const DID: Readonly<Record<CloudChangeLineV1['kind'], (line: CloudChangeLineV1) => string>> = {
  folder: (line) => `criou a pasta ${line.name}${into(line)}`,
  upload: (line) => `enviou ${line.name}${into(line)}`,
  rename: ({ name, before }) => `mudou o nome de ${before} para ${name}`,
  move: ({ name }) => `moveu ${name}`,
  copy: (line) => `copiou ${line.name}${into(line)}`,
  drop: ({ name }) => `excluiu ${name}`,
  restore: ({ name }) => `restaurou ${name}`,
  erase: ({ name }) => `apagou ${name} de vez`,
  send: ({ name, before, oid }) => (oid ? `enviou ${name} a ${before}` : `mostrou ${name} a todos`),
  unsend: ({ name }) => `parou de enviar ${name}`,
  version: ({ name }) => `voltou uma versão de ${name}`,
  write: (line) => `mudou ${line.name}${into(line)}`,
  link: ({ name }) => `ligou a pasta ${name}`,
  unlink: () => 'desligou a pasta',
  found: ({ name }) => `ligou sozinho a pasta ${name}`,
};

/** A folder of the OneDrive, found by going into the ones there are. */
function PickFolder({
  title,
  verb,
  onPick,
  onClose,
}: Readonly<{
  title: string;
  verb: string;
  onPick: (folder: CloudFolderOfV1) => void;
  onClose: () => void;
}>) {
  const [way, setWay] = useState<readonly CloudFolderOfV1[]>([]);
  const [folders, setFolders] = useState<readonly CloudFolderOfV1[] | null>(null);
  const [why, setWhy] = useState<string | null>(null);
  /** How many times it was asked again. */
  const [turn, setTurn] = useState(0);
  const here = way.at(-1);
  useEffect(() => {
    let isOld = false;
    setFolders(null);
    setWhy(null);
    ask<CloudPickV1>(`?pastas=${here?.id ?? ''}`, undefined, 15_000).then(
      (found) => isOld || setFolders(found.folders),
      (cause: unknown) => isOld || setWhy(whyOf(cause)),
    );
    return () => {
      isOld = true;
    };
  }, [here?.id, turn]);
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => open || onClose()}>
      <Modal.Container size="sm" placement="center">
        <Modal.Dialog>
          <Modal.CloseTrigger aria-label="Fechar" />
          <Modal.Header>
            <Modal.Heading>{title}</Modal.Heading>
          </Modal.Header>
          <Modal.Body>
            <nav className="tcloud-way" aria-label="Pastas">
              <button type="button" onClick={() => setWay([])}>
                <House size={14} aria-hidden="true" />
                OneDrive
              </button>
              {way.map((folder, index) => (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => setWay(way.slice(0, index + 1))}
                >
                  <ChevronRight size={13} aria-hidden="true" />
                  {folder.name}
                </button>
              ))}
            </nav>
            <ul className="tcloud-folders" aria-busy={!folders && !why}>
              {folders || why
                ? null
                : [1, 2, 3, 4, 5].map((line) => <li key={line} className="tcloud-coming" />)}
              {folders?.map((folder) => (
                <li key={folder.id}>
                  <button type="button" onClick={() => setWay([...way, folder])}>
                    <Folder size={16} aria-hidden="true" />
                    <span>{folder.name}</span>
                    <ChevronRight size={15} aria-hidden="true" />
                  </button>
                </li>
              ))}
              {folders?.length === 0 ? (
                <li className="tpanel-note">Nenhuma pasta aqui dentro.</li>
              ) : null}
              {why ? (
                <li className="tpanel-note">
                  <p>{why}</p>
                  <Button size="sm" variant="secondary" onPress={() => setTurn(turn + 1)}>
                    Tentar de novo
                  </Button>
                </li>
              ) : null}
            </ul>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onPress={onClose}>
              Cancelar
            </Button>
            <Button
              isDisabled={!here}
              onPress={() => {
                onPick(here!);
                onClose();
              }}
            >
              {verb}
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

/** A new folder for a teacher, with the name the others have: the first one of theirs. */
function NewFolder({
  name: person,
  onCreate,
  onClose,
}: Readonly<{ name: string; onCreate: (name: string) => void; onClose: () => void }>) {
  const [name, setName] = useState(person.split(' ')[0]!.toUpperCase());
  const create = () => {
    onCreate(name.trim());
    onClose();
  };
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => open || onClose()}>
      <Modal.Container size="sm" placement="center">
        <Modal.Dialog>
          <Modal.CloseTrigger aria-label="Fechar" />
          <Modal.Header>
            <Modal.Heading>Criar pasta para {person}</Modal.Heading>
          </Modal.Header>
          <Modal.Body>
            <form
              id="nova-pasta"
              onSubmit={(event) => {
                event.preventDefault();
                if (name.trim()) create();
              }}
            >
              <TextField value={name} onChange={setName} autoFocus>
                <Label>Nome da pasta</Label>
                <Input maxLength={80} />
              </TextField>
            </form>
            <p className="tpanel-note">
              No portal, ela já funciona. Para abrir os arquivos no Word e no Excel, compartilhe a
              pasta com a conta da pessoa no OneDrive.
            </p>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onPress={onClose}>
              Cancelar
            </Button>
            <Button type="submit" form="nova-pasta" isDisabled={!name.trim()}>
              Criar
            </Button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

/** What a person already sees is of them alone: giving them another folder, or none, asks first. */
function ChangeFolder({
  person,
  from,
  to,
  onYes,
  onClose,
}: Readonly<{
  person: string;
  from: string;
  to: { id: string; name: string } | null;
  onYes: (to: string | null) => void;
  onClose: () => void;
}>) {
  return to ? (
    <Confirm
      title={`Trocar a pasta de ${person}?`}
      yes="Trocar"
      onYes={() => onYes(to.id)}
      onClose={onClose}
    >
      {`No portal, esta pessoa passa a ver ${to.name} no lugar de ${from}.`}
    </Confirm>
  ) : (
    <Confirm
      title={`Desligar a pasta de ${person}?`}
      yes="Desligar"
      onYes={() => onYes(null)}
      onClose={onClose}
    >
      {`${from} deixa de aparecer no portal desta pessoa. Nenhum arquivo é apagado.`}
    </Confirm>
  );
}
/** The folder as the teacher sees it and, for who may open it, in the OneDrive. */
function OpenFolder({
  person,
  portal,
  web,
}: Readonly<{ person: string; portal: string; web: string | null }>) {
  return (
    <div className="tcloud-open">
      <Button
        isIconOnly
        size="sm"
        variant="ghost"
        aria-label={`Abrir a Nuvem de ${person}`}
        onPress={() => window.open(portal, '_blank')}
      >
        <PanelsTopLeft size={16} />
      </Button>
      {web ? (
        <Button
          isIconOnly
          size="sm"
          variant="ghost"
          aria-label={`Abrir a pasta de ${person} no OneDrive`}
          onPress={() => window.open(web, '_blank', 'noopener')}
        >
          <ExternalLink size={16} />
        </Button>
      ) : null}
    </div>
  );
}

const NONE = 'nenhuma';
/** A teacher and the folder of theirs: to be chosen among the ones of nobody, made or looked at. */
function TeacherLine({
  teacher,
  cloud,
  isBusy,
  change,
}: Readonly<{ teacher: CloudTeacherV1 }> & CloudValue) {
  const { panel } = usePanel();
  const [isNew, setNew] = useState(false);
  const [changing, setChanging] = useState<string | null>(null);
  const account = panel.teachers.find(({ oid }) => oid === teacher.oid);
  if (!account) return null;
  const { folder, suggested, oid, dropped } = teacher;
  const isStill = isBusy || !cloud.root;
  const guess = cloud.loose.find(({ id }) => id === suggested?.id);
  const link = (to: string | null) => void change({ operation: 'link', oid, folder: to });
  const items = [...(folder ? [folder, { id: NONE, name: 'Nenhuma' }] : []), ...cloud.loose].map(
    ({ id, name }) => ({ id, name }),
  );
  return (
    <tr className="table__row desk-line">
      <td className="table__cell tpanel-who">
        <DeskPersonV1
          photo={<TeacherAvatar oid={oid} name={account.name} />}
          name={account.name}
          note={account.email}
        />
      </td>
      <td className="table__cell">
        <div className="tcloud-folder">
          <Pick
            label={`Pasta de ${account.name}`}
            hidden
            items={items}
            value={folder?.id ?? null}
            empty={guess ? `${guess.name}?` : 'Escolher'}
            tone={folder ? undefined : 'warning'}
            isDisabled={isStill}
            onChange={(id) => (folder ? setChanging(id) : link(id))}
          />
          {guess ? (
            <Button size="sm" isDisabled={isBusy} onPress={() => link(guess.id)}>
              Confirmar
            </Button>
          ) : null}
          {folder ? null : (
            <Button
              isIconOnly
              size="sm"
              variant="secondary"
              aria-label={`Criar pasta para ${account.name}`}
              isDisabled={isStill}
              onPress={() => setNew(true)}
            >
              <FolderPlus size={16} />
            </Button>
          )}
        </div>
        {isNew ? (
          <NewFolder
            name={account.name}
            onCreate={(name) => void change({ operation: 'create', oid, name })}
            onClose={() => setNew(false)}
          />
        ) : null}
        {folder && changing ? (
          <ChangeFolder
            person={account.name}
            from={folder.name}
            to={changing === NONE ? null : items.find(({ id }) => id === changing)!}
            onYes={link}
            onClose={() => setChanging(null)}
          />
        ) : null}
      </td>
      <td className="table__cell desk-extra">
        <Shared {...teacher} />
      </td>
      <td className="table__cell desk-extra">{dropped || ''}</td>
      <td className="table__cell">
        {folder ? (
          <OpenFolder
            person={account.name}
            web={folder.web}
            portal={`${inThisYearV1(teachersPortalOfV1(oid, panel.year))}#nuvem`}
          />
        ) : null}
      </td>
    </tr>
  );
}
/** Whether the person's own account opens the files in Office: of their folder or of the one that may be theirs. */
function Shared({ folder, suggested, isShared }: CloudTeacherV1) {
  if (!folder && !suggested) return null;
  if (isShared === null) return <DeskValueV1>Não sei</DeskValueV1>;
  return isShared ? (
    <DeskValueV1 tone="success">Sim</DeskValueV1>
  ) : (
    <DeskValueV1 tone="warning">Falta</DeskValueV1>
  );
}

type Shown = 'todos' | 'com' | 'sem';
type Counted = Readonly<Record<Shown, readonly CloudTeacherV1[]>>;

const counted = new Intl.NumberFormat('pt-BR');
/** What the OneDrive shares with each account has to be looked for once, thing by thing: it goes on while the page is
 * open, and by itself from where it was when somebody comes back. */
function Search({
  index,
  isBusy,
  change,
}: Readonly<{ index: CloudIndexV1 }> & Pick<CloudValue, 'isBusy' | 'change'>) {
  const { read, shared, next } = index;
  const [isOn, setOn] = useState(read > 0 && next !== null);
  useEffect(() => {
    if (!isOn || isBusy) return;
    if (next === null) return setOn(false);
    // It rests between one part and the next: Microsoft counts what the school asks in a minute.
    const goOn = () => void change({ operation: 'index' }).then((went) => went || setOn(false));
    const timer = setTimeout(goOn, next * 1000);
    return () => clearTimeout(timer);
  }, [isOn, isBusy, index, change]);
  const many = `${counted.format(read)} itens lidos, ${counted.format(shared)} compartilhados`;
  return (
    <DeskGroupV1 label="Compartilhados com cada professor">
      <output className="tpanel-note">{read ? many : 'Falta ler o OneDrive uma vez.'}</output>
      {next === null ? (
        // What was only shared, and not changed, Microsoft may not tell.
        <Button
          size="sm"
          variant="secondary"
          isDisabled={isBusy}
          onPress={() => void change({ operation: 'index', again: true }).then(setOn)}
        >
          Ler de novo
        </Button>
      ) : (
        <Button size="sm" variant="secondary" isDisabled={isOn} onPress={() => setOn(true)}>
          {isOn ? 'Lendo' : 'Ler agora'}
        </Button>
      )}
    </DeskGroupV1>
  );
}

/** What the Nuvem does in the portal, and the folder that has the ones of the teachers. */
function Settings({
  cloud: { settings, root, index },
  isBusy,
  change,
  lists,
  shown,
  onShow,
  onPick,
}: Readonly<{ lists: Counted; shown: Shown; onShow: (shown: Shown) => void; onPick: () => void }> &
  CloudValue) {
  return (
    <DeskPanelV1
      icon={Cloud}
      title="OneDrive"
      note={
        isInTestYearV1
          ? 'Os mesmos arquivos de verdade, aqui também'
          : 'Os arquivos de cada professor no portal'
      }
    >
      <DeskGroupV1>
        <div className="tpanel-toggles">
          <Toggle
            label="Nuvem ligada no portal"
            value={settings.on}
            isDisabled={isBusy || !root}
            onChange={(on) => void change({ operation: 'settings', on })}
          />
          <Toggle
            label="Enviar arquivos a outro professor"
            value={settings.sends}
            isDisabled={isBusy}
            onChange={(sends) => void change({ operation: 'settings', sends })}
          />
          <Toggle
            label="Robô lê e muda arquivos"
            value={settings.robot}
            isDisabled={isBusy}
            onChange={(robot) => void change({ operation: 'settings', robot })}
          />
          <p className="tpanel-note">
            Do arquivo que o professor pede, o texto vai à inteligência artificial sem nome de
            aluno, CPF, telefone e e-mail. O resto, como endereço e nome de responsável, vai como
            está.
          </p>
        </div>
      </DeskGroupV1>
      <DeskGroupV1 label="Pasta dos professores">
        <div className="tcloud-root" data-missing={!root}>
          <FolderOpen size={17} aria-hidden="true" />
          <span>{root?.name ?? 'Falta escolher'}</span>
          {root?.web ? (
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label="Abrir no OneDrive"
              onPress={() => window.open(root.web!, '_blank', 'noopener')}
            >
              <ExternalLink size={15} />
            </Button>
          ) : null}
        </div>
        <Button
          size="sm"
          variant={root ? 'secondary' : 'primary'}
          isDisabled={isBusy}
          onPress={onPick}
        >
          {root ? 'Trocar' : 'Escolher'}
        </Button>
      </DeskGroupV1>
      <Search index={index} isBusy={isBusy} change={change} />
      <DeskGroupV1 label="Professores com pasta" columns={3}>
        <DeskChoiceV1<Shown>
          label="Professores com pasta"
          value={shown}
          onChange={onShow}
          items={[
            { id: 'todos', label: 'Todos', count: lists.todos.length },
            { id: 'com', label: 'Com', count: lists.com.length },
            { id: 'sem', label: 'Sem', count: lists.sem.length },
          ]}
        />
      </DeskGroupV1>
    </DeskPanelV1>
  );
}

function Stats({ lists, loose }: Readonly<{ lists: Counted; loose: number }>) {
  const { todos, com, sem } = lists;
  return (
    <DeskStatsV1 label="Pastas">
      <DeskStatV1
        icon={Link2}
        tone="success"
        label="Com pasta"
        value={com.length}
        note={`de ${todos.length}`}
        share={com.length / Math.max(1, todos.length)}
      />
      <DeskStatV1
        icon={UserRoundX}
        tone={sem.length ? 'warning' : 'neutral'}
        label="Sem pasta"
        value={sem.length}
      />
      <DeskStatV1
        icon={Folder}
        tone={loose ? 'warning' : 'neutral'}
        label="Pastas de ninguém"
        value={loose}
      />
    </DeskStatsV1>
  );
}

function Teachers({
  teachers,
  suggested,
  ...value
}: Readonly<{ teachers: readonly CloudTeacherV1[]; suggested: readonly CloudTeacherV1[] }> &
  CloudValue) {
  const pairs = suggested.map((one) => ({ oid: one.oid, folder: one.suggested!.id }));
  return (
    <DeskCardV1
      icon={Cloud}
      title="De quem é cada pasta"
      count={teachers.length}
      reading={value.isBusy}
      actions={
        pairs.length ? (
          <Button
            size="sm"
            isDisabled={value.isBusy}
            onPress={() => void value.change({ operation: 'link-suggested', pairs })}
          >
            {pairs.length === 1 ? 'Confirmar a sugerida' : `Confirmar as ${pairs.length} sugeridas`}
          </Button>
        ) : null
      }
    >
      {value.cloud.unread === null ? null : (
        // What it answered is for who looks after the system.
        <p className="tpanel-note" data-answer={value.cloud.unread}>
          A Microsoft não disse com quem algumas pastas estão compartilhadas.
        </p>
      )}
      {teachers.length ? (
        <DeskTableV1
          label="De quem é cada pasta"
          region="Professores e suas pastas"
          columns={[
            'Professor',
            'Pasta',
            ['Compartilhada com a conta', 'desk-extra'],
            ['Na lixeira', 'desk-extra'],
            'Abrir',
          ]}
        >
          {teachers.map((teacher) => (
            <TeacherLine key={teacher.oid} teacher={teacher} {...value} />
          ))}
        </DeskTableV1>
      ) : (
        <DeskEmptyV1 icon={Folder}>Nenhum professor.</DeskEmptyV1>
      )}
    </DeskCardV1>
  );
}

/** The folders every teacher sees in Compartilhados, where they also put things. */
function ForAll({
  cloud: { school, root },
  isBusy,
  change,
  onPick,
}: Readonly<{ onPick: () => void }> & CloudValue) {
  return (
    <DeskCardV1
      icon={School}
      title="Para todos os professores"
      count={school.length}
      actions={
        <Button size="sm" variant="secondary" isDisabled={isBusy || !root} onPress={onPick}>
          <FolderPlus size={15} aria-hidden="true" />
          Mostrar uma pasta
        </Button>
      }
    >
      {school.length ? (
        <ul className="tpanel-lines">
          {school.map(({ id, name, at }) => (
            <Line
              key={id}
              remove={`Parar de mostrar ${name}`}
              onRemove={() => void change({ operation: 'take-back', id })}
            >
              <strong>{name}</strong>
              <small>desde {when(at)}</small>
            </Line>
          ))}
        </ul>
      ) : (
        <DeskEmptyV1 icon={School}>Nenhuma pasta ainda.</DeskEmptyV1>
      )}
    </DeskCardV1>
  );
}

function Changes({ changes }: Readonly<{ changes: readonly CloudChangeLineV1[] }>) {
  const { teachers } = usePanel().panel;
  /** Who did it and, when it was in the folder of someone else, of whom. */
  const whoOf = ({ by, oid }: CloudChangeLineV1) =>
    !oid || teachers.find((one) => one.oid === oid)?.name === by
      ? by
      : `${by}, na pasta de ${nameOf(teachers, oid)}`;
  return (
    <DeskCardV1 icon={History} title="O que mudou" count={changes.length}>
      {changes.length ? (
        <ul className="tpanel-lines tpanel-long">
          {changes.map((line) => (
            <li key={line.id}>
              <span>
                <strong>{whoOf(line)}</strong>
                <small>
                  {line.isRobot ? <Bot size={13} aria-label="Pelo robô" /> : null}
                  {DID[line.kind](line)}, {when(line.at)}
                </small>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <DeskEmptyV1 icon={History}>Nada mudou ainda.</DeskEmptyV1>
      )}
    </DeskCardV1>
  );
}

/** Painel dos Professores › OneDrive: the folder each teacher sees in the portal's Nuvem, and what it does. */
export function CloudSection() {
  const [cloud, setCloud] = useState<CloudPanelV1 | null>(null);
  const [why, setWhy] = useState<string | null>(null);
  const [isBusy, setBusy] = useState(false);
  const [picking, setPicking] = useState<'root' | 'give' | null>(null);
  const [giving, setGiving] = useState<CloudFolderOfV1 | null>(null);
  const [shown, setShown] = useState<Shown>('todos');
  const turn = useRef(0);
  const change = useCallback(async (asked?: CloudPanelChangeV1) => {
    turn.current += 1;
    const mine = turn.current;
    setBusy(true);
    setWhy(null);
    try {
      const now = await ask<CloudPanelV1>('', asked);
      if (mine === turn.current) setCloud(now);
      return true;
    } catch (cause) {
      if (mine === turn.current) setWhy(whyOf(cause));
      return false;
    } finally {
      if (mine === turn.current) setBusy(false);
    }
  }, []);
  useEffect(() => void change(), [change]);

  const problem = why ? (
    <Alert status="danger">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>{why}</Alert.Title>
      </Alert.Content>
      <Button size="sm" variant="secondary" onPress={() => void change()}>
        Atualizar
      </Button>
    </Alert>
  ) : null;
  if (!cloud) return problem ?? <DeskLinesSkeletonV1 lines={10} />;

  const { teachers } = cloud;
  const without = teachers.filter(({ folder }) => !folder);
  const lists: Counted = {
    todos: teachers,
    com: teachers.filter(({ folder }) => folder),
    sem: without,
  };
  const value = { cloud, isBusy, change };
  return (
    <DeskV1
      panel={
        <Settings
          {...value}
          lists={lists}
          shown={shown}
          onShow={setShown}
          onPick={() => setPicking('root')}
        />
      }
    >
      <Stats lists={lists} loose={cloud.loose.length} />
      <Teachers
        {...value}
        teachers={lists[shown]}
        suggested={without.filter(({ suggested }) => suggested?.isOnly)}
      />
      <div className="tpanel-two">
        <ForAll {...value} onPick={() => setPicking('give')} />
        <Changes changes={cloud.changes} />
      </div>
      {picking === 'root' ? (
        <PickFolder
          title="Pasta que tem as dos professores"
          verb="Usar esta"
          onPick={({ id }) => void change({ operation: 'root', id })}
          onClose={() => setPicking(null)}
        />
      ) : null}
      {picking === 'give' ? (
        <PickFolder
          title="Mostrar a todos os professores"
          verb="Escolher esta"
          onPick={setGiving}
          onClose={() => setPicking(null)}
        />
      ) : null}
      {giving ? (
        <Confirm
          title={`Mostrar ${giving.name} a todos?`}
          yes="Mostrar"
          onYes={() => void change({ operation: 'give', id: giving.id })}
          onClose={() => setGiving(null)}
        >
          Todos os professores vão ver, baixar e copiar tudo o que está nessa pasta e nas de dentro
          dela, e também enviar arquivos e criar pastas. Cada um só muda e exclui o que ele mesmo
          enviou pelo portal.
        </Confirm>
      ) : null}
      {problem ? <div className="tcloud-problem">{problem}</div> : null}
    </DeskV1>
  );
}
