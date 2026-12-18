import {
  useDeferredValue,
  useEffect,
  useRef,
  type SyntheticEvent as ReactSyntheticEventV1,
  type TouchEvent as ReactTouchEventV1,
} from 'react';
import { flushSync } from 'react-dom';

/*
 * Drag to switch: on the Boletim a sideways drag moves
 * between trimesters; on a discipline, between disciplines in the order of the subject bar, with no
 * wrap; on the Frequência, between months. The content follows the finger and the neighbour comes in from the side while dragging, so
 * nothing appears only after the gesture. Releasing past a third of the width, or with a quick
 * flick, finishes the move; otherwise the content springs back. Ignored when the gesture starts on
 * a tab bar or a control, near the screen edges (the browser's own back gesture), and when the
 * finger moves mostly vertically (the page scrolls).
 */
const DRAG_LOCK_PX_V1 = 8;
const DRAG_EDGE_PX_V1 = 24;
const DRAG_COMMIT_RATIO_V1 = 0.3;
const DRAG_FLICK_PX_PER_MS_V1 = 0.45;
/**
 * How long after a drag ends a tap still belongs to it, by the time the tap happened. A new tap is
 * never held back while the move ends (otherwise the first tap after a drag was lost).
 */
const DRAG_SWALLOW_MS_V1 = 60;
/**
 * The air between the two pages where no neighbour is drawn to be measured (spanPx): .pa-swipe-peek
 * sits at calc(100% + 0.75rem), so it follows the root font size (a reader's larger text included).
 */
const dragGapPxV1 = () =>
  0.75 * (Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16);
/**
 * The glide after the finger lifts, the same for the content and the tabs' highlight, so both land
 * together and nothing is left moving while the new content is put in place.
 */
const SETTLE_EASING_V1 = 'cubic-bezier(0.25, 0.8, 0.3, 1)';
const reducedMotionV1 = () =>
  globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
const settleMsV1 = (distance: number) =>
  reducedMotionV1() ? 0 : Math.round(Math.max(140, Math.min(300, Math.abs(distance) * 0.9)));
export type DragStepV1 = 1 | -1;
type DragSampleV1 = { x: number; at: number };
type DragGestureV1 = {
  id: number;
  x: number;
  y: number;
  dx: number;
  locked: boolean | null;
  samples: DragSampleV1[];
  /** How far apart the page and its neighbour stand, read once when the drag begins. */
  span: number;
};
/** Where a press never starts a drag, unless the caller says otherwise; a discipline's name in the list is only text. */
const DRAG_IGNORED_V1 =
  '[role="tablist"], button, a, input, label:not(.pa-workspace-list-name), select, summary, [role="switch"]';
type TabFollowV1 = {
  move: (progress: number) => void;
  /** Glides to `step` in `ms`, as long as the content's own glide (settleMsV1). */
  release: (step: DragStepV1 | 0, ms: number) => void;
  clear: () => void;
};
/**
 * The tabs' highlight follows the finger as the content does, as the
 * Horário's days already did: from the chosen tab toward its neighbour, as far as the content has
 * slid, and the bar scrolls along. Let go, it glides on its own (the library's own transition), and
 * the tab chosen next takes over from where it stands. `ring`: tabs without a highlight of their own
 * (a discipline's trimester cards, marked by a ring): the ring never crosses the gap between two
 * cards; it fades on the card being left as it lights on the next one, as far as the content has
 * slid.
 */
const RING_INK_V1: Readonly<Record<string, string>> = {
  brilliant: '#ba7517',
  excellent: '#185fa5',
  good: '#185fa5',
  below: '#a32d2d',
  'needs-work': '#a32d2d',
};
const ringInkV1 = (tab: HTMLElement) => RING_INK_V1[tab.dataset.tone ?? ''] ?? '#1d4ed8';
export function useTabFollowV1(selector: string, ring = false): TabFollowV1 {
  const state = useRef<{
    tabs: HTMLElement[];
    index: number;
    indicator: HTMLElement;
    scroller: HTMLElement | null;
    base: number;
    borders: string[];
    /** Where each tab stands and how wide it is, read once: the move itself reads nothing. */
    lefts: number[];
    widths: number[];
  } | null>(null);
  const begin = () => {
    if (state.current) return state.current;
    const tabs = Array.from(document.querySelectorAll<HTMLElement>(selector)).filter(
      (tab) => !tab.closest('.pa-swipe-peek, .pa-slide-ghosts'),
    );
    const index = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
    const indicator = tabs[index]?.querySelector<HTMLElement>('.tabs__indicator');
    if (!indicator) return null;
    const scroller = tabs[index]!.closest<HTMLElement>('.tabs__list-container__scroller');
    const borders = tabs.map((tab) => getComputedStyle(tab).borderColor);
    const lefts = tabs.map((tab) => tab.offsetLeft);
    const widths = tabs.map((tab) => tab.offsetWidth);
    const base = scroller?.scrollLeft ?? 0;
    // The highlight passes under the other tabs' names, whichever side it goes.
    if (!ring) for (const tab of tabs) tab.style.zIndex = tab === tabs[index] ? '0' : '1';
    state.current = { tabs, index, indicator, scroller, base, borders, lefts, widths };
    return state.current;
  };
  /** How lit each card's ring is: the card being left loses what the next one gains. */
  const paintRing = (
    current: NonNullable<typeof state.current>,
    to: HTMLElement | undefined,
    share: number,
  ) => {
    current.tabs.forEach((tab, position) => {
      const chosen = position === current.index;
      let lit = 0;
      if (chosen) lit = 1 - share;
      else if (tab === to) lit = share;
      const ink = ringInkV1(tab);
      const percent = Math.round(lit * 100);
      tab.style.borderColor = `color-mix(in srgb, ${ink} ${percent}%, ${chosen ? 'transparent' : current.borders[position]})`;
      tab.style.boxShadow = `inset 0 0 0 1px color-mix(in srgb, ${ink} ${percent}%, transparent)`;
    });
  };
  const paint = (progress: number, glide = false) => {
    const current = begin();
    if (!current) return;
    const at = current.index + (progress < 0 ? -1 : 1);
    const to = current.tabs[at];
    const share = to ? Math.min(1, Math.abs(progress)) : 0;
    const width = current.widths[current.index]!;
    const left = to ? current.lefts[at]! - current.lefts[current.index]! : 0;
    const wider = to ? current.widths[at]! - width : 0;
    if (ring) paintRing(current, to, share);
    else {
      current.indicator.style.translate = share ? `${left * share}px 0` : '';
      current.indicator.style.width = share ? `${width + wider * share}px` : '';
    }
    if (!current.scroller) return;
    const scroll = current.base + (left + wider / 2) * share;
    // Under the finger the bar follows it; let go, it glides the rest of the way with the
    // highlight instead of jumping there.
    if (glide && typeof current.scroller.scrollTo === 'function')
      current.scroller.scrollTo({ left: scroll, behavior: 'smooth' });
    else current.scroller.scrollLeft = scroll;
  };
  return {
    move: (progress) => {
      const current = begin();
      if (current) current.indicator.style.transition = 'none';
      if (ring) for (const tab of current?.tabs ?? []) tab.style.transition = 'none';
      paint(progress);
    },
    release: (step, ms) => {
      const current = begin();
      if (current)
        current.indicator.style.transition = ms
          ? `translate ${ms}ms ${SETTLE_EASING_V1}, width ${ms}ms ${SETTLE_EASING_V1}`
          : 'none';
      if (ring)
        for (const tab of current?.tabs ?? [])
          tab.style.transition = ms
            ? `border-color ${ms}ms ease-out, box-shadow ${ms}ms ease-out`
            : 'none';
      paint(step, ms > 0);
    },
    clear: () => {
      const indicator = state.current?.indicator;
      for (const tab of state.current?.tabs ?? []) {
        tab.style.zIndex = '';
        tab.style.transition = '';
        tab.style.boxShadow = '';
        tab.style.borderColor = '';
      }
      state.current = null;
      if (!indicator) return;
      // Left on a tab no longer chosen: React Aria removes it a moment later and the new tab's
      // highlight starts from where this one stands. Until then it stays put, hidden, so the bar
      // never shows two highlights nor this one gliding back to its old tab.
      if (indicator.closest('[role="tab"]')?.getAttribute('aria-selected') === 'true')
        indicator.removeAttribute('style');
      else indicator.style.visibility = 'hidden';
    },
  };
}
export function useDragSwipeV1(
  canStep: (step: DragStepV1) => boolean,
  onCommit: (step: DragStepV1) => void,
  { follow, ignored = DRAG_IGNORED_V1 }: Readonly<{ follow?: TabFollowV1; ignored?: string }> = {},
) {
  const track = useRef<HTMLDivElement>(null);
  const gesture = useRef<DragGestureV1 | null>(null);
  const busy = useRef(false);
  const running = useRef<Animation | null>(null);
  // A drag is not a tap: the one press that ends a real drag must not open the row it started on.
  // Armed only by a horizontal drag, and spent by the first click, so a new tap goes through.
  const swallowUntil = useRef(0);
  // A move on its way to the next item, and a tap made during it: it finishes the move and counts.
  const committing = useRef(false);
  const hurriedTap = useRef<{ x: number; y: number } | null>(null);
  // The neighbours are already drawn, hidden (useSwipeWindowV1): showing one is a CSS switch on
  // the track, so a drag re-renders nothing.
  const showPeek = (step: DragStepV1 | null) => {
    const element = track.current;
    if (!element) return;
    if (step === null) delete element.dataset.peek;
    else element.dataset.peek = step === 1 ? 'next' : 'prev';
  };
  const clipping = (on: boolean) =>
    track.current?.parentElement?.classList.toggle('is-sliding', on);
  const place = (px: number) => {
    if (track.current) track.current.style.transform = px ? `translate3d(${px}px, 0, 0)` : '';
  };
  /**
   * How far apart the page and the neighbour shown stand: read off the neighbour itself, so the
   * styles are the one source of the air between them. Without a neighbour drawn, the width and
   * the usual air.
   */
  const spanPx = () => {
    const element = track.current;
    if (!element) return window.innerWidth;
    const side = element.dataset.peek ?? 'none';
    const peek = element.querySelector<HTMLElement>(
      `:scope > .pa-swipe-peek--${side}, :scope > [data-place='${side}']`,
    );
    const span = peek
      ? Math.abs(peek.getBoundingClientRect().left - element.getBoundingClientRect().left)
      : 0;
    return span || element.offsetWidth + dragGapPxV1();
  };
  const restore = () => {
    showPeek(null);
    place(0);
    clipping(false);
    follow?.clear();
  };
  // Leaving the page mid-move: stop it; its end never navigates (see settle).
  useEffect(() => () => running.current?.cancel(), []);
  /**
   * Glides from where the finger left the content to its resting place, then runs `done`. A move
   * cut short (cancelled) never runs `done`: the content goes back in place without navigating.
   * Reduced motion: no glide, straight to the end.
   */
  const settle = (from: number, to: number, done: () => void) => {
    const element = track.current;
    const duration = settleMsV1(to - from);
    if (!element || typeof element.animate !== 'function' || !duration || from === to) {
      done();
      return;
    }
    busy.current = true;
    const animation = element.animate(
      [{ transform: `translate3d(${from}px, 0, 0)` }, { transform: `translate3d(${to}px, 0, 0)` }],
      { duration, easing: SETTLE_EASING_V1, fill: 'forwards' },
    );
    running.current = animation;
    // A move another one took over (a tap during it) leaves the track to that one.
    const own = () => running.current === animation;
    const release = () => {
      running.current = null;
      busy.current = false;
      committing.current = false;
    };
    animation.finished.then(
      () => {
        if (!own()) return;
        // `done` swaps the content and resets the offset before the animation's hold is released,
        // all in this task, so no frame ever shows the content out of place.
        done();
        animation.cancel();
        release();
      },
      () => {
        if (!own()) return;
        if (track.current) restore();
        release();
      },
    );
  };
  const swallow = (event: ReactSyntheticEventV1, spend: boolean) => {
    if (event.timeStamp > swallowUntil.current) return;
    event.stopPropagation();
    event.preventDefault();
    if (spend) swallowUntil.current = 0;
  };
  const springBack = (from: number) => {
    follow?.release(0, settleMsV1(from));
    settle(from, 0, restore);
  };
  /** From where the content stands to the neighbour, `span` away; then `commit` puts it on screen. */
  const land = (step: DragStepV1, from: number, span: number, commit: () => void) => {
    showPeek(step);
    follow?.release(step, settleMsV1(-step * span - from));
    committing.current = true;
    settle(from, -step * span, () => {
      flushSync(commit);
      showPeek(null);
      place(0);
      clipping(false);
      follow?.clear();
      // What came in was already on screen beside the finger, still: its entrance motions (a
      // seal popping in, a bar growing) end at once instead of playing again where it landed.
      // Only what runs on the clock: a motion tied to the page's scroll goes on following it.
      for (const motion of track.current?.getAnimations?.({ subtree: true }) ?? [])
        if (
          motion.timeline === document.timeline &&
          motion.effect?.getComputedTiming().endTime !== Infinity
        )
          motion.finish();
    });
  };
  /**
   * A move without a finger (a tap on a tab): `commit` puts the item chosen on screen at once, and
   * it slides in from the `step` side while the one it replaced, which `commit` keeps drawn beside
   * it, slides out. The change is done as the move starts, as a tap between trimesters does: the
   * bar, the title and the page change together and nothing is left for the moment it arrives.
   * `done` runs once it is in place. A move already on its way stops and this one takes over.
   */
  const glide = (step: DragStepV1, commit: () => void, done: () => void) => {
    const moving = running.current;
    running.current = null;
    moving?.cancel();
    flushSync(commit);
    clipping(true);
    showPeek(step === 1 ? -1 : 1);
    settle(step * spanPx(), 0, () => {
      restore();
      done();
    });
  };
  /** The gesture stops being a drag (a second finger, a cancelled touch): back in place, no step. */
  const abandon = (at: number) => {
    const drag = gesture.current;
    gesture.current = null;
    if (!drag?.locked) return;
    swallowUntil.current = at + DRAG_SWALLOW_MS_V1;
    springBack(drag.dx);
  };
  /**
   * The neighbour shown always matches the side the finger moves to; none past the last item. How
   * far it stands is read when the drag begins and when the finger turns to the other side: no
   * other move asks the page anything.
   */
  const face = (drag: DragGestureV1, step: DragStepV1 | null) => {
    const shown = track.current?.dataset.peek;
    showPeek(step);
    if (!drag.span || shown !== track.current?.dataset.peek) drag.span = spanPx();
  };
  const handlers = {
    onTouchStart: (event: ReactTouchEventV1) => {
      if (event.touches.length !== 1) {
        abandon(event.timeStamp);
        return;
      }
      const touch = event.touches[0];
      hurriedTap.current =
        committing.current && touch ? { x: touch.clientX, y: touch.clientY } : null;
      if (busy.current) {
        running.current?.finish();
        busy.current = false;
      }
      const target = event.target as HTMLElement;
      gesture.current =
        !busy.current &&
        touch &&
        touch.clientX > DRAG_EDGE_PX_V1 &&
        touch.clientX < window.innerWidth - DRAG_EDGE_PX_V1 &&
        !target.closest(ignored)
          ? {
              id: touch.identifier,
              x: touch.clientX,
              y: touch.clientY,
              dx: 0,
              locked: null,
              samples: [{ x: touch.clientX, at: event.timeStamp }],
              span: 0,
            }
          : null;
    },
    onTouchMove: (event: ReactTouchEventV1) => {
      const moved = event.touches[0];
      const hurried = hurriedTap.current;
      if (
        hurried &&
        moved &&
        Math.hypot(moved.clientX - hurried.x, moved.clientY - hurried.y) >= DRAG_LOCK_PX_V1
      )
        hurriedTap.current = null;
      const drag = gesture.current;
      if (!drag) return;
      // A second finger (pinch to zoom) is never a drag.
      if (event.touches.length !== 1) {
        abandon(event.timeStamp);
        return;
      }
      const touch = Array.from(event.touches).find((item) => item.identifier === drag.id);
      if (!touch) return;
      const dx = touch.clientX - drag.x;
      const dy = touch.clientY - drag.y;
      if (drag.locked === null) {
        if (Math.abs(dx) < DRAG_LOCK_PX_V1 && Math.abs(dy) < DRAG_LOCK_PX_V1) return;
        drag.locked = Math.abs(dx) > Math.abs(dy) * 1.2;
        if (!drag.locked) {
          gesture.current = null;
          return;
        }
        swallowUntil.current = Number.POSITIVE_INFINITY;
        // Not a press any more: the row under the finger must not stay pressed, or its next tap is lost.
        event.target.dispatchEvent(new Event('pointercancel', { bubbles: true }));
        clipping(true);
      }
      const step: DragStepV1 = dx < 0 ? 1 : -1;
      const open = canStep(step);
      face(drag, open ? step : null);
      // At the first or last item the content gives a little and comes back: nothing is there.
      drag.dx = open ? dx : dx * 0.25;
      drag.samples = [...drag.samples.slice(-5), { x: touch.clientX, at: event.timeStamp }];
      place(drag.dx);
      follow?.move(open ? -dx / drag.span : 0);
    },
    onTouchEnd: (event: ReactTouchEventV1) => {
      const startedAt = performance.now();
      const drag = gesture.current;
      gesture.current = null;
      const tap = hurriedTap.current;
      hurriedTap.current = null;
      if (tap) {
        // The row pressed was swapped under the finger: the tap goes to what is there now.
        const element = document.elementFromPoint(tap.x, tap.y);
        if (element instanceof HTMLElement && track.current?.contains(element)) element.click();
      }
      if (!drag?.locked) return;
      // Where the finger really lifted: it may have gone on after the last move event arrived.
      const lifted = Array.from(event.changedTouches).find((item) => item.identifier === drag.id);
      if (lifted) {
        const rawDx = lifted.clientX - drag.x;
        const step = rawDx < 0 ? 1 : -1;
        drag.dx = canStep(step) ? rawDx : rawDx * 0.25;
        drag.samples = [...drag.samples.slice(-5), { x: lifted.clientX, at: event.timeStamp }];
        place(drag.dx);
      }
      const step: DragStepV1 = drag.dx < 0 ? 1 : -1;
      const last = drag.samples.at(-1)!;
      const first = drag.samples.find((sample) => last.at - sample.at <= 100) ?? last;
      const velocity = (last.x - first.x) / Math.max(1, last.at - first.at);
      const flick =
        Math.abs(velocity) > DRAG_FLICK_PX_PER_MS_V1 && Math.sign(velocity) === Math.sign(drag.dx);
      if (canStep(step) && (Math.abs(drag.dx) > drag.span * DRAG_COMMIT_RATIO_V1 || flick))
        land(step, drag.dx, drag.span, () => onCommit(step));
      else springBack(drag.dx);
      // On the touch's own clock, past any work done here: its tap may only be read after it.
      swallowUntil.current = event.timeStamp + (performance.now() - startedAt) + DRAG_SWALLOW_MS_V1;
    },
    // Only a drag already under way arms the swallow; a cancelled scroll or tap blocks nothing.
    onTouchCancel: (event: ReactTouchEventV1) => abandon(event.timeStamp),
    onPointerUpCapture: (event: ReactSyntheticEventV1) => swallow(event, false),
    onClickCapture: (event: ReactSyntheticEventV1) => swallow(event, true),
  };
  return { track, handlers, glide };
}

/** Where an item drawn by useSwipeWindowV1 sits: on screen, beside it, or kept hidden. */
export type SwipePlaceV1 = 'live' | 'prev' | 'next' | 'rest';
/**
 * The items to draw around the one on screen: its neighbours stay mounted, hidden beside it, so a
 * drag shows them at once and landing on one mounts nothing (each keeps its key, so its DOM moves
 * from beside to on screen). They are drawn after the first paint, and after a move the new far
 * neighbour mounts in the background, never in the frame that lands.
 */
export function useSwipeWindowV1<T>(
  items: readonly T[],
  active: T,
  /**
   * An item kept beside the one on screen, however far it stands (the one a tap on a tab has just
   * left): it is drawn on its side, in the neighbour's place, which waits hidden, so it slides out
   * as a neighbour would. The items around it stay drawn and nothing new is drawn until it is let
   * go, so no new neighbour takes the page's time while it slides.
   */
  kept: T | null = null,
): { item: T; place: SwipePlaceV1 }[] {
  const settled = useDeferredValue<T | null>(active, null);
  const at = items.indexOf(active);
  const far = kept === null ? -1 : items.indexOf(kept);
  let from = settled === null ? -1 : items.indexOf(settled);
  if (far >= 0) from = far;
  const sideOf = (index: number): SwipePlaceV1 => (index < at ? 'prev' : 'next');
  const placeOf = (index: number): SwipePlaceV1 => {
    if (index === at) return 'live';
    if (far >= 0 && far !== at) {
      if (index === far) return sideOf(index);
      if (sideOf(index) === sideOf(far)) return 'rest';
    }
    if (index === at - 1) return 'prev';
    return index === at + 1 ? 'next' : 'rest';
  };
  return items.flatMap((item, index) =>
    index === at || index === far || (from >= 0 && Math.abs(index - from) <= 1)
      ? [{ item, place: placeOf(index) }]
      : [],
  );
}
