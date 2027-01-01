import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/** How many days are in sight at once. */
export const IN_SIGHT = 5;
/** As many more are drawn on each side, for whoever slides to find them there. */
const NEAR = 10;
/** As far as the wheel turns for one day, and the mouse goes before it drags. */
const ONE_DAY = 60;
const DRAGS = 6;
const SETTLES_MS = 400;

/**
 * A line of days that does not stop at the end of a week. A finger slides it as the browser does, and it stops at
 * a day; so do the wheel over the days and the mouse that drags. What is in the days stays out of it: every day
 * has its place in the line (`many`), and only the ones near the sight are drawn.
 */
export function useDayLine(many: number, start: number) {
  const line = useRef<HTMLDivElement>(null);
  const [first, setFirst] = useState(start);
  /** The first in sight, and where the line is going, which a quick touch goes on from. */
  const seen = useRef(start);
  const goal = useRef(start);
  const last = Math.max(0, many - IN_SIGHT);
  const see = (index: number) => {
    if (index === seen.current) return;
    seen.current = index;
    setFirst(index);
  };
  const widthIn = (element: HTMLElement | null) => (element ? element.scrollWidth / many : 0);
  const slideTo = (index: number) => {
    const to = Math.max(0, Math.min(index, last));
    const width = widthIn(line.current);
    const isFar = Math.abs(to - seen.current) > NEAR;
    goal.current = to;
    // Far away there is nothing drawn on the way.
    if (isFar || !width) see(to);
    const isCalm = isFar || matchMedia('(prefers-reduced-motion: reduce)').matches;
    line.current?.scrollTo?.({ left: to * width, behavior: isCalm ? 'instant' : 'smooth' });
  };
  const slide = useRef(slideTo);
  useLayoutEffect(() => {
    slide.current = slideTo;
  });
  useLayoutEffect(() => {
    if (line.current) line.current.scrollLeft = start * widthIn(line.current);
  }, []);
  useEffect(() => {
    const element = line.current!;
    let turned = 0;
    const scrolled = () => {
      const width = element.scrollWidth / element.childElementCount;
      if (width) see(Math.round(element.scrollLeft / width));
    };
    const settled = () => {
      goal.current = seen.current;
    };
    /** Sideways it is the browser's own. Up and down it is of the days only over them: elsewhere the page goes on. */
    const wheel = (event: WheelEvent) => {
      const isOver = (event.target as Element).closest('[data-date]') !== null;
      if (event.ctrlKey || !isOver || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      event.preventDefault();
      turned += event.deltaMode ? event.deltaY * ONE_DAY : event.deltaY;
      if (Math.abs(turned) < ONE_DAY) return;
      slide.current(goal.current + Math.sign(turned));
      turned = 0;
    };
    const press = ({ pointerType, button, clientX }: PointerEvent) => {
      if (pointerType !== 'mouse' || button) return;
      const left = element.scrollLeft;
      // The page is smaller than the glass says (`--zoom`).
      const scale = element.offsetWidth / element.getBoundingClientRect().width;
      let isDragged = false;
      const move = (event: PointerEvent) => {
        const gone = (event.clientX - clientX) * scale;
        isDragged ||= Math.abs(gone) > DRAGS;
        if (!isDragged) return;
        element.dataset.dragged = 'true';
        element.scrollLeft = left - gone;
      };
      const release = () => {
        removeEventListener('pointermove', move);
        removeEventListener('pointerup', release);
        removeEventListener('pointercancel', release);
        if (!isDragged) return;
        slide.current(seen.current);
        // What was under the mouse was not chosen, and the line holds at a day once it is there.
        const chosen = (event: Event) => event.stopPropagation();
        element.addEventListener('click', chosen, { capture: true });
        setTimeout(() => {
          element.removeEventListener('click', chosen, { capture: true });
          delete element.dataset.dragged;
        }, SETTLES_MS);
      };
      addEventListener('pointermove', move);
      addEventListener('pointerup', release);
      addEventListener('pointercancel', release);
    };
    /** The picture in a lesson is not taken out of it. */
    const held = (event: Event) => event.preventDefault();
    element.addEventListener('scroll', scrolled, { passive: true });
    element.addEventListener('scrollend', settled);
    element.addEventListener('wheel', wheel, { passive: false });
    element.addEventListener('pointerdown', press);
    element.addEventListener('dragstart', held);
    return () => {
      element.removeEventListener('scroll', scrolled);
      element.removeEventListener('scrollend', settled);
      element.removeEventListener('wheel', wheel);
      element.removeEventListener('pointerdown', press);
      element.removeEventListener('dragstart', held);
    };
  }, []);
  return {
    line,
    first,
    goal,
    slideTo,
    isStart: first === 0,
    isEnd: first >= last,
    isNear: (index: number) => index >= first - NEAR && index < first + IN_SIGHT + NEAR,
  };
}
