import { z } from 'zod';
import { CLOUD_TEXT_V1, type CloudReadV1 } from '../../../../../shared/teachers/cloud-v1';
import { maskerV1, PRIVATE_V1 } from '../../../../../shared/teachers/names-v1';

/*
 * What is written in a file of a teacher, as it goes to Claude: each line with its place before it, and a mark where there
 * is the name of a student, a CPF, a telephone or an e-mail. Who asks for it chooses the marks, and puts each back.
 */
const LINES = 6000;
/** Some signs are counted in another way on the page. */
const ROOM = CLOUD_TEXT_V1 * 1.2;
const words = (most: number) => z.string().max(most);
export const cloudReadSchemaV1 = z
  .object({
    name: words(400),
    isCells: z.boolean(),
    lines: z.array(z.tuple([words(200), words(CLOUD_TEXT_V1), words(2000).optional()])).max(LINES),
    isCut: z.boolean(),
  })
  .strict()
  .refine(
    ({ lines }) => lines.reduce((sum, [, text]) => sum + text.length, 0) <= ROOM,
  ) satisfies z.ZodType<CloudReadV1>;

type MarkV1<Named> = (name: string, who: readonly Named[], before: string, after: string) => string;
/** `markOf` a name, and what `hides` something private. */
export function fileWordsV1<Named extends { readonly number: number; readonly name: string }>(
  circles: readonly (readonly Named[])[],
  { markOf, hides }: { markOf: MarkV1<Named>; hides: (text: string) => string },
) {
  const named = maskerV1(circles, {
    refOf: () => '',
    heard: false,
    // In a file a name has its capital: "campos elétricos" are not of a Campos.
    markOf: (name, ...of) => (/^\p{Lu}/u.test(name) ? markOf(name, ...of) : name),
  });
  const inFile = (text: string) => named(text.replace(PRIVATE_V1, hides));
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
  /** The whole of it, `called` as its name goes. */
  const fileIn = ({ lines, isCut }: CloudReadV1, called: string): string =>
    [
      `<arquivo nome="${called}">`,
      ...lines.map(([at, line, mark]) => {
        const number = mark ? `[${mark}] ` : '';
        return `${placed(at)}|${number}${inFile(line)}`;
      }),
      isCut && '(o arquivo continua, mas só veio até aqui)',
      '</arquivo>',
    ]
      .filter(Boolean)
      .join('\n');
  return { inFile, fileIn };
}
