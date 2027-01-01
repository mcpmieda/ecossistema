import type { CloudItemV1 } from '../../../../shared/teachers/cloud-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import { readFolder, TOP, under } from '../../cloud/cloud-server';
import { SCHOOL } from '../../school';
import { nextActivity, roman, type Of } from './titles';

/** Where the school keeps what is given in a trimester: "ATIVIDADES 2027", and in it "I TRIMESTRE". */
export const placeOf = (year: number, term: number) =>
  [`ATIVIDADES ${year}`, `${roman(term)} TRIMESTRE`] as const;
/** What is in the folder of a trimester; null when there is none yet. */
async function folderOf(
  year: number,
  term: number,
): Promise<{ items: readonly CloudItemV1[]; isCut: boolean } | null> {
  let trail = TOP;
  let found = await readFolder(trail);
  for (const name of placeOf(year, term)) {
    if (found.state !== 'folder') return null;
    const next = found.items.find(
      (item) => item.kind === 'folder' && plainV1(item.name).trim() === plainV1(name),
    );
    if (!next) return null;
    trail = under(trail, next.id);
    found = await readFolder(trail);
  }
  return found.state === 'folder' ? found : null;
}
/** A Nuvem takes some seconds at the most. */
const COUNTS_MS = 8000;
/** Which activity is the next one in a trimester; null when it cannot be known, without the Nuvem or with more in the
 * folder than it tells: it is asked, and never guessed. */
export async function nextIn(of: Of): Promise<number | null> {
  if (!SCHOOL.cloud) return null;
  const late = new Promise<null>((done) => {
    setTimeout(done, COUNTS_MS, null);
  });
  const counted = folderOf(SCHOOL.year, of.term).then((found) => {
    if (found?.isCut) return null;
    return nextActivity(found?.items.map(({ name }) => name) ?? [], of);
  });
  return Promise.race([counted, late]).catch(() => null);
}
