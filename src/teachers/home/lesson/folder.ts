import type {
  CloudFolderV1,
  CloudItemV1,
  CloudTrailV1,
} from '../../../../shared/teachers/cloud-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import { change, CloudError, readFolder, TOP, under } from '../../cloud/cloud-server';
import { must } from '../../cloud/copies';
import { SCHOOL } from '../../school';
import { nextActivity, roman, type Of } from './titles';

/** Where the school keeps what is given in a trimester: "ATIVIDADES 2027", and in it "I TRIMESTRE". */
export const placeOf = (year: number, term: number) =>
  [`ATIVIDADES ${year}`, `${roman(term)} TRIMESTRE`] as const;
export type Place = ReturnType<typeof placeOf>;
async function opened(trail: CloudTrailV1): Promise<CloudFolderV1> {
  const found = await readFolder(trail);
  if (found.state !== 'folder') throw new CloudError('closed');
  return found;
}
const calledIn = ({ items }: CloudFolderV1, name: string): CloudItemV1 | undefined =>
  items.find((item) => item.kind === 'folder' && plainV1(item.name).trim() === plainV1(name));
/** What is in the folder of a trimester; null when there is none yet. */
async function folderOf(place: Place): Promise<CloudFolderV1 | null> {
  let trail = TOP;
  let found = await opened(trail);
  for (const name of place) {
    const next = calledIn(found, name);
    if (!next) return null;
    trail = under(trail, next.id);
    found = await opened(trail);
  }
  return found;
}
/** The way to the folder of a trimester, made when there is none. */
export async function wayTo(place: Place): Promise<CloudTrailV1> {
  let trail = TOP;
  let isNew = false;
  for (const name of place) {
    // In one that was just made there is nothing to look for.
    const there: CloudItemV1 | undefined = isNew ? undefined : calledIn(await opened(trail), name);
    isNew = !there;
    trail = under(
      trail,
      there?.id ?? (await changed({ operation: 'folder', into: trail, name })).id,
    );
  }
  return trail;
}
/** What one thing is, once it was changed. */
export async function changed(request: Parameters<typeof change>[0]): Promise<CloudItemV1> {
  const [outcome] = must(await change({ ...request, robot: true }));
  if (outcome?.done && outcome.item) return outcome.item;
  throw new CloudError('away');
}
/** A Nuvem takes some seconds at the most. */
const COUNTS_MS = 8000;
/** Which activity is the next one in a trimester, by its folder or by the one that is open `at`; null when it cannot be known, without the Nuvem or with more in the
 * folder than it tells: it is asked, and never guessed. */
export async function nextIn(of: Of, at: CloudTrailV1 | null = null): Promise<number | null> {
  if (!SCHOOL.cloud) return null;
  const late = new Promise<null>((done) => {
    setTimeout(done, COUNTS_MS, null);
  });
  const folder = at ? opened(at) : folderOf(placeOf(SCHOOL.year, of.term));
  const counted = folder.then((found) => {
    if (found?.isCut) return null;
    return nextActivity(found?.items.map(({ name }) => name) ?? [], of);
  });
  return Promise.race([counted, late]).catch(() => null);
}
