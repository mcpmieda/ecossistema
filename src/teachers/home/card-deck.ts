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

/**
 * A pile of cards, one of each in `order`, passed by the hand as in Tinder: to the left the one in front goes away and
 * the pile comes up, and to the right the one before comes back over it. The cards go with the finger by their style
 * alone, and nothing is drawn again until it is let go. Whoever changes `id`, the hand, a button or the robot, has the
 * same effect.
 */
export function useCardDeck(order: readonly string[], id: string, onPass: (id: string) => void) {
  const deck = useRef<HTMLDivElement>(null);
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
  /** Every card where the hand has the one that goes or comes, which the whole pile goes with. */
  const follow = (x: number) => {
    if (isStill()) return;
    const width = deck.current!.offsetWidth;
    const isAlone = comingAt(x) === undefined;
    if (x <= 0 || isAlone) {
      const share = isAlone ? 0 : Math.min(1, (2 * -x) / width);
      for (const [card, deep] of all())
        if (deep >= 0) put(card, deep ? placeOf(deep - share) : lean(x));
      return;
    }
    const share = Math.min(1, x / (width * 0.6));
    for (const [card, deep] of all())
      if (deep >= 0) put(card, placeOf(deep + share));
      else if (deep === -1)
        put(card, lean(Math.min(0, 1.6 * x - 1.05 * width), Math.min(1, x / (width * 0.15))));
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
    const width = deck.current!.offsetWidth;
    const far = { duration: clamp((FAR * width - Math.abs(x)) / Math.max(speed, 1.5), 180, 340) };
    for (const [card, now] of all()) {
      const [from, to] = done ? [now + way, now] : [now, now - way];
      const start = done
        ? placeOf(from)
        : { transform: card.style.transform, opacity: card.style.opacity };
      const end = placeOf(to);
      // The one that goes is seen until it is almost out, and the one that comes back as soon as it is in.
      const isGoing = from === 0 && way > 0;
      const isBack = to === 0 && way < 0;
      const easing = x ? 'cubic-bezier(0.2, 0.6, 0.5, 1)' : 'cubic-bezier(0.45, 0, 0.7, 0.7)';
      const frames: Keyframe[] = [{ ...start }, { ...end }];
      if (isGoing) frames.splice(1, 0, { opacity: 1, offset: 0.6 });
      if (isBack) frames.splice(1, 0, { opacity: 1, offset: 0.25 });
      const timing = isGoing
        ? { ...far, easing }
        : { duration: 400, easing: isBack ? 'cubic-bezier(0.2, 0.8, 0.3, 1)' : SPRING };
      const move = card.animate(frames, { ...timing, fill: 'forwards' });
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

  const hands = useSideways(deck, {
    isOpen: (side) => order[at + side] !== undefined,
    // The page is still of the one who went.
    isBusy: () => flown.current !== null,
    onTake: () => isStill() || stop(),
    onMove: follow,
    onLet: pass,
    onBack: back,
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
