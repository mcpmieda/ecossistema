import { useState, type DragEvent } from 'react';
import type { CloudItemV1, CloudTrailV1 } from '../../../shared/teachers/cloud-v1';
import { keyOf } from './cloud-server';
import { chosenIn, type Chosen } from './uploads';

/** What is being dragged inside the page, so that it is not taken for a file of the computer. */
const INSIDE = 'application/x-nuvem';

/** Things of the page dragged onto a folder, and files of the computer onto any place of the page. */
export function useLanding({
  trail,
  items,
  withChosen,
  onMove,
  onFiles,
}: Readonly<{
  trail: CloudTrailV1 | null;
  items: readonly CloudItemV1[];
  /** The thing, or all that are chosen when it is one of them. */
  withChosen: (item: CloudItemV1) => readonly CloudItemV1[];
  onMove: (some: readonly CloudItemV1[], into: CloudTrailV1) => void;
  onFiles: (into: CloudTrailV1, files: readonly Chosen[]) => void;
}>) {
  /** Over which folder something is held. */
  const [over, setOver] = useState<string | null>(null);
  const drop = (event: DragEvent, into: CloudTrailV1, id: string) => {
    const inside = event.dataTransfer.getData(INSIDE);
    if (!inside) {
      void chosenIn(event.dataTransfer).then((files) => onFiles(into, files));
      return;
    }
    const ids = new Set(inside.split(' '));
    const some = items.filter((item) => ids.has(item.id) && item.id !== id);
    if (some.length && trail && keyOf(into) !== keyOf(trail)) onMove(some, into);
  };
  const on = (into: CloudTrailV1, id: string) => ({
    'data-over': over === id,
    onDragOver: (event: DragEvent) => {
      const { types } = event.dataTransfer;
      const isInside = types.includes(INSIDE);
      if (!isInside && !types.includes('Files')) return;
      event.preventDefault();
      event.stopPropagation();
      event.dataTransfer.dropEffect = isInside ? 'move' : 'copy';
      setOver(id);
    },
    onDragLeave: (event: DragEvent) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(null);
    },
    onDrop: (event: DragEvent) => {
      event.preventDefault();
      event.stopPropagation();
      setOver(null);
      drop(event, into, id);
    },
  });
  const start = (event: DragEvent, item: CloudItemV1) => {
    const some = withChosen(item);
    // What is of another person stays where it is.
    if (!some.every(({ canChange }) => canChange)) return event.preventDefault();
    const ids = some.map(({ id }) => id);
    event.dataTransfer.setData(INSIDE, ids.join(' '));
    event.dataTransfer.effectAllowed = 'move';
  };
  return { over, on, start };
}
export type Landing = ReturnType<typeof useLanding>;
