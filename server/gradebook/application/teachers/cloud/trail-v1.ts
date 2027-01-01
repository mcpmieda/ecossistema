import type { CloudRefusalV1 } from '../../../../../shared/teachers/cloud-v1';
import type { DriveItemV1, TeachersDriveV1 } from './drive-v1';

/*
 * What keeps each teacher in their own folder. The app reaches the whole OneDrive of the Secretaria, so a request
 * never says where something is: it says the way down to it, by ids, and here the whole way is read again, in one
 * trip, and every one of them has to be in the one before. Nothing is compared by name or by address.
 */

/** Nothing of the request is done, and the page says why. */
export class CloudRefusedV1 extends Error {
  constructor(readonly reason: CloudRefusalV1) {
    super(reason);
  }
}

/** Where a way may begin. */
export type CloudBaseV1 = {
  /** The ids from a folder of the school down to the one where it begins, which comes last. */
  readonly ids: readonly string[];
  /** The folder the first of a way has to be in; null for what the school itself chose, whatever it is in. */
  readonly within: string | null;
  /** What was sent: every way begins with it, and nothing beside it is reached. Null in the teacher's own folder. */
  readonly only: string | null;
  /** What of it the teacher changes: everything; in a folder of everybody, where all of them put things, only
   * their own; or nothing, because it is of somebody else. */
  readonly changes: 'all' | 'own' | 'none';
  /** Whether the person's own account opens it at Microsoft. */
  readonly opens: boolean;
  /** Never reached nor seen by it, wherever the Secretaria puts it: the folder that has those of the teachers. */
  readonly hides: string | null;
};
/** Something and the folders down to it, from the one where the way begins. */
export type FollowedV1 = {
  readonly item: DriveItemV1;
  readonly way: readonly DriveItemV1[];
};

const isId = (id: string) => /^[A-Za-z0-9!_-]{8,120}$/u.test(id);
/** Deeper than any folder of the school, and as much as is read in few trips. */
const DEEP = 40;

/** Whether each one of a way is in the one before it, and all but the last are folders. */
function holdsV1(
  base: CloudBaseV1,
  ids: readonly string[],
  read: ReadonlyMap<string, DriveItemV1 | null>,
): boolean {
  return ids.every((id, index) => {
    const item = read.get(id);
    if (!item) return false;
    if (index < ids.length - 1 && item.kind !== 'folder') return false;
    const within = index === 0 ? base.within : ids[index - 1]!;
    return within === null || item.parent === within;
  });
}

/**
 * Each of these ways (the ids after where they begin), read now and followed to its end; with `inside`, also what
 * is in the folder at the end of the only one. One that does not hold is refused, and with it the request: it is
 * of somebody else, or it is not there any more.
 */
export async function followV1(
  drive: TeachersDriveV1,
  base: CloudBaseV1,
  trails: readonly (readonly string[])[],
  { inside = false }: { inside?: boolean } = {},
): Promise<{ followed: FollowedV1[]; inside: DriveItemV1[]; isCut: boolean }> {
  if (base.only !== null && trails.some(([first]) => first !== base.only))
    throw new CloudRefusedV1('gone');
  const ways = trails.map((ids) => [...base.ids, ...ids]);
  for (const ids of ways)
    // The same one twice is a way that goes round.
    if (ids.length > DEEP || !ids.every(isId) || new Set(ids).size !== ids.length)
      throw new CloudRefusedV1('gone');
  if (base.hides !== null && ways.flat().includes(base.hides)) throw new CloudRefusedV1('gone');
  const wanted = [...new Set(ways.flat())];
  const last = inside ? ways[0]!.at(-1)! : undefined;
  const seen = await drive.look(wanted, last);
  const read = new Map(wanted.map((id, index) => [id, seen.items[index] ?? null]));
  const followed = ways.map((ids) => {
    if (!holdsV1(base, ids, read)) throw new CloudRefusedV1('gone');
    return {
      item: read.get(ids.at(-1)!)!,
      way: ids.slice(base.ids.length).map((id) => read.get(id)!),
    };
  });
  if (last && followed[0]!.item.kind !== 'folder') throw new CloudRefusedV1('gone');
  return {
    followed,
    // What a shortcut shows as its own is in another folder.
    inside: seen.inside.filter((item) => item.parent === last && item.id !== base.hides),
    isCut: seen.isCut,
  };
}
/** One way alone. */
export async function followOneV1(
  drive: TeachersDriveV1,
  base: CloudBaseV1,
  ids: readonly string[],
): Promise<FollowedV1> {
  return (await followV1(drive, base, [ids])).followed[0]!;
}

/** The way from a folder down to something in it, found from below; null when it is not in there. */
export async function climbV1(
  drive: TeachersDriveV1,
  folder: string,
  id: string,
): Promise<string[] | null> {
  const ids = [id];
  while (ids.length <= DEEP) {
    const { items } = await drive.look([ids[0]!]);
    const above = items[0]?.parent;
    if (!above) return null;
    if (above === folder) return ids;
    ids.unshift(above);
  }
  return null;
}
