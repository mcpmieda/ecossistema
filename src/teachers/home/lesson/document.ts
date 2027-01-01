import type { LessonPieceV1, LessonSheetV1 } from '../../../../shared/teachers/lesson-sheet-v1';
import { schoolLetterheadFitsV1 } from '../../../../shared/school-letterhead-v1';
import { probePhotoSourceV1 } from '../../../../shared/student-photos/source-probe-v1';
import { withParts, type Bytes } from '../../cloud/robot/zip-write';
import { filesIn } from '../papers/zip';
import { measured, PAPER, roomOf, ROOMY_MARGIN, type Look, type Measures } from './paper';
import { fileNameOf } from './titles';

/*
 * The sheet of a lesson as a Word document, to be printed as the school's own tests are (`paper.ts`). The answers are
 * never in it: they go in a file of their own, without the letterhead, for nobody to print one for the other. No
 * question is cut between two pages.
 */
const LETTERS = ['a', 'b', 'c', 'd'];
/** Word measures in twentieths of a point, and letters in halves of one. */
const twips = (centimetres: number) => Math.round((centimetres / 2.54) * 1440);
const safe = (words: string) =>
  words.replace(/[&<>]/gu, (sign) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[sign]!);

type Run = { text: string; letter: number; isBold?: boolean; font?: string };
const run = ({ text, letter, isBold, font = 'Arial' }: Run) => {
  const looks = `<w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}"/>${isBold ? '<w:b/>' : ''}<w:sz w:val="${letter * 2}"/></w:rPr>`;
  return text
    .split('\n')
    .map((line) => `<w:r>${looks}<w:t xml:space="preserve">${safe(line)}</w:t></w:r>`)
    .join('<w:r><w:br/></w:r>');
};
type Looks = {
  isCentred?: boolean;
  /** Stays on the page of what comes after it. */
  isWithNext?: boolean;
  /** White over it, in points. */
  over?: number;
  /** A line over it and another under. */
  isBetweenLines?: boolean;
  /** Something to write on: how far it is from the one before and how wide, in centimetres, and whether it shows. */
  room?: { tall: number; wide: number; isDrawn: boolean };
};
/** The order of what is said of a paragraph is the one Word asks for. */
function paragraph(inside: string, looks: Looks = {}): string {
  const { isCentred, isWithNext, over = 0, isBetweenLines, room } = looks;
  const edge = (side: string) => `<w:${side} w:val="single" w:sz="6" w:space="3" w:color="auto"/>`;
  const tall = room
    ? `w:line="${twips(room.tall)}" w:lineRule="exact"`
    : 'w:line="240" w:lineRule="auto"';
  const said = [
    isWithNext && '<w:keepNext/>',
    '<w:keepLines/>',
    isBetweenLines && `<w:pBdr>${edge('top')}${edge('bottom')}</w:pBdr>`,
    room?.isDrawn &&
      `<w:tabs><w:tab w:val="right" w:leader="underscore" w:pos="${twips(room.wide)}"/></w:tabs>`,
    `<w:spacing w:before="${over * 20}" w:after="0" ${tall}/>`,
    isCentred && '<w:jc w:val="center"/>',
  ];
  return `<w:p><w:pPr>${said.filter(Boolean).join('')}</w:pPr>${inside}${room?.isDrawn ? '<w:r><w:tab/></w:r>' : ''}</w:p>`;
}

type Question = Extract<LessonPieceV1, { is: 'question' }>;
type OnPaper = Measures & {
  /** Of a column. */
  wide: number;
  /** In Matemática the room is for the sums, and has no lines. */
  isForSums: boolean;
};
function questionOf(question: Question, number: number, on: OnPaper): string {
  const { letter, line, more, wide, isForSums } = on;
  const room = { tall: line, wide, isDrawn: !isForSums };
  const under = [
    ...question.options.map((option, at) => run({ text: `${LETTERS[at]}) ${option}`, letter })),
    ...Array.from({ length: roomOf(question, more) }, () => null),
  ];
  const asked =
    run({ text: `${number}. `, letter, isBold: true }) + run({ text: question.text, letter });
  return [
    paragraph(asked, { isWithNext: under.length > 0, over: letter }),
    ...under.map((option, at) =>
      paragraph(option ?? '', {
        isWithNext: at < under.length - 1,
        room: option === null ? room : undefined,
      }),
    ),
  ].join('');
}
function piecesOf(sheet: LessonSheetV1, on: OnPaper): string {
  const { letter } = on;
  let number = 0;
  return sheet
    .map(({ piece }) => {
      if (piece.is === 'question') return questionOf(piece, ++number, on);
      if (piece.is === 'title') return '';
      if (piece.is === 'section')
        return paragraph(run({ text: piece.text, letter: letter + 1, isBold: true }), {
          isWithNext: true,
          over: letter,
        });
      const text = piece.is === 'item' ? `• ${piece.text}` : piece.text;
      return paragraph(run({ text, letter }), { over: piece.is === 'item' ? 2 : letter / 2 });
    })
    .join('');
}

const questionsIn = (sheet: LessonSheetV1) =>
  sheet.flatMap(({ piece }) => (piece.is === 'question' ? [piece] : []));
export const hasAnswers = (sheet: LessonSheetV1) => questionsIn(sheet).some(({ answer }) => answer);

/** In the measure of a picture, of which there are so many in a centimetre. */
const FINE = 360_000;
const PICTURE = 'timbre';
/** The letterhead from side to side, in its own shape. */
function letterheadOf(image: Bytes): string {
  const { width, height } = probePhotoSourceV1(image);
  const wide = (PAPER.wide - 2 * PAPER.margin) * FINE;
  const size = `cx="${Math.round(wide)}" cy="${Math.round((wide * height) / width)}"`;
  const space = 'http://schemas.openxmlformats.org/drawingml/2006';
  return paragraph(
    `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent ${size}/><wp:docPr id="1" name="Timbre" descr="Timbre da escola"/><a:graphic xmlns:a="${space}/main"><a:graphicData uri="${space}/picture"><pic:pic xmlns:pic="${space}/picture"><pic:nvPicPr><pic:cNvPr id="1" name="Timbre"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${PICTURE}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext ${size}/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`,
  );
}
const canPrint = (image: Bytes) => {
  try {
    const { type, width, height } = probePhotoSourceV1(image);
    return type === 'image/jpeg' && schoolLetterheadFitsV1(width, height);
  } catch {
    return false;
  }
};

/** What a box keeps free at its sides: it is put in by as much, to begin where the letterhead does. */
const CELL = 108;
/** Whose it is. The class and the student are for who gets it to write. */
type About = { teacher: string; subject: string | null; letterhead: Bytes | null };
function fieldsOf({ teacher, subject }: About): string {
  const { wide, tall, letter } = PAPER.fields;
  const cell = (label: string, value: string, columns: readonly number[]) => {
    const width = twips(columns.reduce((sum, one) => sum + one, 0));
    const span = columns.length > 1 ? `<w:gridSpan w:val="${columns.length}"/>` : '';
    const inside =
      run({ text: `${label} » `, letter, isBold: true }) +
      (value ? run({ text: value, letter }) : '');
    return `<w:tc><w:tcPr><w:tcW w:w="${width}" w:type="dxa"/>${span}</w:tcPr>${paragraph(inside, { over: 2 })}</w:tc>`;
  };
  const row = (height: number, ...cells: string[]) =>
    `<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${twips(height)}" w:hRule="atLeast"/></w:trPr>${cells.join('')}</w:tr>`;
  const edges = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV']
    .map((side) => `<w:${side} w:val="single" w:sz="4" w:space="0" w:color="auto"/>`)
    .join('');
  const columns = wide.map((one) => `<w:gridCol w:w="${twips(one)}"/>`).join('');
  const [first, second, third, fourth] = wide;
  return [
    `<w:tbl><w:tblPr><w:tblW w:w="${twips(20)}" w:type="dxa"/><w:tblInd w:w="${CELL}" w:type="dxa"/><w:tblBorders>${edges}</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr>`,
    `<w:tblGrid>${columns}</w:tblGrid>`,
    row(
      tall[0],
      cell('PROFESSOR', teacher.toLocaleUpperCase('pt-BR'), [first]),
      cell('DISCIPLINA', (subject ?? '').toLocaleUpperCase('pt-BR'), [second]),
      cell('VALOR', '', [third]),
      cell('TURMA', '', [fourth]),
    ),
    row(tall[1], cell('DISCENTE', '', [first, second, third]), cell('DATA', '', [fourth])),
    '</w:tbl>',
  ].join('');
}
/** How a part of the document is on the page: each ends with its own. */
function section(margin: number, { columns, gap }: { columns: number; gap: number }): string {
  const sides = ['top', 'right', 'bottom', 'left'].map((side) => `w:${side}="${twips(margin)}"`);
  return `<w:sectPr><w:type w:val="continuous"/><w:pgSz w:w="${twips(PAPER.wide)}" w:h="${twips(PAPER.tall)}"/><w:pgMar ${sides.join(' ')} w:header="0" w:footer="0" w:gutter="0"/><w:cols w:num="${columns}" w:space="${twips(gap)}"/></w:sectPr>`;
}
const ONE = { columns: 1, gap: 0 };
const titleOn = (title: string) =>
  paragraph(run({ text: title, letter: PAPER.title, font: 'Arial Black' }), {
    isCentred: true,
    isBetweenLines: true,
    over: 8,
  });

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
    /<w:body>[\s\S]*<\/w:body>/u,
    () => `<w:body>${body}</w:body>`,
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
/** What a student gets, as the school's own tests are. */
function forStudents(
  blank: ArrayBuffer,
  sheet: LessonSheetV1,
  title: string,
  about: About,
  look: Look,
): Promise<Blob> {
  const measures = measured(sheet, look);
  const { columns, gap } = measures;
  const wide = (PAPER.wide - 2 * PAPER.margin - gap * (columns - 1)) / columns;
  const isForSums = about.subject === 'Matemática';
  const picture = about.letterhead && canPrint(about.letterhead) ? about.letterhead : null;
  const body = [
    picture && letterheadOf(picture),
    fieldsOf(about),
    titleOn(title),
    `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>${section(PAPER.margin, ONE)}</w:pPr></w:p>`,
    piecesOf(sheet, { ...measures, wide, isForSums }),
    section(PAPER.margin, measures),
  ];
  return documentWith(blank, body.filter(Boolean).join(''), picture);
}
/** What the teacher keeps: a plan, or a text to be read. */
function forTeacher(
  blank: ArrayBuffer,
  sheet: LessonSheetV1,
  title: string,
  { teacher, subject }: About,
): Promise<Blob> {
  const measures = measured(sheet, { columns: 1, space: 'usual' });
  const whose = [teacher, subject].filter(Boolean).join(' · ');
  const on = { ...measures, wide: PAPER.wide - 2 * ROOMY_MARGIN, isForSums: false };
  const body = [
    paragraph(run({ text: title, letter: PAPER.title, isBold: true })),
    paragraph(run({ text: whose, letter: 9 }), { over: 2 }),
    piecesOf(sheet, on),
    section(ROOMY_MARGIN, ONE),
  ];
  return documentWith(blank, body.join(''));
}
/** The answers, on white: the title, and each by the number of its question. */
function answersOf(blank: ArrayBuffer, sheet: LessonSheetV1, title: string): Promise<Blob> {
  const { letter } = PAPER;
  const lines = questionsIn(sheet).map(({ options, answer, why }, at) => {
    const right = options.length ? answer.toUpperCase() : answer || 'Resposta pessoal';
    const text = [right, why].filter(Boolean).join(' – ');
    return paragraph(run({ text: `${at + 1}. `, letter, isBold: true }) + run({ text, letter }), {
      over: 4,
    });
  });
  const body = [
    paragraph(run({ text: `GABARITO – ${title}`, letter: 12, isBold: true })),
    ...lines,
    section(ROOMY_MARGIN, ONE),
  ];
  return documentWith(blank, body.join(''));
}

export type Made = { name: string; body: Blob };
/** The files of a sheet: itself and, when there are any, its answers. */
export async function documentsOf(
  blank: ArrayBuffer,
  sheet: LessonSheetV1,
  about: About,
  look: Look,
): Promise<Made[]> {
  const first = sheet.find(({ piece }) => piece.is === 'title')?.piece;
  const title = first?.text ?? 'Folha';
  const name = fileNameOf(title);
  const isOfSchool = first?.is === 'title' && (first.of === 'test' || first.of === 'activity');
  const body = await (isOfSchool
    ? forStudents(blank, sheet, title, about, look)
    : forTeacher(blank, sheet, title, about));
  const made = [{ name: `${name}.docx`, body }];
  if (!hasAnswers(sheet)) return made;
  return [...made, { name: `GABARITO - ${name}.docx`, body: await answersOf(blank, sheet, title) }];
}
