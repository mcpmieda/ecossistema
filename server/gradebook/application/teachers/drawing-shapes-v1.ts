import { z } from 'zod';
import {
  CHART_KINDS_V1,
  CHART_NAME_V1,
  CHART_ROWS_V1,
  type ChartV1,
} from '../../../../shared/teachers/charts-v1';
import {
  DRAW_COLOURS_V1,
  DRAW_POINTS_V1,
  DRAW_SHAPES_V1,
  DRAW_SIDE_V1,
  DRAW_TEXT_V1,
  type DrawColourV1,
  type DrawingV1,
  type DrawShapeV1,
} from '../../../../shared/teachers/drawing-v1';
import type { MadeV1 } from '../../../../shared/teachers/lesson-sheet-v1';
import {
  MAP_IDS_V1,
  MAP_NAMES_V1,
  MAP_PLACES_V1,
  type MapV1,
} from '../../../../shared/teachers/maps-v1';

/*
 * Each shape of a drawing (BN-DEC-234) as it has to be: of these and no others, on the paper or near it, and not without
 * an end. What is out of this is not drawn.
 */
const place = z
  .number()
  .min(-DRAW_SIDE_V1.most)
  .max(2 * DRAW_SIDE_V1.most);
const size = z
  .number()
  .min(0)
  .max(2 * DRAW_SIDE_V1.most);
const points = (least: number) =>
  z
    .array(z.tuple([place, place]))
    .min(least)
    .max(DRAW_POINTS_V1);
const colour = z.enum(Object.keys(DRAW_COLOURS_V1) as [DrawColourV1, ...DrawColourV1[]]);
/** In the place of anything else. */
const other = (name: DrawColourV1) => z.unknown().transform((): DrawColourV1 => name);
const looks = {
  // Another colour than these is not why a shape is missing.
  color: colour.or(z.literal('none')).optional().or(other('black')),
  fill: colour.optional().or(other('light-grey')),
  thick: z.number().min(0.5).max(60).optional(),
  dashed: z.boolean().optional(),
};
export const drawShapeSchemaV1 = z.discriminatedUnion('is', [
  z.object({
    is: z.enum(['line', 'curve']),
    at: points(2),
    arrow: z.enum(['end', 'both']).optional(),
    ...looks,
  }),
  z.object({ is: z.enum(['polygon', 'blob']), at: points(3), ...looks }),
  z.object({
    is: z.literal('rect'),
    x: place,
    y: place,
    w: size,
    h: size,
    round: size.optional(),
    ...looks,
  }),
  z.object({ is: z.literal('oval'), x: place, y: place, rx: size, ry: size, ...looks }),
  z.object({
    is: z.literal('arc'),
    x: place,
    y: place,
    r: size,
    from: z.number().min(-720).max(720),
    to: z.number().min(-720).max(720),
    pie: z.boolean().optional(),
    ...looks,
  }),
  z.object({
    is: z.literal('text'),
    x: place,
    y: place,
    text: z.string().trim().min(1).max(DRAW_TEXT_V1),
    size: z.number().min(12).max(120).optional(),
    bold: z.boolean().optional(),
    align: z.enum(['left', 'center', 'right']).optional(),
    color: colour.optional().or(other('black')),
  }),
]) satisfies z.ZodType<DrawShapeV1>;
const side = z.number().min(DRAW_SIDE_V1.least).max(DRAW_SIDE_V1.most);
export const drawingSchemaV1 = z.object({
  w: side,
  h: side,
  shapes: z.array(drawShapeSchemaV1).max(DRAW_SHAPES_V1),
}) satisfies z.ZodType<DrawingV1>;

const text = (most: number) => z.string().trim().max(most);
export const chartSchemaV1 = z.object({
  kind: z.enum(CHART_KINDS_V1),
  title: text(120),
  unit: text(30),
  rows: z
    .array(z.object({ name: text(CHART_NAME_V1).min(1), value: z.number().min(-1e12).max(1e12) }))
    .max(CHART_ROWS_V1),
  hasValues: z.boolean(),
}) satisfies z.ZodType<ChartV1>;
const places = <Kind extends z.ZodType>(kind: Kind) => z.array(kind).max(MAP_PLACES_V1);
export const mapSchemaV1 = z.object({
  of: z.enum(MAP_IDS_V1),
  names: z.enum(MAP_NAMES_V1),
  mark: places(text(60)),
  paint: places(z.object({ place: text(60), color: colour.or(other('light-orange')) })),
  regions: z.boolean(),
  cities: z.boolean(),
}) satisfies z.ZodType<MapV1>;
/** What a figure of the sheet is made of. */
export const madeSchemaV1 = z.discriminatedUnion('is', [
  drawingSchemaV1.extend({ is: z.literal('drawing') }),
  chartSchemaV1.extend({ is: z.literal('chart') }),
  mapSchemaV1.extend({ is: z.literal('map') }),
]) satisfies z.ZodType<MadeV1>;

const line = z.union([
  z.object({ is: z.literal('paper'), w: side, h: side }),
  z.object({ is: z.literal('out'), n: z.number().int().min(1) }),
  z.object({ is: z.literal('photo'), find: z.string().trim().max(200), line: z.string().trim() }),
  z.object({ is: z.literal('end'), alt: z.string().trim(), line: z.string().trim() }),
]);
const where = z.object({
  n: z.number().int().min(1).optional(),
  after: z.number().int().min(1).optional(),
});
type SaidV1 = { find: string; line: string };
/** Reads a drawing as Claude describes it, a shape in each line, over the one that is `there`: its numbers are of that
 * one. What is out of its form is left out, and counted. */
export function drawingReaderV1(there: DrawingV1 | null) {
  let paper = { w: there?.w ?? 1000, h: there?.h ?? 600 };
  /** In the place of each shape that was there, what is there now: itself, others over it, or nothing. */
  const own: (DrawShapeV1 | null)[] = [...(there?.shapes ?? [])];
  const over = own.map((): DrawShapeV1[] => []);
  const last: DrawShapeV1[] = [];
  let end = { alt: '', line: '' };
  let photo: SaidV1 | null = null;
  let lost = 0;
  const takes = (json: unknown): boolean => {
    const told = line.safeParse(json).data;
    if (told?.is === 'paper') paper = { w: told.w, h: told.h };
    else if (told?.is === 'photo') photo = { find: told.find, line: told.line };
    else if (told?.is === 'end') end = { alt: told.alt, line: told.line };
    else if (told) {
      if (!own[told.n - 1]) return false;
      own[told.n - 1] = null;
    }
    if (told) return true;
    const shape = drawShapeSchemaV1.safeParse(json).data;
    const at = where.safeParse(json).data;
    if (!shape || !at) return false;
    if (at.n) {
      if (own[at.n - 1] === undefined) return false;
      own[at.n - 1] = shape;
    } else (over[(at.after ?? 0) - 1] ?? last).push(shape);
    return true;
  };
  return {
    onLine(text: string) {
      const json = text.trim();
      // Anything around the shapes is of nobody.
      if (!json.startsWith('{')) return;
      try {
        if (!takes(JSON.parse(json))) lost += 1;
      } catch {
        lost += 1;
      }
    },
    drawing(): DrawingV1 {
      const shapes = own.flatMap((shape, at) => [...(shape ? [shape] : []), ...over[at]!]);
      return { ...paper, shapes: [...shapes, ...last].slice(0, DRAW_SHAPES_V1) };
    },
    photo: () => photo,
    end: () => end,
    lost: () => lost,
  };
}
