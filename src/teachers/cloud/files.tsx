import { Ellipsis, Check } from 'lucide-react';
import { useEffect, useRef, type CSSProperties, type DragEvent, type MouseEvent } from 'react';
import type { CloudItemV1 } from '../../../shared/teachers/cloud-v1';
import { countText, KindPicture, personText, sizeText, whenText } from './kinds';
import { pictureOf, type Chosen } from './use-cloud';

export type Look = 'tiles' | 'lines';
/** What a place of the page does with what is dragged onto it: files of the computer or things of the folder. */
export type DropOn = (target: CloudItemV1) => {
  'data-over': boolean;
  onDragOver: (event: DragEvent) => void;
  onDragLeave: (event: DragEvent) => void;
  onDrop: (event: DragEvent) => void;
};
type Shared = Readonly<{
  /** All the teachers put things in the folder: each one says who did. */
  isOfAll: boolean;
  chosen: Chosen;
  onOpen: (item: CloudItemV1) => void;
  /** Its options, at the button that asked for them. */
  onMenu: (item: CloudItemV1, at: Element) => void;
  onExpect: (item: CloudItemV1) => void;
  onSeen: (item: CloudItemV1) => void;
  onDragStart?: (event: DragEvent, item: CloudItemV1) => void;
  dropOn?: DropOn;
}>;

/** How long a finger stays on something to choose it. */
const HOLD_MS = 420;

function Thing({
  item,
  isOfAll,
  chosen,
  onOpen,
  onMenu,
  onExpect,
  onSeen,
  onDragStart,
  dropOn,
}: Shared & Readonly<{ item: CloudItemV1 }>) {
  const box = useRef<HTMLLIElement>(null);
  const hold = useRef(0);
  /** The finger that chose something does not open it as it leaves. */
  const isHeld = useRef(false);
  useEffect(() => {
    const element = box.current!;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      watch.disconnect();
      onSeen(item);
    });
    watch.observe(element);
    return () => watch.disconnect();
  }, [item, onSeen]);
  const picture = pictureOf(item);
  const isChosen = chosen.has(item.id);
  const press = (event: MouseEvent) => {
    if (isHeld.current) {
      isHeld.current = false;
      return;
    }
    if (event.ctrlKey || event.metaKey) chosen.pick(item.id);
    else if (event.shiftKey) chosen.pick(item.id, { all: true });
    // With something chosen, a finger goes on choosing.
    else if (chosen.chosen.length && matchMedia('(hover: none)').matches) chosen.pick(item.id);
    else onOpen(item);
  };
  const isFolder = item.kind === 'folder';
  const size = isFolder ? countText(item.children) : sizeText(item.size);
  const by = isOfAll && item.canChange ? 'Você' : personText(item.changedBy ?? '');
  return (
    <li
      ref={box}
      className="nv-thing"
      data-item={item.id}
      data-folder={isFolder}
      data-chosen={isChosen}
      draggable={onDragStart !== undefined}
      onDragStart={(event) => onDragStart?.(event, item)}
      onPointerDown={({ pointerType }) => {
        isHeld.current = false;
        if (pointerType !== 'mouse')
          hold.current = window.setTimeout(() => {
            isHeld.current = true;
            navigator.vibrate?.(12);
            chosen.pick(item.id);
          }, HOLD_MS);
      }}
      onPointerUp={() => clearTimeout(hold.current)}
      onPointerCancel={() => clearTimeout(hold.current)}
      onPointerEnter={({ pointerType }) => pointerType === 'mouse' && isFolder && onExpect(item)}
      {...(isFolder && dropOn?.(item))}
    >
      <button type="button" className="nv-press" onClick={press}>
        <span className="nv-face">
          {picture ? <img src={picture} alt="" decoding="async" /> : <KindPicture item={item} />}
          {picture ? <KindPicture item={item} className="nv-corner" /> : null}
        </span>
        <span className="nv-name-of">
          <strong>{item.name}</strong>
          <small>
            {isOfAll && by && (item.canChange || !isFolder) ? by : size}
            <i>{whenText(item.changedAt)}</i>
          </small>
        </span>
        <span className="nv-when">{whenText(item.changedAt)}</span>
        <span className="nv-by">{by}</span>
        <span className="nv-size">{size}</span>
      </button>
      <button
        type="button"
        className="nv-check"
        aria-pressed={isChosen}
        aria-label={`Escolher ${item.name}`}
        onClick={({ shiftKey }) => chosen.pick(item.id, { all: shiftKey })}
      >
        <Check size={13} strokeWidth={3} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="nv-more"
        aria-label={`Opções de ${item.name}`}
        onClick={({ currentTarget }) => onMenu(item, currentTarget)}
      >
        <Ellipsis size={18} aria-hidden="true" />
      </button>
    </li>
  );
}

/** Folders first and then the files: as tiles, each with its picture, or as lines. */
export function Things({
  items,
  look,
  label,
  ...shared
}: Shared & Readonly<{ items: readonly CloudItemV1[]; look: Look; label: string }>) {
  const folders = items.filter(({ kind }) => kind === 'folder');
  const files = items.filter(({ kind }) => kind !== 'folder');
  return (
    <div className="nv-things" data-look={look}>
      {look === 'lines' && items.length ? (
        <p className="nv-titles" aria-hidden="true">
          <span>Nome</span>
          <span>Mudou</span>
          <span>Por</span>
          <span>Tamanho</span>
        </p>
      ) : null}
      {[folders, files].map((some, index) =>
        some.length ? (
          <ul
            key={index ? 'files' : 'folders'}
            aria-label={index ? label : 'Pastas'}
            data-of={index ? 'files' : 'folders'}
          >
            {some.map((item) => (
              <Thing key={item.id} item={item} {...shared} />
            ))}
          </ul>
        ) : null,
      )}
    </div>
  );
}

/** In the place of what is on its way. */
export function ThingsSkeleton({ look }: Readonly<{ look: Look }>) {
  return (
    <div className="nv-things nv-skeleton" data-look={look} aria-hidden="true">
      {(['folders', 'files'] as const).map((of) => (
        <ul key={of} data-of={of}>
          {Array.from({ length: of === 'files' ? 10 : 4 }, (_, index) => (
            <li key={index} className="nv-thing" style={{ '--at': index } as CSSProperties} />
          ))}
        </ul>
      ))}
    </div>
  );
}
