import {
  CLOUD_EDIT_BYTES_V1,
  splitNameV1,
  type CloudItemV1,
  type CloudOutcomeV1,
  type CloudTrailV1,
} from '../../../shared/teachers/cloud-v1';
import {
  above,
  change,
  CloudError,
  readContent,
  readFolder,
  sendFile,
  under,
} from './cloud-server';
import type { Way } from './past';
import { isAnswer } from './robot/in-document';
import { isWord } from './robot/words';
import { bringFolder } from './use-cloud';

/*
 * A copy of something, to another folder, to somebody else or to begin another with. Half of the exams of the school are
 * filled by Word with the list of the students, and the last of them stays written in the file, also where it is not seen:
 * a copy goes without it, and the file of the teacher stays as it is.
 */
/** What the school has of a file now. */
export async function itemNow(trail: CloudTrailV1, id: string): Promise<CloudItemV1 | undefined> {
  const folder = await readFolder(above(trail));
  return folder.state === 'folder' ? folder.items.find((one) => one.id === id) : undefined;
}
/** What came of a change that is of one thing alone, or why it did not. */
export function must(outcomes: readonly CloudOutcomeV1[]): readonly CloudOutcomeV1[] {
  const failed = outcomes.find((one) => !one.done);
  if (failed && !failed.done) throw new CloudError(failed.reason);
  return outcomes;
}
export const NAME_IS_OUT = ' Na cópia, o nome do aluno saiu.';
const mayHaveStudent = (item: CloudItemV1) =>
  item.kind === 'file' && isWord(item) && item.size <= CLOUD_EDIT_BYTES_V1;
/** What opens an exam; null for what is none. A form or a plan of a student has numbers too, and is nothing without whose it
 * is: an exam is where most of the questions have where to be answered. */
async function wordOfExam(item: CloudItemV1, file: ArrayBuffer) {
  if (!mayHaveStudent(item)) return null;
  const word = await import('./robot/word');
  const all = (await word.examOfWord(file))?.questions ?? [];
  const answered = all.filter(({ lines }) => lines.slice(1).some(isAnswer));
  return all.length > 1 && answered.length * 2 >= all.length ? word : null;
}
/** An exam without the name of a student; null when there is none in it, or when it does not open here. */
export async function withoutStudent(item: CloudItemV1, file: ArrayBuffer): Promise<Blob | null> {
  try {
    const word = await wordOfExam(item, file);
    const made = await word?.changeWord(file, [{ do: 'clean' }]);
    return typeof made === 'object' && made.cleaned ? made.file : null;
  } catch {
    return null;
  }
}
/** Whether the name of a student is written over an exam, or comes there from their list. */
export async function hasStudent(item: CloudItemV1, at: CloudTrailV1): Promise<boolean> {
  if (!mayHaveStudent(item)) return false;
  const file = await readContent(at, 'file');
  const head = (await (await wordOfExam(item, file))?.headOfWord(file)) ?? [];
  return head.some(
    ({ name, value, isMerged }) => name === 'student' && (isMerged || /\p{L}/u.test(value)),
  );
}

/** Microsoft makes a copy after it answers, and does not say which one it is: it is looked for in the folder, more than
 * once. */
const LOOKS_MS = [900, 2500, 5000, 9000];
/** "Prova.docx" or, with one of that name there, "Prova 1.docx"; "Prova final.docx" is another thing. */
function isCopyOf(name: string, of: string): boolean {
  const [stem, end] = splitNameV1(of);
  if (!name.startsWith(stem) || !name.endsWith(end)) return false;
  return /^(?: ?\(?\d+\)?)?$/u.test(name.slice(stem.length, name.length - end.length));
}
/** How to go back on a copy of some things; `before` is what there was in the folder. */
async function copiesIn(
  into: CloudTrailV1,
  before: readonly CloudItemV1[],
  some: readonly CloudItemV1[],
): Promise<string[]> {
  const old = new Set(before.map(({ id }) => id));
  for (const wait of LOOKS_MS) {
    await new Promise((next) => setTimeout(next, wait));
    const { items } = await bringFolder(into, true);
    const made = items.filter(
      ({ id, name }) => !old.has(id) && some.some((one) => isCopyOf(name, one.name)),
    );
    // With more of them than were made, one is somebody else's, and nobody knows which.
    if (made.length > some.length) return [];
    if (made.length === some.length) return made.map(({ id }) => id);
  }
  return [];
}
/** Copies some things to a folder; how to go back on it, and what is to be told of them. */
export async function copyInto(
  some: readonly { readonly item: CloudItemV1; readonly at: CloudTrailV1 }[],
  into: CloudTrailV1,
  isRobot = false,
): Promise<{ readonly ways: Promise<readonly Way[]>; readonly told: string }> {
  const all = await Promise.all(
    some.map(async ({ item, at }) => ({
      item,
      at,
      clean: mayHaveStudent(item)
        ? await withoutStudent(item, await readContent(at, 'file'))
        : null,
    })),
  );
  const made: string[] = [];
  for (const { item, clean } of all)
    if (clean) {
      const file = { name: item.name, body: clean, clash: 'rename' } as const;
      made.push((await sendFile(into, file, { isRobot })).id);
    }
  const same = all.filter(({ clean }) => !clean);
  const { items: before } = same.length ? await bringFolder(into, true) : { items: [] };
  if (same.length)
    must(
      await change({ operation: 'copy', items: same.map(({ at }) => at), into, robot: isRobot }),
    );
  const found = same.length
    ? copiesIn(
        into,
        [...before],
        same.map(({ item }) => item),
      )
    : Promise.resolve([]);
  return {
    told: made.length ? NAME_IS_OUT : '',
    ways: found.then((others) => {
      const ids = [...others, ...made];
      return ids.length
        ? [{ change: { operation: 'drop', items: ids.map((id) => under(into, id)) } } as const]
        : [];
    }),
  };
}
