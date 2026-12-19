import './phone-room-v1.css';
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Chip } from '@heroui/react';
import type { CouncilLiveSeatV1 } from '../../../shared/gradebook-contracts/council/council-live-v1';
import { SCHOOL_TIME_ZONE_V1 } from '../../../shared/school-time-zone-v1';
import { SCHOOL_CREST_V1 } from '../../shared/brand/school-coin-v1';

/*
 * The waiting room drawn: the coordinator at the desk with the notebook and the projector, the
 * Conselho's screen on the whiteboard and everyone in the room on the chairs, each with a first
 * name over the head. Whoever arrives comes in through the door and walks to a chair, and walks to
 * another when they press it on their phone. Plain SVG
 * and CSS (no images but the school's seal); the slow decorations change in steps, so a phone
 * repaints little, and everything stays still for whoever asks the system for less motion. The
 * Centro shows the same room on its full screen while people join.
 */

/** The school's seal with a clear background: a file of the page, kept by the phone a week. */

type PersonV1 = CouncilLiveSeatV1['people'][number];

// Three rows facing the coordinator, smaller at the back.
const ROWS_V1 = [
  { y: 218, scale: 0.92, count: 8, from: 30, to: 330 },
  { y: 286, scale: 1.12, count: 7, from: 36, to: 324 },
  { y: 370, scale: 1.34, count: 7, from: 30, to: 330 },
];
const SEATS_V1 = ROWS_V1.flatMap((row, r) =>
  Array.from({ length: row.count }, (_, i) => ({
    id: `${r}-${i}`,
    x: row.from + ((row.to - row.from) * i) / (row.count - 1),
    y: row.y,
    s: row.scale,
    row: r,
    // How wide a name tag's text can be before the tag reaches the next chair's.
    room: (row.to - row.from) / (row.count - 1) / row.scale - 10,
  })),
);
const seatOf = (slot: number) => {
  const seat = SEATS_V1[slot];
  if (!seat) throw new RangeError(`No chair ${slot}`);
  return seat;
};
const HAIR_V1 = [
  '#2b2118',
  '#5b3a24',
  '#1c1c1c',
  '#8a5a2b',
  '#b9b2a6',
  '#3d2a1e',
  '#a8442a',
  '#141414',
];
const SKIN_V1 = ['#f1c7a3', '#e0ac86', '#c98b62', '#8d5a3b', '#f3d2b8', '#b87a52'];
const SHIRT_V1 = [
  '#5b8def',
  '#f59e0b',
  '#10b981',
  '#ef6f6c',
  '#8b5cf6',
  '#14b8a6',
  '#f472b6',
  '#64748b',
  '#eab308',
];
const PANTS_V1 = ['#334155', '#3b4a6b', '#4b3b2b', '#1f2937'];
/** Short hair only, so no figure reads as a man or a woman. */
const STYLES_V1 = ['short', 'curly', 'buzz', 'swept', 'wavy'] as const;
const DOOR_V1 = { x: 36, y: 142, s: 0.8 };
/** From the door to a chair. */
const WALK_MS_V1 = 2800;
/** From one chair to another: longer the further it is, up to this. */
const MOVE_MS_V1 = 2400;
/** A new arrival leaves the door this long after the one before. */
const GAP_MS_V1 = 450;
/** More than this many waiting at the door sit down at once instead of parading in. */
const QUEUE_V1 = 6;

const stillV1 = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** A person's figure from the look the room gave them, the same on every screen. */
const lookOf = (look: number) => ({
  hair: HAIR_V1[(look * 3) % HAIR_V1.length],
  skin: SKIN_V1[(look * 5) % SKIN_V1.length],
  shirt: SHIRT_V1[look % SHIRT_V1.length],
  pants: PANTS_V1[look % PANTS_V1.length],
  style: STYLES_V1[look % STYLES_V1.length],
  stripes: look % 3 === 1,
});

function HeadV1({ look }: { readonly look: number }) {
  const { hair, skin, style } = lookOf(look);
  return (
    <>
      <rect x="-3.2" y="2" width="6.4" height="6" rx="2" fill={skin} />
      <ellipse cx="-9.6" cy="-1" rx="2.1" ry="3.1" fill={skin} />
      <ellipse cx="9.6" cy="-1" rx="2.1" ry="3.1" fill={skin} />
      {style === 'buzz' ? (
        <>
          <circle cy="-2" r="9.5" fill={skin} />
          <circle cy="-2" r="9.5" fill={hair} opacity=".72" />
        </>
      ) : (
        <circle cy="-2" r="9.5" fill={hair} />
      )}
      {style === 'curly' &&
        [-7, -3.5, 0, 3.5, 7].map((x) => (
          <circle key={x} cx={x} cy={-9.5 + Math.abs(x) / 2.2} r="3.4" fill={hair} />
        ))}
      {style === 'swept' && <path d="M-6 -10 Q2 -16 9 -7 Q3 -10 -6 -10 Z" fill={hair} />}
      {style === 'wavy' && (
        <path d="M-8 4 q2 2.5 4 0 q2 2.5 4 0 q2 2.5 4 0 q2 2.5 4 0 V2 H-8 Z" fill={hair} />
      )}
      <path d="M-6.5 -8 Q0 -12.5 6.5 -8" className="ph-room__shine" />
    </>
  );
}

function TorsoV1({ look }: { readonly look: number }) {
  const { shirt, stripes } = lookOf(look);
  return (
    <>
      <path d="M-15 24 C-15 9 -9 6 0 6 C9 6 15 9 15 24 Z" fill={shirt} />
      <path d="M0 6 C9 6 15 9 15 24 H7 C8 16 6 9 0 6 Z" className="ph-room__shade" />
      <path d="M-6 7.2 Q0 10.5 6 7.2" className="ph-room__collar" />
      <path d="M-10 11 Q-11 17 -10.5 23 M10 11 Q11 17 10.5 23" className="ph-room__seam" />
      {stripes ? <path d="M-15 17 H15 M-15 20.5 H15" className="ph-room__stripes" /> : null}
    </>
  );
}

/** A person's drawn figure from the shoulders up, the same one the room draws for them: beside
 * their name in a list, or as their picture on their phone. */
export function PersonFaceV1({ look }: { readonly look: number }) {
  return (
    <svg viewBox="-16 -14 32 34" aria-hidden="true">
      <TorsoV1 look={look} />
      <HeadV1 look={look} />
    </svg>
  );
}

/** A chair from behind, empty or with someone on it: the legs, the seat, and the back on its two
 * posts. */
function ChairV1() {
  return (
    <g className="ph-room__chair">
      <path
        d="M-11 28 L-13 37 M11 28 L13 37 M-9 20 V28 M9 20 V28"
        className="ph-room__chair-frame"
      />
      <rect x="-14" y="26" width="28" height="4.5" rx="2.2" />
      <rect x="-14" y="13.5" width="28" height="9.5" rx="3.8" />
      <rect x="-10.5" y="15.3" width="21" height="1.8" rx="1" className="ph-room__chair-shine" />
    </g>
  );
}

/** About how wide a letter of a tag is (7px Geist): wide, narrow, capital or any other. */
const widthOfV1 = (char: string) => {
  if (/[MWmw]/u.test(char)) return 6;
  if (/[fijlrtI.,' ]/u.test(char)) return 2.2;
  return char === char.toLowerCase() ? 3.9 : 4.8;
};
const textWidthV1 = (text: string) => [...text].reduce((sum, char) => sum + widthOfV1(char), 0);
/** As much of the name as the row leaves, so a tag never reaches the next chair's. */
function shortV1(name: string, room: number) {
  if (textWidthV1(name) <= room) return name;
  let cut = '';
  for (const char of name) {
    if (textWidthV1(`${cut}${char}…`) > room) break;
    cut += char;
  }
  return `${cut}…`;
}

function TagV1({
  name: full,
  room,
  me,
}: {
  readonly name: string;
  readonly room: number;
  readonly me: boolean;
}) {
  const name = me ? full : shortV1(full, room);
  // "Você" is bigger and bolder.
  const width = me ? textWidthV1(name) * 1.4 + 14 : textWidthV1(name) + 10;
  return (
    <g
      transform="translate(0 -22)"
      className={me ? 'ph-room__tag ph-room__tag--me' : 'ph-room__tag'}
    >
      <rect x={-width / 2} y={me ? -9 : -7} width={width} height={me ? 16 : 12} rx={me ? 8 : 6} />
      <text y={me ? 3 : 1.6} textAnchor="middle">
        {name}
      </text>
    </g>
  );
}

function SeatedV1({
  slot,
  look,
  name,
  sat,
  me,
}: {
  readonly slot: number;
  readonly look: number;
  readonly name: string;
  readonly sat: boolean;
  readonly me: boolean;
}) {
  const seat = seatOf(slot);
  return (
    <g transform={`translate(${seat.x} ${seat.y}) scale(${seat.s})`}>
      <g className={sat ? 'ph-room__sit' : undefined}>
        {me ? <circle cy="8" r="22" className="ph-room__me" /> : null}
        <TorsoV1 look={look} />
        <g className="ph-room__look" style={{ animationDelay: `${(slot * 1.37) % 9}s` }}>
          <HeadV1 look={look} />
        </g>
      </g>
      <ChairV1 />
      {me || name ? <TagV1 name={me ? 'Você' : name} room={seat.room} me={me} /> : null}
    </g>
  );
}

/** How long a walk takes. */
function walkMsV1(from: number | null, to: number) {
  if (from === null) return WALK_MS_V1;
  const [a, b] = [seatOf(from), seatOf(to)];
  return Math.min(MOVE_MS_V1, 700 + Math.hypot(a.x - b.x, a.y - b.y) * 9);
}

/** From the door, or from another chair (`from`), across to the chair, the name going along. */
function WalkerV1({
  from,
  slot,
  look,
  name,
  me,
}: {
  readonly from: number | null;
  readonly slot: number;
  readonly look: number;
  readonly name: string;
  readonly me: boolean;
}) {
  const seat = seatOf(slot);
  const { pants, shirt } = lookOf(look);
  const start = from === null ? DOOR_V1 : seatOf(from);
  const style = {
    '--x0': `${start.x}px`,
    '--y0': `${start.y}px`,
    // Out of the door, or up from the chair to the way behind its row.
    '--ya': `${from === null ? start.y + 14 : start.y - 18 * start.s}px`,
    '--s0': start.s,
    '--o0': from === null ? 0 : 1,
    '--yb': `${seat.y - 18 * seat.s}px`,
    '--x1': `${seat.x}px`,
    '--y1': `${seat.y}px`,
    '--s1': seat.s,
    animationDuration: `${walkMsV1(from, slot)}ms`,
  } as CSSProperties;
  return (
    <g className="ph-room__walker" style={style}>
      <g className="ph-room__stride">
        {[-1, 1].map((side) => (
          <g key={side} className={side < 0 ? 'ph-room__leg' : 'ph-room__leg ph-room__leg--late'}>
            <rect x={side < 0 ? -8 : 2} y="22" width="6" height="14" rx="2.5" fill={pants} />
            <ellipse cx={side * 5} cy="36" rx="3.8" ry="2.2" className="ph-room__shoe" />
          </g>
        ))}
        <rect x="-12" y="21" width="24" height="3" rx="1.2" className="ph-room__belt" />
        <TorsoV1 look={look} />
        <rect
          x="-18"
          y="10"
          width="5"
          height="13"
          rx="2.5"
          fill={shirt}
          className="ph-room__leg ph-room__leg--late"
        />
        <rect x="13" y="10" width="5" height="13" rx="2.5" fill={shirt} className="ph-room__leg" />
        <HeadV1 look={look} />
      </g>
      <TagV1 name={me ? 'Você' : name} room={seat.room} me={me} />
    </g>
  );
}

function SparkleV1({ slot }: { readonly slot: number }) {
  const seat = seatOf(slot);
  return (
    <g transform={`translate(${seat.x} ${seat.y - 16 * seat.s}) scale(${seat.s})`}>
      <g className="ph-room__sparkle">
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <path key={angle} d="M0 -14 L1.6 -10 L0 -6 L-1.6 -10 Z" transform={`rotate(${angle})`} />
        ))}
      </g>
    </g>
  );
}

/** Each slide of the projection stays this long, and the four make one turn. */
const SLIDE_S_V1 = 6;
const SLIDES_V1 = 4;
/** Where slide `i` (and what moves on it) starts its turn, so the first shows from the start. */
const slideDelayV1 = (i: number) => ({
  animationDelay: `${i * SLIDE_S_V1 - SLIDE_S_V1 * SLIDES_V1}s`,
});

/** The projected image: the opening with the seal, a student's card, the votes coming in and the
 * result, in turn, with a dot for each under them. */
function ProjectionV1({ year, uid }: { readonly year: number | null; readonly uid: string }) {
  const today = new Date().toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    timeZone: SCHOOL_TIME_ZONE_V1,
  });
  const votes = (x: number) =>
    [42, 53, 64].flatMap((cy) =>
      [x + 7, x + 21].map((cx) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="4" />),
    );
  return (
    <>
      <g className="ph-room__slide" style={slideDelayV1(0)}>
        <circle cx="92" cy="25" r="24" fill={`url(#ph-halo-${uid})`} className="ph-room__halo" />
        <image href={SCHOOL_CREST_V1} x="74" y="7" width="36" height="36" />
        <text x="92" y="57" textAnchor="middle" className="ph-room__title">
          {year ? `Conselho de Classe ${year}` : 'Conselho de Classe'}
        </text>
        <text x="92" y="70" textAnchor="middle" className="ph-room__subtitle">
          {today}
        </text>
      </g>
      <g className="ph-room__slide" style={slideDelayV1(1)}>
        <rect x="46" y="13" width="92" height="64" rx="4" className="ph-room__card" />
        <circle cx="62" cy="30" r="9" fill="#dbeafe" />
        <circle cx="62" cy="28" r="3.4" fill="#6366f1" />
        <path d="M55.5 37 Q62 30.5 68.5 37 Z" fill="#6366f1" />
        <rect x="76" y="24" width="46" height="5" rx="2.5" fill="#334155" />
        <rect x="76" y="33" width="30" height="4" rx="2" fill="#94a3b8" />
        {(['#22c55e', '#f59e0b', '#22c55e'] as const).map((fill, row) => (
          <g key={row} transform={`translate(0 ${46 + row * 9})`}>
            <rect x="54" width="38" height="4" rx="2" fill="#cbd5e1" />
            <rect x="110" y="-1" width="20" height="6" rx="3" fill={fill} />
          </g>
        ))}
      </g>
      <g className="ph-room__slide" style={slideDelayV1(2)}>
        <rect x="48" y="16" width="40" height="60" rx="4" fill="#dcfce7" />
        <rect x="96" y="16" width="40" height="60" rx="4" fill="#fee2e2" />
        <path d="M63 25.5 L66.5 29 L73 22.5" className="ph-room__mark ph-room__mark--yes" />
        <path
          d="M112 22.5 L118 28.5 M118 22.5 L112 28.5"
          className="ph-room__mark ph-room__mark--no"
        />
        <g fill="#22c55e">{votes(48)}</g>
        <g fill="#ef4444">{votes(96)}</g>
        {/* Covers over the votes go up a row at a time: they come in from the bottom. */}
        <rect
          x="50"
          y="36"
          width="36"
          height="34"
          fill="#dcfce7"
          className="ph-room__tally"
          style={slideDelayV1(2)}
        />
        <rect
          x="98"
          y="36"
          width="36"
          height="34"
          fill="#fee2e2"
          className="ph-room__tally ph-room__tally--few"
          style={slideDelayV1(2)}
        />
      </g>
      <g className="ph-room__slide" style={slideDelayV1(3)}>
        <circle cx="92" cy="44" r="21" fill="#22c55e" />
        <circle cx="92" cy="44" r="26" className="ph-room__ring" />
        <path
          d="M82 44.5 L89 51.5 L103 37.5"
          pathLength={1}
          className="ph-room__check"
          style={slideDelayV1(3)}
        />
        {(
          [
            [58, 26],
            [128, 30],
            [62, 66],
            [124, 64],
          ] as const
        ).map(([cx, cy]) => (
          <path
            key={cx}
            d={`M${cx} ${cy - 4} L${cx + 1.2} ${cy - 1.2} L${cx + 4} ${cy} L${cx + 1.2} ${cy + 1.2} L${cx} ${cy + 4} L${cx - 1.2} ${cy + 1.2} L${cx - 4} ${cy} L${cx - 1.2} ${cy - 1.2} Z`}
            fill="#fde047"
          />
        ))}
      </g>
      {Array.from({ length: SLIDES_V1 }, (_, i) => (
        <circle
          key={i}
          cx={142 + i * 8}
          cy="81"
          r="2"
          className="ph-room__dot"
          style={slideDelayV1(i)}
        />
      ))}
    </>
  );
}

/** The greens of the trees outside: light, middle and dark. */
const TREE_GREENS_V1 = [
  ['#6cc35a', '#4caf50', '#3d8f41'],
  ['#86cf63', '#5fb04f', '#468c3c'],
  ['#5dbb6c', '#3f9f55', '#2f7d43'],
] as const;

/** The lamps over the room every 232, its own two (64 and 296) among them, as far as a wide screen
 * reaches. */
const LAMPS_V1 = Array.from({ length: 20 }, (_, i) => 64 + (i - 9) * 232);

/** What stands on the wall between two lamps at the room's sides, from the nearest out. */
const LEFT_V1 = ['shelf', 'window', 'board', 'door', 'window', 'lockers'] as const;
const RIGHT_V1 = ['window', 'shelf', 'window', 'board', 'window', 'lockers'] as const;
type SideThingV1 = (typeof LEFT_V1)[number];

/** Between two lamps at the room's sides, its middle at `x` and `k` how far from the room: a little
 * off the middle, away from the room, so the nearest window's frame stays out of a phone's picture
 * (0 to 360). */
const SIDES_V1: readonly { x: number; k: number; thing: SideThingV1 }[] = [
  ...LAMPS_V1.slice(0, 9).map((lamp, i) => {
    const k = 8 - i;
    return { x: lamp + 108, k, thing: LEFT_V1[k % LEFT_V1.length]! };
  }),
  ...LAMPS_V1.slice(10, 19).map((lamp, k) => ({
    x: lamp + 124,
    k,
    thing: RIGHT_V1[k % RIGHT_V1.length]!,
  })),
];
const WINDOWS_V1 = SIDES_V1.filter(({ thing }) => thing === 'window');

/** The strings of little flags from lamp to lamp at the sides, past the room's top. */
const PENNANTS_V1: readonly (readonly [number, number])[] = [
  [-168, -20],
  [380, 528],
  ...LAMPS_V1.slice(0, 8).map((lamp) => [lamp, lamp + 232] as const),
  ...LAMPS_V1.slice(11, 19).map((lamp) => [lamp, lamp + 232] as const),
];
const FLAGS_V1 = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7'];

/** A tree outside standing at (x, y), `s` its size, `tone` which of the greens. */
function TreeV1({ x, y, s, tone }: Readonly<{ x: number; y: number; s: number; tone: number }>) {
  const [light, mid, dark] = TREE_GREENS_V1[tone % TREE_GREENS_V1.length]!;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M-4 0 L-3 -34 L3 -34 L4 0 Z M0 -26 L-9 -40 M1 -30 L8 -42"
        className="ph-side__trunk"
      />
      <g className="ph-side__crown">
        <circle cx="-12" cy="-44" r="15" fill={dark} />
        <circle cx="12" cy="-46" r="15" fill={mid} />
        <circle cy="-60" r="17" fill={mid} />
        <circle cx="-4" cy="-52" r="12" fill={light} />
      </g>
    </g>
  );
}

/** The line of the hills behind the yard: one bump every 200 units across the whole width. */
const HILLS_V1 = `M-2100 120 V86 ${Array.from(
  { length: 23 },
  (_, i) => 'Q' + (-2000 + i * 200) + ' ' + (i % 2 ? 70 : 78) + ' ' + (-1900 + i * 200) + ' 86',
).join(' ')} V120 Z`;

/** The trees of the yard, one every 70 units, only the ones some window shows (a crown reaches
 * about 22 units out of its trunk): the others would stay drawn behind the walls. */
const TREES_V1 = Array.from({ length: 64 }, (_, i) => ({
  i,
  x: -2080 + i * 70 + (i % 3) * 14,
})).filter(({ x }) => WINDOWS_V1.some((window) => Math.abs(x - window.x) < 52 + 24));

/** What is seen through the side windows: the sky, the sun, clouds, the hills, the school's fence
 * and the trees of the yard, one picture behind all of them. */
function OutsideV1({ uid }: { readonly uid: string }) {
  return (
    <>
      <rect x="-2100" y="10" width="4500" height="110" fill={`url(#ph-sky-${uid})`} />
      <circle cx="446" cy="40" r="20" className="ph-side__sun-glow" />
      <circle cx="446" cy="40" r="11" fill="#fde047" />
      {[-1900, -1500, -1160, -820, -520, -240, 520, 860, 1180, 1500, 1860, 2200].map((x, i) => (
        <g key={x} transform={`translate(${x} ${30 + (i % 3) * 9})`}>
          <g className={i % 2 ? 'ph-side__cloud ph-side__cloud--late' : 'ph-side__cloud'}>
            <ellipse rx="20" ry="7" fill="#fff" />
            <ellipse cx="-8" cy="-5" rx="10" ry="7" fill="#fff" />
            <ellipse cx="7" cy="-7" rx="11" ry="8" fill="#fff" />
          </g>
        </g>
      ))}
      <path d={HILLS_V1} className="ph-side__hill" />
      <rect x="-2100" y="80" width="4500" height="24" fill={`url(#ph-fence-${uid})`} />
      <rect x="-2100" y="100" width="4500" height="20" fill="#9fd47f" />
      {TREES_V1.map(({ i, x }) => (
        <TreeV1 key={i} x={x} y={106 + (i % 2) * 4} s={0.55 + (i % 3) * 0.08} tone={i} />
      ))}
    </>
  );
}

/** A bookcase against the wall, its middle at 0: three shelves of books and a plant on top. */
function ShelfV1({ k }: Readonly<{ k: number }>) {
  const books = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#0ea5e9', '#f97316'];
  return (
    <>
      <rect x="-52" y="36" width="104" height="114" rx="3" className="ph-room__door-frame" />
      <rect x="-46" y="42" width="92" height="102" rx="2" className="ph-side__shelf-back" />
      {[0, 1, 2].map((shelf) => (
        <g key={shelf} transform={`translate(-44 ${70 + shelf * 32})`}>
          {Array.from({ length: 9 }, (_, i) => {
            const tall = 16 + ((i * 7 + shelf * 3 + k) % 4) * 3;
            return (
              <rect
                key={i}
                x={i * 9.6 + (i > 5 ? 4 : 0)}
                y={-tall}
                width="8"
                height={tall}
                rx="1"
                fill={books[(i + shelf * 2 + k) % books.length]}
              />
            );
          })}
          <rect x="-2" width="92" height="4" rx="1" className="ph-room__door-frame" />
        </g>
      ))}
      <g transform="translate(30 36)">
        <g className="ph-room__leaves">
          <path d="M0 -10 C-8 -18 -12 -14 -10 -8 C-7 -6 -3 -7 0 -10 Z" fill="#2f9e44" />
          <path d="M0 -10 C8 -19 12 -14 10 -8 C7 -5 3 -7 0 -10 Z" fill="#237a35" />
        </g>
        <path d="M-6 -10 H6 L5 0 H-5 Z" fill="#c2410c" />
      </g>
      <g transform="translate(-30 36)">
        <rect x="-8" y="-12" width="16" height="12" rx="2" fill="#fbbf24" />
        <rect x="-5" y="-16" width="10" height="4" rx="1" fill="#f97316" />
      </g>
    </>
  );
}

/** A notice board with notes pinned, over a low cupboard with a globe on it; its middle at 0. */
function BoardV1({ k }: Readonly<{ k: number }>) {
  const papers = ['#fff', '#fde68a', '#bfdbfe', '#fbcfe8', '#bbf7d0'];
  return (
    <>
      <rect x="-48" y="14" width="96" height="68" rx="3" className="ph-room__door-frame" />
      <rect x="-44" y="18" width="88" height="60" rx="2" className="ph-side__cork" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g
          key={i}
          transform={`translate(${-38 + (i % 3) * 28} ${22 + Math.floor(i / 3) * 27}) rotate(${((i + k) % 3) * 3 - 3})`}
        >
          <rect width="22" height="20" rx="1" fill={papers[(i + k) % papers.length]} />
          <path d="M4 8 H18 M4 12 H15 M4 16 H17" className="ph-side__lines" />
          <circle cx="11" cy="2.5" r="1.6" fill={i % 2 ? '#2563eb' : '#dc2626'} />
        </g>
      ))}
      <rect x="-42" y="112" width="84" height="38" rx="3" className="ph-room__door-panel" />
      <path d="M0 116 V146" className="ph-side__seam" />
      <circle cx="-5" cy="131" r="1.8" fill="#fbbf24" />
      <circle cx="5" cy="131" r="1.8" fill="#fbbf24" />
      <g transform="translate(-22 112)">
        <path d="M-6 0 H6 L3 -4 H-3 Z M0 -4 V-8" className="ph-side__stand" />
        <circle cy="-17" r="10" fill="#38bdf8" />
        <path
          d="M-6 -22 C-2 -24 2 -20 0 -16 C-3 -14 -7 -17 -6 -22 Z M3 -14 C6 -15 8 -12 6 -10 C4 -9 2 -11 3 -14 Z"
          fill="#22c55e"
        />
        <path d="M-11 -17 A11 11 0 0 1 9 -24" className="ph-side__stand" />
      </g>
    </>
  );
}

/** Another door, to the corridor, with its glass and plate, and backpacks hung beside it. */
function SideDoorV1() {
  return (
    <>
      <g transform="translate(-40 76)">
        <rect x="-3" y="-3" width="46" height="77" rx="3" className="ph-room__door-frame" />
        <rect width="40" height="74" rx="1" className="ph-room__door-panel" />
        <rect x="9" y="8" width="22" height="18" rx="2" className="ph-side__glass" />
        <circle cx="33" cy="40" r="2.4" fill="#fbbf24" />
        <rect x="8" y="-16" width="24" height="9" rx="2" className="ph-side__plate" />
        <path d="M13 -11.5 H27" className="ph-side__plate-text" />
      </g>
      <rect x="14" y="78" width="40" height="4" rx="2" className="ph-room__door-frame" />
      {[
        [20, '#ef4444'],
        [36, '#3b82f6'],
        [50, '#22c55e'],
      ].map(([x, color]) => (
        <g key={x} transform={`translate(${x} 82)`}>
          <path d="M-5 4 Q0 -2 5 4" className="ph-side__strap" />
          <rect x="-7" y="3" width="14" height="20" rx="5" fill={color as string} />
          <rect x="-5" y="13" width="10" height="7" rx="2" fill="#fff" opacity=".35" />
        </g>
      ))}
    </>
  );
}

/** A row of lockers, their middle at 0. */
function LockersV1({ k }: Readonly<{ k: number }>) {
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${-62 + i * 25} 58)`}>
          <rect
            width="24"
            height="92"
            rx="2"
            className={(i + k) % 2 ? 'ph-side__locker ph-side__locker--alt' : 'ph-side__locker'}
          />
          <path d="M6 8 H18 M6 12 H18 M6 16 H18" className="ph-side__vent" />
          <rect x="17" y="40" width="3" height="10" rx="1.5" className="ph-side__handle" />
        </g>
      ))}
    </>
  );
}

/** A plant in a big pot standing on the floor, `s` its size. */
function FloorPlantV1({ x, y, s }: Readonly<{ x: number; y: number; s: number }>) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cy="1" rx="16" ry="4" className="ph-side__shade" />
      <g className="ph-room__leaves">
        <path d="M0 -24 C-14 -38 -22 -32 -19 -22 C-14 -17 -6 -19 0 -24 Z" fill="#2f9e44" />
        <path d="M0 -24 C14 -40 22 -32 19 -22 C13 -16 5 -19 0 -24 Z" fill="#237a35" />
        <path d="M0 -24 C-3 -46 6 -50 8 -42 C8 -34 4 -28 0 -24 Z" fill="#2f9e44" />
        <path d="M0 -24 C-8 -44 -16 -46 -14 -38 C-12 -32 -5 -27 0 -24 Z" fill="#3fae55" />
      </g>
      <path d="M-11 -24 H11 L8 0 H-8 Z" fill="#c2410c" />
      <rect x="-12" y="-26" width="24" height="4" rx="1.5" fill="#9a3412" />
    </g>
  );
}

/** A reading corner on the floor: a round rug, two beanbags and books, `s` its size. */
function ReadingV1({ x, y, s }: Readonly<{ x: number; y: number; s: number }>) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse rx="78" ry="24" className="ph-side__rug" />
      <ellipse rx="68" ry="19" className="ph-side__rug-line" />
      <path d="M-50 2 C-54 -16 -24 -20 -20 -2 C-22 6 -46 8 -50 2 Z" fill="#f97316" />
      <path d="M-46 -6 C-42 -12 -32 -12 -28 -6" className="ph-side__seam" />
      <path d="M22 4 C18 -14 48 -18 52 0 C50 8 26 10 22 4 Z" fill="#8b5cf6" />
      <path d="M26 -4 C30 -10 40 -10 44 -4" className="ph-side__seam" />
      <rect x="-10" y="-2" width="16" height="4" rx="1" fill="#3b82f6" />
      <rect x="-8" y="-6" width="14" height="4" rx="1" fill="#ef4444" />
      <rect x="-6" y="-10" width="12" height="4" rx="1" fill="#f59e0b" />
    </g>
  );
}

/** An easel with a child's drawing on it, `s` its size. */
function EaselV1({ x, y, s }: Readonly<{ x: number; y: number; s: number }>) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cy="1" rx="18" ry="4" className="ph-side__shade" />
      <path d="M-14 0 L0 -62 L14 0 M0 -62 V0 M-11 -14 H11" className="ph-side__easel" />
      <rect x="-20" y="-58" width="40" height="34" rx="1.5" fill="#fff" stroke="#cbd5e1" />
      <circle cx="10" cy="-49" r="4" fill="#fde047" />
      <path d="M-14 -30 L-6 -40 L2 -30 Z" fill="#ef4444" />
      <rect x="-12" y="-30" width="12" height="4" fill="#f59e0b" />
      <path d="M-18 -27 Q0 -31 18 -27" stroke="#22c55e" strokeWidth="2" fill="none" />
    </g>
  );
}

/** A basket of balls, `s` its size. */
function BallsV1({ x, y, s }: Readonly<{ x: number; y: number; s: number }>) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cy="1" rx="20" ry="4" className="ph-side__shade" />
      <circle cx="-8" cy="-24" r="9" fill="#f97316" />
      <circle cx="8" cy="-25" r="9" fill="#fff" stroke="#1f2937" strokeWidth=".8" />
      <path d="M8 -29 L11 -26 L9 -22 H6 L5 -26 Z" fill="#1f2937" />
      <circle cy="-32" r="8" fill="#facc15" />
      <path d="M-16 -18 H16 L13 0 H-13 Z" className="ph-side__basket" />
      <path d="M-14 -12 H14 M-13 -6 H13" className="ph-side__seam" />
    </g>
  );
}

/** The room going on at its sides, seen only where the screen is wider than the picture (a phone
 * held upright shows the room alone): the same wall and floor, more lamps with flags strung
 * between them, bookcases, notice boards, lockers, another door, plants and a reading corner, and
 * through big windows the yard outside. */
function RoomSidesV1({ uid }: { readonly uid: string }) {
  return (
    <g className="ph-sides">
      <defs>
        <linearGradient id={`ph-sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fd4fb" />
          <stop offset="1" stopColor="#e6f5ff" />
        </linearGradient>
        <pattern id={`ph-fence-${uid}`} width="10" height="24" patternUnits="userSpaceOnUse">
          <path d="M3 24 V5 L5 2 L7 5 V24 Z" fill="#fff" stroke="#cbd5e1" strokeWidth=".5" />
          <rect y="10" width="10" height="2.5" fill="#f1f5f9" />
          <rect y="18" width="10" height="2.5" fill="#f1f5f9" />
        </pattern>
        <clipPath id={`ph-outside-${uid}`}>
          {WINDOWS_V1.map(({ x }) => (
            <rect key={x} x={x - 52} y="17" width="104" height="92" rx="2" />
          ))}
        </clipPath>
      </defs>
      {PENNANTS_V1.map(([from, to]) => {
        const at = (t: number) => ({
          x: from + (to - from) * t,
          y: -78 + 4 * 22 * t * (1 - t),
        });
        return (
          <g key={from}>
            <path
              d={`M${from} -78 Q${(from + to) / 2} -34 ${to} -78`}
              className="ph-side__pennant-string"
            />
            {Array.from({ length: Math.floor((to - from) / 18) }, (_, i) => {
              const { x, y } = at((i + 0.7) / Math.floor((to - from) / 18 + 0.4));
              return (
                <path
                  key={i}
                  d={`M${x - 5} ${y} H${x + 5} L${x} ${y + 11} Z`}
                  fill={FLAGS_V1[(i + Math.abs(from)) % FLAGS_V1.length]}
                />
              );
            })}
          </g>
        );
      })}
      {WINDOWS_V1.map(({ x }) => (
        <rect
          key={x}
          x={x - 56}
          y="13"
          width="112"
          height="100"
          rx="5"
          className="ph-room__window"
        />
      ))}
      <g clipPath={`url(#ph-outside-${uid})`}>
        <OutsideV1 uid={uid} />
      </g>
      {WINDOWS_V1.map(({ x }) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M0 17 V109 M-52 63 H52" className="ph-room__window-bar ph-side__window-bar" />
          <rect x="-60" y="112" width="120" height="6" rx="2" className="ph-side__sill" />
        </g>
      ))}
      {SIDES_V1.map(({ x, k, thing }) => (
        <g key={x} transform={`translate(${x} 0)`}>
          {thing === 'shelf' ? <ShelfV1 k={k} /> : null}
          {thing === 'board' ? <BoardV1 k={k} /> : null}
          {thing === 'door' ? <SideDoorV1 /> : null}
          {thing === 'lockers' ? <LockersV1 k={k} /> : null}
        </g>
      ))}
      <ReadingV1 x={560} y={300} s={1.2} />
      <ReadingV1 x={-300} y={330} s={1.3} />
      <EaselV1 x={-150} y={250} s={1.15} />
      <EaselV1 x={760} y={240} s={1.1} />
      <BallsV1 x={470} y={200} s={0.95} />
      <BallsV1 x={-520} y={230} s={1} />
      <FloorPlantV1 x={398} y={440} s={1.8} />
      <FloorPlantV1 x={-40} y={440} s={1.8} />
      <FloorPlantV1 x={880} y={420} s={1.7} />
      <FloorPlantV1 x={-700} y={420} s={1.7} />
      <FloorPlantV1 x={1300} y={430} s={1.8} />
      <FloorPlantV1 x={-1150} y={430} s={1.8} />
      <ReadingV1 x={1100} y={320} s={1.25} />
      <ReadingV1 x={-940} y={300} s={1.2} />
    </g>
  );
}

/** The scenery: wall, floor, lamps, door, window, plant, the whiteboard with the projection and
 * the coordinator's desk. */
function SceneryV1({
  year,
  door,
  uid,
}: {
  readonly year: number | null;
  readonly door: number;
  readonly uid: string;
}) {
  return (
    <>
      <defs>
        <linearGradient id={`ph-floor-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ebd5bf" />
          <stop offset="1" stopColor="#e0bf9c" />
        </linearGradient>
        <linearGradient id={`ph-screen-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1b1f5e" />
          <stop offset="1" stopColor="#2d3290" />
        </linearGradient>
        <radialGradient id={`ph-halo-${uid}`}>
          <stop offset="0" stopColor="#fff" stopOpacity=".35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`ph-beam-${uid}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#fde68a" stopOpacity=".95" />
          <stop offset=".5" stopColor="#fcd34d" stopOpacity=".5" />
          <stop offset="1" stopColor="#fcd34d" stopOpacity=".25" />
        </linearGradient>
        <linearGradient id={`ph-cone-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fde68a" stopOpacity=".45" />
          <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`ph-pane-${uid}`}>
          <rect width="38" height="62" rx="4" />
        </clipPath>
      </defs>
      {/* Wall and floor reach far past the picture, so a phone of any shape, or a whole screen
          around the picture, is filled. */}
      <rect x="-2000" y="-800" width="4360" height="950" className="ph-room__wall" />
      <rect x="-2000" y="150" width="4360" height="290" fill={`url(#ph-floor-${uid})`} />
      <path
        d={Array.from({ length: 9 }, (_, i) => `M-2000 ${172 + i * 30} H2360`).join(' ')}
        className="ph-room__plank"
      />
      <RoomSidesV1 uid={uid} />
      <ellipse cx="180" cy="318" rx="200" ry="110" className="ph-room__rug" />
      <ellipse cx="180" cy="318" rx="186" ry="98" className="ph-room__rug-line" />
      {LAMPS_V1.map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M0 -800 V2" className="ph-room__cord" />
          <path d="M-13 14 L13 14 L40 150 L-40 150 Z" fill={`url(#ph-cone-${uid})`} />
          <path d="M-13 14 L-6 2 H6 L13 14 Z" className="ph-room__lamp" />
          <ellipse cy="15" rx="5" ry="2" className="ph-room__bulb" />
        </g>
      ))}
      {/* A wall clock, seen on taller phones. */}
      <g transform="translate(180 -62)" className="ph-room__wall-clock">
        <circle r="17" className="ph-room__clock" />
        <circle r="14" fill="#fff" />
        <path d="M0 0 V-8" className="ph-room__hand ph-room__hand--hour" />
        <path d="M0 0 V-11" className="ph-room__hand ph-room__hand--minute" />
        <circle r="1.6" fill="#ef6f6c" />
      </g>
      <g transform="translate(16 76)">
        <rect x="-3" y="-3" width="46" height="77" rx="3" className="ph-room__door-frame" />
        <rect width="40" height="74" fill="#2b2118" />
        <g key={door} className={door ? 'ph-room__door ph-room__door--opens' : 'ph-room__door'}>
          <rect width="40" height="74" rx="1" className="ph-room__door-panel" />
          <rect x="6" y="7" width="28" height="26" rx="2" className="ph-room__door-inset" />
          <rect x="6" y="40" width="28" height="27" rx="2" className="ph-room__door-inset" />
          <circle cx="33" cy="38" r="2.4" fill="#fbbf24" />
        </g>
      </g>
      <g transform="translate(300 34)">
        <rect x="-3" y="-3" width="44" height="68" rx="5" className="ph-room__window" />
        <g clipPath={`url(#ph-pane-${uid})`}>
          <rect width="38" height="62" fill="#8fd3ff" />
          <circle cx="28" cy="14" r="7" fill="#fde047" />
          <g className="ph-room__cloud">
            <ellipse cy="22" rx="9" ry="4" fill="#fff" />
            <ellipse cx="5" cy="19" rx="6" ry="4" fill="#fff" />
          </g>
          <g className="ph-room__cloud ph-room__cloud--late">
            <ellipse cy="44" rx="7" ry="3" fill="#fff" />
          </g>
        </g>
        <path d="M19 0 V62 M0 31 H38" className="ph-room__window-bar" />
      </g>
      <g transform="translate(330 150)">
        <g className="ph-room__leaves">
          <path d="M0 -20 C-10 -30 -16 -26 -14 -18 C-10 -14 -4 -16 0 -20 Z" fill="#2f9e44" />
          <path d="M0 -20 C10 -32 17 -26 14 -18 C10 -13 4 -16 0 -20 Z" fill="#237a35" />
          <path d="M0 -20 C-2 -36 4 -40 6 -34 C6 -28 3 -24 0 -20 Z" fill="#2f9e44" />
        </g>
        <path d="M-9 -20 H9 L7 0 H-7 Z" fill="#c2410c" />
      </g>
      {/* The whiteboard and the projected image. */}
      <g transform="translate(88 12)">
        <rect width="184" height="100" rx="4" className="ph-room__board-frame" />
        <rect x="3" y="3" width="178" height="94" rx="2" fill="#fbfcfe" />
        <rect x="6" y="3" width="172" height="90" rx="3" className="ph-room__glow" />
        <rect x="10" y="6" width="164" height="82" rx="2" fill={`url(#ph-screen-${uid})`} />
        <ProjectionV1 year={year} uid={uid} />
        <rect x="20" y="99" width="144" height="4" rx="1.5" className="ph-room__board-frame" />
        <rect x="36" y="96.5" width="12" height="3" rx="1.2" fill="#2563eb" />
        <rect x="52" y="96.5" width="12" height="3" rx="1.2" fill="#dc2626" />
        <rect
          x="132"
          y="96"
          width="14"
          height="4"
          rx="1"
          fill="#e2e8f0"
          stroke="#94a3b8"
          strokeWidth=".6"
        />
      </g>
      <path d="M233 140 L92 102 L268 102 Z" fill={`url(#ph-beam-${uid})`} />
      <path d="M233 140 L92 102 M233 140 L268 102" className="ph-room__beam-edge" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle
          key={i}
          cx="233"
          cy="140"
          r="1.3"
          className="ph-room__dust"
          style={
            {
              '--dx': `${-90 + i * 38}px`,
              '--dy': `${-34 - (i % 3) * 3}px`,
              animationDelay: `${-i * 0.9}s`,
            } as CSSProperties
          }
        />
      ))}
      {/* The coordinator: short hair parted aside, a badge on a lanyard. */}
      <g transform="translate(180 124) scale(1.15)">
        <path d="M-20 26 C-20 6 -12 2 0 2 C12 2 20 6 20 26 Z" fill="#2d3290" />
        <path d="M-5.5 2 L0 13 L5.5 2 Z" fill="#fff" />
        <path
          d="M-5.5 2 L-1 11 L-8 26 H-12 Z M5.5 2 L1 11 L8 26 H12 Z"
          className="ph-room__shade"
        />
        <path d="M-6 3 L-2.2 14 M6 3 L2.2 14" stroke="#ef6f6c" strokeWidth="1.2" />
        <rect
          x="-4"
          y="13.5"
          width="8"
          height="9"
          rx="1.5"
          fill="#fff"
          stroke="#cbd5e1"
          strokeWidth=".8"
        />
        <rect x="-2.4" y="16" width="4.8" height="1.2" rx=".6" fill="#2d3290" />
        <rect x="-3.6" y="-1" width="7.2" height="6" rx="2" fill="#d9a07a" />
        <g className="ph-room__coordinator">
          <ellipse cx="-11.4" cy="-8" rx="2" ry="2.8" fill="#e3b08c" />
          <ellipse cx="11.4" cy="-8" rx="2" ry="2.8" fill="#e3b08c" />
          <circle cy="-10" r="11.2" fill="#e3b08c" />
          <path
            d="M-11.8 -9 C-13 -25 13 -25 11.8 -9 C11 -13 9 -15 6 -16 C2 -14 -3 -17 -6 -19 C-8 -16 -10 -13 -11.8 -9 Z"
            fill="#3d2a1e"
          />
          <path d="M-5 -20 Q0 -23 5 -20.5" className="ph-room__shine" />
          <path
            d="M-6.4 -12.6 Q-4.2 -14 -2 -12.8 M2 -12.8 Q4.2 -14 6.4 -12.6"
            stroke="#3d2a1e"
            strokeWidth="1"
            fill="none"
            strokeLinecap="round"
          />
          <g className="ph-room__eyes">
            <circle cx="-4.2" cy="-9.4" r="1.4" fill="#2b2118" />
            <circle cx="4.2" cy="-9.4" r="1.4" fill="#2b2118" />
          </g>
          <path
            d="M0 -8 Q1.1 -6 0 -5.2"
            stroke="#c98b62"
            strokeWidth=".9"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M-3.2 -3.2 Q0 -0.6 3.2 -3.2"
            stroke="#9a5b40"
            strokeWidth="1.2"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      </g>
      {/* The desk: papers, a mug, the notebook and the projector joined by a cable. */}
      <g transform="translate(110 146)">
        <rect width="140" height="9" rx="3" fill="#b07a45" />
        <rect x="6" y="9" width="128" height="26" rx="3" fill="#8f5f33" />
        <rect x="14" y="14" width="50" height="16" rx="2" fill="#7a4f29" />
        <rect x="76" y="14" width="50" height="16" rx="2" fill="#7a4f29" />
        <circle cx="39" cy="22" r="1.6" fill="#e8b04a" />
        <circle cx="101" cy="22" r="1.6" fill="#e8b04a" />
        {/* The notebook in front of the coordinator, the hands on its keys. */}
        <path d="M53 -3 L56 -25 H84 L87 -3 Z" className="ph-room__laptop" />
        <circle cx="70" cy="-14" r="2.2" fill="#94a3b8" />
        <rect x="50" y="-3" width="40" height="3" rx="1.2" fill="#94a3b8" />
        <circle cx="53" cy="-2.5" r="2.6" fill="#e3b08c" className="ph-room__typing" />
        <circle
          cx="87"
          cy="-2.5"
          r="2.6"
          fill="#e3b08c"
          className="ph-room__typing ph-room__typing--late"
        />
        <path d="M90 -1 Q104 4 120 -1" className="ph-room__cable" />
        <g transform="translate(118 -11)">
          <rect width="21" height="11" rx="3" className="ph-room__projector" />
          <path d="M12 3 H18 M12 5.5 H18 M12 8 H18" className="ph-room__vent" />
          <circle cx="5" cy="5" r="3.6" fill="#1f2937" />
          <circle cx="5" cy="5" r="1.7" className="ph-room__lens" />
          <circle cx="18.5" cy="1.8" r=".8" className="ph-room__led" />
        </g>
        <g transform="translate(4 -7)">
          <rect width="26" height="7" rx="1.5" fill="#f8f6f0" />
          <path d="M2 2 H18 M2 4.5 H14" stroke="#cbd5e1" />
        </g>
        <g transform="translate(34 -9)">
          <rect width="8" height="9" rx="2" fill="#ef6f6c" />
          <path d="M8 2 Q12 3 8 7" className="ph-room__mug-handle" />
          <path d="M3 -2 Q1 -6 3 -10" className="ph-room__steam" />
          <path d="M6 -2 Q8 -6 6 -11" className="ph-room__steam ph-room__steam--late" />
        </g>
      </g>
    </>
  );
}

/** Each person on the chair the room gave them, the same on every screen, by who they are (no two in
 * a room have one figure); who has no chair waits outside. */
function chairsV1(people: readonly PersonV1[]) {
  const chairs = new Map<string, number>();
  const seated = new Map<number, { readonly key: string; readonly person: PersonV1 }>();
  for (const person of people) {
    if (person.chair === null) continue;
    const key = `${person.role}:${person.look}:${person.name}`;
    chairs.set(key, person.chair);
    seated.set(person.chair, { key, person });
  }
  const mine = [...seated.values()].find(({ person }) => person.me)?.key ?? null;
  return { chairs, seated, mine, outside: people.length - chairs.size };
}

/** A walk going on: whose, from which chair (null: the door) and to which. */
type WalkV1 = {
  readonly id: number;
  readonly key: string;
  readonly from: number | null;
  readonly to: number;
};
/** A walk or sparkle in place of the person's last one; and one taken off by its ticket. */
const withV1 =
  <T extends { readonly key: string }>(item: T) =>
  (current: readonly T[]) => [...current.filter((each) => each.key !== item.key), item];
const withoutV1 =
  (id: number) =>
  <T extends { readonly id: number }>(current: readonly T[]) =>
    current.filter((each) => each.id !== id);

/** A free chair, to press, called by its row and place. */
function FreeChairV1({ slot, onPress }: { readonly slot: number; readonly onPress: () => void }) {
  const { row } = seatOf(slot);
  const place = slot - SEATS_V1.findIndex((seat) => seat.row === row) + 1;
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`Sentar na fileira ${row + 1}, cadeira ${place}`}
      className="ph-room__free"
      onClick={onPress}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        onPress();
      }}
    >
      {/* Bigger than the chair, for a finger. */}
      <rect x="-20" y="-2" width="40" height="44" className="ph-room__free-area" />
      <ChairV1 />
    </g>
  );
}

/**
 * The room as the seat sees it. Who appears after the first view walks in from the door, one after
 * the other, and the name that arrived goes to `onArrival`; who changed chairs walks from the one to
 * the other. On the phone of who just came in (`entering`), that person walks in too, with everyone
 * else seated. With `onChair` (a phone), a free chair is pressed to go to it, once its person is
 * seated.
 */
function RoomV1({
  people,
  year,
  entering,
  onArrival,
  onChair,
}: {
  readonly people: readonly PersonV1[];
  readonly year: number | null;
  readonly entering: boolean;
  readonly onArrival: (name: string) => void;
  readonly onChair: ((chair: number) => void) | undefined;
}) {
  const { chairs, seated, mine, outside } = chairsV1(people);
  /** The chairs of the view before, the first one seating everyone but who is entering. */
  const committed = useRef<ReadonlyMap<string, number> | null>(null);
  const before = committed.current;
  const fresh = before
    ? [...chairs.keys()].filter((key) => !before.has(key))
    : [mine].filter((key) => key !== null && entering);
  const moved = [...chairs].filter(([key, slot]) => before?.has(key) && before.get(key) !== slot);
  /** What this view brings, as text: the effect below runs once for it. */
  const news = JSON.stringify({
    fresh,
    moved: moved.map(([key]) => [key, before?.get(key)]),
  });
  const queue = useRef<string[]>([]);
  // Many at once (the start of a meeting, a reconnection) sit down without the parade.
  const parade = (keys: readonly unknown[]) =>
    keys.length > 0 && queue.current.length + keys.length <= QUEUE_V1;
  // Who will walk stays off the chair from this very drawing, not one later: else they flash seated
  // before they set out.
  const coming = new Set<string | null>(
    stillV1() ? [] : [...(parade(fresh) ? fresh : []), ...moved.map(([key]) => key)],
  );
  const latest = useRef({ seated, onArrival });
  /** Each walk and sparkle by its own ticket, so a newer one is never ended by the one before. */
  const ticket = useRef(0);
  const [walking, setWalking] = useState<readonly WalkV1[]>([]);
  const [waiting, setWaiting] = useState<ReadonlySet<string>>(new Set());
  const [sparkles, setSparkles] = useState<readonly { id: number; key: string }[]>([]);
  const [door, setDoor] = useState(0);
  // Each room drawn names its own gradients and clips: two on one page (the Centro's and its full
  // screen) would otherwise fill and clip one with the other's.
  const uid = useId().replace(/\W/g, '');

  useEffect(() => {
    committed.current = chairs;
    latest.current = { seated, onArrival };
  });

  // The door lets one in at a time while someone waits at it, and rests when nobody does.
  const runner = useRef({
    tick: null as ReturnType<typeof setInterval> | null,
    timers: new Set<ReturnType<typeof setTimeout>>(),
    /** Who is on the way to a chair, by the ticket of the walk. */
    walkers: new Map<string, number>(),
  });
  useEffect(() => {
    const own = runner.current;
    return () => {
      if (own.tick) clearInterval(own.tick);
      own.tick = null;
      own.timers.forEach(clearTimeout);
      own.timers.clear();
      own.walkers.clear();
      queue.current = [];
    };
  }, []);

  useEffect(() => {
    const { fresh: arrived, moved: changed } = JSON.parse(news) as {
      fresh: string[];
      moved: [string, number][];
    };
    const nameOf = (key: string) => key.slice(key.indexOf(':', key.indexOf(':') + 1) + 1);
    // Without motion, who arrives alone is still said.
    if (stillV1()) {
      if (arrived.length === 1) latest.current.onArrival(nameOf(arrived[0]!));
      return;
    }
    const own = runner.current;
    const later = (ms: number, run: () => void) => {
      const timer = setTimeout(() => {
        own.timers.delete(timer);
        run();
      }, ms);
      own.timers.add(timer);
    };
    // The walk is the person's, to the chair they have as they set out: one who left meanwhile
    // neither sits nor sparkles, and one who chose another chair on the way goes on to it.
    const walk = (key: string, from: number | null) => {
      const to = committed.current?.get(key);
      if (to === undefined || to === from) return;
      const id = ++ticket.current;
      own.walkers.set(key, id);
      setWalking(withV1<WalkV1>({ id, key, from, to }));
      later(walkMsV1(from, to), () => {
        // Out and in again meanwhile: the walk is the one from the door.
        if (own.walkers.get(key) !== id) return;
        own.walkers.delete(key);
        setWalking(withoutV1(id));
        const now = committed.current?.get(key);
        if (now === undefined) return;
        if (now !== to) return walk(key, to);
        setSparkles(withV1({ id, key }));
        later(1300, () => setSparkles(withoutV1(id)));
      });
    };
    // Who is at the door or on the way already goes to the new chair from there.
    for (const [key, from] of changed)
      if (!own.walkers.has(key) && !queue.current.includes(key)) walk(key, from);
    if (!parade(arrived)) return;
    queue.current.push(...arrived.filter((key) => !queue.current.includes(key)));
    setWaiting((current) => new Set([...current, ...arrived]));
    if (own.tick) return;
    const letIn = () => {
      const key = queue.current.shift();
      if (key === undefined) {
        if (own.tick) clearInterval(own.tick);
        own.tick = null;
        return;
      }
      setWaiting((current) => new Set([...current].filter((item) => item !== key)));
      if (!committed.current?.has(key)) return;
      walk(key, null);
      setDoor((count) => count + 1);
      latest.current.onArrival(nameOf(key));
    };
    letIn();
    own.tick = setInterval(letIn, GAP_MS_V1);
  }, [news]);

  /** On the chair: there, and not on the way to it. */
  const sits = (key: string) =>
    !waiting.has(key) && !coming.has(key) && !walking.some((walk) => walk.key === key);
  const press = onChair && mine !== null && !sits(mine) ? undefined : onChair;
  return (
    // With chairs to press it is no longer one picture: a group, which a drawing has no element for.
    <svg // NOSONAR
      viewBox="0 0 360 440"
      preserveAspectRatio="xMidYMax meet"
      className="ph-room"
      role={onChair ? 'group' : 'img'}
      aria-label={`${people.length} ${people.length === 1 ? 'pessoa' : 'pessoas'} na sala`}
    >
      <SceneryV1 year={year} door={door} uid={uid} />
      {ROWS_V1.map((line, row) => (
        <g key={line.y}>
          {walking
            .filter(({ key, to }) => seatOf(to).row === row && chairs.has(key))
            .map(({ id, key, from, to }) => {
              const { person } = seated.get(chairs.get(key)!)!;
              return (
                <WalkerV1
                  key={`w${id}`}
                  from={from}
                  slot={to}
                  look={person.look}
                  name={person.name}
                  me={key === mine}
                />
              );
            })}
          {SEATS_V1.map((seat, slot) => {
            if (seat.row !== row) return null;
            const on = seated.get(slot);
            if (on && sits(on.key))
              return (
                <SeatedV1
                  key={seat.id}
                  slot={slot}
                  look={on.person.look}
                  name={on.person.name}
                  sat={sparkles.some((item) => item.key === on.key)}
                  me={on.key === mine}
                />
              );
            return (
              <g key={seat.id} transform={`translate(${seat.x} ${seat.y}) scale(${seat.s})`}>
                {press && !on ? (
                  <FreeChairV1 slot={slot} onPress={() => press(slot)} />
                ) : (
                  <ChairV1 />
                )}
              </g>
            );
          })}
          {sparkles
            .filter(({ key }) => chairs.has(key) && sits(key))
            .map(({ id, key }) => ({ id, slot: chairs.get(key)! }))
            .filter(({ slot }) => seatOf(slot).row === row)
            .map(({ id, slot }) => (
              <SparkleV1 key={`s${id}`} slot={slot} />
            ))}
        </g>
      ))}
      {outside > 0 ? (
        <g transform="translate(36 64)" className="ph-room__tag">
          <rect x="-14" y="-8" width="28" height="13" rx="6.5" />
          <text y="1.6" textAnchor="middle">{`+${outside}`}</text>
        </g>
      ) : null}
    </svg>
  );
}

/** The room, and who just came in said over it; it fills the box it is put in. `entering`: the
 * person of this phone has just come in. `onChair`: a free chair pressed. `children`: what stands
 * in the room, over the drawing. */
export function RoomSceneV1({
  people,
  year,
  entering = false,
  onChair,
  className,
  children,
}: {
  readonly people: readonly PersonV1[];
  readonly year: number | null;
  readonly entering?: boolean;
  readonly onChair?: (chair: number) => void;
  readonly className?: string;
  readonly children?: ReactNode;
}) {
  const [arrival, setArrival] = useState<{ readonly name: string; readonly n: number } | null>(
    null,
  );
  return (
    <div className={className ? `ph-scene ${className}` : 'ph-scene'}>
      <RoomV1
        people={people}
        year={year}
        entering={entering}
        onChair={onChair}
        onArrival={(name) => setArrival((current) => ({ name, n: (current?.n ?? 0) + 1 }))}
      />
      <output className="ph-scene__arrival">
        {arrival ? (
          <span key={arrival.n} className="ph-scene__arrival-pop">
            <Chip variant="secondary">
              <Chip.Label>{arrival.name} entrou</Chip.Label>
            </Chip>
          </span>
        ) : null}
      </output>
      {children}
    </div>
  );
}
