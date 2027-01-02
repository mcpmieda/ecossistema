import { useRef, type DragEvent, type PointerEvent, type RefObject } from 'react';
import { reducedMotion } from './device';

/** As far as a finger goes before it is known whether it slides the thing or moves what is in it, and how much more
 * sideways than down it has to go. What begins at the edge of the glass is the phone's own, to go back. */
const CLEAR = 8;
const SIDEWAYS = 1.2;
const EDGE = 24;
/** Where it would be this long after it is let go: past the middle it leaves, so a quick push is enough. */
const AHEAD_MS = 250;
const LATELY_MS = 100;
/** Goes past its place and comes back to it, as what is on a spring. */
export const SPRING = 'cubic-bezier(0.3, 1.45, 0.5, 1)';
/** Nothing moves: it was asked for, or the browser cannot. */
export const isStill = () => reducedMotion() || !('animate' in Element.prototype);

/** The next is at the right (1), and comes with what is taken to the left. */
export type Side = 1 | -1;
const sideOf = (x: number): Side => (x < 0 ? 1 : -1);
type Hold = {
  pointer: number;
  from: { x: number; y: number };
  width: number;
  /** The page may be smaller than the glass says (`--zoom`). */
  scale: number;
  x: number;
  trail: { x: number; at: number }[];
  /** It is known to slide. */
  isOurs: boolean;
};
type Sides = {
  /** Whether there is anything on that side: where there is not, it goes less and less. */
  isOpen: (side: Side) => boolean;
  /** It is known to slide, from now on. */
  onTake?: () => void;
  /** So many px from its place. */
  onMove: (x: number) => void;
  /** Let go far or fast enough to go; whether it did. */
  onLet: (side: Side, x: number, speed: number) => boolean;
  onBack: (x: number) => void;
};

/** A finger, or the mouse, that takes a thing to its sides; up and down is left to the page (`touch-action: pan-y`). */
export function useSideways(box: RefObject<HTMLElement | null>, sides: Sides) {
  const hold = useRef<Hold | null>(null);
  const letGo = (): Hold | null => {
    const { current } = hold;
    hold.current = null;
    delete box.current!.dataset.held;
    return current?.isOurs ? current : null;
  };
  const onPointerDown = (event: PointerEvent) => {
    // Another finger takes nothing out of the first one.
    if (!event.isPrimary) return;
    hold.current = null;
    const isText = (event.target as Element).closest('input') !== null;
    const isMouse = event.pointerType === 'mouse';
    const isEdge = Math.min(event.clientX, innerWidth - event.clientX) < EDGE;
    if (event.button || (isMouse ? isText : isEdge)) return;
    const width = box.current!.offsetWidth;
    hold.current = {
      pointer: event.pointerId,
      from: { x: event.clientX, y: event.clientY },
      width,
      scale: width / box.current!.getBoundingClientRect().width,
      x: 0,
      trail: [{ x: 0, at: event.timeStamp }],
      isOurs: false,
    };
  };
  const onPointerMove = (event: PointerEvent) => {
    const { current } = hold;
    if (!current || event.pointerId !== current.pointer) return;
    const across = event.clientX - current.from.x;
    if (!current.isOurs) {
      const down = Math.abs(event.clientY - current.from.y);
      if (Math.max(Math.abs(across), down) < CLEAR) return;
      if (Math.abs(across) < down * SIDEWAYS) {
        hold.current = null;
        return;
      }
      current.isOurs = true;
      current.from.x += Math.sign(across) * CLEAR;
      box.current!.dataset.held = 'true';
      box.current!.setPointerCapture(event.pointerId);
      sides.onTake?.();
    }
    // A drawer under it is pulled down to close: not by this finger.
    event.stopPropagation();
    const { width } = current;
    const x = (event.clientX - current.from.x) * current.scale;
    const isOpen = sides.isOpen(sideOf(x));
    current.x = isOpen
      ? x
      : Math.sign(x) * width * 0.3 * (1 - 1 / (1 + (1.6 * Math.abs(x)) / width));
    // A slow phone tells few moves: the last one always counts.
    current.trail = [
      ...current.trail.filter(
        ({ at }, index, { length }) => index === length - 1 || event.timeStamp - at < LATELY_MS,
      ),
      { x: current.x, at: event.timeStamp },
    ];
    sides.onMove(current.x);
  };
  const onPointerUp = (event: PointerEvent) => {
    const held = letGo();
    if (!held) return;
    // What was under the finger was not chosen.
    const chosen = (click: Event) => {
      click.preventDefault();
      click.stopPropagation();
    };
    const element = box.current!;
    element.addEventListener('click', chosen, true);
    setTimeout(() => element.removeEventListener('click', chosen, true), 50);
    const { x, trail, width } = held;
    const [first, end] = [trail[0]!, trail.at(-1)!];
    const isAtRest = event.timeStamp - end.at > LATELY_MS;
    const speed = isAtRest ? 0 : (end.x - first.x) / Math.max(1, end.at - first.at);
    const then = x + speed * AHEAD_MS;
    const isThrown = Math.sign(then) === Math.sign(x) && Math.abs(then) > width / 2;
    if (!isThrown || !sides.onLet(sideOf(x), x, Math.abs(speed))) sides.onBack(x);
  };
  const onPointerCancel = () => {
    const held = letGo();
    if (held) sides.onBack(held.x);
  };
  return {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    /** A picture is not taken out of the page. */
    onDragStart: (event: DragEvent) => event.preventDefault(),
  };
}
