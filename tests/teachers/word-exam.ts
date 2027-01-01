import { zipFilesV1 } from '../../server/gradebook/onedrive-sync/links/zip-package-v1';
import { filesIn } from '../../src/teachers/home/papers/zip';

/*
 * Word documents put together for the tests, as the exams of a school are: boxes of text written twice, figures beside
 * the words, numbers that Word draws. Nothing in them is of anybody.
 */
const SPACES = [
  'w=http://schemas.openxmlformats.org/wordprocessingml/2006/main',
  'r=http://schemas.openxmlformats.org/officeDocument/2006/relationships',
  'wp=http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing',
  'a=http://schemas.openxmlformats.org/drawingml/2006/main',
  'pic=http://schemas.openxmlformats.org/drawingml/2006/picture',
  'wps=http://schemas.microsoft.com/office/word/2010/wordprocessingShape',
  'mc=http://schemas.openxmlformats.org/markup-compatibility/2006',
  'v=urn:schemas-microsoft-com:vml',
  'w14=http://schemas.microsoft.com/office/word/2010/wordml',
]
  .map((one) => one.replace(/^(\w+)=(.+)$/u, 'xmlns:$1="$2"'))
  .join(' ');
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
/** A millimetre, in what figures are measured in. */
export const MM = 36_000;

export const run = (text: string, looks = '') =>
  text
    .split('\t')
    .map(
      (part) =>
        `<w:r>${looks && `<w:rPr>${looks}</w:rPr>`}<w:t xml:space="preserve">${part}</w:t></w:r>`,
    )
    .join('<w:r><w:tab/></w:r>');
export const line = (content: string, looks = '') =>
  `<w:p>${looks && `<w:pPr>${looks}</w:pPr>`}${content}</w:p>`;
/** A paragraph of each of these, and a blank one of each ''. */
export const text = (...lines: readonly string[]) =>
  lines.map((one) => (one ? line(run(one)) : '<w:p/>')).join('');
/** One that Word numbers: `list` is of the ones in `LISTS`. */
export const listed = (content: string, list: number, level = 0) =>
  line(content, `<w:numPr><w:ilvl w:val="${level}"/><w:numId w:val="${list}"/></w:numPr>`);

let ids = 0;
const picture = (wide: number, tall: number) =>
  `<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="0" name="f.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId9"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${wide * MM}" cy="${tall * MM}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic>`;
const about = (name: string) => `<wp:docPr id="${(ids += 1)}" name="${name}"/>`;
/** A figure between the letters, so many millimetres wide and tall. */
export const figure = (name: string, wide = 60, tall = 30) =>
  `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${wide * MM}" cy="${tall * MM}"/>${about(name)}<wp:cNvGraphicFramePr/>${picture(wide, tall)}</wp:inline></w:drawing></w:r>`;
/** A line that is drawn, so many millimetres long or, with `tall`, standing. */
export const drawnLine = (name: string, wide: number, tall = 0) =>
  `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${wide * MM}" cy="${tall * MM}"/>${about(name)}<wp:cNvGraphicFramePr/><a:graphic><a:graphicData uri="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"><wps:wsp><wps:cNvCnPr/><wps:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${wide * MM}" cy="${tall * MM}"/></a:xfrm><a:prstGeom prst="line"><a:avLst/></a:prstGeom><a:ln w="9525"><a:solidFill><a:srgbClr val="000000"/></a:solidFill></a:ln></wps:spPr><wps:bodyPr/></wps:wsp></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
const FLOATS =
  'distT="0" distB="0" distL="114300" distR="114300" simplePos="0" relativeHeight="2" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="1"';
const placed = (down: number, wide: number, tall: number, side = 'right') =>
  `<wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="column"><wp:align>${side}</wp:align></wp:positionH><wp:positionV relativeFrom="paragraph"><wp:posOffset>${down * MM}</wp:posOffset></wp:positionV><wp:extent cx="${wide * MM}" cy="${tall * MM}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapSquare wrapText="bothSides"/>`;
/** A figure at the right of the words, so many millimetres under the top of its paragraph. */
export const floating = (name: string, down = 0, wide = 40, tall = 25) =>
  `<w:r><w:drawing><wp:anchor ${FLOATS}>${placed(down, wide, tall)}${about(name)}<wp:cNvGraphicFramePr/>${picture(wide, tall)}</wp:anchor></w:drawing></w:r>`;
/** One that is behind the words of all of the page. */
export const behind = (name: string) =>
  floating(name, 0, 150, 200).replace('behindDoc="0"', 'behindDoc="1"');
/** A box of text, which Word writes twice. */
export const box = (content: string, tall = 22) =>
  `<w:r><mc:AlternateContent><mc:Choice Requires="wps"><w:drawing><wp:anchor ${FLOATS}>${placed(0, 160, tall, 'left')}${about('Caixa')}<wp:cNvGraphicFramePr/><a:graphic><a:graphicData uri="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"><wps:wsp><wps:cNvSpPr txBox="1"/><wps:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${160 * MM}" cy="${tall * MM}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:ln w="9525"><a:solidFill><a:srgbClr val="000000"/></a:solidFill></a:ln></wps:spPr><wps:txbx><w:txbxContent>${content}</w:txbxContent></wps:txbx><wps:bodyPr/></wps:wsp></a:graphicData></a:graphic></wp:anchor></w:drawing></mc:Choice><mc:Fallback><w:pict><v:shape id="c${(ids += 1)}" style="position:absolute;width:450pt;height:60pt"><v:textbox><w:txbxContent>${content}</w:txbxContent></v:textbox></v:shape></w:pict></mc:Fallback></mc:AlternateContent></w:r>`;
const BORDERS = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV']
  .map((side) => `<w:${side} w:val="single" w:sz="4" w:space="0" w:color="000000"/>`)
  .join('');
/** A table of these cells: each is what is in it, or its words alone. */
export const table = (...rows: readonly (readonly string[])[]) => {
  const columns = Math.max(...rows.map(({ length }) => length));
  const wide = Math.floor(9000 / columns);
  const cell = (content: string, span: number) =>
    `<w:tc><w:tcPr><w:tcW w:w="${wide * span}" w:type="dxa"/>${span > 1 ? `<w:gridSpan w:val="${span}"/>` : ''}</w:tcPr>${content.startsWith('<') ? content : text(content)}</w:tc>`;
  return [
    `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>${BORDERS}</w:tblBorders></w:tblPr>`,
    `<w:tblGrid>${`<w:gridCol w:w="${wide}"/>`.repeat(columns)}</w:tblGrid>`,
    ...rows.map(
      (row) =>
        `<w:tr>${row.map((one) => cell(one, row.length === 1 ? columns : 1)).join('')}</w:tr>`,
    ),
    '</w:tbl>',
  ].join('');
};

const level = (at: number, format: string, looks: string, start = 1) =>
  `<w:lvl w:ilvl="${at}"><w:start w:val="${start}"/><w:numFmt w:val="${format}"/><w:lvlText w:val="${looks}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${360 * (at + 1)}" w:hanging="360"/></w:pPr></w:lvl>`;
const shape = (id: number, ...levels: readonly string[]) =>
  `<w:abstractNum w:abstractNumId="${id}"><w:multiLevelType w:val="multilevel"/>${levels.join('')}</w:abstractNum>`;
/** 1: "1." and, in it, "a)". 2: "5)", from the fifth on. 4 to 9: "a)" by itself. */
const LISTS = [
  shape(1, level(0, 'decimal', '%1.'), level(1, 'lowerLetter', '%2)')),
  shape(2, level(0, 'decimal', '%1)', 5)),
  ...[4, 5, 6, 7, 8, 9].map((id) => shape(id, level(0, 'lowerLetter', '%1)'))),
  ...[1, 2, 4, 5, 6, 7, 8, 9].map(
    (id) => `<w:num w:numId="${id}"><w:abstractNumId w:val="${id}"/></w:num>`,
  ),
].join('');
const PAGE =
  '<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="850" w:right="1134" w:bottom="850" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/>';
export const section = (columns = 1, type = 'continuous') =>
  `<w:sectPr><w:headerReference w:type="default" r:id="rId3"/><w:type w:val="${type}"/>${PAGE}<w:cols w:num="${columns}" w:space="708"/></w:sectPr>`;

const OFFICE = 'application/vnd.openxmlformats-officedocument.wordprocessingml';
const LINKS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const links = (...some: readonly (readonly [id: string, kind: string, target: string])[]) =>
  `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${some
    .map(
      ([id, kind, target]) =>
        `<Relationship Id="${id}" Type="${LINKS}/${kind}" Target="${target}"/>`,
    )
    .join('')}</Relationships>`;
/** The smallest picture there is. */
const PIXEL = Uint8Array.from(
  atob(
    'iVBORw0KGgoAAAANSUhEUgAAAAYAAAAECAAAAACIbxGfAAAAE0lEQVR42mOouASCDGCyggGFBwDYrA95XqmDRQAAAABJRU5ErkJggg==',
  ),
  (sign) => sign.codePointAt(0)!,
);
const PARTS: Readonly<Record<string, string>> = {
  '[Content_Types].xml': `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>${[
    ['document', 'document.main'],
    ['styles', 'styles'],
    ['numbering', 'numbering'],
    ['header1', 'header'],
    ['settings', 'settings'],
  ]
    .map(
      ([name, kind]) =>
        `<Override PartName="/word/${name}.xml" ContentType="${OFFICE}.${kind}+xml"/>`,
    )
    .join('')}</Types>`,
  '_rels/.rels': links(['rId1', 'officeDocument', 'word/document.xml']),
  'word/_rels/document.xml.rels': links(
    ['rId1', 'styles', 'styles.xml'],
    ['rId2', 'numbering', 'numbering.xml'],
    ['rId3', 'header', 'header1.xml'],
    ['rId4', 'settings', 'settings.xml'],
    ['rId9', 'image', 'media/image1.png'],
  ),
  'word/header1.xml': `${HEAD}<w:hdr ${SPACES}><w:p/></w:hdr>`,
  'word/settings.xml': `${HEAD}<w:settings ${SPACES}/>`,
  'word/styles.xml': `${HEAD}<w:styles ${SPACES}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="24"/></w:rPr></w:rPrDefault></w:docDefaults></w:styles>`,
  'word/numbering.xml': `${HEAD}<w:numbering ${SPACES}>${LISTS}</w:numbering>`,
};
const field = (kind: string) => `<w:r><w:fldChar w:fldCharType="${kind}"/></w:r>`;
/** What the list of the students fills, with what it was last filled with. */
export const merged = (name: string, words: string, looks = '') =>
  [
    field('begin'),
    `<w:r><w:instrText xml:space="preserve"> MERGEFIELD ${name} </w:instrText></w:r>`,
    field('separate'),
    words && run(words, looks),
    field('end'),
  ].join('');
/** What goes beside the document: the top of its pages, the list that fills it, and what it tells of itself. */
export const ofMerge = (top: string, name: string): Readonly<Record<string, string>> => ({
  'word/header1.xml': `${HEAD}<w:hdr ${SPACES}>${top}</w:hdr>`,
  'word/settings.xml': `${HEAD}<w:settings ${SPACES}><w:zoom w:percent="100"/><w:mailMerge><w:mainDocumentType w:val="formLetters"/><w:dataType w:val="native"/><w:query w:val="SELECT * FROM \`Turma$\`"/><w:dataSource r:id="rId1"/><w:odso><w:src r:id="rId1"/><w:recipientData r:id="rId2"/></w:odso></w:mailMerge><w:defaultTabStop w:val="708"/></w:settings>`,
  'word/_rels/settings.xml.rels': links(
    ['rId1', 'mailMergeSource', 'file:///C:\\Listas\\turma.xlsx" TargetMode="External'],
    ['rId2', 'mailMergeRecipientData', 'recipientData.xml'],
    ['rId3', 'attachedTemplate', 'file:///C:\\Modelo.dotx" TargetMode="External'],
  ),
  'word/recipientData.xml': `${HEAD}<w:recipients ${SPACES}><w:recipientData><w:active w:val="1"/></w:recipientData></w:recipients>`,
  'docProps/core.xml': `${HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${name}</dc:title><dc:creator>Professor Modelo</dc:creator><cp:keywords>${name}</cp:keywords></cp:coreProperties>`,
  'docProps/app.xml': `${HEAD}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes"><TitlesOfParts><vt:vector size="1" baseType="lpstr"><vt:lpstr>${name}</vt:lpstr></vt:vector></TitlesOfParts><Application>Microsoft Office Word</Application></Properties>`,
  'docProps/thumbnail.xml': `<picture>${name}</picture>`,
  '_rels/.rels': links(
    ['rId1', 'officeDocument', 'word/document.xml'],
    ['rId2', 'metadata/thumbnail', 'docProps/thumbnail.xml'],
    ['rId3', 'extended-properties', 'docProps/app.xml'],
  ),
});
/** A whole file with this written in it, and with these other parts. */
export async function wordOf(
  body: string,
  {
    last = section(),
    parts = {},
  }: { last?: string; parts?: Readonly<Record<string, string>> } = {},
): Promise<ArrayBuffer> {
  const bytes = (some: string) => new TextEncoder().encode(some);
  const stream = await zipFilesV1(
    (async function* () {
      for (const [name, content] of Object.entries({ ...PARTS, ...parts }))
        yield [name, bytes(content)] as const;
      yield [
        'word/document.xml',
        bytes(
          `${HEAD}<w:document ${SPACES} mc:Ignorable="w14"><w:body>${body}${last}</w:body></w:document>`,
        ),
      ] as const;
      yield ['word/media/image1.png', PIXEL] as const;
    })(),
  );
  return stream.slice().buffer as ArrayBuffer;
}
export const partOf = (file: ArrayBuffer, name: string) =>
  filesIn(file)
    .find((one) => one.name === name)!
    .text();

const opened = async (file: ArrayBuffer, name: string) =>
  new DOMParser().parseFromString(await partOf(file, name), 'application/xml');
const all = (node: Document | Element, name: string) => [...node.getElementsByTagNameNS('*', name)];
const own = (node: Element, name: string) =>
  [...node.attributes].find(({ localName }) => localName === name)?.value;
const twice = (some: readonly (string | undefined)[]) =>
  some.filter((one, at) => one !== undefined && some.indexOf(one) < at);
/** What would have Word say that a file is broken: nothing, when it is not. */
export async function faultsIn(file: ArrayBuffer): Promise<string[]> {
  const names = filesIn(file).map(({ name }) => name);
  const [types, document, numbering, links] = await Promise.all(
    [
      '[Content_Types].xml',
      'word/document.xml',
      'word/numbering.xml',
      'word/_rels/document.xml.rels',
    ].map((name) => opened(file, name)),
  );
  const known = new Map(
    all(links!, 'Relationship').map((one) => [own(one, 'Id'), own(one, 'Target')]),
  );
  const shown = all(document!, '*').filter((one) => !one.closest('Fallback'));
  const these = (name: string) => shown.filter(({ localName }) => localName === name);
  const lists = new Set(all(numbering!, 'num').map((one) => own(one, 'numId')));
  const ids = (name: string, id = 'id') => these(name).map((one) => own(one, id));
  const check = (what: string, wrong: readonly unknown[]) =>
    wrong.length ? [`${what}: ${wrong.join(', ')}`] : [];
  const endsWith = (place: string, last: string) =>
    these(place).filter((one) => one.lastElementChild?.localName !== last);
  const ends = { bookmarkStart: 'bookmarkEnd', commentRangeStart: 'commentRangeEnd' };
  return [
    ...check(
      'not read',
      [types!, document!, numbering!].flatMap((one) => all(one, 'parsererror')),
    ),
    ...check(
      'without a type',
      names.filter(
        (name) =>
          !all(types!, 'Override').some((one) => own(one, 'PartName') === `/${name}`) &&
          !all(types!, 'Default').some((one) => name.endsWith(`.${own(one, 'Extension')}`)),
      ),
    ),
    ...check('the same name twice', twice(names)),
    ...check(
      'linked to nothing',
      [...known.values()].filter((target) => !names.includes(`word/${target}`)),
    ),
    ...check(
      'of no link',
      ids('blip', 'embed').filter((id) => !known.has(id)),
    ),
    ...check('the same figure twice', twice(ids('docPr'))),
    ...check('the same mark twice', twice(ids('p', 'paraId'))),
    ...check(
      'of no list',
      ids('numId', 'val').filter((id) => !lists.has(id)),
    ),
    ...check('the same list twice', twice(all(numbering!, 'num').map((one) => own(one, 'numId')))),
    ...Object.entries(ends).flatMap(([start, end]) => {
      const [from, to] = [ids(start), ids(end)];
      return check('half of a mark', [
        ...from.filter((id) => !to.includes(id)),
        ...to.filter((id) => !from.includes(id)),
      ]);
    }),
    ...check('cells without a line', endsWith('tc', 'p')),
    ...check('boxes without a line', endsWith('txbxContent', 'p')),
    ...check('a document without pages', endsWith('body', 'sectPr')),
    ...check('tables without rows', endsWith('tbl', 'tr')),
    ...check('rows without cells', endsWith('tr', 'tc')),
  ];
}
/** The words of the paragraphs that are not, letter by letter, as one of the file before. */
export async function newIn(before: ArrayBuffer, after: ArrayBuffer): Promise<string[]> {
  const [old, next] = await Promise.all(
    [before, after].map(async (file) =>
      all(await opened(file, 'word/document.xml'), 'p').map((one) => ({
        words: all(one, 't')
          .map((letters) => letters.textContent)
          .join(''),
        whole: new XMLSerializer().serializeToString(one),
      })),
    ),
  );
  const known = new Set(old!.map(({ whole }) => whole));
  return next!.filter(({ whole }) => !known.has(whole)).map(({ words }) => words);
}
