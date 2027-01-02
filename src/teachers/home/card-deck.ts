import { startTransition, useEffect, useLayoutEffect, useRef } from 'react';
import { isStill, SPRING, useSideways } from './sideways';

/** How much it leans at a whole width, in degrees, and how far it goes to be out of sight, in widths. */
const TILT = 9;
const FAR = 1.3;
/** The cards of the pile that are drawn: two went by, one is in front, two are seen behind it and one waits its turn. */
const DRAWN = [-2, 3] as const;
/** How much higher and narrower each one behind is; the third is not seen. */
const HIGHER = 11;
const NARROWER = 0.05;
const SEEN = 2;

const clamp = (value: number, least: number, most: number) =>
  Math.min(most, Math.max(least, value));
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

/**
 * A pile of cards, one of each in `order`, passed by the hand as in Tinder: to the left the one in front goes away and
 * the pile comes up, and to the right the one before comes back over it. The cards go with the finger by their style
 * alone, and nothing is drawn again until it is let go. Whoever changes `id`, the hand, a button or the robot, has the
 * same effect.
 */
export function useCardDeck(order: readonly string[], id: string, onPass: (id: string) => void) {
  const deck = useRef<HTMLDivElement>(null);
  /** The cards and how wide they are, read once as the hand takes them: asked at each move, the page would be measured
   * again after each card that is put in its place. */
  const held = useRef<{ cards: ReturnType<typeof all>; width: number } | null>(null);
  /** Whom they are to go to, one after the other, while the page is still of somebody before; and who was in front as the
   * cards went. */
  const going = useRef<{ from: string; to: readonly string[] } | null>(null);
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
  const widthNow = () => held.current?.width ?? deck.current!.offsetWidth;
  const lean = (x: number, opacity = 1) => {
    const share = x / widthNow();
    return look(x, Math.abs(share) * 16, share * TILT, 1, opacity);
  };
  const placeOf = (deep: number): Look => {
    if (deep < 0) return lean(-FAR * widthNow(), 0);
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
    const width = widthNow();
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
    // The page is still of the one who went: this push counts when it is let go.
    if (isStill() || going.current) return;
    if (!held.current) {
      for (const old of deck.current!.getAnimations({ subtree: true })) old.cancel();
      held.current = { cards: all(), width: widthNow() };
    }
    for (const [card, deep] of held.current.cards) put(card, placeWith(x, deep));
  };
  const back = () => {
    if (isStill() || going.current) return;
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
      move.onfinish = () => (done || last.current !== id) && move.cancel();
    }
  };

  useLayoutEffect(() => {
    const from = last.current;
    last.current = id;
    held.current = null;
    const isFlown = going.current !== null && going.current.from === from;
    const { to = [] } = going.current ?? {};
    const left = to.includes(id) ? to.slice(to.lastIndexOf(id) + 1) : [];
    going.current = left.length ? { from: going.current!.from, to: left } : null;
    // What was typed in is out of sight: the keyboard goes, and whoever hears the page stays in it.
    if (document.activeElement?.closest('[data-card][inert]'))
      deck.current!.focus({ preventScroll: true });
    rest();
    const way = from === null ? 0 : Math.sign(at - order.indexOf(from));
    if (isStill()) return;
    for (const move of deck.current!.getAnimations({ subtree: true }))
      if (move.playState === 'finished') move.cancel();
    if (!isFlown && way && order.includes(from!)) fly(way, true);
  }, [id, order.length]);

  /** Who comes after this one, or before, also when the page is still to get to this one. */
  const nextTo = (by: number) => order[order.indexOf(going.current?.to.at(-1) ?? id) + by];
  /** To the next (1) or the one before (-1). A grade that cannot be saved as it is typed keeps the card there, and so
   * does the end of the class. The cards go at once, and the page, which takes longer, comes behind them. */
  const pass = (by: 1 | -1, x = 0, speed = 0): boolean => {
    const wrong = front().querySelector<HTMLElement>('[aria-invalid="true"]');
    const to = nextTo(by);
    if (wrong) wrong.focus();
    if (wrong || to === undefined) return false;
    if (!going.current) fly(by, false, x, speed);
    going.current = { from: id, ...going.current, to: [...(going.current?.to ?? []), to] };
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

  const hands = useSideways(deck, {
    isOpen: (side) => nextTo(side) !== undefined,
    onMove: follow,
    onLet: (...given) => {
      held.current = null;
      return pass(...given);
    },
    onBack: () => {
      held.current = null;
      back();
    },
  });
  const [least, most] = DRAWN;
  return {
    deck,
    step,
    /** The ones to be drawn and how deep each is, in the order of the class, for none to lose its place as they pass. */
    cards: order
      .slice(Math.max(0, at + least), at + most + 1)
      .map((one) => ({ id: one, deep: order.indexOf(one) - at })),
    hands,
  };
}
