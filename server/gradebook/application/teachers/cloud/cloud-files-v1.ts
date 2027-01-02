import { CLOUD_PDF_BYTES_V1, type CloudTrailV1 } from '../../../../../shared/teachers/cloud-v1';
import { NO_STORE_HEADERS_V1 } from '../../../../http/security';
import { inBaseV1 } from './cloud-v1';
import type { DriveItemV1 } from './drive-v1';
import type { CloudEntryV1 } from './folders-v1';
import { CloudRefusedV1, followOneV1 } from './trail-v1';
import { zippedV1 } from './tree-v1';

/*
 * The content of a file, always through here: Microsoft's own address of it opens without an account. What the page
 * shows by itself is of a few kinds; anything else, and above all what could run, only comes as a download.
 */
const SHOWN: Readonly<Record<string, string>> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  mov: 'video/quicktime',
  webm: 'video/webm',
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  ogg: 'audio/ogg',
  opus: 'audio/ogg',
  wav: 'audio/wav',
};
/** Read by the page's own script, and never opened as a page. */
export const DOWNLOAD_V1 = 'application/octet-stream';
const endOf = (name: string) => name.toLowerCase().split('.').at(-1)!;

/** What is asked of a file: the whole of it (`file`, the only one that is saved), to be shown, as a PDF or as a
 * picture of it; and of a folder, all there is in it (`zip`). */
export const CLOUD_VIEWS_V1 = ['file', 'show', 'pdf', 'picture', 'zip'] as const;
export type CloudViewV1 = (typeof CLOUD_VIEWS_V1)[number];

export function answerV1(
  {
    status = 200,
    headers,
    body,
  }: Pick<Response, 'body'> & Partial<Pick<Response, 'status' | 'headers'>>,
  { type, name, isSaved }: { type: string; name: string; isSaved: boolean },
): Response {
  // An apostrophe has a meaning there: "Notas d'Ávila.xlsx".
  const called = encodeURIComponent(name).replaceAll("'", '%27');
  const answer = new Headers({
    ...NO_STORE_HEADERS_V1,
    'Content-Type': type,
    'Content-Disposition': `${isSaved ? 'attachment' : 'inline'}; filename*=UTF-8''${called}`,
  });
  // What comes packed is opened on the way, and is no longer as long as it said.
  const isPacked = headers?.has('Content-Encoding');
  for (const kept of ['Content-Length', 'Content-Range', 'Accept-Ranges']) {
    const value = isPacked ? null : headers?.get(kept);
    if (value) answer.set(kept, value);
  }
  return new Response(body, { status, headers: answer });
}

async function viewV1(
  { drive }: CloudEntryV1,
  item: DriveItemV1,
  how: CloudViewV1,
  range: string | null,
): Promise<Response> {
  const { id, name, size } = item;
  if (how === 'picture') {
    const picture = (await drive.pictures([id], 'large')).get(id);
    if (!picture) throw new CloudRefusedV1('away');
    return answerV1(new Response(picture.bytes), { type: picture.type, name, isSaved: false });
  }
  if (how === 'pdf') {
    if (size > CLOUD_PDF_BYTES_V1) throw new CloudRefusedV1('too-large');
    return answerV1(await drive.asPdf(id), {
      type: DOWNLOAD_V1,
      name: `${name}.pdf`,
      isSaved: true,
    });
  }
  const type = how === 'show' ? SHOWN[endOf(name)] : undefined;
  return answerV1(await drive.open(item, range), {
    type: type ?? DOWNLOAD_V1,
    name,
    isSaved: !type,
  });
}

export function openFileV1(
  entry: CloudEntryV1,
  { from, ids }: CloudTrailV1,
  how: CloudViewV1,
  range: string | null,
): Promise<Response> {
  return inBaseV1(entry, from, async (base) => {
    const { item } = await followOneV1(entry.drive, base, ids);
    if (item.kind !== (how === 'zip' ? 'folder' : 'file')) throw new CloudRefusedV1('gone');
    if (how !== 'zip') return viewV1(entry, item, how, range);
    return answerV1(
      { body: await zippedV1(entry.drive, item, base.hides) },
      { type: 'application/zip', name: `${item.name}.zip`, isSaved: true },
    );
  });
}
