import {
  MOMENT_MOST_V1,
  type MomentV1,
  type WAITS_V1,
} from '../../../../shared/teachers/moment-v1';
import type { FilesHand } from '../../cloud/robot/hand';
import { subjectName } from '../../subjects';
import type { Known } from '../answers';
import { FINGER } from '../device';

/*
 * The page as it is when a request is made (BN-DEC-210), before the request changes anything of it. Nobody is in it by
 * their name: a student is the class and the number.
 */
type Named = readonly (readonly [name: string, as: RegExp])[];
const SYSTEMS: Named = [
  ['iPhone', /iPhone(?:.* OS (\d+_\d+))?/u],
  ['iPad', /iPad(?:.* OS (\d+_\d+))?/u],
  // What Chrome says of a phone is always "Android 10; K".
  ['Android', /Android(?: (\d+)(?!\d|; K\)))?/u],
  ['Windows', /Windows/u],
  ['Chromebook', /CrOS/u],
  ['Mac', /Macintosh/u],
  ['Linux', /Linux/u],
];
/** Each of them also says that it is the ones after it. */
const BROWSERS: Named = [
  ['Edge', /Edg(?:A|iOS)?\/(\d+)/u],
  ['Samsung Internet', /SamsungBrowser\/(\d+)/u],
  ['Opera', /OPR\/(\d+)/u],
  ['Firefox', /(?:Firefox|FxiOS)\/(\d+)/u],
  ['Chrome', /(?:Chrome|CriOS)\/(\d+)/u],
  ['Safari', /Version\/(\d+)/u],
];
function namedIn(agent: string, all: Named): string {
  for (const [name, as] of all) {
    const found = as.exec(agent);
    if (found) return [name, found[1]?.replace('_', '.')].filter(Boolean).join(' ');
  }
  return 'outro';
}
export const deviceOf = (agent: string, file: string): Omit<MomentV1['device'], 'kind'> => ({
  system: namedIn(agent, SYSTEMS),
  browser: namedIn(agent, BROWSERS),
  version: /-([\w-]{6,12})\.js$/u.exec(file)?.[1] ?? 'local',
});
const DEVICE: MomentV1['device'] = {
  kind: FINGER.matches ? 'phone' : 'computer',
  ...deviceOf(navigator.userAgent, import.meta.url),
};

const WINDOWS = [
  ['.nv-viewer', 'file'],
  ['.tl', 'history'],
  ['.nw-on, .ac', 'activity'],
  ['.tw-drawer', 'lesson'],
  ['[role="dialog"]:not(.tr-drawer)', 'other'],
] as const;
/** What is open over the page and, of a file, only how its name ends. */
function windowNow(): Pick<MomentV1['at'], 'window' | 'file'> {
  const [at, window = null] = WINDOWS.find(([one]) => document.querySelector(one)) ?? [];
  const name = window === 'file' && document.querySelector(at!)!.getAttribute('aria-label');
  return { window, file: (name && /\.(\w{1,8})$/u.exec(name)?.[1]?.toLowerCase()) || null };
}

type Wait = (typeof WAITS_V1)[number];
export type Now = {
  known: Known;
  page: string;
  /** Who is open, by their id. */
  student: string | null;
  /** The folder of the Nuvem that is open. */
  folder?: ReturnType<FilesHand['folder']>;
  /** What waits for a yes: the first of them is the one that is asked about. */
  waits: readonly (readonly [what: Wait, isThere: boolean])[];
};
/** Of what was said out loud; `quiet` only of the live voice. */
type Said = { others: readonly string[]; dropped?: readonly string[]; quiet?: number };
export function momentNow({ known, page, student, folder, waits }: Now, said?: Said): MomentV1 {
  const { group, inSight, isYear, termOf, grades } = known;
  const one = grades[group.id]!.find(({ id }) => id === student);
  const some = (texts: readonly string[] = []) =>
    texts
      .map((one) => one.trim().slice(0, MOMENT_MOST_V1.other))
      .filter(Boolean)
      .slice(0, MOMENT_MOST_V1.others);
  const dropped = some(said?.dropped);
  return {
    v: 1,
    at: {
      page,
      class: inSight ? group.label : null,
      subject: inSight ? subjectName(group.subject) : null,
      term: isYear ? 'year' : termOf(group.id).id,
      student: one ? `${group.label}:${one.number}` : null,
      ...windowNow(),
      ...(folder && { folder: { deep: folder.trail.ids.length, many: folder.names.length } }),
      waits: waits.find(([, isThere]) => isThere)?.[0] ?? null,
    },
    read: null,
    voice: said
      ? {
          others: some(said.others),
          quiet: said.quiet ?? null,
          ...(dropped.length && { dropped }),
        }
      : null,
    device: DEVICE,
  };
}
