import { numberToldV1, type ChartRowV1, type ChartV1 } from '../../../../shared/teachers/charts-v1';
import type { DrawColourV1, DrawingV1, DrawShapeV1 } from '../../../../shared/teachers/drawing-v1';

/*
 * A chart as a drawing, out of its table: nobody says where a bar ends but the number it is of. Each thing has its name
 * beside it, and none is known only by its colour: it is printed in black and white.
 */
const WIDE = 1000;
const [LETTER, SMALL, HEAD] = [30, 26, 36];
/** Of a letter, on average, for each point of its size. */
const LETTER_WIDE = 0.52;
const wideOf = (text: string, size = LETTER) => text.length * size * LETTER_WIDE;
const text = (words: string, x: number, y: number, more: object = {}): DrawShapeV1 => ({
  is: 'text',
  text: words,
  x,
  y,
  size: LETTER,
  ...more,
});

/** 1, 2 or 5 of some power of ten: as many steps as are read at a glance. */
function stepFor(reach: number): number {
  const raw = reach / 6;
  const power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((by) => by * power).find((step) => step >= raw)!;
}
type Scale = { from: number; to: number; step: number; y: (value: number) => number };
function scaleOf(rows: readonly ChartRowV1[], top: number, bottom: number): Scale {
  const values = rows.map(({ value }) => value);
  const [low, high] = [Math.min(0, ...values), Math.max(0, ...values)];
  let step = stepFor(high - low);
  // Of whole things there is no half.
  if (values.every(Number.isInteger)) step = Math.max(1, Math.ceil(step));
  const from = Math.floor(low / step) * step;
  const to = Math.ceil(high / step) * step;
  return { from, to, step, y: (value) => bottom - ((value - from) / (to - from)) * (bottom - top) };
}
/** In one line or, when it is wider than its room, in two. */
function named(name: string, x: number, y: number, room: number): DrawShapeV1[] {
  const words = name.split(' ');
  if (wideOf(name, SMALL) <= room || words.length < 2)
    return [
      text(name, x, y, { size: Math.max(16, Math.min(SMALL, room / name.length / LETTER_WIDE)) }),
    ];
  const half = words.reduce(
    (best, _, at) => {
      const long = Math.max(words.slice(0, at).join(' ').length, words.slice(at).join(' ').length);
      return at && long < best.long ? { at, long } : best;
    },
    { at: 1, long: Infinity },
  );
  const size = Math.max(16, Math.min(SMALL, room / half.long / LETTER_WIDE));
  return [words.slice(0, half.at), words.slice(half.at)].map((some, line) =>
    text(some.join(' '), x, y + line * size * 1.15, { size }),
  );
}
const TALL = 640;
/** Bars, or a line from one point to the next, on the same paper. */
function onAxes({ kind, unit, rows, hasValues }: ChartV1, top: number): DrawShapeV1[] {
  const bottom = TALL - 78;
  const scale = scaleOf(rows, top + (unit ? 46 : 22), bottom);
  const ticks = Array.from(
    { length: Math.round((scale.to - scale.from) / scale.step) + 1 },
    (_, at) => scale.from + at * scale.step,
  );
  const left = Math.max(...ticks.map((tick) => wideOf(numberToldV1(tick), SMALL))) + 34;
  const right = WIDE - 24;
  const room = (right - left) / rows.length;
  const middle = (at: number) => left + room * (at + 0.5);
  const grid = ticks.flatMap((tick): DrawShapeV1[] => [
    {
      is: 'line',
      at: [
        [left, scale.y(tick)],
        [right, scale.y(tick)],
      ],
      color: tick ? 'light-grey' : 'black',
      thick: tick ? 2 : 4,
    },
    text(numberToldV1(tick), left - 12, scale.y(tick), { align: 'right', size: SMALL }),
  ]);
  const values = rows.flatMap(({ value }, at) =>
    hasValues
      ? [
          text(numberToldV1(value), middle(at), scale.y(value) + (value < 0 ? 24 : -24), {
            bold: true,
          }),
        ]
      : [],
  );
  const bars = rows.map(({ value }, at): DrawShapeV1 => {
    const [from, to] = [scale.y(Math.max(0, value)), scale.y(Math.min(0, value))];
    return {
      is: 'rect',
      x: middle(at) - room * 0.31,
      y: from,
      w: room * 0.62,
      h: to - from,
      fill: 'light-blue',
    };
  });
  const points = rows.map(({ value }, at) => [middle(at), scale.y(value)] as const);
  const line: DrawShapeV1[] = [
    { is: 'line', at: points, color: 'blue', thick: 5 },
    ...points.map(([x, y]): DrawShapeV1 => ({
      is: 'oval',
      x,
      y,
      rx: 9,
      ry: 9,
      color: 'blue',
      fill: 'blue',
    })),
  ];
  return [
    ...grid,
    ...(kind === 'line' ? line : bars),
    {
      is: 'line',
      at: [
        [left, scale.y(scale.to)],
        [left, bottom],
      ],
      color: 'black',
    },
    ...values,
    ...rows.flatMap(({ name }, at) => named(name, middle(at), bottom + 26, room - 8)),
    ...(unit ? [text(unit, left, top + 8, { align: 'left', size: SMALL })] : []),
  ];
}
const PAINTS: readonly DrawColourV1[] = [
  'light-blue',
  'white',
  'light-orange',
  'light-grey',
  'light-green',
  'light-yellow',
  'light-purple',
];
/** The colour of each part of a whole: two that are side by side never have the same one. */
const paintOf = (at: number, many: number) =>
  at === many - 1 && at > 0 && at % PAINTS.length === 0 ? PAINTS[2]! : PAINTS[at % PAINTS.length]!;
/** Parts of a whole, each with its name outside, where there is always room for it. */
function asPie({ rows, unit, hasValues }: ChartV1, top: number): DrawShapeV1[] {
  const [x, y, r] = [WIDE / 2, top + (TALL - top) / 2, (TALL - top) / 2 - 30];
  const whole = rows.reduce((sum, { value }) => sum + value, 0);
  let turn = 90;
  const parts = rows.flatMap(({ name, value }, at) => {
    const from = turn - (value / whole) * 360;
    const middle = ((turn + from) / 2) * (Math.PI / 180);
    const slice = { is: 'arc', x, y, r, from, to: turn, pie: true } as const;
    turn = from;
    return value ? [{ name, value, slice, middle, fill: paintOf(at, rows.length) }] : [];
  });
  /** On each side from the top down, for no name to be over another. */
  const side = (isRight: boolean) => {
    const own = parts
      .filter(({ middle }) => Math.cos(middle) >= 0 === isRight)
      .sort((one, other) => Math.sin(other.middle) - Math.sin(one.middle));
    const gap = hasValues ? 74 : 44;
    const places = own.map(({ middle }) => y - Math.sin(middle) * (r + 24));
    for (let at = 1; at < places.length; at += 1)
      places[at] = Math.max(places[at]!, places[at - 1]! + gap);
    const over = (places.at(-1) ?? 0) + (hasValues ? 50 : 20) - TALL;
    if (over > 0)
      for (let at = places.length - 1; at >= 0; at -= 1) {
        const most = at === places.length - 1 ? places[at]! - over : places[at + 1]! - gap;
        places[at] = Math.min(places[at]!, most);
      }
    return own.flatMap(({ name, value, middle }, at): DrawShapeV1[] => {
      const to = x + (isRight ? 1 : -1) * (r + 44);
      const align = isRight ? 'left' : 'right';
      const told = [numberToldV1(value), unit].filter(Boolean).join(' ');
      return [
        {
          is: 'line',
          at: [
            [x + Math.cos(middle) * (r + 3), y - Math.sin(middle) * (r + 3)],
            [to - (isRight ? 8 : -8), places[at]!],
          ],
          thick: 2,
        },
        text(name, to, places[at]!, { align, size: SMALL }),
        ...(hasValues
          ? [text(told, to, places[at]! + 32, { align, size: SMALL, bold: true })]
          : []),
      ];
    });
  };
  return [
    ...parts.map(({ slice, fill }): DrawShapeV1 => ({ ...slice, fill })),
    ...side(true),
    ...side(false),
  ];
}
/** Each picture is of so many, and the last one of a row may be a part of it. */
function asPictures(
  { rows, unit, hasValues }: ChartV1,
  top: number,
): { shapes: DrawShapeV1[]; h: number } {
  const most = Math.max(...rows.map(({ value }) => value));
  const each = most <= 10 ? 1 : stepFor(most / 1.6);
  const left = Math.min(360, Math.max(...rows.map(({ name }) => wideOf(name, SMALL))) + 40);
  const wide = Math.min(62, (WIDE - left - (hasValues ? 110 : 20)) / Math.ceil(most / each));
  const tall = 78;
  const shapes = rows.flatMap(({ name, value }, row): DrawShapeV1[] => {
    const y = top + 40 + row * tall;
    const many = value / each;
    const pictures = Array.from({ length: Math.ceil(many) }, (_, at): DrawShapeV1[] => {
      const x = left + wide * (at + 0.5);
      const r = wide * 0.4;
      const part = Math.min(1, many - at);
      return [
        { is: 'oval', x, y, rx: r, ry: r, ...(part === 1 && { fill: 'light-blue' as const }) },
        ...(part < 1
          ? [
              {
                is: 'arc' as const,
                x,
                y,
                r,
                from: 90 - part * 360,
                to: 90,
                pie: true,
                fill: 'light-blue' as const,
              },
            ]
          : []),
      ];
    }).flat();
    const end = left + wide * Math.ceil(many) + 14;
    return [
      text(name, left - 18, y, {
        align: 'right',
        size: Math.min(SMALL, (left - 24) / name.length / LETTER_WIDE),
      }),
      ...pictures,
      ...(hasValues ? [text(numberToldV1(value), end, y, { align: 'left', bold: true })] : []),
      {
        is: 'line',
        at: [
          [20, y + tall / 2],
          [WIDE - 20, y + tall / 2],
        ],
        color: 'light-grey',
        thick: 2,
      },
    ];
  });
  const y = top + 40 + rows.length * tall + 6;
  const r = Math.min(wide * 0.4, 22);
  const key = `= ${numberToldV1(each)}${unit && ` ${unit}`}`;
  return {
    shapes: [
      ...shapes,
      { is: 'oval', x: left + r, y, rx: r, ry: r, fill: 'light-blue' },
      text(key, left + 2 * r + 14, y, { align: 'left', size: SMALL }),
    ],
    h: y + 44,
  };
}
export function chartDrawn(chart: ChartV1): DrawingV1 {
  const { title, kind } = chart;
  const top = title ? 70 : 14;
  const head = title
    ? [
        text(title, WIDE / 2, 34, {
          size: Math.min(HEAD, 940 / title.length / LETTER_WIDE),
          bold: true,
        }),
      ]
    : [];
  if (kind === 'pictures') {
    const { shapes, h } = asPictures(chart, top);
    return { w: WIDE, h, shapes: [...head, ...shapes] };
  }
  const shapes = kind === 'pie' ? asPie(chart, top) : onAxes(chart, top);
  return { w: WIDE, h: TALL, shapes: [...head, ...shapes] };
}
