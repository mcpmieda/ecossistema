import { z } from 'zod';
import type { CloudReadV1, CloudReviewedV1 } from '../../../../../shared/teachers/cloud-v1';
import { maskerV1, PRIVATE_V1 } from '../../../../../shared/teachers/names-v1';
import { payAskV1 } from '../asks-v1';
import { readRequestV1, takeTurnV1 } from '../assistant-v1';
import { CLOUD_REVIEW_RULES_V1 } from './cloud-review-rules-v1';
import { fileWordsV1 } from './file-words-v1';
import type { CloudEntryV1 } from './folders-v1';

/*
 * A test in the Nuvem, looked through for what is wrong in it. No name of a student leaves the school, nor a CPF, a
 * telephone or an e-mail: each is changed for a mark, and put back as it was written.
 */
/** What is long to read takes its time. */
const WITHIN_MS = 75_000;

const MARK = /\{P(\d+)(?:-(\d+))?\}/gu;
type PersonV1 = { readonly code: string; readonly number: number };
const keyOfV1 = (who: readonly PersonV1[]) =>
  who.map(({ code, number }) => `${code}:${number}`).join();
/** Changes each name for a mark and puts them back: one for each person, and another for each way their name is
 * written, so that it goes back letter by letter. With `isOf`, only the names it says are theirs. */
export function marksV1<Named extends PersonV1 & { readonly name: string }>(
  circles: readonly (readonly Named[])[],
  isOf: (name: string, who: readonly Named[], before: string, after: string) => boolean = () =>
    true,
) {
  const people: string[] = [];
  const written: string[][] = [];
  const placeIn = (list: string[], one: string) => {
    const at = list.indexOf(one);
    return at < 0 ? list.push(one) - 1 : at;
  };
  const markFor = (text: string, of: string) => {
    const person = placeIn(people, of);
    if (person === written.length) written.push([]);
    const way = placeIn(written[person]!, text);
    const mark = `P${person + 1}`;
    return way ? `{${mark}-${way + 1}}` : `{${mark}}`;
  };
  const markOf = (...[name, who, ...around]: Parameters<typeof isOf>) =>
    isOf(name, who, ...around) ? markFor(name, keyOfV1(who)) : name;
  const hides = (found: string) => markFor(found, found);
  const all = (heard: boolean) => {
    const masked = maskerV1(circles, { refOf: () => '', heard, markOf });
    return (text: string) => masked(text.replace(PRIVATE_V1, hides));
  };
  const back = (text: string) =>
    text.replace(
      MARK,
      (mark, person: string, way = '1') => written[Number(person) - 1]?.[Number(way) - 1] ?? mark,
    );
  return { all, back, ...fileWordsV1(circles, { markOf, hides }) };
}
const reviewForm = z.object({
  action: z.object({ mistakes: z.array(z.string().trim().min(1).max(400)) }),
});
/** As many as are told at once. */
const MISTAKES = 3;
/** What is gravely wrong in a test that the teacher asked something of. It only tells: nothing is changed by it. */
export async function reviewFileV1(
  { env, database, person, oid, robot }: CloudEntryV1,
  file: CloudReadV1,
): Promise<CloudReviewedV1> {
  const apiKey = env.ANTHROPIC_API_KEY;
  if (!apiKey || !robot) return { state: 'off' };
  // Whoever is in the Nuvem came in already, also with only the test year's portal open to them.
  const turn = await takeTurnV1(database, { ...person, admin: true, as: oid }, null);
  if ('state' in turn) return { state: turn.state === 'over' ? 'over' : 'off' };
  const own = turn.students.filter(({ classId, isHere }) => isHere && turn.own.has(classId));
  const { all, back, fileIn } = marksV1([own, turn.students, turn.former]);
  const { micros, action } = await readRequestV1(apiKey, turn.model, {
    rules: CLOUD_REVIEW_RULES_V1,
    school: 'Revise o arquivo abaixo.',
    request: fileIn(file, all(false)(file.name)),
    form: reviewForm,
    within: WITHIN_MS,
  });
  await payAskV1(database, person.oid, micros);
  if (!action) return { state: 'away' };
  return {
    state: 'read',
    mistakes: action.mistakes.slice(0, MISTAKES).map(back),
    cost: micros,
  };
}
