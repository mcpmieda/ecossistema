/*
 * A drawing for the sheet of a lesson (BN-DEC-234): a list of shapes, of these and no others, that Claude describes, the
 * school looks at and the page draws. Nothing that Claude writes runs or is shown as it is.
 */
/** The colours there are, as they are on the page: told apart also when they are printed in black and white. */
export const DRAW_COLOURS_V1 = {
  black: '#1a1a1a',
  grey: '#7a7a7a',
  'light-grey': '#dcdcdc',
  white: '#ffffff',
  blue: '#1f5fa8',
  'light-blue': '#bcdcf5',
  green: '#2f7d3b',
  'light-green': '#c9e8c2',
  red: '#c02f2f',
  'light-red': '#f6c4be',
  yellow: '#f6cf4f',
  'light-yellow': '#fdf0bf',
  orange: '#e07b22',
  'light-orange': '#fad9b4',
  brown: '#8a5a33',
  'light-brown': '#e2c6a4',
  purple: '#74479c',
  'light-purple': '#dccbee',
} as const;
export type DrawColourV1 = keyof typeof DRAW_COLOURS_V1;
/** As wide, or as tall, as a drawing is, in its own measure: most are 1000 by 600. */
export const DRAW_SIDE_V1 = { least: 200, most: 1400 } as const;
export const DRAW_SHAPES_V1 = 160;
export const DRAW_POINTS_V1 = 80;
export const DRAW_TEXT_V1 = 90;
/** From the left and from the top. */
export type DrawPointV1 = readonly [x: number, y: number];
type LooksV1 = {
  /** Of its line; without one it is black, and of a shape that has a `fill` there may be none. */
  color?: DrawColourV1 | 'none';
  fill?: DrawColourV1;
  thick?: number;
  dashed?: boolean;
};
export type DrawShapeV1 =
  | ({ is: 'line' | 'curve'; at: readonly DrawPointV1[]; arrow?: 'end' | 'both' } & LooksV1)
  | ({ is: 'polygon' | 'blob'; at: readonly DrawPointV1[] } & LooksV1)
  | ({ is: 'rect'; x: number; y: number; w: number; h: number; round?: number } & LooksV1)
  | ({ is: 'oval'; x: number; y: number; rx: number; ry: number } & LooksV1)
  /** In degrees, from the right and up, as an angle is at school; with `pie`, closed at the middle. */
  | ({
      is: 'arc';
      x: number;
      y: number;
      r: number;
      from: number;
      to: number;
      pie?: boolean;
    } & LooksV1)
  | {
      is: 'text';
      x: number;
      y: number;
      text: string;
      size?: number;
      bold?: boolean;
      align?: 'left' | 'center' | 'right';
      color?: DrawColourV1;
    };
export type DrawingV1 = { w: number; h: number; shapes: readonly DrawShapeV1[] };

/** What is to be drawn, or changed in the drawing that is there. */
export type DrawAskV1 = {
  text: string;
  isSpoken: boolean;
  /** The class in sight, by its id. */
  about: string | null;
  /** What is asked in the question it goes in. */
  beside: string;
  drawing: DrawingV1 | null;
};
export type DrawnV1 =
  | {
      state: 'drawn';
      drawing: DrawingV1;
      /** What is seen in it, and what to say of it. */
      alt: string;
      line: string;
      cost: number;
    }
  /** It is better with a photo, which these words look for. */
  | { state: 'photo'; find: string; line: string; cost: number }
  | { state: 'over'; until: 'day' | 'month' }
  | { state: 'off' | 'away' };
