import { useLayoutEffect, useRef, useState } from 'react';

/*
 * Drawing pieces shared by the cover, the road and the finish of a discipline's year, so the whole
 * page is one illustration: the pine, smooth lines through waypoints, roads that narrow with the
 * distance, and a fixed sequence of numbers for anything scattered.
 */
export type PointV1 = readonly [number, number];

/**
 * Where the page's road runs, in pixels from the page's left edge: its gutter starts 0.4rem in and
 * the lane is 22px into it. The cover's road comes down to it and the finish's road leaves from it.
 */
function roadLanePxV1() {
  const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return 0.4 * rem + 22;
}

/*
 * How a drawing of w × h units lies in its box. It is as tall as its width asks up to a limit (a
 * wide screen): past it the drawing keeps its size and shows more land to each side (`view`,
 * centred on its w units). `units` is how many of them a pixel takes and `lane` where the page's
 * road runs. Every discipline's drawing is as large, so one starts from the last one measured.
 */
type DrawingScaleV1 = { units: number; lane: number; view: number };
const lastScalesV1 = new Map<number, DrawingScaleV1>();
export function useDrawingScaleV1(w: number, h: number) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(
    () => lastScalesV1.get(w) ?? { units: w / 380, lane: 28.4, view: w },
  );
  useLayoutEffect(() => {
    const element = box.current;
    if (!element || typeof ResizeObserver !== 'function') return;
    const measure = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      if (!width || !height) return;
      const units = Math.max(w / width, h / height);
      const next = { units, lane: roadLanePxV1(), view: Math.max(w, Math.round(width * units)) };
      setScale((last) => {
        const same =
          last.units === next.units && last.lane === next.lane && last.view === next.view;
        const kept = same ? last : next;
        lastScalesV1.set(w, kept);
        return kept;
      });
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(element);
    return () => sizes.disconnect();
  }, [w, h]);
  return { box, ...scale };
}

/** A pine 40 tall with its foot at (0, 0): five tiers of drooping branches and a trunk. */
const PINE_SHADE_V1 =
  'M0 -40 C1 -37 3 -34 5 -32 L2.6 -32 C4 -29 6.5 -26 8.5 -24 L4.6 -24 C6.5 -21 9 -17.5 11 -15.5 L6.4 -15.5 C8.5 -12 11.5 -8.5 13.5 -6.5 L1.8 -6.5 L1.8 0 L-1.8 0 L-1.8 -6.5 L-13.5 -6.5 C-11.5 -8.5 -8.5 -12 -6.4 -15.5 L-11 -15.5 C-9 -17.5 -6.5 -21 -4.6 -24 L-8.5 -24 C-6.5 -26 -4 -29 -2.6 -32 L-5 -32 C-3 -34 -1 -37 0 -40 Z';
/** Its side in the light. */
const PINE_LIGHT_V1 =
  'M0 -40 C1 -37 3 -34 5 -32 L2.6 -32 C4 -29 6.5 -26 8.5 -24 L4.6 -24 C6.5 -21 9 -17.5 11 -15.5 L6.4 -15.5 C8.5 -12 11.5 -8.5 13.5 -6.5 L0 -6.5 Z';

/** The pine, defined once per drawing; stamp it with `<use href="#…">`, coloured by `fill`. */
export function PineDefV1({ id }: Readonly<{ id: string }>) {
  return (
    <g id={id}>
      <path d={PINE_SHADE_V1} />
      <path className="pa-year-pine-light" d={PINE_LIGHT_V1} />
    </g>
  );
}

export type TreeV1 = { x: number; y: number; scale: number };
export function PinesV1({
  trees,
  href,
  className,
}: Readonly<{ trees: readonly TreeV1[]; href: string; className: string }>) {
  return (
    <g className={className}>
      {trees.map((tree) => (
        <use
          key={`${tree.x}:${tree.y.toFixed(1)}:${tree.scale.toFixed(2)}`}
          href={href}
          transform={`translate(${tree.x} ${tree.y.toFixed(1)}) scale(${tree.scale.toFixed(2)})`}
        />
      ))}
    </g>
  );
}

/** A fixed sequence of numbers in [0, 1), so scattered pieces never move between visits. */
export function seededV1(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

/** "x y L x y L …": the points of a polyline, for an SVG path. */
export const pointsPathV1 = (points: readonly PointV1[]) =>
  points.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join(' L ');

/** A smooth line through the points (Catmull-Rom as cubic Béziers). */
export function smoothV1(points: readonly PointV1[]): string {
  let path = `M ${points[0]![0]} ${points[0]![1]}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const p0 = points[index - 1] ?? points[index]!;
    const p1 = points[index]!;
    const p2 = points[index + 1]!;
    const p3 = points[index + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    path += ` C ${c1[0]!.toFixed(1)} ${c1[1]!.toFixed(1)} ${c2[0]!.toFixed(1)} ${c2[1]!.toFixed(1)} ${p2[0]} ${p2[1].toFixed(1)}`;
  }
  return path;
}
/** Points along the same smooth line, several per stretch. */
export function sampleV1(points: readonly PointV1[], perStretch = 10) {
  const out: [number, number][] = [];
  for (let index = 0; index < points.length - 1; index += 1) {
    const p0 = points[index - 1] ?? points[index]!;
    const p1 = points[index]!;
    const p2 = points[index + 1]!;
    const p3 = points[index + 2] ?? p2;
    for (let step = 0; step < perStretch; step += 1) {
      const t = step / perStretch;
      const at = (axis: 0 | 1) =>
        0.5 *
        (2 * p1[axis] +
          (p2[axis] - p0[axis]) * t +
          (2 * p0[axis] - 5 * p1[axis] + 4 * p2[axis] - p3[axis]) * t ** 2 +
          (3 * p1[axis] - p0[axis] - 3 * p2[axis] + p3[axis]) * t ** 3);
      out.push([at(0), at(1)]);
    }
  }
  out.push([...points.at(-1)!]);
  return out;
}

/**
 * A road along the waypoints as a band narrowing from `near` to `far` wide, with its centre line;
 * `stones` gives a few points just off its edge for the stones on its side.
 */
export function roadV1(waypoints: readonly PointV1[], near: number, far: number) {
  const line = sampleV1(waypoints);
  const sides: [string[], string[]] = [[], []];
  const stones: { x: number; y: number; r: number }[] = [];
  line.forEach(([x, y], index) => {
    const before = line[Math.max(0, index - 1)]!;
    const after = line[Math.min(line.length - 1, index + 1)]!;
    const dx = after[0] - before[0];
    const dy = after[1] - before[1];
    const length = Math.hypot(dx, dy) || 1;
    const t = index / (line.length - 1);
    const half = (near / 2) * (1 - t) ** 1.1 + (far / 2) * t;
    const nx = -dy / length;
    const ny = dx / length;
    sides[0].push(`${(x + nx * half).toFixed(1)} ${(y + ny * half).toFixed(1)}`);
    sides[1].push(`${(x - nx * half).toFixed(1)} ${(y - ny * half).toFixed(1)}`);
    // A stone at every 13th point, on alternate sides, smaller with the distance.
    if (index % 13 === 7 && t < 0.8) {
      const side = (index / 13) % 2 < 1 ? 1 : -1;
      stones.push({
        x: x + nx * (half + 2.6) * side,
        y: y + ny * (half + 2.6) * side,
        r: 2.4 * (1 - t) + 0.8,
      });
    }
  });
  const back = [...sides[1]].reverse();
  return {
    band: 'M ' + sides[0].join(' L ') + ' L ' + back.join(' L ') + ' Z',
    lane: 'M ' + pointsPathV1(line),
    stones,
  };
}

/** A stone: flat at the bottom, rounded on top, a lighter cap. */
export function StoneV1({ x, y, r }: Readonly<{ x: number; y: number; r: number }>) {
  return (
    <g className="pa-year-stone" transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      <path
        d={`M ${-r} 0 C ${-r} ${-r * 0.9} ${r} ${-r * 1.1} ${r} 0 Z`}
        className="pa-year-stone-body"
      />
      <path
        d={`M ${-r * 0.5} ${-r * 0.55} C ${-r * 0.2} ${-r * 0.95} ${r * 0.45} ${-r * 0.95} ${r * 0.6} ${-r * 0.4}`}
        className="pa-year-stone-light"
      />
    </g>
  );
}
