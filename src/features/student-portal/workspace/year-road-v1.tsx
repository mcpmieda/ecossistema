import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { PineDefV1 } from './year-art-v1';

/*
 * The road of the year: it runs down the left of the page from one stop to the next (each element
 * marked `data-milestone`), paints itself as the student scrolls and carries a dot that walks to
 * where they are reading. Stops already passed are marked `data-reached`. Behind it the page is a
 * trail map (contour lines), and small pines stand beside the road on the side its bend leaves
 * free. Layout-only: without layout (tests, old browsers) the stops stay as they are and nothing
 * is drawn.
 */
const GUTTER_V1 = 44;
const LANE_X_V1 = 22;
const BEND_V1 = 11;

/** Beside each stretch, on the side its bend leaves free: one pine and a smaller one above it. */
function pinesV1(stops: readonly number[]) {
  let from = 0;
  return stops.flatMap((to, index) => {
    const middle = (from + to) / 2;
    const tall = to - from > 90;
    const x = index % 2 ? 35 : 9;
    from = to;
    return tall
      ? [
          { x, y: middle + 10, scale: 0.42 },
          { x: x + (index % 2 ? 3 : -2), y: middle - 14, scale: 0.3 },
        ]
      : [];
  });
}
/** Contour lines across the whole page behind the cards, like a trail map. */
function contoursV1(width: number, height: number) {
  const lines: string[] = [];
  for (let k = 0, y0 = 36; y0 < height; k += 1, y0 += 58) {
    const points: string[] = [];
    for (let x = -10; x <= width + 24; x += 24) {
      const y = y0 + 9 * Math.sin(x / 70 + k * 1.3) + 5 * Math.sin(x / 29 + k * 2.1);
      points.push(`${x} ${y.toFixed(1)}`);
    }
    lines.push(`M ${points.join(' L ')}`);
  }
  return lines;
}

/** A stretch's two bends: straight down out of the cover, and out of each sign before the next. */
function bendsV1(index: number) {
  const bend = LANE_X_V1 + (index % 2 ? -BEND_V1 : BEND_V1);
  return [index > 1 ? bend : LANE_X_V1, index ? bend : LANE_X_V1] as const;
}
function roadPathV1(stops: readonly number[]): string {
  let path = `M ${LANE_X_V1} 0`;
  let from = 0;
  stops.forEach((to, index) => {
    const [start, end] = bendsV1(index);
    const third = (to - from) / 3;
    path += ` C ${start} ${(from + third).toFixed(1)} ${end} ${(from + 2 * third).toFixed(1)} ${LANE_X_V1} ${to.toFixed(1)}`;
    from = to;
  });
  return path;
}
/**
 * Where the road is at the height y. Each stretch's curve goes down evenly (its control points are
 * a third of the way apart), so its place along the curve is the share of the height, and x follows
 * from it: nothing is asked of the browser.
 */
function roadPointV1(stops: readonly number[], y: number) {
  const index = stops.findIndex((to) => y < to);
  if (index < 0) return { x: LANE_X_V1, y: stops.at(-1) ?? 0 };
  const from = stops[index - 1] ?? 0;
  const t = Math.max(0, (y - from) / (stops[index]! - from || 1));
  const [start, end] = bendsV1(index);
  const u = 1 - t;
  return {
    x: LANE_X_V1 * (u ** 3 + t ** 3) + 3 * u * t * (u * start + t * end),
    y: Math.max(0, y),
  };
}

export function YearRoadV1({ children }: Readonly<{ children: ReactNode }>) {
  const pine = useId().replaceAll(':', '') + 'pine';
  const box = useRef<HTMLDivElement>(null);
  const ahead = useRef<HTMLDivElement>(null);
  const aheadRoad = useRef<SVGSVGElement>(null);
  const walker = useRef<HTMLSpanElement>(null);
  const [shape, setShape] = useState<{
    d: string;
    height: number;
    width: number;
    stops: readonly number[];
  } | null>(null);

  // Where the stops are: measured, and again whenever the page's width changes the cards' height.
  useLayoutEffect(() => {
    const element = box.current;
    if (!element || typeof ResizeObserver !== 'function') return;
    const measure = () => {
      const origin = element.getBoundingClientRect().top;
      const stops = [...element.querySelectorAll<HTMLElement>('[data-milestone]')].map(
        (stop) => stop.getBoundingClientRect().top - origin + stop.offsetHeight / 2,
      );
      if (!stops.length) return;
      const d = roadPathV1(stops);
      const height = element.offsetHeight;
      const width = element.offsetWidth;
      setShape((previous) =>
        previous?.d === d && previous.height === height && previous.width === width
          ? previous
          : { d, height, width, stops },
      );
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(element);
    return () => sizes.disconnect();
  }, []);

  // As the page scrolls, the road is painted down to the reading line (a little below the middle
  // of the screen) and the dot stands there. It starts when the road's top reaches that line and
  // ends exactly when the page can scroll no more. The screen's height is the layout one, which the
  // phone's address bar never changes. Where the browser ties animations to the scroll
  // (ScrollTimeline) the dot and the paint move with the page in the same frame; elsewhere the
  // same animations are stepped on each scroll event. Scrolling reads nothing from the page: the
  // stops' places are the measured ones.
  useEffect(() => {
    const element = box.current;
    if (!shape || !element) return;
    const signs = [...element.querySelectorAll<HTMLElement>('[data-milestone]')];
    let range = { start: 0, end: 0, max: 0, screen: 0 };
    let animations: Animation[] = [];
    let stepped = false;
    let frame = 0;
    const reachedAt = (scroll: number) =>
      range.end > range.start
        ? Math.max(0, Math.min(1, (scroll - range.start) / (range.end - range.start))) *
          shape.height
        : shape.height;
    const step = () => {
      frame = 0;
      if (stepped) {
        const time = range.max > 0 ? Math.max(0, Math.min(1, window.scrollY / range.max)) : 1;
        for (const animation of animations) animation.currentTime = time * 1000;
      }
      const reached = reachedAt(window.scrollY);
      signs.forEach((sign, index) => {
        const on = (shape.stops[index] ?? Infinity) <= reached + 1;
        if (on !== (sign.dataset.reached === 'true')) {
          if (on) sign.dataset.reached = 'true';
          else delete sign.dataset.reached;
        }
      });
    };
    const build = () => {
      const screen = document.documentElement.clientHeight;
      const top = element.getBoundingClientRect().top + window.scrollY;
      const max = document.documentElement.scrollHeight - screen;
      const next = {
        start: top - screen * 0.62,
        end: Math.min(top + shape.height - screen * 0.62, max),
        max,
        screen,
      };
      // The page's size changes often (a card opening elsewhere): the same road is kept.
      const same =
        animations.length > 0 &&
        next.start === range.start &&
        next.end === range.end &&
        next.max === range.max &&
        next.screen === range.screen;
      range = next;
      if (same) return;
      for (const animation of animations) animation.cancel();
      animations = [];
      const dot = walker.current;
      const slide = ahead.current;
      const grey = aheadRoad.current;
      if (dot && slide && grey && typeof dot.animate === 'function') {
        // One keyframe every 8px of road, and one at each end of the scroll.
        const count = Math.ceil(shape.height / 8);
        const marks =
          max > 0
            ? [
                0,
                max,
                ...Array.from(
                  { length: count + 1 },
                  (_, index) => range.start + ((range.end - range.start) * index) / count,
                ).filter((scroll) => scroll > 0 && scroll < max),
              ].sort((a, b) => a - b)
            : [max, max];
        const frames = marks.map((scroll, index) => ({
          offset: max > 0 ? scroll / max : index,
          ...roadPointV1(shape.stops, reachedAt(scroll)),
        }));
        const timeline =
          max > 0 && 'ScrollTimeline' in window
            ? new ScrollTimeline({ source: document.documentElement })
            : null;
        stepped = !timeline;
        const play = (target: Element, transform: (frame: (typeof frames)[number]) => string) => {
          const animation = target.animate(
            frames.map((frame) => ({ offset: frame.offset, transform: transform(frame) })),
            timeline ? { timeline, fill: 'both' } : { duration: 1000, fill: 'both' },
          );
          if (!timeline) animation.pause();
          animations.push(animation);
        };
        // The dot walks the road; the stretch ahead is a grey road in a window that slides down
        // as far as the reader has come (its drawing slides back up, so it stays in place).
        play(dot, ({ x, y }) => `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`);
        play(slide, ({ y }) => `translateY(${y.toFixed(2)}px)`);
        play(grey, ({ y }) => `translateY(${(-y).toFixed(2)}px)`);
      }
      step();
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };
    // The page's length can change below the road (and the screen's height with the window). The
    // observer reports once as it starts, before the next paint: that first report builds the road.
    const sizes = new ResizeObserver(build);
    sizes.observe(document.documentElement);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', build);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      for (const animation of animations) animation.cancel();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', build);
    };
  }, [shape]);

  return (
    <div className="pa-year-road" ref={box}>
      {shape ? (
        <>
          <svg
            className="pa-year-road-map"
            width={shape.width}
            height={shape.height}
            viewBox={`0 0 ${shape.width} ${shape.height}`}
            aria-hidden="true"
          >
            {contoursV1(shape.width, shape.height).map((line) => (
              <path key={line.slice(0, 24)} d={line} />
            ))}
          </svg>
          <svg
            className="pa-year-road-svg"
            width={GUTTER_V1}
            height={shape.height}
            viewBox={`0 0 ${GUTTER_V1} ${shape.height}`}
            aria-hidden="true"
          >
            <defs>
              <PineDefV1 id={pine} />
            </defs>
            <g className="pa-year-road-pines">
              {pinesV1(shape.stops).map((tree) => (
                <use
                  key={`${tree.x}-${tree.y.toFixed(1)}`}
                  href={`#${pine}`}
                  transform={`translate(${tree.x} ${tree.y.toFixed(1)}) scale(${tree.scale})`}
                />
              ))}
            </g>
            <path className="pa-year-road-trail" d={shape.d} />
            <path className="pa-year-road-lane" d={shape.d} />
          </svg>
          <div className="pa-year-road-ahead" style={{ height: shape.height }} aria-hidden="true">
            <div ref={ahead}>
              <svg
                ref={aheadRoad}
                width={GUTTER_V1}
                height={shape.height}
                viewBox={`0 0 ${GUTTER_V1} ${shape.height}`}
              >
                <path className="pa-year-road-base" d={shape.d} />
                <path className="pa-year-road-lane" d={shape.d} />
              </svg>
            </div>
          </div>
          <span ref={walker} className="pa-year-road-walker" aria-hidden="true">
            <svg width="20" height="20" viewBox="-10 -10 20 20">
              <circle r="7.5" />
              <circle r="3" />
            </svg>
          </span>
        </>
      ) : null}
      {children}
    </div>
  );
}
