import {
  startTransition,
  useEffect,
  useLayoutEffect,
  useRef,
  type DragEvent,
  type PointerEvent,
} from 'react';
import { reducedMotion } from './device';

/** As far as a finger goes before it is known whether it slides the card or moves what is in it, and how much more
 * sideways than down it has to go. What begins at the edge of the glass is the phone's own, to go back. */
const CLEAR = 8;
const SIDEWAYS = 1.2;
const EDGE = 24;
/** Where the card would be this long after it is let go: past the middle it leaves, so a quick push is enough. */
const AHEAD_MS = 250;
const LATELY_MS = 100;
/** How much it leans at a whole width, in degrees, and how far it goes to be out of sight, in widths. */
const TILT = 9;
const FAR = 1.3;
/** Goes past its place and comes back to it, as what is on a spring. */
const SPRING = 'cubic-bezier(0.3, 1.45, 0.5, 1)';
/** The cards of the pile that are drawn: two went by, one is in front, two are seen behind it and one waits its turn. */
const DRAWN = [-2, 3] as const;
/** How much higher and narrower each one behind is; the third is not seen. */
const HIGHER = 11;
const NARROWER = 0.05;
const SEEN = 2;

const clamp = (value: number, least: number, most: number) =>
  Math.min(most, Math.max(least, value));
const isStill = () => reducedMotion() || !('animate' in Element.prototype);

/** Always the same pieces, for one place to turn into another by each of them. */
type Look = { transform: string; opacity: number };
const look = (x: number, y: number, turn: number, size: number, opacity: number): Look => ({
  transform: `translate(${x}px, ${y}px) translateY(100%) rotate(${turn}deg) translateY(-100%) scale(${size})`,
  opacity,
});

/** How a card goes: for how long, and when on the way it is wholly seen. */
type Way = { seen: readonly Keyframe[]; duration: number; easing: string };
const MOVES_UP: Way = { seen: [], duration: 400, easing: SPRING };
/** The one that comes back over the pile is seen as soon as it is in. */
const RETURNS: Way = {
  seen: [{ opacity: 1, offset: 0.25 }],
  duration: 400,
  easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)',
};

type Hold = {
  pointer: number;
  from: { x: number; y: number };
  width: number;
  /** The page may be smaller than the glass says (`--zoom`). */
  scale: number;
  x: number;
  trail: { x: number; at: number }[];
  /** It is known to slide the card. */
  isOurs: boolean;
};

/**
 * A pile of cards, one of each in `order`, passed by the hand as in Tinder: to the left the one in front goes away and
 * the pile comes up, and to the right the one before comes back over it. The cards go with the finger by their style
 * alone, and nothing is drawn again until it is let go. Whoever changes `id`, the hand, a button or the robot, has the
 * same effect.
 */
export function useCardDeck(order: readonly string[], id: string, onPass: (id: string) => void) {
  const deck = useRef<HTMLDivElement>(null);
  const hold = useRef<Hold | null>(null);
  /** Whom the cards went to already, while the page is still of the one before. */
  const flown = useRef<string | null>(null);
  const last = useRef<string | null>(null);
  const at = order.indexOf(id);
  /** Who comes with the card taken to this side. */
  const comingAt = (x: number) => order[x < 0 ? at + 1 : at - 1];

  /** Each card and how deep it is in the pile, from the one in front; below nought, it went by. */
  const all = () =>
    [...deck.current!.querySelectorAll<HTMLElement>('[data-card]')].map(
      (card) => [card, order.indexOf(card.dataset.card!) - at] as const,
    );
  const front = () => deck.current!.querySelector<HTMLElement>('[data-at="now"]')!;
  const lean = (x: number, opacity = 1) => {
    const share = x / deck.current!.offsetWidth;
    return look(x, Math.abs(share) * 16, share * TILT, 1, opacity);
  };
  const placeOf = (deep: number): Look => {
    if (deep < 0) return lean(-FAR * deck.current!.offsetWidth, 0);
    return look(0, -HIGHER * deep, 0, 1 - NARROWER * deep, clamp(SEEN + 1 - deep, 0, 1));
  };
  const put = (card: HTMLElement, { transform, opacity }: Look) => {
    card.style.transform = transform;
    card.style.opacity = String(opacity);
  };
  /** Every card in its own place. */
  const rest = () => {
    for (const [card, deep] of all()) put(card, placeOf(deep));
  };
  /** Where a card is while the hand has the one that goes, or comes, at `x`: the whole pile goes with it. */
  const placeWith = (x: number, deep: number): Look => {
    const width = deck.current!.offsetWidth;
    if (x > 0 && comingAt(x) !== undefined) {
      if (deep >= 0) return placeOf(deep + Math.min(1, x / (width * 0.6)));
      const comes = lean(Math.min(0, 1.6 * x - 1.05 * width), Math.min(1, x / (width * 0.15)));
      return deep === -1 ? comes : placeOf(deep);
    }
    if (deep === 0) return lean(x);
    const share = comingAt(x) === undefined ? 0 : Math.min(1, (2 * -x) / width);
    return placeOf(deep > 0 ? deep - share : deep);
  };
  const follow = (x: number) => {
    if (isStill()) return;
    for (const [card, deep] of all()) put(card, placeWith(x, deep));
  };
  const stop = () => {
    for (const old of deck.current!.getAnimations({ subtree: true })) old.cancel();
  };
  const back = () => {
    if (isStill()) return;
    for (const [card, deep] of all()) {
      const from = { transform: card.style.transform, opacity: card.style.opacity };
      put(card, placeOf(deep));
      card.animate([from, {}], { duration: 420, easing: SPRING });
    }
  };

  /** The pile goes one card on (1) or back (-1), from where each one is; `done` when the page is already of who came. */
  const fly = (way: number, done: boolean, x = 0, speed = 0) => {
    if (isStill()) return;
    const left = FAR * deck.current!.offsetWidth - Math.abs(x);
    const goes: Way = {
      seen: [{ opacity: 1, offset: 0.6 }],
      duration: clamp(left / Math.max(speed, 1.5), 180, 340),
      easing: x ? 'cubic-bezier(0.2, 0.6, 0.5, 1)' : 'cubic-bezier(0.45, 0, 0.7, 0.7)',
    };
    for (const [card, now] of all()) {
      const from = done ? now + way : now;
      const { transform, opacity } = card.style;
      const start = done ? placeOf(from) : { transform, opacity };
      const isOver = way > 0 ? from === 0 : from === -1;
      const over = way > 0 ? goes : RETURNS;
      const { seen, duration, easing } = isOver ? over : MOVES_UP;
      const frames = [{ ...start }, ...seen, { ...placeOf(from - way) }];
      const move = card.animate(frames, { duration, easing, fill: 'forwards' });
      // On a slow phone the page may come after it: until then it stays there.
      move.onfinish = () => flown.current === null && move.cancel();
    }
  };

  useLayoutEffect(() => {
    const from = last.current;
    last.current = id;
    const isFlown = flown.current !== null;
    flown.current = null;
    // What was typed in is out of sight: the keyboard goes, and whoever hears the page stays in it.
    if (document.activeElement?.closest('[data-card][inert]'))
      deck.current!.focus({ preventScroll: true });
    rest();
    const way = from === null ? 0 : Math.sign(at - order.indexOf(from));
    if (isFlown) {
      for (const move of deck.current!.getAnimations({ subtree: true }))
        if (move.playState === 'finished') move.cancel();
    } else if (way && order.includes(from!)) fly(way, true);
  }, [id, order.length]);

  /** To the next (1) or the one before (-1). A grade that cannot be saved as it is typed keeps the card there, and so
   * does the end of the class. The cards go at once, and the page, which takes longer, comes behind them. */
  const pass = (by: 1 | -1, x = 0, speed = 0): boolean => {
    const wrong = front().querySelector<HTMLElement>('[aria-invalid="true"]');
    const isOnTheWay = flown.current !== null;
    const to = order[order.indexOf(flown.current ?? id) + by];
    if (wrong) wrong.focus();
    if (wrong || to === undefined) return false;
    if (!isOnTheWay) fly(by, false, x, speed);
    flown.current = to;
    if (isStill()) onPass(to);
    else requestAnimationFrame(() => startTransition(() => onPass(to)));
    return true;
  };
  /** The same without the hand: when it cannot go, the card says so. */
  const step = (by: 1 | -1) => {
    if (pass(by) || isStill()) return;
    front().animate([{}, { ...lean(-by * 24) }, {}], { duration: 320, easing: 'ease-out' });
  };

  const latest = useRef(step);
  useEffect(() => {
    latest.current = step;
  });
  useEffect(() => {
    const pressed = (event: KeyboardEvent) => {
      const by = ({ ArrowLeft: -1, ArrowRight: 1 } as const)[event.key];
      const on = event.target as Element;
      if (!by || event.defaultPrevented) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (on.closest?.('textarea, [contenteditable], input:not([readonly])')) return;
      // Of a window or a menu over the card.
      const over = on.closest?.('[role="dialog"], [role="menu"]');
      if (over && !over.contains(deck.current)) return;
      event.preventDefault();
      latest.current(by);
    };
    document.addEventListener('keydown', pressed);
    return () => document.removeEventListener('keydown', pressed);
  }, []);

  /** At the ends of the class it goes less and less. */
  const held = (x: number, width: number) =>
    comingAt(x) === undefined
      ? Math.sign(x) * width * 0.3 * (1 - 1 / (1 + (1.6 * Math.abs(x)) / width))
      : x;
  const onPointerDown = (event: PointerEvent) => {
    hold.current = null;
    const isText = (event.target as Element).closest('input') !== null;
    const isMouse = event.pointerType === 'mouse';
    const isEdge = Math.min(event.clientX, innerWidth - event.clientX) < EDGE;
    if (event.button || !event.isPrimary || (isMouse ? isText : isEdge)) return;
    const width = deck.current!.offsetWidth;
    hold.current = {
      pointer: event.pointerId,
      from: { x: event.clientX, y: event.clientY },
      width,
      scale: width / deck.current!.getBoundingClientRect().width,
      x: 0,
      trail: [{ x: 0, at: event.timeStamp }],
      isOurs: false,
    };
  };
  const onPointerMove = (event: PointerEvent) => {
    const { current } = hold;
    // The page is still of the one who went.
    if (!current || event.pointerId !== current.pointer || flown.current) return;
    const across = event.clientX - current.from.x;
    if (!current.isOurs) {
      const down = Math.abs(event.clientY - current.from.y);
      if (Math.max(Math.abs(across), down) < CLEAR) return;
      if (Math.abs(across) < down * SIDEWAYS) {
        hold.current = null;
        return;
      }
      current.isOurs = true;
      deck.current!.dataset.held = 'true';
      current.from.x += Math.sign(across) * CLEAR;
      deck.current!.setPointerCapture(event.pointerId);
      if (!isStill()) stop();
    }
    // The drawer under it is pulled down to close: not by this finger.
    event.stopPropagation();
    current.x = held((event.clientX - current.from.x) * current.scale, current.width);
    // A slow phone tells few moves: the last one always counts.
    current.trail = [
      ...current.trail.filter(
        ({ at: then }, index, { length }) =>
          index === length - 1 || event.timeStamp - then < LATELY_MS,
      ),
      { x: current.x, at: event.timeStamp },
    ];
    follow(current.x);
  };
  const onPointerUp = (event: PointerEvent) => {
    const { current } = hold;
    hold.current = null;
    delete deck.current!.dataset.held;
    if (!current?.isOurs) return;
    // What was under the finger was not chosen.
    const chosen = (click: Event) => {
      click.preventDefault();
      click.stopPropagation();
    };
    const element = deck.current!;
    element.addEventListener('click', chosen, true);
    setTimeout(() => element.removeEventListener('click', chosen, true), 50);
    const { x, trail, width } = current;
    const [first, end] = [trail[0]!, trail.at(-1)!];
    const isHeld = event.timeStamp - end.at > LATELY_MS;
    const speed = isHeld ? 0 : (end.x - first.x) / Math.max(1, end.at - first.at);
    const then = x + speed * AHEAD_MS;
    const isThrown = Math.sign(then) === Math.sign(x) && Math.abs(then) > width / 2;
    if (!isThrown || !pass(x < 0 ? 1 : -1, x, Math.abs(speed))) back();
  };
  const onPointerCancel = () => {
    const { current } = hold;
    hold.current = null;
    delete deck.current!.dataset.held;
    if (current?.isOurs) back();
  };
  const [least, most] = DRAWN;
  return {
    deck,
    step,
    /** The ones to be drawn and how deep each is, in the order of the class, for none to lose its place as they pass. */
    cards: order
      .slice(Math.max(0, at + least), at + most + 1)
      .map((one) => ({ id: one, deep: order.indexOf(one) - at })),
    hands: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      /** The photo is not taken out of the page. */
      onDragStart: (event: DragEvent) => event.preventDefault(),
    },
  };
}
