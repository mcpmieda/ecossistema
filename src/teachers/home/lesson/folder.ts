import type { CloudItemV1, CloudTrailV1 } from '../../../../shared/teachers/cloud-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import { readFolder, TOP, under } from '../../cloud/cloud-server';
import { SCHOOL } from '../../school';
import { roman } from './titles';

/** Where the school keeps what is given in a trimester: "ATIVIDADES 2027", and in it "I TRIMESTRE". */
export const placeOf = (year: number, term: number) =>
  [`ATIVIDADES ${year}`, `${roman(term)} TRIMESTRE`] as const;
/** What is in the folder of a trimester; null when there is none yet, or no Nuvem. */
export async function folderOf(
  year: number,
  term: number,
): Promise<{ trail: CloudTrailV1; items: readonly CloudItemV1[] } | null> {
  if (!SCHOOL.cloud) return null;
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
  return found.state === 'folder' ? { trail, items: found.items } : null;
}
