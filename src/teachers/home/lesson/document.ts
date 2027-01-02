import {
  blocksV1,
  LESSON_KEY_V1,
  type FigurePlaceV1,
  type FigureV1,
  type LessonPieceV1,
  type LessonSheetV1,
} from '../../../../shared/teachers/lesson-sheet-v1';
import { typedAddressV1 } from '../../../../shared/teachers/figures-v1';
import { schoolLetterheadFitsV1 } from '../../../../shared/school-letterhead-v1';
import { probePhotoSourceV1 } from '../../../../shared/student-photos/source-probe-v1';
import { withParts, type Bytes } from '../../cloud/robot/zip-write';
import { filesIn } from '../papers/zip';
import {
  CAPTION,
  columnWide,
  isGiven,
  LINE,
  measured,
  PAPER,
  POINT,
  roomOf,
  ROOMY_MARGIN,
  sizeIn,
  SOURCE,
  type Look,
  type Measures,
} from './paper';
import { fileNameOf } from './titles';
import { pointsOf, worthOf } from './worth';

/*
 * The sheet of a lesson as a Word document, to be printed as the school's own tests are (`paper.ts`). The answers are
 * never in it: they go in a file of their own, without the letterhead, for nobody to print one for the other. No
 * question is cut between two pages.
 */
const LETTERS = ['a', 'b', 'c', 'd'];
/** Word measures in twentieths of a point, and letters in halves of one. */
const twips = (centimetres: number) => Math.round((centimetres / 2.54) * 1440);
/** What a file of Word may not have at all, and no keyboard writes. */
const FORBIDDEN = /[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu;
const safe = (words: string) =>
  words
    .replace(FORBIDDEN, '')
    .replace(/[&<>]/gu, (sign) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[sign]!);

const quoted = (words: string) => safe(words).replaceAll('"', '&quot;');

type Run = { text: string; letter: number; isBold?: boolean; font?: string };
const run = ({ text, letter, isBold, font = 'Arial' }: Run) => {
  const looks = `<w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}"/>${isBold ? '<w:b/>' : ''}<w:sz w:val="${letter * 2}"/></w:rPr>`;
  return text
    .split('\n')
    .map((line) =>
      line
        .split('\t')
        .map((words) =>
          words ? `<w:r>${looks}<w:t xml:space="preserve">${safe(words)}</w:t></w:r>` : '',
        )
        .join(`<w:r>${looks}<w:tab/></w:r>`),
    )
    .join('<w:r><w:br/></w:r>');
};
type Looks = {
  isCentred?: boolean;
  /** Stays on the page of what comes after it. */
  isWithNext?: boolean;
  /** White over it and under it, in points. */
  over?: number;
  under?: number;
  /** What is drawn from side to side over it, and under it. */
  lines?: Partial<Record<'top' | 'bottom', 'single' | 'double'>>;
  /** Where each thing in it begins, in centimetres. */
  stops?: readonly number[];
  /** A line to write on, as wide as this. */
  ruled?: number;
};
const tabOf = (kind: string, at: number) =>
  `<w:tab w:val="${kind}"${kind === 'right' ? ' w:leader="underscore"' : ''} w:pos="${twips(at)}"/>`;
/** The order of what is said of a paragraph is the one Word asks for. */
function paragraph(inside: string, looks: Looks = {}): string {
  const { isCentred, isWithNext, over = 0, under = 0, lines, stops = [], ruled } = looks;
  const edges = (['top', 'bottom'] as const).map((side) => {
    const kind = lines?.[side];
    return kind ? `<w:${side} w:val="${kind}" w:sz="4" w:space="3" w:color="auto"/>` : '';
  });
  const tabs = [...stops.map((at) => tabOf('left', at)), ruled ? tabOf('right', ruled) : ''];
  const said = [
    isWithNext && '<w:keepNext/>',
    '<w:keepLines/>',
    lines && `<w:pBdr>${edges.join('')}</w:pBdr>`,
    tabs.some(Boolean) && `<w:tabs>${tabs.join('')}</w:tabs>`,
    `<w:spacing w:before="${Math.round(over * 20)}" w:after="${Math.round(under * 20)}" w:line="240" w:lineRule="auto"/>`,
    isCentred && '<w:jc w:val="center"/>',
  ];
  return `<w:p><w:pPr>${said.filter(Boolean).join('')}</w:pPr>${inside}</w:p>`;
}

/** In the measure of a picture, of which there are so many in a centimetre. */
const FINE = 360_000;
const SPACE = 'http://schemas.openxmlformats.org/drawingml/2006';
/** A picture in the line, of that size in centimetres; each in a document has a number of its own. */
function drawing(
  link: string,
  { number, alt, wide, tall }: { number: number; alt: string; wide: number; tall: number },
): string {
  const size = `cx="${Math.round(wide * FINE)}" cy="${Math.round(tall * FINE)}"`;
  const named = `id="${number}" name="Figura ${number}"`;
  return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent ${size}/><wp:docPr ${named} descr="${quoted(alt)}"/><a:graphic xmlns:a="${SPACE}/main"><a:graphicData uri="${SPACE}/picture"><pic:pic xmlns:pic="${SPACE}/picture"><pic:nvPicPr><pic:cNvPr ${named}/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${link}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext ${size}/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
}

type Question = Extract<LessonPieceV1, { is: 'question' }>;
type OnPaper = Measures & {
  /** Of a column. */
  wide: number;
  /** In Matemática the room is for the sums, and has no lines. */
  isForSums: boolean;
};
/** What goes in a paragraph, and how it looks. */
type Written = readonly [inside: string, looks?: Looks];
/** All of it on one page. */
const together = (all: readonly Written[]) =>
  all
    .map(([inside, looks], at) =>
      paragraph(inside, { ...looks, isWithNext: at < all.length - 1 || looks?.isWithNext }),
    )
    .join('');
const linkOf = ({ mark }: Pick<FigureV1, 'mark'>) => `figura-${mark}`;
/** A figure, by the number of its piece, and what is written under it: where it came from, which a touch opens in Word
 * too, and its caption. */
function figureOf(figure: FigureV1, id: number, { wide, letter }: OnPaper): Written[] {
  const { text, alt, source } = figure;
  // The first one is of the letterhead.
  const picture = drawing(linkOf(figure), { ...sizeIn(wide, figure), alt, number: id + 1 });
  const from =
    source && !source.isHidden && run({ text: typedAddressV1(source.page), letter: SOURCE });
  const all: Written[] = [
    [picture, { over: letter / 2 }],
    ...(from ? [[`<w:hyperlink r:id="${sourceOf(id)}">${from}</w:hyperlink>`] as const] : []),
    ...(text ? [[run({ text, letter: CAPTION }), { over: 2 }] as const] : []),
  ];
  const last = all.length - 1;
  return all.map(([inside, looks], at) => [
    inside,
    { ...looks, isCentred: true, under: at === last ? letter / 3 : 0 },
  ]);
}
const sourceOf = (id: number) => `fonte-${id}`;
/** "(2,0) ", before what is asked. */
const worthIn = ({ worth }: Question) => (worth ? `(${pointsOf(worth)}) ` : '');
/** What is asked, and what it is answered in. */
function questionOf(question: Question, number: number, on: OnPaper): [Written, Written[]] {
  const { letter, line, more, wide, isForSums } = on;
  // What is between two lines goes over each: every program keeps it, and not every one a line of a height.
  const over = line / POINT - (letter * LINE) / POINT;
  const ruled = isForSums ? undefined : wide;
  const asked =
    run({ text: `${number}. ${worthIn(question)}`, letter, isBold: true }) +
    run({ text: question.text, letter });
  return [
    [asked, { over: letter }],
    [
      ...question.options.map((option, at): Written => [
        run({ text: `${LETTERS[at]}) ${option}`, letter }),
      ]),
      ...Array.from({ length: roomOf(question, more) }, (): Written => [
        run({ text: '\t', letter }),
        { over, ruled },
      ]),
    ],
  ];
}
function plainOf(piece: Exclude<LessonPieceV1, Question | FigureV1>, { letter }: OnPaper): string {
  if (piece.is === 'title') return '';
  if (piece.is === 'section')
    return paragraph(run({ text: piece.text, letter: letter + 1, isBold: true }), {
      isWithNext: true,
      over: letter,
    });
  const text = piece.is === 'item' ? `• ${piece.text}` : piece.text;
  return paragraph(run({ text, letter }), { over: piece.is === 'item' ? 2 : letter / 2 });
}
/** A question with the figures of it, or a piece alone. */
function blockOf(block: LessonSheetV1, number: number, on: OnPaper): string {
  const figuresAt = (at?: FigurePlaceV1) =>
    block.flatMap(({ id, piece }) =>
      piece.is === 'figure' && (!at || piece.at === at) ? figureOf(piece, id, on) : [],
    );
  const [question] = questionsIn(block);
  if (question) {
    const [asked, answers] = questionOf(question, number, on);
    return together([
      ...figuresAt('over'),
      asked,
      ...figuresAt('in'),
      ...answers,
      ...figuresAt('under'),
    ]);
  }
  const { piece } = block[0]!;
  return piece.is === 'figure' || piece.is === 'question'
    ? together(figuresAt())
    : plainOf(piece, on);
}
function piecesOf(sheet: LessonSheetV1, on: OnPaper): string {
  let asked = 0;
  return blocksV1(sheet)
    .map((block) => {
      asked += questionsIn(block).length;
      return blockOf(block, asked, on);
    })
    .join('');
}

const questionsIn = (sheet: LessonSheetV1) =>
  sheet.flatMap(({ piece }) => (piece.is === 'question' ? [piece] : []));
/** What the numbers of each figure stand for, which the student is to find. */
const keysIn = (sheet: LessonSheetV1) =>
  sheet.flatMap(({ piece }) => (piece.is === 'figure' && piece.key ? [piece.key] : []));
export const hasAnswers = (sheet: LessonSheetV1) =>
  keysIn(sheet).length > 0 || questionsIn(sheet).some(({ answer }) => answer);

const PICTURE = 'timbre';
const HEADER = 'cabecalho';
const DECLARED = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
/** The letterhead from side to side, in its own shape. */
function letterheadOf(image: Bytes): string {
  const { width, height } = probePhotoSourceV1(image);
  const wide = PAPER.wide - 2 * PAPER.margin;
  const size = { wide, tall: (wide * height) / width };
  return paragraph(drawing(PICTURE, { ...size, number: 1, alt: 'Timbre da escola' }));
}
const canPrint = (image: Bytes) => {
  try {
    const { type, width, height } = probePhotoSourceV1(image);
    return type === 'image/jpeg' && schoolLetterheadFitsV1(width, height);
  } catch {
    return false;
  }
};

/** Whose it is. The class and the student are for who gets it to write. */
type About = {
  teacher: string;
  subject: string | null;
  /** "6C", when it is for only one class. */
  room: string | null;
  letterhead: Bytes | null;
  figures: Figures;
};
/** As many letters as fit in the name of the teacher, before the subject begins. */
const NAME = 25;
const SMALL = /^(?:d[aeo]s?|e)$/iu;
/** No "de" before a letter alone. */
const written = (words: readonly string[]) =>
  words.filter((word, at) => !SMALL.test(word) || !words[at + 1]!.endsWith('.')).join(' ');
/** A name that is too long has its middle ones by the first letter, from the last of them on. */
function shortened(name: string): string {
  const words = name.trim().split(/\s+/u);
  for (let at = words.length - 2; at > 0 && written(words).length > NAME; at -= 1)
    if (!SMALL.test(words[at]!)) words[at] = `${words[at]![0]}.`;
  return written(words);
}
function fieldsOf({ teacher, subject, room }: About, worth: number | undefined): string {
  const { stops, letter } = PAPER.fields;
  const field = (label: string, value = '') =>
    run({ text: `${label} » `, letter, isBold: true }) +
    (value ? run({ text: value.toLocaleUpperCase('pt-BR'), letter }) : '');
  const tab = run({ text: '\t', letter });
  const first = [
    field('PROFESSOR', shortened(teacher)),
    field('DISCIPLINA', subject ?? ''),
    field('VALOR', worth ? pointsOf(worth) : ''),
    field('TURMA', room ? `${room[0]}º ano ${room.slice(1)}` : ''),
  ];
  return [
    paragraph(first.join(tab), { stops, over: 4, under: 2, lines: { bottom: 'single' } }),
    // Room over it for the name of the student.
    paragraph([field('DISCENTE'), field('DATA')].join(tab), {
      stops: stops.slice(-1),
      over: 12,
      under: 4,
    }),
  ].join('');
}
/** How a part of the document is on the page: each ends with its own. The letterhead is over the first page alone, and
 * what is under it goes down as much as it takes. */
function section(
  margin: number,
  { columns, gap }: { columns: number; gap: number },
  hasLetterhead = false,
): string {
  const sides = ['top', 'right', 'bottom', 'left', 'header', 'footer'].map(
    (side) => `w:${side}="${twips(margin)}"`,
  );
  const over = hasLetterhead ? `<w:headerReference w:type="first" r:id="${HEADER}"/>` : '';
  return `<w:sectPr>${over}<w:type w:val="continuous"/><w:pgSz w:w="${twips(PAPER.wide)}" w:h="${twips(PAPER.tall)}"/><w:pgMar ${sides.join(' ')} w:gutter="0"/><w:cols w:num="${columns}" w:space="${twips(gap)}"/>${hasLetterhead ? '<w:titlePg/>' : ''}</w:sectPr>`;
}
const ONE = { columns: 1, gap: 0 };
/** Ends a part with almost no height of its own. */
const endOf = (its: string) =>
  `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>${its}</w:pPr></w:p>`;
const titleOn = (title: string) =>
  paragraph(run({ text: title, letter: PAPER.title, font: 'Arial Black' }), {
    isCentred: true,
    lines: { top: 'double', bottom: 'double' },
    over: 4,
  });

const RELATIONS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const relation = (id: string, kind: string, target: string, isOutside = false) =>
  `<Relationship Id="${id}" Type="${RELATIONS}/${kind}" Target="${target}"${isOutside ? ' TargetMode="External"' : ''}/>`;
/** The pictures of a sheet, by their marks. */
export type Figures = ReadonlyMap<string, Bytes>;
/** Where a figure is in the file: if the device loses it, it comes back from there. */
export const mediaOf = (mark: string) => `word/media/${linkOf({ mark })}.jpeg`;
async function documentWith(
  blank: ArrayBuffer,
  body: string,
  {
    letterhead = null,
    figures = new Map(),
    sheet = [],
  }: {
    letterhead?: Bytes | null;
    figures?: Figures;
    /** What there is in it, for the pages its figures came from. */
    sheet?: LessonSheetV1;
  } = {},
): Promise<Blob> {
  const textOf = (name: string) =>
    filesIn(blank)
      .find((one) => one.name === name)!
      .text();
  const [NAME, LINKS, TYPES] = [
    'word/document.xml',
    'word/_rels/document.xml.rels',
    '[Content_Types].xml',
  ];
  const withIn = async (name: string, end: string, more: readonly string[]) =>
    (await textOf(name)).replace(end, more.join('') + end);
  const text = await textOf(NAME);
  const links = [
    ...[...figures.keys()].map((mark) =>
      relation(linkOf({ mark }), 'image', mediaOf(mark).replace('word/', '')),
    ),
    ...sheet.flatMap(({ id, piece }) =>
      piece.is === 'figure' && piece.source
        ? [relation(sourceOf(id), 'hyperlink', quoted(piece.source.page), true)]
        : [],
    ),
  ];
  const parts = new Map<string, string | Bytes>([
    [NAME, text.replace(/<w:body>[\s\S]*<\/w:body>/u, () => `<w:body>${body}</w:body>`)],
    ...[...figures].map(([mark, bytes]) => [mediaOf(mark), bytes] as const),
  ]);
  if (letterhead) {
    // The header has the same names for things as the document.
    const names = /<w:document([^>]*)>/u.exec(text)![1];
    const type = 'application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml';
    const link = relation(PICTURE, 'image', `media/${PICTURE}.jpeg`);
    const told = `<Override PartName="/word/${HEADER}.xml" ContentType="${type}"/>`;
    links.push(relation(HEADER, 'header', `${HEADER}.xml`));
    parts
      .set(TYPES, await withIn(TYPES, '</Types>', [told]))
      .set(`word/${HEADER}.xml`, `${DECLARED}<w:hdr${names}>${letterheadOf(letterhead)}</w:hdr>`)
      .set(
        `word/_rels/${HEADER}.xml.rels`,
        `${DECLARED}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${link}</Relationships>`,
      )
      .set(`word/media/${PICTURE}.jpeg`, letterhead);
  }
  if (links.length) parts.set(LINKS, await withIn(LINKS, '</Relationships>', links));
  return withParts(blank, parts);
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
  const isForSums = about.subject === 'Matemática';
  const { figures } = about;
  const letterhead = about.letterhead && canPrint(about.letterhead) ? about.letterhead : null;
  const body = [
    fieldsOf(about, worthOf(sheet)),
    titleOn(title),
    endOf(section(PAPER.margin, ONE, letterhead !== null)),
    piecesOf(sheet, { ...measures, wide: columnWide(measures), isForSums }),
    // Something after the columns shares what is in the last page between them.
    endOf(section(PAPER.margin, measures)),
    section(PAPER.margin, ONE),
  ];
  return documentWith(blank, body.join(''), { letterhead, figures, sheet });
}
/** What the teacher keeps: a plan, or a text to be read. */
function forTeacher(
  blank: ArrayBuffer,
  sheet: LessonSheetV1,
  title: string,
  { teacher, subject, figures }: About,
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
  return documentWith(blank, body.join(''), { figures, sheet });
}
/** The answers, on white: the title, and each by the number of its question. */
function answersOf(blank: ArrayBuffer, sheet: LessonSheetV1, title: string): Promise<Blob> {
  const { letter } = PAPER;
  const lines = questionsIn(sheet).map((question, at) => {
    const { options, answer, why } = question;
    const right = options.length ? answer.toUpperCase() : answer || 'Resposta pessoal';
    const text = [right, why].filter(Boolean).join(' – ');
    const number = run({ text: `${at + 1}. ${worthIn(question)}`, letter, isBold: true });
    return paragraph(number + run({ text, letter }), { over: 4 });
  });
  const keys = keysIn(sheet).map((key) =>
    paragraph(run({ text: 'Figura: ', letter, isBold: true }) + run({ text: key, letter }), {
      over: 4,
    }),
  );
  const body = [
    paragraph(run({ text: `GABARITO – ${title}`, letter: 12, isBold: true })),
    ...lines,
    ...keys,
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
  const body = await (isGiven(sheet)
    ? forStudents(blank, sheet, title, about, look)
    : forTeacher(blank, sheet, title, about));
  const made = [{ name: `${name}.docx`, body }];
  if (!hasAnswers(sheet)) return made;
  return [
    ...made,
    { name: `${LESSON_KEY_V1}${name}.docx`, body: await answersOf(blank, sheet, title) },
  ];
}
