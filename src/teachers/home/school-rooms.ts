/** On the ground, in metres: east and south of the school's gate. */
export type Ground = readonly [x: number, z: number];
export type Floor = 'cima' | 'baixo';
/** A room's walls, as its corners go: the first two are the front's. */
export type Wall = 'front' | 'right' | 'back' | 'left';
type Room = {
  floor: Floor;
  /** How high its floor is. */
  y: number;
  corners: readonly [Ground, Ground, Ground, Ground];
  board: Wall;
  door: Wall;
  /** Where its sign hangs while the floor over it is in place: outside, by its own wall. */
  outside?: Ground;
};

/** The provisional model of the open school. It is only on the computer that draws the portal until
 * the definitive one arrives; without it the portal offers no map. */
export const SCHOOL_MODEL: string | undefined = Object.values(
  import.meta.glob<string>('./assets/escola-aberta.glb', {
    eager: true,
    query: '?url',
    import: 'default',
  }),
)[0];

/** The school's eight rooms, from the measures the model was made with. */
export const SCHOOL_ROOMS: Readonly<Record<number, Room>> = {
  1: {
    floor: 'cima',
    y: -2.32,
    board: 'left',
    door: 'front',
    corners: [
      [-5.31, -17.53],
      [0.91, -15.48],
      [2.82, -21.3],
      [-3.39, -23.34],
    ],
  },
  2: {
    floor: 'cima',
    y: -2.32,
    board: 'left',
    door: 'front',
    corners: [
      [-11.8, -19.66],
      [-5.37, -17.55],
      [-3.46, -23.36],
      [-9.89, -25.48],
    ],
  },
  3: {
    floor: 'cima',
    y: -2.32,
    board: 'left',
    door: 'front',
    corners: [
      [-18.42, -21.84],
      [-11.93, -19.7],
      [-9.94, -25.76],
      [-16.43, -27.89],
    ],
  },
  4: {
    floor: 'cima',
    y: -2.32,
    board: 'front',
    door: 'right',
    corners: [
      [-25.68, -22.72],
      [-18.99, -20.52],
      [-16.54, -28],
      [-23.22, -30.19],
    ],
  },
  5: {
    floor: 'cima',
    y: -2.23,
    board: 'back',
    door: 'front',
    corners: [
      [-24.24, -13.99],
      [-22.45, -19.42],
      [-30.07, -21.93],
      [-31.86, -16.5],
    ],
  },
  6: {
    floor: 'cima',
    y: -2.23,
    board: 'back',
    door: 'front',
    corners: [
      [-26.12, -8.27],
      [-24.28, -13.87],
      [-31.9, -16.38],
      [-33.74, -10.77],
    ],
  },
  7: {
    floor: 'baixo',
    y: -5.18,
    board: 'right',
    door: 'left',
    corners: [
      [-25.68, -22.72],
      [-18.99, -20.52],
      [-16.54, -28],
      [-23.22, -30.2],
    ],
    outside: [-24.45, -26.46],
  },
  8: {
    floor: 'baixo',
    y: -5.1,
    board: 'left',
    door: 'right',
    corners: [
      [-28.19, -9.06],
      [-25.83, -16.22],
      [-31.25, -18],
      [-33.6, -10.84],
    ],
    outside: [-33.3, -13.6],
  },
};

/** The camera a room's picture was taken with, so that the flight over the school ends exactly on
 * it. Angles in degrees, lengths in metres. */
export type Landing = {
  /** The wall at the back of the picture. */
  facing: Wall;
  board: Wall;
  over: number;
  side: number;
  /** How much the camera looks up, in widths of the frame. */
  shift: number;
  /** How much wider the whole school was made, along the wall at the back. */
  wider: number;
  /** How high over the floor its seats were marked. */
  heads: number;
};
/** How far every one of them was, how much it saw across at that distance, and the shape of what it
 * saw, before the room was cut out. */
export const CAMERA = { away: 17.5, across: 24, height: 0.5, ratio: 2 };
const ACROSS: Record<Wall, Wall> = { front: 'back', back: 'front', left: 'right', right: 'left' };
/** On a computer a room is seen from its door; on a phone, from the back, with the board ahead. */
export const landingIn = (room: number, phone: boolean): Landing => {
  const { board, door } = SCHOOL_ROOMS[room]!;
  const facing = phone ? board : ACROSS[door];
  return {
    ...(phone
      ? { over: 52, side: 0, shift: 0, wider: 1 }
      : { over: 36, side: 4, shift: 0.022, wider: 1.22 }),
    facing,
    board,
    // Where the board is at the side, the seats were marked at the faces.
    heads: facing === board ? 0.85 : 1.05,
  };
};
