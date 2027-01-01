import { Avatar, Button, Input, Label, Modal, TextField } from '@heroui/react';
import { Check, ChevronRight, FolderPlus, History, House, School } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  isCloudNameV1,
  splitNameV1,
  type CloudItemV1,
  type CloudPersonV1,
  type CloudSentV1,
  type CloudStepV1,
  type CloudTrailV1,
  type CloudVersionV1,
} from '../../../shared/teachers/cloud-v1';
import { teacherPhotoSrcV1 } from '../../../shared/teachers/portal-v1';
import { change, isMine, readVersions, TOP, under, WHY, whyOf } from './cloud-server';
import { countText, KindPicture, kindOf, personText, sizeText, whenText } from './kinds';
import { sorted, useFolder } from './use-cloud';

/** A window of the cloud, with its one thing to do: it says why when that is not done. */
export function Window({
  title,
  about,
  verb,
  isReady = true,
  wide = false,
  onDo,
  onClose,
  children,
}: Readonly<{
  title: string;
  about?: ReactNode;
  /** What the button does; without it, the window only shows something. */
  verb?: string;
  isReady?: boolean;
  wide?: boolean;
  onDo?: () => Promise<unknown>;
  onClose: () => void;
  children: ReactNode;
}>) {
  const [isBusy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const go = async () => {
    if (!onDo || isBusy || !isReady) return;
    setBusy(true);
    setProblem(null);
    try {
      await onDo();
      onClose();
    } catch (cause) {
      setProblem(whyOf(cause));
      setBusy(false);
    }
  };
  return (
    <Modal.Backdrop isOpen onOpenChange={(open) => open || onClose()}>
      <Modal.Container size={wide ? 'md' : 'sm'} placement="center">
        <Modal.Dialog className="ac nv-window">
          <Modal.CloseTrigger aria-label="Fechar" />
          <Modal.Header>
            <Modal.Heading>{title}</Modal.Heading>
            {about ? <p>{about}</p> : null}
          </Modal.Header>
          <Modal.Body>
            <form
              id="nuvem"
              onSubmit={(event) => {
                event.preventDefault();
                void go();
              }}
            >
              {children}
            </form>
            {problem ? (
              <p className="ac-problem" role="alert">
                {problem}
              </p>
            ) : null}
          </Modal.Body>
          {verb ? (
            <Modal.Footer>
              <Button variant="secondary" onPress={onClose}>
                Cancelar
              </Button>
              <Button type="submit" form="nuvem" isDisabled={!isReady} isPending={isBusy}>
                {verb}
              </Button>
            </Modal.Footer>
          ) : null}
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

/** A name to be given: of a folder, of something new or of what changes its own. The end of a file, which says what
 * it is, stays out of the way. */
export function NameWindow({
  title,
  verb,
  label = 'Nome',
  name = '',
  end = '',
  onName,
  onClose,
}: Readonly<{
  title: string;
  verb: string;
  label?: string;
  name?: string;
  end?: string;
  onName: (name: string) => Promise<unknown>;
  onClose: () => void;
}>) {
  const [typed, setTyped] = useState(name);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    // Once the window is in its place.
    const timer = setTimeout(() => field.current?.select(), 60);
    return () => clearTimeout(timer);
  }, []);
  const whole = typed.trim() + end;
  const isGood = isCloudNameV1(whole);
  return (
    <Window
      title={title}
      verb={verb}
      isReady={typed.trim() !== '' && isGood && whole !== name + end}
      onDo={() => onName(whole)}
      onClose={onClose}
    >
      <TextField
        value={typed}
        onChange={setTyped}
        isInvalid={typed.trim() !== '' && !isGood}
        autoFocus
      >
        <Label>{label}</Label>
        <div className="nv-name">
          <Input ref={field} maxLength={180} autoComplete="off" />
          {end ? <span>{end}</span> : null}
        </div>
      </TextField>
      {typed.trim() !== '' && !isGood ? <p className="ac-problem">{WHY.name}</p> : null}
    </Window>
  );
}
/** What is renamed, without the end that says what it is. */
export const nameParts = (item: CloudItemV1): readonly [string, string] =>
  item.kind === 'folder' ? [item.name, ''] : splitNameV1(item.name);

/** One of the teacher's own folders or of those the school shows to all, found by going into them. */
export function FolderWindow({
  title,
  verb,
  start,
  school,
  except,
  onFolder,
  onClose,
}: Readonly<{
  title: string;
  verb: string;
  start: CloudTrailV1;
  school: readonly CloudSentV1[];
  /** What is going: it does not go into itself. */
  except: ReadonlySet<string>;
  onFolder: (trail: CloudTrailV1) => Promise<unknown>;
  onClose: () => void;
}>) {
  const [trail, setTrail] = useState(start);
  const [newName, setNewName] = useState<string | null>(null);
  const { opened, read } = useFolder(trail);
  const folder = opened?.state === 'folder' ? opened.folder : null;
  const folders = sorted(folder?.items ?? [], 'name').filter(({ kind }) => kind === 'folder');
  const isOwn = isMine(trail);
  const make = async () => {
    const name = newName?.trim() ?? '';
    if (!isCloudNameV1(name)) return;
    const [made] = await change({ operation: 'folder', into: trail, name });
    setNewName(null);
    if (made?.done && made.item) setTrail(under(trail, made.item.id));
    else void read();
  };
  return (
    <Window title={title} verb={verb} wide onDo={() => onFolder(trail)} onClose={onClose}>
      <nav className="nv-way" aria-label="Onde">
        <Steps
          way={folder?.way ?? []}
          onStep={(ids) => setTrail(ids.length ? { ...trail, ids } : TOP)}
        />
      </nav>
      <ul className="nv-folders" aria-busy={!folder}>
        {(isOwn && !trail.ids.length ? school : []).map(({ id, item, name }) => (
          <li key={id}>
            <button type="button" onClick={() => setTrail({ from: id, ids: [item] })}>
              <School size={20} aria-hidden="true" />
              <span>{name}</span>
              <small>de todos</small>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </li>
        ))}
        {folders.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              disabled={except.has(item.id)}
              onClick={() => setTrail(under(trail, item.id))}
            >
              <KindPicture item={item} />
              <span>{item.name}</span>
              <small>{countText(item.children)}</small>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </li>
        ))}
        {folder && !folders.length ? <li className="nv-none">Nenhuma pasta aqui dentro.</li> : null}
      </ul>
      {newName === null ? (
        <div className="nv-newfolder">
          <Button variant="ghost" size="sm" onPress={() => setNewName('')}>
            <FolderPlus size={16} aria-hidden="true" />
            Nova pasta aqui
          </Button>
          {isOwn ? null : 'Todos os professores vão ver.'}
        </div>
      ) : (
        <div className="nv-name">
          <Input
            aria-label="Nome da pasta nova"
            value={newName}
            autoFocus
            onChange={(event) => setNewName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return;
              event.preventDefault();
              void make();
            }}
          />
          <Button size="sm" onPress={() => void make()}>
            Criar
          </Button>
        </div>
      )}
    </Window>
  );
}
/** The folders on the way, each one a press away. */
export function Steps({
  way,
  top = 'Meus arquivos',
  onStep,
  stepProps,
}: Readonly<{
  way: readonly CloudStepV1[];
  top?: string;
  /** The ids down to the one pressed. */
  onStep: (ids: readonly string[]) => void;
  /** What each one takes besides a press. */
  stepProps?: (ids: readonly string[]) => object;
}>) {
  const ids = way.map(({ id }) => id);
  const step = (count: number, name: string, icon?: ReactNode) => (
    <li key={count}>
      <button
        type="button"
        aria-current={count === way.length ? 'page' : undefined}
        onClick={() => onStep(ids.slice(0, count))}
        {...stepProps?.(ids.slice(0, count))}
      >
        {icon}
        {name}
      </button>
    </li>
  );
  return (
    <ol className="nv-steps">
      {step(0, top, <House size={15} aria-hidden="true" />)}
      {way.map(({ name }, index) => step(index + 1, name))}
    </ol>
  );
}

/** Who gets it, among the teachers of the school. */
export function SendWindow({
  item,
  people,
  onSend,
  onClose,
}: Readonly<{
  item: CloudItemV1;
  people: readonly CloudPersonV1[] | null;
  onSend: (to: readonly string[]) => Promise<unknown>;
  onClose: () => void;
}>) {
  const [to, setTo] = useState<ReadonlySet<string>>(new Set());
  const [text, setText] = useState('');
  const plain = (words: string) =>
    words
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/gu, '')
      .toLowerCase();
  const shown = people?.filter(({ name }) => plain(name).includes(plain(text.trim()))) ?? [];
  return (
    <Window
      title="Enviar a um professor"
      about={item.name}
      verb={to.size > 1 ? `Enviar a ${to.size}` : 'Enviar'}
      isReady={to.size > 0}
      onDo={() => onSend([...to])}
      onClose={onClose}
    >
      <Input
        aria-label="Nome do professor"
        placeholder="Nome do professor"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <ul className="nv-people" aria-busy={!people}>
        {shown.map(({ oid, name }) => (
          <li key={oid}>
            <button
              type="button"
              aria-pressed={to.has(oid)}
              onClick={() =>
                setTo((was) => {
                  const next = new Set(was);
                  if (!next.delete(oid)) next.add(oid);
                  return next;
                })
              }
            >
              <Avatar size="sm">
                <Avatar.Image src={teacherPhotoSrcV1(oid)} alt="" loading="lazy" />
                <Avatar.Fallback>{name.charAt(0)}</Avatar.Fallback>
              </Avatar>
              <span>{personText(name)}</span>
              {to.has(oid) ? <Check size={18} aria-hidden="true" /> : null}
            </button>
          </li>
        ))}
      </ul>
      <p>Quem recebe vê, baixa e copia. O original continua só seu.</p>
    </Window>
  );
}

/** What there is to know of something and, of a file, what it was before. */
export function AboutWindow({
  trail,
  item,
  where,
  onChanged,
  onClose,
}: Readonly<{
  trail: CloudTrailV1;
  item: CloudItemV1;
  where: string;
  onChanged: () => void;
  onClose: () => void;
}>) {
  const hasVersions = item.kind === 'file' && item.canChange;
  const [versions, setVersions] = useState<readonly CloudVersionV1[] | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [isBusy, setBusy] = useState(false);
  useEffect(() => {
    if (!hasVersions) return;
    readVersions(trail).then(setVersions, (cause: unknown) => setProblem(whyOf(cause)));
  }, [trail, hasVersions]);
  const back = async (version: string) => {
    setBusy(true);
    try {
      const [outcome] = await change({ operation: 'version', at: trail, version });
      if (outcome?.done === false) setProblem(WHY[outcome.reason]);
      else {
        onChanged();
        onClose();
      }
    } catch (cause) {
      setProblem(whyOf(cause));
    }
    setBusy(false);
  };
  const lines = [
    ['Tipo', kindOf(item).name],
    [
      'Tamanho',
      item.kind === 'folder'
        ? `${sizeText(item.size)}, ${countText(item.children)}`
        : sizeText(item.size),
    ],
    [
      'Mudou',
      whenText(item.changedAt) + (item.changedBy ? `, por ${personText(item.changedBy)}` : ''),
    ],
    ['Onde', where],
  ] as const;
  return (
    <Window title="Detalhes" about={item.name} onClose={onClose}>
      <dl className="nv-about">
        {lines.map(([name, text]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      {hasVersions ? (
        <section className="nv-versions" aria-busy={!versions && !problem}>
          <h3>
            <History size={15} aria-hidden="true" />
            Versões
          </h3>
          <ul>
            {versions?.map((version) => (
              <li key={version.id}>
                <span>
                  <strong>{version.isNow ? 'Agora' : whenText(version.at)}</strong>
                  <small>
                    {[version.by && personText(version.by), sizeText(version.size)]
                      .filter(Boolean)
                      .join(', ')}
                  </small>
                </span>
                {version.isNow ? null : (
                  <Button
                    size="sm"
                    variant="secondary"
                    isDisabled={isBusy}
                    onPress={() => void back(version.id)}
                  >
                    Voltar a esta
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {problem ? (
        <p className="ac-problem" role="alert">
          {problem}
        </p>
      ) : null}
    </Window>
  );
}

/** Before what does not come back by itself. */
export function SureWindow({
  title,
  verb,
  onYes,
  onClose,
  children,
}: Readonly<{
  title: string;
  verb: string;
  onYes: () => Promise<unknown>;
  onClose: () => void;
  children: ReactNode;
}>) {
  return (
    <Window title={title} verb={verb} onDo={onYes} onClose={onClose}>
      <p>{children}</p>
    </Window>
  );
}
