import {
  CLOUD_MINE_V1,
  type CloudItemV1,
  type CloudTrailV1,
} from '../../../../shared/teachers/cloud-v1';
import { deviceOwner, deviceStore, keepIn } from '../../home/device';

/*
 * What was changed in a document and was not saved, written down on this device as the grades that wait are: the page
 * may be closed, or the phone may close it, and it is there again. It goes as soon as it is saved or let go of.
 */
/** What a paragraph, or a cell, will be: another text, nothing (null) and new ones under it. */
export type Edit = { readonly text: string | null; readonly below: readonly string[] };
export type Edits = ReadonlyMap<string, Edit>;
type Left = {
  readonly trail: CloudTrailV1;
  /** With the version that was read: in another one the places are not the same. */
  readonly item: CloudItemV1;
  readonly at: number;
  readonly edits: readonly (readonly [at: string, edit: Edit])[];
  /** It was about to be saved by itself. */
  readonly isSoon?: boolean;
};
const nameOf = () => `portal-do-professor-nuvem ${deviceOwner()}`;
const DAYS_MS = 14 * 86_400_000;
/** As many documents as are kept. */
const MOST = 8;

function all(): readonly Left[] {
  try {
    const kept = JSON.parse(deviceStore()?.getItem(nameOf()) ?? '[]') as readonly Left[];
    return kept.filter(
      ({ at, trail, edits }) => at > Date.now() - DAYS_MS && trail && edits.length,
    );
  } catch {
    return [];
  }
}
export function keepLeft(
  trail: CloudTrailV1,
  item: CloudItemV1,
  edits: Edits,
  isSoon: boolean,
): void {
  const before = all();
  const others = before.filter((one) => one.item.id !== item.id);
  if (!edits.size && others.length === before.length) return;
  const own = edits.size ? [{ trail, item, at: Date.now(), edits: [...edits], isSoon }] : [];
  keepIn(deviceStore(), nameOf(), JSON.stringify([...own, ...others].slice(0, MOST)));
}
export const leftOf = (id: string): Left | null => all().find(({ item }) => item.id === id) ?? null;
/** The last one of the teacher's own, to be open again as they come. */
export const lastLeft = (): Left | null =>
  all().find(({ trail }) => trail.from === CLOUD_MINE_V1) ?? null;
/** What was written in them, to be told when there is no more place for it. */
export const textOfLeft = ({ edits }: Left): string =>
  edits
    .flatMap(([, { text, below }]) => [text, ...below])
    .filter(Boolean)
    .join(' / ');
