import { useId } from 'react';
import { PineDefV1, PinesV1, seededV1, smoothV1, type PointV1, type TreeV1 } from './year-art-v1';
import './final-result-scene-v1.css';

/*
 * The approved year's card: dawn over the summit, in the poster style of a discipline's Nota final.
 * On opening the sun rises behind the ranges, the trail draws itself up the mountain and the flag
 * goes up its pole. How the year was won shows on the summit: one flag (approved, directly or as a
 * special student), the climber beside it after a steeper trail (approved by the recovery), three
 * flags together (approved by the Council). Decoration only: the card's words say it all.
 *
 * Drawn on 400 × 200 units, held to the card's bottom right; the ranges and the sky run on far to
 * the left, so a wide card shows more land instead of a larger drawing.
 */
export type ApprovalKindV1 = 'direct' | 'recovery' | 'council';

const W = 400;
const H = 200;
const LEFT = -1200;
const PEAK: PointV1 = [318, 52];

function rangeV1(seed: number, low: number, high: number, step: number): PointV1[] {
  const next = seededV1(seed);
  const points: PointV1[] = [];
  for (let x = LEFT; x <= W + step; x += step) points.push([x, low + next() * (high - low)]);
  return points;
}
const close = (line: string) => `${line} L ${W + 40} ${H + 20} L ${LEFT} ${H + 20} Z`;
/** The far range: low hills, and a few snowy peaks behind the summit's left shoulder. */
const FAR_POINTS_V1: PointV1[] = [
  ...rangeV1(5, 104, 126, 46).filter(([x]) => x < 120),
  [140, 96],
  [176, 82],
  [204, 98],
  [232, 76],
  [262, 104],
  [300, 112],
  [360, 100],
  [W + 40, 110],
];
const FAR_V1 = close(smoothV1(FAR_POINTS_V1));
const FAR_SNOW_V1 = (
  [
    [176, 82],
    [232, 76],
  ] as const
)
  .map(
    ([x, y]) =>
      `M ${x} ${y - 0.5} L ${x + 8} ${y + 6} L ${x + 4} ${y + 5} L ${x + 1} ${y + 8} L ${x - 2} ${y + 5.5} L ${x - 5} ${y + 8} L ${x - 7} ${y + 5} Z`,
  )
  .join(' ');
/** Where the sun comes up: behind the summit's right shoulder. */
const SUN_V1: PointV1 = [360, 84];
/**
 * Light fanning out from the sun across the whole sky, out past the card's edges: evenly all round
 * (the ones below the horizon stay behind the land), so they can turn slowly without a gap.
 */
const RAYS_V1 = Array.from({ length: 18 }, (_, index) => index * 20)
  .map((deg) => {
    const a = (deg * Math.PI) / 180;
    const b = ((deg + 5) * Math.PI) / 180;
    const [x, y] = SUN_V1;
    // Long enough to leave the card at any width: no ray ends in the middle of the sky.
    const r = 1800;
    return `M ${x} ${y} L ${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)} L ${(x + Math.cos(b) * r).toFixed(1)} ${(y + Math.sin(b) * r).toFixed(1)} Z`;
  })
  .join(' ');
const MID_V1 = close(smoothV1(rangeV1(17, 128, 150, 40)));
/** The summit: a long ridge from the left that climbs to the peak and falls away to the right. */
const MOUNT_V1 = `M ${LEFT} 172 L 150 170 C 200 160 232 118 262 96 C 284 80 300 64 ${PEAK[0]} ${PEAK[1]} C 336 66 356 92 ${W + 40} 128 L ${W + 40} ${H + 20} L ${LEFT} ${H + 20} Z`;
/** The summit's face to the sun, from the peak down to its foot. */
const MOUNT_LIGHT_V1 = `M ${PEAK[0]} ${PEAK[1]} C 336 66 356 92 ${W + 40} 128 L ${W + 40} ${H + 20} L 330 ${H + 20} C 326 150 322 100 ${PEAK[0]} ${PEAK[1]} Z`;
const SNOW_V1 = `M ${PEAK[0]} ${PEAK[1] - 1} L 333 64 L 326 62 L 322 70 L 316 64 L 310 71 L 305 65 L 297 68 Z`;
const GROUND_V1 = `M ${LEFT} 190 L 0 186 C 70 178 140 184 210 182 C 270 180 330 186 ${W + 40} 180 L ${W + 40} ${H + 20} L ${LEFT} ${H + 20} Z`;

/** The trail up the summit: a few wide switchbacks, more of them on the recovery's steeper way. */
function trailV1(kind: ApprovalKindV1): string {
  const bends: PointV1[] =
    kind === 'recovery'
      ? [
          [214, 184],
          [262, 166],
          [238, 150],
          [286, 132],
          [262, 118],
          [300, 102],
          [284, 88],
          [312, 74],
          [PEAK[0] - 2, PEAK[1] + 4],
        ]
      : [
          [214, 184],
          [268, 164],
          [246, 140],
          [294, 116],
          [278, 94],
          [PEAK[0] - 2, PEAK[1] + 4],
        ];
  return smoothV1(bends);
}

const MID_PINES_V1: TreeV1[] = (() => {
  const next = seededV1(31);
  return Array.from({ length: 22 }, () => ({
    x: Math.round(-260 + next() * 560),
    y: 140 + next() * 10,
    scale: 0.2 + next() * 0.14,
  })).sort((a, b) => a.y - b.y);
})();
const NEAR_PINES_V1: TreeV1[] = [
  { x: 372, y: 196, scale: 0.9 },
  { x: 392, y: 202, scale: 1.25 },
  { x: 356, y: 200, scale: 0.62 },
  { x: 150, y: 190, scale: 0.5 },
  { x: 162, y: 192, scale: 0.68 },
];
/** Clouds low on the horizon and high on the right, clear of the card's words. */
const CLOUDS_V1 = [
  [252, 30, 0.75],
  [372, 46, 0.6],
  [96, 112, 0.9],
  [-160, 104, 1.2],
] as const;
const cloudV1 = (x: number, y: number, s: number) =>
  `M ${x} ${y} h ${38 * s} a ${7 * s} ${7 * s} 0 0 0 ${-6 * s} ${-9 * s} a ${10 * s} ${10 * s} 0 0 0 ${-17 * s} ${-5 * s} a ${8 * s} ${8 * s} 0 0 0 ${-13 * s} ${6 * s} a ${5 * s} ${5 * s} 0 0 0 ${-2 * s} ${8 * s} Z`;

/** A flag on its pole, standing at (x, y); it goes up the pole when the card opens. */
function FlagV1({
  x,
  y,
  tall,
  tone,
  delay,
}: Readonly<{ x: number; y: number; tall: number; tone: string; delay: number }>) {
  return (
    <g className="pa-approval-flag" style={{ animationDelay: `${delay}s` }}>
      <line className="pa-approval-pole" x1={x} x2={x} y1={y} y2={y - tall} />
      <g className="pa-approval-pennant" style={{ animationDelay: `${delay}s, ${delay + 0.5}s` }}>
        <path
          className={'pa-approval-pennant-' + tone}
          d={`M ${x} ${y - tall} q 8 1.4 16 5.2 q -8 3.8 -16 5.2 Z`}
        />
      </g>
    </g>
  );
}

export function ApprovalSceneV1({ kind }: Readonly<{ kind: ApprovalKindV1 }>) {
  const id = useId().replaceAll(':', '');
  const [px, py] = PEAK;
  const trail = trailV1(kind);
  return (
    <svg
      className="pa-approval-scene"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMaxYMax meet"
      aria-hidden="true"
    >
      <defs>
        <PineDefV1 id={id + 'pine'} />
        <linearGradient
          id={id + 'sky'}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="-120"
          x2="0"
          y2={H}
        >
          <stop offset="0" className="pa-approval-sky-0" />
          <stop offset="0.5" className="pa-approval-sky-1" />
          <stop offset="0.8" className="pa-approval-sky-2" />
          <stop offset="1" className="pa-approval-sky-3" />
        </linearGradient>
        <radialGradient id={id + 'glow'}>
          <stop offset="0" className="pa-approval-glow-core" />
          <stop offset="0.45" className="pa-approval-glow-mid" />
          <stop offset="1" className="pa-approval-glow-edge" />
        </radialGradient>
        <linearGradient id={id + 'lit'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.2" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        {/* The text side stays deep enough for white words over the land. */}
        <linearGradient
          id={id + 'shade'}
          gradientUnits="userSpaceOnUse"
          x1="-60"
          y1="0"
          x2="260"
          y2="0"
        >
          <stop offset="0" stopColor="#0b2340" stopOpacity="0.55" />
          <stop offset="1" stopColor="#0b2340" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={LEFT} y="-400" width={W - LEFT + 40} height={H + 420} fill={`url(#${id}sky)`} />
      <g className="pa-approval-sunrise">
        {/* The rays turn slowly round the sun (the turn is the inner group's, about its origin). */}
        <g transform={`translate(${SUN_V1[0]} ${SUN_V1[1]})`}>
          <g className="pa-approval-rays-turn">
            <path
              className="pa-approval-rays"
              d={RAYS_V1}
              transform={`translate(${-SUN_V1[0]} ${-SUN_V1[1]})`}
            />
          </g>
        </g>
        <circle cx={SUN_V1[0]} cy={SUN_V1[1]} r="130" fill={`url(#${id}glow)`} />
        <circle className="pa-approval-sun" cx={SUN_V1[0]} cy={SUN_V1[1]} r="17" />
      </g>
      <path
        className="pa-approval-cloud"
        d={CLOUDS_V1.map(([x, y, s]) => cloudV1(x, y, s)).join(' ')}
      />
      <path
        className="pa-approval-birds"
        d="M 360 22 q 3.5 -3.5 7 0 q 3.5 -3.5 7 0 M 378 14 q 3 -3 6 0 q 3 -3 6 0 M 384 28 q 2.5 -2.5 5 0 q 2.5 -2.5 5 0"
      />
      <g className="pa-approval-layer pa-approval-layer--far">
        <path className="pa-approval-far" d={FAR_V1} />
        <path className="pa-approval-far-snow" d={FAR_SNOW_V1} />
      </g>
      <rect x={LEFT} y="118" width={W - LEFT + 40} height="40" className="pa-approval-mist" />
      <g className="pa-approval-layer pa-approval-layer--mid">
        <path className="pa-approval-mid" d={MID_V1} />
        <PinesV1 trees={MID_PINES_V1} href={`#${id}pine`} className="pa-approval-mid-pines" />
      </g>
      <g className="pa-approval-layer pa-approval-layer--front">
        <path className="pa-approval-mount" d={MOUNT_V1} />
        <path d={MOUNT_LIGHT_V1} fill={`url(#${id}lit)`} />
        <path className="pa-approval-snow" d={SNOW_V1} />
        <path className="pa-approval-trail" d={trail} pathLength={1} />
        <path className="pa-approval-trail-lane" d={trail} />
        {kind === 'council' ? (
          <>
            <FlagV1 x={px - 19} y={py + 16} tall={17} tone="green" delay={1.9} />
            <FlagV1 x={px + 18} y={py + 15} tall={16} tone="blue" delay={2.1} />
            <FlagV1 x={px} y={py} tall={24} tone="gold" delay={1.7} />
          </>
        ) : (
          <FlagV1 x={px} y={py} tall={24} tone="gold" delay={1.7} />
        )}
        {kind === 'recovery' ? (
          // The climber who made it, arms up beside the flag.
          <g className="pa-approval-climber">
            <circle cx={px + 13} cy={py - 1} r="3" />
            <path
              d={`M ${px + 13} ${py + 2} l 0 9 M ${px + 13} ${py + 4} l -5 -6 M ${px + 13} ${py + 4} l 5 -6 M ${px + 13} ${py + 11} l -3.4 7 M ${px + 13} ${py + 11} l 3.4 7`}
            />
          </g>
        ) : null}
        <path className="pa-approval-ground" d={GROUND_V1} />
        <PinesV1 trees={NEAR_PINES_V1} href={`#${id}pine`} className="pa-approval-near-pines" />
      </g>
      <rect x={LEFT} y="-400" width={260 - LEFT} height={H + 420} fill={`url(#${id}shade)`} />
    </svg>
  );
}
