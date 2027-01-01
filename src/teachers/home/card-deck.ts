import {
  startTransition,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type DragEvent,
  type PointerEvent,
} from 'react';
import { flushSync } from 'react-dom';
import { reducedMotion } from './device';

/** As far as a finger goes before it is known whether it slides the card or moves what is in it, and how much more
 * sideways than down it has to go. */
const CLEAR = 8;
const SIDEWAYS = 1.2;
/** Where the card would be this long after it is let go: past the middle it leaves, so a quick push is enough. */
const AHEAD_MS = 250;
const LATELY_MS = 100;
/** How much it leans at a whole width, in degrees, and how far it goes to be out of sight, in widths. */
const TILT = 9;
const FAR = 1.3;
/** Goes past its place and comes back to it, as what is on a spring. */
const SPRING = 'cubic-bezier(0.3, 1.45, 0.5, 1)';
/** The card behind, a little smaller and lower, until it grows into its place. */
const BEHIND = { small: 0.07, low: 16 };
const risen = (share: number) =>
  `translate3d(0, ${(1 - share) * BEHIND.low}px, 0) scale(${1 - (1 - share) * BEHIND.small})`;
export const UNDER = risen(0);

const clamp = (value: number, least: number, most: number) =>
  Math.min(most, Math.max(least, value));
const isStill = () => reducedMotion() || !('animate' in Element.prototype);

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
 * A pile of cards, one of each in `order`, passed by the hand as in Tinder: to the left comes the next one, to the
 * right the one before. The card goes with the finger by its style alone, and nothing is drawn again until it is let go.
 * Whoever changes `id`, the hand, a button or the robot, has the same effect.
 */
export function useCardDeck(order: readonly string[], id: string, onPass: (id: string) => void) {
  const deck = useRef<HTMLDivElement>(null);
  const hold = useRef<Hold | null>(null);
  /** Whom the cards went to already, while the page is still of the one before. */
  const flown = useRef<string | null>(null);
  const last = useRef(id);
  /** The ones on their way out. */
  const [seen, setSeen] = useState<{ id: string; gone: readonly string[] }>({ id, gone: [] });
  if (seen.id !== id) {
    const gone = isStill() ? [] : [...seen.gone, seen.id];
    setSeen({ id, gone: gone.filter((one) => one !== id && order.includes(one)) });
  }
  const at = order.indexOf(id);
  const [before, next] = [order[at - 1], order[at + 1]];
  /** Who comes with the card taken to this side. */
  const comingAt = (x: number) => (x < 0 ? next : before);
  const cardOf = (one: string | undefined) =>
    deck.current?.querySelector<HTMLElement>(`[data-card="${one}"]`) ?? null;
  const lean = (x: number) => {
    const share = x / deck.current!.offsetWidth;
    return `translate3d(${x}px, ${Math.abs(share) * BEHIND.low}px, 0) rotate(${share * TILT}deg)`;
  };
  /** Every card in the place its role gives it. */
  const clear = () => {
    for (const card of deck.current!.querySelectorAll<HTMLElement>('[data-card]'))
      card.style.transform = '';
    delete deck.current!.dataset.way;
  };
  /** The card where the hand has it and, as it goes, the one that comes growing behind. */
  const place = (x: number) => {
    if (isStill()) return;
    const way = x < 0 ? 'next' : 'before';
    if (deck.current!.dataset.way !== way) deck.current!.dataset.way = way;
    cardOf(id)!.style.transform = lean(x);
    const behind = cardOf(comingAt(x));
    if (behind)
      behind.style.transform = risen(Math.min(1, (2 * Math.abs(x)) / deck.current!.offsetWidth));
  };
  /** Back to its place, on a spring. */
  const back = (x: number) => {
    if (isStill()) return;
    const [card, behind] = [cardOf(id)!, cardOf(comingAt(x))];
    const low = behind?.style.transform;
    for (const one of [card, behind]) if (one) one.style.transform = '';
    const timing = { duration: 420, easing: SPRING };
    if (low) behind!.animate([{ transform: low }, {}], timing);
    card.animate([{ transform: lean(x) }, {}], timing).onfinish = () => {
      if (!hold.current?.isOurs) delete deck.current?.dataset.way;
    };
  };

  /** One goes out to its side and the other comes up to its place. */
  const fly = (from: string, to: string, x: number, speed: number) => {
    const [going, coming] = [cardOf(from), cardOf(to)];
    const way = Math.sign(order.indexOf(to) - order.indexOf(from));
    if (isStill() || !going || !coming) return;
    const low = coming.style.transform || UNDER;
    deck.current!.dataset.way = way > 0 ? 'next' : 'before';
    for (const old of coming.getAnimations()) old.cancel();
    coming.animate([{ transform: low }, { transform: 'none' }], {
      duration: 400,
      easing: SPRING,
      fill: 'forwards',
    });
    const far = -way * FAR * deck.current!.offsetWidth;
    const out = going.animate(
      [
        { transform: lean(x), opacity: 1 },
        { opacity: 1, offset: 0.6 },
        { transform: lean(far), opacity: 0 },
      ],
      {
        duration: clamp(Math.abs(far - x) / Math.max(speed, 1.5), 180, 340),
        easing: x ? 'cubic-bezier(0.2, 0.6, 0.5, 1)' : 'cubic-bezier(0.45, 0, 0.7, 0.7)',
        fill: 'forwards',
      },
    );
    out.onfinish = () => {
      // On a slow phone the page may come after it: until then it stays out of sight.
      if (last.current !== from) flushSync(() => leave(from));
    };
  };
  const leave = (one: string) => {
    setSeen((now) => ({ ...now, gone: now.gone.filter((other) => other !== one) }));
    for (const old of cardOf(one)?.getAnimations() ?? []) old.cancel();
  };

  useLayoutEffect(() => {
    const from = last.current;
    if (from === id) return;
    last.current = id;
    const isFlown = flown.current !== null;
    flown.current = null;
    // What was typed in is out of sight: the keyboard goes, and whoever hears the page stays in it.
    if (cardOf(from)?.contains(document.activeElement))
      deck.current!.focus({ preventScroll: true });
    if (!isFlown && order.includes(from)) fly(from, id, 0, 0);
    clear();
    if (
      cardOf(from)
        ?.getAnimations()
        .every(({ playState }) => playState === 'finished')
    )
      leave(from);
  }, [id]);

  /** To the next (1) or the one before (-1). A grade that cannot be saved as it is typed keeps the card there, and so
   * does the end of the class. The cards go at once, and the page, which takes longer, comes behind them. */
  const pass = (by: 1 | -1, x = 0, speed = 0): boolean => {
    const wrong = cardOf(id)?.querySelector<HTMLElement>('[aria-invalid="true"]');
    const isOnTheWay = flown.current !== null;
    const to = order[order.indexOf(flown.current ?? id) + by];
    if (wrong) wrong.focus();
    if (wrong || to === undefined) return false;
    if (!isOnTheWay) fly(id, to, x, speed);
    flown.current = to;
    if (isStill()) onPass(to);
    else requestAnimationFrame(() => startTransition(() => onPass(to)));
    return true;
  };
  /** The same without the hand: when it cannot go, the card says so. */
  const step = (by: 1 | -1) => {
    if (pass(by) || isStill()) return;
    const aside = { transform: lean(-by * 24) };
    cardOf(id)!.animate([{}, aside, {}], { duration: 320, easing: 'ease-out' });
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
    if (event.button || !event.isPrimary || (isText && event.pointerType === 'mouse')) return;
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
      current.from.x += Math.sign(across) * CLEAR;
      deck.current!.setPointerCapture(event.pointerId);
      if (!isStill())
        for (const old of deck.current!.getAnimations({ subtree: true })) old.cancel();
      if (seen.gone.length) setSeen({ id, gone: [] });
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
    place(current.x);
  };
  const onPointerUp = (event: PointerEvent) => {
    const { current } = hold;
    hold.current = null;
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
    if (!isThrown || !pass(x < 0 ? 1 : -1, x, Math.abs(speed))) back(x);
  };
  const onPointerCancel = () => {
    const { current } = hold;
    hold.current = null;
    if (current?.isOurs) back(current.x);
  };
  const near = new Set([before, id, next, ...seen.gone]);
  return {
    deck,
    step,
    /** The ones to be drawn, in the order of the class, for none to lose its place as they pass. */
    cards: order.filter((one) => near.has(one)),
    roleOf: (one: string) => {
      if (one === id) return 'now';
      if (seen.gone.includes(one)) return 'gone';
      return one === next ? 'next' : 'before';
    },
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
