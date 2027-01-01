import type { LessonPieceV1, LessonSheetV1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { filesIn } from '../papers/zip';
import { withParts } from '../../cloud/robot/zip-write';

/*
 * The sheet of a lesson as a Word document, to be printed: what the student reads, with the answers at its end, apart
 * or not at all. No question is cut between two pages.
 */
/** In twentieths of a point: how wide the text of the page is, and how far in the choices begin. */
const [WIDE, INSIDE] = [9072, 360];
const LETTERS = ['a', 'b', 'c', 'd'];
const safe = (words: string) =>
  words.replace(/[&<>]/gu, (sign) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[sign]!);
type Looks = {
  style?: string;
  /** In bold, before the text. */
  mark?: string;
  isInside?: boolean;
  /** Stays on the page of what comes after it. */
  isWithNext?: boolean;
  /** How much white there is under it. */
  under?: number;
  /** A line to write on. */
  isLine?: boolean;
  isNewPage?: boolean;
};
function paragraph(
  text: string,
  { style, mark, isInside, isWithNext, under, isLine, isNewPage }: Looks = {},
): string {
  const looks = [
    style && `<w:pStyle w:val="${style}"/>`,
    isWithNext && '<w:keepNext/>',
    '<w:keepLines/>',
    isNewPage && '<w:pageBreakBefore/>',
    isLine && `<w:tabs><w:tab w:val="right" w:leader="underscore" w:pos="${WIDE}"/></w:tabs>`,
    under !== undefined && `<w:spacing w:after="${under}"/>`,
    isInside && `<w:ind w:left="${INSIDE}"/>`,
  ];
  const run = (words: string, isBold = false) =>
    words
      .split('\n')
      .map(
        (line) =>
          `<w:r>${isBold ? '<w:rPr><w:b/></w:rPr>' : ''}<w:t xml:space="preserve">${safe(line)}</w:t></w:r>`,
      )
      .join('<w:r><w:br/></w:r>');
  const words = [mark && run(`${mark} `, true), text && run(text), isLine && '<w:r><w:tab/></w:r>'];
  return `<w:p><w:pPr>${looks.filter(Boolean).join('')}</w:pPr>${words.filter(Boolean).join('')}</w:p>`;
}

type Question = Extract<LessonPieceV1, { is: 'question' }>;
function questionOf({ text, options, lines }: Question, number: number): string {
  const under = [
    ...options.map((option, at) => ({ text: option, mark: `${LETTERS[at]})`, isInside: true })),
    ...Array.from({ length: options.length ? 0 : lines }, () => ({ text: '', isLine: true })),
  ];
  return [
    paragraph(text, { mark: `${number}.`, isWithNext: under.length > 0, under: 80 }),
    ...under.map(({ text: words, ...looks }, at) => {
      const isLast = at === under.length - 1;
      return paragraph(words, { ...looks, isWithNext: !isLast, under: isLast ? 240 : 60 });
    }),
  ].join('');
}
const STYLES = { title: 'Heading1', section: 'Heading2', item: 'ListBullet', text: undefined };
const questionsIn = (sheet: LessonSheetV1) =>
  sheet.flatMap(({ piece }) => (piece.is === 'question' ? [piece] : []));
export const hasAnswers = (sheet: LessonSheetV1) => questionsIn(sheet).some(({ answer }) => answer);
function answersOf(sheet: LessonSheetV1): string {
  return questionsIn(sheet)
    .map(({ answer, why }, at) =>
      paragraph([answer || 'Resposta pessoal.', why].filter(Boolean).join('\n'), {
        mark: `${at + 1}.`,
        under: 120,
      }),
    )
    .join('');
}
/** What goes over it: of who it is, and where the student writes their name. */
type About = { teacher: string; of: string | null };
export type Answers = 'none' | 'end' | 'apart';

async function documentWith(blank: ArrayBuffer, body: string): Promise<Blob> {
  const name = 'word/document.xml';
  const text = await filesIn(blank)
    .find((one) => one.name === name)!
    .text();
  const whole = text.replace(
    /(<w:body>)[\s\S]*?(<w:sectPr)/u,
    (_, open: string, end: string) => open + body + end,
  );
  return withParts(blank, new Map([[name, whole]]));
}
/** The files of a sheet: one or, with the answers apart, two. */
export async function documentsOf(
  blank: ArrayBuffer,
  sheet: LessonSheetV1,
  { teacher, of }: About,
  answers: Answers,
): Promise<{ name: string; body: Blob }[]> {
  const title = sheet.find(({ piece }) => piece.is === 'title')?.piece;
  const name = (title?.text ?? 'Folha').replace(/[\\/:*?"<>|\s]+/gu, ' ').trim();
  const isForStudents = title?.is !== 'title' || title.of !== 'plan';
  const whose = [`Professor(a): ${teacher}`, of].filter(Boolean).join('     ');
  let number = 0;
  const body = [
    paragraph(whose, { under: isForStudents ? 80 : 240 }),
    isForStudents && paragraph(`Nome: ${'_'.repeat(48)}   Data: ____/____/______`, { under: 240 }),
    ...sheet.map(({ piece }) =>
      piece.is === 'question'
        ? questionOf(piece, ++number)
        : paragraph(piece.text, {
            style: STYLES[piece.is],
            isWithNext: piece.is === 'title' || piece.is === 'section',
          }),
    ),
    answers === 'end' && paragraph('Gabarito', { style: 'Heading1', isNewPage: true }),
    answers === 'end' && answersOf(sheet),
  ];
  const files = [{ name: `${name}.docx`, body: await documentWith(blank, join(body)) }];
  if (answers !== 'apart') return files;
  const apart = join([paragraph(`Gabarito: ${name}`, { style: 'Heading1' }), answersOf(sheet)]);
  return [...files, { name: `${name} (gabarito).docx`, body: await documentWith(blank, apart) }];
}
const join = (parts: readonly (string | false)[]) => parts.filter(Boolean).join('');
