import { useId, useLayoutEffect, useRef, useState } from 'react';
import {
  PineDefV1,
  PinesV1,
  roadLanePxV1,
  roadV1,
  StoneV1,
  type PointV1,
  type TreeV1,
} from './year-art-v1';

/*
 * The end of the year's road, drawn in the cover's poster style across the whole width: the road
 * leaves the last sign (where the page's road ends) and, for an approved year, zigzags up to the
 * snowy summit with the flag; otherwise it ends at a camp at the foot of the mountain, a tent and
 * its fire, where the climb starts again. Decoration of the last stop only: every fact is already
 * written in the cards above.
 */
const W = 340;
const H = 120;
/** The height where the page's road meets the drawing, at the sign. */
const ROAD_Y_V1 = 100;

/** The last drawing measured: the next discipline's is as large, so it starts from it. */
let lastScaleV1 = { units: W / 380, lane: 28.4, view: W };
function useUnitsV1() {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(lastScaleV1);
  useLayoutEffect(() => {
    const element = box.current;
    if (!element || typeof ResizeObserver !== 'function') return;
    // As tall as the width asks up to a limit; past it (a wide screen) the drawing keeps its size
    // and shows more meadow to each side.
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
  const { box, units, lane, view } = useUnitsV1();
  const from = (W - view) / 2;
  const to = from + view;
  const x0 = from + lane * units;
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
      <svg viewBox={`${from} 0 ${view} ${H}`} preserveAspectRatio="xMidYMax slice">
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
          d={`M ${from} 120 L ${from} 70 C ${from / 2} 60 ${from / 4} 80 0 74 C 40 60 84 56 132 66 C 172 74 196 50 236 54 C 270 57 312 64 340 66 C ${340 + (to - 340) / 3} 70 ${340 + ((to - 340) * 2) / 3} 56 ${to} 62 L ${to} 120 Z`}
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
          d={`M ${from} 120 L ${from} 100 L 0 100 C 60 94 120 106 190 101 C 250 97 296 104 340 100 L ${to} 100 L ${to} 120 Z`}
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
      {/* The meadow goes on down to the foot of the page, under the menu (the sheet cuts it there):
          tufts of grass, a few stones, and flowers when the year was won. */}
      <svg className="pa-year-finish-meadow">
        <defs>
          <pattern id={id + 'meadow'} width="72" height="46" patternUnits="userSpaceOnUse">
            <path
              className="pa-year-finish-grass"
              d="M 14 32 l -2.4 -6 M 14 32 v -7 M 14 32 l 2.6 -5.6 M 50 14 l -2 -5 M 50 14 v -6 M 50 14 l 2.2 -4.6 M 62 40 l -1.6 -4 M 62 40 l 1.8 -3.8"
            />
            <ellipse className="pa-year-finish-pebble" cx="33" cy="40" rx="2.6" ry="1.5" />
            {summit ? (
              <>
                <circle className="pa-year-finish-bloom" cx="28" cy="10" r="1.4" />
                <circle className="pa-year-finish-bloom" cx="68" cy="26" r="1.1" />
              </>
            ) : null}
          </pattern>
          {/* A second, larger tile over the first, so the meadow never reads as a grid. */}
          <pattern id={id + 'meadow-wide'} width="118" height="74" patternUnits="userSpaceOnUse">
            <path
              className="pa-year-finish-grass"
              d="M 92 58 l -2.8 -7 M 92 58 v -8 M 92 58 l 3 -6.4 M 24 64 l -1.8 -4.4 M 24 64 l 2 -4"
            />
            <ellipse className="pa-year-finish-pebble" cx="80" cy="22" rx="3.4" ry="1.9" />
            {summit ? <circle className="pa-year-finish-bloom" cx="106" cy="40" r="1.3" /> : null}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id}meadow)`} />
        <rect width="100%" height="100%" fill={`url(#${id}meadow-wide)`} />
      </svg>
    </div>
  );
}
