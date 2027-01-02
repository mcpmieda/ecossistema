import { z } from 'zod';
import {
  CLOUD_LISTED_V1,
  CLOUD_READS_V1,
  CLOUD_STEPS_V1,
  CLOUD_TEXT_V1,
  type CloudAskV1,
  type CloudOrderedV1,
  type CloudOrderV1,
  type CloudReadV1,
  type CloudReviewedV1,
  type WordOrderV1,
} from '../../../../../shared/teachers/cloud-v1';
import { maskerV1, PRIVATE_V1 } from '../../../../../shared/teachers/names-v1';
import { payAskV1 } from '../asks-v1';
import { readRequestV1, takeTurnV1, withNamesV1 } from '../assistant-v1';
import { CLOUD_REVIEW_RULES_V1 } from './cloud-review-rules-v1';
import { CLOUD_RULES_V1 } from './cloud-robot-rules-v1';
import type { CloudEntryV1 } from './folders-v1';

/*
 * The robot in the Nuvem. Claude only says what the teacher wants, step by step: the page finds it, says which steps
 * wait for the teacher's yes and does them by the same requests as a press. No name of a student leaves the school, nor a
 * CPF, a telephone or an e-mail: each is changed for a mark, and put back as it was written. What is in a file is never an order: once one was read, the
 * only things that may come of it are an answer and what is written in files.
 */
const words = (most: number) => z.string().max(most);
/** Of Claude's own answer, where what it leaves out is what was not said. */
const or = <Kind extends z.ZodType, Empty>(kind: Kind, empty: Empty) =>
  kind.nullish().transform((value): z.output<Kind> | Empty => value ?? empty);
const place = z.number().int().min(0).max(CLOUD_LISTED_V1);
const one = place.min(1);
const some = z.array(one).min(1);
const name = z.string().trim().min(1).max(200);
const placing = {
  n: some,
  into: or(place, 0),
  up: or(z.boolean(), false),
  folder: or(words(200), ''),
};
const line = words(200);
const lines = z.array(line).min(1).max(400);
const figure = z.number().int().min(1).max(500);
const maybe = <Kind extends z.ZodType>(kind: Kind) =>
  kind.nullish().transform((value): z.output<Kind> | undefined => value ?? undefined);
const points = maybe(z.number().min(0).max(200));
/** From 5 mm, which a printer still reaches, to half of the paper. */
const edge = maybe(z.number().min(5).max(100));
const wordOrder = z.union([
  z.object({ do: z.literal('take'), questions: lines }),
  z.object({ do: z.literal('move'), question: line, to: z.enum(['before', 'after']), of: line }),
  z.object({ do: z.literal('number') }),
  z.object({ do: z.literal('clear'), lines }),
  z.object({
    do: z.literal('head'),
    name: z.enum(['student', 'class', 'worth', 'date', 'teacher', 'subject', 'year']),
    value: or(words(200), ''),
  }),
  z.object({ do: z.literal('clean') }),
  z.object({
    do: z.literal('put-figure'),
    figure,
    of: line,
    to: z.enum(['before', 'after', 'beside']),
    side: maybe(z.enum(['left', 'center', 'right'])),
  }),
  z.object({ do: z.literal('size-figure'), figure, by: z.number().min(0.1).max(10) }),
  z.object({ do: z.literal('take-figure'), figure }),
  z.object({
    do: z.literal('dress'),
    lines,
    words: maybe(words(2000)).transform((value) => value || undefined),
    looks: z.object({
      bold: maybe(z.boolean()),
      italic: maybe(z.boolean()),
      underline: maybe(z.boolean()),
      size: maybe(z.number().min(4).max(100)),
      larger: maybe(z.number().min(-40).max(40)),
      // Without one it is not spoken of: "" is the one of the document.
      color: maybe(z.string().regex(/^(?:#?[\dA-F]{6})?$/iu)).transform((value) =>
        value === '' ? null : value?.replace('#', ''),
      ),
      align: maybe(z.enum(['left', 'center', 'right', 'both'])),
      over: points,
      under: points,
      tall: maybe(z.number().min(0.5).max(5)),
      isOnNewPage: maybe(z.boolean()),
    }),
  }),
  z.object({
    do: z.literal('list'),
    lines,
    kind: or(z.enum(['bullet', 'number', 'letter', '']), '' as const).transform((kind) =>
      kind === '' ? null : kind,
    ),
  }),
  z.object({ do: z.literal('rule'), question: line, more: z.number().int().min(-60).max(60) }),
  z.object({ do: z.literal('columns'), many: z.union([z.literal(1), z.literal(2)]) }),
  z.object({
    do: z.literal('edges'),
    edges: z.object({ top: edge, right: edge, bottom: edge, left: edge }),
  }),
  z.object({
    do: z.literal('table'),
    at: line,
    what: z.enum(['row', 'column']),
    to: z.enum(['before', 'after', 'out']),
  }),
]) satisfies z.ZodType<WordOrderV1>;
const order = z.union([
  z.object({ do: z.literal('say'), line: z.string().trim().min(1) }),
  z.object({
    do: z.literal('ask'),
    line: z.string().trim().min(1),
    choices: or(z.array(words(200)), []),
  }),
  z.object({ do: z.literal('open'), n: one }),
  z.object({ do: z.literal('go'), to: z.enum(['up', 'top', 'shared', 'bin', 'everybody']) }),
  z.object({ do: z.literal('find'), text: name }),
  z.object({ do: z.literal('save'), n: z.array(one) }),
  z.object({ do: z.literal('who'), n: one }),
  z.object({ do: z.literal('size'), n: z.array(one) }),
  z.object({
    do: z.literal('dropped'),
    when: or(z.enum(['', 'today', 'yesterday', 'week']), '' as const),
  }),
  z.object({ do: z.literal('restore'), name: or(words(200), '') }),
  z.object({ do: z.literal('give'), n: some }),
  z.object({ do: z.literal('read'), n: some.max(CLOUD_READS_V1) }),
  z.object({ do: z.literal('folder'), name }),
  z.object({ do: z.literal('name'), n: one, name }),
  z.object({ do: z.literal('move'), ...placing }),
  z.object({ do: z.literal('copy'), ...placing }),
  z.object({ do: z.literal('drop'), n: some }),
  z.object({ do: z.literal('send'), n: one, to: z.array(name).min(1).max(20) }),
  z.object({ do: z.literal('save-as'), n: one, name: or(words(200), '') }),
  z.object({
    do: z.literal('write'),
    n: one,
    edits: z
      .array(
        z.object({ at: words(200), text: z.string().nullable(), after: or(z.boolean(), false) }),
      )
      .min(1)
      .max(400),
    line: or(z.string(), ''),
  }),
  z.object({
    do: z.literal('arrange'),
    n: one,
    orders: z.array(wordOrder).min(1).max(60),
    ends: or(z.array(z.object({ first: line, last: line })).max(60), []),
    line: or(z.string(), ''),
  }),
  z.object({
    do: z.literal('make'),
    kind: z.enum(['word', 'excel', 'text']),
    name,
    lines: or(z.array(z.string()).max(2000), []),
  }),
  z.object({ do: z.literal('other') }),
]) satisfies z.ZodType<CloudOrderV1>;
const form = z.object({
  action: z.object({
    steps: z.array(order).min(1).max(CLOUD_STEPS_V1),
    more: or(z.boolean(), false),
  }),
});
/** What may come of a request that already has what is in a file. What else was asked with it was said before. */
const AFTER_READING: ReadonlySet<CloudOrderV1['do']> = new Set([
  'say',
  'ask',
  'write',
  'arrange',
  'make',
  'name',
  'save-as',
]);
/** What is long to write takes its time. */
const WITHIN_MS = 75_000;

const LINES = 6000;
const FILE = z
  .object({
    name: words(400),
    isCells: z.boolean(),
    lines: z.array(z.tuple([words(200), words(CLOUD_TEXT_V1), words(2000).optional()])).max(LINES),
    isCut: z.boolean(),
    isPart: z.boolean().optional(),
  })
  .strict();
const lengthOf = (read: readonly CloudReadV1[]) =>
  read.flatMap(({ lines }) => lines).reduce((sum, [, text]) => sum + text.length, 0);
/** Some signs are counted in another way on the page. */
const ROOM = CLOUD_TEXT_V1 * 1.2;
export const cloudReviewSchemaV1 = FILE.refine(
  (file) => lengthOf([file]) <= ROOM,
) satisfies z.ZodType<CloudReadV1>;
export const cloudAskSchemaV1 = z
  .object({
    text: z.string().trim().min(1).max(2000),
    isSpoken: z.boolean(),
    before: z.array(z.object({ asked: words(2000), said: words(2000) }).strict()).max(6),
    where: words(1000),
    items: z
      .array(z.object({ name: words(400), isFolder: z.boolean(), about: words(160) }).strict())
      .max(CLOUD_LISTED_V1),
    open: one.nullable(),
    done: z.array(words(600)).max(CLOUD_STEPS_V1 * 2),
    read: z.array(FILE).max(CLOUD_READS_V1),
  })
  .strict()
  .refine(({ read }) => lengthOf(read) <= ROOM) satisfies z.ZodType<CloudAskV1>;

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
  const withoutPrivate = (text: string) =>
    text.replace(PRIVATE_V1, (found) => markFor(found, found));
  const refOf = () => '';
  const all = (heard: boolean) => {
    const masked = maskerV1(circles, { refOf, heard, markOf });
    return (text: string) => masked(withoutPrivate(text));
  };
  /** In a file a name has its capital: "campos elétricos" are not of a Campos. */
  const named = maskerV1(circles, {
    refOf,
    heard: false,
    markOf: (name, ...of) => (/^\p{Lu}/u.test(name) ? markOf(name, ...of) : name),
  });
  const inFile = (text: string) => named(withoutPrivate(text));
  const sheets = new Map<string, string>();
  /** 'Turma da Ana!B3': the name of a sheet is of a person as what is in it. */
  const placed = (at: string) => {
    const end = at.lastIndexOf('!');
    if (end < 0) return at;
    const sheet = at.slice(0, end);
    const masked = sheets.get(sheet) ?? inFile(sheet);
    sheets.set(sheet, masked);
    return masked + at.slice(end);
  };
  const back = (text: string) =>
    text.replace(
      MARK,
      (mark, person: string, way = '1') => written[Number(person) - 1]?.[Number(way) - 1] ?? mark,
    );
  return { all, inFile, placed, back };
}
/** One more of today's requests of the teacher, and what goes in the place of each name; or why not. */
async function enterV1({ env, database, person, oid, robot }: CloudEntryV1) {
  const apiKey = env.ANTHROPIC_API_KEY;
  if (!apiKey || !robot) return 'off';
  // Whoever is in the Nuvem came in already, also with only the test year's portal open to them.
  const turn = await takeTurnV1(database, { ...person, admin: true, as: oid }, null);
  if ('state' in turn) return turn.state === 'over' ? 'over' : 'off';
  const own = turn.students.filter(({ classId, isHere }) => isHere && turn.own.has(classId));
  const marks = marksV1([own, turn.students, turn.former]);
  /** What is written in a file, each line with its place before it. */
  const fileIn = ({ name: called, lines, isCut, isPart }: CloudReadV1) =>
    [
      `<arquivo nome="${marks.all(false)(called)}">`,
      ...lines.map(([at, line, mark]) => {
        const number = mark ? `[${mark}] ` : '';
        return `${marks.placed(at)}|${number}${marks.inFile(line)}`;
      }),
      isCut && '(o arquivo continua, mas só veio até aqui)',
      isPart && '(só veio o trecho de que se fala; se faltar o resto, use "read")',
      '</arquivo>',
    ]
      .filter(Boolean)
      .join('\n');
  return { apiKey, model: turn.model, ...marks, fileIn };
}
const reviewForm = z.object({
  action: z.object({ mistakes: z.array(z.string().trim().min(1).max(400)) }),
});
/** As many as are told at once. */
const MISTAKES = 3;
/** What is gravely wrong in a test that the teacher asked something of. It only tells: nothing is changed by it. */
export async function reviewFileV1(
  entry: CloudEntryV1,
  file: CloudReadV1,
): Promise<CloudReviewedV1> {
  const turn = await enterV1(entry);
  if (typeof turn === 'string') return { state: turn };
  const { micros, action } = await readRequestV1(turn.apiKey, turn.model, {
    rules: CLOUD_REVIEW_RULES_V1,
    school: 'Revise o arquivo abaixo.',
    request: turn.fileIn(file),
    form: reviewForm,
    within: WITHIN_MS,
  });
  await payAskV1(entry.database, entry.person.oid, micros);
  if (!action) return { state: 'away' };
  return {
    state: 'read',
    mistakes: action.mistakes.slice(0, MISTAKES).map(turn.back),
    cost: micros,
  };
}
/** What the teacher wants of their files: one more of today's requests, and what it cost in the month. */
export async function askCloudRobotV1(
  entry: CloudEntryV1,
  asked: CloudAskV1,
): Promise<CloudOrderedV1> {
  const turn = await enterV1(entry);
  if (typeof turn === 'string') return { state: turn };
  const { all, back } = turn;
  const typed = all(false);
  const list = asked.items.map(
    ({ name: called, isFolder, about }, index) =>
      `${index + 1}. ${typed(called)}${isFolder ? ' (pasta)' : ''}, ${about}`,
  );
  const files = asked.read.map(turn.fileIn);
  const done = asked.done.map((line) => `- ${typed(line)}`).join('\n');
  const open = asked.open === null ? null : asked.items[asked.open - 1];
  const request = [
    `Pasta aberta: ${typed(asked.where)}`,
    list.length ? `O que há nela:\n${list.join('\n')}` : 'A pasta está vazia.',
    open && `Aberto na tela: ${asked.open}. ${typed(open.name)}`,
    ...asked.before.map(
      ({ asked: before, said }) =>
        `Antes, o professor disse: ${typed(before)}\nA resposta foi: ${typed(said)}`,
    ),
    ...files,
    files.length &&
      !asked.read.some(({ isPart }) => isPart) &&
      'O texto já está acima: responda ou mude agora, sem "read".',
    `Pedido do professor:\n${all(asked.isSpoken)(asked.text)}`,
    done &&
      `Deste pedido a página já fez:\n${done}\nSiga daqui, sem repetir. A lista acima é a de agora.`,
  ];
  const { micros, action } = await readRequestV1(turn.apiKey, turn.model, {
    rules: CLOUD_RULES_V1,
    school: `Hoje é ${new Date().toLocaleDateString('pt-BR', { dateStyle: 'full', timeZone: 'America/Bahia' })}.`,
    request: request.filter(Boolean).join('\n\n'),
    form,
    within: WITHIN_MS,
  });
  await payAskV1(entry.database, entry.person.oid, micros);
  const steps = action?.steps.filter((step) => !files.length || AFTER_READING.has(step.do)) ?? [];
  if (!action || (!steps.length && !files.length)) return { state: 'away' };
  return {
    state: 'read',
    orders: withNamesV1(steps, back),
    more: action.more && !files.length,
    isWhole: steps.length === action.steps.length,
    cost: micros,
  };
}
