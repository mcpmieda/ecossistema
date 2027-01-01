import type { LessonPieceV1, LessonSheetV1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { filesIn } from '../papers/zip';
import { schoolLetterheadFitsV1 } from '../../../../shared/school-letterhead-v1';
import { probePhotoSourceV1 } from '../../../../shared/student-photos/source-probe-v1';
import { fileNameOf } from './titles';
import { withParts, type Bytes } from '../../cloud/robot/zip-write';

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
/** What goes over it: of who it is, and where the student writes their name. The school's letterhead, when there is one,
 * is only of what a student gets: a test or an activity. */
type About = { teacher: string; of: string | null; letterhead: Bytes | null };
export type Answers = 'none' | 'end' | 'apart';

const PICTURE = 'timbre';
/** In the measure of a picture, of which there are so many in a twentieth of a point. */
const FINE = 635;
/** The letterhead from side to side of the text, in its own shape. */
function letterheadOf(image: Bytes): string {
  const { width, height } = probePhotoSourceV1(image);
  const wide = WIDE * FINE;
  const tall = Math.round((wide * height) / width);
  const size = `cx="${wide}" cy="${tall}"`;
  const space = 'http://schemas.openxmlformats.org/drawingml/2006';
  return `<w:p><w:pPr><w:spacing w:after="160"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent ${size}/><wp:docPr id="1" name="Timbre" descr="Timbre da escola"/><a:graphic xmlns:a="${space}/main"><a:graphicData uri="${space}/picture"><pic:pic xmlns:pic="${space}/picture"><pic:nvPicPr><pic:cNvPr id="1" name="Timbre"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${PICTURE}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext ${size}/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
}
const canPrint = (image: Bytes) => {
  try {
    const { type, width, height } = probePhotoSourceV1(image);
    return type === 'image/jpeg' && schoolLetterheadFitsV1(width, height);
  } catch {
    return false;
  }
};

async function documentWith(
  blank: ArrayBuffer,
  body: string,
  picture: Bytes | null = null,
): Promise<Blob> {
  const textOf = (name: string) =>
    filesIn(blank)
      .find((one) => one.name === name)!
      .text();
  const [NAME, LINKS] = ['word/document.xml', 'word/_rels/document.xml.rels'];
  const whole = (await textOf(NAME)).replace(
    /(<w:body>)[\s\S]*?(<w:sectPr)/u,
    (_, open: string, end: string) => open + (picture ? letterheadOf(picture) : '') + body + end,
  );
  if (!picture) return withParts(blank, new Map([[NAME, whole]]));
  const link = `<Relationship Id="${PICTURE}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${PICTURE}.jpeg"/>`;
  const links = (await textOf(LINKS)).replace('</Relationships>', `${link}</Relationships>`);
  return withParts(
    blank,
    new Map<string, string | Bytes>([
      [NAME, whole],
      [LINKS, links],
      [`word/media/${PICTURE}.jpeg`, picture],
    ]),
  );
}
/** The files of a sheet: one or, with the answers apart, two. */
export async function documentsOf(
  blank: ArrayBuffer,
  sheet: LessonSheetV1,
  { teacher, of, letterhead }: About,
  answers: Answers,
): Promise<{ name: string; body: Blob }[]> {
  const title = sheet.find(({ piece }) => piece.is === 'title')?.piece;
  const name = fileNameOf(title?.text ?? 'Folha');
  const isForStudents = title?.is !== 'title' || title.of !== 'plan';
  const isOfSchool = title?.is === 'title' && (title.of === 'test' || title.of === 'activity');
  const picture = isOfSchool && letterhead && canPrint(letterhead) ? letterhead : null;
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
  const files = [{ name: `${name}.docx`, body: await documentWith(blank, join(body), picture) }];
  if (answers !== 'apart') return files;
  const apart = join([paragraph(`Gabarito: ${name}`, { style: 'Heading1' }), answersOf(sheet)]);
  return [...files, { name: `${name} (gabarito).docx`, body: await documentWith(blank, apart) }];
}
const join = (parts: readonly (string | false)[]) => parts.filter(Boolean).join('');
