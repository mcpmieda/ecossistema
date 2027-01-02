import {
  CLOUD_PDF_BYTES_V1,
  type CloudItemV1,
  type CloudTrailV1,
} from '../../../shared/teachers/cloud-v1';
import { CloudError, readContent, showLight } from './cloud-server';
import { canReadHere, type Paper } from './editor/paper';
import { kindOf } from './kinds';

/*
 * The pages of a file as a PDF. What is of the Office Microsoft draws, up to 2 MB; of a larger one it draws a copy made
 * here, with the pictures smaller, and the file of the teacher stays as it is.
 */
/** Larger than this, none is brought whole to the page. */
const MOST = 60 * 1024 * 1024;
export const isTooLarge = ({ size }: CloudItemV1) => size > MOST;
/** The last ones, each while the file is the same: coming back to one, its pages are there at once. */
const KEPT = 6;
const kept = new Map<string, Promise<ArrayBuffer>>();
function keep(key: string, pages: Promise<ArrayBuffer>): void {
  kept.set(key, pages);
  for (const old of [...kept.keys()].slice(0, -KEPT)) kept.delete(old);
}
async function drawLight(trail: CloudTrailV1, item: CloudItemV1, document: Paper | null) {
  const file =
    document && canReadHere(item) ? await document.file() : await readContent(trail, 'file');
  const { lightCopy } = await import('./robot/light');
  const copy = await lightCopy(file, CLOUD_PDF_BYTES_V1).catch(() => null);
  if (!copy) throw new CloudError('too-large');
  return showLight(trail, copy);
}
export async function pagesOf(
  trail: CloudTrailV1,
  item: CloudItemV1,
  /** When it is open here. */
  document: Paper | null,
  signal: AbortSignal,
): Promise<ArrayBuffer> {
  if (kindOf(item).shown !== 'office') return readContent(trail, 'file', signal);
  const key = `${item.id} ${item.version}`;
  const known = kept.get(key);
  // Whoever draws them takes the bytes away.
  if (known) return (await known).slice(0);
  if (item.size <= CLOUD_PDF_BYTES_V1) {
    const pages = await readContent(trail, 'pdf', signal);
    keep(key, Promise.resolve(pages));
    return pages.slice(0);
  }
  // It goes on when the teacher leaves: two of them are never made at once.
  const pages = drawLight(trail, item, document);
  keep(key, pages);
  pages.catch(() => kept.delete(key));
  return (await pages).slice(0);
}
