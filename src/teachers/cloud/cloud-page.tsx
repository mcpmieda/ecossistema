import { Button, SearchField } from '@heroui/react';
import {
  ArrowDownAZ,
  ClipboardPaste,
  Clock3,
  CloudUpload,
  Copy,
  Download,
  ExternalLink,
  FilePlus2,
  FolderInput,
  FolderPlus,
  FolderUp,
  Info,
  LayoutGrid,
  Link2,
  List,
  MonitorUp,
  Pencil,
  Plus,
  RefreshCw,
  Scissors,
  Send,
  SquareArrowOutUpRight,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type DragEvent, type RefObject } from 'react';
import type {
  CloudChangeV1,
  CloudFoundV1,
  CloudItemV1,
  CloudOutcomeV1,
  CloudPersonV1,
  CloudStepV1,
  CloudTrailV1,
} from '../../../shared/teachers/cloud-v1';
import { deviceStore, keepIn } from '../home/device';
import { copied, usePageMenu, type Offer, type Option } from '../home/page-menu';
import { Choices } from '../ui';
import { BinPage, SharedPage } from './other-places';
import {
  change,
  CloudError,
  isMine,
  readShared,
  save,
  search,
  TOP,
  under,
  WHY,
  whyOf,
} from './cloud-server';
import { AboutWindow, FolderWindow, nameParts, NameWindow, SendWindow, Steps } from './dialogs';
import { Empty } from './empty';
import { Things, ThingsSkeleton, type Look } from './files';
import { countText, KindPicture, kindOf, sizeText } from './kinds';
import { NEW_FILES, newFile, type NewFile } from './new-files';
import { ProposalView } from './robot/proposal-view';
import { useFilesRobot } from './robot/use-files-robot';
import { chosenIn, chosenOf, useUploads } from './uploads';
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
  type Sort,
} from './use-cloud';
import { openLabel, programOf, Viewer } from './viewer';
import './cloud.css';

const PLACES = [
  { id: 'folder', name: 'Meus arquivos' },
  { id: 'shared', name: 'Compartilhados' },
  { id: 'bin', name: 'Lixeira' },
];
const SORTS: Readonly<Record<Sort, { name: string; icon: typeof Clock3 }>> = {
  name: { name: 'Por nome', icon: ArrowDownAZ },
  new: { name: 'Os últimos primeiro', icon: Clock3 },
  size: { name: 'Os maiores primeiro', icon: Download },
};
const LOOK = 'nuvem-jeito';
const SORT = 'nuvem-ordem';
/** What is being dragged inside the page, so that it is not taken for a file of the computer. */
const INSIDE = 'application/x-nuvem';
/** A copy is made by Microsoft after it answers. */
const COPY_MS = [1_200, 4_000];
const DONE_MS = 8_000;
const SEARCH_MS = 350;

type Told = { readonly line: string; readonly undo?: () => Promise<void> };
type Asking =
  | { readonly kind: 'name'; readonly item: CloudItemV1 }
  | { readonly kind: 'folder' }
  | { readonly kind: 'new'; readonly file: NewFile }
  | { readonly kind: 'place'; readonly items: readonly CloudItemV1[]; readonly way: 'move' | 'copy' }
  | { readonly kind: 'send'; readonly item: CloudItemV1 }
  | { readonly kind: 'about'; readonly item: CloudItemV1 };
/** Cut or copied, to be put in another folder. */
type Held = { readonly way: 'move' | 'copy'; readonly from: CloudTrailV1; readonly items: readonly CloudItemV1[] };
type Opened = { readonly trail: CloudTrailV1; readonly item: CloudItemV1 };

const many = (items: readonly CloudItemV1[]) =>
  items.length === 1 ? items[0]!.name : `${items.length} itens`;
const isTyping = (target: EventTarget | null) =>
  target instanceof Element && target.closest('input, textarea, [contenteditable], [role="dialog"]') !== null;

/** What came of a search so far, and whether there is still somewhere to look. */
function useSearch(at: CloudTrailV1 | null) {
  const [text, setText] = useState('');
  const [found, setFound] = useState<CloudFoundV1['found'] | null>(null);
  const [isLooking, setLooking] = useState(false);
  const turn = useRef(0);
  const wanted = text.trim();
  const key = at ? [at.from, ...at.ids].join('/') : '';
  useEffect(() => {
    turn.current += 1;
    const mine = turn.current;
    setFound(null);
    if (!at || wanted.length < 2) {
      setLooking(false);
      return;
    }
    setLooking(true);
    const timer = setTimeout(async () => {
      let next: string | null = null;
      const all: CloudFoundV1['found'][number][] = [];
      try {
        do {
          const some: CloudFoundV1 = await search(at, wanted, next);
          if (mine !== turn.current) return;
          all.push(...some.found);
          setFound([...all]);
          next = some.next;
        } while (next);
      } catch {
        if (mine === turn.current) setFound([...all]);
      }
      if (mine === turn.current) setLooking(false);
    }, SEARCH_MS);
    return () => clearTimeout(timer);
  }, [wanted, key]);
  return { text, setText, found, isLooking, isOn: wanted.length >= 2 };
}

/** The teacher's folder of the school's OneDrive: their files, what others sent them and their bin. */
export function CloudPage({
  phone,
  onTell,
}: Readonly<{ phone: boolean; onTell: (line: string) => void }>) {
  const place = usePlace();
  const trail = place.at === 'folder' ? place.trail : null;
  const { opened, isReading, read, patch } = useFolder(trail);
  const folder = opened?.state === 'folder' ? opened.folder : null;
  const [look, setLook] = useState<Look>(() =>
    deviceStore()?.getItem(LOOK) === 'lines' ? 'lines' : 'tiles',
  );
  const [sort, setSort] = useState<Sort>(() => {
    const kept = deviceStore()?.getItem(SORT);
    return kept === 'new' || kept === 'size' ? kept : 'name';
  });
  const items = useMemo(() => sorted(folder?.items ?? [], sort), [folder, sort]);
  const key = trail ? [trail.from, ...trail.ids].join('/') : place.at;
  const chosen = useChosen(items, key);
  const see = usePictures(trail);
  const [asking, setAsking] = useState<Asking | null>(null);
  const [viewed, setViewed] = useState<Opened | null>(null);
  const [told, setTold] = useState<Told | null>(null);
  const [held, setHeld] = useState<Held | null>(null);
  const [people, setPeople] = useState<readonly CloudPersonV1[] | null | undefined>(undefined);
  /** Over which folder something is held: the page itself is the one that is open. */
  const [over, setOver] = useState<string | null>(null);
  const looking = useSearch(trail);
  const files = useRef<HTMLInputElement>(null);
  const folders = useRef<HTMLInputElement>(null);
  const isOwn = trail !== null && isMine(trail);

  useEffect(() => {
    if (!told) return;
    const timer = setTimeout(() => setTold(null), DONE_MS);
    return () => clearTimeout(timer);
  }, [told]);
  useEffect(() => {
    // Who there is to send to, once.
    readShared().then(
      ({ people: all }) => setPeople(all),
      () => setPeople(null),
    );
  }, []);

  const uploads = useUploads((into, item) => {
    patch((was) => [...was.filter(({ id }) => id !== item.id), item], into);
    if (trail && into.ids.length !== trail.ids.length) void read();
  });

  /** Asks for a change that shows at once; what the school does not take comes back, and the page says why. */
  const act = async (
    request: CloudChangeV1,
    about: readonly CloudItemV1[],
    done: string,
    undo?: (outcomes: readonly CloudOutcomeV1[]) => CloudChangeV1,
  ) => {
    const gone = new Set(about.map(({ id }) => id));
    const goes = request.operation === 'drop' || request.operation === 'move';
    if (goes) patch((was) => was.filter(({ id }) => !gone.has(id)));
    chosen.none();
    try {
      const outcomes = await change(request);
      const failed = outcomes.find((one) => !one.done);
      if (failed && !failed.done) {
        onTell(`${many(about)}: ${WHY[failed.reason]}`);
        void read();
        return;
      }
      setTold({
        line: done,
        ...(undo && {
          undo: async () => {
            try {
              await change(undo(outcomes));
              setTold({ line: 'Desfeito.' });
            } catch (cause) {
              onTell(whyOf(cause));
            }
            void read();
          },
        }),
      });
      if (request.operation === 'copy')
        for (const wait of COPY_MS) setTimeout(() => void read(), wait);
      else void read();
    } catch (cause) {
      onTell(whyOf(cause));
      void read();
    }
  };
  const trailsOf = (some: readonly CloudItemV1[], from = trail!) =>
    some.map((item) => trailOf(from, item));
  const drop = (some: readonly CloudItemV1[]) =>
    void act(
      { operation: 'drop', items: trailsOf(some) },
      some,
      `${many(some)} ${some.length > 1 ? 'foram' : 'foi'} para a lixeira.`,
      () => ({ operation: 'restore', ids: some.map(({ id }) => id) }),
    );
  const place_ = (way: 'move' | 'copy', from: CloudTrailV1, some: readonly CloudItemV1[], into: CloudTrailV1) =>
    act(
      { operation: way, items: trailsOf(some, from), into },
      some,
      way === 'move' ? `${many(some)}: movido.` : `${many(some)}: copiado.`,
      way === 'move'
        ? () => ({ operation: 'move', items: trailsOf(some, into), into: from })
        : undefined,
    );
  const paste = () => {
    if (!held || !trail || !isOwn) return;
    void place_(held.way, held.from, held.items, trail);
    if (held.way === 'move') setHeld(null);
  };
  const open = (item: CloudItemV1, from = trail!) => {
    if (item.kind === 'folder') return goInto(trailOf(from, item));
    if (item.kind === 'notebook' && item.web) window.open(item.web, '_blank', 'noopener');
    else setViewed({ trail: trailOf(from, item), item });
  };
  const saveAll = (some: readonly CloudItemV1[], from = trail!) => {
    // The browser takes one at a time.
    for (const [index, item] of some.entries())
      setTimeout(() => save(trailOf(from, item), item.name), index * 600);
  };
  const create = async (file: NewFile, name: string) => {
    // Opened by the press itself, or the browser would not let it; it goes there once there is where to go.
    const tab = window.open('', '_blank');
    try {
      const item = await newFile(trail!, file, name);
      patch((was) => [...was, item]);
      if (tab && item.web) {
        tab.opener = null;
        tab.location.replace(item.web);
      } else tab?.close();
    } catch (cause) {
      tab?.close();
      throw cause;
    }
  };

  const option = (text: string, icon: Option['icon'], onChoose: () => void, keys?: string): Option => ({
    text,
    icon,
    onChoose,
    ...(keys && !phone && { keys }),
  });
  /** What can be done with these: one, or all that are chosen. */
  const optionsOf = (some: readonly CloudItemV1[], from = trail!): Option[][] => {
    const [item] = some;
    if (!item) return [];
    const isOne = some.length === 1;
    const isFile = item.kind === 'file';
    const program = programOf(item);
    const mine = isMine(from);
    const opens: Option[] = [];
    if (isOne) opens.push(option('Abrir', SquareArrowOutUpRight, () => open(item, from), 'Enter'));
    if (isOne && item.kind !== 'folder' && item.web)
      opens.push(
        option(openLabel(item), ExternalLink, () => window.open(item.web!, '_blank', 'noopener')),
      );
    if (isOne && program && !phone)
      opens.push(
        option(`Abrir no ${kindOf(item).app!.name} do computador`, MonitorUp, () =>
          location.assign(program),
        ),
      );
    const takes: Option[] = [];
    if (some.every(({ kind }) => kind === 'file'))
      takes.push(option('Baixar', Download, () => saveAll(some, from)));
    if (isOne && mine && people)
      takes.push(
        option('Enviar a um professor', Send, () => setAsking({ kind: 'send', item })),
      );
    if (isOne && item.web)
      takes.push(
        option('Copiar link', Link2, () =>
          void copied(item.web!).then((done) =>
            done ? setTold({ line: 'Link copiado. Abre para quem já tem acesso.' }) : onTell('O navegador não deixou copiar.'),
          ),
        ),
      );
    const changes: Option[] = [];
    if (mine && isOne)
      changes.push(option('Mudar o nome', Pencil, () => setAsking({ kind: 'name', item }), 'F2'));
    if (mine)
      changes.push(
        option('Mover', FolderInput, () => setAsking({ kind: 'place', items: some, way: 'move' })),
      );
    changes.push(
      option(mine ? 'Fazer uma cópia' : 'Copiar para os meus', Copy, () =>
        setAsking({ kind: 'place', items: some, way: 'copy' }),
      ),
    );
    if (isOne)
      changes.push(
        option(isFile && mine ? 'Detalhes e versões' : 'Detalhes', Info, () =>
          setAsking({ kind: 'about', item }),
        ),
      );
    return [
      opens,
      takes,
      changes,
      mine ? [option('Excluir', Trash2, () => drop(some), 'Del')] : [],
    ].filter((kind) => kind.length);
  };
  const folderOptions = (): Option[][] =>
    isOwn
      ? [
          [
            option('Nova pasta', FolderPlus, () => setAsking({ kind: 'folder' })),
            option('Enviar arquivos', CloudUpload, () => files.current?.click()),
            ...(phone ? [] : [option('Enviar uma pasta', FolderUp, () => folders.current?.click())]),
          ],
          NEW_FILES.map((file) =>
            option(file.label, file.icon, () => setAsking({ kind: 'new', file })),
          ),
          [
            ...(held ? [option(`Colar ${many(held.items)}`, ClipboardPaste, paste, 'Ctrl V')] : []),
            option('Atualizar', RefreshCw, () => void read()),
          ],
        ]
      : [[option('Atualizar', RefreshCw, () => void read())]];
  const offerOfItems = (some: readonly CloudItemV1[], from?: CloudTrailV1): Offer => ({
    picture: <KindPicture item={some[0]!} />,
    title: many(some),
    about:
      some.length > 1
        ? sizeText(some.reduce((sum, { size }) => sum + size, 0))
        : some[0]!.kind === 'folder'
          ? countText(some[0]!.children)
          : `${kindOf(some[0]!).name}, ${sizeText(some[0]!.size)}`,
    options: optionsOf(some, from),
  });
  const offerOfFolder = (): Offer => ({
    picture: <KindPicture item={{ name: '', kind: 'folder', children: items.length }} />,
    title: folder?.way.at(-1)?.name ?? 'Meus arquivos',
    about: countText(items.length),
    options: folderOptions(),
  });
  const withChosen = (item: CloudItemV1) => (chosen.has(item.id) ? chosen.chosen : [item]);
  const { page, onContextMenu, openUnder, menu } = usePageMenu((target) => {
    const id = target.closest<HTMLElement>('.nv-folder [data-item]')?.dataset.item;
    const item = items.find((one) => one.id === id);
    return item ? offerOfItems(withChosen(item)) : offerOfFolder();
  }, onTell);

  /** Files of the computer, or what is dragged from the page itself, onto a folder. */
  const landing = (into: CloudTrailV1, id: string) => ({
    onDragOver: (event: DragEvent) => {
      const { types } = event.dataTransfer;
      if (!types.includes('Files') && !types.includes(INSIDE)) return;
      event.preventDefault();
      event.stopPropagation();
      event.dataTransfer.dropEffect = types.includes(INSIDE) ? 'move' : 'copy';
      setOver(id);
    },
    onDragLeave: (event: DragEvent) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(null);
    },
    onDrop: (event: DragEvent) => {
      event.preventDefault();
      event.stopPropagation();
      setOver(null);
      const inside = event.dataTransfer.getData(INSIDE);
      if (!inside) {
        void chosenIn(event.dataTransfer).then((some) => uploads.send(into, some));
        return;
      }
      const ids = new Set(inside.split(' '));
      const some = items.filter((item) => ids.has(item.id) && item.id !== id);
      if (some.length && trail && into.ids.join() !== trail.ids.join())
        void place_('move', trail, some, into);
    },
  });
  const startDrag = (event: DragEvent, item: CloudItemV1) => {
    event.dataTransfer.setData(INSIDE, withChosen(item).map(({ id }) => id).join(' '));
    event.dataTransfer.effectAllowed = 'move';
  };

  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (isTyping(event.target) || viewed || asking || !trail) return;
      const some = chosen.chosen;
      const isCtrl = event.ctrlKey || event.metaKey;
      const letter = event.key.toLowerCase();
      const does = (work: () => void) => {
        event.preventDefault();
        work();
      };
      if (isCtrl && letter === 'a') does(chosen.all);
      else if (event.key === 'Escape' && some.length) chosen.none();
      else if (isCtrl && letter === 'v' && held && isOwn) does(paste);
      else if (!some.length) return;
      else if (isCtrl && letter === 'c') setHeld({ way: 'copy', from: trail, items: some });
      else if (isCtrl && letter === 'x' && isOwn) setHeld({ way: 'move', from: trail, items: some });
      else if (event.key === 'Delete' && isOwn) does(() => drop(some));
      else if (event.key === 'F2' && isOwn && some.length === 1)
        does(() => setAsking({ kind: 'name', item: some[0]! }));
    };
    addEventListener('keydown', press);
    return () => removeEventListener('keydown', press);
  });

  const way: readonly CloudStepV1[] = folder?.way ?? [];
  const where = [isOwn ? 'Meus arquivos' : 'Compartilhados', ...way.map(({ name }) => name)];
  const robot = useFilesRobot({
    trail,
    items,
    where,
    open: viewed?.item ?? null,
    people: people ?? null,
    onOpen: open,
    onGo: goTo,
    onFind: looking.setText,
    onSave: saveAll,
    onChanged: () => void read(),
  });
  const SortIcon = SORTS[sort].icon;
  const nextSort = () => {
    const all = Object.keys(SORTS) as Sort[];
    const next = all[(all.indexOf(sort) + 1) % all.length]!;
    setSort(next);
    keepIn(deviceStore(), SORT, next);
  };
  const nextLook = () => {
    const next = look === 'tiles' ? 'lines' : 'tiles';
    setLook(next);
    keepIn(deviceStore(), LOOK, next);
  };
  const shared = {
    onOpen: open,
    onExpect: (item: CloudItemV1) => trail && expect(trailOf(trail, item)),
  };

  const contentNow = () => {
    if (opened?.state === 'closed')
      return (
        <Empty
          title={opened.reason === 'off' ? 'A Nuvem ainda não foi ligada.' : 'Sua pasta ainda não foi ligada.'}
          about="Fale com a secretaria."
        />
      );
    if (opened?.state === 'failed')
      return (
        <Empty title={opened.reason === 'gone' ? 'Esta pasta não está mais aqui.' : WHY[opened.reason]}>
          <Button variant="secondary" onPress={() => (trail?.ids.length ? goInto(TOP) : void read())}>
            {trail?.ids.length ? 'Ir para Meus arquivos' : 'Tentar de novo'}
          </Button>
        </Empty>
      );
    if (!folder) return <ThingsSkeleton look={look} />;
    if (looking.isOn)
      return (
        <Found
          found={looking.found}
          isLooking={looking.isLooking}
          at={trail!}
          where={where[0]!}
          onOpen={(item, from) => {
            if (item.kind === 'folder') looking.setText('');
            open(item, from);
          }}
        />
      );
    if (!items.length)
      return isOwn ? (
        <Empty title="Nada aqui ainda." about={phone ? undefined : 'Arraste arquivos para cá.'}>
          <Button onPress={() => files.current?.click()}>
            <CloudUpload size={17} aria-hidden="true" />
            Enviar arquivos
          </Button>
        </Empty>
      ) : (
        <Empty title="Esta pasta está vazia." />
      );
    return (
      <>
        <Things
          items={items}
          look={look}
          label="Arquivos"
          chosen={chosen}
          onSeen={see}
          onMenu={(item, at) => openUnder(offerOfItems(withChosen(item)), at)}
          {...shared}
          {...(isOwn && {
            over,
            onDragStart: startDrag,
            dropOn: (item: CloudItemV1) => landing(trailOf(trail!, item), item.id),
          })}
        />
        {folder.isCut ? (
          <p className="nv-cut">Esta pasta tem mais do que cabe aqui. Procure pelo nome.</p>
        ) : null}
      </>
    );
  };
  const viewedIn = viewed && { ...viewed.trail, ids: viewed.trail.ids.slice(0, -1) };
  const isViewedHere = viewedIn && trail && viewedIn.ids.join() === trail.ids.join();

  return (
    <section
      ref={page as RefObject<HTMLDivElement>}
      className="nv"
      data-at={place.at}
      data-over={over === 'page'}
      onContextMenu={trail ? onContextMenu : undefined}
      {...(isOwn && folder && landing(trail, 'page'))}
    >
      <header className="nv-head">
        <Sky />
        <h1 className="tr-letters">Nuvem</h1>
        <Choices
          className="nv-places"
          label="Onde olhar"
          options={PLACES}
          value={isOwn || place.at !== 'folder' ? place.at : 'shared'}
          onChange={(id) => (id === 'folder' ? goInto(TOP) : goTo({ at: id as 'shared' | 'bin' }))}
        />
        {trail && opened?.state !== 'closed' ? (
          <SearchField
            className="nv-search"
            aria-label="Procurar nos arquivos"
            value={looking.text}
            onChange={looking.setText}
          >
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input placeholder="Procurar" />
              <SearchField.ClearButton />
            </SearchField.Group>
          </SearchField>
        ) : null}
        {isOwn && folder ? (
          <div className="nv-make">
            <Button
              className="nv-new"
              aria-label="Novo"
              onPress={({ target }) => openUnder(offerOfFolder(), target)}
            >
              <Plus size={18} aria-hidden="true" />
              Novo
            </Button>
            <Button className="nv-send" onPress={() => files.current?.click()}>
              <CloudUpload size={18} aria-hidden="true" />
              Enviar
            </Button>
          </div>
        ) : null}
      </header>
      <div className="nv-folder" aria-busy={isReading}>
        {trail && opened?.state !== 'closed' ? (
          <div className="nv-bar" data-choosing={chosen.chosen.length > 0}>
            {chosen.chosen.length ? (
              <ChosenBar
                items={chosen.chosen}
                options={optionsOf(chosen.chosen)}
                onNone={chosen.none}
              />
            ) : (
              <>
                <nav className="nv-way" aria-label="Pastas">
                  <Steps
                    way={way}
                    top={where[0]}
                    onStep={(ids) =>
                      isOwn || ids.length ? goInto({ ...trail, ids }) : goTo({ at: 'shared' })
                    }
                    stepProps={(ids) => {
                      const id = ids.at(-1) ?? 'top';
                      return isOwn ? { ...landing({ ...trail, ids }, id), 'data-over': over === id } : {};
                    }}
                  />
                </nav>
                {held && isOwn ? (
                  <Button size="sm" variant="secondary" onPress={paste}>
                    <ClipboardPaste size={15} aria-hidden="true" />
                    Colar {many(held.items)}
                  </Button>
                ) : null}
                <Button
                  isIconOnly
                  size="sm"
                  variant="ghost"
                  aria-label={`Ordem: ${SORTS[sort].name}`}
                  onPress={nextSort}
                >
                  <SortIcon size={17} />
                </Button>
                <Button
                  isIconOnly
                  size="sm"
                  variant="ghost"
                  aria-label={look === 'tiles' ? 'Ver em lista' : 'Ver em quadros'}
                  onPress={nextLook}
                >
                  {look === 'tiles' ? <List size={17} /> : <LayoutGrid size={17} />}
                </Button>
              </>
            )}
          </div>
        ) : null}
        {robot.proposal ? (
          <ProposalView proposal={robot.proposal} onClose={robot.drop} />
        ) : null}
        {trail ? contentNow() : null}
        {place.at === 'shared' ? (
          <SharedPage
            onOpen={(from, item) =>
              item.kind === 'folder' ? goInto({ from, ids: [item.id] }) : setViewed({ trail: { from, ids: [item.id] }, item })
            }
            onTell={onTell}
          />
        ) : null}
        {place.at === 'bin' ? <BinPage onTell={onTell} /> : null}
      </div>
      {over === 'page' ? (
        <p className="nv-landing">
          <CloudUpload aria-hidden="true" />
          Solte para enviar para {where.at(-1)}
        </p>
      ) : null}
      <input
        ref={files}
        type="file"
        multiple
        hidden
        onChange={({ target }) => {
          if (trail && target.files) void uploads.send(trail, chosenOf(target.files));
          target.value = '';
        }}
      />
      <input
        ref={folders}
        type="file"
        multiple
        hidden
        {...{ webkitdirectory: '' }}
        onChange={({ target }) => {
          if (trail && target.files) void uploads.send(trail, chosenOf(target.files));
          target.value = '';
        }}
      />
      {menu}
      {viewed ? (
        <Viewer
          {...viewed}
          files={isViewedHere ? items.filter(({ kind }) => kind === 'file') : []}
          actions={
            <Button
              isIconOnly
              variant="ghost"
              aria-label="Mais opções"
              onPress={({ target }) => openUnder(offerOfItems([viewed.item], viewedIn!), target)}
            >
              <Info size={18} />
            </Button>
          }
          onOpen={(item) => setViewed({ trail: trailOf(viewedIn!, item), item })}
          onClose={() => setViewed(null)}
        />
      ) : null}
      {asking ? windowOf(asking) : null}
      <UploadsTray uploads={uploads} onOpen={(item, into) => open(item, into)} />
      {told ? (
        <p className="nv-told" role="status">
          {told.line}
          {told.undo ? (
            <button type="button" onClick={() => void told.undo!()}>
              <Undo2 size={15} aria-hidden="true" />
              Desfazer
            </button>
          ) : null}
          <button type="button" aria-label="Fechar aviso" onClick={() => setTold(null)}>
            <X size={15} aria-hidden="true" />
          </button>
        </p>
      ) : null}
    </section>
  );

  /** The window of what is being asked for; `from` is the folder it is in. */
  function windowOf(now: Asking) {
    const onClose = () => setAsking(null);
    const from = viewedIn ?? trail!;
    const must = (outcomes: readonly CloudOutcomeV1[]) => {
      const failed = outcomes.find((one) => !one.done);
      if (failed && !failed.done) throw new CloudError(failed.reason);
      return outcomes;
    };
    switch (now.kind) {
      case 'folder':
        return (
          <NameWindow
            title="Nova pasta"
            verb="Criar"
            onName={async (name) => {
              const [made] = must(await change({ operation: 'folder', into: trail!, name }));
              if (made?.done && made.item) patch((was) => [...was, made.item!]);
            }}
            onClose={onClose}
          />
        );
      case 'new':
        return (
          <NameWindow
            title={now.file.label}
            verb="Criar"
            end={now.file.end}
            onName={(name) => create(now.file, name)}
            onClose={onClose}
          />
        );
      case 'name': {
        const [name, end] = nameParts(now.item);
        return (
          <NameWindow
            title="Mudar o nome"
            verb="Salvar"
            name={name}
            end={end}
            onName={async (next) => {
              const at = trailOf(from, now.item);
              must(await change({ operation: 'rename', at, name: next }));
              patch((was) => was.map((one) => (one.id === now.item.id ? { ...one, name: next } : one)));
              setViewed((was) => was && { ...was, item: { ...was.item, name: next } });
              setTold({
                line: `Agora é ${next}.`,
                undo: async () => {
                  await change({ operation: 'rename', at, name: now.item.name }).catch((cause: unknown) =>
                    onTell(whyOf(cause)),
                  );
                  setTold(null);
                  void read();
                },
              });
              void read();
            }}
            onClose={onClose}
          />
        );
      }
      case 'place':
        return (
          <FolderWindow
            title={now.way === 'move' ? `Mover ${many(now.items)}` : `Copiar ${many(now.items)}`}
            verb={now.way === 'move' ? 'Mover para cá' : 'Copiar para cá'}
            start={isMine(from) ? from : TOP}
            except={new Set(now.items.map(({ id }) => id))}
            onFolder={async (into) => {
              setViewed(null);
              await place_(now.way, from, now.items, into);
            }}
            onClose={onClose}
          />
        );
      case 'send':
        return (
          <SendWindow
            item={now.item}
            people={people ?? null}
            onSend={async (to) => {
              must(await change({ operation: 'send', at: trailOf(from, now.item), to }));
              setTold({ line: `${now.item.name}: enviado.` });
            }}
            onClose={onClose}
          />
        );
      case 'about':
        return (
          <AboutWindow
            trail={trailOf(from, now.item)}
            item={now.item}
            where={where.join(' › ')}
            isReadOnly={!isMine(from)}
            onChanged={() => {
              setTold({ line: 'Voltou à versão escolhida.' });
              setViewed(null);
              void read();
            }}
            onClose={onClose}
          />
        );
    }
  }
}

/** What to do with everything that is chosen. */
function ChosenBar({
  items,
  options,
  onNone,
}: Readonly<{
  items: readonly CloudItemV1[];
  options: readonly (readonly Option[])[];
  onNone: () => void;
}>) {
  return (
    <div className="nv-chosen" role="toolbar" aria-label="Com os escolhidos">
      <button type="button" aria-label="Desmarcar" onClick={onNone}>
        <X size={17} aria-hidden="true" />
      </button>
      <strong>{items.length === 1 ? '1 escolhido' : `${items.length} escolhidos`}</strong>
      {options.flat().map(({ text, icon: Icon, onChoose }) => (
        <button key={text} type="button" title={text} onClick={onChoose}>
          <Icon size={16} aria-hidden="true" />
          <span>{text}</span>
        </button>
      ))}
    </div>
  );
}

function Found({
  found,
  isLooking,
  at,
  where,
  onOpen,
}: Readonly<{
  found: CloudFoundV1['found'] | null;
  isLooking: boolean;
  at: CloudTrailV1;
  where: string;
  onOpen: (item: CloudItemV1, from: CloudTrailV1) => void;
}>) {
  return (
    <div className="nv-found" aria-busy={isLooking}>
      <ul>
        {found?.map(({ item, way }) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onOpen(item, { from: at.from, ids: way.map(({ id }) => id) })}
            >
              <KindPicture item={item} />
              <span>
                <strong>{item.name}</strong>
                <small>{[where, ...way.map(({ name }) => name)].join(' › ')}</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {isLooking ? <p className="nv-looking">Procurando nas pastas</p> : null}
      {!isLooking && found?.length === 0 ? <Empty title="Nada com esse nome." /> : null}
    </div>
  );
}

/** Behind the name of the page. It only moves as the page arrives. */
function Sky() {
  return (
    <svg className="nv-sky" viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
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
