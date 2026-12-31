import type { Prop } from './body';
import { TORCH_HAND } from './sizes';

/** What is going on in the portal, as the robot sees it. */
export type Mood =
  /** Nobody asked for anything: it lives its own life. */
  | 'rest'
  | 'nap'
  | 'greet'
  /** The field is open, or the teacher speaks. */
  | 'listen'
  | 'hear'
  /** Understanding, reading a paper it was sent, and writing down the grades that come. */
  | 'think'
  | 'read'
  | 'work'
  /** There is something to look at, to choose or to check. */
  | 'show'
  | 'foresee'
  | 'ask'
  | 'check'
  /** What was asked for has its own way: who has something, who was away or has no grade, who needs
   * help, the ruler, a projector, another page, or a place in this one, in the light of its torch. */
  | 'seek'
  | 'call'
  | 'care'
  | 'measure'
  | 'project'
  | 'lead'
  | 'light'
  /** How it ended. */
  | 'cheer'
  | 'award'
  | 'sorry'
  | 'back';

/** Every joint, in radians and metres from its place at rest. A hand has where it is, which way it
 * points and how open it is; `l` is the one at the left of whoever looks. */
const STILL = {
  turn: 0,
  lean: 0,
  tilt: 0,
  hop: 0,
  yaw: 0,
  nod: 0,
  cock: 0,
  lx: -0.262,
  ly: -0.01,
  lz: 0.045,
  lu: -0.05,
  lv: -1,
  lw: 0.22,
  lo: 0,
  rx: 0.262,
  ry: -0.01,
  rz: 0.045,
  ru: 0.05,
  rv: -1,
  rw: 0.22,
  ro: 0,
  /** The eyelids: closed at 1. The lower one rises when it is happy. */
  lids: 0.06,
  joy: 0,
  pupil: 1,
  mouth: 0,
  /** How much of it is in sight: only the head at 0, down to the waist at 1. */
  near: 0,
  /** Where what it holds is. */
  px: 0,
  py: 0.2,
  pz: 0.24,
  /** How much its look follows what is on the page, and the hand at the right points there. */
  gaze: 1,
  aim: 0,
  /** How far down the paper it holds the light of its eye is: at 0 it has none. */
  scan: 0,
};
export type Joint = keyof typeof STILL;
export type Pose = Record<Joint, number>;
export const JOINTS = Object.keys(STILL) as Joint[];
export const AT_REST: Pose = STILL;

/** A way of being: the pose at each second, a little different each time (`luck`, from 0 to 1). */
export type Act = (seconds: number, luck: number) => Partial<Pose>;

const { sin, cos, PI, abs, max, min } = Math;
/** From 0 to 1 between two seconds. */
const from = (seconds: number, start: number, end: number) => {
  const share = min(1, max(0, (seconds - start) / (end - start)));
  return share * share * (3 - 2 * share);
};
/** Up and down again. */
const once = (seconds: number, start: number, long: number) =>
  seconds < start || seconds > start + long ? 0 : sin(((seconds - start) / long) * PI);
const side = (luck: number) => (luck < 0.5 ? -1 : 1);
/** The same hand on either side. */
const hand = (
  way: number,
  [x, y, z]: readonly [number, number, number],
  [u, v, w]: readonly [number, number, number],
  open = 0,
): Partial<Pose> =>
  way < 0
    ? { lx: -x, ly: y, lz: z, lu: -u, lv: v, lw: w, lo: open }
    : { rx: x, ry: y, rz: z, ru: u, rv: v, rw: w, ro: open };

/** Its own little life while nobody asks for anything. Each is drawn from a bag, so none comes twice
 * before the others have come. */
const LIFE: readonly Act[] = [
  // Looks round the page, stopping at two places.
  (t, luck) => ({
    yaw: side(luck) * (0.42 * from(t, 0.2, 0.9) - 0.7 * from(t, 2.2, 3)),
    nod: 0.1 * sin(luck * 9) * from(t, 0.2, 0.9),
    gaze: 0,
  }),
  // Something over there made it curious.
  (t, luck) => ({
    cock: side(luck) * 0.24 * from(t, 0.1, 0.6),
    pupil: 1 + 0.28 * from(t, 0.3, 0.8),
    lids: 0,
  }),
  // Hums to itself.
  (t) => ({
    cock: 0.1 * sin(t * 3.4),
    tilt: 0.045 * sin(t * 3.4),
    joy: 0.5,
    mouth: 0.35 + 0.35 * abs(sin(t * 3.4)),
  }),
  // Looks up at its own antenna.
  (t) => ({ nod: -0.34 * from(t, 0.1, 0.7), pupil: 0.86, yaw: 0.06 * sin(t * 6), gaze: 0 }),
  // Peeps closer.
  (t) => ({ lean: 0.1 * from(t, 0.1, 0.9), nod: 0.1, near: 0.12 * from(t, 0.1, 0.9), pupil: 1.16 }),
  // Waves a claw it has just opened and closed.
  (t, luck) => ({
    ...hand(
      side(luck),
      [0.25, 0.4 + 0.02 * sin(t * 5), 0.14],
      [0.12, 1, 0.1],
      0.32 * abs(sin(t * 5)),
    ),
    yaw: side(luck) * 0.34,
    nod: 0.12,
    near: 0.75,
    gaze: 0.2,
  }),
  // Stretches.
  (t) => ({
    ...hand(-1, [0.22, 0.5 + 0.1 * once(t, 0.2, 3), 0.02], [0.12, 1, -0.1], 0.3),
    ...hand(1, [0.22, 0.5 + 0.1 * once(t, 0.2, 3), 0.02], [0.12, 1, -0.1], 0.3),
    nod: -0.16 * once(t, 0.2, 3),
    lids: 0.75 * once(t, 0.4, 2.6),
    mouth: once(t, 0.4, 2.6),
    near: 0.85,
  }),
];

const think = (t: number, way: number): Partial<Pose> => ({
  ...hand(way, [0.085, 0.452 + 0.006 * sin(t * 7), 0.158], [-0.42, 0.9, -0.12], 0.05),
  cock: way * (0.2 + 0.03 * sin(t * 1.7)),
  nod: -0.14 + 0.03 * sin(t * 2.3),
  yaw: -way * 0.2,
  pupil: 0.8 + 0.1 * sin(t * 2.9),
  near: 1,
  gaze: 0,
});
const shrug = (t: number): Partial<Pose> => {
  const up = from(t, 0, 0.35) - 0.8 * from(t, 1.5, 2.2);
  return {
    ...hand(-1, [0.24, 0.12 + 0.16 * up, 0.17], [0.42, 0.8 * up, 0.4], 0.3),
    ...hand(1, [0.24, 0.12 + 0.16 * up, 0.17], [0.42, 0.8 * up, 0.4], 0.3),
    cock: 0.2 * up,
    nod: 0.08,
    lids: 0.22,
    near: 0.9,
  };
};
const cheer = (t: number, luck: number): Partial<Pose> => {
  const swing = sin(t * 9 + luck * 6);
  return {
    ...hand(-1, [0.25 + 0.03 * swing, 0.62, 0.03], [0.1 + 0.2 * swing, 1, 0], 0.34),
    ...hand(1, [0.25 - 0.03 * swing, 0.62, 0.03], [0.1 - 0.2 * swing, 1, 0], 0.34),
    hop: 0.05 * abs(sin(t * 6.4)) * (1 - from(t, 1.6, 2.6)),
    tilt: 0.05 * swing,
    joy: 1,
    mouth: 0.9,
    near: 1,
  };
};

type Way = {
  acts: readonly Act[];
  props?: readonly Prop[];
  /** How long it stays in each act, in seconds. */
  lasts?: readonly [least: number, most: number];
  /** How fast its heart goes on the screen. */
  heart?: number;
};
export const WAYS: Record<Mood, Way> = {
  // Most of the time it only breathes, blinks and follows the pointer.
  rest: { acts: LIFE, lasts: [2.6, 4.2] },
  nap: {
    acts: [(t) => ({ nod: 0.34 + 0.02 * sin(t * 1.3), lids: 1, cock: 0.14, near: 0, gaze: 0 })],
    heart: 0.4,
  },
  greet: {
    acts: [
      (t, luck) => ({
        ...hand(
          side(luck),
          [0.25 + 0.03 * sin(t * 8), 0.54, 0.07],
          [0.1 + 0.42 * sin(t * 8), 1, 0.05],
          0.22,
        ),
        turn: side(luck) * 0.1,
        cock: -side(luck) * 0.12,
        joy: 0.8,
        mouth: 0.6 * abs(sin(t * 7)),
        near: 0.9,
      }),
    ],
  },
  listen: {
    acts: [
      (t) => ({ lean: 0.05, nod: 0.03, near: 0.34, cock: 0.05 * sin(t * 1.1), pupil: 1.12 }),
      (t) => ({ lean: 0.03, near: 0.34, cock: -0.14 * from(t, 0, 0.5), pupil: 1.05 }),
    ],
    lasts: [2.4, 4.4],
  },
  // A claw behind the ear.
  hear: {
    acts: [
      (t, luck) => ({
        ...hand(side(luck), [0.235, 0.545, 0.07], [-0.12, 1, 0.1], 0.36),
        cock: side(luck) * (0.17 + 0.02 * sin(t * 2)),
        yaw: -side(luck) * 0.12,
        lean: 0.05,
        near: 0.86,
        pupil: 1.1,
      }),
    ],
    heart: 1.5,
  },
  think: {
    acts: [(t, luck) => think(t, side(luck))],
    heart: 1.6,
  },
  // Takes the paper from under the box and goes down it, and up again, with the light of its eye.
  read: {
    acts: [
      (t) => {
        const low = 1 - from(t, 0, 0.5);
        const scan = low ? 0 : 0.52 - 0.48 * cos((t - 0.5) * 2.9);
        const held = [
          [0.142, 0.13 - 0.22 * low, 0.235],
          [-0.3, 0.82, 0.42],
        ] as const;
        return {
          ...hand(-1, ...held, 0.12),
          ...hand(1, ...held, 0.12),
          px: 0,
          py: 0.25 - 0.4 * low,
          pz: 0.3,
          scan,
          nod: 0.1 + 0.14 * scan,
          cock: 0.03 * sin(t * 1.3),
          pupil: 0.86,
          lids: 0,
          near: 1,
          gaze: 0,
        };
      },
    ],
    props: ['sheet'],
    // However long it takes, it is the same paper.
    lasts: [90, 90],
    heart: 1.7,
  },
  // At the laptop, with its phones on, writing what comes.
  work: {
    acts: [
      (t) => ({
        ...hand(-1, [0.085, 0.16 + 0.02 * max(0, sin(t * 13)), 0.23], [-0.05, -0.75, 0.7], 0.02),
        ...hand(1, [0.085, 0.16 + 0.02 * max(0, cos(t * 13)), 0.23], [-0.05, -0.75, 0.7], 0.02),
        turn: 0.62,
        yaw: 0.02 * sin(t * 3),
        nod: 0.2 + 0.03 * sin(t * 6.5),
        px: 0,
        py: 0.07,
        pz: 0.31,
        near: 1,
        gaze: 0,
      }),
    ],
    props: ['laptop', 'phones'],
    heart: 2,
  },
  // The answer is on the page, over it.
  show: {
    acts: [
      (t, luck) => ({
        ...hand(side(luck), [0.3, 0.56 + 0.014 * sin(t * 4), 0.06], [0.16, 1, 0.02], -0.1),
        cock: side(luck) * 0.08,
        nod: -0.14,
        joy: 0.35,
        near: 0.9,
      }),
      () => ({ nod: -0.12, near: 0.5, joy: 0.2 }),
    ],
    lasts: [3.6, 5.4],
  },
  // Round the ball, to see who will get there.
  foresee: {
    acts: [
      (t) => ({
        ...hand(
          -1,
          [0.13 + 0.03 * sin(t * 1.9), 0.25 + 0.05 * cos(t * 1.9), 0.29],
          [-0.8, 0.1, 0.55],
          0.3,
        ),
        ...hand(
          1,
          [0.13 + 0.03 * cos(t * 1.7), 0.25 + 0.05 * sin(t * 1.7), 0.29],
          [-0.8, 0.1, 0.55],
          0.3,
        ),
        py: 0.2,
        pz: 0.3,
        nod: 0.2 + 0.02 * sin(t * 1.3),
        cock: 0.06 * sin(t * 0.9),
        pupil: 1.2,
        near: 1,
        gaze: 0.25,
      }),
    ],
    props: ['ball'],
    heart: 1.3,
  },
  ask: {
    acts: [
      (t, luck) => ({ ...shrug(t), cock: side(luck) * (0.26 + 0.02 * sin(t * 2)), pupil: 1.15 }),
    ],
    lasts: [5, 8],
  },
  // Holds out what it understood, for the teacher to say yes.
  check: {
    acts: [
      (t, luck) => ({
        ...hand(side(luck), [0.24, 0.27 + 0.01 * sin(t * 2.4), 0.2], [0.22, 0.88, 0.42], 0.36),
        turn: side(luck) * 0.12,
        cock: -side(luck) * 0.07,
        near: 0.8,
        joy: 0.15,
      }),
      () => ({ near: 0.6, nod: -0.04, pupil: 1.06 }),
    ],
    lasts: [4, 7],
  },
  // Its eye behind a lens, going over the class.
  seek: {
    acts: [
      (t) => {
        const over = from(t, 0.5, 1.2);
        const x = 0.15 * (1 - over) + 0.012 * sin(t * 2.1);
        const y = 0.52 + 0.086 * over + 0.008 * sin(t * 3.1);
        return {
          ...hand(1, [x + 0.128, y - 0.182, 0.215], [-0.55, 0.84, 0.05], -0.06),
          px: x,
          py: y,
          pz: 0.225,
          lean: 0.07,
          yaw: 0.12 * sin(t * 1.5) * over,
          turn: 0.1 * sin(t * 1.5) * over,
          pupil: 1.12,
          lids: 0,
          near: 0.95,
          gaze: 0.2,
        };
      },
    ],
    props: ['lens'],
    heart: 1.3,
  },
  // Goes down the list with the tip of a claw.
  call: {
    acts: [
      (t) => {
        const line = Math.floor((t * 1.5) % 6);
        return {
          ...hand(-1, [0.17, 0.2, 0.2], [-0.3, 0.85, 0.35], 0.05),
          ...hand(1, [0.17, 0.27 - 0.022 * line, 0.265], [-0.93, 0.18, 0.05], -0.12),
          px: -0.07,
          py: 0.27,
          pz: 0.225,
          yaw: -0.14,
          nod: 0.2 + 0.012 * line,
          cock: 0.05 * sin(t * 1.2),
          near: 1,
          gaze: 0,
        };
      },
    ],
    props: ['clipboard'],
  },
  // A claw on its chest and the other held out.
  care: {
    acts: [
      (t, luck) => ({
        ...hand(side(luck), [0.085, 0.215 + 0.006 * sin(t * 2.6), 0.19], [-0.88, 0.42, -0.1], 0.12),
        ...hand(-side(luck), [0.25, 0.25 + 0.012 * sin(t * 1.6), 0.18], [0.3, 0.85, 0.45], 0.34),
        cock: side(luck) * (0.16 + 0.03 * sin(t * 1.4)),
        nod: 0.05,
        lean: 0.03,
        joy: 0.3,
        pupil: 1.2,
        near: 0.95,
      }),
    ],
    heart: 1.7,
  },
  // The ruler across, up to its eye and down again.
  measure: {
    acts: [
      (t) => {
        const up = 0.5 + 0.5 * sin(t * 1.5 - 1.2);
        const y = 0.25 + 0.12 * up;
        return {
          ...hand(-1, [0.2, y - 0.055, 0.2], [-0.1, 0.96, 0.25], 0.03),
          ...hand(1, [0.2, y - 0.055, 0.2], [-0.1, 0.96, 0.25], 0.03),
          px: 0,
          py: y,
          pz: 0.225,
          nod: 0.2 - 0.12 * up,
          cock: 0.12 * sin(t * 0.9),
          yaw: 0.16 * sin(t * 1.5),
          lids: 0.22 * up,
          near: 1,
          gaze: 0,
        };
      },
    ],
    props: ['ruler'],
  },
  // Shows a film of its own on the wall.
  project: {
    acts: [
      (t) => ({
        ...hand(-1, [0.115, 0.17 + 0.006 * sin(t * 2), 0.21], [0.35, 0.72, 0.4], 0.24),
        px: -0.09,
        py: 0.285 + 0.006 * sin(t * 2),
        pz: 0.235,
        turn: 0.08,
        yaw: 0.34 + 0.05 * sin(t * 1.3),
        cock: 0.08,
        joy: 0.35,
        near: 1,
        gaze: 0,
      }),
    ],
    props: ['projector'],
    heart: 1.4,
  },
  // This way: the arm opens and the head goes with it.
  lead: {
    acts: [
      (t, luck) => {
        const open = from(t, 0.1, 0.7);
        return {
          ...hand(
            side(luck),
            [0.21, 0.3 + 0.12 * open + 0.01 * sin(t * 3), 0.14],
            [0.6 * open + 0.1, 0.8, 0.2],
            -0.1,
          ),
          turn: side(luck) * 0.14 * open,
          yaw: side(luck) * (0.3 * open - 0.34 * once(t, 1.2, 1.4)),
          cock: -side(luck) * 0.08,
          joy: 0.4,
          near: 0.95,
          gaze: 0,
        };
      },
    ],
  },
  // Takes its torch and holds it to what it shows, wherever that is.
  light: {
    acts: [
      (t) => ({
        ...hand(1, TORCH_HAND, [0.3, 0.9, 0.2], -0.14),
        ...hand(-1, [0.235, 0.13, 0.12], [0.3, -0.7, 0.4], 0.12),
        aim: from(t, 0.1, 0.45),
        nod: -0.16,
        cock: -0.06 + 0.02 * sin(t * 2),
        joy: 0.3,
        pupil: 1.15,
        near: 1,
        gaze: 1.2,
      }),
    ],
    props: ['torch'],
    heart: 1.4,
  },
  cheer: { acts: [cheer], heart: 2.2 },
  // The star goes up and comes down to its chest.
  award: {
    acts: [
      (t, luck) => {
        const down = from(t, 1.1, 1.8);
        const y = 0.7 - 0.46 * down + 0.012 * sin(t * 5);
        return {
          ...cheer(t, luck),
          ...hand(-1, [0.13, y, 0.17 + 0.07 * down], [-0.55, 0.5, 0.4], 0.12),
          ...hand(1, [0.13, y, 0.17 + 0.07 * down], [-0.55, 0.5, 0.4], 0.12),
          px: 0,
          py: y + 0.1 - 0.06 * down,
          pz: 0.2 + 0.07 * down,
          nod: -0.2 * (1 - down),
          cock: 0.1 * sin(t * 2.2) * down,
          tilt: 0.05 * sin(t * 2.2) * down,
        };
      },
    ],
    props: ['star'],
    heart: 2.2,
  },
  sorry: { acts: [shrug], heart: 0.8 },
  // Goes back over its steps.
  back: {
    acts: [
      (t) => ({
        turn: -0.3 * once(t, 0, 1.6),
        yaw: 0.26 * sin(t * 9) * (1 - from(t, 0.9, 1.5)),
        ...hand(1, [0.24, 0.36, 0.16], [0.4 * cos(t * 9), 1, 0.4 * sin(t * 9)], 0.1),
        near: 0.8,
      }),
    ],
  },
};

/** What it does when somebody touches it, one after the other in a new order each time. */
export const TOUCHED: readonly Act[] = [
  WAYS.greet.acts[0]!,
  // Tickled.
  (t) => ({
    tilt: 0.09 * sin(t * 17) * (1 - from(t, 1.1, 1.9)),
    cock: 0.13 * sin(t * 15) * (1 - from(t, 1.1, 1.9)),
    joy: 1,
    mouth: 0.9 * abs(sin(t * 12)),
    near: 0.7,
  }),
  // All the way round.
  (t) => ({ turn: PI * 2 * from(t, 0.1, 1.3), joy: 0.7, near: 0.8, gaze: 0 }),
  // Hides and comes back.
  (t) => ({
    hop: -0.36 * (from(t, 0, 0.3) - from(t, 1.05, 1.45)),
    pupil: 1.25,
    joy: from(t, 1.2, 1.6),
    near: 0.3,
  }),
  // Dances.
  (t) => ({
    ...hand(-1, [0.27, 0.3 + 0.12 * sin(t * 8), 0.12], [0.2, 1, 0.2], 0.2),
    ...hand(1, [0.27, 0.3 - 0.12 * sin(t * 8), 0.12], [0.2, 1, 0.2], 0.2),
    tilt: 0.09 * sin(t * 8),
    cock: -0.13 * sin(t * 8),
    hop: 0.016 * abs(sin(t * 8)),
    joy: 0.8,
    mouth: 0.5,
    near: 0.95,
  }),
];
/** How long it is taken by a touch, in seconds. */
export const TOUCH_LASTS = 2.3;

/** A bag: everything comes out once, in a new order, before anything comes again. */
export function bagOf<T>(all: readonly T[]) {
  let left: T[] = [];
  let last: T | undefined;
  return () => {
    if (!left.length) {
      left = [...all].sort(() => Math.random() - 0.5);
      // Not the one that has just come, when there is another.
      if (left.at(-1) === last && left.length > 1) left.unshift(left.pop()!);
    }
    last = left.pop()!;
    return last;
  };
}
