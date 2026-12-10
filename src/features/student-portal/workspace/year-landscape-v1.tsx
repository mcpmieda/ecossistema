import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Star } from 'lucide-react';

/*
 * The cover of a discipline's year: a mountain range whose three front peaks stand as high as the
 * three trimesters (share of their points), a fine line at the minimum, and the road the page
 * follows leaving towards them. Drawn from the marks only; nothing here is decoration alone.
 */
type TermV1 = 'T1' | 'T2' | 'T3';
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
function smoothV1(points: readonly (readonly [number, number])[]): string {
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
const closeV1 = (line: string) => `${line} L ${W + 10} ${H} L -10 ${H} Z`;

/** A fixed sequence of numbers in [0, 1), so the far hills and the stars never move. */
function seededV1(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}
/** The same far hills for every discipline, so only the front range changes. */
function hillsV1(seed: number, low: number, high: number): string {
  const next = seededV1(seed);
  const points = Array.from(
    { length: 9 },
    (_, index) => [-10 + index * 52.5, low + next() * (high - low)] as const,
  );
  return closeV1(smoothV1(points));
}
const FAR_V1 = hillsV1(7, 62, 104);
const MID_V1 = hillsV1(29, 96, 132);
const STARS_V1 = (() => {
  const next = seededV1(11);
  return Array.from({ length: 24 }, (_, index) => ({
    x: Math.round(next() * W),
    y: Math.round(6 + next() * 64),
    r: index % 5 === 0 ? 1.3 : 0.8,
  }));
})();

/*
 * The road on the cover is the start of the page's road (year-road-v1): it leaves the first valley,
 * comes down towards the reader and reaches the bottom edge exactly where the page's road runs, as
 * wide as it is there. Its place in scene units therefore follows the cover's width.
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
/** Points along a smooth line through the waypoints (Catmull-Rom), several per stretch. */
function sampleV1(points: readonly (readonly [number, number])[], perStretch = 10) {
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
/**
 * The road winds up the range from the reader, in wide bends near and tighter ones far away, and
 * turns into the first valley, where the second mountain's slope hides its end.
 */
function roadShapeV1(x0: number, width: number, valleyY: number) {
  const at = (share: number) => H - share * (H - valleyY - 4);
  const line = sampleV1([
    [x0, H + 1],
    [x0, at(0.06)],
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
function YearSlopeV1({ ridge }: Readonly<{ ridge: string }>) {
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
  /** Stars in the sky (no approval yet, or not approved). */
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
  const ridge = smoothV1([
    [-10, Math.min(FOOT_V1, tops[0]!.y + 46)],
    [tops[0]!.x, tops[0]!.y],
    [135, left],
    [tops[1]!.x, tops[1]!.y],
    [265, right],
    [tops[2]!.x, tops[2]!.y],
    [W + 10, Math.min(FOOT_V1, tops[2]!.y + 46)],
  ]);
  const front = closeV1(ridge);
  const road = roadShapeV1(scene.lane * scene.units, ROAD_WIDTH_PX_V1 * scene.units, left);
  const minimumY = minimumPercent === null ? null : heightOf(minimumPercent);
  const flag = summit ? tops[2]! : null;
  return (
    <div className="pa-year-scene" ref={scene.box} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id={id + 'front'} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="pa-year-scene-front-top" />
            <stop offset="1" className="pa-year-scene-front-base" />
          </linearGradient>
          {/* The second mountain's slope below the first valley, drawn again over the road. */}
          <clipPath id={id + 'beyond'}>
            <path d={`M 136 0 L ${W} 0 L ${W} ${H} L 178 ${H} L 136 ${left} Z`} />
          </clipPath>
          <radialGradient id={id + 'sun'}>
            <stop offset="0" className="pa-year-scene-sun-core" />
            <stop offset="1" className="pa-year-scene-sun-glow" />
          </radialGradient>
        </defs>
        {night
          ? STARS_V1.map((star) => (
              <circle
                key={star.x + '-' + star.y}
                className="pa-year-scene-star"
                cx={star.x}
                cy={star.y}
                r={star.r}
              />
            ))
          : null}
        {summit ? <circle cx="265" cy={right - 6} r="44" fill={`url(#${id}sun)`} /> : null}
        {summit ? <circle className="pa-year-scene-sun" cx="265" cy={right - 6} r="15" /> : null}
        <path className="pa-year-scene-far" d={FAR_V1} />
        <path className="pa-year-scene-mid" d={MID_V1} />
        <path d={front} fill={`url(#${id}front)`} />
        <YearSlopeV1 ridge={ridge} />
        <path className="pa-year-scene-road" d={road.band} />
        <path className="pa-year-scene-lane" d={road.lane} />
        <g clipPath={`url(#${id}beyond)`}>
          <path d={front} fill={`url(#${id}front)`} />
          <YearSlopeV1 ridge={ridge} />
        </g>
        {/* The edge of that slope, where the road goes out of sight. */}
        <path
          className="pa-year-scene-shoulder"
          d={`M 136 ${left} Q 141 ${left + 16} 156 ${Math.min(H, left + 34)}`}
        />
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
      </svg>
      {minimumY === null ? null : (
        // The key of the dashed line, on the near ground where no label ever stands.
        <span className="pa-year-scene-minimum-label">
          <svg width="22" height="4" aria-hidden="true">
            <line x1="0" x2="22" y1="2" y2="2" />
          </svg>
          mínimo 60%
        </span>
      )}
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
