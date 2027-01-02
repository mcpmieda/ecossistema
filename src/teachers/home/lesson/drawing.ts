import {
  DRAW_COLOURS_V1,
  type DrawColourV1,
  type DrawingV1,
  type DrawPointV1,
  type DrawShapeV1,
} from '../../../../shared/teachers/drawing-v1';

/*
 * A drawing of Claude's on paper: each of its shapes is drawn here, and there is no other way in.
 */
type Pen = CanvasRenderingContext2D;
/** With what is under it, when there is a map: the outline of each place, which is the project's own, and its colour. */
export type Drawn = DrawingV1 & { readonly paths?: readonly { d: string; fill: string }[] };
const THICK = 4;
const LETTER = 34;
/** From a line to its dashes, and from an arrow to its point, by how thick it is. */
const [DASH, POINT] = [3.5, 5];
const colourOf = (name: DrawColourV1) => DRAW_COLOURS_V1[name];

/** Through all of the points, without a corner in any of them. */
function bend(pen: Pen, at: readonly DrawPointV1[], isClosed: boolean): void {
  const many = at.length;
  const point = (index: number) =>
    isClosed ? at[(index + many) % many]! : at[Math.min(many - 1, Math.max(0, index))]!;
  for (let index = 0; index < (isClosed ? many : many - 1); index += 1) {
    const [before, from, to, after] = [-1, 0, 1, 2].map((by) => point(index + by)) as [
      DrawPointV1,
      DrawPointV1,
      DrawPointV1,
      DrawPointV1,
    ];
    pen.bezierCurveTo(
      from[0] + (to[0] - before[0]) / 6,
      from[1] + (to[1] - before[1]) / 6,
      to[0] - (after[0] - from[0]) / 6,
      to[1] - (after[1] - from[1]) / 6,
      ...to,
    );
  }
}
/** The point of an arrow that comes from there. */
function arrow(pen: Pen, [x, y]: DrawPointV1, from: DrawPointV1, thick: number): void {
  const turn = Math.atan2(y - from[1], x - from[0]);
  const long = thick * POINT;
  pen.beginPath();
  pen.moveTo(x, y);
  for (const side of [0.42, -0.42])
    pen.lineTo(x - long * Math.cos(turn + side), y - long * Math.sin(turn + side));
  pen.closePath();
  pen.fillStyle = pen.strokeStyle;
  pen.fill();
}
/** Where its line goes. */
function trace(pen: Pen, shape: Exclude<DrawShapeV1, { is: 'text' }>): void {
  switch (shape.is) {
    case 'rect':
      pen.roundRect(shape.x, shape.y, shape.w, shape.h, shape.round ?? 0);
      return;
    case 'oval':
      pen.ellipse(shape.x, shape.y, shape.rx, shape.ry, 0, 0, 2 * Math.PI);
      return;
    case 'arc': {
      if (shape.pie) pen.moveTo(shape.x, shape.y);
      // Up is less, on a page.
      const [from, to] = [shape.from, shape.to].map((turn) => (-turn * Math.PI) / 180);
      pen.arc(shape.x, shape.y, shape.r, from!, to!, true);
      if (shape.pie) pen.closePath();
      return;
    }
    default: {
      const { at, is } = shape;
      pen.moveTo(...at[0]!);
      if (is === 'curve' || is === 'blob') bend(pen, at, is === 'blob');
      else for (const point of at.slice(1)) pen.lineTo(...point);
      if (is === 'polygon') pen.closePath();
    }
  }
}
function write(pen: Pen, shape: Extract<DrawShapeV1, { is: 'text' }>, { w, h }: DrawingV1): void {
  const { text, size = LETTER, bold, align = 'center', color = 'black' } = shape;
  pen.font = `${bold ? '700 ' : ''}${size}px Arial, sans-serif`;
  pen.textAlign = 'left';
  pen.textBaseline = 'middle';
  const wide = pen.measureText(text).width;
  const from = shape.x - { left: 0, center: wide / 2, right: wide }[align];
  // None of it is left out of the paper.
  const x = Math.max(4, Math.min(from, w - wide - 4));
  const y = Math.max(size / 2, Math.min(shape.y, h - size / 2));
  // Over a line it is still read.
  if (color !== 'white') {
    pen.strokeStyle = '#fff';
    pen.lineWidth = size / 6;
    pen.strokeText(text, x, y);
  }
  pen.fillStyle = colourOf(color);
  pen.fillText(text, x, y);
}
function draw(pen: Pen, shape: DrawShapeV1, drawing: DrawingV1): void {
  if (shape.is === 'text') return write(pen, shape, drawing);
  const { color = 'black', fill, thick = THICK, dashed } = shape;
  pen.beginPath();
  trace(pen, shape);
  if (fill) {
    pen.fillStyle = colourOf(fill);
    pen.fill();
  }
  if (color === 'none') return;
  pen.strokeStyle = colourOf(color);
  pen.lineWidth = thick;
  pen.setLineDash(dashed ? [thick * DASH, thick * DASH] : []);
  pen.stroke();
  pen.setLineDash([]);
  if (!('arrow' in shape) || !shape.arrow) return;
  const { at, arrow: ends } = shape;
  arrow(pen, at.at(-1)!, at.at(-2)!, thick);
  if (ends === 'both') arrow(pen, at[0]!, at[1]!, thick);
}
/** Where there is something, from side to side and from top to bottom, with a little white around it. */
function filled(pen: Pen, wide: number, tall: number) {
  const { data } = pen.getImageData(0, 0, wide, tall);
  let [left, top, right, bottom] = [wide, tall, 0, 0];
  for (let at = 0; at < data.length; at += 4) {
    if (data[at]! + data[at + 1]! + data[at + 2]! > 750) continue;
    const x = (at / 4) % wide;
    const y = Math.floor(at / 4 / wide);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  if (right < left) return { x: 0, y: 0, w: wide, h: tall };
  const around = Math.round(wide / 60);
  const [x, y] = [Math.max(0, left - around), Math.max(0, top - around)];
  return {
    x,
    y,
    w: Math.min(wide, right + around + 1) - x,
    h: Math.min(tall, bottom + around + 1) - y,
  };
}
/** All of it on white paper, this wide in dots, without the paper that nobody drew on. Gives where a point of it is in the
 * drawing. */
export function drawnOn(
  canvas: HTMLCanvasElement,
  drawing: Drawn,
  wide: number,
): (left: number, top: number) => DrawPointV1 {
  const by = wide / drawing.w;
  canvas.width = Math.round(wide);
  canvas.height = Math.round(drawing.h * by);
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = '#fff';
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.scale(by, by);
  pen.lineJoin = 'round';
  pen.lineCap = 'round';
  for (const { d, fill } of drawing.paths ?? []) {
    const outline = new Path2D(d);
    pen.fillStyle = fill;
    pen.fill(outline);
    pen.strokeStyle = colourOf('black');
    pen.lineWidth = 2;
    pen.stroke(outline);
  }
  for (const shape of drawing.shapes) draw(pen, shape, drawing);
  const { x, y, w, h } = filled(pen, canvas.width, canvas.height);
  const kept = pen.getImageData(x, y, w, h);
  canvas.width = w;
  canvas.height = h;
  pen.putImageData(kept, 0, 0);
  return (left, top) => [(x + left * w) / by, (y + top * h) / by];
}
