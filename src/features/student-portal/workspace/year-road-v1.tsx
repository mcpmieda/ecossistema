import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/*
 * The road of the year: it runs down the left of the page from one stop to the next (each element
 * marked `data-milestone`), paints itself as the student scrolls and carries a dot that walks to
 * where they are reading. Stops already passed are marked `data-reached`. Layout-only: without
 * layout (tests, old browsers) the stops stay as they are and the road is not drawn.
 */
const GUTTER_V1 = 44;
const LANE_X_V1 = 22;
const BEND_V1 = 11;

function roadPathV1(stops: readonly number[]): string {
  let path = `M ${LANE_X_V1} 0`;
  let from = 0;
  stops.forEach((to, index) => {
    const bend = LANE_X_V1 + (index % 2 ? -BEND_V1 : BEND_V1);
    const third = (to - from) / 3;
    path += ` C ${bend} ${(from + third).toFixed(1)} ${bend} ${(from + 2 * third).toFixed(1)} ${LANE_X_V1} ${to.toFixed(1)}`;
    from = to;
  });
  return path;
}

export function YearRoadV1({ children }: Readonly<{ children: ReactNode }>) {
  const box = useRef<HTMLDivElement>(null);
  const road = useRef<SVGPathElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const walker = useRef<SVGGElement>(null);
  const [shape, setShape] = useState<{ d: string; height: number } | null>(null);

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
      setShape((previous) =>
        previous?.d === d && previous.height === element.offsetHeight
          ? previous
          : { d, height: element.offsetHeight },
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
      const reached = Math.max(0, Math.min(shape.height, window.innerHeight * 0.62 - box.top));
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
          className="pa-year-road-svg"
          width={GUTTER_V1}
          height={shape.height}
          viewBox={`0 0 ${GUTTER_V1} ${shape.height}`}
          aria-hidden="true"
        >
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
