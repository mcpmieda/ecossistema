import { Button, SearchField } from '@heroui/react';
import { CloudUpload, Ellipsis, Plus, Undo2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import type {
  CloudFolderV1,
  CloudItemV1,
  CloudSharedV1,
  CloudTrailV1,
} from '../../../shared/teachers/cloud-v1';
import { isInTestYearV1 } from '../../shared/test-year/test-year-v1';
import { deviceStore, keepIn } from '../home/device';
import { usePageMenu } from '../home/page-menu';
import { Choices } from '../ui';
import { AskingWindow, type Asking } from './asking';
import {
  above,
  isMine,
  keyOf,
  readContent,
  readShared,
  sendFile,
  TOP,
  under,
  WHY,
} from './cloud-server';
import { Empty } from './empty';
import { Things, ThingsSkeleton, type Look } from './files';
import { FolderBar, Found, NothingHere } from './folder-view';
import { offerOfFolder, offerOfItems, optionsOf, type Hands } from './options';
import { BinPage, SharedPage } from './other-places';
import { ProposalView } from './robot/proposal-view';
import { useFilesRobot } from './robot/use-files-robot';
import { canRead } from './robot/words';
import { saveAll, saveFolder, type TooLarge } from './saving';
import { chosenOf, useUploads, type Chosen as ChosenFile } from './uploads';
import { UploadsTray } from './uploads-tray';
import {
  expect,
  goInto,
  goTo,
  sorted,
  trailOf,
  useChosen,
  useFolder,
  usePictures,
  usePlace,
  type Chosen,
  type FolderState,
  type Sort,
} from './use-cloud';
import { useDoing, type Done } from './use-doing';
import { useLanding, type Landing } from './use-landing';
import { useSearch, type Search } from './use-search';
import { SureWindow } from './dialogs';
import { lastLeft } from './editor/left';
import { canEditHere, usePaper, type Paper } from './editor/paper';
import { Viewer } from './viewer';
import './cloud.css';

const PLACES = [
  { id: 'folder', name: 'Meus arquivos' },
  { id: 'shared', name: 'Compartilhados' },
  { id: 'bin', name: 'Lixeira' },
];
/** How the teacher sees the files, kept on the device. */
const KEPT = { look: 'nuvem-jeito', sort: 'nuvem-ordem' };
function useKept<Value extends string>(name: string, values: readonly [Value, ...Value[]]) {
  const [value, setValue] = useState<Value>(() => {
    const kept = deviceStore()?.getItem(name);
    return values.find((one) => one === kept) ?? values[0];
  });
  return [
    value,
    (next: Value) => {
      setValue(next);
      keepIn(deviceStore(), name, next);
    },
  ] as const;
}
/** Cut or copied, to be put in another folder. */
type Held = {
  readonly way: 'move' | 'copy';
  readonly from: CloudTrailV1;
  readonly items: readonly CloudItemV1[];
};
type Opened = { readonly trail: CloudTrailV1; readonly item: CloudItemV1 };
type Leaving = { readonly go: () => void; readonly answer: (isGoing: boolean) => void };
/** What was open over the page: it is there again when the teacher comes back from another one. */
let lastViewed: Opened | null = null;
const isSame = (one: CloudTrailV1 | null, other: CloudTrailV1 | null) =>
  one !== null && other !== null && keyOf(one) === keyOf(other);
const isTyping = (target: EventTarget | null) =>
  target instanceof Element &&
  target.closest('input, textarea, [contenteditable], dialog, [role="dialog"]') !== null;

/** Why there is no folder to show, and what may be done about it; nothing when there is one. */
function Problem({
  opened,
  trail,
  onRead,
}: Readonly<{ opened: FolderState['opened']; trail: CloudTrailV1; onRead: () => void }>) {
  if (opened?.state === 'closed')
    return (
      <Empty
        title={
          opened.reason === 'off' ? 'A Nuvem ainda não foi ligada.' : 'Sua pasta ainda não chegou.'
        }
        about={
          opened.reason === 'off'
            ? 'Fale com a secretaria.'
            : 'Assim que a secretaria criar a pasta com o seu nome, ela aparece aqui sozinha.'
        }
      />
    );
  if (opened?.state !== 'failed') return null;
  const isInside = trail.ids.length > 0;
  return (
    <Empty title={opened.reason === 'gone' ? 'Esta pasta não está mais aqui.' : WHY[opened.reason]}>
      <Button variant="secondary" onPress={() => (isInside ? goInto(TOP) : onRead())}>
        {isInside ? 'Ir para Meus arquivos' : 'Tentar de novo'}
      </Button>
    </Empty>
  );
}
/** The teacher is told of what was just done, for some seconds, with the way back. */
function Told({ done, onClose }: Readonly<{ done: Done; onClose: () => void }>) {
  return (
    <output className="nv-told">
      {done.line}
      {done.undo ? (
        <button type="button" onClick={() => void done.undo!()}>
          <Undo2 size={15} aria-hidden="true" />
          Desfazer
        </button>
      ) : null}
      <button type="button" aria-label="Fechar aviso" onClick={onClose}>
        <X size={15} aria-hidden="true" />
      </button>
    </output>
  );
}
/** Behind the name of the page. It only moves as the page arrives. */
function Sky() {
  return (
    <svg
      className="nv-sky"
      viewBox="0 0 1200 220"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      <g>
        <path d="M120 220c-60 0-84-70-28-86 4-54 84-62 104-18 44-22 88 16 72 54 40 4 44 50 6 50Z" />
        <path d="M760 220c-76 0-98-82-34-98 6-70 112-82 138-20 56-26 110 22 90 68 48 6 52 50 8 50Z" />
      </g>
      <g>
        <path d="M430 220c-44 0-60-50-20-62 4-42 66-48 82-14 34-16 66 12 56 40 30 4 32 36 6 36Z" />
        <path d="M1060 220c-44 0-60-50-20-62 4-42 66-48 82-14 34-16 66 12 56 40 30 4 32 36 6 36Z" />
      </g>
    </svg>
  );
}

type Keys = Readonly<{
  /** The folder is open, and nothing is over it. */
  isOn: boolean;
  /** Whether the teacher puts things in it. */
  isOpen: boolean;
  some: readonly CloudItemV1[];
  onAll: () => void;
  onNone: () => void;
  onHold: (way: Held['way']) => void;
  onPaste: () => void;
  onDrop: () => void;
  onName: () => void;
}>;
/** The keys of every file manager. */
function useKeys(keys: Keys): void {
  const latest = useRef(keys);
  latest.current = keys;
  useEffect(() => {
    /** What each key does now; nothing when it does not apply. */
    const workOf = ({ key, ctrlKey, metaKey }: KeyboardEvent): (() => void) | undefined => {
      const now = latest.current;
      const canChange = now.some.every((item) => item.canChange);
      const withCtrl: Record<string, () => void> = {
        a: now.onAll,
        ...(now.isOpen && { v: now.onPaste }),
        ...(now.some.length && { c: () => now.onHold('copy') }),
        ...(now.some.length && canChange && { x: () => now.onHold('move') }),
      };
      if (ctrlKey || metaKey) return withCtrl[key.toLowerCase()];
      const alone: Record<string, () => void> = {
        Escape: now.onNone,
        ...(canChange && { Delete: now.onDrop }),
        ...(canChange && now.some.length === 1 && { F2: now.onName }),
      };
      return now.some.length ? alone[key] : undefined;
    };
    const press = (event: KeyboardEvent) => {
      if (!latest.current.isOn || isTyping(event.target)) return;
      const work = workOf(event);
      if (!work) return;
      event.preventDefault();
      work();
    };
    addEventListener('keydown', press);
    return () => removeEventListener('keydown', press);
  }, []);
}
/** Who there is to send to, null when the school has that off, and the folders it shows to all: asked for once, when
 * there is a folder of the teacher. */
function useSchool(isWaiting: boolean) {
  const [shared, setShared] = useState<CloudSharedV1 | null>(null);
  useEffect(() => {
    if (!isWaiting) readShared().then(setShared, () => undefined);
  }, [isWaiting]);
  return {
    people: shared?.people ?? null,
    school: useMemo(() => shared?.received.filter(({ by }) => !by) ?? [], [shared]),
  };
}
/** How often a teacher still without a folder is looked for one: it comes by itself once the school shares it. */
const WAITING_MS = 20_000;
function useWaiting(isWaiting: boolean, read: () => Promise<void>): void {
  useEffect(() => {
    if (!isWaiting) return;
    const timer = setInterval(
      () => document.visibilityState === 'visible' && void read(),
      WAITING_MS,
    );
    return () => clearInterval(timer);
  }, [isWaiting, read]);
}

/** The name of the page, where to look and, in a folder of the teacher, what to make in it. */
function Head({
  isAside,
  at,
  search,
  onNew,
  onSend,
}: Readonly<{
  /** Something is open over it. */
  isAside: boolean;
  at: string;
  /** Without a folder to look from there is none. */
  search: Search | null;
  onNew?: (button: Element) => void;
  onSend: () => void;
}>) {
  return (
    <header className="nv-head" inert={isAside}>
      <Sky />
      <h1 className="tr-letters">Nuvem</h1>
      <Choices
        className="nv-places"
        label="Onde olhar"
        options={PLACES}
        value={at}
        onChange={(id) => (id === 'folder' ? goInto(TOP) : goTo({ at: id as 'shared' | 'bin' }))}
      />
      {search ? (
        <SearchField
          className="nv-search"
          aria-label="Procurar nos arquivos"
          value={search.text}
          onChange={search.setText}
        >
          <SearchField.Group>
            <SearchField.SearchIcon />
            <SearchField.Input placeholder="Procurar" />
            <SearchField.ClearButton />
          </SearchField.Group>
        </SearchField>
      ) : null}
      {onNew ? (
        <div className="nv-make">
          <Button className="nv-new" onPress={({ target }) => onNew(target)}>
            <Plus size={18} aria-hidden="true" />
            Novo
          </Button>
          <Button className="nv-send" onPress={onSend}>
            <CloudUpload size={18} aria-hidden="true" />
            Enviar
          </Button>
        </div>
      ) : null}
    </header>
  );
}
/** Opens the computer's own window to choose what is sent. */
function FilesInput({
  input,
  isFolder = false,
  onFiles,
}: Readonly<{
  input: RefObject<HTMLInputElement | null>;
  isFolder?: boolean;
  onFiles: (files: readonly ChosenFile[]) => void;
}>) {
  return (
    <input
      ref={input}
      type="file"
      multiple
      hidden
      {...(isFolder && { webkitdirectory: '' })}
      onChange={({ target }) => {
        if (target.files) onFiles(chosenOf(target.files));
        target.value = '';
      }}
    />
  );
}
/** What is in the folder that is open or, with a name to look for, what was found from it down. */
function FolderContent({
  trail,
  folder,
  items,
  top,
  phone,
  search,
  hands,
  ...things
}: Readonly<{
  trail: CloudTrailV1;
  /** Null while it comes. */
  folder: CloudFolderV1 | null;
  items: readonly CloudItemV1[];
  top: string;
  phone: boolean;
  search: Search;
  hands: Hands;
  look: Look;
  chosen: Chosen;
  landing: Landing;
  onSeen: (item: CloudItemV1) => void;
  onMenu: (item: CloudItemV1, at: Element) => void;
}>) {
  const { look, chosen, landing, onSeen, onMenu } = things;
  if (!folder) return <ThingsSkeleton look={look} />;
  if (search.isOn) return <Found search={search} at={trail} top={top} onOpen={hands.onOpen} />;
  const isOpen = !folder.isReadOnly;
  const isOfAll = isOpen && !isMine(trail);
  const rule = isOfAll ? (
    <p className="nv-rule">Todos os professores veem esta pasta. Você muda só o que enviou.</p>
  ) : null;
  if (!items.length)
    return (
      <>
        {rule}
        <NothingHere isOpen={isOpen} phone={phone} onChoose={() => hands.onChoose('files')} />
      </>
    );
  return (
    <>
      {rule}
      <Things
        items={items}
        look={look}
        label="Arquivos"
        isOfAll={isOfAll}
        chosen={chosen}
        onSeen={onSeen}
        onOpen={(item) => hands.onOpen(item, trail)}
        onExpect={(item) => expect(trailOf(trail, item))}
        onMenu={onMenu}
        {...(isOpen && {
          onDragStart: landing.start,
          dropOn: (item: CloudItemV1) => landing.on(trailOf(trail, item), item.id),
        })}
      />
      {folder.isCut ? (
        <p className="nv-cut">Esta pasta tem mais do que cabe aqui. Procure pelo nome.</p>
      ) : null}
    </>
  );
}

/** What the page may do and show with the folder it asked for. */
function seenOf(trail: CloudTrailV1 | null, opened: ReturnType<typeof useFolder>['opened']) {
  const isOwn = trail !== null && isMine(trail);
  const folder = opened?.state === 'folder' ? opened.folder : null;
  return {
    isOwn,
    top: isOwn ? 'Meus arquivos' : 'Compartilhados',
    folder,
    /** Whether the teacher puts things in it. */
    isOpen: folder?.isReadOnly === false,
    /** The folder on the page, when nothing keeps it from being seen. */
    shown: opened && !folder ? null : trail,
  };
}

/** Before the teacher leaves a document with something that was not saved, it is asked. */
function useLeaving(paper: Paper | null) {
  /** What the teacher was going to do. */
  const [leaving, setLeaving] = useState<Leaving | null>(null);
  /** Goes, when nothing is lost or the teacher does not mind; whether it went. */
  const leave = (go: () => void): Promise<boolean> => {
    if (paper?.isPending) return new Promise((answer) => setLeaving({ go, answer }));
    go();
    return Promise.resolve(true);
  };
  const answerLeaving = (isGoing: boolean) => {
    setLeaving(null);
    if (isGoing) {
      paper?.drop();
      leaving?.go();
    }
    leaving?.answer(isGoing);
  };
  return { leaving, leave, answerLeaving };
}
/** What is asked of the robot with this file open, in as many words as its field has room for. */
function hintOf(item: CloudItemV1, phone: boolean): string | null {
  if (canEditHere(item)) return phone ? 'Peça uma mudança' : 'Peça uma mudança neste arquivo';
  if (!canRead(item)) return null;
  return phone ? 'Pergunte sobre ele' : 'Pergunte sobre este arquivo';
}
/** The teacher's folder of the school's OneDrive: their files, what others sent them and their bin. */
export function CloudPage({
  phone,
  onTell,
  onHint,
}: Readonly<{
  phone: boolean;
  onTell: (line: string) => void;
  /** What may be asked of the robot now, for its field to say; null for what it always says. */
  onHint: (hint: string | null) => void;
}>) {
  const place = usePlace();
  const trail = place.at === 'folder' ? place.trail : null;
  const state = useFolder(trail);
  const { opened, read, patch } = state;
  const { isOwn, top, folder, isOpen, shown } = seenOf(trail, opened);
  const [look, setLook] = useKept<Look>(KEPT.look, ['tiles', 'lines']);
  const [sort, setSort] = useKept<Sort>(KEPT.sort, ['name', 'new', 'size']);
  const items = useMemo(() => sorted(folder?.items ?? [], sort), [folder, sort]);
  const chosen = useChosen(items, trail && keyOf(trail));
  const see = usePictures(trail);
  const isWaiting = opened?.state === 'closed' && opened.reason === 'no-folder';
  useWaiting(isWaiting, read);
  const { people, school } = useSchool(isWaiting);
  const search = useSearch(trail);
  const doing = useDoing({ trail, folder: state, onTell });
  const [asking, setAsking] = useState<Asking | null>(null);
  const [viewed, setViewed] = useState<Opened | null>(() => lastViewed ?? lastLeft());
  useEffect(() => {
    lastViewed = viewed;
  }, [viewed]);
  const paper = usePaper(viewed, (item) => {
    setViewed((was) => (was?.item.id === item.id ? { ...was, item } : was));
    void read();
  });
  const hint = viewed ? hintOf(viewed.item, phone) : null;
  useEffect(() => {
    onHint(hint);
    return () => onHint(null);
  }, [hint, onHint]);
  const saveOpen = async () => {
    const undo = await paper!.save().catch(() => null);
    if (!undo) return;
    doing.setDone({
      line: `${paper!.item.name}: salvo.`,
      undo: () =>
        undo().then(
          () => {
            doing.setDone({ line: 'Desfeito.' });
            void read();
          },
          (cause: unknown) => doing.tellWhy(cause),
        ),
    });
  };
  const { leaving, leave, answerLeaving } = useLeaving(paper);
  /** A copy of what is somebody else's is to be changed as it opens. */
  const toEdit = useRef<string | null>(null);
  useEffect(() => {
    if (!paper || toEdit.current !== paper.item.id) return;
    toEdit.current = null;
    void paper.open();
  }, [paper]);
  const [held, setHeld] = useState<Held | null>(null);
  /** How many times the robot changed something: what is in the bin is read again. */
  const [turn, setTurn] = useState(0);
  const files = useRef<HTMLInputElement>(null);
  const folders = useRef<HTMLInputElement>(null);
  const uploads = useUploads((into, item) => {
    patch((was) => [...was.filter(({ id }) => id !== item.id), item], into);
    // A folder that came with it is new here too.
    if (!isSame(into, trail)) void read();
  });
  const withChosen = (item: CloudItemV1) => (chosen.has(item.id) ? chosen.chosen : [item]);
  const landing = useLanding({
    trail,
    items,
    withChosen,
    onMove: (some, into) => void doing.place('move', trail!, some, into),
    onFiles: (into, some) => void uploads.send(into, some),
  });
  const way = folder?.way ?? [];
  const where = [top, ...way.map(({ name }) => name)];

  const paste = () => {
    if (!held || !trail) return;
    void doing.place(held.way, held.from, held.items, trail);
    if (held.way === 'move') setHeld(null);
  };
  const open = (item: CloudItemV1, from: CloudTrailV1) => {
    if (item.kind === 'folder') {
      search.setText('');
      goInto(trailOf(from, item));
    } else if (item.kind === 'notebook' && item.web) window.open(item.web, '_blank', 'noopener');
    else setViewed({ trail: trailOf(from, item), item });
  };
  const drop = (some: readonly CloudItemV1[], from: CloudTrailV1) => {
    chosen.none();
    setViewed(null);
    void doing.drop(some, from);
  };
  const tells = {
    onDone: (line: string) => doing.setDone({ line }),
    onTell,
    onTooLarge: (big: TooLarge) => setAsking({ kind: 'parts', big }),
  };
  const hands: Hands = {
    ...tells,
    phone,
    sends: people !== null,
    held: held?.items ?? null,
    onOpen: open,
    onAsk: setAsking,
    onDrop: drop,
    onSave: (some, from) => void saveAll(some, from, tells),
    onSaveHere: () => void saveFolder(trail!, where.at(-1)!, tells),
    onPaste: paste,
    onRead: () => void read(),
    onChoose: (what) => (what === 'files' ? files : folders).current?.click(),
  };
  const offerHere = () =>
    offerOfFolder(
      {
        name: where.at(-1)!,
        count: items.length,
        isOpen,
        isInOffice: typeof folder?.web === 'string',
      },
      hands,
    );
  const offerOf = (item: CloudItemV1) => offerOfItems(withChosen(item), trail!, hands);
  const { page, onContextMenu, openUnder, menu } = usePageMenu((target) => {
    const id = target.closest<HTMLElement>('.nv-folder [data-item]')?.dataset.item;
    const item = items.find((one) => one.id === id);
    return item ? offerOf(item) : offerHere();
  }, onTell);
  const robot = useFilesRobot({
    trail,
    sort,
    found: search.isOn ? search.found : null,
    open: paper,
    chosen: chosen.chosen,
    people,
    school,
    onOpen: (item, of) =>
      leave(() => {
        if (item.kind === 'folder') setViewed(null);
        open(item, of);
      }),
    onThere: (id, into) =>
      setViewed((was) => {
        // It, or a folder it is in.
        const at = was ? was.trail.ids.indexOf(id) : -1;
        if (!was || at < 0) return was;
        return into && { ...was, trail: under(into, ...was.trail.ids.slice(at)) };
      }),
    onNamed: (id, name) =>
      setViewed((was) => (was?.item.id === id ? { ...was, item: { ...was.item, name } } : was)),
    onGo: (to) =>
      leave(() => {
        setViewed(null);
        search.setText('');
        goTo(to);
      }),
    onFind: (text) =>
      leave(() => {
        setViewed(null);
        search.setText(text);
      }),
    onSave: (some, from) => saveAll(some, from, tells),
    onSaveHere: () => saveFolder(trail!, where.at(-1)!, tells),
    onChanged: () => {
      setTurn((was) => was + 1);
      void read();
    },
  });
  useKeys({
    isOn: trail !== null && !viewed && !asking,
    isOpen,
    some: chosen.chosen,
    onAll: chosen.all,
    onNone: chosen.none,
    onHold: (how) => setHeld({ way: how, from: trail!, items: chosen.chosen }),
    onPaste: paste,
    onDrop: () => drop(chosen.chosen, trail!),
    onName: () => setAsking({ kind: 'name', item: chosen.chosen[0]! }),
  });

  /** The folder of the file that is open over the page or, without one, the one on the page. */
  const from = viewed ? above(viewed.trail) : trail;
  const beside = isSame(from, trail) ? items.filter(({ kind }) => kind === 'file') : [];
  const sendHere = (some: readonly ChosenFile[]) => trail && void uploads.send(trail, some);

  /** What is on the sheet: a folder, what was sent or the bin. */
  const sheet = () => (
    <>
      <ProposalView proposals={robot.proposals} onClose={robot.drop} />
      {trail && !shown ? (
        <Problem opened={opened} trail={trail} onRead={() => void read()} />
      ) : null}
      {shown ? (
        <>
          <FolderBar
            trail={shown}
            way={way}
            top={top}
            isOpen={isOpen}
            chosen={chosen}
            options={chosen.chosen.length ? optionsOf(chosen.chosen, shown, hands) : []}
            held={held?.items ?? null}
            look={look}
            sort={sort}
            landing={landing}
            onPaste={paste}
            onLook={setLook}
            onSort={setSort}
          />
          <FolderContent
            trail={shown}
            folder={folder}
            items={items}
            top={top}
            phone={phone}
            search={search}
            hands={hands}
            look={look}
            chosen={chosen}
            landing={landing}
            onSeen={see}
            onMenu={(item, at) => openUnder(offerOf(item), at)}
          />
        </>
      ) : null}
      {place.at === 'shared' ? <SharedPage onOpen={open} onTell={onTell} /> : null}
      {place.at === 'bin' ? <BinPage key={turn} onTell={onTell} /> : null}
    </>
  );
  /** What is over the page: a file, and what is asked. */
  const over = () => (
    <>
      {viewed && paper ? (
        <Viewer
          {...viewed}
          files={beside}
          actions={
            <Button
              isIconOnly
              variant="ghost"
              aria-label="Mais opções"
              onPress={({ target }) => openUnder(offerOfItems([viewed.item], from!, hands), target)}
            >
              <Ellipsis size={18} />
            </Button>
          }
          document={paper}
          onOpen={(item) => void leave(() => open(item, from!))}
          onSave={() => void saveOpen()}
          onCopy={async () => {
            const { name } = viewed.item;
            try {
              const body = new Blob([await readContent(viewed.trail, 'file')]);
              const item = await sendFile(TOP, { name, body, clash: 'rename' });
              toEdit.current = item.id;
              setViewed({ trail: trailOf(TOP, item), item });
              doing.setDone({ line: `${item.name}: cópia em Meus arquivos.` });
              void read();
            } catch (cause) {
              doing.tellWhy(cause);
            }
          }}
          onAside={async () => {
            const name = await paper.saveAside();
            if (!name) return;
            setViewed(null);
            doing.setDone({ line: `${name}: salvo ao lado do outro.` });
            void read();
          }}
          onClose={() => void leave(() => setViewed(null))}
        />
      ) : null}
      {leaving ? (
        <SureWindow
          title="Sair sem salvar?"
          verb="Sair sem salvar"
          onYes={async () => answerLeaving(true)}
          onClose={() => answerLeaving(false)}
        >
          O que você mudou em {viewed?.item.name} se perde.
        </SureWindow>
      ) : null}
      {asking ? (
        <AskingWindow
          asking={asking}
          from={from!}
          where={where}
          folder={state}
          doing={doing}
          people={people}
          school={school}
          tells={tells}
          onChanged={(item) => setViewed((was) => was && item && { ...was, item })}
          onClose={() => setAsking(null)}
        />
      ) : null}
    </>
  );
  return (
    <section
      ref={page as RefObject<HTMLDivElement>}
      className="nv"
      data-at={place.at}
      onContextMenu={trail ? onContextMenu : undefined}
      {...(trail && isOpen && landing.on(trail, 'page'))}
    >
      <Head
        isAside={viewed !== null}
        at={trail && !isOwn ? 'shared' : place.at}
        search={shown && search}
        onNew={isOpen ? (button) => openUnder(offerHere(), button) : undefined}
        onSend={() => hands.onChoose('files')}
      />
      <div className="nv-folder" aria-busy={state.isReading} inert={viewed !== null}>
        {isInTestYearV1 ? (
          <p className="nv-rule">Estes arquivos são os de verdade, também no ano de teste.</p>
        ) : null}
        {sheet()}
      </div>
      {landing.over === 'page' ? (
        <p className="nv-landing">
          <CloudUpload aria-hidden="true" />
          Solte para enviar para {where.at(-1)}
        </p>
      ) : null}
      <FilesInput input={files} onFiles={sendHere} />
      <FilesInput input={folders} isFolder onFiles={sendHere} />
      {menu}
      {over()}
      <UploadsTray uploads={uploads} onOpen={open} />
      {doing.done ? <Told done={doing.done} onClose={() => doing.setDone(null)} /> : null}
    </section>
  );
}
