/** A place in a picture of a room, in % of its width and height. */
export type Point = readonly [x: number, y: number];
type Corners = readonly [Point, Point, Point, Point];

const PICTURES = import.meta.glob<string>('./assets/salas/*.webp', {
  eager: true,
  import: 'default',
});

/** From where a room is seen, and what its pictures are called. Always from its door, which is what
 * whoever comes in sees first (owner request of 31/12/2026), and on a phone from higher up; from above
 * only to arrange who sits where. */
const VIEW_FILES = { door: 'porta', phone: 'celular', above: 'cima' };
type RoomView = keyof typeof VIEW_FILES;

type Measures = {
  width: number;
  height: number;
  /** Where the whole picture the room was cut from goes round it, in % of the room's. */
  around: readonly [left: number, top: number, width: number];
  /** How much larger the whole school was made, along the wall at the back and towards it, for the room
   * to have the same shape on the screen as the others. */
  grown: readonly [wider: number, deeper: number];
  /** The corners of the board, clockwise from the top left. */
  screen: Corners;
  /** The faces at the desks of the corners, clockwise from the left of the first row, for whoever
   * looks at the board. */
  desks: Corners;
  /** What a student has on a desk and by it, from the face: left, top, width and height, in the
   * picture's own px. The chairs of rooms 7 and 8 have nothing. */
  cell?: readonly [left: number, top: number, width: number, height: number];
};
/** A real room of the school, and the rest of the school faded round it. */
export type Plan = Measures & {
  room: number;
  light: string;
  school?: string;
  /** Each desk with nothing of a student's, in a sheet of as many cells. */
  bare?: string;
  /** The board's height for its width. */
  screenRatio: number;
  /** The place of each student, from the front row, left to right for whoever looks at the board. */
  seats: readonly Point[];
};
/** A room with its class: the desks nobody sits at. */
export type ClassPlan = Plan & { free: readonly number[] };

/** Six lines of six desks in every room: the largest class of 2026 has 35 students, and one desk stays
 * empty. */
const LINES = 6;
const SEATS = LINES * LINES;
/** Where a class is drawn while the Centro has not said which room is its own. */
const ANY_ROOM = 3;
/** The line of desks by the door: the sheriff's is its first. */
const DOOR_AT_RIGHT = new Set([6, 7, 8]);

/** The room a class is in, seen from there. */
export function planOf(room: number | undefined, view: RoomView): Plan {
  const at = room !== undefined && MEASURES[room] ? room : ANY_ROOM;
  const { screenRatio, [view]: measures } = MEASURES[at]!;
  const file = `./assets/salas/sala-${at}-${VIEW_FILES[view]}`;
  return {
    ...measures,
    room: at,
    light: PICTURES[`${file}.webp`]!,
    school: PICTURES[`${file}-escola.webp`],
    bare: PICTURES[`${file}-livres.webp`],
    screenRatio,
    seats: seatsFor(measures, SEATS),
  };
}

/** The room on this screen, from its door. */
export const roomOn = (phone: boolean, room: number | undefined) =>
  planOf(room, phone ? 'phone' : 'door');

/** The pictures of a room come before it is opened: with them there it is drawn at once. */
const coming = new Map<string, HTMLImageElement>();
export function bringRoom(phone: boolean, room: number | undefined): void {
  const { light, bare, school } = roomOn(phone, room);
  for (const file of [light, bare, school]) {
    if (!file || coming.has(file)) continue;
    const picture = new Image();
    picture.src = file;
    coming.set(file, picture);
  }
}

/** The desks of a room, the same from wherever it is seen. */
export const desksOf = (room: number | undefined) => ({
  across: LINES,
  seats: SEATS,
  sheriff: DOOR_AT_RIGHT.has(room ?? ANY_ROOM) ? LINES - 1 : 0,
});

/** A desk in the sheet of the bare ones, and where it goes in the picture of its room, in px. */
export function bareDesk({ cell, seats, width, height }: Plan, seat: number) {
  const [left, top, wide, high] = cell!;
  const [x, y] = seats[seat]!;
  const [column, row] = [seat % LINES, Math.floor(seat / LINES)];
  return {
    column,
    row,
    wide,
    high,
    left: Math.round((x / 100) * width) + left,
    top: Math.round((y / 100) * height) + top,
  };
}

/** From one line of places without a desk to the next, in rows. */
const LINE = 0.8;
/** The place of so many seats: those of the room and, for a class larger than it, lines on the floor
 * between the desks and the board, each in the gaps of the one behind it: nobody is over anybody. */
export function seatsFor({ desks }: Pick<Plan, 'desks'>, count: number): readonly Point[] {
  const floor = onto(desks);
  const placeAt = (row: number, column: number) => floor(column / (LINES - 1), row / (LINES - 1));
  const places = Array.from({ length: SEATS }, (_, seat) =>
    placeAt(Math.floor(seat / LINES), seat % LINES),
  );
  const middle = (LINES - 1) / 2;
  let line = 0;
  while (places.length < count) {
    const gap = line % 2 ? 0 : 0.5;
    const columns = Array.from({ length: LINES - 2 * gap }, (_, column) => column + gap);
    // From the walls to the middle, where the teacher's desk is.
    columns.sort((a, b) => Math.abs(b - middle) - Math.abs(a - middle));
    for (const column of columns) places.push(placeAt(-1 - line * LINE, column));
    line += 1;
  }
  return places.slice(0, Math.max(count, SEATS));
}

/** Takes a square, from 0 to 1 each way, to four corners seen in perspective. */
export function squareTo([a, b, c, d]: Corners) {
  const [dx1, dy1] = [b[0] - c[0], b[1] - c[1]];
  const [dx2, dy2] = [d[0] - c[0], d[1] - c[1]];
  const [dx3, dy3] = [a[0] - b[0] + c[0] - d[0], a[1] - b[1] + c[1] - d[1]];
  const area = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / area;
  const k = (dx1 * dy3 - dx3 * dy1) / area;
  return {
    across: [b[0] - a[0] + g * b[0], b[1] - a[1] + g * b[1], g],
    down: [d[0] - a[0] + k * d[0], d[1] - a[1] + k * d[1], k],
    from: a,
  } as const;
}
const onto = (corners: Corners) => {
  const { across, down, from } = squareTo(corners);
  return (u: number, v: number): Point => {
    const depth = across[2] * u + down[2] * v + 1;
    return [
      (across[0] * u + down[0] * v + from[0]) / depth,
      (across[1] * u + down[1] * v + from[1]) / depth,
    ];
  };
};

/** Measured in the 3D plan the pictures were rendered from (docs/teachers/README.md). */
// prettier-ignore
const MEASURES: Record<number, { screenRatio: number } & Record<RoomView, Measures>> = {
  1: { screenRatio: 0.4088,
    door: { width: 1302, height: 818, around: [-57.91, -40.34, 218.28], grown: [1.288, 1],
      screen: [[7.11, 49.32], [14.46, 21.55], [16.07, 35.33], [9.31, 63.57]],
      desks: [[31.38, 73.77], [38.39, 23.93], [84.5, 26.92], [89.2, 78.47]],
      cell: [-111, -34, 150, 232] },
    phone: { width: 1082, height: 1141, around: [-27.26, -50.22, 153.14], grown: [0.998, 1.389],
      screen: [[7.34, 57.97], [11.24, 29.33], [13.43, 37.34], [9.98, 64.95]],
      desks: [[32.09, 85.34], [35.57, 17.61], [80.27, 17.61], [88.11, 85.34]],
      cell: [-101, -62, 152, 240] },
    above: { width: 1002, height: 805, around: [-79.14, -33.42, 257.98], grown: [1.264, 1],
      screen: [[32.39, 5.59], [64.22, 5.59], [63.64, 14.35], [33.09, 14.35]],
      desks: [[14.66, 34.48], [85.04, 34.48], [87.76, 88.15], [11.94, 88.15]],
      cell: [-102, -62, 231, 145] },
  },
  2: { screenRatio: 0.3873,
    door: { width: 1302, height: 818, around: [-56.84, -40.34, 218.36], grown: [1.243, 1],
      screen: [[9.23, 48.18], [15.22, 25.29], [16.51, 36.08], [10.89, 59.28]],
      desks: [[31.77, 73.78], [38.92, 23.95], [85.88, 26.99], [90.64, 78.57]],
      cell: [-112, -34, 152, 232] },
    phone: { width: 1082, height: 1142, around: [-27.45, -52.01, 156.38], grown: [0.947, 1.354],
      screen: [[9.34, 56.42], [12.52, 32.45], [14.26, 38.77], [11.37, 62.07]],
      desks: [[32.9, 85.21], [36.42, 17.9], [82.19, 17.9], [89.92, 85.21]],
      cell: [-102, -61, 154, 241] },
    above: { width: 1002, height: 805, around: [-75.65, -30.19, 251.1], grown: [1.299, 1],
      screen: [[35.74, 7.55], [61.11, 7.55], [60.76, 14.23], [36.19, 14.23]],
      desks: [[14.75, 34.98], [85.05, 34.98], [87.92, 90.12], [11.88, 90.12]],
      cell: [-101, -64, 229, 143] },
  },
  3: { screenRatio: 0.3992,
    door: { width: 1302, height: 818, around: [-54.3, -38.39, 212.67], grown: [1.265, 1],
      screen: [[8.57, 48.69], [15, 24.62], [16.42, 36.26], [10.43, 60.68]],
      desks: [[30.95, 74.11], [38.43, 23.2], [85.45, 26.23], [90.55, 78.99]],
      cell: [-111, -32, 151, 226] },
    phone: { width: 1082, height: 1141, around: [-29.39, -53.81, 159.33], grown: [0.932, 1.271],
      screen: [[8.12, 57.9], [11.61, 31.5], [13.55, 38.67], [10.42, 64.24]],
      desks: [[32.04, 85.46], [35.59, 17.94], [82.3, 17.94], [90.03, 85.46]],
      cell: [-104, -61, 157, 246] },
    above: { width: 1002, height: 805, around: [-75.45, -30.43, 250.8], grown: [1.249, 1],
      screen: [[34.63, 6.73], [61.94, 6.73], [61.53, 14.14], [35.17, 14.14]],
      desks: [[14.59, 34.31], [85.31, 34.31], [88.25, 90.25], [11.65, 90.25]],
      cell: [-100, -66, 228, 145] },
  },
  4: { screenRatio: 0.3989,
    door: { width: 1299, height: 814, around: [-47.73, -34.28, 199.15], grown: [1.131, 1],
      screen: [[11.16, 42], [16.75, 21.61], [18, 31.88], [12.78, 52.6]],
      desks: [[35.94, 75.55], [42.83, 21.52], [84.54, 24.19], [90.43, 80.1]],
      cell: [-100, -33, 146, 217] },
    phone: { width: 1079, height: 1138, around: [-20.57, -43.32, 141.06], grown: [0.87, 1.337],
      screen: [[10.51, 49.53], [13.54, 28.28], [15.24, 34.37], [12.5, 55.02]],
      desks: [[36.86, 86.81], [39.81, 15.88], [80.45, 15.88], [89.34, 86.81]],
      cell: [-91, -63, 139, 229] },
    above: { width: 999, height: 803, around: [-59.76, -21.3, 218.92], grown: [1.288, 1],
      screen: [[41.57, 5.9], [63.8, 5.9], [63.34, 12.1], [41.84, 12.1]],
      desks: [[13.84, 37.33], [85.56, 37.33], [88.79, 90.35], [10.61, 90.35]],
      cell: [-86, -63, 201, 131] },
  },
  5: { screenRatio: 0.3949,
    door: { width: 1302, height: 818, around: [-38.48, -27.38, 180.11], grown: [1.682, 1],
      screen: [[44.42, 9.43], [62.19, 10.47], [61.82, 19.92], [44.67, 18.85]],
      desks: [[23.34, 33.21], [81.8, 37.2], [86.54, 83.61], [12.87, 77.24]],
      cell: [-106, -55, 236, 169] },
    phone: { width: 1082, height: 1142, around: [-30.59, -53.94, 159.98], grown: [1.088, 1],
      screen: [[33.75, 7.37], [63.57, 7.37], [62.92, 15.07], [34.47, 15.07]],
      desks: [[18.84, 36.25], [79.96, 36.25], [85.41, 89.53], [13.39, 89.53]],
      cell: [-120, -83, 274, 188] },
    above: { width: 1001, height: 805, around: [-57.74, -19.5, 214.49], grown: [1.626, 1],
      screen: [[37.64, 6.67], [60.84, 6.67], [60.46, 13.09], [38.04, 13.09]],
      desks: [[14.75, 37.16], [84.25, 37.16], [87.48, 90.72], [11.52, 90.72]],
      cell: [-85, -62, 198, 131] },
  },
  6: { screenRatio: 0.3826,
    door: { width: 1302, height: 819, around: [-37.56, -26.98, 179.8], grown: [1.633, 1],
      screen: [[45.96, 10.13], [63.23, 11.14], [62.88, 20.03], [46.17, 19]],
      desks: [[23.94, 33.42], [82.73, 37.43], [87.52, 83.7], [13.45, 77.32]],
      cell: [-106, -56, 222, 170] },
    phone: { width: 1082, height: 1141, around: [-29.21, -53.72, 159.7], grown: [1.055, 1],
      screen: [[36.67, 7.84], [65.63, 7.84], [64.98, 15.09], [37.27, 15.09]],
      desks: [[19.95, 36.39], [81.35, 36.39], [86.82, 89.62], [14.47, 89.62]],
      cell: [-121, -84, 274, 192] },
    above: { width: 1001, height: 804, around: [-56.74, -19.4, 214.19], grown: [1.577, 1],
      screen: [[39.53, 6.99], [62.08, 6.99], [61.7, 13.04], [39.88, 13.04]],
      desks: [[15.42, 37.22], [85.28, 37.22], [88.52, 90.78], [12.18, 90.78]],
      cell: [-84, -62, 185, 131] },
  },
  7: { screenRatio: 0.4791,
    door: { width: 1301, height: 818, around: [-46.89, -33.37, 197.69], grown: [1.133, 1],
      screen: [[38.84, 8.95], [58.66, 10.12], [58.37, 22.73], [39.39, 21.52]],
      desks: [[22.54, 29.62], [83.99, 33.74], [88.25, 77.15], [12.88, 70.95]] },
    phone: { width: 1083, height: 1142, around: [-38.41, -64.27, 177.01], grown: [0.715, 1],
      screen: [[24.92, 7.21], [58.44, 7.21], [57.97, 17.41], [26.33, 17.41]],
      desks: [[18.35, 30.97], [81.84, 30.97], [86.84, 82.37], [13.35, 82.37]] },
    above: { width: 1001, height: 805, around: [-69.23, -26.96, 238.36], grown: [1.061, 1],
      screen: [[30.29, 6.5], [56.31, 6.5], [56.04, 14.97], [31.11, 14.97]],
      desks: [[13.72, 30.9], [86.18, 30.9], [89.2, 83.88], [10.7, 83.88]] },
  },
  8: { screenRatio: 0.3878,
    door: { width: 1301, height: 816, around: [-42.58, -30.15, 187.86], grown: [1.61, 1],
      screen: [[43.97, 10.68], [61.3, 11.71], [60.98, 20.72], [44.21, 19.67]],
      desks: [[23.67, 31.67], [81.24, 35.58], [85.21, 77.87], [14.44, 71.95]] },
    phone: { width: 1080, height: 1139, around: [-34.54, -58.21, 167.31], grown: [1.024, 1],
      screen: [[33.47, 8.66], [62.53, 8.66], [61.97, 15.95], [34.13, 15.95]],
      desks: [[19.38, 34.09], [78.86, 34.09], [83.59, 83.46], [14.65, 83.46]] },
    above: { width: 1000, height: 803, around: [-62.7, -22.29, 224], grown: [1.54, 1],
      screen: [[37.25, 7.95], [59.8, 7.95], [59.47, 14], [37.63, 14]],
      desks: [[15.22, 34.67], [83.38, 34.67], [86.23, 84.97], [12.37, 84.97]] },
  },
};
