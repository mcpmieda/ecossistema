/*
 * The end of the year's road, drawn in the same poster style as the cover: for an approved year the
 * road climbs to a snowy summit with the flag on top; otherwise it ends at a camp below the
 * mountain, a tent and its fire, where the climb starts again. Decoration of the last stop only:
 * every fact is already written in the cards above.
 */
const PINE_V1 =
  'M0 -40 L5 -29 L3 -29 L7.5 -18.5 L4.5 -18.5 L9 -6 L1.6 -6 L1.6 0 L-1.6 0 L-1.6 -6 L-9 -6 L-4.5 -18.5 L-7.5 -18.5 L-3 -29 L-5 -29 Z';
const PINES_V1 = [
  { x: 24, y: 104, scale: 0.62 },
  { x: 40, y: 108, scale: 0.85 },
  { x: 60, y: 105, scale: 0.5 },
  { x: 262, y: 106, scale: 0.7 },
  { x: 282, y: 109, scale: 0.95 },
  { x: 92, y: 70, scale: 0.3 },
  { x: 104, y: 68, scale: 0.26 },
  { x: 236, y: 64, scale: 0.28 },
];

export function YearFinishSceneV1({ summit }: Readonly<{ summit: boolean }>) {
  return (
    <div className="pa-year-finish-scene" aria-hidden="true">
      <svg viewBox="0 0 300 112" preserveAspectRatio="xMidYMax meet">
        <path
          className="pa-year-finish-back"
          d="M 0 112 L 0 72 C 40 58 80 54 128 64 C 170 72 200 46 240 50 C 268 53 288 60 300 62 L 300 112 Z"
        />
        <path
          className="pa-year-finish-mount"
          d={
            summit
              ? 'M 112 112 C 146 86 172 44 202 12 C 226 40 258 84 296 112 Z'
              : 'M 132 112 C 158 90 178 62 204 40 C 226 62 252 90 284 112 Z'
          }
        />
        <path
          className="pa-year-finish-snow"
          d={
            summit
              ? 'M 202 12 L 215 28 L 208 25 L 201 31 L 194 25 L 188 28 Z'
              : 'M 204 40 L 214 52 L 208 50 L 203 55 L 198 50 L 193 52 Z'
          }
        />
        <path
          className="pa-year-finish-front"
          d="M 0 112 L 0 92 C 50 84 110 100 170 96 C 222 92 262 100 300 96 L 300 112 Z"
        />
        {/* The road arrives from the left, as the page's road does. */}
        <path
          className="pa-year-finish-road"
          d={
            summit
              ? 'M -4 106 C 60 104 110 90 150 74 C 170 66 186 40 202 14'
              : 'M -4 106 C 60 104 120 100 186 98'
          }
        />
        <path
          className="pa-year-finish-lane"
          d={
            summit
              ? 'M -4 106 C 60 104 110 90 150 74 C 170 66 186 40 202 14'
              : 'M -4 106 C 60 104 120 100 186 98'
          }
        />
        {summit ? (
          <g className="pa-year-finish-flag">
            <line x1="202" x2="202" y1="12" y2="-6" />
            <path d="M 202 -6 l 14 4.5 l -14 4.5 Z" />
          </g>
        ) : (
          <g>
            <path className="pa-year-finish-tent" d="M 176 100 L 200 68 L 224 100 Z" />
            <path className="pa-year-finish-door" d="M 200 68 L 193 100 L 207 100 Z" />
            <path className="pa-year-finish-logs" d="M 232 101 L 246 97 M 232 97 L 246 101" />
            <path
              className="pa-year-finish-fire"
              d="M 239 97 C 234 93 236 87 240 84 C 240 88 244 89 243 93 C 245 92 245 90 245 89 C 248 92 246 96 243 97 Z"
            />
          </g>
        )}
        <g className="pa-year-finish-pines">
          {PINES_V1.map((pine) => (
            <path
              key={`${pine.x}-${pine.y}`}
              d={PINE_V1}
              transform={`translate(${pine.x} ${pine.y}) scale(${pine.scale})`}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
