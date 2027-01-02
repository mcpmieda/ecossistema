// @vitest-environment jsdom
import { invented } from './invented-school';
import { Blob as NodeBlob } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SheetPieceV1 } from '../../shared/teachers/assistant-v1';
import {
  blocksV1,
  repicturedV1,
  withChangeV1,
  type FigureV1,
  type LessonSheetV1,
} from '../../shared/teachers/lesson-sheet-v1';
import { mapOfV1 } from '../../shared/teachers/maps-v1';
import { openedPart, partsIn, nameOf } from '../../src/teachers/cloud/robot/zip-write';
import {
  howComes,
  madeAsked,
  sheetAfter,
  spotAt,
  toldLesson,
} from '../../src/teachers/home/lesson/by-hand';
import { documentsOf, mediaOf } from '../../src/teachers/home/lesson/document';
import { moved } from '../../src/teachers/home/lesson/moved';
import { acrossOf, sizeIn, USUAL } from '../../src/teachers/home/lesson/paper';
import { storyOf } from '../../src/teachers/home/lesson/story';
import { openSchool } from '../../src/teachers/school';
import { jpeg } from '../support/jpeg-v1';

/** What the browser draws of any picture. */
const drawn = vi.hoisted(() => ({ bytes: null as Uint8Array<ArrayBuffer> | null }));
vi.mock('../../src/teachers/cloud/robot/light', () => ({
  openPicture: async () => drawn.bytes && { draw: async () => drawn.bytes, close: () => undefined },
}));
/** The browser of the test has no pen: what it would have drawn is the same each time. */
const pen = vi.hoisted(() => ({ drew: [] as unknown[] }));
vi.mock('../../src/teachers/home/lesson/drawing', () => ({
  drawnOn: (canvas: HTMLCanvasElement, made: unknown) => {
    pen.drew.push(made);
    canvas.toDataURL = () =>
      `data:image/jpeg;base64,${Buffer.from(jpeg(1600, 800)).toString('base64')}`;
  },
}));
vi.stubGlobal('Blob', NodeBlob);
openSchool(invented());

const MARK = 'ab'.repeat(16);
const figure = (more: Partial<FigureV1> = {}): FigureV1 => ({
  is: 'figure',
  text: '',
  alt: 'O ciclo da água',
  mark: MARK,
  tall: 0.5,
  wide: 8,
  ...more,
});
const question = (text: string, options = ['1', '2', '3', '4']) =>
  ({ is: 'question', text, options, lines: 0, answer: 'a', why: '' }) as const;
const SHEET: LessonSheetV1 = [
  { id: 1, piece: { is: 'title', text: 'Água', of: 'activity' } },
  { id: 2, piece: { is: 'text', text: 'Leia.' } },
  { id: 3, piece: { ...question('Um?'), options: ['1', '2', '3', '4'] } },
  { id: 4, piece: figure({ at: 'in' }) },
  { id: 5, piece: { ...question('Dois?'), options: ['1', '2', '3', '4'] } },
];
const idsOf = (sheet: LessonSheetV1) => sheet.map(({ id }) => id);
const placeOf = (sheet: LessonSheetV1, id: number) => {
  const { piece } = sheet.find((one) => one.id === id)!;
  return [idsOf(sheet).join(' '), piece.is === 'figure' ? piece.at : null];
};

describe('a figure of a question', () => {
  it('is never parted from it: nothing goes between them, and it leaves with it', () => {
    expect(blocksV1(SHEET).map(idsOf)).toEqual([[1], [2], [3, 4], [5]]);
    const text = { is: 'text', text: 'Mais.' } as const;
    const more = withChangeV1(SHEET, { do: 'put', id: 9, after: 3, piece: text });
    expect(idsOf(more)).toEqual([1, 2, 3, 4, 9, 5]);
    expect(idsOf(withChangeV1(SHEET, { do: 'drop', id: 3 }))).toEqual([1, 2, 5]);
    expect(idsOf(withChangeV1(SHEET, { do: 'drop', id: 4 }))).toEqual([1, 2, 3, 5]);
  });
  it('goes over what is asked before it, and is of the next question there', () => {
    const over = withChangeV1(SHEET, {
      do: 'put',
      id: 9,
      after: 5,
      piece: figure({ at: 'over' }),
    });
    expect(blocksV1(over).map(idsOf)).toEqual([[1], [2], [3, 4], [9, 5]]);
  });
  it('goes after the ones that are already in its place', () => {
    const put = (sheet: LessonSheetV1, id: number, at: 'over' | 'in') =>
      withChangeV1(sheet, { do: 'put', id, after: 5, piece: figure({ at }) });
    const all = put(put(put(SHEET, 7, 'over'), 8, 'over'), 9, 'in');
    expect(idsOf(all)).toEqual([1, 2, 3, 4, 7, 8, 5, 9]);
  });
  it('goes with it when it changes places', () => {
    expect(idsOf(moved(SHEET, 3, 1))).toEqual([1, 2, 5, 3, 4]);
    expect(idsOf(moved(SHEET, 5, -1))).toEqual([1, 2, 5, 3, 4]);
    expect(moved(SHEET, 3, -1)).toBe(SHEET);
  });
  it('goes one place at a time, through every one there is', () => {
    let sheet = SHEET;
    const down: unknown[] = [];
    for (let step = 0; step < 5; step += 1) {
      sheet = moved(sheet, 4, 1);
      down.push(placeOf(sheet, 4));
    }
    expect(down).toEqual([
      ['1 2 3 4 5', 'under'],
      ['1 2 3 4 5', 'over'],
      ['1 2 3 5 4', 'in'],
      ['1 2 3 5 4', 'under'],
      // There is none after it.
      ['1 2 3 5 4', 'under'],
    ]);
    const up: unknown[] = [];
    for (let step = 0; step < 6; step += 1) {
      sheet = moved(sheet, 4, -1);
      up.push(placeOf(sheet, 4));
    }
    expect(up.slice(1)).toEqual([
      ['1 2 3 4 5', 'over'],
      ['1 2 3 4 5', 'under'],
      ['1 2 3 4 5', 'in'],
      ['1 2 4 3 5', 'over'],
      ['1 4 2 3 5', undefined],
    ]);
  });
});

describe('the robot', () => {
  const NEW: SheetPieceV1 = {
    n: 0,
    after: 0,
    is: 'question',
    text: '',
    options: [],
    lines: 0,
    answer: '',
  };
  const after = (...all: Partial<SheetPieceV1>[]) => {
    const now = sheetAfter(SHEET, {
      title: '',
      drop: [],
      put: all.map((one) => ({ ...NEW, ...one })),
    });
    if ('why' in now) throw new Error(now.why);
    return now.sheet;
  };
  const pieceOf = (sheet: LessonSheetV1, id: number) => sheet.find((one) => one.id === id)!.piece;
  it('is told where each one is and what it shows, and not which picture it is', () => {
    const [told] = toldLesson(SHEET, true);
    expect(told).toContain(
      '4. figura, dentro da questão 1: 8 cm de largura, sem legenda, [mostra: O ciclo da água]',
    );
    expect(told).toContain('5. questão 2:');
    expect(told).not.toContain(MARK);
  });
  it('changes how it is, and leaves what it did not say', () => {
    const is = 'figure';
    expect(pieceOf(after({ n: 4, is, figure: { wide: 6 } }), 4)).toEqual(
      figure({ at: 'in', wide: 6 }),
    );
    // Without saying again that it is a figure.
    const named = after({ n: 4, text: 'Figura 1' });
    expect(pieceOf(named, 4)).toMatchObject({ is, text: 'Figura 1', wide: 8 });
    expect(pieceOf(after({ n: 4, is, figure: { wide: 90 } }), 4)).toMatchObject({ wide: 20 });
    const [off] = [
      sheetAfter(named, { title: '', drop: [], put: [{ ...NEW, n: 4, text: 'apagar' }] }),
    ];
    expect('sheet' in off! && pieceOf(off.sheet, 4)).toEqual(figure({ at: 'in' }));
  });
  it('takes it to another place, and a question with its own', () => {
    const is = 'figure';
    expect(placeOf(after({ n: 4, is, after: 5 }), 4)).toEqual(['1 2 3 5 4', 'in']);
    expect(placeOf(after({ n: 4, is, figure: { at: 'before' } }), 4)).toEqual([
      '1 2 4 3 5',
      'over',
    ]);
    // "Põe depois do texto."
    expect(placeOf(after({ n: 4, is, after: 2 }), 4)).toEqual(['1 2 4 3 5', undefined]);
    expect(idsOf(after({ n: 3, after: 5 }))).toEqual([1, 2, 5, 3, 4]);
  });
  it('hides where it came from, and tells it', () => {
    const page = 'https://www.aula.example/rio';
    const sheet = SHEET.map((one) =>
      one.id === 4 ? { id: 4, piece: figure({ at: 'in', source: { page } }) } : one,
    );
    expect(toldLesson(sheet, true)[0]).toContain('fonte aula.example/rio, [mostra:');
    const put = [{ ...NEW, n: 4, is: 'figure' as const, figure: { source: 'hide' as const } }];
    const hidden = sheetAfter(sheet, { title: '', drop: [], put });
    const now = 'sheet' in hidden ? hidden.sheet : [];
    expect(pieceOf(now, 4)).toMatchObject({ source: { page, isHidden: true } });
    expect(toldLesson(now, true)[0]).toContain('fonte aula.example/rio, escondida');
  });
  it('knows which are its own drawings, to change them', () => {
    const made = { is: 'drawing', w: 1000, h: 500, shapes: [] } as const;
    const sheet = SHEET.map((one) =>
      one.id === 4 ? { id: 4, piece: figure({ at: 'in', made }) } : one,
    );
    expect(toldLesson(sheet, true)[0]).toContain('dentro da questão 1: desenho seu, 8 cm');
    // With another picture in its place it is a drawing no more.
    expect(repicturedV1(figure({ made }), figure()).made).toBeUndefined();
  });
  const rows = [
    { name: 'Janeiro', value: 20 },
    { name: 'Março', value: 15 },
  ];
  const chart = { kind: 'bars', title: '', unit: 'mm', rows, hasValues: false } as const;
  const withMade = (more: Partial<FigureV1>) =>
    SHEET.map((one) => (one.id === 4 ? { id: 4, piece: figure({ at: 'in', ...more }) } : one));
  it('knows the numbers of a chart, and changes only what was said of them', () => {
    const made = { is: 'chart', ...chart } as const;
    const [told] = toldLesson(withMade({ made, alt: 'Chuva' }), true);
    expect(told).toContain('(mm): Janeiro 20; Março 15, sem os números à mostra, 8 cm');
    const asked = { chart: { rows: [{ name: 'março', value: 12 }], title: 'Chuva' } };
    expect(madeAsked(asked, made)).toEqual({
      ...made,
      title: 'Chuva',
      rows: [rows[0], { name: 'Março', value: 12 }],
    });
    const fresh = madeAsked({ chart: { kind: 'pie', rows } });
    expect(fresh).toMatchObject({ is: 'chart', kind: 'pie', rows, hasValues: true });
  });
  it('knows what is on a map, and leaves the places of one out of another', () => {
    const paint = [{ place: 'Bahia', color: 'orange' as const }];
    const made = { is: 'map', ...mapOfV1('brasil'), names: 'numbers', paint } as const;
    const [told] = toldLesson(withMade({ made, key: '1 Roraima; 2 Amapá' }), true);
    expect(told).toContain('"names":"numbers"');
    expect(told).toContain('os números são: 1 Roraima; 2 Amapá');
    expect(madeAsked({ map: { names: 'none' } }, made)).toEqual({ ...made, names: 'none' });
    expect(madeAsked({ map: { of: 'africa' } }, made)).toEqual({
      ...made,
      of: 'africa',
      paint: [],
    });
  });
  it('makes a map by itself, and has the teacher look at the numbers of a new chart', () => {
    const made = { is: 'chart', ...chart } as const;
    const how = (figure: SheetPieceV1['figure'], n = 0, sheet: LessonSheetV1 = SHEET) =>
      howComes(sheet, { ...NEW, is: 'figure', n, figure });
    expect(how({ map: { of: 'bahia' } })).toBe('brought');
    expect(how({ chart: { rows } })).toBe('chosen');
    // A picture is there, and no chart.
    expect(how({ chart: { rows } }, 4)).toBe('chosen');
    expect(how({ chart: { rows } }, 4, withMade({ made }))).toBe('brought');
    expect([how({}), how({ wide: 5 }, 4), how({ same: 4 })]).toEqual(['chosen', null, null]);
  });
  it('puts the same one in another question, also in one that it just put', () => {
    const is = 'figure';
    const again = after({ is, after: 5, figure: { same: 4, at: 'after', wide: 5 } });
    expect(again.at(-1)).toEqual({ id: 6, piece: figure({ at: 'under', wide: 5 }) });
    const fresh = after({ text: 'Três?', lines: 2 }, { is, figure: { same: 4, at: 'inside' } });
    expect(idsOf(fresh)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(blocksV1(fresh).at(-1)).toMatchObject([{ id: 6 }, { id: 7, piece: { at: 'in' } }]);
  });
  it('puts one that came, and says why not when none did', () => {
    const given: SheetPieceV1 = { ...NEW, is: 'figure', after: 5, figure: { file: 2, wide: 5 } };
    const how = { title: '', drop: [], put: [given] };
    const brought = new Map([[given, figure({ mark: 'cd'.repeat(16) })]]);
    const put = sheetAfter(SHEET, how, brought);
    expect('sheet' in put && put.sheet.at(-1)).toEqual({
      id: 6,
      piece: figure({ mark: 'cd'.repeat(16), at: 'in', wide: 5 }),
    });
    expect(sheetAfter(SHEET, how)).toEqual({ why: 'Essa peça não é uma figura.' });
    // In the place of the one that is there, which keeps its caption and not what it showed.
    const other = { ...given, n: 4, after: 0, figure: { file: 2 } };
    const map = figure({ mark: 'cd'.repeat(16), alt: 'Um mapa', tall: 1 });
    const changed = sheetAfter(SHEET, { ...how, put: [other] }, new Map([[other, map]]));
    expect('sheet' in changed && pieceOf(changed.sheet, 4)).toEqual({ ...map, at: 'in' });
    expect(spotAt(SHEET, 4, undefined)).toEqual({ beside: 3, at: 'in' });
    expect(spotAt(SHEET, 2, 'before')).toEqual({ beside: 1 });
  });
});
it('is in the story by the question it is of', () => {
  const told = (now: LessonSheetV1) =>
    storyOf({ sheet: SHEET, look: USUAL }, { sheet: now, look: USUAL });
  expect(told(SHEET.filter(({ id }) => id !== 4))).toBe('Saiu a figura da questão 1');
  const smaller = { id: 4, piece: figure({ at: 'in', wide: 5 }) };
  expect(told(withChangeV1(SHEET, { do: 'put', after: null, ...smaller }))).toBe(
    'Mudou a figura da questão 1 (tamanho)',
  );
});

const file = readFileSync('src/teachers/cloud/assets/novo.docx');
const blank = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer;
const about = { teacher: 'Helena Duarte', room: null, subject: 'Português', letterhead: null };
const wordOf = async (sheet: LessonSheetV1, look = USUAL, letterhead = jpeg(2000, 255, 4096)) => {
  const figures = new Map([[MARK, jpeg(800, 400)]]);
  const [made] = await documentsOf(blank, sheet, { ...about, letterhead, figures }, look);
  const body = await made!.body.arrayBuffer();
  const parts = new Map(partsIn(body).map((part) => [nameOf(part), part]));
  const text = async (name: string) => new TextDecoder().decode(await openedPart(parts.get(name)!));
  return { body, parts, text, xml: await text('word/document.xml') };
};
describe('in the Word', () => {
  it('it is between what is asked and the answers, all of it on one page', async () => {
    const { xml, parts, text } = await wordOf(SHEET);
    const lines = xml.match(/<w:p>.*?<\/w:p>/gu)!;
    const at = lines.findIndex((line) => line.includes('Um?'));
    expect(lines[at + 1]).toContain(`r:embed="figura-${MARK}"`);
    expect(lines[at + 1]).toContain('descr="O ciclo da água"');
    expect(lines[at + 2]).toContain('a) 1');
    // All but the last of the question stay with the next.
    const stays = lines.slice(at, at + 6).map((line) => line.includes('<w:keepNext/>'));
    expect(stays).toEqual([true, true, true, true, true, false]);
    expect(parts.get(mediaOf(MARK))!.body).toEqual(jpeg(800, 400));
    const links = await text('word/_rels/document.xml.rels');
    expect(links).toContain(`Id="figura-${MARK}"`);
    expect(links).toContain('Id="cabecalho"');
  });
  it('it has its caption, and the same number for no two of them', async () => {
    const two = [...SHEET, { id: 6, piece: figure({ text: 'A & B', alt: 'um "rio"' }) }];
    const { xml, parts } = await wordOf(two);
    expect(xml).toContain('A &amp; B');
    expect(xml).toContain('descr="um &quot;rio&quot;"');
    const numbers = [...xml.matchAll(/<wp:docPr id="(\d+)"/gu)].map(([, id]) => id);
    // The first is of the letterhead.
    expect(numbers).toEqual(['5', '7']);
    expect([...parts.keys()].filter((name) => name.includes('media/figura'))).toHaveLength(1);
  });
  it('it says where it came from, as small as the school wants, and a touch opens it', async () => {
    const page = 'https://www.aula.example/rio?a=1&b="2"';
    const from = (isHidden: boolean) =>
      wordOf(
        SHEET.map((one) =>
          one.id === 4 ? { id: 4, piece: figure({ at: 'in', source: { page, isHidden } }) } : one,
        ),
      );
    const shown = await from(false);
    expect(shown.xml).toMatch(
      /<w:hyperlink r:id="fonte-4"><w:r><w:rPr>.*?<w:sz w:val="10"\/><\/w:rPr><w:t xml:space="preserve">aula\.example<\/w:t>/u,
    );
    expect(await shown.text('word/_rels/document.xml.rels')).toContain(
      'Id="fonte-4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://www.aula.example/rio?a=1&amp;b=&quot;2&quot;" TargetMode="External"',
    );
    expect((await from(true)).xml).not.toContain('aula.example');
    // One that takes its place is as open about it.
    const hidden = figure({ source: { page, isHidden: true } });
    expect(repicturedV1(hidden, figure({ source: { page } })).source).toEqual(hidden.source);
    // What no file of Word may have is not in it.
    const odd = await wordOf([...SHEET, { id: 6, piece: figure({ text: 'A\u0003B' }) }]);
    expect(odd.xml).toContain('>AB<');
  });
  it('has what its numbers stand for with the answers, and never in what a student gets', async () => {
    const key = '1 Roraima; 2 Amapá';
    const own = [SHEET[0]!, { id: 4, piece: figure({ key }) }];
    const figures = new Map([[MARK, jpeg(800, 400)]]);
    const [made, answers] = await documentsOf(blank, own, { ...about, figures }, USUAL);
    const textOf = async ({ body }: { body: Blob }) => {
      const parts = partsIn(await body.arrayBuffer());
      const one = parts.find((part) => nameOf(part) === 'word/document.xml')!;
      return new TextDecoder().decode(await openedPart(one));
    };
    expect(await textOf(answers!)).toContain(key);
    expect(await textOf(made!)).not.toContain('Roraima');
  });
  it('it fits in the column, and is never taller than the page', async () => {
    const large = [...SHEET.slice(0, 3), { id: 4, piece: figure({ at: 'in', wide: 20 }) }];
    const wideOf = async (columns: 1 | 2) => {
      const { xml } = await wordOf(large, { columns, space: 'usual' });
      return Number(/<wp:extent cx="(\d+)"/u.exec(xml)![1]) / 360_000;
    };
    expect(await wideOf(1)).toBeCloseTo(20, 1);
    expect(await wideOf(2)).toBeCloseTo(9.375, 2);
    expect(sizeIn(20, { wide: 20, tall: 4 })).toEqual({ wide: 5, tall: 20 });
    expect(acrossOf({ sheet: large, look: { columns: 2, space: 'usual' } })).toBeCloseTo(9.375);
  });
});

describe('the pictures', () => {
  beforeEach(() => {
    vi.resetModules();
    drawn.bytes = jpeg(800, 400);
  });
  const open = () => import('../../src/teachers/home/lesson/figure-store');
  it('are drawn again on the device, and begin at a size that fits a question', async () => {
    const { figureFrom } = await open();
    const made = await figureFrom(new Blob(['x']), 'rio');
    expect(made).toMatchObject({ is: 'figure', text: '', alt: 'rio', tall: 0.5, wide: 9.2 });
    expect(made.mark).toMatch(/^[\da-f]{32}$/u);
    drawn.bytes = jpeg(400, 800);
    expect((await figureFrom(new Blob(['x']), '')).wide).toBe(4.5);
  });
  it('are refused when the browser does not open them, and say why', async () => {
    const { figureFrom } = await open();
    drawn.bytes = null;
    await expect(figureFrom(new Blob(['<svg/>']), '')).rejects.toThrow(/Use JPG ou PNG/u);
  });
  it('come back out of the Word when the device lost them, and are missed when they are nowhere', async () => {
    const { figuresOf, figureAddress, isUnseen } = await open();
    expect(isUnseen(SHEET)).toBe(true);
    await expect(figuresOf(SHEET, async () => null)).rejects.toThrow(/Ponha de novo/u);
    expect(figureAddress(MARK)).toBeNull();
    const { body } = await wordOf(SHEET);
    // What comes back is known by what is in it: another picture is not the one of this mark.
    const sum = await crypto.subtle.digest('SHA-256', jpeg(800, 400));
    const mark = Buffer.from(sum).toString('hex').slice(0, 32);
    const own = SHEET.map((one) =>
      one.id === 4 ? { id: 4, piece: figure({ at: 'in', mark }) } : one,
    );
    const figures = new Map([[mark, jpeg(800, 400)]]);
    const [made] = await documentsOf(blank, own, { ...about, figures }, USUAL);
    const again = await figuresOf(own, async () => made!.body.arrayBuffer());
    expect(again.get(mark)).toEqual(jpeg(800, 400));
    expect(body.byteLength).toBeGreaterThan(0);
  });
  it('that were drawn here are drawn here again, with nothing brought', async () => {
    const { figureMade, figuresOf } = await open();
    const made = { is: 'drawing', w: 1000, h: 500, shapes: [] } as const;
    const figure = await figureMade(made);
    expect(figure).toMatchObject({ made, alt: '', tall: 0.5 });
    // As the page is opened anew, on a device that kept nothing.
    vi.resetModules();
    const again = await open();
    pen.drew = [];
    const bring = vi.fn(async () => null);
    const sheet = [...SHEET.slice(0, 3), { id: 4, piece: figure }];
    const found = await again.figuresOf(sheet, bring);
    expect([found.get(figure.mark), pen.drew, bring.mock.calls]).toEqual([
      jpeg(1600, 800),
      [made],
      [],
    ]);
    expect(figuresOf).not.toBe(again.figuresOf);
  });
  it('are called by the name of the file only when it says something', async () => {
    const { altOf } = await open();
    expect(
      ['ciclo-da-agua.png', 'IMG_2041.jpg', 'WhatsApp Image.jpeg', 'foto.png'].map(altOf),
    ).toEqual(['ciclo da agua', '', '', '']);
  });
});
