import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Star } from 'lucide-react';

/*
 * The cover of a discipline's year, drawn like a national-park poster: ranges in layers that pale
 * with the distance, pines on their ridges, mist between them, birds and sun at dawn, moon and stars
 * at night. The front range is the year itself: its three peaks stand as high as the three
 * trimesters (share of their points), a dashed line marks the minimum, and the road the page
 * follows winds up to the first valley and disappears behind the second mountain.
 */
type TermV1 = 'T1' | 'T2' | 'T3';
type PointV1 = readonly [number, number];
export type LandscapePeakV1 = {
  term: TermV1;
  /** Share of the trimester's points, 0–100; null when it has no mark. */
  percent: number | null;
  /** The mark as read ("29,0"). */
  reading: string;
  brilliant: boolean;
};

const W = 400;
const H = 214;
/** Where the range meets the near ground, where the road winds. */
const FOOT_V1 = 176;
const PEAK_X_V1 = [70, 200, 330] as const;
/** 0% sits low on the ground, 100% leaves room above for its label. */
const heightOf = (percent: number) => FOOT_V1 - 26 - (percent / 100) * 94;
/** How high the flag's pole rises over the last peak (its label stands above it). */
const POLE_V1 = 18;

/** A smooth line through the points (Catmull-Rom as cubic Béziers). */
function smoothV1(points: readonly PointV1[]): string {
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
function sampleV1(points: readonly PointV1[], perStretch = 10) {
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
  out.push([...points[points.length - 1]!]);
  return out;
}
/** The height of a ridge at x, read off its smooth line. */
function heightAtV1(points: readonly PointV1[]) {
  const line = sampleV1(points, 12);
  return (x: number) => {
    const after = line.findIndex((point) => point[0] >= x);
    if (after <= 0) return line[Math.max(after, 0)]![1];
    const [x0, y0] = line[after - 1]!;
    const [x1, y1] = line[after]!;
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0 || 1);
  };
}
const closeV1 = (line: string) => `${line} L ${W + 10} ${H} L -10 ${H} Z`;

/** A fixed sequence of numbers in [0, 1), so the far ranges, trees and stars never move. */
function seededV1(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}
function hillPointsV1(seed: number, low: number, high: number): PointV1[] {
  const next = seededV1(seed);
  return Array.from({ length: 9 }, (_, index) => [-10 + index * 52.5, low + next() * (high - low)]);
}
type TreeV1 = { x: number; y: number; scale: number };
/** Pines standing on a ridge, a little below its line so their feet are hidden. */
function pinesOnV1(
  points: readonly PointV1[],
  seed: number,
  count: number,
  [small, large]: readonly [number, number],
  keepOut: (x: number) => boolean = () => false,
): TreeV1[] {
  const next = seededV1(seed);
  const heightAt = heightAtV1(points);
  const trees: TreeV1[] = [];
  for (let index = 0; index < count; index += 1) {
    const x = Math.round(next() * W);
    const scale = small + next() * (large - small);
    if (!keepOut(x)) trees.push({ x, y: heightAt(x) + 3, scale });
  }
  return trees.sort((a, b) => a.y - b.y);
}
const FAR_POINTS_V1 = hillPointsV1(7, 58, 96);
const MID_POINTS_V1 = hillPointsV1(29, 92, 128);
const FAR_V1 = closeV1(smoothV1(FAR_POINTS_V1));
const MID_V1 = closeV1(smoothV1(MID_POINTS_V1));
const FAR_PINES_V1 = pinesOnV1(FAR_POINTS_V1, 3, 30, [0.18, 0.3]);
const MID_PINES_V1 = pinesOnV1(MID_POINTS_V1, 5, 24, [0.3, 0.5]);
/** The tall pines at the right edge, nearest the reader. */
const NEAR_PINES_V1: TreeV1[] = [
  { x: 378, y: H + 6, scale: 1.35 },
  { x: 398, y: H + 8, scale: 1.85 },
  { x: 364, y: H + 8, scale: 0.95 },
];
const STARS_V1 = (() => {
  const next = seededV1(11);
  return Array.from({ length: 26 }, (_, index) => ({
    x: Math.round(next() * W),
    y: Math.round(6 + next() * 66),
    r: index % 5 === 0 ? 1.3 : 0.8,
  }));
})();

/*
 * The road on the cover is the start of the page's road (year-road-v1): it reaches the bottom edge
 * exactly where the page's road runs, as wide as it is there, so its place in scene units follows
 * the cover's width.
 */
const ROAD_WIDTH_PX_V1 = 14;
/** The page road's lane: its gutter starts 0.4rem in, the lane is 22px into it. */
const roadLanePxV1 = () => {
  const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return 0.4 * rem + 22;
};
function useSceneScaleV1() {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState({ units: 400 / 380, lane: 28.4 });
  useLayoutEffect(() => {
    const element = box.current;
    if (!element || typeof ResizeObserver !== 'function') return;
    const measure = () => {
      const width = element.clientWidth;
      if (width) setScale({ units: W / width, lane: roadLanePxV1() });
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(element);
    return () => sizes.disconnect();
  }, []);
  return { box, ...scale };
}
/**
 * The road winds up the range from the reader, in wide bends near and tighter ones far away, and
 * turns into the first valley, where the second mountain's slope hides its end.
 */
function roadShapeV1(x0: number, width: number, valleyY: number) {
  const at = (share: number) => H - share * (H - valleyY - 4);
  const line = sampleV1([
    [x0, H + 1],
    [x0, at(0.05)],
    [x0 + 14, at(0.15)],
    [x0 + 74, at(0.3)],
    [x0 + 18, at(0.56)],
    [x0 + 62, at(0.78)],
    [118, at(0.93)],
    [172, valleyY + 12],
  ]);
  const sides: [string[], string[]] = [[], []];
  line.forEach(([x, y], index) => {
    const before = line[Math.max(0, index - 1)]!;
    const after = line[Math.min(line.length - 1, index + 1)]!;
    const dx = after[0] - before[0];
    const dy = after[1] - before[1];
    const length = Math.hypot(dx, dy) || 1;
    const t = index / (line.length - 1);
    const half = (width / 2) * (1 - t) ** 1.1 + 0.8 * t;
    sides[0].push(
      `${(x - (dy / length) * half).toFixed(1)} ${(y + (dx / length) * half).toFixed(1)}`,
    );
    sides[1].push(
      `${(x + (dy / length) * half).toFixed(1)} ${(y - (dx / length) * half).toFixed(1)}`,
    );
  });
  return {
    band: `M ${sides[0].join(' L ')} L ${sides[1].reverse().join(' L ')} Z`,
    lane: `M ${line.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')}`,
  };
}

/** Contour lines down the front slope, like a trail map. */
function SlopeV1({ ridge }: Readonly<{ ridge: string }>) {
  return (
    <>
      {[14, 30].map((drop) => (
        <path
          key={drop}
          className="pa-year-scene-contour"
          d={ridge}
          transform={`translate(0 ${drop})`}
        />
      ))}
    </>
  );
}
function PinesV1({
  trees,
  href,
  className,
}: Readonly<{ trees: readonly TreeV1[]; href: string; className: string }>) {
  return (
    <g className={className}>
      {trees.map((tree, index) => (
        <use
          key={index}
          href={href}
          transform={`translate(${tree.x} ${tree.y.toFixed(1)}) scale(${tree.scale.toFixed(2)})`}
        />
      ))}
    </g>
  );
}

export function YearLandscapeV1({
  peaks,
  minimumPercent,
  summit,
  night,
}: Readonly<{
  peaks: readonly LandscapePeakV1[];
  /** Where the minimum line runs (60), or null when the marks do not state it. */
  minimumPercent: number | null;
  /** The year was approved: the sun is up and a flag stands on the last peak. */
  summit: boolean;
  /** Moon and stars in the sky (no approval yet, or not approved). */
  night: boolean;
}>) {
  const id = useId().replaceAll(':', '');
  const scene = useSceneScaleV1();
  const tops = peaks.map((peak, index) => ({
    ...peak,
    x: PEAK_X_V1[index]!,
    y: heightOf(peak.percent ?? 8),
  }));
  const valley = (a: number, b: number) => Math.min(FOOT_V1 - 6, Math.max(a, b) + 34);
  const left = valley(tops[0]!.y, tops[1]!.y);
  const right = valley(tops[1]!.y, tops[2]!.y);
  const ridgePoints: PointV1[] = [
    [-10, Math.min(FOOT_V1, tops[0]!.y + 46)],
    [tops[0]!.x, tops[0]!.y],
    [135, left],
    [tops[1]!.x, tops[1]!.y],
    [265, right],
    [tops[2]!.x, tops[2]!.y],
    [W + 10, Math.min(FOOT_V1, tops[2]!.y + 46)],
  ];
  const ridge = smoothV1(ridgePoints);
  const front = closeV1(ridge);
  // Pines on the year's own ridge keep clear of the peaks, their labels and the valley's road.
  const ridgePines = pinesOnV1(
    ridgePoints,
    13,
    18,
    [0.42, 0.62],
    (x) => PEAK_X_V1.some((peak) => Math.abs(peak - x) < 30) || (x > 112 && x < 158),
  );
  const road = roadShapeV1(scene.lane * scene.units, ROAD_WIDTH_PX_V1 * scene.units, left);
  const minimumY = minimumPercent === null ? null : heightOf(minimumPercent);
  const flag = summit ? tops[2]! : null;
  const pine = `#${id}pine`;
  return (
    <div className="pa-year-scene" ref={scene.box} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice">
        <defs>
          <path
            id={id + 'pine'}
            d="M0 -40 L5 -29 L3 -29 L7.5 -18.5 L4.5 -18.5 L9 -6 L1.6 -6 L1.6 0 L-1.6 0 L-1.6 -6 L-9 -6 L-4.5 -18.5 L-7.5 -18.5 L-3 -29 L-5 -29 Z"
          />
          <linearGradient id={id + 'front'} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="pa-year-scene-front-top" />
            <stop offset="1" className="pa-year-scene-front-base" />
          </linearGradient>
          <linearGradient id={id + 'mist'} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="pa-year-scene-mist-edge" />
            <stop offset="0.55" className="pa-year-scene-mist" />
            <stop offset="1" className="pa-year-scene-mist-edge" />
          </linearGradient>
          {/* Light on the shoulder of the slope that hides the road, fading into the mountain. */}
          <radialGradient id={id + 'face'} gradientUnits="userSpaceOnUse" cx="140" cy={left} r="42">
            <stop offset="0" stopColor="white" stopOpacity="0.13" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={id + 'sun'}>
            <stop offset="0" className="pa-year-scene-sun-core" />
            <stop offset="1" className="pa-year-scene-sun-glow" />
          </radialGradient>
          <mask id={id + 'moon'}>
            <circle cx="132" cy="30" r="9" fill="white" />
            <circle cx="137" cy="26" r="8" fill="black" />
          </mask>
          {/* The second mountain's slope just below the first valley, drawn again over the road. */}
          <clipPath id={id + 'beyond'}>
            <path d={`M 136 0 L ${W} 0 L ${W} ${left + 30} L 152 ${left + 30} L 136 ${left} Z`} />
          </clipPath>
        </defs>
        {night ? (
          <>
            {STARS_V1.map((star) => (
              <circle
                key={star.x + '-' + star.y}
                className="pa-year-scene-star"
                cx={star.x}
                cy={star.y}
                r={star.r}
              />
            ))}
            <circle
              className="pa-year-scene-moon"
              cx="132"
              cy="30"
              r="9"
              mask={`url(#${id}moon)`}
            />
          </>
        ) : (
          <path
            className="pa-year-scene-birds"
            d="M 112 30 q 3.5 -3.5 7 0 q 3.5 -3.5 7 0 M 132 20 q 3 -3 6 0 q 3 -3 6 0 M 146 34 q 2.5 -2.5 5 0 q 2.5 -2.5 5 0"
          />
        )}
        {/* At dawn the sun rises behind the farthest range. */}
        {summit ? <circle cx="265" cy="64" r="56" fill={`url(#${id}sun)`} /> : null}
        {summit ? <circle className="pa-year-scene-sun" cx="265" cy="64" r="16" /> : null}
        <path className="pa-year-scene-far" d={FAR_V1} />
        <PinesV1 trees={FAR_PINES_V1} href={pine} className="pa-year-scene-far-pines" />
        <path className="pa-year-scene-mid" d={MID_V1} />
        <PinesV1 trees={MID_PINES_V1} href={pine} className="pa-year-scene-mid-pines" />
        <rect x="0" y={FOOT_V1 - 78} width={W} height="64" fill={`url(#${id}mist)`} />
        <path d={front} fill={`url(#${id}front)`} />
        <SlopeV1 ridge={ridge} />
        <path className="pa-year-scene-road" d={road.band} />
        <path className="pa-year-scene-lane" d={road.lane} />
        {/* That slope stands in front of the road, its edge catching the light. */}
        <g clipPath={`url(#${id}beyond)`}>
          <path d={front} fill={`url(#${id}front)`} />
          <path d={front} fill={`url(#${id}face)`} />
          <SlopeV1 ridge={ridge} />
        </g>

        <PinesV1 trees={ridgePines} href={pine} className="pa-year-scene-ridge-pines" />
        <path className="pa-year-scene-edge" d={ridge} />
        {minimumY === null ? null : (
          <line className="pa-year-scene-minimum" x1="0" x2={W} y1={minimumY} y2={minimumY} />
        )}
        {flag ? (
          <g className="pa-year-scene-flag">
            <line x1={flag.x} x2={flag.x} y1={flag.y} y2={flag.y - POLE_V1} />
            <path d={`M ${flag.x} ${flag.y - POLE_V1} l 14 4.5 l -14 4.5 Z`} />
          </g>
        ) : null}
        {tops.map((top) => (
          <circle key={top.term} className="pa-year-scene-peak" cx={top.x} cy={top.y} r="3.6" />
        ))}
        <PinesV1 trees={NEAR_PINES_V1} href={pine} className="pa-year-scene-near-pines" />
      </svg>
      {tops.map((top) => (
        <span
          key={top.term}
          className="pa-year-scene-label"
          data-brilliant={top.brilliant || undefined}
          style={
            {
              left: `${(top.x / W) * 100}%`,
              // Never above the cover's top edge: the label is as tall in a narrow cover.
              top: `max(${((top.y - (flag && top.term === flag.term ? POLE_V1 : 0)) / H) * 100}%, 2.4rem)`,
            } as CSSProperties
          }
        >
          <small>
            {top.brilliant ? <Star size={10} fill="currentColor" strokeWidth={2} /> : null}
            {top.term.slice(1)}º tri
          </small>
          <b>{top.reading}</b>
        </span>
      ))}
    </div>
  );
}
