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
  type CloudPanelChangeV1,
  type CloudPanelV1,
  type CloudPickV1,
  type CloudRefusalV1,
  type CloudTeacherV1,
} from '../../../shared/teachers/cloud-v1';
import { teachersPortalOfV1 } from '../../../shared/teachers/portal-v1';
import { inThisYearV1 } from '../../shared/test-year/test-year-v1';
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
  'inside-itself': 'Essa pasta tem as pastas dos professores: não pode ser mostrada a todos.',
};
const AWAY = 'O OneDrive não respondeu.';
class CloudPanelError extends Error {}
async function ask<Answer>(query = '', change?: CloudPanelChangeV1): Promise<Answer> {
  const response = await fetch(`${TEACHERS_CLOUD_PANEL_PATH_V1}${query}`, {
    credentials: 'same-origin',
    cache: 'no-store',
    signal: AbortSignal.timeout(40_000),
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

/** What a change did, as the history tells it. */
const DID: Readonly<Record<CloudChangeLineV1['kind'], (line: CloudChangeLineV1) => string>> = {
  folder: ({ name }) => `criou a pasta ${name}`,
  upload: ({ name }) => `enviou ${name}`,
  rename: ({ name, before }) => `mudou o nome de ${before} para ${name}`,
  move: ({ name }) => `moveu ${name}`,
  copy: ({ name }) => `copiou ${name}`,
  drop: ({ name }) => `excluiu ${name}`,
  restore: ({ name }) => `restaurou ${name}`,
  erase: ({ name }) => `apagou ${name} de vez`,
  send: ({ name, before, oid }) => `${oid ? `enviou ${name} a ${before}` : `mostrou ${name} a todos`}`,
  unsend: ({ name }) => `parou de enviar ${name}`,
  version: ({ name }) => `voltou uma versão de ${name}`,
  write: ({ name }) => `mudou ${name}`,
  link: ({ name }) => `ligou a pasta ${name}`,
  unlink: () => 'desligou a pasta',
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
  const here = way.at(-1);
  useEffect(() => {
    let isOld = false;
    setFolders(null);
    setWhy(null);
    ask<CloudPickV1>(`?pastas=${here?.id ?? ''}`).then(
      (found) => isOld || setFolders(found.folders),
      (cause: unknown) => isOld || setWhy(whyOf(cause)),
    );
    return () => {
      isOld = true;
    };
  }, [here?.id]);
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
                <button key={folder.id} type="button" onClick={() => setWay(way.slice(0, index + 1))}>
                  <ChevronRight size={13} aria-hidden="true" />
                  {folder.name}
                </button>
              ))}
            </nav>
            <ul className="tcloud-folders" aria-busy={!folders}>
              {folders?.map((folder) => (
                <li key={folder.id}>
                  <button type="button" onClick={() => setWay([...way, folder])}>
                    <Folder size={16} aria-hidden="true" />
                    <span>{folder.name}</span>
                    <ChevronRight size={15} aria-hidden="true" />
                  </button>
                </li>
              ))}
              {folders?.length === 0 ? <li className="tpanel-note">Nenhuma pasta aqui dentro.</li> : null}
              {why ? <li className="tpanel-note">{why}</li> : null}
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
              No portal, ela já funciona. Para abrir os arquivos no Word e no Excel, compartilhe a pasta com a
              conta da pessoa no OneDrive.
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
  const { folder, suggested, isShared, oid, dropped } = teacher;
  const guess = cloud.loose.find(({ id }) => id === suggested);
  const link = (to: string | null) => void change({ operation: 'link', oid, folder: to });
  const items = [
    ...(folder ? [folder, { id: NONE, name: 'Nenhuma' }] : []),
    ...cloud.loose,
  ].map(({ id, name }) => ({ id, name }));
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
            isDisabled={isBusy || !cloud.root}
            // What opens for a person is of them alone: changing it asks first.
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
              isDisabled={isBusy || !cloud.root}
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
        {changing ? (
          <Confirm
            title={changing === NONE ? `Desligar a pasta de ${account.name}?` : `Trocar a pasta de ${account.name}?`}
            yes={changing === NONE ? 'Desligar' : 'Trocar'}
            onYes={() => link(changing === NONE ? null : changing)}
            onClose={() => setChanging(null)}
          >
            {changing === NONE
              ? `${folder!.name} deixa de aparecer no portal desta pessoa. Nenhum arquivo é apagado.`
              : `No portal, esta pessoa passa a ver ${items.find(({ id }) => id === changing)?.name} no lugar de ${folder!.name}.`}
          </Confirm>
        ) : null}
      </td>
      <td className="table__cell desk-extra">
        <Shared isShared={folder ? isShared : undefined} />
      </td>
      <td className="table__cell desk-extra">{dropped || ''}</td>
      <td className="table__cell">
        {folder ? (
          <div className="tcloud-open">
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label={`Abrir a Nuvem de ${account.name}`}
              onPress={() =>
                window.open(`${inThisYearV1(teachersPortalOfV1(oid, panel.year))}#nuvem`, '_blank')
              }
            >
              <PanelsTopLeft size={16} />
            </Button>
            {folder.web ? (
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label={`Abrir a pasta de ${account.name} no OneDrive`}
                onPress={() => window.open(folder.web!, '_blank', 'noopener')}
              >
                <ExternalLink size={16} />
              </Button>
            ) : null}
          </div>
        ) : null}
      </td>
    </tr>
  );
}
/** Whether the person's own account opens the files in Office; nothing without a folder. */
function Shared({ isShared }: Readonly<{ isShared: boolean | null | undefined }>) {
  if (isShared === undefined) return null;
  if (isShared === null) return <DeskValueV1>Não sei</DeskValueV1>;
  return isShared ? (
    <DeskValueV1 tone="success">Sim</DeskValueV1>
  ) : (
    <DeskValueV1 tone="warning">Falta</DeskValueV1>
  );
}

type Shown = 'todos' | 'com' | 'sem';

/** Painel dos Professores › OneDrive: the folder each teacher sees in the portal's Nuvem, and what it does. */
export function CloudSection() {
  const { panel } = usePanel();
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

  const { settings, root, teachers, loose, school, changes, isTest } = cloud;
  const withFolder = teachers.filter(({ folder }) => folder);
  const without = teachers.filter(({ folder }) => !folder);
  const suggested = without.filter((teacher) => teacher.suggested);
  const lists = { todos: teachers, com: withFolder, sem: without };
  const value = { cloud, isBusy, change };
  return (
    <DeskV1
      panel={
        <DeskPanelV1
          icon={Cloud}
          title="OneDrive"
          note={isTest ? 'Ano de teste: uma pasta só dele' : 'Os arquivos de cada professor no portal'}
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
            {isTest ? null : (
              <Button
                size="sm"
                variant={root ? 'secondary' : 'primary'}
                isDisabled={isBusy}
                onPress={() => setPicking('root')}
              >
                {root ? 'Trocar' : 'Escolher'}
              </Button>
            )}
          </DeskGroupV1>
          <DeskGroupV1 label="Professores com pasta" columns={3}>
            <DeskChoiceV1<Shown>
              label="Professores com pasta"
              value={shown}
              onChange={setShown}
              items={[
                { id: 'todos', label: 'Todos', count: teachers.length },
                { id: 'com', label: 'Com', count: withFolder.length },
                { id: 'sem', label: 'Sem', count: without.length },
              ]}
            />
          </DeskGroupV1>
        </DeskPanelV1>
      }
    >
      {problem}
      <DeskStatsV1 label="Pastas">
        <DeskStatV1
          icon={Link2}
          tone="success"
          label="Com pasta"
          value={withFolder.length}
          note={`de ${teachers.length}`}
          share={withFolder.length / Math.max(1, teachers.length)}
        />
        <DeskStatV1
          icon={UserRoundX}
          tone={without.length ? 'warning' : 'neutral'}
          label="Sem pasta"
          value={without.length}
        />
        <DeskStatV1
          icon={Folder}
          tone={loose.length ? 'warning' : 'neutral'}
          label="Pastas de ninguém"
          value={loose.length}
        />
      </DeskStatsV1>
      <DeskCardV1
        icon={Cloud}
        title="De quem é cada pasta"
        count={lists[shown].length}
        reading={isBusy}
        actions={
          suggested.length ? (
            <Button
              size="sm"
              isDisabled={isBusy}
              onPress={() => void change({ operation: 'link-suggested' })}
            >
              {suggested.length === 1 ? 'Confirmar a sugerida' : `Confirmar as ${suggested.length} sugeridas`}
            </Button>
          ) : null
        }
      >
        {lists[shown].length ? (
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
            {lists[shown].map((teacher) => (
              <TeacherLine key={teacher.oid} teacher={teacher} {...value} />
            ))}
          </DeskTableV1>
        ) : (
          <DeskEmptyV1 icon={Folder}>Nenhum professor.</DeskEmptyV1>
        )}
      </DeskCardV1>
      <div className="tpanel-two">
        <DeskCardV1
          icon={School}
          title="Para todos os professores"
          count={school.length}
          actions={
            <Button size="sm" variant="secondary" isDisabled={isBusy} onPress={() => setPicking('give')}>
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
        <DeskCardV1 icon={History} title="O que mudou" count={changes.length}>
          {changes.length ? (
            <ul className="tpanel-lines tpanel-long">
              {changes.map((line) => (
                <li key={line.id}>
                  <span>
                    <strong>
                      {line.by === nameFull(panel.teachers, line.oid) || !line.oid
                        ? line.by
                        : `${line.by}, na pasta de ${nameOf(panel.teachers, line.oid)}`}
                    </strong>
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
          Todos os professores vão ver, baixar e copiar tudo o que está nessa pasta e nas de dentro dela. Ninguém
          muda nada nela.
        </Confirm>
      ) : null}
    </DeskV1>
  );
}
const nameFull = (teachers: readonly { oid: string; name: string }[], oid: string | null) =>
  teachers.find((one) => one.oid === oid)?.name;
