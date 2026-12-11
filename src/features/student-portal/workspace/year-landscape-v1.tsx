import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Star } from 'lucide-react';
import {
  PineDefV1,
  PinesV1,
  pointsPathV1,
  roadLanePxV1,
  roadV1,
  sampleV1,
  seededV1,
  smoothV1,
  type PointV1,
  type TreeV1,
} from './year-art-v1';

/*
 * The cover of a discipline's year, drawn like a national-park poster: ranges in layers that pale
 * with the distance, each mountain with a face in the light, snow on the far summits, pines on the
 * ridges, mist between them, clouds, birds and sun at dawn, moon and stars at night. The front range
 * is the year itself: its three peaks stand as high as the three trimesters (share of their points),
 * and the road the page follows climbs the range and crosses the pass between the first two
 * mountains.
 */
type TermV1 = 'T1' | 'T2' | 'T3';
type LandscapePeakV1 = {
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
/** Where the road crosses the ridge, in the pass between the first two peaks. */
const PASS_X_V1 = 136;
/** 0% sits low on the ground, 100% leaves room above for its label. */
const heightOf = (percent: number) => FOOT_V1 - 26 - (percent / 100) * 94;
/** How high the flag's pole rises over the last peak (its label stands above it). */
const POLE_V1 = 18;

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
/** Closed a little below the cover, under the result band, so no gap shows at the seam. */
const closeV1 = (line: string, from = -10, to = W + 10) =>
  `${line} L ${to} ${H + 10} L ${from} ${H + 10} Z`;
/**
 * The face of each summit turned to the light (the right), as a facet: along the ridge from the
 * summit down to the next low point, then down to the ground at the middle of the two, and back up
 * to the summit. No straight-down edges, so it never shows as a block.
 */
function facesV1(points: readonly PointV1[]): string {
  const line = sampleV1(points, 12);
  let path = '';
  points.forEach((point, index) => {
    const before = points[index - 1];
    const after = points[index + 1];
    if (!before || !after || point[1] >= before[1] || point[1] >= after[1]) return;
    const low = points.slice(index + 1).find((next, offset, rest) => {
      const following = rest[offset + 1];
      return !following || following[1] <= next[1];
    })!;
    const ridge = line.filter(([x]) => x >= point[0] && x <= low[0]);
    const foot = point[0] + (low[0] - point[0]) * 0.45;
    path += ' M ' + pointsPathV1(ridge) + ` L ${foot.toFixed(1)} ${H} Z`;
  });
  return path.trim();
}
/** A cap of snow on each summit higher than `line`: jagged where it melts. */
function snowV1(points: readonly PointV1[], line: number): string {
  return points
    .filter(
      (point, index) =>
        point[1] < line &&
        point[1] < (points[index - 1]?.[1] ?? Infinity) &&
        point[1] < (points[index + 1]?.[1] ?? Infinity),
    )
    .map(
      ([x, y]) =>
        `M ${x} ${y - 0.5} L ${x + 9} ${y + 7} L ${x + 5} ${y + 6} L ${x + 2} ${y + 9} L ${x - 1} ${y + 6.5} L ${x - 4} ${y + 9.5} L ${x - 6} ${y + 6} L ${x - 10} ${y + 7.5} Z`,
    )
    .join(' ');
}

/**
 * A range of hills across the cover, one summit or saddle every 52.5 units. Wider than the cover's
 * 400 units (a wide screen), it goes on to both sides with hills of its own.
 */
function hillPointsV1(seed: number, low: number, high: number, from = 0, to = W): PointV1[] {
  const step = 52.5;
  const next = seededV1(seed);
  const cover = Array.from({ length: 9 }, () => low + next() * (high - low));
  const first = from < -10 ? Math.floor((from + 10) / step) - 1 : 0;
  const last = to > W + 10 ? Math.ceil((to + 10) / step) + 1 : 8;
  return Array.from({ length: last - first + 1 }, (_, index) => {
    const k = first + index;
    const y = cover[k] ?? low + seededV1(seed * 101 + k * 7 + 500)() * (high - low);
    return [-10 + k * step, y];
  });
}
/** Pines standing on a ridge, a little below its line so their feet are hidden. */
function pinesOnV1(
  points: readonly PointV1[],
  seed: number,
  count: number,
  [small, large]: readonly [number, number],
  keepOut: (x: number) => boolean = () => false,
  [from, to]: readonly [number, number] = [0, W],
): TreeV1[] {
  const next = seededV1(seed);
  const heightAt = heightAtV1(points);
  const trees: TreeV1[] = [];
  for (let index = 0; index < count; index += 1) {
    const x = Math.round(from + next() * (to - from));
    const scale = small + next() * (large - small);
    if (!keepOut(x)) trees.push({ x, y: heightAt(x) + 3, scale });
  }
  return trees.sort((a, b) => a.y - b.y);
}
/** Pines on a range: the cover's own, and as many again on each stretch a wide screen adds. */
function rangePinesV1(
  points: readonly PointV1[],
  seed: number,
  count: number,
  sizes: readonly [number, number],
  [from, to]: readonly [number, number],
): TreeV1[] {
  const sides: (readonly [number, number])[] = [[0, W]];
  if (from < 0) sides.push([from, 0]);
  if (to > W) sides.push([W, to]);
  return sides
    .flatMap((span, index) =>
      pinesOnV1(
        points,
        seed + index * 17,
        Math.round((count * (span[1] - span[0])) / W),
        sizes,
        undefined,
        span,
      ),
    )
    .sort((a, b) => a.y - b.y);
}
/** The two far ranges, drawn across what the cover shows (from–to, in its units). */
function drawRangesV1(from: number, to: number) {
  const far = hillPointsV1(7, 52, 96, from, to);
  const mid = hillPointsV1(29, 92, 128, from, to);
  const edges = [Math.min(-10, from - 10), Math.max(W + 10, to + 10)] as const;
  return {
    far: closeV1(smoothV1(far), ...edges),
    mid: closeV1(smoothV1(mid), ...edges),
    farFaces: facesV1(far),
    midFaces: facesV1(mid),
    farSnow: snowV1(far, 72),
    farPines: rangePinesV1(far, 3, 30, [0.16, 0.26], [from, to]),
    midPines: rangePinesV1(mid, 5, 24, [0.26, 0.42], [from, to]),
  };
}
/** Every discipline's cover shows the same far ranges: drawn once for the width on screen. */
let lastRangesV1: { from: number; to: number; ranges: ReturnType<typeof drawRangesV1> } | null =
  null;
function rangesV1(from: number, to: number) {
  if (lastRangesV1?.from !== from || lastRangesV1.to !== to)
    lastRangesV1 = { from, to, ranges: drawRangesV1(from, to) };
  return lastRangesV1.ranges;
}
/** The tall pines at the right edge, nearest the reader, standing in their undergrowth. */
const NEAR_PINES_V1: TreeV1[] = [
  { x: 360, y: H + 4, scale: 1 },
  { x: 394, y: H + 8, scale: 1.8 },
  { x: 377, y: H + 6, scale: 1.4 },
];
const STARS_V1 = (() => {
  const next = seededV1(11);
  return Array.from({ length: 26 }, (_, index) => ({
    x: Math.round(next() * W),
    y: Math.round(6 + next() * 66),
    r: index % 5 === 0 ? 1.3 : 0.8,
  }));
})();
/** Stars in the sky above the cover, behind the bar: where they stand as a share of its height. */
const HIGH_STARS_V1 = (() => {
  const next = seededV1(23);
  return Array.from({ length: 16 }, (_, index) => ({
    x: Math.round(next() * W),
    share: 0.08 + next() * 0.84,
    r: index % 4 === 0 ? 1.2 : 0.75,
  }));
})();
/** The sky's colours from the top of the cover to the foot of the range (its four stops). */
const SKY_STOPS_V1 = [0, 0.35, 0.63, 1] as const;
/** A cloud: round on top, flat underneath, at (x, y) its bottom left. */
const cloudV1 = (x: number, y: number, s: number) =>
  `M ${x} ${y} h ${38 * s} a ${7 * s} ${7 * s} 0 0 0 ${-6 * s} ${-9 * s} a ${10 * s} ${10 * s} 0 0 0 ${-17 * s} ${-5 * s} a ${8 * s} ${8 * s} 0 0 0 ${-13 * s} ${6 * s} a ${5 * s} ${5 * s} 0 0 0 ${-2 * s} ${8 * s} Z`;

/*
 * The road on the cover is the start of the page's road (year-road-v1): it reaches the bottom edge
 * exactly where the page's road runs, as wide as it is there, so its place in scene units follows
 * the cover's size. The cover is as tall as its width asks up to a limit (a wide screen): past it
 * the drawing keeps its size and shows more of the land to each side (`view`, centred on the 400
 * units of the poster).
 */
const ROAD_WIDTH_PX_V1 = 14;
/** The last cover measured: the next discipline's cover is as large, so it starts from it. */
let lastScaleV1 = { units: 400 / 380, lane: 28.4, view: W };
function useSceneScaleV1() {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(lastScaleV1);
  useLayoutEffect(() => {
    const element = box.current;
    if (!element || typeof ResizeObserver !== 'function') return;
    const measure = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      if (!width || !height) return;
      const units = Math.max(W / width, H / height);
      const next = { units, lane: roadLanePxV1(), view: Math.max(W, Math.round(width * units)) };
      setScale((last) => {
        const same =
          last.units === next.units && last.lane === next.lane && last.view === next.view;
        lastScaleV1 = same ? last : next;
        return lastScaleV1;
      });
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(element);
    return () => sizes.disconnect();
  }, []);
  return { box, ...scale };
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

export function YearLandscapeV1({
  peaks,
  summit,
  night,
  sky,
}: Readonly<{
  peaks: readonly LandscapePeakV1[];
  /** The year was approved: the sun is up and a flag stands on the last peak. */
  summit: boolean;
  /** Moon and stars in the sky (no approval yet, or not approved). */
  night: boolean;
  /** How far, in pixels, the sky goes on above the cover, behind the bar of disciplines. */
  sky: number;
}>) {
  const id = useId().replaceAll(':', '');
  const scene = useSceneScaleV1();
  const high = sky * scene.units;
  // What the cover shows, in its units: the poster's 400, and more land on each side when wide.
  const from = (W - scene.view) / 2;
  const to = from + scene.view;
  const ranges = rangesV1(from, to);
  // Stars and the high clouds repeat across a wide sky, one poster's width at a time.
  const tiles = Array.from(
    { length: Math.ceil(to / W) - Math.floor(from / W) },
    (_, index) => (Math.floor(from / W) + index) * W,
  );
  const tops = peaks.map((peak, index) => ({
    ...peak,
    x: PEAK_X_V1[index]!,
    y: heightOf(peak.percent ?? 8),
  }));
  const valley = (a: number, b: number) => Math.min(FOOT_V1 - 6, Math.max(a, b) + 34);
  const left = valley(tops[0]!.y, tops[1]!.y);
  const right = valley(tops[1]!.y, tops[2]!.y);
  const ridgePoints: PointV1[] = [
    ...(from < -10 ? [[from - 10, FOOT_V1 - 6] as const] : []),
    [-10, Math.min(FOOT_V1, tops[0]!.y + 46)],
    [tops[0]!.x, tops[0]!.y],
    [135, left],
    [tops[1]!.x, tops[1]!.y],
    [265, right],
    [tops[2]!.x, tops[2]!.y],
    [W + 10, Math.min(FOOT_V1, tops[2]!.y + 46)],
    ...(to > W + 10 ? [[to + 10, FOOT_V1 - 6] as const] : []),
  ];
  const ridge = smoothV1(ridgePoints);
  const front = closeV1(ridge, Math.min(-10, from - 10), Math.max(W + 10, to + 10));
  // Pines on the year's own ridge keep clear of the peaks, their labels and the valley's road.
  const ridgePines = pinesOnV1(
    ridgePoints,
    13,
    18,
    [0.36, 0.52],
    (x) => PEAK_X_V1.some((peak) => Math.abs(peak - x) < 30) || (x > 112 && x < 158),
  );
  // The road climbs the range in one S, upright where it leaves the result band and where it
  // reaches the pass between the first two mountains: cut by the ridge, it goes on out of sight.
  const x0 = from + scene.lane * scene.units;
  const at = (share: number) => H - share * (H - left - 4);
  // Two round bends, a quarter ellipse each: up and over to the right, then right and up again.
  const low = at(0.1);
  const across = (PASS_X_V1 - x0) / 2;
  const rise = (low - at(0.9)) / 2;
  const road = roadV1(
    [
      [x0, H + 10],
      ...Array.from({ length: 17 }, (_, index): PointV1 => {
        const turn = (index / 16) * Math.PI;
        const lift = Math.sin(turn) * rise;
        return [
          x0 + across * (1 - Math.cos(turn)),
          turn <= Math.PI / 2 ? low - lift : low - 2 * rise + lift,
        ];
      }),
      [PASS_X_V1, at(1)],
    ],
    ROAD_WIDTH_PX_V1 * scene.units,
    2.6,
  );
  const flag = summit ? tops[2]! : null;
  const pine = `#${id}pine`;
  // The drawing is a pile of sheets, all cut to the same view. Each part that moves is a sheet of
  // its own (the sun, each far range, the birds, the flag), so the device slides a picture it has
  // already painted; in one sheet, every frame of any motion painted the whole cover again. The
  // pine, the gradients and the cut-outs are defined once, in the first sheet, for all of them.
  const sheet = {
    viewBox: `${from} ${-high} ${scene.view} ${H + high}`,
    preserveAspectRatio: 'xMidYMax slice',
  } as const;
  const stars = night
    ? tiles.flatMap((shift) =>
        [...HIGH_STARS_V1.map((star) => ({ ...star, y: -high * star.share })), ...STARS_V1].map(
          (star) => ({ ...star, x: shift + star.x }),
        ),
      )
    : [];
  return (
    <div
      className="pa-year-scene"
      ref={scene.box}
      aria-hidden="true"
      style={{ '--pa-year-unit': `${1 / scene.units}px` } as CSSProperties}
    >
      <svg {...sheet}>
        <defs>
          <PineDefV1 id={id + 'pine'} />
          {/* Laid on the cover itself: above it, behind the bar, the sky keeps its top colour. */}
          <linearGradient
            id={id + 'sky'}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="0"
            y2={H}
          >
            {SKY_STOPS_V1.map((offset, index) => (
              <stop key={offset} offset={offset} className={'pa-year-scene-sky-' + index} />
            ))}
          </linearGradient>
          <linearGradient id={id + 'front'} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="pa-year-scene-front-top" />
            <stop offset="1" className="pa-year-scene-front-base" />
          </linearGradient>
          <linearGradient id={id + 'mist'} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" className="pa-year-scene-mist-edge" />
            <stop offset="0.55" className="pa-year-scene-mist" />
            <stop offset="1" className="pa-year-scene-mist-edge" />
          </linearGradient>
          {/* The light on each range's faces, strong at the summits and gone halfway down. */}
          {(
            [
              ['far', 50, 100],
              ['mid', 88, 140],
              [
                'front',
                Math.min(...tops.map((top) => top.y)),
                Math.min(...tops.map((top) => top.y)) + 46,
              ],
            ] as const
          ).map(([layer, top, bottom]) => (
            <linearGradient
              key={layer}
              id={id + layer + 'lit'}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1={top}
              x2="0"
              y2={bottom}
            >
              <stop offset="0" stopColor="white" stopOpacity="0.11" />
              <stop offset="1" stopColor="white" stopOpacity="0" />
            </linearGradient>
          ))}
          <radialGradient id={id + 'sun'}>
            <stop offset="0" className="pa-year-scene-sun-core" />
            <stop offset="1" className="pa-year-scene-sun-glow" />
          </radialGradient>
          <mask id={id + 'moon'}>
            <circle cx="132" cy="30" r="9" fill="white" />
            <circle cx="137" cy="26" r="8" fill="black" />
          </mask>
          <clipPath id={id + 'far'}>
            <path d={ranges.far} />
          </clipPath>
          <clipPath id={id + 'mid'}>
            <path d={ranges.mid} />
          </clipPath>
          <clipPath id={id + 'range'}>
            <path d={front} />
          </clipPath>
        </defs>
        <rect
          x={from - 10}
          y={-high - 10}
          width={scene.view + 20}
          height={H + high + 20}
          fill={`url(#${id}sky)`}
        />
        {/* A bank of clouds high up, behind the bar of disciplines and peeking around it. */}
        <path
          className="pa-year-scene-high-cloud"
          d={tiles
            .flatMap((shift) => [
              cloudV1(shift - 14, high * -0.02, 1.5),
              cloudV1(shift + 70, high * -0.48, 1.1),
              cloudV1(shift + 196, high * -0.1, 1.25),
              cloudV1(shift + 300, high * -0.56, 1.45),
              cloudV1(shift + 334, high * 0.02, 0.9),
            ])
            .join(' ')}
        />
      </svg>
      {night ? (
        <svg {...sheet}>
          {/* Three groups, each twinkling at its own pace: three motions, not one per star. */}
          {[0, 1, 2].map((pace) => (
            <g key={pace} className="pa-year-scene-stars">
              {stars
                .filter((_, index) => index % 3 === pace)
                .map((star) => (
                  <circle key={`${star.x}-${star.y}`} cx={star.x} cy={star.y} r={star.r} />
                ))}
            </g>
          ))}
          <circle className="pa-year-scene-moon" cx="132" cy="30" r="9" mask={`url(#${id}moon)`} />
        </svg>
      ) : (
        <svg {...sheet} className="pa-year-scene-flock">
          <path
            className="pa-year-scene-birds"
            d="M 112 30 q 3.5 -3.5 7 0 q 3.5 -3.5 7 0 M 132 20 q 3 -3 6 0 q 3 -3 6 0 M 146 34 q 2.5 -2.5 5 0 q 2.5 -2.5 5 0"
          />
        </svg>
      )}
      {/* At dawn the sun rises behind the farthest range, with clouds low on the horizon. */}
      {summit ? (
        <>
          <svg {...sheet} className="pa-year-scene-sunrise">
            <circle cx="265" cy="64" r="56" fill={`url(#${id}sun)`} />
            <circle className="pa-year-scene-sun" cx="265" cy="64" r="16" />
          </svg>
          <svg {...sheet}>
            <path
              className="pa-year-scene-cloud"
              d={`${cloudV1(150, 70, 1)} ${cloudV1(292, 76, 0.8)} ${cloudV1(20, 74, 0.65)}`}
            />
          </svg>
        </>
      ) : null}
      {/* The ranges, far to near, each a sheet that settles in when the cover opens. */}
      <svg {...sheet} className="pa-year-scene-layer pa-year-scene-layer--far">
        <path className="pa-year-scene-far" d={ranges.far} />
        <path d={ranges.farFaces} fill={`url(#${id}farlit)`} clipPath={`url(#${id}far)`} />
        <path className="pa-year-scene-snow" d={ranges.farSnow} clipPath={`url(#${id}far)`} />
        <PinesV1 trees={ranges.farPines} href={pine} className="pa-year-scene-far-pines" />
      </svg>
      <svg {...sheet} className="pa-year-scene-layer pa-year-scene-layer--mid">
        <path className="pa-year-scene-mid" d={ranges.mid} />
        <path d={ranges.midFaces} fill={`url(#${id}midlit)`} clipPath={`url(#${id}mid)`} />
        <PinesV1 trees={ranges.midPines} href={pine} className="pa-year-scene-mid-pines" />
      </svg>
      <svg {...sheet}>
        <rect x={from} y={FOOT_V1 - 78} width={scene.view} height="64" fill={`url(#${id}mist)`} />
        <path d={front} fill={`url(#${id}front)`} />
        <path d={facesV1(ridgePoints)} fill={`url(#${id}frontlit)`} clipPath={`url(#${id}range)`} />
        <SlopeV1 ridge={ridge} />
        {/* Clipped to the range: at the pass the ridge cuts the road, which goes on beyond it. */}
        <g clipPath={`url(#${id}range)`}>
          <path className="pa-year-scene-road" d={road.band} />
          <path className="pa-year-scene-lane" d={road.lane} />
        </g>
        <PinesV1 trees={ridgePines} href={pine} className="pa-year-scene-ridge-pines" />
        <path className="pa-year-scene-edge" d={ridge} />
        {tops.map((top) =>
          top.term === flag?.term ? null : (
            <circle key={top.term} className="pa-year-scene-peak" cx={top.x} cy={top.y} r="3.6" />
          ),
        )}
        {/* The near pines stand at the right edge of whatever the cover shows. */}
        <g transform={`translate(${to - W} 0)`}>
          <path
            className="pa-year-scene-shrub"
            d="M 338 214 C 340 204 350 200 356 204 C 360 196 372 196 376 203 C 382 197 394 199 398 206 L 404 214 Z"
          />
          <PinesV1 trees={NEAR_PINES_V1} href={pine} className="pa-year-scene-near-pines" />
        </g>
      </svg>
      {/* The flag and the peak it stands on: its waving paints this small sheet only. */}
      {flag ? (
        <svg {...sheet}>
          <g className="pa-year-scene-flag">
            <line x1={flag.x} x2={flag.x} y1={flag.y} y2={flag.y - POLE_V1} />
            <path
              className="pa-year-scene-pennant"
              d={`M ${flag.x} ${flag.y - POLE_V1} q 7 1 14 4.5 q -7 3.5 -14 4.5 Z`}
            />
          </g>
          <circle className="pa-year-scene-peak" cx={flag.x} cy={flag.y} r="3.6" />
        </svg>
      ) : null}
      {tops.map((top) => (
        <span
          key={top.term}
          className="pa-year-scene-label"
          data-brilliant={top.brilliant || undefined}
          style={
            {
              left: `${((top.x - from) / scene.view) * 100}%`,
              // Never above the cover's top edge: the label is as tall in a narrow cover.
              top: `max(${((top.y - (flag?.term === top.term ? POLE_V1 : 0)) / H) * 100}%, 2.4rem)`,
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
