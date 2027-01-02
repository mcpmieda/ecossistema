import {
  DRAW_COLOURS_V1,
  type DrawColourV1,
  type DrawShapeV1,
} from '../../../../shared/teachers/drawing-v1';
import {
  MAPS_V1,
  type MapDataV1,
  type MapIdV1,
  type MapV1,
} from '../../../../shared/teachers/maps-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import type { Drawn } from './drawing';

/*
 * A map with what was asked on it: names, numbers for the student to write beside, painted places. What does not fit where
 * it is goes under it, in a list.
 */
const MAPS: Readonly<Record<MapIdV1, () => Promise<{ default: unknown }>>> = {
  bahia: () => import('./maps/bahia.json'),
  brasil: () => import('./maps/brasil.json'),
  'america-do-sul': () => import('./maps/america-do-sul.json'),
  'america-do-norte': () => import('./maps/america-do-norte.json'),
  africa: () => import('./maps/africa.json'),
  europa: () => import('./maps/europa.json'),
  asia: () => import('./maps/asia.json'),
  oceania: () => import('./maps/oceania.json'),
  mundo: () => import('./maps/mundo.json'),
};
/** Each one comes only when it is wanted. */
export const mapData = async (of: MapIdV1) => (await MAPS[of]()).default as MapDataV1;

const same = (one: string, other: string) => plainV1(one).trim() === plainV1(other).trim();
/** The places that a name is of: an area by its name or its letters, a town, or all of a region. */
export function placesOf({ areas, points = [] }: MapDataV1, name: string): string[] {
  const one = areas.find((area) => same(area.name, name) || same(area.id, name));
  if (one) return [one.name];
  const town = points.find((point) => same(point.name, name));
  if (town) return [town.name];
  return areas.filter(({ group }) => group && same(group, name)).map((area) => area.name);
}
/** The place where a finger is; null over the sea. */
export function placeAt(data: MapDataV1, at: readonly number[]): string | null {
  const pen = document.createElement('canvas').getContext('2d')!;
  return data.areas.find(({ d }) => pen.isPointInPath(new Path2D(d), at[0]!, at[1]!))?.name ?? null;
}
/** The names as the map has them, without the ones that are not in it. */
export const knownIn = (data: MapDataV1, names: readonly string[]): string[] =>
  names.flatMap((name) => {
    const its = placesOf(data, name);
    return its.length > 1 ? [name] : its;
  });
/** A name that is not in it; null when all of them are. */
export const strangerIn = (data: MapDataV1, { mark, paint }: MapV1): string | null =>
  [...mark, ...paint.map(({ place }) => place)].find((name) => !placesOf(data, name).length) ??
  null;

const REGIONS: readonly DrawColourV1[] = [
  'light-green',
  'light-orange',
  'light-blue',
  'light-yellow',
  'light-purple',
  'light-red',
  'light-grey',
];
const [LARGEST, SMALLEST] = [27, 18];
const LETTER_WIDE = 0.53;
/** Each thing that has something written on it. */
type Spot = { name: string; short?: string; x: number; y: number; room: number; isTown: boolean };
function spotsOf(data: MapDataV1, { of, mark, cities }: MapV1): Spot[] {
  const asked = new Set(mark.flatMap((name) => placesOf(data, name)));
  const isAsked = (name: string) => !asked.size || asked.has(name);
  const areas = data.areas.map(({ id, name, at, room }): Spot => ({
    name,
    // The letters of a state are known; those of a country are not.
    short: of === 'brasil' ? id : undefined,
    x: at[0]!,
    y: at[1]!,
    room,
    isTown: false,
  }));
  const towns = (data.points ?? []).map(({ name, at }): Spot => ({
    name,
    x: at[0]!,
    y: at[1]!,
    room: 0,
    isTown: true,
  }));
  const labels = (data.labels ?? []).map(({ name, at }): Spot => ({
    name,
    x: at[0]!,
    y: at[1]!,
    room: 90,
    isTown: false,
  }));
  // Of the whole world, what is written is the continents, unless some countries were asked for.
  const places = labels.length && !asked.size ? labels : areas;
  const shown = cities ? towns : places;
  return (
    [...shown, ...(cities || !asked.size ? [] : towns.filter(({ name }) => asked.has(name)))]
      .filter(({ name }) => isAsked(name))
      // From the top down and from side to side: in no order that tells which is which.
      .sort((a, b) => Math.round(a.y / 90) - Math.round(b.y / 90) || a.x - b.x)
  );
}
const word = (text: string, x: number, y: number, more: object): DrawShapeV1 => ({
  is: 'text',
  text,
  x,
  y,
  ...more,
});
/** A name in so many lines, none of them much longer than the others. */
function inLines(words: readonly string[], many: number): string[] {
  if (many < 2 || words.length < 2) return [words.join(' ')];
  const ways = words
    .slice(1)
    .map((_, at) => [words.slice(0, at + 1).join(' '), ...inLines(words.slice(at + 1), many - 1)]);
  const longest = (lines: readonly string[]) => Math.max(...lines.map(({ length }) => length));
  return ways.reduce((best, way) => (longest(way) < longest(best) ? way : best), ways[0]!);
}
/** As large as fits in its room, in one line, two or three; null when that is too small to be read. */
function fitted(name: string, room: number, by: number): { lines: string[]; size: number } | null {
  const words = name.split(' ');
  const ways = [1, 2, 3].slice(0, words.length).map((many) => {
    const lines = inLines(words, many);
    const longest = Math.max(...lines.map(({ length }) => length));
    const wide = (many > 1 ? 2.2 : 2.5) * room;
    const size = Math.min(LARGEST * by, wide / (longest * LETTER_WIDE), (1.9 * room) / many);
    return { lines, size };
  });
  const best = ways.reduce((one, other) => (other.size > one.size * 1.15 ? other : one));
  return best.size >= SMALLEST * by ? best : null;
}
/** As many names as are written also over the borders of their places. */
const FEW = 8;
type Box = { x: number; y: number; w: number; h: number };
const isOver = (one: Box, other: Box) =>
  Math.abs(one.x - other.x) * 2 < one.w + other.w &&
  Math.abs(one.y - other.y) * 2 < one.h + other.h;
/** The name in its place; its letters; or a number, which is told under the map. */
function written(
  { name, short, x, y, room, isTown }: Spot,
  next: () => number,
  by: number,
  /** The names that are there already, when there are few. */
  few: Box[] | null,
): { shapes: DrawShapeV1[]; told: string | null } {
  if (isTown)
    return {
      shapes: [word(name, x + 13 * by, y - 2, { size: 20 * by, align: 'left' })],
      told: null,
    };
  const fit = fitted(name, room, by);
  if (fit) {
    const { lines, size } = fit;
    const top = y - ((lines.length - 1) * size * 1.1) / 2;
    return {
      shapes: lines.map((line, at) => word(line, x, top + at * size * 1.1, { size })),
      told: null,
    };
  }
  const size = (SMALLEST + 2) * by;
  const box = { x, y, w: name.length * size * LETTER_WIDE, h: size };
  if (few && !few.some((other) => isOver(box, other))) {
    few.push(box);
    return { shapes: [word(name, x, y, { size })], told: null };
  }
  const mark = short ?? String(next());
  return {
    shapes: [word(mark, x, y, { size, bold: true })],
    told: `${mark} ${name}`,
  };
}
/** What is told under the map, in as many columns as the longest of it lets. */
function listed(
  told: readonly string[],
  w: number,
  top: number,
  by: number,
): { shapes: DrawShapeV1[]; h: number } {
  const size = 21 * by;
  const longest = Math.max(...told.map(({ length }) => length)) * size * LETTER_WIDE + 30;
  const columns = Math.max(1, Math.min(told.length, Math.floor(w / longest)));
  const rows = Math.ceil(told.length / columns);
  const shapes = told.map((line, at) =>
    word(line, Math.floor(at / rows) * (w / columns) + 10, top + (26 + (at % rows) * 29) * by, {
      size,
      align: 'left',
    }),
  );
  return { shapes, h: (rows * 29 + 30) * by };
}
/** What each number stands for, when there is nothing else there: for the teacher. */
export const mapKey = (data: MapDataV1, map: MapV1): string =>
  map.names === 'numbers'
    ? spotsOf(data, map)
        .map(({ name }, at) => `${at + 1} ${name}`)
        .join('; ')
    : '';
/** What is seen in it, without what the student is to write. */
export function mapTold({ of, names, mark, paint, regions }: MapV1): string {
  const on = { all: 'com os nomes', none: 'sem nomes', numbers: 'com números no lugar dos nomes' };
  const marked =
    names === 'all' && mark.length ? `só com os nomes de ${mark.join(', ')}` : on[names];
  const painted =
    names === 'all' && paint.length
      ? `, com ${paint.map(({ place }) => place).join(', ')} em destaque`
      : '';
  return `Mapa: ${MAPS_V1[of]}, ${marked}${painted}${regions ? ', uma cor para cada região' : ''}`;
}
export function mapDrawn(data: MapDataV1, map: MapV1): Drawn {
  const { names, paint, regions } = map;
  /** On paper the letters are as large in one as in another, wide or tall. */
  const by = Math.max(data.w, data.h) / 1000;
  const groups = [...new Set(data.areas.flatMap(({ group }) => group ?? []))];
  const painted = new Map(
    paint.flatMap(({ place, color }) =>
      placesOf(data, place).map((name) => [name, color] as const),
    ),
  );
  const fillOf = ({ name, group }: MapDataV1['areas'][number]): DrawColourV1 => {
    const own = painted.get(name);
    if (own) return own;
    return regions && group ? REGIONS[groups.indexOf(group) % REGIONS.length]! : 'white';
  };
  const paths = data.areas.map((area) => ({ d: area.d, fill: DRAW_COLOURS_V1[fillOf(area)] }));
  const spots = spotsOf(data, map);
  const towns = spots
    .filter(({ isTown }) => isTown)
    .map(({ x, y }): DrawShapeV1 => ({ is: 'oval', x, y, rx: 6 * by, ry: 6 * by, fill: 'black' }));
  let number = 0;
  const next = () => (number += 1);
  const few: Box[] | null = spots.length <= FEW ? [] : null;
  const marks = spots.map((spot) => {
    if (names === 'all') return written(spot, next, by, few);
    const { x, y, room, isTown } = spot;
    const size = Math.max(19, Math.min(26, (room / by) * 1.5)) * by;
    const shapes = [
      word(String(next()), x + (isTown ? 16 * by : 0), y - (isTown ? 12 * by : 0), {
        size,
        bold: true,
      }),
    ];
    return { shapes, told: null };
  });
  const told = names === 'none' ? [] : marks.flatMap((one) => one.told ?? []);
  const colours =
    regions && groups.length > 1 && names !== 'numbers'
      ? groups.map((group, at) => ({ group, color: REGIONS[at % REGIONS.length]! }))
      : [];
  const key = colours.flatMap(({ group, color }, at): DrawShapeV1[] => {
    const x = 14 + (at % 4) * (data.w / 4);
    const y = data.h + (30 + Math.floor(at / 4) * 34) * by;
    return [
      { is: 'rect', x, y: y - 11 * by, w: 30 * by, h: 22 * by, fill: color, thick: 2 },
      word(group, x + 40 * by, y, { size: 21 * by, align: 'left' }),
    ];
  });
  const under = data.h + (key.length ? (Math.ceil(colours.length / 4) * 34 + 18) * by : 0);
  const list = told.length ? listed(told, data.w, under, by) : { shapes: [], h: 0 };
  return {
    // The name of a town goes over the sea.
    w: data.w + (towns.length ? 170 * by : 0),
    h: under + list.h,
    paths,
    shapes: [
      ...towns,
      ...(names === 'none' ? [] : marks.flatMap(({ shapes }) => shapes)),
      ...key,
      ...list.shapes,
    ],
  };
}
