import {
  CLOUD_PDF_BYTES_V1,
  splitNameV1,
  type CloudTrailV1,
} from '../../../../../shared/teachers/cloud-v1';
import { graphDefaultsV1 } from '../../../../graph/request-policy-v1';
import { readBoundedV1 } from '../../../onedrive-sync/graph-drive-v1';
import { CLOUD_BIN_V1 } from './bin-v1';
import { answerV1, DOWNLOAD_V1 } from './cloud-files-v1';
import { inBaseV1 } from './cloud-v1';
import type { DriveItemV1, TeachersDriveV1 } from './drive-v1';
import type { CloudEntryV1 } from './folders-v1';
import { CloudRefusedV1, followOneV1 } from './trail-v1';

/*
 * A document larger than Microsoft turns into a PDF. The page makes a copy of it with its pictures smaller, and here that
 * one becomes the PDF that is shown. The copy is in the OneDrive only meanwhile, where no teacher sees it, and nothing of
 * it is left.
 */
/** Beside the bins of the teachers, and of none of them. */
const PLACE = 'PARA MOSTRAR';
const PDF_BYTES = 40 * 1024 * 1024;
/** No request lives this long: what is older was left there by one that was cut short. */
const OLD_MS = 60_000;
/** Somebody else is seeing the same file now: two copies of it are never there at once. */
const WAITS_MS = [1_500, 3_000, 6_000];

async function eraseV1(drive: TeachersDriveV1, some: readonly DriveItemV1[]): Promise<void> {
  if (!some.length) return;
  const results = await drive.change(some.map(({ id }) => ({ kind: 'erase', id })));
  const left = some.filter((_, index) => !results[index]!.done);
  // Where Microsoft does not let it, by the way of everything else: it goes to the bin that only the school opens.
  if (left.length) await drive.change(left.map(({ id, tag }) => ({ kind: 'remove', id, tag })));
}
async function sweepV1(drive: TeachersDriveV1, place: string): Promise<void> {
  const { inside } = await drive.look([], place);
  await eraseV1(
    drive,
    inside.filter(({ changedAt }) => Date.parse(changedAt) < Date.now() - OLD_MS),
  );
}
async function putV1(
  drive: TeachersDriveV1,
  into: string,
  name: string,
  bytes: Uint8Array<ArrayBuffer>,
): Promise<DriveItemV1> {
  for (const wait of [...WAITS_MS, null]) {
    const opened = await drive.startUpload({ into, name, clash: 'fail' });
    const sent =
      'reason' in opened
        ? ({ done: false, reason: opened.reason } as const)
        : await drive.sendPart(opened.to, 0, bytes.length, bytes).catch(async (cause) => {
            // It may have arrived, and only the answer not.
            const there = await drive.named(into, name).catch(() => null);
            if (there) await eraseV1(drive, [there]).catch(() => undefined);
            throw cause;
          });
    if (sent?.done && sent.item) return sent.item;
    const reason = sent && !sent.done ? sent.reason : 'away';
    if (reason !== 'taken') throw new CloudRefusedV1(reason);
    if (wait) await graphDefaultsV1.sleep(wait);
  }
  throw new CloudRefusedV1('away');
}

/** The pages of a file the teacher sees, out of the copy the page made of it. */
export function showLightV1(
  entry: CloudEntryV1,
  { from, ids }: CloudTrailV1,
  bytes: Uint8Array<ArrayBuffer>,
): Promise<Response> {
  return inBaseV1(entry, from, async (base) => {
    const { drive } = entry;
    const { item } = await followOneV1(drive, base, ids);
    if (item.kind !== 'file') throw new CloudRefusedV1('gone');
    if (!bytes.length) throw new CloudRefusedV1('empty');
    if (bytes.length > CLOUD_PDF_BYTES_V1) throw new CloudRefusedV1('too-large');
    const bin = await drive.ensure(null, CLOUD_BIN_V1);
    const place = await drive.ensure(bin.id, PLACE);
    const [copy] = await Promise.all([
      putV1(drive, place.id, item.id + splitNameV1(item.name)[1], bytes),
      sweepV1(drive, place.id).catch(() => undefined),
    ]);
    try {
      const pdf = await readBoundedV1(await drive.asPdf(copy.id), PDF_BYTES);
      return answerV1(new Response(pdf), {
        type: DOWNLOAD_V1,
        name: `${item.name}.pdf`,
        isSaved: true,
      });
    } finally {
      // What does not go now goes with the next one that is shown.
      await eraseV1(drive, [copy]).catch(() => undefined);
    }
  });
}
