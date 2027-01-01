import { Button } from '@heroui/react';
import {
  ArrowDownAZ,
  ArrowDownWideNarrow,
  ClipboardPaste,
  Clock3,
  CloudUpload,
  LayoutGrid,
  List,
  X,
  type LucideIcon,
} from 'lucide-react';
import type {
  CloudFoundV1,
  CloudItemV1,
  CloudStepV1,
  CloudTrailV1,
} from '../../../shared/teachers/cloud-v1';
import type { Option } from '../home/page-menu';
import { goInto, goTo, type Chosen, type Sort } from './use-cloud';
import { isMine } from './cloud-server';
import { Steps } from './dialogs';
import { Empty } from './empty';
import type { Look } from './files';
import { KindPicture } from './kinds';
import type { Landing } from './use-landing';
import { many } from './use-doing';
import type { Search } from './use-search';

const SORTS: Readonly<Record<Sort, { name: string; icon: LucideIcon; next: Sort }>> = {
  name: { name: 'por nome', icon: ArrowDownAZ, next: 'new' },
  new: { name: 'os últimos primeiro', icon: Clock3, next: 'size' },
  size: { name: 'os maiores primeiro', icon: ArrowDownWideNarrow, next: 'name' },
};

/** Over the files: the way to the folder and how they are seen or, with some chosen, what to do with them. */
export function FolderBar({
  trail,
  way,
  top,
  isOpen,
  chosen,
  options,
  held,
  look,
  sort,
  landing,
  onPaste,
  onLook,
  onSort,
}: Readonly<{
  trail: CloudTrailV1;
  way: readonly CloudStepV1[];
  /** The name of where the way begins. */
  top: string;
  /** Whether the teacher puts things in it. */
  isOpen: boolean;
  chosen: Chosen;
  /** Of what is chosen. */
  options: readonly (readonly Option[])[];
  held: readonly CloudItemV1[] | null;
  look: Look;
  sort: Sort;
  landing: Landing;
  onPaste: () => void;
  onLook: (look: Look) => void;
  onSort: (sort: Sort) => void;
}>) {
  const isOwn = isMine(trail);
  const { name, icon: SortIcon, next } = SORTS[sort];
  const isTiles = look === 'tiles';
  if (chosen.chosen.length)
    return (
      <div className="nv-bar">
        <div className="nv-chosen" role="toolbar" aria-label="Com os escolhidos">
          <button type="button" aria-label="Desmarcar" onClick={chosen.none}>
            <X size={17} aria-hidden="true" />
          </button>
          <strong>
            {chosen.chosen.length === 1 ? '1 escolhido' : `${chosen.chosen.length} escolhidos`}
          </strong>
          {options.flat().map(({ text, icon: Icon, onChoose }) => (
            <button key={text} type="button" title={text} onClick={onChoose}>
              <Icon size={16} aria-hidden="true" />
              <span>{text}</span>
            </button>
          ))}
        </div>
      </div>
    );
  return (
    <div className="nv-bar">
      <nav className="nv-way" aria-label="Pastas">
        <Steps
          way={way}
          top={top}
          onStep={(ids) =>
            isOwn || ids.length ? goInto({ ...trail, ids }) : goTo({ at: 'shared' })
          }
          stepProps={(ids) =>
            isOpen && (isOwn || ids.length)
              ? landing.on({ ...trail, ids }, ids.at(-1) ?? 'top')
              : {}
          }
        />
      </nav>
      {held && isOpen ? (
        <Button size="sm" variant="secondary" onPress={onPaste}>
          <ClipboardPaste size={15} aria-hidden="true" />
          Colar {many(held)}
        </Button>
      ) : null}
      <Button
        isIconOnly
        size="sm"
        variant="ghost"
        aria-label={`Ordem: ${name}`}
        onPress={() => onSort(next)}
      >
        <SortIcon size={17} />
      </Button>
      <Button
        isIconOnly
        size="sm"
        variant="ghost"
        aria-label={isTiles ? 'Ver em lista' : 'Ver em quadros'}
        onPress={() => onLook(isTiles ? 'lines' : 'tiles')}
      >
        {isTiles ? <List size={17} /> : <LayoutGrid size={17} />}
      </Button>
    </div>
  );
}

/** What was found with a name, each with where it is. */
export function Found({
  search: { found, isLooking },
  at,
  top,
  onOpen,
}: Readonly<{
  search: Pick<Search, 'found' | 'isLooking'>;
  at: CloudTrailV1;
  top: string;
  onOpen: (item: CloudItemV1, from: CloudTrailV1) => void;
}>) {
  const placeOf = (way: CloudFoundV1['found'][number]['way']) =>
    [top, ...way.map(({ name }) => name)].join(' › ');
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
                <small>{placeOf(way)}</small>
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

/** A folder with nothing in it: what to do, when the teacher puts things there. */
export function NothingHere({
  isOpen,
  phone,
  onChoose,
}: Readonly<{ isOpen: boolean; phone: boolean; onChoose: () => void }>) {
  if (!isOpen) return <Empty title="Esta pasta está vazia." />;
  return (
    <Empty title="Nada aqui ainda." about={phone ? undefined : 'Arraste arquivos para cá.'}>
      <Button onPress={onChoose}>
        <CloudUpload size={17} aria-hidden="true" />
        Enviar arquivos
      </Button>
    </Empty>
  );
}
