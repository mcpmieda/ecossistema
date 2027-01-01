import { CatmullRomCurve3, PlaneGeometry, TubeGeometry, Vector3, type Object3D } from 'three';
import type { Kit } from './fabric';
import { bow, curly, flower, gem, live, type Make } from './head';
import {
  at,
  below,
  blend,
  block,
  both,
  carve,
  carved,
  disc,
  drum,
  egg,
  group,
  heart,
  mesh,
  pair,
  pill,
  plate,
  ring,
  rope,
  roundSide,
  sheet,
  softBox,
  solid,
  sphere,
  still,
  star,
  type Field,
  type P3,
} from './shapes';

/*
 * What goes on the body: a box of 34 × 40 × 22 cm, from y = 0.006 to 0.408 over the waist. The panel
 * with the screen stands in front of it (x ± 0.128, y 0.126 to 0.352, z = 0.1175), and no piece covers
 * it: the robot talks through it.
 */

const { abs, atan2, cos, max, min, PI, sin } = Math;
type Way = 1 | -1;
export type Cloth = {
  make: Make;
  /** What goes on each hand and on each foot with it: cuffs, hems. */
  hand?: (kit: Kit, way: Way) => Object3D;
  foot?: (kit: Kit, way: Way) => Object3D;
  /** Its arms, or its legs, are the robot's own tubes in the cloth of the piece. */
  arms?: (kit: Kit) => ReturnType<Kit['cloth']>;
  legs?: (kit: Kit) => ReturnType<Kit['cloth']>;
  /** How far it stands from the body in front. */
  thick?: number;
  /** A dress leaves no place for a skirt. */
  covers?: readonly string[];
  /** The robot's own foot stays in sight. */
  barefoot?: boolean;
  /** It is tied at the waist: the emblem goes up a little. */
  waist?: boolean;
};

const FRONT = 0.111;
const SHIRT = 0.0052;
const torso = (more: number, round = 0.042): Field =>
  block([0, 0.207, 0], [0.171 + more, 0.201 + more, 0.111 + more], round + more);

/** Nothing is ever put over its panel. */
const PANEL = block([0, 0.239, 0.14], [0.1295, 0.1145, 0.05], 0.006);

/* ---- Tops ------------------------------------------------------------------------------------ */
const shirt = (kit: Kit, paint = kit.printed()) =>
  at(softBox([0.342 + SHIRT * 2, 0.402 + SHIRT * 2, 0.222 + SHIRT * 2], 0.042 + SHIRT, paint), 0, 0.207, 0);
const neckline = (kit: Kit, ink: 'a' | 'b' = 'b', thick = 0.0085) =>
  at(ring(0.061, thick, kit.cloth(ink), PI * 2, 48), 0, 0.4125, 0, PI / 2);
/** The band at the foot of a top. */
const hem = (kit: Kit, ink: 'a' | 'b' = 'b', tall = 0.013, y = 0.012, more = 0.009) =>
  mesh(
    solid(both(0.004, block([0, 0.207, 0], [0.171 + more, 0.206, 0.111 + more], 0.036), block([0, y, 0], [0.3, tall, 0.3], 0.004)), [-0.2, -0.02, -0.14], [0.2, 0.06, 0.14], 0.0062),
    kit.cloth(ink),
  );
const sleeveAt = (reach: number, wide = 0.066, end = 0.058): Field =>
  both(0.004, pill([0.165, 0.346, 0], [0.24, 0.328, 0], wide, end), (x, y) => x - reach + (y - 0.34) * 0.2);
const shortSleeves = (kit: Kit, paint = kit.printed(), cuff: 'a' | 'b' | null = 'b') =>
  pair((way) => {
    const one = group(
      mesh(solid(sleeveAt(0.238), [0.14, 0.24, -0.09], [0.27, 0.43, 0.09], 0.0056), paint),
      cuff
        ? at(drum(0.0605, 0.011, kit.cloth(cuff), 0.0605), 0.237, 0.3305, 0, 0, 0, -PI / 2 + 0.2)
        : group(),
    );
    one.scale.x = way;
    return one;
  });
const shoulders = (kit: Kit, paint = kit.printed()) =>
  pair((way) => {
    const one = mesh(solid(sleeveAt(0.222, 0.068, 0.05), [0.13, 0.24, -0.09], [0.25, 0.43, 0.09], 0.0056), paint);
    one.scale.x = way;
    return one;
  });
const cuff = (ink: 'a' | 'b' = 'a', wide = 0.043) => (kit: Kit) => at(drum(wide, 0.03, kit.cloth(ink), wide), 0, -0.002, 0);
/** The two points of a collar, beside the neck. */
const collar = (kit: Kit, ink: 'a' | 'b' = 'a', big = 1) =>
  group(
    at(drum(0.066, 0.022, kit.cloth(ink), 0.06), 0, 0.417, 0),
    pair((way) => {
      const wing = solid(
        both(0.003, block([0.05 * big, 0.402, 0.09], [0.05 * big, 0.026 * big, 0.044], 0.004), (x, y, z) => (0.4 - y) * 0.75 + (0.1 - z) * 0.1 - 0.024 * big + abs(x - 0.044 * big) * 0.62, (_, y, z) => abs(y - 0.4165 + max(0, z - 0.086) * 1.5) - 0.0055),
        [-0.01, 0.34, 0.03],
        [0.115 * big, 0.436, 0.15],
        0.0042,
      );
      const one = mesh(wing, kit.cloth(ink, -0.04));
      one.scale.x = way;
      return one;
    }),
  );
/** An open jacket: the body, its two front edges and nothing over the panel. */
const jacket = (paint: ReturnType<Kit['cloth']> | ReturnType<Kit['printed']>, more = 0.015, low = -0.004) =>
  mesh(
    solid(
      both(
        0.004,
        carve(0.006, torso(more), block([0, 0.2, 0.12], [0.134, 0.4, 0.06], 0.01)),
        (_, y) => low - y,
      ),
      [-0.21, -0.03, -0.15],
      [0.21, 0.44, 0.15],
      0.0058,
    ),
    paint,
  );
const lapels = (kit: Kit, ink: 'a' | 'b', much = 0) =>
  pair((way) => {
    const one = mesh(
      solid(
        both(
          0.002,
          (_, __, z) => abs(z - 0.1285) - 0.0042,
          (x, y) => max(0.133 - x, x - 0.172 + max(0, 0.3 - y) * 0.26, y - 0.405, 0.17 - y),
          (x, y) => abs(y - 0.325 + (x - 0.133) * 0.4) * -1 + 0.003 - (x < 0.158 ? 0.02 : 0),
        ),
        [0.12, 0.15, 0.115],
        [0.19, 0.42, 0.14],
        0.0042,
      ),
      kit.cloth(ink, much),
    );
    one.scale.x = way;
    return one;
  });
const buttons = (kit: Kit, all: readonly P3[], ink: 'a' | 'b' | `#${string}` = 'b', r = 0.008) =>
  group(...all.map(([x, y, z]) => at(drum(r, 0.005, kit.shiny(ink), r * 0.86, 18), x, y, z, PI / 2)));
/** Cloth hanging from the waist, open or not in front. */
const hanging = (
  kit: Kit,
  {
    from = 0.02,
    to = -0.15,
    flare = 0.09,
    folds = 12,
    deep = 0.014,
    open = 0,
    more = 0.008,
    paint = kit.printed(true),
    sharp = false,
    bell = 1,
  },
) => {
  const across = folds * (sharp ? 6 : 8) + 24;
  const low = from - to;
  return mesh(
    sheet(across, 14, [1.1, low], (u, v) => {
      const turn = open + u * (PI * 2 - open * 2);
      const [x, , z] = roundSide(turn, 0.171 + more, 0.111 + more, 5 - 2.2 * min(1, v * 1.6));
      const wave = sharp ? abs(((u * folds) % 1) * 2 - 1) * 2 - 1 : sin(turn * folds);
      const out = flare * v ** bell + deep * wave * min(1, v * 1.7);
      const size = Math.hypot(x, z);
      return [x + (x / size) * out, from - low * v, z + (z / size) * out];
    }),
    paint,
  );
};
const knit = (kit: Kit, field: Field, low: P3, high: P3, ink: 'a' | 'b' = 'a', step = 0.0058) =>
  mesh(solid(field, low, high, step), kit.cloth(ink));

export const TOPS: Record<string, Cloth> = {
  camiseta: { make: (kit) => group(shirt(kit), neckline(kit), shortSleeves(kit), hem(kit, 'b', 0.007, 0.008)) },
  regata: { make: (kit) => group(shirt(kit), neckline(kit, 'b', 0.0075), hem(kit, 'b', 0.007, 0.008)) },
  polo: {
    make: (kit) =>
      group(shirt(kit), shortSleeves(kit), collar(kit, 'b'), hem(kit, 'b', 0.007, 0.008), buttons(kit, [[0, 0.384, 0.1165], [0, 0.364, 0.1175]], 'b', 0.0062)),
  },
  time: {
    // Of a team: stripes at its sides and a number at its back.
    make: (kit) =>
      group(
        shirt(kit),
        neckline(kit),
        shortSleeves(kit),
        pair((way) => at(softBox([0.004, 0.3, 0.046], 0.0018, kit.cloth('b'), 2), way * 0.177, 0.15, 0)),
        at(
          mesh(
            new PlaneGeometry(0.17, 0.19),
            kit.picture(192, 214, (pen, [, b], w, h) => {
              pen.fillStyle = b;
              pen.font = `900 ${h * 0.95}px 'Geist Variable', Geist, system-ui, sans-serif`;
              pen.textAlign = 'center';
              pen.textBaseline = 'middle';
              pen.fillText('10', w / 2, h * 0.54, w);
            }, { clear: true }),
          ),
          0, 0.235, -0.1175, 0, PI,
        ),
        hem(kit, 'b', 0.007, 0.008),
      ),
  },
  social: {
    arms: (kit) => kit.cloth('a'),
    hand: cuff('a'),
    make: (kit) =>
      group(shirt(kit), shoulders(kit), collar(kit), buttons(kit, [[0, 0.374, 0.1175], [0, 0.104, 0.1175], [0, 0.066, 0.1175], [0, 0.028, 0.1165]], '#f7f4ec', 0.0056)),
  },
  suspensorio: {
    arms: (kit) => kit.cloth('a'),
    hand: cuff('a'),
    make: (kit) =>
      group(
        shirt(kit),
        shoulders(kit),
        collar(kit),
        pair((way) => {
          const strap = mesh(
            solid(both(0.002, torso(0.0095), block([0.143, 0.21, 0], [0.013, 0.4, 0.3], 0.003)), [0.12, -0.01, -0.135], [0.165, 0.43, 0.135], 0.0045),
            kit.cloth('b'),
          );
          strap.scale.x = way;
          return strap;
        }),
        ...[-1, 1].map((way) => at(softBox([0.03, 0.02, 0.006], 0.002, kit.metal('#e8c06a'), 2), way * 0.143, 0.09, 0.1215)),
      ),
  },
  sueter: {
    arms: (kit) => kit.cloth('a'),
    hand: cuff('b', 0.045),
    make: (kit) =>
      group(
        shirt(kit),
        shoulders(kit),
        knit(kit, carved(rope(0.01, 0.0135, 0.0135, ...Array.from({ length: 17 }, (_, i): P3 => [sin((i / 16) * PI * 2) * 0.064, 0.418, cos((i / 16) * PI * 2) * 0.064])), (x, _, z) => 0.002 * sin(atan2(x, z) * 46)), [-0.09, 0.39, -0.09], [0.09, 0.44, 0.09], 'b', 0.0048),
        knit(kit, carved(both(0.004, torso(0.011), below(0.036)), (x, _, z) => 0.0024 * sin((x + z) * 420)), [-0.2, -0.02, -0.14], [0.2, 0.06, 0.14], 'b', 0.0056),
      ),
  },
  moletom: {
    arms: (kit) => kit.cloth('a'),
    hand: cuff('a', 0.046),
    make: (kit) =>
      group(
        shirt(kit),
        shoulders(kit),
        // The hood, down.
        knit(
          kit,
          carve(
            0.016,
            blend(0.03, egg([0, 0.41, -0.1], [0.13, 0.055, 0.066]), rope(0.02, 0.026, 0.02, [-0.105, 0.42, -0.05], [-0.082, 0.412, 0.06], [-0.03, 0.4, 0.105]), rope(0.02, 0.026, 0.02, [0.105, 0.42, -0.05], [0.082, 0.412, 0.06], [0.03, 0.4, 0.105])),
            egg([0, 0.45, -0.08], [0.088, 0.05, 0.05]),
          ),
          [-0.16, 0.33, -0.19],
          [0.16, 0.48, 0.14],
        ),
        pair((way) => group(at(drum(0.0032, 0.05, kit.cloth('b'), 0.0032, 8), way * 0.034, 0.374, 0.1285), at(drum(0.0046, 0.012, kit.metal('#c9ced6'), 0.0046, 10), way * 0.034, 0.345, 0.129))),
        knit(kit, both(0.004, torso(0.0125), block([0, 0.064, 0.12], [0.13 , 0.046, 0.05], 0.012), (x, y) => abs(x) - 0.118 + max(0, y - 0.07) * 0.8), [-0.14, 0.0, 0.09], [0.14, 0.12, 0.14]),
        hem(kit, 'b', 0.014, 0.012, 0.011),
      ),
    thick: 0.0135,
  },
  jaleco: {
    // The coat of a laboratory.
    arms: (kit) => kit.cloth('a'),
    hand: cuff('a', 0.045),
    make: (kit) =>
      group(
        shirt(kit, kit.cloth('b')),
        jacket(kit.cloth('a')),
        shoulders(kit, kit.cloth('a')),
        lapels(kit, 'a', -0.05),
        hanging(kit, { from: 0.012, to: -0.13, flare: 0.03, folds: 7, deep: 0.005, open: 0.86, more: 0.0145, paint: kit.drape('a') }),
        at(softBox([0.034, 0.05, 0.006], 0.0025, kit.cloth('a', -0.07), 2), 0.158, 0.1, 0.1265),
        ...(['#2f6fe0', '#e0384a'] as const).map((ink, i) => at(drum(0.0032, 0.05, kit.shiny(ink), 0.0032, 8), 0.151 + i * 0.012, 0.132, 0.127)),
      ),
  },
  blazer: {
    arms: (kit) => kit.cloth('a'),
    hand: (kit) => group(cuff('a', 0.045)(kit), at(drum(0.0425, 0.012, kit.cloth('b'), 0.0425), 0, 0.016, 0)),
    make: (kit) =>
      group(
        shirt(kit, kit.cloth('b')),
        collar(kit, 'b'),
        jacket(kit.printed()),
        shoulders(kit, kit.printed()),
        lapels(kit, 'a', -0.3),
        buttons(kit, [[0.15, 0.1, 0.1265], [0.15, 0.062, 0.1265], [-0.15, 0.1, 0.1265], [-0.15, 0.062, 0.1265]], '#e8c06a', 0.0064),
      ),
  },
  jaqueta: {
    arms: (kit) => kit.leather('a'),
    hand: (kit) => at(drum(0.046, 0.034, kit.leather('a', -0.12), 0.046), 0, -0.002, 0),
    make: (kit) =>
      group(
        shirt(kit, kit.cloth('b')),
        neckline(kit, 'b'),
        jacket(kit.leather('a'), 0.018, 0.02),
        shoulders(kit, kit.leather('a')),
        lapels(kit, 'a', 0.08),
        pair((way) => at(softBox([0.004, 0.33, 0.004], 0.0015, kit.metal('#c9ced6'), 2), way * 0.137, 0.2, 0.1295)),
        ...[0.31, 0.12].map((y) => at(softBox([0.03, 0.0045, 0.004], 0.0015, kit.metal('#c9ced6'), 2), 0.162, y - 0.02, 0.1315, 0, 0, 0.5)),
        ...[1, -1].map((way) => at(sphere(0.0062, kit.metal('#c9ced6'), 12, 8), way * 0.158, 0.386, 0.133)),
        mesh(solid(both(0.004, torso(0.021), (_, y) => abs(y - 0.024) - 0.014, carve(0.004, block([0, 0.02, 0], [0.4, 0.4, 0.4]), block([0, 0.2, 0.14], [0.134, 0.4, 0.06], 0.01))), [-0.21, -0.01, -0.15], [0.21, 0.06, 0.15], 0.0055), kit.leather('a', -0.16)),
      ),
  },
  colete: {
    arms: (kit) => kit.cloth('b'),
    hand: cuff('b'),
    make: (kit) =>
      group(
        shirt(kit, kit.cloth('b')),
        shoulders(kit, kit.cloth('b')),
        collar(kit, 'b'),
        jacket(kit.printed(), 0.0125, 0.0),
        pair((way) => at(softBox([0.03, 0.006, 0.004], 0.0015, kit.cloth('a', -0.3), 2), way * 0.155, 0.1, 0.1245)),
        buttons(kit, [[0.141, 0.09, 0.125], [0.141, 0.06, 0.125], [0.141, 0.03, 0.125]], '#e8c06a', 0.0052),
      ),
  },
  bufante: {
    make: (kit) =>
      group(
        shirt(kit),
        neckline(kit),
        pair((way) => {
          const one = group(
            mesh(solid(carved(egg([0.21, 0.348, 0], [0.062, 0.07, 0.074]), (x, y, z) => 0.0034 * sin(atan2(y - 0.35, z) * 13) * min(1, abs(x - 0.21) * 24)), [0.13, 0.26, -0.09], [0.285, 0.43, 0.09], 0.0056), kit.printed()),
            at(drum(0.044, 0.012, kit.cloth('b'), 0.044), 0.262, 0.332, 0, 0, 0, -PI / 2 + 0.2),
          );
          one.scale.x = way;
          return one;
        }),
        hem(kit, 'b', 0.007, 0.008),
      ),
  },
  babados: {
    // A wide ruffle from shoulder to shoulder.
    make: (kit) =>
      group(
        shirt(kit),
        ...[0, 1].map((row) =>
          mesh(
            sheet(150, 6, [1.2, 0.07], (u, v) => {
              const turn = u * PI * 2;
              const [x, , z] = roundSide(turn, 0.165 + v * 0.07 - row * 0.01, 0.1 + v * 0.04 - row * 0.006, 3.4);
              const wave = 0.009 * v * sin(turn * 26);
              const isFront = max(0, cos(turn)) ** 3;
              return [x * (1 + wave * 4), 0.409 - row * -0.004 - v * (0.062 - row * 0.024) + v * isFront * 0.022, z * (1 + wave * 5)];
            }),
            row ? kit.drape('b') : kit.printed(true),
          ),
        ),
        neckline(kit, 'b', 0.0075),
        hem(kit, 'b', 0.007, 0.008),
      ),
  },
  vestido: {
    waist: true,
    covers: ['baixo'],
    make: (kit) =>
      group(
        shirt(kit),
        neckline(kit),
        shortSleeves(kit),
        hanging(kit, { from: 0.045, to: -0.15, flare: 0.125, folds: 13, deep: 0.013, bell: 0.85 }),
        knit(kit, both(0.004, torso(0.0125), block([0, 0.05, 0], [0.3, 0.0145, 0.3], 0.006)), [-0.2, 0.02, -0.14], [0.2, 0.08, 0.14], 'b'),
        at(bow(kit, 1.05, 'b'), 0, 0.05, -0.135),
      ),
  },
  'vestido-longo': {
    waist: true,
    covers: ['baixo'],
    make: (kit) =>
      group(
        shirt(kit),
        neckline(kit, 'b', 0.007),
        hanging(kit, { from: 0.045, to: -0.335, flare: 0.085, folds: 9, deep: 0.016, bell: 1.35 }),
        knit(kit, both(0.004, torso(0.0125), block([0, 0.05, 0], [0.3, 0.0115, 0.3], 0.006)), [-0.2, 0.02, -0.14], [0.2, 0.08, 0.14], 'b'),
        pair((way) => at(gem(kit, 'b', 0.013), way * 0.158, 0.39, 0.09)),
      ),
  },
  tubinho: {
    waist: true,
    covers: ['baixo'],
    make: (kit) =>
      group(
        shirt(kit),
        neckline(kit),
        hanging(kit, { from: 0.03, to: -0.16, flare: 0.006, folds: 4, deep: 0.002, more: 0.0062 }),
        knit(kit, both(0.003, torso(0.0105), block([0, 0.05, 0], [0.3, 0.009, 0.3], 0.004)), [-0.2, 0.02, -0.14], [0.2, 0.08, 0.14], 'b'),
      ),
  },
  jardineira: {
    covers: ['baixo'],
    legs: (kit) => kit.cloth('a'),
    foot: (kit) => at(drum(0.05, 0.03, kit.cloth('a', 0.14), 0.05), 0, 0.12, 0),
    thick: 0.0125,
    make: (kit) =>
      group(
        shirt(kit, kit.printed()),
        shortSleeves(kit, kit.printed(), null),
        neckline(kit, 'b', 0.0075),
        knit(kit, carve(0.003, both(0.006, torso(0.012), (x, y, z) => y - (z > 0 ? 0.136 + (abs(x) < 0.156 ? 0.236 : 0) : 0.17)), PANEL), [-0.2, -0.02, -0.14], [0.2, 0.4, 0.14]),
        pair((way) => {
          const strap = knit(kit, both(0.002, torso(0.0145), block([0.112, 0.35, -0.01], [0.017, 0.16, 0.3], 0.003), (_, y, z) => (z > 0.02 ? 0.33 : 0.16) - y), [0.08, 0.14, -0.14], [0.145, 0.44, 0.14], 'a', 0.0046);
          strap.scale.x = way;
          return strap;
        }),
        buttons(kit, [[0.112, 0.366, 0.128], [-0.112, 0.366, 0.128]], '#e8c06a', 0.0105),
        at(softBox([0.074, 0.05, 0.005], 0.0022, kit.cloth('a', 0.1), 2), 0.0, 0.056, 0.1245),
      ),
  },
  avental: {
    // Of the art class, with paint on it.
    thick: 0.012,
    make: (kit) =>
      group(
        shirt(kit, kit.cloth('b')),
        shortSleeves(kit, kit.cloth('b'), null),
        neckline(kit, 'a', 0.0075),
        mesh(
          solid(carve(0.003, both(0.004, torso(0.0115), (_, __, z) => 0.02 - z, (x, y) => abs(x) - 0.156 + max(0, y - 0.3) * 0.2, (_, y) => y - 0.378), PANEL), [-0.18, -0.02, 0.0], [0.18, 0.4, 0.14], 0.0056),
          kit.cloth('a'),
        ),
        hanging(kit, { from: 0.012, to: -0.12, flare: 0.022, folds: 6, deep: 0.004, open: PI / 2 + 0.1, more: 0.0115, paint: kit.drape('a') }).rotateY(PI),
        ...([['#e0384a', -0.142, 0.1, 0.016], ['#2f7be0', 0.04, 0.05, 0.02], ['#ffc928', -0.03, 0.09, 0.013], ['#27a567', 0.142, 0.03, 0.016], ['#9156d8', 0.14, 0.2, 0.012], ['#ff7a2e', -0.142, 0.27, 0.012]] as const).map(([ink, x, y, r]) => {
          const drop = at(sphere(r, kit.shiny(ink), 16, 10), x, y, 0.1225);
          drop.scale.set(1.1, 0.85, 0.12);
          return drop;
        }),
      ),
  },
  astronauta: {
    arms: (kit) => kit.cloth('a'),
    legs: (kit) => kit.cloth('a'),
    covers: ['baixo'],
    hand: (kit) => at(ring(0.043, 0.008, kit.metal('b'), PI * 2, 30), 0, 0.0, 0, PI / 2),
    foot: (kit) => at(ring(0.045, 0.008, kit.metal('b'), PI * 2, 30), 0, 0.126, 0, PI / 2),
    thick: 0.0125,
    make: (kit) =>
      group(
        shirt(kit, kit.cloth('a')),
        shoulders(kit, kit.cloth('a')),
        at(ring(0.074, 0.0145, kit.metal('b'), PI * 2, 48), 0, 0.416, 0, PI / 2),
        pair((way) => at(drum(0.069, 0.011, kit.shiny('b'), 0.069), way * 0.192, 0.342, 0, 0, 0, PI / 2)),
        knit(kit, both(0.004, torso(0.012), block([0, 0.03, 0], [0.3, 0.024, 0.3], 0.006)), [-0.2, -0.01, -0.14], [0.2, 0.08, 0.14], 'b'),
        ...[-0.02, 0.02].map((x) => at(ring(0.016, 0.0048, kit.metal('#c9ced6'), PI * 2, 24), x * 1.5, 0.092, 0.118)),
      ),
  },
};

/* ---- From the waist down ---------------------------------------------------------------------- */
const hips = (kit: Kit, paint: Parameters<typeof mesh>[1] = kit.printed(), top = 0.058, more = 0.0085) =>
  mesh(solid(both(0.006, block([0, 0.09, 0], [0.171 + more, 0.112, 0.111 + more], 0.04), below(top)), [-0.2, -0.04, -0.14], [0.2, 0.1, 0.14], 0.006), paint);
const belt = (kit: Kit, y = 0.05, ink: 'a' | 'b' | `#${string}` = 'b') =>
  group(
    mesh(solid(both(0.003, block([0, 0.09, 0], [0.183, 0.13, 0.123], 0.042), block([0, y, 0], [0.3, 0.0105, 0.3], 0.004)), [-0.2, 0.02, -0.14], [0.2, 0.09, 0.14], 0.0055), kit.leather(ink)),
    at(softBox([0.034, 0.026, 0.007], 0.003, kit.metal('#e8c06a'), 2), 0, y, 0.1245),
  );
const turnUp = (ink: 'a' | 'b' = 'a', much = 0, wide = 0.0505, tall = 0.034) => (kit: Kit) =>
  at(drum(wide, tall, kit.cloth(ink, much), wide), 0, 0.122, 0);
const trousers = (extra: (kit: Kit) => Object3D, foot: NonNullable<Cloth['foot']> = turnUp()): Cloth => ({
  thick: 0.0095,
  legs: (kit) => kit.cloth('a'),
  foot,
  make: (kit) => group(hips(kit), extra(kit)),
});
export const BOTTOMS: Record<string, Cloth> = {
  jeans: trousers(
    (kit) =>
      group(
        belt(kit),
        pair((way) => at(ring(0.026, 0.0014, kit.plain('#f0b04a'), PI * 0.55, 16), way * 0.142, 0.05, 0.1205, 0, 0, way > 0 ? PI : PI * 1.45)),
      ),
    turnUp('a', 0.3),
  ),
  social: trousers((kit) => belt(kit, 0.05, 'b')),
  esporte: trousers(
    (kit) =>
      group(
        pair((way) => at(softBox([0.004, 0.06, 0.03], 0.0015, kit.cloth('b'), 2), way * 0.181, 0.02, 0)),
        pair((way) => at(drum(0.003, 0.05, kit.cloth('b'), 0.003, 8), way * 0.01, 0.034, 0.124, 0, 0, way * 0.2)),
      ),
    turnUp('b', 0, 0.0505, 0.022),
  ),
  cargo: trousers(
    (kit) =>
      group(
        belt(kit),
        pair((way) => at(softBox([0.03, 0.06, 0.07], 0.01, kit.cloth('a', -0.1), 3), way * 0.18, -0.01, 0)),
        pair((way) => at(softBox([0.034, 0.018, 0.074], 0.006, kit.cloth('a', -0.2), 3), way * 0.181, 0.018, 0)),
      ),
  ),
  boca: trousers(
    (kit) => belt(kit),
    (kit) => at(drum(0.082, 0.1, kit.cloth('a'), 0.043), 0, 0.115, 0),
  ),
  bermuda: {
    thick: 0.0095,
    make: (kit) =>
      group(
        hips(kit),
        belt(kit),
        pair((way) => group(at(drum(0.068, 0.13, kit.printed(true), 0.074), way * 0.088, -0.062, 0), at(drum(0.0695, 0.016, kit.cloth('a', -0.12), 0.0695), way * 0.088, -0.12, 0))),
      ),
  },
  rodada: { make: (kit) => group(hanging(kit, { from: 0.045, to: -0.15, flare: 0.13, folds: 13, deep: 0.014, bell: 0.85 }), waistband(kit)) },
  pregas: { make: (kit) => group(hanging(kit, { from: 0.045, to: -0.125, flare: 0.075, folds: 26, deep: 0.008, sharp: true }), waistband(kit)) },
  lapis: { make: (kit) => group(hanging(kit, { from: 0.045, to: -0.17, flare: 0.002, folds: 4, deep: 0.002 }), waistband(kit)) },
  longa: { make: (kit) => group(hanging(kit, { from: 0.045, to: -0.335, flare: 0.09, folds: 10, deep: 0.016, bell: 1.3 }), waistband(kit)) },
  camadas: {
    make: (kit) =>
      group(
        ...[0, 1, 2].map((row) =>
          hanging(kit, {
            from: 0.045,
            to: -0.02 - row * 0.066,
            flare: 0.056 + row * 0.02,
            folds: 20,
            deep: 0.0055,
            more: 0.024 - row * 0.007,
            paint: row === 1 ? kit.drape('b') : kit.printed(true),
            bell: 0.8,
          }),
        ),
        waistband(kit),
      ),
  },
  bailarina: {
    make: (kit) =>
      group(
        ...[0, 1, 2, 3].map((row) =>
          mesh(
            sheet(170, 6, [1.1, 0.14], (u, v) => {
              const turn = u * PI * 2;
              const [x, , z] = roundSide(turn, 0.176, 0.116, 4);
              const out = v * 0.15;
              const size = Math.hypot(x, z);
              return [x + (x / size) * out, 0.034 - row * 0.011 - v * (0.012 + row * 0.02) + 0.0065 * v * sin(turn * 28 + row * 2), z + (z / size) * out];
            }),
            row % 2 ? kit.drape('b') : kit.drape('a'),
          ),
        ),
        waistband(kit),
      ),
  },
};
function waistband(kit: Kit) {
  return mesh(solid(both(0.004, torso(0.0125), block([0, 0.05, 0], [0.3, 0.0115, 0.3], 0.005)), [-0.2, 0.02, -0.14], [0.2, 0.08, 0.14], 0.0058), kit.cloth('b'));
}

/* ---- Shoes: over a foot of 14 × 8 × 20 cm --------------------------------------------------------- */
const FOOT_LOW: P3 = [-0.1, -0.006, -0.12];
const FOOT_HIGH: P3 = [0.1, 0.2, 0.165];
const last = (high = 0.05, toe = 0.052): Field =>
  blend(
    0.03,
    egg([0, 0.022, 0.066], [0.068, toe, 0.076]),
    block([0, 0.042, -0.018], [0.06, high, 0.064], 0.036),
  );
const sole = (kit: Kit, ink: 'a' | 'b' | `#${string}` = 'b', tall = 0.013, more = 0) =>
  mesh(
    solid(both(0.004, blend(0.03, egg([0, 0, 0.056], [0.076 + more, 0.2, 0.094 + more]), egg([0, 0, -0.024], [0.067 + more, 0.2, 0.07 + more])), block([0, tall, 0], [0.2, tall, 0.2], 0.005)), FOOT_LOW, [0.1, tall * 2 + 0.012, 0.165], 0.0052),
    kit.plain(ink),
  );
const upper = (kit: Kit, field: Field, paint: Parameters<typeof mesh>[1] = kit.leather('a')) =>
  mesh(solid(both(0.004, field, (_, y) => 0.012 - y), FOOT_LOW, FOOT_HIGH, 0.0056), paint);
const laces = (kit: Kit, many = 3, ink: 'a' | 'b' | `#${string}` = '#ffffff', y0 = 0.085, z0 = 0.05) =>
  group(...Array.from({ length: many }, (_, i) => at(drum(0.0042, 0.05 - i * 0.003, kit.plain(ink), 0.0042, 8), 0, y0 + i * 0.012, z0 - i * 0.017, 0, 0, PI / 2)));
const cutTop = (kit: Kit, field: Field, y: number, paint: Parameters<typeof mesh>[1] = kit.leather('a')) => upper(kit, both(0.005, field, below(y)), paint);
const stripes = (kit: Kit, ink: 'a' | 'b' | `#${string}` = 'b') =>
  pair((way) => group(...[0, 1, 2].map((i) => at(softBox([0.004, 0.046, 0.0085], 0.0015, kit.plain(ink), 2), way * 0.0625, 0.05, 0.022 - i * 0.017, -0.42))));

type Shoe = Omit<Cloth, 'make' | 'foot'> & { foot: NonNullable<Cloth['foot']> };
export const SHOES: Record<string, Shoe> = {
  tenis: {
    foot: (kit) =>
      group(
        sole(kit, '#ffffff', 0.0125),
        cutTop(kit, blend(0.03, last(), pill([0, 0.05, -0.02], [0, 0.11, -0.012], 0.052)), 0.108, kit.cloth('a')),
        at(mesh(solid(both(0.004, egg([0, 0.02, 0.066], [0.0725, 0.0572, 0.081]), (_, y, z) => max(0.1 - z, 0.012 - y)), [-0.09, 0, 0.08], [0.09, 0.09, 0.165], 0.005), kit.plain('b')), 0, 0, 0),
        laces(kit),
        stripes(kit),
      ),
  },
  'cano-alto': {
    foot: (kit) =>
      group(
        sole(kit, '#ffffff', 0.0135),
        cutTop(kit, blend(0.03, last(), pill([0, 0.05, -0.014], [0, 0.17, -0.006], 0.052)), 0.158, kit.cloth('a')),
        mesh(solid(both(0.004, egg([0, 0.02, 0.066], [0.0725, 0.0565, 0.081]), (_, y, z) => max(0.092 - z, 0.012 - y)), [-0.09, 0, 0.08], [0.09, 0.09, 0.165], 0.005), kit.plain('#ffffff')),
        laces(kit, 5, '#ffffff', 0.082, 0.052),
        pair((way) => at(plate(star(0.018), 0.005, kit.plain('b')), way * 0.0525, 0.11, -0.008, 0, (way * PI) / 2)),
      ),
  },
  corrida: {
    foot: (kit) =>
      group(
        mesh(
          solid(carved(both(0.006, blend(0.03, egg([0, 0, 0.056], [0.08, 0.2, 0.1]), egg([0, 0, -0.03], [0.074, 0.2, 0.08])), (_, y, z) => abs(y - 0.018) - 0.0165 - max(0, -z) * 0.07), (_, __, z) => 0.0016 * sin(z * 150)), FOOT_LOW, [0.1, 0.06, 0.175], 0.0052),
          kit.plain('b'),
        ),
        cutTop(kit, blend(0.034, egg([0, 0.034, 0.064], [0.066, 0.046, 0.082]), block([0, 0.055, -0.026], [0.058, 0.05, 0.062], 0.036), pill([0, 0.06, -0.03], [0, 0.12, -0.026], 0.048)), 0.112, kit.cloth('a')),
        laces(kit, 3, 'b', 0.09, 0.048),
        stripes(kit),
      ),
  },
  bota: {
    foot: (kit) =>
      group(
        sole(kit, 'b', 0.0145, 0.002),
        cutTop(kit, blend(0.03, last(0.052, 0.058), pill([0, 0.06, -0.012], [0, 0.2, -0.004], 0.054)), 0.176),
        at(ring(0.053, 0.0062, kit.leather('a', -0.2), PI * 2, 36), 0, 0.176, -0.0045, PI / 2),
        laces(kit, 5, 'b', 0.088, 0.054),
      ),
  },
  coturno: {
    foot: (kit) =>
      group(
        mesh(solid(carved(both(0.004, blend(0.03, egg([0, 0, 0.056], [0.079, 0.2, 0.097]), egg([0, 0, -0.026], [0.07, 0.2, 0.074])), block([0, 0.018, 0], [0.2, 0.018, 0.2], 0.005)), (_, y, z) => (y < 0.018 ? 0.0035 * sin(z * 300) : 0)), FOOT_LOW, [0.1, 0.05, 0.17], 0.005), kit.plain('b')),
        cutTop(kit, blend(0.03, last(0.054, 0.062), pill([0, 0.06, -0.01], [0, 0.24, -0.004], 0.054)), 0.196),
        laces(kit, 7, '#f1e6c8', 0.092, 0.056),
      ),
  },
  'social': {
    foot: (kit) =>
      group(
        sole(kit, 'b', 0.0085),
        mesh(solid(both(0.003, block([0, 0.014, -0.056], [0.056, 0.014, 0.034], 0.004)), FOOT_LOW, [0.1, 0.05, 0.02], 0.005), kit.plain('b')),
        cutTop(kit, blend(0.03, egg([0, 0.024, 0.072], [0.058, 0.044, 0.088]), block([0, 0.045, -0.022], [0.054, 0.045, 0.06], 0.036), pill([0, 0.05, -0.02], [0, 0.11, -0.012], 0.047)), 0.1, kit.shiny('a')),
        laces(kit, 3, 'b', 0.076, 0.046),
      ),
  },
  salto: {
    foot: (kit) =>
      group(
        // The robot's ankle inside it.
        at(sphere(0.041, kit.metal('#aab0b7'), 24, 14), 0, 0.094, -0.012),
        mesh(
          solid(
            carve(
              0.006,
              blend(0.03, egg([0, 0.019, 0.086], [0.05, 0.026, 0.066]), pill([0, 0.03, 0.05], [0, 0.066, -0.026], 0.038, 0.037), egg([0, 0.076, -0.044], [0.043, 0.042, 0.036])),
              pill([0, 0.078, 0.066], [0, 0.122, -0.03], 0.034, 0.04),
            ),
            FOOT_LOW,
            FOOT_HIGH,
            0.005,
          ),
          kit.shiny('a'),
        ),
        mesh(solid(blend(0.012, pill([0, 0.058, -0.056], [0, 0.006, -0.062], 0.02, 0.0085), block([0, 0.005, -0.062], [0.01, 0.005, 0.01], 0.003)), [-0.04, -0.006, -0.1], [0.04, 0.09, -0.02], 0.0042), kit.shiny('b')),
        mesh(solid(both(0.002, blend(0.02, egg([0, 0.004, 0.086], [0.048, 0.02, 0.064])), below(0.006)), FOOT_LOW, [0.1, 0.03, 0.165], 0.0048), kit.plain('b')),
      ),
  },
  sapatilha: {
    foot: (kit) =>
      group(
        at(sphere(0.043, kit.metal('#aab0b7'), 24, 14), 0, 0.074, -0.006),
        sole(kit, 'b', 0.0045),
        mesh(
          solid(
            carve(0.006, both(0.005, last(0.034, 0.044), (_, y) => 0.006 - y), blend(0.03, egg([0, 0.082, 0.026], [0.047, 0.05, 0.06]), block([0, 0.1, -0.02], [0.044, 0.05, 0.048], 0.03))),
            FOOT_LOW,
            [0.1, 0.1, 0.165],
            0.0052,
          ),
          kit.shiny('a'),
        ),
        at(bow(kit, 0.4, 'b'), 0, 0.055, 0.098, -0.7),
      ),
  },
  sandalia: {
    barefoot: true,
    foot: (kit) =>
      group(
        sole(kit, 'b', 0.011, 0.004),
        ...[[0.078, 0.013], [0.012, 0.012]].map(([z, wide]) =>
          mesh(solid(both(0.002, block([0, 0.06, 0.02], [0.0745, 0.0485, 0.109], 0.034), block([0, 0.06, z!], [0.2, 0.2, wide!], 0.003)), [-0.09, 0.0, z! - 0.03], [0.09, 0.125, z! + 0.03], 0.0048), kit.leather('a')),
        ),
        at(softBox([0.02, 0.016, 0.006], 0.002, kit.metal('#e8c06a'), 2), 0.075, 0.07, 0.012, 0, PI / 2),
      ),
  },
  chinelo: {
    barefoot: true,
    foot: (kit) =>
      group(
        sole(kit, 'b', 0.0085, 0.006),
        ...[1, -1].map((way) =>
          mesh(
            new TubeGeometry(new CatmullRomCurve3([new Vector3(0, 0.108, 0.082), new Vector3(way * 0.045, 0.106, 0.04), new Vector3(way * 0.0735, 0.07, 0.004), new Vector3(way * 0.074, 0.018, -0.018)]), 30, 0.0082, 10),
            kit.shiny('a'),
          ),
        ),
        at(sphere(0.0115, kit.shiny('a'), 14, 10), 0, 0.107, 0.084),
      ),
  },
  patins: {
    foot: (kit) =>
      group(
        cutTop(kit, blend(0.03, last(), pill([0, 0.05, -0.014], [0, 0.2, -0.006], 0.052)), 0.162, kit.leather('a')),
        sole(kit, 'b', 0.0115),
        laces(kit, 5, '#ffffff', 0.082, 0.052),
        ...[[-0.044, 0.06], [0.044, 0.06], [-0.044, -0.05], [0.044, -0.05]].map(([x, z]) =>
          group(at(drum(0.0235, 0.026, kit.shiny('b'), 0.0235, 28), x!, 0.012, z!, 0, 0, PI / 2), at(drum(0.009, 0.029, kit.metal('#c9ced6'), 0.009, 16), x!, 0.012, z!, 0, 0, PI / 2)),
        ),
      ),
  },
  galocha: {
    foot: (kit) =>
      group(
        sole(kit, 'b', 0.0115, 0.002),
        cutTop(kit, blend(0.034, last(0.054, 0.058), pill([0, 0.06, -0.008], [0, 0.24, -0.002], 0.057)), 0.19, kit.shiny('a')),
        at(ring(0.0565, 0.006, kit.shiny('b'), PI * 2, 36), 0, 0.19, -0.003, PI / 2),
      ),
  },
  peao: {
    // Of who works with cattle.
    foot: (kit) =>
      group(
        mesh(solid(block([0, 0.018, -0.056], [0.048, 0.018, 0.03], 0.005), FOOT_LOW, [0.1, 0.05, 0.02], 0.005), kit.plain('b')),
        cutTop(kit, blend(0.03, egg([0, 0.026, 0.078], [0.052, 0.036, 0.088]), block([0, 0.056, -0.022], [0.052, 0.044, 0.058], 0.034), pill([0, 0.06, -0.012], [0, 0.24, -0.002], 0.05, 0.056)), 0.19),
        ...[1, -1].map((way) => at(softBox([0.026, 0.05, 0.004], 0.0018, kit.leather('b'), 2), way * 0.054, 0.178, 0, 0, (way * PI) / 2)),
        pair((way) => at(plate(star(0.015), 0.004, kit.metal('#f0c14d')), way * 0.0545, 0.12, -0.008, 0, (way * PI) / 2)),
      ),
  },
  pantufa: {
    foot: (kit) =>
      group(
        mesh(solid(carved(blend(0.03, egg([0, 0.036, 0.05], [0.082, 0.05, 0.092]), egg([0, 0.044, -0.03], [0.07, 0.05, 0.066])), curly(0.003, 190)), [-0.11, -0.012, -0.12], [0.11, 0.12, 0.165], 0.0056), kit.cloth('a')),
        pair((way) => {
          const ear = group(mesh(solid(egg([0, 0.034, 0], [0.017, 0.042, 0.011]), [-0.03, -0.02, -0.02], [0.03, 0.09, 0.02], 0.0045), kit.cloth('a')), at(sphere(0.012, kit.cloth('b'), 12, 8), 0, 0.034, 0.008));
          ear.children[1]!.scale.set(0.7, 2, 0.4);
          return at(ear, way * 0.032, 0.076, 0.075, -0.5, 0, -way * 0.3);
        }),
        pair((way) => at(sphere(0.0072, kit.shiny('#23242c'), 12, 8), way * 0.026, 0.066, 0.124)),
        at(sphere(0.0085, kit.shiny('b'), 12, 8), 0, 0.053, 0.14),
      ),
  },
};

/* ---- At the neck -------------------------------------------------------------------------------- */
/** The line of a necklace over the top of the body, `drop` lower in front. */
const chain = (wide: number, drop: number) =>
  new CatmullRomCurve3(
    Array.from({ length: 25 }, (_, i) => {
      const turn = -PI + (i / 24) * PI * 2;
      const isFront = max(0, cos(turn));
      return new Vector3(sin(turn) * wide, 0.419 - isFront ** 2 * drop, cos(turn) * (0.066 + isFront * 0.062));
    }),
    true,
  );
const beads = (curve: CatmullRomCurve3, many: number, make: (i: number) => Object3D) =>
  still(...Array.from({ length: many }, (_, i) => {
    const { x, y, z } = curve.getPointAt(i / many);
    return at(make(i), x, y, z);
  }));
export const NECKS: Record<string, Make> = {
  borboleta: (kit) => at(bow(kit, 0.92, 'a', false), 0, 0.392, 0.126),
  gravata: (kit) => {
    const tie = group(
      at(mesh(solid(both(0.003, pill([0, 0, 0], [0, -0.006, 0], 0.02, 0.014), (_, __, z) => abs(z) - 0.011), [-0.03, -0.04, -0.03], [0.03, 0.03, 0.03], 0.004), kit.cloth('a', -0.12)), 0, 0.402, 0.121),
      at(
        mesh(
          solid(both(0.002, (_, __, z) => abs(z) - 0.0042, (x, y) => max(abs(x) - 0.013 + y * 0.24, y, -0.058 - y + abs(x) * 0.85) * 0.8), [-0.04, -0.075, -0.012], [0.04, 0.01, 0.012], 0.0034),
          kit.printed(),
        ),
        0, 0.396, 0.125, -0.06,
      ),
    );
    tie.scale.set(1.3, 1.25, 1);
    return at(tie, 0, -0.098);
  },
  cachecol: (kit) =>
    group(
      mesh(
        solid(carved(rope(0.012, 0.027, 0.027, ...Array.from({ length: 19 }, (_, i): P3 => [sin((i / 18) * PI * 2) * 0.079, 0.431 + 0.008 * sin((i / 18) * PI * 4), cos((i / 18) * PI * 2) * 0.079])), (x, y, z) => 0.0028 * sin(atan2(x, z) * 34 + y * 120)), [-0.13, 0.38, -0.13], [0.13, 0.48, 0.13], 0.0056),
        kit.cloth('a'),
      ),
      ...[0, 1].map((i) =>
        live(
          mesh(
            sheet(6, 14, [0.05, 0.25], (u, v) => [0.152 + (u - 0.5) * 0.046 + i * 0.006 - v * 0.004, 0.418 - v * (0.24 - i * 0.05), 0.108 + 0.03 * min(1, v * 6) - i * 0.006 + 0.004 * sin(v * 9 + i)]),
            i ? kit.drape('a', -0.1) : kit.picture(64, 256, (pen, [a, b], w, h) => {
              pen.fillStyle = a;
              pen.fillRect(0, 0, w, h);
              pen.fillStyle = b;
              for (const y of [0.55, 0.68, 0.81]) pen.fillRect(0, h * y, w, h * 0.07);
            }, { both: true }),
          ),
          () => undefined,
        ),
      ),
    ),
  perolas: (kit) => beads(chain(0.098, 0.037), 34, (i) => sphere(i === 0 ? 0.0092 : 0.0086, kit.shiny('a'), 14, 10)),
  corrente: (kit) =>
    group(
      mesh(new TubeGeometry(chain(0.094, 0.034), 120, 0.0033, 8, true), kit.metal('a')),
      at(plate(heart(0.022), 0.009, kit.shiny('b')), 0, 0.374, 0.1265),
    ),
  corda: (kit) =>
    // The thick one of who raps.
    beads(chain(0.1, 0.036), 40, (i) => at(ring(0.0088, 0.0034, kit.metal('a'), PI * 2, 14), 0, 0, 0, i % 2 ? PI / 2 : 0, i)),
  havaiano: (kit) =>
    beads(chain(0.106, 0.03), 19, (i) => {
      const one = flower(kit, 0.025, (['a', 'b', '#fff3e4'] as const)[i % 3]!);
      const turn = (i / 19) * PI * 2 - PI;
      return at(group(at(one, 0, 0, 0, -0.55)), 0, 0, 0, 0, turn);
    }),
  lenco: (kit) =>
    group(
      mesh(
        solid(carved(rope(0.012, 0.018, 0.018, ...Array.from({ length: 19 }, (_, i): P3 => [sin((i / 18) * PI * 2) * 0.07, 0.42, cos((i / 18) * PI * 2) * 0.074])), (x, y, z) => 0.0026 * sin(atan2(x, z) * 12 + y * 220)), [-0.11, 0.38, -0.11], [0.11, 0.46, 0.115], 0.005),
        kit.printed(),
      ),
      at(bow(kit, 0.72), 0.052, 0.4, 0.112, -0.2, 0.45, -0.25),
    ),
  // Of the second of July: the three colours of Bahia, from the shoulder to the waist.
  bahia: (kit) =>
    group(
      ...(['#2f6fe0', '#ffffff', '#d1152f'] as const).map((ink, i) =>
        mesh(
          solid(
            carve(0.003, both(0.002, torso(0.0155), (x, y) => abs((x + (y - 0.207) * 0.86) * 0.758 + (i - 1) * 0.0235) - 0.0118), PANEL),
            [-0.21, -0.02, -0.15],
            [0.21, 0.44, 0.15],
            0.0062,
          ),
          kit.cloth(ink),
        ),
      ),
    ),
  laco: (kit) => {
    // Of a school uniform: a bow with long ends.
    return group(neckRibbon(kit), at(bow(kit, 0.98), 0, 0.39, 0.127));
  },
  medalha: (kit) =>
    group(
      pair((way) => {
        const ribbon = mesh(sheet(3, 8, [0.02, 0.1], (u, v) => [way * (0.066 + v * 0.05) + (u - 0.5) * 0.02, 0.417 - v * v * 0.02, 0.05 + v * 0.076]), kit.drape(way > 0 ? 'b' : 'b'));
        return ribbon;
      }),
      at(group(at(drum(0.03, 0.0065, kit.metal('a'), 0.03, 36), 0, 0, 0, PI / 2), at(plate(star(0.019), 0.004, kit.metal('a', 0.3)), 0, 0, 0.003)), 0, 0.374, 0.126),
      mesh(new TubeGeometry(chain(0.094, 0.026), 100, 0.0056, 6, true), kit.cloth('b')),
    ),
};
function neckRibbon(kit: Kit) {
  return mesh(new TubeGeometry(chain(0.09, 0.024), 100, 0.0058, 8, true), kit.cloth('a'));
}
export { FRONT, SHIRT, disc };
