import { useId, useLayoutEffect, useRef, useState } from 'react';
import { PineDefV1, PinesV1, roadV1, StoneV1, type PointV1, type TreeV1 } from './year-art-v1';

/*
 * The end of the year's road, drawn in the cover's poster style across the whole width: the road
 * leaves the last sign (where the page's road ends) and, for an approved year, zigzags up to the
 * snowy summit with the flag; otherwise it ends at a camp at the foot of the mountain, a tent and
 * its fire, where the climb starts again. Decoration of the last stop only: every fact is already
 * written in the cards above.
 */
const W = 340;
const H = 120;
/** Where the page's road meets the drawing: its lane, 22px in, at the sign's height. */
const LANE_PX_V1 = 22;
const ROAD_Y_V1 = 100;

function useUnitsV1() {
  const box = useRef<HTMLDivElement>(null);
  const [units, setUnits] = useState(W / 380);
  useLayoutEffect(() => {
    const element = box.current;
    if (!element || typeof ResizeObserver !== 'function') return;
    const measure = () => {
      if (element.clientWidth) setUnits(W / element.clientWidth);
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(element);
    return () => sizes.disconnect();
  }, []);
  return { box, units };
}

/** Behind the road: small on the far hills, a grove on the meadow's far edge. */
const BACK_PINES_V1: TreeV1[] = [
  { x: 96, y: 62, scale: 0.26 },
  { x: 106, y: 60, scale: 0.22 },
  { x: 146, y: 58, scale: 0.2 },
  { x: 66, y: 97, scale: 0.6 },
  { x: 82, y: 98, scale: 0.82 },
  { x: 98, y: 97, scale: 0.52 },
];
/** In front, on the right, where the road does not pass. */
const FRONT_PINES_V1: TreeV1[] = [
  { x: 310, y: 110, scale: 0.72 },
  { x: 324, y: 114, scale: 1.04 },
  { x: 338, y: 112, scale: 0.8 },
];
const GRASS_V1 = [120, 132, 176, 194, 214, 288, 298];

export function YearFinishSceneV1({ summit }: Readonly<{ summit: boolean }>) {
  const id = useId().replaceAll(':', '');
  const { box, units } = useUnitsV1();
  const x0 = LANE_PX_V1 * units;
  const waypoints: PointV1[] = summit
    ? [
        [x0, ROAD_Y_V1],
        [x0 + 40, ROAD_Y_V1 + 3],
        [150, 101],
        [204, 92],
        [236, 78],
        [214, 64],
        [238, 50],
        [228, 36],
        [246, 16],
      ]
    : [
        [x0, ROAD_Y_V1],
        [x0 + 40, ROAD_Y_V1 + 3],
        [150, 103],
        [208, 101],
        [226, 101],
      ];
  const road = roadV1(waypoints, 14 * units, summit ? 1.2 : 6);
  const peak: PointV1 = summit ? [248, 12] : [250, 36];
  const mountain = summit
    ? 'M 150 120 C 186 92 220 44 248 12 C 274 46 306 92 340 110 L 340 120 Z'
    : 'M 168 120 C 196 98 222 64 250 36 C 274 64 300 96 332 120 Z';
  const light = `M ${peak[0]} ${peak[1]} L ${summit ? 300 : 292} ${summit ? 78 : 92} L 340 120 L ${peak[0] + 6} 120 Z`;
  const [px, py] = peak;
  const snow = `M ${px} ${py - 0.5} L ${px + 12} ${py + 14} L ${px + 7} ${py + 12} L ${px + 3} ${py + 17} L ${px - 1} ${py + 12.5} L ${px - 5} ${py + 17} L ${px - 8} ${py + 12} L ${px - 13} ${py + 15} Z`;
  return (
    <div className="pa-year-finish-scene" ref={box} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <PineDefV1 id={id + 'pine'} />
          <clipPath id={id + 'mount'}>
            <path d={mountain} />
          </clipPath>
          <radialGradient id={id + 'glow'}>
            <stop offset="0" stopColor="#fbbf24" stopOpacity="0.55" />
            <stop offset="1" stopColor="#fbbf24" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path
          className="pa-year-finish-back"
          d="M 0 120 L 0 74 C 40 60 84 56 132 66 C 172 74 196 50 236 54 C 270 57 312 64 340 66 L 340 120 Z"
        />
        <path
          className="pa-year-finish-far"
          d="M 150 120 C 168 96 186 70 204 52 C 220 70 238 96 256 120 Z"
        />
        <path className="pa-year-finish-mount" d={mountain} />
        <path className="pa-year-finish-light" d={light} clipPath={`url(#${id}mount)`} />
        <path className="pa-year-finish-snow" d={snow} clipPath={`url(#${id}mount)`} />
        <path
          className="pa-year-finish-front"
          d="M 0 120 L 0 100 C 60 94 120 106 190 101 C 250 97 296 104 340 100 L 340 120 Z"
        />
        <PinesV1 trees={BACK_PINES_V1} href={`#${id}pine`} className="pa-year-finish-pines" />
        <path className="pa-year-finish-road" d={road.band} />
        <path className="pa-year-finish-lane" d={road.lane} />
        {road.stones.map((stone) => (
          <StoneV1 key={`${stone.x.toFixed(0)}-${stone.y.toFixed(0)}`} {...stone} />
        ))}
        <path
          className="pa-year-finish-grass"
          d={GRASS_V1.map((x) => `M ${x} 112 l -2 -4 M ${x} 112 l 0 -5 M ${x} 112 l 2.2 -3.6`).join(
            ' ',
          )}
        />
        {summit ? (
          <g className="pa-year-finish-flag">
            <line x1={px} x2={px} y1={py} y2={py - 16} />
            <path d={`M ${px} ${py - 16} q 7 1 14 4.5 q -7 3.5 -14 4.5 Z`} />
          </g>
        ) : (
          <g>
            {/* The tent: a lit side, a side in the shade, the door, its poles and guy lines. */}
            <path className="pa-year-finish-guy" d="M 230 76 L 214 102 M 254 76 L 272 102" />
            <path className="pa-year-finish-tent" d="M 218 102 L 242 72 L 268 102 Z" />
            <path className="pa-year-finish-tent-shade" d="M 218 102 L 242 72 L 238 102 Z" />
            <path className="pa-year-finish-door" d="M 242 72 L 236 102 L 249 102 Z" />
            <path className="pa-year-finish-pole" d="M 242 72 L 242 68" />
            {/* The fire: its glow, logs crossed, two flames and the stones round it. */}
            <circle cx="290" cy="98" r="18" fill={`url(#${id}glow)`} />
            <path className="pa-year-finish-logs" d="M 282 103 L 298 98 M 282 98 L 298 103" />
            <path
              className="pa-year-finish-fire"
              d="M 290 100 C 284 96 286 89 290 85 C 290 89 295 90 294 95 C 296 94 296 92 296 91 C 299 94 297 99 293 100 Z"
            />
            <path
              className="pa-year-finish-flame"
              d="M 290 100 C 288 98 288 95 290 93 C 290 95 292 96 292 98 Z"
            />
            <StoneV1 x={280} y={104} r={2.4} />
            <StoneV1 x={300} y={104} r={2.2} />
          </g>
        )}
        <PinesV1 trees={FRONT_PINES_V1} href={`#${id}pine`} className="pa-year-finish-pines" />
      </svg>
    </div>
  );
}
