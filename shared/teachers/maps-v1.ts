/*
 * The maps of the sheet of a lesson (BN-DEC-234). Each outline is the true one, out of public data, and is kept in the
 * project: nobody draws one, and Claude only says which it is and what stands out in it.
 */
import type { DrawColourV1 } from './drawing-v1';

export const MAPS_V1 = {
  bahia: 'Bahia',
  brasil: 'Brasil',
  'america-do-sul': 'América do Sul',
  'america-do-norte': 'América do Norte e Central',
  africa: 'África',
  europa: 'Europa',
  asia: 'Ásia',
  oceania: 'Oceania',
  mundo: 'Mundo',
} as const;
export type MapIdV1 = keyof typeof MAPS_V1;
export const MAP_IDS_V1 = Object.keys(MAPS_V1) as [MapIdV1, ...MapIdV1[]];
/** What is written on it: the name of each place, a number in the place of it, or nothing. */
export const MAP_NAMES_V1 = ['all', 'none', 'numbers'] as const;
export const MAP_PLACES_V1 = 60;
export type MapPaintV1 = { place: string; color: DrawColourV1 };
export type MapV1 = {
  of: MapIdV1;
  names: (typeof MAP_NAMES_V1)[number];
  /** The only places that have a name, or a number; without any, all of them do. */
  mark: readonly string[];
  paint: readonly MapPaintV1[];
  /** Each region, or each continent, in a colour of its own. */
  regions: boolean;
  /** With the capitals, or the largest towns. */
  cities: boolean;
};
export const mapOfV1 = (of: MapIdV1): MapV1 => ({
  of,
  names: 'all',
  mark: [],
  paint: [],
  regions: false,
  cities: false,
});

/** As each is kept in the project. */
export type MapDataV1 = {
  /** Who made it known. */
  source: string;
  w: number;
  h: number;
  areas: readonly {
    id: string;
    name: string;
    /** The region, or the continent. */
    group?: string;
    /** Where its name goes, and how far from there its borders are. */
    at: readonly number[];
    room: number;
    /** Its outline, as a path. */
    d: string;
  }[];
  points?: readonly { name: string; group?: string; at: readonly number[] }[];
  /** Names over many areas at once: the continents, in the world. */
  labels?: readonly { name: string; at: readonly number[] }[];
};
/** The page of each of them, for the student to go to. */
export const MAP_SOURCES_V1: Readonly<Record<string, string>> = {
  IBGE: 'https://www.ibge.gov.br/',
  'Natural Earth': 'https://www.naturalearthdata.com/',
};
