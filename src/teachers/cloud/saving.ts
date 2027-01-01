import {
  CLOUD_ZIP_BYTES_V1,
  CLOUD_ZIP_FILES_V1,
  type CloudItemV1,
  type CloudTrailV1,
} from '../../../shared/teachers/cloud-v1';
import { readWhole, save, whyOf } from './cloud-server';
import { sizeText } from './kinds';
import { trailOf } from './use-cloud';

/** What the page is told while something is saved. */
type Tells = {
  readonly onDone: (line: string) => void;
  readonly onTell: (line: string) => void;
  /** It does not come at once: the teacher is shown it in parts. */
  readonly onTooLarge: (big: TooLarge) => void;
};
/** A folder with more than what comes in one .zip, and how much that is. */
export type TooLarge = {
  readonly trail: CloudTrailV1;
  readonly name: string;
  readonly much: string;
};
export const ZIP_LIMIT = sizeText(CLOUD_ZIP_BYTES_V1);

/** A folder with all there is in it, in one .zip: how much it is comes first, for what does not fit to be told. Whether
 * it is coming. */
export async function saveFolder(
  trail: CloudTrailV1,
  name: string,
  { onDone, onTell, onTooLarge }: Tells,
): Promise<boolean> {
  onDone(`${name}: juntando os arquivos.`);
  try {
    const { bytes, files, notebooks } = await readWhole(trail);
    if (files === 0) {
      onTell(`${name}: não há arquivos para baixar.`);
      return false;
    }
    if (files === null || bytes > CLOUD_ZIP_BYTES_V1) {
      const much = files === null ? `mais de ${CLOUD_ZIP_FILES_V1} arquivos` : sizeText(bytes);
      onTooLarge({ trail, name, much });
      return false;
    }
    save(trail, `${name}.zip`, 'zip');
    const count = files === 1 ? '1 arquivo' : `${files} arquivos`;
    const left = notebooks ? ' O que é do OneNote fica de fora.' : '';
    onDone(`Baixando ${name}.zip: ${count}, ${sizeText(bytes)}.${left}`);
    return true;
  } catch (cause) {
    onTell(`${name}: ${whyOf(cause)}`);
    return false;
  }
}
/** One at a time: a browser does not take many at once. */
const SAVES_MS = 600;
/** Whether all of them are coming. */
export async function saveAll(
  some: readonly CloudItemV1[],
  from: CloudTrailV1,
  tells: Tells,
): Promise<boolean> {
  let isAll = true;
  for (const [index, item] of some.entries()) {
    if (index) await new Promise((next) => setTimeout(next, SAVES_MS));
    const trail = trailOf(from, item);
    if (item.kind === 'folder') isAll = (await saveFolder(trail, item.name, tells)) && isAll;
    else save(trail, item.name);
  }
  return isAll;
}
