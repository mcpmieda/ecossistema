import type { CloudItemV1, CloudTrailV1 } from '../../../shared/teachers/cloud-v1';
import { under } from './cloud-server';
import { goInto } from './use-cloud';

/** A file that is open over the page of the Nuvem. */
export type Viewed = { readonly trail: CloudTrailV1; readonly item: CloudItemV1 };
let last: Viewed | null = null;
/** What was open over the page: it is there again when the teacher comes back from another one. */
export const lastViewed = () => last;
export const keepViewed = (viewed: Viewed | null): void => {
  last = viewed;
};
/** Goes from another page to a file of this folder. */
export function goToFile(folder: CloudTrailV1, item: CloudItemV1): void {
  keepViewed({ trail: under(folder, item.id), item });
  goInto(folder);
}
