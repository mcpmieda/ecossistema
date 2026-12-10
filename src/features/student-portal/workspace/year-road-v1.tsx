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

function roadPathV1(stops: readonly number[]): string {
  let path = `M ${LANE_X_V1} 0`;
  let from = 0;
  stops.forEach((to, index) => {
    const bend = LANE_X_V1 + (index % 2 ? -BEND_V1 : BEND_V1);
    const third = (to - from) / 3;
    // Straight down from the cover to the first sign, and out of it straight before the next bend.
    const start = index > 1 ? bend : LANE_X_V1;
    const end = index ? bend : LANE_X_V1;
    path += ` C ${start} ${(from + third).toFixed(1)} ${end} ${(from + 2 * third).toFixed(1)} ${LANE_X_V1} ${to.toFixed(1)}`;
    from = to;
  });
  return path;
}

export function YearRoadV1({ children }: Readonly<{ children: ReactNode }>) {
  const pine = useId().replaceAll(':', '') + 'pine';
  const box = useRef<HTMLDivElement>(null);
  const road = useRef<SVGPathElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const walker = useRef<SVGGElement>(null);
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
  // of the screen) and the dot stands there.
  useEffect(() => {
    const element = box.current;
    const line = road.current;
    if (!shape || !element || !line || typeof line.getTotalLength !== 'function') return;
    const total = line.getTotalLength();
    const stops = [...element.querySelectorAll<HTMLElement>('[data-milestone]')];
    let frame = 0;
    const lengthAt = (y: number) => {
      let low = 0;
      let high = total;
      for (let step = 0; step < 18; step += 1) {
        const middle = (low + high) / 2;
        if (line.getPointAtLength(middle).y < y) low = middle;
        else high = middle;
      }
      return low;
    };
    const update = () => {
      frame = 0;
      const box = element.getBoundingClientRect();
      // The road follows the scroll in one steady motion: it starts when its top reaches the reading
      // line (a little below the middle of the screen) and ends exactly when the page can scroll no
      // more. The screen's height is the layout one, which the phone's address bar never changes,
      // so the road does not jump when the bar hides or shows.
      const screen = document.documentElement.clientHeight;
      const top = box.top + window.scrollY;
      const start = top - screen * 0.62;
      const end = Math.min(
        top + shape.height - screen * 0.62,
        document.documentElement.scrollHeight - screen,
      );
      const progress =
        end > start ? Math.max(0, Math.min(1, (window.scrollY - start) / (end - start))) : 1;
      const reached = progress * shape.height;
      const length = lengthAt(reached);
      trail.current?.setAttribute('stroke-dasharray', `${length.toFixed(1)} ${total.toFixed(1)}`);
      const point = line.getPointAtLength(length);
      walker.current?.setAttribute('transform', `translate(${point.x} ${point.y})`);
      for (const stop of stops) {
        const middle = stop.getBoundingClientRect().top - box.top + stop.offsetHeight / 2;
        if (middle <= reached + 1) stop.dataset.reached = 'true';
        else delete stop.dataset.reached;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [shape]);

  return (
    <div className="pa-year-road" ref={box}>
      {shape ? (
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
      ) : null}
      {shape ? (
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
          <path ref={road} className="pa-year-road-base" d={shape.d} />
          <path ref={trail} className="pa-year-road-trail" d={shape.d} strokeDasharray="0 1" />
          <path className="pa-year-road-lane" d={shape.d} />
          <g ref={walker} className="pa-year-road-walker">
            <circle r="7.5" />
            <circle r="3" />
          </g>
        </svg>
      ) : null}
      {children}
    </div>
  );
}
