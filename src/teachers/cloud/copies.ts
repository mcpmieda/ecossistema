import {
  splitNameV1,
  type CloudItemV1,
  type CloudTrailV1,
} from '../../../shared/teachers/cloud-v1';
import { under } from './cloud-server';
import type { Way } from './past';
import { bringFolder } from './use-cloud';

/** Microsoft makes a copy after it answers, and does not say which one it is: it is looked for in the folder, more than
 * once. */
const LOOKS_MS = [900, 2500, 5000, 9000];
/** How to go back on a copy of some things; `before` is what there was in the folder. */
export async function copiesIn(
  into: CloudTrailV1,
  before: readonly CloudItemV1[],
  some: readonly CloudItemV1[],
): Promise<Way[]> {
  const old = new Set(before.map(({ id }) => id));
  const stems = some.map(({ name }) => splitNameV1(name)[0]);
  for (const wait of LOOKS_MS) {
    await new Promise((next) => setTimeout(next, wait));
    const { items } = await bringFolder(into, true);
    const made = items.filter(
      ({ id, name }) => !old.has(id) && stems.some((stem) => name.startsWith(stem)),
    );
    if (made.length >= some.length)
      return [{ change: { operation: 'drop', items: made.map(({ id }) => under(into, id)) } }];
  }
  return [];
}
