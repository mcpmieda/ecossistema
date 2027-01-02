import type { FilesOrderV1 } from '../../../../shared/teachers/cloud-v1';
import { filesRobot, type Files } from './use-files-robot';

/*
 * The files from any other page of the portal: what is only found or read takes nobody out of where they are
 * (BN-DEC-229). What opens or changes something is for the page of the Nuvem.
 */
const stays = async () => false;
const nothing = () => undefined;
const CLOSED: Files = {
  trail: null,
  sort: 'name',
  found: null,
  open: null,
  chosen: [],
  people: null,
  school: [],
  onOpen: stays,
  onGo: stays,
  onFind: stays,
  onThere: nothing,
  onNamed: nothing,
  onSave: stays,
  onSaveHere: stays,
  onChanged: nothing,
};
export const afarHand = filesRobot({ current: CLOSED });
const FROM_AFAR: ReadonlySet<FilesOrderV1['do']> = new Set([
  'find',
  'read',
  'who',
  'size',
  'dropped',
]);
/** What is looked for at the end of a request is for the teacher to see in the Nuvem. */
export const isFromAfar = (steps: readonly FilesOrderV1[], isLast: boolean) =>
  steps.every((step) => FROM_AFAR.has(step.do) && !(isLast && step.do === 'find'));
