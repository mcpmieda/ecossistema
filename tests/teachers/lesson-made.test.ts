import { describe, expect, it } from 'vitest';
import {
  chartToldV1,
  chartWrongV1,
  rowsAfterV1,
  type ChartV1,
} from '../../shared/teachers/charts-v1';
import type { DrawShapeV1 } from '../../shared/teachers/drawing-v1';
import { MAP_IDS_V1, MAP_SOURCES_V1, mapOfV1, type MapV1 } from '../../shared/teachers/maps-v1';
import { chartDrawn } from '../../src/teachers/home/lesson/chart';
import { toldOf, wrongIn } from '../../src/teachers/home/lesson/made';
import { knownIn, mapData, mapDrawn, mapKey, placesOf } from '../../src/teachers/home/lesson/map';

const CHART: ChartV1 = {
  kind: 'bars',
  title: 'Chuva',
  unit: 'mm',
  rows: [
    { name: 'Janeiro', value: 20 },
    { name: 'Fevereiro', value: 8.5 },
    { name: 'Março', value: 15 },
  ],
  hasValues: true,
};
const of = <Kind extends DrawShapeV1['is']>(shapes: readonly DrawShapeV1[], is: Kind) =>
  shapes.filter((shape): shape is Extract<DrawShapeV1, { is: Kind }> => shape.is === is);
const wordsIn = (shapes: readonly DrawShapeV1[]) => of(shapes, 'text').map(({ text }) => text);

describe('a chart', () => {
  it('has each bar as tall as its number, and out of one line', () => {
    const { shapes, h } = chartDrawn(CHART);
    const bars = of(shapes, 'rect');
    const [first] = bars;
    const share = bars.map(({ h: tall }) => Math.round((tall / first!.h) * 1000) / 1000);
    expect(share).toEqual([1, 0.425, 0.75]);
    expect(new Set(bars.map((bar) => Math.round(bar.y + bar.h))).size).toBe(1);
    expect(bars.every(({ x, y, w }) => x >= 0 && x + w <= 1000 && y >= 0 && y <= h)).toBe(true);
    expect(wordsIn(shapes)).toEqual(
      expect.arrayContaining(['Chuva', 'mm', '20', '8,5', '15', 'Janeiro', 'Fevereiro', 'Março']),
    );
  });
  it('has what is under zero on the other side of the line', () => {
    const rows = [
      { name: 'Seg', value: -4 },
      { name: 'Ter', value: 8 },
    ];
    const [low, high] = of(chartDrawn({ ...CHART, rows }).shapes, 'rect');
    expect(low!.y).toBeCloseTo(high!.y + high!.h);
    expect(high!.h / low!.h).toBeCloseTo(2);
  });
  it('leaves the numbers for the student to read, when it is asked to', () => {
    const shown = wordsIn(chartDrawn({ ...CHART, hasValues: false }).shapes);
    expect(shown).not.toContain('8,5');
    expect(shown).toContain('20');
    expect(chartToldV1(CHART, false)).toBe(
      'Gráfico de barras, “Chuva” (mm): Janeiro; Fevereiro; Março',
    );
  });
  it('has the points of a line, and the parts of a whole, by their numbers', () => {
    const line = of(chartDrawn({ ...CHART, kind: 'line' }).shapes, 'oval').map(({ y }) => y);
    expect((line[1]! - line[0]!) / (line[2]! - line[0]!)).toBeCloseTo(11.5 / 5);
    const parts = of(chartDrawn({ ...CHART, kind: 'pie' }).shapes, 'arc');
    const turns = parts.map(({ from, to }) => to - from);
    expect(turns.reduce((sum, one) => sum + one)).toBeCloseTo(360);
    expect(turns[0]! / turns[1]!).toBeCloseTo(20 / 8.5);
  });
  it('counts its pictures, the last of them in part, and says what each is worth', () => {
    const rows = [
      { name: '7º A', value: 4 },
      { name: '7º B', value: 2.5 },
    ];
    const { shapes } = chartDrawn({ ...CHART, kind: 'pictures', unit: 'livros', rows });
    // Four, three, and the one of the key.
    expect(of(shapes, 'oval')).toHaveLength(8);
    const [part] = of(shapes, 'arc');
    expect(part!.to - part!.from).toBe(180);
    expect(wordsIn(shapes)).toContain('= 1 livros');
  });
  it('is not drawn out of numbers that make none, and says why', () => {
    const wrong = (more: Partial<ChartV1>) => chartWrongV1({ ...CHART, ...more });
    const [one, two] = CHART.rows;
    expect(wrong({})).toBeNull();
    expect(wrong({ rows: [one!] })).toMatch(/pelo menos duas/u);
    expect(wrong({ rows: [one!, { ...one!, name: 'janeiro ' }] })).toMatch(/mesmo nome/u);
    expect(wrong({ kind: 'pie', rows: [one!, { ...two!, value: -1 }] })).toMatch(/negativo/u);
    expect(wrong({ rows: [one!, two!].map((row) => ({ ...row, value: 0 })) })).toMatch(/zero/u);
  });
  it('changes only the rows that were said', () => {
    const after = rowsAfterV1(
      CHART.rows,
      [
        { name: 'março', value: 12 },
        { name: 'Abril', value: 3 },
      ],
      ['FEVEREIRO'],
    );
    expect(after).toEqual([
      { name: 'Janeiro', value: 20 },
      { name: 'Março', value: 12 },
      { name: 'Abril', value: 3 },
    ]);
  });
});

const isIn = ({ w, h }: { w: number; h: number }, [x, y]: readonly number[]) =>
  x! > 0 && x! < w && y! > 0 && y! < h;
const drawn = async (id: MapV1['of'], more: Partial<MapV1> = {}) => {
  const map = { ...mapOfV1(id), ...more };
  const data = await mapData(id);
  return { data, map, ...mapDrawn(data, map) };
};
describe('a map', () => {
  it.each(MAP_IDS_V1)(
    'of %s has each place once, in its own paper, and who made it known',
    async (id) => {
      const { data, shapes } = await drawn(id);
      const names = data.areas.map(({ name }) => name);
      expect(new Set(names).size).toBe(names.length);
      expect(MAP_SOURCES_V1[data.source]).toMatch(/^https:/u);
      expect(data.areas.every(({ d, at }) => d.startsWith('M') && isIn(data, at))).toBe(true);
      expect(shapes.length).toBeGreaterThan(0);
    },
  );
  it('of Brasil has its states, by their names or letters, and its regions', async () => {
    const { data } = await drawn('brasil');
    expect(data.areas).toHaveLength(27);
    expect(placesOf(data, 'bahia')).toEqual(['Bahia']);
    expect(placesOf(data, 'SE')).toEqual(['Sergipe']);
    expect(placesOf(data, 'sul')).toHaveLength(3);
    expect(knownIn(data, ['BA', 'Sul', 'Portugal'])).toEqual(['Bahia', 'Sul']);
  });
  it('has a number in each place, and the same one in the key', async () => {
    const { data, map, shapes } = await drawn('brasil', { names: 'numbers' });
    const key = mapKey(data, map).split('; ');
    expect(key).toHaveLength(27);
    for (const line of key) {
      const [number, ...name] = line.split(' ');
      const { at } = data.areas.find((area) => area.name === name.join(' '))!;
      const mark = of(shapes, 'text').find(({ text }) => text === number)!;
      expect([mark.x, mark.y]).toEqual([...at]);
    }
    // What the student is to write is nowhere in the map, nor in what is told of it.
    const told = await toldOf({ is: 'map', ...map, paint: [{ place: 'Bahia', color: 'red' }] });
    expect(`${wordsIn(shapes).join(' ')} ${told.alt}`).not.toMatch(/Bahia|Sergipe/u);
    expect(told.key).toContain('Sergipe');
    expect(told.source).toEqual({ page: 'https://www.ibge.gov.br/' });
  });
  it('is bare when it is for the student to fill, and paints what was asked', async () => {
    const paint = [{ place: 'nordeste', color: 'orange' as const }];
    const { shapes, paths, map } = await drawn('brasil', { names: 'none', paint });
    expect(wordsIn(shapes)).toEqual([]);
    expect(paths!.filter(({ fill }) => fill !== '#ffffff' && fill !== '#fff')).toHaveLength(9);
    expect((await toldOf({ is: 'map', ...map })).key).toBeUndefined();
  });
  it('says only the names that were asked for, also when they do not fit in their places', async () => {
    const mark = ['Chile', 'Uruguai'];
    expect(wordsIn((await drawn('america-do-sul', { mark })).shapes)).toEqual(mark);
  });
  it('is not made with a place that is not in it', async () => {
    const paint = [{ place: 'Portugal', color: 'red' as const }];
    const map = { is: 'map', ...mapOfV1('brasil') } as const;
    expect(await wrongIn(map)).toBeNull();
    expect(await wrongIn({ ...map, paint })).toBe('Não achei “Portugal” nesse mapa.');
  });
});
