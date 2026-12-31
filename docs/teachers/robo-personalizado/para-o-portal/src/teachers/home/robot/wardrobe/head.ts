import { Shape, TubeGeometry, CatmullRomCurve3, Vector3, type Object3D } from 'three';
import { drawHeart, drawStar, type Kit } from './fabric';
import {
  at,
  ball,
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
  mirror,
  outline,
  pair,
  pill,
  plate,
  ring,
  rope,
  sheet,
  solid,
  sphere,
  still,
  star,
  turned,
  type Field,
  type P3,
} from './shapes';
import { PlaneGeometry, ShapeGeometry } from 'three';

/*
 * What goes on the head. Its box is 28 × 21 × 21 cm, from y = 0 to 0.212, with the face at z = 0.11
 * and the eye at y = 0.124; the antenna leaves from its top.
 */

/** What a piece has to know of the others: with a hat on, hair ends under it. */
export type Setting = { hat: boolean };
export type Make = (kit: Kit, so: Setting) => Object3D;

const { abs, atan2, cos, max, min, PI, sin } = Math;
const EYE = 0.124;
const TOP = 0.212;
const HAT_LINE = 0.206;

/** Moves with the robot: how long it has been, how much it leans and how much it falls. */
const live = <T extends Object3D>(
  item: T,
  move: (seconds: number, sway: number, fall: number) => void,
): T => {
  item.userData.live = move;
  return item;
};

/** Hangs, and arrives a little after the head. */
const swings = (item: Object3D) => {
  const { x, z } = item.rotation;
  return live(item, (_, sway, fall) => item.rotation.set(x - fall * 0.35, 0, z + sway * 0.6));
};

/* ---- Hair ----------------------------------------------------------------------------------- */
const skull = (more: number, high = more) =>
  block(
    [0, 0.106 + (high - more) / 2, 0],
    [0.14 + more, 0.106 + (high + more) / 2, 0.107 + more],
    0.036 + more,
  );
/** Open over the face, from `line` down. */
const face = (line: number, wide = 0.112): Field =>
  block([0, line - 0.2, 0.17], [wide, 0.2, 0.115], 0.034);
/** Shorter in front than at the nape. */
const cutAt =
  (side: number, nape: number): Field =>
  (_, y, z) =>
    nape + (side - nape) * max(0, min(1, (z + 0.09) / 0.09)) - y;
const combed =
  (much = 0.0022, many = 34): Field =>
  (x, y, z) =>
    much * sin(atan2(x, z + 0.02) * many + y * 12);
const swept =
  (much = 0.0024, many = 190, lean = 60): Field =>
  (x, y, z) =>
    much * sin(x * many * 0.45 + z * many + y * lean);
/** Curls: waves that cross in directions that never meet again, so that no two are alike. */
const curly =
  (much = 0.012, many = 74): Field =>
  (x, y, z) => {
    const [a, b, c] = [
      x + 0.011 * sin(y * 47 + 1),
      y + 0.011 * sin(z * 43 + 2),
      z + 0.011 * sin(x * 51 + 3),
    ];
    return (
      -much *
      0.42 *
      (sin((a + 0.3 * b + 0.2 * c) * many) +
        sin((b - 0.4 * a + 0.5 * c) * many + 1) +
        sin((c + 0.3 * a - 0.6 * b) * many + 2) +
        0.7 * sin((0.8 * a + 0.7 * b - 0.6 * c) * many * 1.6 + 4))
    );
  };

const LOW: P3 = [-0.22, -0.03, -0.2];
const HIGH: P3 = [0.22, 0.33, 0.19];
/** The hair as one piece, cut where the hat begins. */
const wig = (
  kit: Kit,
  { hat }: Setting,
  field: Field,
  low: P3 = LOW,
  high: P3 = HIGH,
  step = 0.0062,
) =>
  mesh(
    solid(
      hat ? both(0.006, field, below(HAT_LINE + 0.004)) : field,
      low,
      hat ? [high[0], min(high[1], HAT_LINE + 0.02), high[2]] : high,
      step,
    ),
    kit.hair('a'),
  );
const shell = (thick: number, line = 0.176, side = 0.02, nape = 0.0) =>
  carve(0.012, both(0.012, skull(thick, thick * 1.3), cutAt(side, nape)), face(line));
/** A lock that goes over the forehead. */
const fringe = (much: number): Field =>
  both(0.01, skull(0.03), block([0, 0.206, 0.1], [0.13, much, 0.05], 0.02));

export const HAIR: Record<string, Make> = {
  curto: (kit, so) =>
    wig(
      kit,
      so,
      carved(
        blend(
          0.02,
          shell(0.016, 0.182, 0.13, 0.05),
          egg([0.02, 0.222, 0.03], [0.14, 0.034, 0.1]),
          pill([-0.09, 0.212, 0.112], [0.1, 0.236, 0.092], 0.02, 0.026),
        ),
        swept(),
      ),
    ),
  raspado: (kit, so) =>
    wig(kit, so, shell(0.0075, 0.19, 0.11, 0.04), LOW, HIGH, 0.0055),
  topete: (kit, so) =>
    wig(
      kit,
      so,
      carved(
        blend(
          0.022,
          shell(0.012, 0.186, 0.12, 0.05),
          rope(0.03, 0.036, 0.046, [-0.06, 0.226, -0.06], [-0.03, 0.262, 0.06], [0.0, 0.276, 0.112]),
          rope(0.03, 0.036, 0.042, [0.05, 0.226, -0.06], [0.05, 0.258, 0.05], [0.055, 0.268, 0.106]),
          rope(0.03, 0.03, 0.034, [-0.1, 0.216, -0.02], [-0.085, 0.24, 0.06], [-0.06, 0.258, 0.104]),
        ),
        swept(0.003, 170, 10),
      ),
      LOW,
      [0.22, 0.36, 0.2],
    ),
  moicano: (kit, so) => {
    const spikes = [-0.1, -0.055, -0.005, 0.045, 0.088].map((z, i) =>
      pill([0, 0.19, z], [0, 0.31 - abs(i - 2.4) * 0.018, z + (i - 2) * 0.022 + 0.012], 0.034, 0.007),
    );
    return group(
      wig(kit, so, shell(0.006, 0.19, 0.12, 0.05), LOW, HIGH, 0.0055),
      so.hat
        ? group()
        : mesh(
            solid(
              carved(blend(0.022, ...spikes), (_, y, z) => 0.0016 * sin(z * 260 + y * 60)),
              [-0.06, 0.18, -0.19],
              [0.06, 0.34, 0.2],
              0.0055,
            ),
            kit.hair('b'),
          ),
    );
  },
  espetado: (kit, so) => {
    const spikes = Array.from({ length: 19 }, (_, i): Field => {
      const x = ((i % 5) - 2) * 0.052 + (Math.floor(i / 5) % 2) * 0.02;
      const z = 0.095 - Math.floor(i / 5) * 0.062;
      return pill(
        [x * 0.9, 0.2, z * 0.9],
        [x * 1.42, 0.286 - abs(x) * 0.28, z * 1.42 + 0.012],
        0.032,
        0.005,
      );
    });
    return wig(
      kit,
      so,
      blend(0.014, shell(0.013, 0.186, 0.11, 0.03), ...spikes),
      LOW,
      [0.22, 0.34, 0.21],
    );
  },
  black: (kit, so) =>
    wig(
      kit,
      so,
      carved(
        carve(
          0.03,
          so.hat
            ? egg([0, 0.12, -0.03], [0.225, 0.15, 0.18])
            : egg([0, 0.196, -0.024], [0.242, 0.196, 0.2]),
          blend(0.02, face(0.176, 0.11), block([0, -0.05, 0.05], [0.12, 0.11, 0.3], 0.03)),
        ),
        curly(0.009, 86),
      ),
      [-0.28, -0.03, -0.26],
      [0.28, 0.43, 0.2],
      0.0072,
    ),
  cachinhos: (kit, so) =>
    wig(
      kit,
      so,
      carved(
        blend(
          0.02,
          shell(0.026, 0.178, 0.1, 0.02),
          egg([0, 0.23, 0.01], [0.16, 0.05, 0.13]),
          egg([0, 0.21, 0.1], [0.12, 0.03, 0.036]),
        ),
        curly(0.0135, 78),
      ),
      LOW,
      HIGH,
      0.0064,
    ),
  chanel: (kit, so) =>
    wig(
      kit,
      so,
      carved(
        blend(
          0.014,
          shell(0.03, 0.17, -0.03, -0.03),
          fringe(0.034),
          mirror(egg([0.152, 0.03, 0.03], [0.036, 0.07, 0.07])),
        ),
        combed(0.0024, 40),
      ),
      [-0.22, -0.06, -0.2],
      HIGH,
    ),
  franja: (kit, so) =>
    wig(
      kit,
      so,
      carved(
        blend(
          0.018,
          shell(0.022, 0.186, 0.03, 0.0),
          rope(0.02, 0.03, 0.014, [0.1, 0.222, 0.09], [0.0, 0.212, 0.122], [-0.1, 0.17, 0.12], [-0.148, 0.098, 0.1]),
          rope(0.02, 0.024, 0.012, [0.11, 0.21, 0.1], [0.05, 0.196, 0.124], [-0.03, 0.182, 0.13]),
        ),
        swept(0.0026, 150, 120),
      ),
    ),
  liso: (kit, so) =>
    group(
      wig(
        kit,
        so,
        carved(
          blend(
            0.016,
            shell(0.024, 0.178, 0.0, -0.02),
            both(0.02, skull(0.03), block([0.085, 0.2, 0.1], [0.065, 0.05, 0.06], 0.03)),
            both(0.02, skull(0.03), block([-0.085, 0.2, 0.1], [0.065, 0.05, 0.06], 0.03)),
          ),
          combed(0.0024, 38),
        ),
      ),
      mesh(
        solid(
          carved(
            blend(
              0.03,
              block([0, -0.08, -0.14], [0.15, 0.2, 0.026], 0.026),
              mirror(rope(0.03, 0.034, 0.02, [0.158, 0.1, -0.02], [0.182, -0.04, -0.02], [0.176, -0.17, 0.0])),
            ),
            (x, y) => 0.0024 * sin(x * 230 + y * 8),
          ),
          [-0.24, -0.3, -0.2],
          [0.24, 0.16, 0.05],
          0.0068,
        ),
        kit.hair('a'),
      ),
    ),
  ondulado: (kit, so) =>
    group(
      wig(
        kit,
        so,
        carved(
          blend(
            0.018,
            shell(0.028, 0.18, 0.0, -0.02),
            rope(0.03, 0.03, 0.02, [-0.05, 0.226, 0.09], [0.06, 0.216, 0.118], [0.128, 0.16, 0.114], [0.16, 0.07, 0.07]),
            rope(0.03, 0.026, 0.02, [-0.05, 0.224, 0.09], [-0.11, 0.19, 0.112], [-0.158, 0.1, 0.08]),
          ),
          swept(0.003, 120, 90),
        ),
      ),
      mesh(
        solid(
          (x, y, z) => {
            const wave = 0.02 * sin(y * 34 + abs(x) * 6);
            return (
              blend(
                0.034,
                block([0, -0.08, -0.142], [0.16, 0.2, 0.03], 0.03),
                mirror(
                  rope(0.03, 0.042, 0.018, [0.156, 0.1, 0.02], [0.186, -0.03, 0.06], [0.176, -0.12, 0.09], [0.168, -0.2, 0.08]),
                ),
              )(x + wave * (x > 0 ? 1 : -1), y, z + wave * 0.4) +
              0.003 * sin(abs(x) * 170 + y * 60)
            );
          },
          [-0.27, -0.32, -0.21],
          [0.27, 0.16, 0.15],
          0.007,
        ),
        kit.hair('a'),
      ),
    ),
  cacheado: (kit, so) =>
    wig(
      kit,
      so,
      carved(
        carve(
          0.024,
          blend(
            0.05,
            skull(0.05, so.hat ? 0.03 : 0.07),
            block([0, -0.02, -0.12], [0.18, 0.2, 0.06], 0.05),
            mirror(egg([0.19, 0.0, 0.0], [0.062, 0.17, 0.1])),
          ),
          blend(0.02, face(0.184, 0.108), block([0, -0.18, 0.1], [0.13, 0.19, 0.17], 0.03)),
        ),
        curly(0.0125, 66),
      ),
      [-0.29, -0.26, -0.24],
      [0.29, 0.33, 0.2],
      0.0074,
    ),
  rabo: (kit, so) =>
    group(
      wig(
        kit,
        so,
        carved(blend(0.02, shell(0.013, 0.188, 0.06, 0.02), egg([0, 0.206, 0.0], [0.13, 0.03, 0.11])), swept(0.0018, 30, 170)),
      ),
      swings(
        at(
          group(
            at(ring(0.03, 0.013, kit.cloth('b')), 0, 0, 0, 0.9),
            mesh(
              solid(
                carved(
                  rope(0.03, 0.026, 0.02, [0, 0, 0], [0, 0.03, -0.06], [0, -0.06, -0.12], [0, -0.19, -0.13], [0, -0.3, -0.1]),
                  (x, y, z) => -0.018 * max(0, 1 - ((y + 0.1) / 0.16) ** 2) + 0.0026 * sin(x * 260 + z * 60),
                ),
                [-0.08, -0.34, -0.2],
                [0.08, 0.07, 0.04],
                0.0062,
              ),
              kit.hair('a'),
            ),
          ),
          0,
          so.hat ? 0.13 : 0.206,
          -0.128,
        ),
      ),
    ),
  chiquinhas: (kit, so) =>
    group(
      wig(
        kit,
        so,
        carved(
          blend(0.014, shell(0.016, 0.176, 0.06, 0.02), fringe(0.026)),
          (x, y, z) => 0.0022 * sin(z * 150 + y * 80) - 0.004 * max(0, 1 - abs(x) * 160) * (z < 0.08 ? -1 : 0),
        ),
      ),
      pair((way) =>
        at(
          group(
            at(ring(0.02, 0.013, kit.cloth('b')), 0, 0, 0, 0, PI / 2, 0),
            mesh(
              solid(
                carved(
                  rope(0.03, 0.022, 0.014, [0, 0, 0], [way * 0.05, 0.02, 0], [way * 0.1, -0.05, 0], [way * 0.108, -0.15, 0.01], [way * 0.09, -0.215, 0.02]),
                  (x, y, z) => -0.02 * max(0, 1 - ((y + 0.06) / 0.13) ** 2) + 0.0026 * sin(z * 220 + x * 60),
                ),
                way > 0 ? [-0.03, -0.25, -0.07] : [-0.17, -0.25, -0.07],
                way > 0 ? [0.17, 0.06, 0.08] : [0.03, 0.06, 0.08],
                0.006,
              ),
              kit.hair('a'),
            ),
          ),
          way * 0.158,
          0.196,
          -0.05,
        ),
      ),
    ),
  coque: (kit, so) =>
    group(
      wig(
        kit,
        so,
        carved(blend(0.016, shell(0.014, 0.186, 0.05, 0.02), rope(0.02, 0.022, 0.012, [0, 0.222, 0.1], [0.08, 0.2, 0.122], [0.142, 0.13, 0.108])), swept(0.0018, 40, 150)),
      ),
      so.hat
        ? group()
        : at(
            group(
              mesh(
                solid(
                  carved(egg([0, 0.05, 0], [0.076, 0.062, 0.076]), (x, y, z) => 0.0036 * sin(atan2(x, z) * 9 + y * 90)),
                  [-0.09, -0.02, -0.09],
                  [0.09, 0.125, 0.09],
                  0.0055,
                ),
                kit.hair('a'),
              ),
              at(ring(0.046, 0.012, kit.cloth('b')), 0, 0.004, 0, PI / 2),
            ),
            0,
            0.226,
            -0.07,
            -0.12,
          ),
    ),
  coques: (kit, so) =>
    group(
      wig(kit, so, carved(blend(0.014, shell(0.016, 0.176, 0.05, 0.02), fringe(0.026)), swept(0.002, 60, 140))),
      so.hat
        ? group()
        : pair((way) =>
            at(
              group(
                mesh(
                  solid(
                    carved(ball([0, 0.036, 0], 0.052), (x, y, z) => 0.0036 * sin(atan2(x, z) * 8 + y * 110)),
                    [-0.065, -0.02, -0.065],
                    [0.065, 0.1, 0.065],
                    0.0052,
                  ),
                  kit.hair('a'),
                ),
                at(ring(0.032, 0.01, kit.cloth('b')), 0, 0.002, 0, PI / 2),
              ),
              way * 0.104,
              0.226,
              -0.03,
              0,
              0,
              -way * 0.42,
            ),
          ),
    ),
  trancas: (kit, so) =>
    group(
      wig(
        kit,
        so,
        carved(
          blend(0.014, shell(0.016, 0.184, 0.04, 0.01), mirror(rope(0.02, 0.024, 0.014, [0.02, 0.226, 0.09], [0.09, 0.2, 0.116], [0.148, 0.12, 0.09]))),
          (x, y, z) => 0.0022 * sin(z * 150 + y * 60) + 0.005 * max(0, 1 - abs(x) * 190) * (z < 0.09 ? 1 : 0),
        ),
      ),
      pair((way) => {
        const knots = Array.from({ length: 8 }, (_, i) => {
          const y = -i * 0.034;
          return egg(
            [(i % 2 ? 1 : -1) * 0.0085, y, 0.02 + 0.006 * i - 0.0005 * i * i],
            [0.027 - i * 0.0012, 0.023, 0.024 - i * 0.001],
          );
        });
        return at(
          group(
            mesh(
              solid(
                carved(blend(0.006, ...knots), (x, y) => 0.0014 * sin(x * 300 + y * 200 * way)),
                [-0.05, -0.29, -0.02],
                [0.05, 0.04, 0.09],
                0.0048,
              ),
              kit.hair('a'),
            ),
            at(ring(0.013, 0.0085, kit.cloth('b')), 0, -0.262, 0.034, PI / 2),
            at(
              mesh(solid(pill([0, 0, 0], [0, -0.034, 0.004], 0.012, 0.018), [-0.03, -0.06, -0.03], [0.03, 0.02, 0.03], 0.0045), kit.hair('a')),
              0,
              -0.274,
              0.034,
            ),
          ),
          way * 0.17,
          0.068,
          0.05,
          0,
          0,
          way * 0.05,
        );
      }),
    ),
  dreads: (kit, so) => {
    const hang = Array.from({ length: 11 }, (_, i): Field => {
      const turn = -2.0 + (i / 10) * 4;
      const [s, c] = [sin(turn), -cos(turn)];
      const end = i % 2 ? -0.1 : -0.15;
      return rope(
        0.01,
        0.02,
        0.015,
        [s * 0.15, 0.17, c * 0.12],
        [s * 0.178, 0.06, c * 0.15 - 0.004],
        [s * 0.176, end, c * 0.155],
      );
    });
    return wig(
      kit,
      so,
      carved(blend(0.007, shell(0.02, 0.182, 0.08, 0.02), ...hang), (_, y, z) => 0.003 * sin(y * 190 + z * 60)),
      [-0.24, -0.2, -0.22],
      HIGH,
      0.0062,
    );
  },
};

/* ---- Beards --------------------------------------------------------------------------------- */
const mouthOut = block([0, 0.04, 0.14], [0.054, 0.0165, 0.06], 0.008);
const beard = (kit: Kit, field: Field, low: P3 = [-0.18, -0.09, -0.05], high: P3 = [0.18, 0.09, 0.17]) =>
  mesh(solid(field, low, high, 0.0048), kit.hair('a'));
const moustache = (...points: readonly P3[]) => mirror(rope(0.008, 0.0095, 0.004, ...points));
export const BEARDS: Record<string, Make> = {
  bigode: (kit) =>
    beard(kit, carved(moustache([0.004, 0.0615, 0.12], [0.032, 0.0625, 0.124], [0.062, 0.05, 0.12]), (x) => 0.0007 * sin(x * 700))),
  curvado: (kit) =>
    beard(kit, moustache([0.004, 0.06, 0.12], [0.034, 0.063, 0.124], [0.066, 0.053, 0.12], [0.088, 0.062, 0.117], [0.086, 0.078, 0.116])),
  escovao: (kit) =>
    beard(
      kit,
      carved(
        both(0.006, blend(0.012, mirror(egg([0.028, 0.06, 0.119], [0.042, 0.013, 0.013]))), below(0.072)),
        (x) => 0.0015 * sin(x * 460),
      ),
    ),
  cavanhaque: (kit) =>
    group(
      beard(kit, moustache([0.004, 0.0605, 0.12], [0.032, 0.061, 0.123], [0.058, 0.046, 0.12])),
      beard(kit, carved(egg([0, 0.004, 0.117], [0.036, 0.024, 0.018]), (x, y) => 0.0014 * sin(x * 420 + y * 80))),
    ),
  curta: (kit) =>
    beard(
      kit,
      carve(
        0.006,
        both(0.01, skull(0.0115), (x, y, z) => max(y - 0.044 - 1.3 * max(0, abs(x) - 0.082), 0.0 - z)),
        blend(0.006, mouthOut, egg([0, EYE + 0.006, 0.12], [0.1, 0.066, 0.05])),
      ),
    ),
  cheia: (kit) =>
    beard(
      kit,
      carved(
        carve(
          0.008,
          blend(
            0.024,
            both(0.01, skull(0.016), (x, y, z) => max(y - 0.056 - abs(x) * 0.5, -0.01 - z)),
            egg([0, -0.016, 0.066], [0.112, 0.056, 0.058]),
          ),
          blend(0.006, mouthOut, egg([0, EYE + 0.006, 0.13], [0.092, 0.062, 0.06])),
        ),
        (x, y) => 0.0026 * sin(x * 240 + sin(y * 60) * 1.6),
      ),
    ),
  comprida: (kit) =>
    beard(
      kit,
      carved(
        carve(
          0.008,
          blend(
            0.03,
            both(0.01, skull(0.018), (x, y, z) => max(y - 0.056 - abs(x) * 0.5, -0.01 - z)),
            pill([0, 0.0, 0.086], [0, -0.13, 0.142], 0.088, 0.022),
          ),
          blend(0.006, mouthOut, egg([0, EYE + 0.006, 0.13], [0.092, 0.062, 0.06])),
        ),
        (x, y) => 0.003 * sin(x * 210 + sin(y * 50) * 1.8),
      ),
      [-0.18, -0.19, -0.05],
      [0.18, 0.09, 0.2],
    ),
};

/* ---- Hats ----------------------------------------------------------------------------------- */
/** On the head, which is wider than deep. */
const worn = (item: Object3D, deep = 0.84, y = HAT_LINE) => {
  item.scale.z = deep;
  return at(item, 0, y, 0);
};
/** A brim round the head: how far out and how high, for each side. */
const brim = (
  kit: Kit,
  out: (turn: number) => number,
  up: (turn: number, v: number) => number,
  inner = 0.158,
  ink: 'a' | 'b' = 'a',
) =>
  mesh(
    sheet(72, 6, [1.1, 0.1], (u, v) => {
      const turn = u * PI * 2;
      const r = inner + v * out(turn);
      return [sin(turn) * r, up(turn, v), cos(turn) * r];
    }),
    kit.drape(ink),
  );
const dome = (tall: number, wide = 0.164, deep = 0.139): Field =>
  both(0.012, egg([0, HAT_LINE - 0.01, -0.002], [wide, tall, deep]), (_, y) => HAT_LINE - 0.008 - y);
const peak = (kit: Kit, back = false) => {
  const way = back ? -1 : 1;
  return mesh(
    solid(
      (x, y, z) => {
        const f = z * way;
        const level = HAT_LINE + 0.006 - 2.0 * x * x - 0.16 * (f - 0.11);
        const round = Math.sqrt((x / 0.122) ** 2 + ((f - 0.1) / 0.13) ** 2) - 1;
        return max(abs(y - level) - 0.0042, round * 0.1, 0.075 - f) * 0.9;
      },
      [-0.14, 0.14, back ? -0.25 : 0.06],
      [0.14, 0.24, back ? -0.06 : 0.25],
      0.0048,
    ),
    kit.cloth('b'),
  );
};
const capSeams: Field = (x, _, z) => 0.0022 * max(0, 1 - abs(sin(atan2(x, z) * 3)) * 9);
const capOf = (kit: Kit, back: boolean) =>
  group(
    mesh(solid(carved(dome(0.108), capSeams), [-0.19, 0.18, -0.17], [0.19, 0.33, 0.17], 0.0058), kit.cloth('a')),
    peak(kit, back),
    at(sphere(0.011, kit.cloth('b'), 14, 10), 0, HAT_LINE + 0.098, 0),
  );
const bow = (kit: Kit, size: number, ink: 'a' | 'b' = 'a', hasEnds = true) => {
  const wing = solid(
    carved(
      blend(0.02, egg([0.055, 0.006, 0], [0.05, 0.036, 0.018]), egg([0.03, 0, 0], [0.036, 0.018, 0.016])),
      (x, y) => 0.0016 * sin(atan2(y, x) * 14),
    ),
    [-0.005, -0.05, -0.03],
    [0.115, 0.055, 0.03],
    0.0036,
  );
  const tail = solid(
    both(0.004, pill([0.006, 0, -0.004], [0.044, -0.076, 0.004], 0.008, 0.02), (_, __, z) => abs(z) - 0.005),
    [-0.01, -0.105, -0.012],
    [0.075, 0.02, 0.014],
    0.0036,
  );
  const cloth = kit.cloth(ink);
  const one = group(
    ...[1, -1].map((way) => {
      const half = group(mesh(wing, cloth), ...(hasEnds ? [mesh(tail, cloth)] : []));
      half.rotation.y = way > 0 ? 0 : PI;
      return half;
    }),
    mesh(solid(egg([0, 0, 0], [0.016, 0.02, 0.018]), [-0.03, -0.03, -0.03], [0.03, 0.03, 0.03], 0.0034), kit.cloth(ink, -0.12)),
  );
  one.scale.setScalar(size);
  return one;
};
export { bow };
const flower = (kit: Kit, r: number, ink: 'a' | 'b' | `#${string}`, middle: 'a' | 'b' | `#${string}` = '#ffd34d') => {
  const petals = Array.from({ length: 6 }, (_, i) => {
    const turn = (i / 6) * PI * 2;
    const petal = at(sphere(r * 0.46, kit.plain(ink), 12, 8), sin(turn) * r * 0.56, cos(turn) * r * 0.56, 0, 0, 0, -turn);
    petal.scale.set(0.82, 1.15, 0.36);
    return petal;
  });
  const heartOf = at(sphere(r * 0.3, kit.plain(middle), 12, 8), 0, 0, r * 0.12);
  heartOf.scale.z = 0.7;
  return group(...petals, heartOf);
};
export { flower };
const gem = (kit: Kit, ink: 'a' | 'b' | `#${string}`, r: number) => {
  const stone = sphere(r, kit.shiny(ink), 8, 6);
  return stone;
};

/** A long soft cap that falls to one side. */
const CAP_END: P3 = [0.182, HAT_LINE + 0.036, 0.03];
const softCap = (kit: Kit, ink: 'a' | 'b') =>
  mesh(
    solid(
      both(
        0.008,
        blend(
          0.05,
          egg([0, HAT_LINE + 0.004, 0], [0.156, 0.098, 0.132]),
          rope(0.03, 0.082, 0.026, [0.0, HAT_LINE + 0.056, 0], [0.056, HAT_LINE + 0.13, 0.0], [0.13, HAT_LINE + 0.12, 0.014], CAP_END),
        ),
        (_, y) => HAT_LINE - 0.014 - y,
      ),
      [-0.18, 0.17, -0.16],
      [0.24, 0.42, 0.17],
      0.006,
    ),
    kit.cloth(ink),
  );
const ballAt = (r: number): Field => (x, y, z) => Math.hypot(x, y, z) - r;
export const HATS: Record<string, { make: Make; lift: number }> = {
  bone: { lift: 0.085, make: (kit) => capOf(kit, false) },
  'bone-tras': { lift: 0.085, make: (kit) => capOf(kit, true) },
  gorro: {
    lift: 0.4,
    make: (kit) =>
      group(
        mesh(
          solid(
            carved(egg([0, HAT_LINE - 0.02, -0.004], [0.166, 0.135, 0.142]), (x, _, z) => 0.0032 * sin(atan2(x, z) * 30)),
            [-0.19, 0.18, -0.17],
            [0.19, 0.335, 0.17],
            0.0055,
          ),
          kit.cloth('a'),
        ),
        worn(
          mesh(
            solid(
              carved(both(0.008, block([0, 0, 0], [0.176, 0.026, 0.176], 0.012), (x, _, z) => Math.hypot(x, z) - 0.174), (x, _, z) => 0.0034 * sin(atan2(x, z) * 30)),
              [-0.2, -0.04, -0.2],
              [0.2, 0.04, 0.2],
              0.0056,
            ),
            kit.cloth('b'),
          ),
          0.86,
          0.206,
        ),
        mesh(
          solid(carved(ball([0, 0.332, -0.004], 0.036), curly(0.006, 170)), [-0.06, 0.28, -0.06], [0.06, 0.39, 0.06], 0.0044),
          kit.cloth('b'),
        ),
      ),
  },
  palha: {
    lift: 0.1,
    make: (kit) =>
      group(
        worn(
          group(
            turned([[0.158, 0], [0.152, 0.05], [0.13, 0.09], [0.08, 0.104], [0, 0.106]], kit.drape('a')),
            brim(kit, () => 0.115, (turn, v) => 0.006 * sin(turn * 5) * v - 0.012 * v),
            at(drum(0.161, 0.026, kit.cloth('b'), 0.158), 0, 0.016, 0),
            ...Array.from({ length: 7 }, (_, i) => {
              const thread = ring(0.158 + i * 0.0165, 0.0016, kit.plain('a', -0.16), PI * 2, 56);
              return at(thread, 0, 0.0025 - i * 0.0016, 0, PI / 2);
            }),
          ),
        ),
      ),
  },
  panama: {
    lift: 0.1,
    make: (kit) =>
      group(
        mesh(
          solid(
            carve(
              0.03,
              both(0.014, egg([0, HAT_LINE + 0.01, -0.004], [0.158, 0.13, 0.132]), block([0, HAT_LINE + 0.05, 0], [0.2, 0.057, 0.2], 0.012)),
              blend(0.02, egg([0, HAT_LINE + 0.128, -0.01], [0.022, 0.026, 0.1]), mirror(egg([0.1, HAT_LINE + 0.1, 0.12], [0.05, 0.05, 0.03]))),
            ),
            [-0.18, 0.18, -0.16],
            [0.18, 0.34, 0.16],
            0.0055,
          ),
          kit.cloth('a'),
        ),
        worn(
          group(
            brim(kit, () => 0.068, (turn, v) => v * v * 0.02 * (cos(turn) < 0 ? 1 + abs(cos(turn)) : 0.4 - cos(turn) * 0.9)),
            at(drum(0.162, 0.03, kit.cloth('b'), 0.16), 0, 0.02, 0),
          ),
        ),
      ),
  },
  vaqueiro: {
    lift: 0.12,
    make: (kit) =>
      group(
        mesh(
          solid(
            carve(
              0.03,
              both(0.016, egg([0, HAT_LINE + 0.02, -0.004], [0.158, 0.14, 0.132]), block([0, HAT_LINE + 0.058, 0], [0.2, 0.066, 0.2], 0.014)),
              blend(0.03, egg([0, HAT_LINE + 0.146, 0], [0.032, 0.036, 0.13]), mirror(egg([0.12, HAT_LINE + 0.12, 0.13], [0.06, 0.06, 0.036]))),
            ),
            [-0.18, 0.18, -0.16],
            [0.18, 0.36, 0.16],
            0.0055,
          ),
          kit.leather('a'),
        ),
        worn(
          group(
            brim(
              kit,
              (turn) => 0.1 + 0.02 * abs(cos(turn)),
              (turn, v) => v * v * (0.085 * sin(turn) ** 2 - 0.03 * cos(turn) ** 2),
            ),
            at(drum(0.162, 0.018, kit.leather('b'), 0.16), 0, 0.014, 0),
          ),
        ),
        at(plate(star(0.02), 0.006, kit.metal('#f0c14d')), 0, HAT_LINE + 0.02, 0.137),
      ),
  },
  sertanejo: {
    // The leather hat of the northeast, its brim folded up in front.
    lift: 0.14,
    make: (kit) => {
      const high = (turn: number) => abs(cos(turn)) ** 1.4;
      return group(
        mesh(solid(dome(0.108, 0.158, 0.132), [-0.18, 0.18, -0.16], [0.18, 0.33, 0.16], 0.0058), kit.leather('a')),
        worn(
          group(
            brim(kit, (turn) => 0.014 + 0.05 * high(turn), (turn, v) => v * (0.018 + 0.128 * high(turn)), 0.162),
            ...[-2, -1, 0, 1, 2].map((i) => {
              const turn = i * 0.36;
              const tall = 0.018 + 0.128 * high(turn);
              const badge = i % 2 ? plate(disc(0.0105), 0.005, kit.metal('#f0c14d')) : plate(star(i ? 0.017 : 0.026), 0.005, i ? kit.leather('b') : kit.metal('#f0c14d'));
              const r = 0.162 + 0.55 * (0.014 + 0.05 * high(turn)) + 0.007;
              return at(badge, sin(turn) * r, tall * 0.56, cos(turn) * r, -0.34, turn);
            }),
            mesh(
              sheet(64, 1, [1, 0.01], (u, v) => {
                const turn = u * PI * 2;
                const r = 0.1625 + 0.93 * (0.014 + 0.05 * high(turn)) + v * 0.004 + 0.003;
                return [sin(turn) * r, (0.018 + 0.128 * high(turn)) * (0.87 + v * 0.045), cos(turn) * r];
              }),
              kit.drape('b'),
            ),
          ),
        ),
      );
    },
  },
  boina: {
    lift: 0.05,
    make: (kit) =>
      group(
        mesh(
          solid(
            egg([0.022, HAT_LINE + 0.024, -0.012], [0.198, 0.044, 0.168]),
            [-0.21, 0.16, -0.2],
            [0.24, 0.29, 0.18],
            0.006,
          ),
          kit.cloth('a'),
        ),
        at(drum(0.005, 0.024, kit.cloth('a'), 0.004, 10), 0.02, HAT_LINE + 0.076, -0.012),
        worn(drum(0.162, 0.024, kit.cloth('b'), 0.166), 0.85, HAT_LINE + 0.004),
      ),
  },
  formatura: {
    lift: 0.045,
    make: (kit) => {
      const cord = new CatmullRomCurve3([new Vector3(0, 0.063, 0), new Vector3(0.1, 0.061, 0.07), new Vector3(0.158, 0.052, 0.118), new Vector3(0.166, -0.008, 0.124)]);
      return worn(
        group(
          at(drum(0.16, 0.05, kit.cloth('a'), 0.158), 0, 0.02, 0),
          at(mesh(solid(block([0, 0, 0], [0.19, 0.0065, 0.19], 0.004), [-0.2, -0.02, -0.2], [0.2, 0.02, 0.2], 0.007), kit.cloth('a')), 0, 0.052, 0, 0, PI / 4),
          at(drum(0.013, 0.01, kit.plain('b')), 0, 0.062, 0),
          mesh(new TubeGeometry(cord, 24, 0.0032, 6), kit.plain('b')),
          at(drum(0.013, 0.05, kit.plain('b'), 0.006, 14), 0.166, -0.036, 0.124),
        ),
        0.92,
      );
    },
  },
  coroa: {
    lift: 0.0,
    make: (kit) => {
      const gold = kit.metal('a');
      return worn(
        group(
          mesh(
            sheet(90, 5, [1, 0.1], (u, v) => {
              const turn = u * PI * 2;
              const tip = 1 - abs(((u * 9) % 1) * 2 - 1);
              const y = v * (0.045 + 0.052 * tip);
              const r = 0.156 + v * 0.02;
              return [sin(turn) * r, y, cos(turn) * r];
            }),
            Object.assign(kit.metal('a', 0.04), { side: 2 }),
          ),
          at(ring(0.157, 0.0085, gold, PI * 2, 60), 0, 0.004, 0, PI / 2),
          ...Array.from({ length: 9 }, (_, i) => {
            const turn = ((i + 0.5) / 9) * PI * 2;
            return at(sphere(0.0095, gold, 12, 8), sin(turn) * 0.177, 0.101, cos(turn) * 0.177);
          }),
          ...Array.from({ length: 9 }, (_, i) => {
            const turn = (i / 9) * PI * 2;
            return at(gem(kit, 'b', i % 2 ? 0.009 : 0.013), sin(turn) * 0.166, 0.026, cos(turn) * 0.166);
          }),
        ),
      );
    },
  },
  tiara: {
    lift: 0.0,
    make: (kit) => {
      const silver = kit.metal('a');
      return group(
        at(ring(0.157, 0.0055, silver, PI), 0, 0.1, 0.05),
        ...[-3, -2, -1, 0, 1, 2, 3].map((i) => {
          const tall = 0.05 - abs(i) * 0.011;
          return group(
            at(drum(0.0036, tall, silver, 0.0028, 10), i * 0.03, HAT_LINE + 0.026 + tall / 2, 0.056),
            at(gem(kit, 'b', i ? 0.0095 : 0.0145), i * 0.03, HAT_LINE + 0.034 + tall, 0.057),
          );
        }),
        mesh(
          new TubeGeometry(
            new CatmullRomCurve3([-0.11, -0.06, 0, 0.06, 0.11].map((x) => new Vector3(x, HAT_LINE + 0.028 - x * x * 1.1, 0.056))),
            30,
            0.0055,
            8,
          ),
          silver,
        ),
      );
    },
  },
  flores: {
    lift: 0.0,
    make: (kit) =>
      worn(
        still(
          at(ring(0.162, 0.008, kit.plain('#3f8f4f'), PI * 2, 60), 0, 0, 0, PI / 2),
          ...Array.from({ length: 15 }, (_, i) => {
            const turn = (i / 15) * PI * 2;
            const ink = (['a', 'b', '#fff6ea'] as const)[i % 3]!;
            const one = flower(kit, i % 2 ? 0.026 : 0.034, ink, ink === '#fff6ea' ? '#f2b632' : '#ffe58a');
            return at(one, sin(turn) * 0.168, 0.01 + (i % 2) * 0.006, cos(turn) * 0.168, -0.5, turn);
          }),
          ...Array.from({ length: 15 }, (_, i) => {
            const turn = ((i + 0.5) / 15) * PI * 2;
            const leaf = sphere(0.016, kit.plain('#4da35e'), 10, 6);
            leaf.scale.set(0.5, 1.3, 0.25);
            return at(leaf, sin(turn) * 0.172, i % 2 ? 0.026 : -0.012, cos(turn) * 0.172, 0, turn, i);
          }),
        ),
        0.84,
        HAT_LINE + 0.002,
      ),
  },
  laco: { lift: 0.0, make: (kit) => at(bow(kit, 1.5), 0, TOP + 0.034, 0.055, -0.16) },
  lacinho: { lift: 0.0, make: (kit) => at(bow(kit, 0.86), 0.112, TOP - 0.004, 0.09, -0.3, 0.32, -0.5) },
  faixa: {
    lift: 0.0,
    make: (kit) =>
      group(
        mesh(
          solid(
            both(0.006, skull(0.031), block([0, 0.1, 0.03], [0.3, 0.3, 0.026], 0.008), (_, y) => 0.06 - y),
            [-0.19, 0.04, -0.01],
            [0.19, 0.26, 0.07],
            0.0052,
          ),
          kit.cloth('a'),
        ),
        at(bow(kit, 0.95), 0.07, TOP + 0.044, 0.04, -0.1, 0, -0.3),
      ),
  },
  testeira: {
    // For sport.
    lift: 0.0,
    make: (kit) =>
      group(
        mesh(
          solid(both(0.006, skull(0.03), block([0, 0.192, 0], [0.3, 0.017, 0.3], 0.008)), [-0.19, 0.16, -0.16], [0.19, 0.22, 0.16], 0.005),
          kit.cloth('a'),
        ),
        mesh(
          solid(both(0.002, skull(0.0325), block([0, 0.192, 0], [0.3, 0.005, 0.3], 0.002)), [-0.19, 0.18, -0.16], [0.19, 0.205, 0.16], 0.004),
          kit.cloth('b'),
        ),
      ),
  },
  bandana: {
    lift: 0.02,
    make: (kit) => {
      const cloth = kit.printed(true);
      return group(
        mesh(
          solid(both(0.012, skull(0.03, 0.026), (_, y, z) => 0.172 - z * 0.12 - y), [-0.19, 0.13, -0.16], [0.19, 0.26, 0.16], 0.0055),
          cloth,
        ),
        at(mesh(solid(egg([0, 0, 0], [0.026, 0.02, 0.02]), [-0.04, -0.03, -0.03], [0.04, 0.03, 0.03], 0.0045), kit.cloth('a')), 0.0, 0.176, -0.146),
        ...[1, -1].map((way) =>
          at(
            mesh(sheet(4, 8, [0.05, 0.1], (u, v) => [(u - 0.5) * (0.02 + v * 0.05) + way * v * 0.04, -v * 0.1, -0.02 * sin(v * 3)]), cloth),
            0,
            0.172,
            -0.15,
          ),
        ),
      );
    },
  },
  turbante: {
    lift: 0.5,
    make: (kit) =>
      group(
        mesh(
          solid(
            carved(
              blend(
                0.02,
                both(0.012, skull(0.034, 0.05), (_, y, z) => 0.162 - z * 0.06 - y),
                egg([0, HAT_LINE + 0.06, -0.03], [0.14, 0.085, 0.12]),
              ),
              (x, y, z) => 0.0055 * sin((y + abs(x) * 0.62) * 150 + z * 26),
            ),
            [-0.2, 0.13, -0.18],
            [0.2, 0.37, 0.16],
            0.0056,
          ),
          kit.printed(),
        ),
        mesh(
          solid(
            carved(
              blend(0.012, egg([0, HAT_LINE + 0.042, 0.118], [0.05, 0.036, 0.036]), mirror(pill([0.02, HAT_LINE + 0.03, 0.13], [0.09, HAT_LINE + 0.0, 0.118], 0.022, 0.018))),
              (x, y) => 0.003 * sin(atan2(y - HAT_LINE - 0.04, x) * 10),
            ),
            [-0.13, 0.15, 0.06],
            [0.13, 0.31, 0.18],
            0.005,
          ),
          kit.cloth('b'),
        ),
      ),
  },
  sol: {
    // Wide, for the beach.
    lift: 0.09,
    make: (kit) =>
      worn(
        group(
          turned([[0.158, 0], [0.156, 0.04], [0.14, 0.08], [0.09, 0.1], [0, 0.104]], kit.drape('a')),
          brim(kit, () => 0.165, (turn, v) => v * (-0.02 + 0.03 * sin(turn * 3 + 0.6) * v)),
          at(drum(0.162, 0.03, kit.cloth('b'), 0.159), 0, 0.018, 0),
          at(bow(kit, 0.7, 'b'), 0.12, 0.024, 0.115, 0, 0.8),
        ),
        0.9,
      ),
  },
  cartola: {
    lift: 0.17,
    make: (kit) =>
      worn(
        group(
          turned([[0.152, 0], [0.144, 0.08], [0.15, 0.17], [0.158, 0.184], [0.15, 0.19], [0, 0.19]], kit.cloth('a')),
          brim(kit, () => 0.07, (turn, v) => v * v * 0.026 * sin(turn) ** 2, 0.15),
          at(drum(0.1535, 0.036, kit.shiny('b'), 0.15), 0, 0.022, 0),
        ),
      ),
  },
  chef: {
    lift: 0.5,
    make: (kit) =>
      group(
        worn(drum(0.158, 0.07, kit.cloth('a'), 0.162), 0.85, HAT_LINE + 0.028),
        mesh(
          solid(
            carved(egg([0, HAT_LINE + 0.12, -0.004], [0.205, 0.082, 0.175]), (x, _, z) => 0.009 * sin(atan2(x, z) * 9)),
            [-0.24, 0.22, -0.21],
            [0.24, 0.43, 0.21],
            0.0068,
          ),
          kit.cloth('a'),
        ),
        worn(drum(0.161, 0.012, kit.cloth('b'), 0.161), 0.85, HAT_LINE + 0.002),
      ),
  },
  capacete: {
    lift: 0.1,
    make: (kit) =>
      group(
        mesh(
          solid(
            blend(
              0.014,
              dome(0.12, 0.17, 0.145),
              both(0.006, egg([0, HAT_LINE, -0.002], [0.176, 0.128, 0.151]), (x) => abs(x) - 0.018, (_, y) => HAT_LINE - y),
              both(0.004, egg([0, HAT_LINE - 0.004, 0.012], [0.19, 0.013, 0.176]), (_, y) => HAT_LINE - 0.01 - y),
            ),
            [-0.21, 0.18, -0.19],
            [0.21, 0.345, 0.21],
            0.0056,
          ),
          kit.shiny('a'),
        ),
        at(plate(disc(0.024), 0.006, kit.shiny('b')), 0, HAT_LINE + 0.05, 0.134, -0.42),
      ),
  },
  viseira: {
    lift: 0.0,
    make: (kit) =>
      group(
        mesh(
          solid(both(0.006, skull(0.028), block([0, 0.204, 0], [0.3, 0.014, 0.3], 0.006)), [-0.19, 0.17, -0.16], [0.19, 0.24, 0.16], 0.005),
          kit.cloth('a'),
        ),
        peak(kit),
      ),
  },
  fone: {
    lift: 0.0,
    make: (kit) =>
      group(
        at(
          mesh(
            new TubeGeometry(
              new CatmullRomCurve3(
                Array.from({ length: 13 }, (_, i) => {
                  const turn = (i / 12) * PI;
                  const square = 0.55;
                  const [c, s] = [cos(turn), sin(turn)];
                  return new Vector3(Math.sign(c) * abs(c) ** square * 0.172, 0.108 + s ** square * 0.13, 0);
                }),
              ),
              60,
              0.0105,
              12,
            ),
            kit.shiny('a'),
          ),
          0,
          0,
          0,
        ),
        pair((way) =>
          group(
            at(mesh(solid(block([0, 0, 0], [0.022, 0.05, 0.046], 0.02), [-0.03, -0.06, -0.06], [0.03, 0.06, 0.06], 0.005), kit.shiny('a')), way * 0.184, 0.108, 0),
            at(mesh(solid(block([0, 0, 0], [0.016, 0.046, 0.042], 0.015), [-0.03, -0.06, -0.06], [0.03, 0.06, 0.06], 0.005), kit.plain('#23242c')), way * 0.158, 0.108, 0),
            at(ring(0.026, 0.0045, kit.glow('b', 0.9)), way * 0.206, 0.108, 0, 0, PI / 2),
          ),
        ),
      ),
  },
  gato: {
    lift: 0.0,
    make: (kit) => {
      const ear = solid(
        both(0.01, pill([0, 0, 0], [0.008, 0.078, 0], 0.048, 0.007), (_, y) => -0.01 - y, (_, __, z) => abs(z) - 0.022),
        [-0.065, -0.02, -0.04],
        [0.065, 0.1, 0.04],
        0.0045,
      );
      const inner = outline([[-0.027, 0.008], [0.029, 0.008], [0.01, 0.062]]);
      return group(
        at(ring(0.158, 0.0065, kit.plain('a', -0.3), PI), 0, 0.094, 0.0),
        pair((way) => {
          const one = group(mesh(ear, kit.cloth('a')), at(plate(inner, 0.004, kit.cloth('b')), 0, 0, 0.0195));
          one.scale.x = way;
          return at(one, way * 0.096, HAT_LINE + 0.022, 0.0, -0.06, 0, -way * 0.24);
        }),
      );
    },
  },
  coelho: {
    lift: 0.0,
    make: (kit) =>
      group(
        at(ring(0.158, 0.0065, kit.plain('a', -0.12), PI), 0, 0.094, 0),
        ...[1, -1].map((way) => {
          const ear = group(
            mesh(solid(egg([0, 0.1, 0], [0.036, 0.112, 0.017]), [-0.05, -0.03, -0.03], [0.05, 0.23, 0.03], 0.0055), kit.cloth('a')),
            at(mesh(solid(egg([0, 0.1, 0.01], [0.02, 0.088, 0.012]), [-0.03, 0, -0.01], [0.03, 0.2, 0.03], 0.005), kit.cloth('b')), 0, 0, 0),
          );
          return live(at(ear, way * 0.064, HAT_LINE + 0.026, 0, -0.05, 0, -way * 0.16), (_, sway, fall) => {
            ear.rotation.z = -way * 0.16 + sway * 0.7;
            ear.rotation.x = -0.05 - fall * 0.7;
          });
        }),
      ),
  },
  /* Of the dates of the year only (dates.ts): they are not among what is chosen. */
  natal: {
    lift: 0.5,
    make: (kit) =>
      group(
        softCap(kit, 'a'),
        at(ring(0.152, 0.021, kit.cloth('b'), PI * 2, 48), 0, HAT_LINE - 0.002, 0, PI / 2),
        at(mesh(solid(carved(ballAt(0.036), curly(0.006, 130)), [-0.05, -0.05, -0.05], [0.05, 0.05, 0.05], 0.0048), kit.cloth('b')), ...CAP_END),
      ),
  },
  saci: { lift: 0.5, make: (kit) => softCap(kit, 'a') },
  quepe: {
    lift: 0.1,
    make: (kit) =>
      worn(
        group(
          at(drum(0.151, 0.044, kit.cloth('b'), 0.153), 0, 0.02, 0),
          mesh(solid(egg([0, 0.068, 0.006], [0.196, 0.034, 0.196]), [-0.21, 0.02, -0.2], [0.21, 0.12, 0.22], 0.0062), kit.cloth('a')),
          at(ring(0.153, 0.0036, kit.metal('#e8c06a'), PI * 2, 60), 0, 0.042, 0, PI / 2),
          at(mesh(solid((x, y, z) => max(abs(y + 1.6 * x * x + 0.34 * (z - 0.13)) - 0.0042, Math.hypot(x / 0.13, (z - 0.13) / 0.085) * 0.09 - 0.09, 0.13 - z), [-0.14, -0.06, 0.12], [0.14, 0.03, 0.23], 0.0048), kit.shiny('#17181f')), 0, 0.006, 0),
          at(plate(star(0.024), 0.006, kit.metal('#e8c06a')), 0, 0.024, 0.158),
        ),
      ),
  },
  aureola: {
    lift: 0.0,
    make: (kit) => {
      const halo = at(ring(0.088, 0.0085, kit.glow('a', 1.1), PI * 2, 48), 0, HAT_LINE + 0.15, 0, PI / 2 - 0.4);
      return live(group(halo), (seconds) => {
        halo.position.y = HAT_LINE + 0.15 + 0.008 * sin(seconds * 2.2);
      });
    },
  },
  festa: {
    lift: 0.5,
    make: (kit) =>
      at(
        group(
          at(mesh(sheet(48, 8, [0.4, 0.2], (u, v) => [sin(u * PI * 2) * v * 0.082, 0.19 * (1 - v), cos(u * PI * 2) * v * 0.082]), kit.printed(true)), 0, 0, 0),
          at(ring(0.082, 0.009, kit.cloth('b'), PI * 2, 48), 0, 0.002, 0, PI / 2),
          at(mesh(solid(carved(ball([0, 0, 0], 0.026), curly(0.006, 210)), [-0.045, -0.045, -0.045], [0.045, 0.045, 0.045], 0.004), kit.cloth('b')), 0, 0.196, 0),
        ),
        0.0,
        TOP + 0.004,
        0.0,
      ),
  },
};

/* ---- Glasses: one lens, for its one eye -------------------------------------------------------- */
const LENSES: Record<string, () => Shape> = {
  redondo: () => disc(0.062),
  quadrado: () => {
    const [w, h, r] = [0.072, 0.056, 0.02];
    const shape = new Shape();
    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, -h + r);
    shape.lineTo(w, h - r);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);
    return shape;
  },
  gatinho: () =>
    outline([[-0.1, 0.062], [-0.05, 0.053], [0, 0.057], [0.05, 0.053], [0.1, 0.062], [0.082, 0.004], [0.044, -0.05], [0, -0.06], [-0.044, -0.05], [-0.082, 0.004]], true),
  coracao: () => heart(0.076),
  estrela: () => star(0.106, 0.064),
  hexagono: () => outline(Array.from({ length: 6 }, (_, i) => [cos((i * PI) / 3) * 0.074, sin((i * PI) / 3) * 0.07] as const)),
  aviador: () => outline([[-0.074, 0.046], [0, 0.056], [0.074, 0.046], [0.078, 0.0], [0.048, -0.048], [0, -0.062], [-0.048, -0.048], [-0.078, 0.0]], true),
  flor: () =>
    outline(
      Array.from({ length: 60 }, (_, i) => {
        const turn = (i / 60) * PI * 2;
        const r = 0.072 + 0.013 * cos(turn * 6);
        return [sin(turn) * r, cos(turn) * r] as const;
      }),
    ),
};
/** The frame of a lens, the lens and the arms to the ears. */
const glassesOf = (kit: Kit, shape: Shape, { dark = false, thick = 0.0062, metal = false } = {}) => {
  const points = shape.getSpacedPoints(90).slice(0, -1);
  const wide = max(...points.map(({ x }) => x));
  const frame = metal ? kit.metal('a') : kit.shiny('a');
  const curve = new CatmullRomCurve3(
    points.map(({ x, y }) => new Vector3(x, y, 0)),
    true,
    'catmullrom',
    0.2,
  );
  const lens = mesh(new ShapeGeometry(shape, 24), kit.glass('b', dark ? 0.72 : 0.16));
  lens.renderOrder = 2;
  const arms = pair((way) =>
    mesh(
      new TubeGeometry(
        new CatmullRomCurve3(
          [
            new Vector3(way * (wide - 0.002), 0.018, 0),
            new Vector3(way * 0.128, 0.02, -0.003),
            new Vector3(way * 0.15, 0.018, -0.022),
            new Vector3(way * 0.156, 0.012, -0.09),
            new Vector3(way * 0.158, -0.004, -0.13),
          ],
          false,
          'catmullrom',
          0.35,
        ),
        36,
        thick * 0.72,
        8,
      ),
      frame,
    ),
  );
  return at(group(mesh(new TubeGeometry(curve, 160, thick, 10, true), frame), lens, arms), 0, EYE, 0.126);
};
export const GLASSES: Record<string, Make> = {
  redondo: (kit) => glassesOf(kit, LENSES.redondo!(), { metal: true, thick: 0.0045 }),
  quadrado: (kit) => glassesOf(kit, LENSES.quadrado!(), { thick: 0.0078 }),
  gatinho: (kit) => glassesOf(kit, LENSES.gatinho!(), { thick: 0.007 }),
  hexagono: (kit) => glassesOf(kit, LENSES.hexagono!(), { metal: true, thick: 0.0045 }),
  coracao: (kit) => glassesOf(kit, LENSES.coracao!(), { dark: true, thick: 0.0072 }),
  estrela: (kit) => glassesOf(kit, LENSES.estrela!(), { dark: true, thick: 0.0068 }),
  flor: (kit) => glassesOf(kit, LENSES.flor!(), { dark: true, thick: 0.0082 }),
  aviador: (kit) => glassesOf(kit, LENSES.aviador!(), { dark: true, metal: true, thick: 0.0042 }),
  visor: (kit) =>
    group(
      mesh(
        solid(
          both(0.006, (x, y, z) => skull(0.022)(x, y, z), block([0, EYE + 0.004, 0.1], [0.156, 0.043, 0.075], 0.03)),
          [-0.18, 0.06, 0.0],
          [0.18, 0.19, 0.15],
          0.005,
        ),
        kit.glass('b', 0.62),
      ),
      mesh(
        solid(
          carve(
            0.003,
            both(0.006, skull(0.026), block([0, EYE + 0.004, 0.1], [0.162, 0.05, 0.08], 0.034)),
            both(0.004, skull(0.05), block([0, EYE + 0.004, 0.12], [0.148, 0.039, 0.12], 0.026)),
          ),
          [-0.18, 0.06, 0.0],
          [0.18, 0.19, 0.16],
          0.0046,
        ),
        kit.shiny('a'),
      ),
    ),
  monoculo: (kit) =>
    group(
      at(ring(0.06, 0.0056, kit.metal('a'), PI * 2, 56), 0, EYE, 0.125),
      at(mesh(new ShapeGeometry(disc(0.058), 24), kit.glass('b', 0.16)), 0, EYE, 0.125),
      mesh(
        new TubeGeometry(
          new CatmullRomCurve3([new Vector3(0.058, EYE - 0.014, 0.125), new Vector3(0.08, 0.05, 0.128), new Vector3(0.106, 0.0, 0.122), new Vector3(0.132, 0.03, 0.1), new Vector3(0.146, 0.07, 0.03)]),
          40,
          0.0021,
          6,
        ),
        kit.metal('a'),
      ),
    ),
  leitura: (kit) => {
    const half = outline(
      [
        ...Array.from({ length: 19 }, (_, i) => [cos(PI + (i / 18) * PI) * 0.07, sin(PI + (i / 18) * PI) * 0.05 - 0.004] as const),
      ],
    );
    return at(glassesOf(kit, half, { thick: 0.0056 }), 0, EYE - 0.012, 0.13);
  },
};

/* ---- The tip of the antenna, 9 cm over the head ------------------------------------------------- */
const tip = (item: Object3D) => at(item, 0, 0.094, 0);
/** A plate with its middle where the tip is. */
const flat = (shape: Shape, kit: Kit, thick = 0.014, ink: 'a' | 'b' = 'a') =>
  at(plate(shape, thick, kit.shiny(ink)), 0, 0, -thick / 3);
export const TIPS: Record<string, Make> = {
  coracao: (kit) => tip(at(flat(heart(0.03), kit), 0, 0.012, 0)),
  estrela: (kit) => tip(at(flat(star(0.036), kit), 0, 0.012, 0)),
  flor: (kit) => tip(at(flower(kit, 0.036, 'a', 'b'), 0, 0.012, 0.006)),
  lampada: (kit) =>
    tip(
      group(
        at(sphere(0.026, kit.glow('a', 0.9)), 0, 0.024, 0),
        at(drum(0.012, 0.018, kit.metal('#aab0b7'), 0.014, 18), 0, -0.002, 0),
      ),
    ),
  lapis: (kit) =>
    tip(
      group(
        at(drum(0.0135, 0.064, kit.shiny('a'), 0.0135, 6), 0, 0.02, 0),
        at(drum(0.0135, 0.024, kit.plain('#f0cfa0'), 0.0045, 6), 0, 0.064, 0),
        at(drum(0.0045, 0.009, kit.plain('#23242c'), 0.0004, 8), 0, 0.08, 0),
        at(drum(0.0145, 0.01, kit.metal('#c9ced6'), 0.0145, 18), 0, -0.014, 0),
      ),
    ),
  raio: (kit) =>
    tip(at(flat(outline([[0.008, 0.042], [-0.024, -0.006], [-0.003, -0.006], [-0.01, -0.042], [0.024, 0.01], [0.003, 0.01]]), kit), 0, 0.02, 0)),
  gota: (kit) =>
    tip(mesh(solid(pill([0, 0.004, 0], [0, 0.046, 0], 0.023, 0.003), [-0.03, -0.03, -0.03], [0.03, 0.056, 0.03], 0.0034), kit.shiny('a'))),
  maca: (kit) =>
    tip(
      group(
        mesh(
          solid(carve(0.012, blend(0.012, mirror(egg([0.009, 0.012, 0], [0.022, 0.026, 0.026]))), egg([0, 0.042, 0], [0.012, 0.012, 0.012])), [-0.04, -0.03, -0.04], [0.04, 0.05, 0.04], 0.0034),
          kit.shiny('a'),
        ),
        at(drum(0.0022, 0.018, kit.plain('#6b4226'), 0.0022, 8), 0, 0.042, 0),
        at(flat(outline([[0, 0], [0.012, 0.012], [0.028, 0.008], [0.014, -0.004]], true), kit, 0.004, 'b'), 0.002, 0.042, 0),
      ),
    ),
  nota: (kit) =>
    tip(
      group(
        ...[-0.016, 0.018].map((x, i) => {
          const note = at(sphere(0.0125, kit.shiny('a')), x - 0.008, -0.002 + i * 0.006, 0);
          note.scale.set(1.15, 0.85, 0.7);
          return group(note, at(drum(0.0028, 0.056, kit.shiny('a'), 0.0028, 8), x + 0.004, 0.026 + i * 0.006, 0));
        }),
        at(flat(outline([[-0.0145, 0.044], [0.0245, 0.052], [0.0245, 0.064], [-0.0145, 0.056]]), kit, 0.006), 0, 0, 0),
      ),
    ),
  catavento: (kit) => {
    const wheel = group(
      ...Array.from({ length: 6 }, (_, i) => {
        const blade = at(flat(outline([[0, 0], [0.012, 0.04], [0.03, 0.028]], true), kit, 0.004, i % 2 ? 'b' : 'a'), 0, 0, 0);
        return at(group(blade), 0, 0, 0, 0.12, 0, (i / 6) * PI * 2);
      }),
      sphere(0.006, kit.metal('#f3b93b'), 12, 8),
    );
    return tip(
      live(at(wheel, 0, 0.014, 0.012), (seconds) => {
        wheel.rotation.z = seconds * 2.4;
      }),
    );
  },
  planeta: (kit) => {
    const halo = at(ring(0.036, 0.0036, kit.shiny('b'), PI * 2, 40), 0, 0, 0, PI / 2 - 0.35, 0.3);
    halo.scale.z = 0.5;
    return tip(at(group(sphere(0.022, kit.shiny('a')), halo), 0, 0.014, 0));
  },
  borboleta: (kit) => {
    const wing = outline([[0, 0], [0.012, 0.03], [0.04, 0.034], [0.04, 0.006], [0.028, -0.002], [0.032, -0.024], [0.012, -0.026]], true);
    const wings = [1, -1].map((way) => {
      const one = group(flat(wing, kit, 0.004), at(flat(disc(0.007), kit, 0.005, 'b'), 0.026, 0.018, 0));
      one.scale.x = way;
      return at(group(one), way * 0.003, 0, 0);
    });
    const body = at(sphere(0.006, kit.plain('#23242c'), 10, 8), 0, 0, 0);
    body.scale.y = 3.4;
    return tip(
      live(at(group(...wings, body), 0, 0.018, 0), (seconds) => {
        const flap = 0.5 + 0.5 * sin(seconds * 6);
        wings[0]!.rotation.y = -0.9 * flap;
        wings[1]!.rotation.y = 0.9 * flap;
      }),
    );
  },
  lua: (kit) =>
    tip(
      at(
        flat(
          outline(
            [
              ...Array.from({ length: 21 }, (_, i) => [cos(0.75 + (i / 20) * (2 * PI - 1.5)) * 0.034, sin(0.75 + (i / 20) * (2 * PI - 1.5)) * 0.034] as const),
              ...Array.from({ length: 15 }, (_, i) => [0.0135 + cos(2 * PI - 1.14 - (i / 14) * (2 * PI - 2.28)) * 0.0255, sin(2 * PI - 1.14 - (i / 14) * (2 * PI - 2.28)) * 0.0255] as const),
            ],
          ),
          kit,
        ),
        0,
        0.014,
        0,
      ),
    ),
  sol: (kit) =>
    tip(at(group(flat(star(0.042, 0.027, 11), kit, 0.008, 'b'), at(sphere(0.024, kit.shiny('a')), 0, 0, 0)), 0, 0.014, 0)),
  pompom: (kit) =>
    tip(mesh(solid(carved(ball([0, 0.012, 0], 0.03), curly(0.0045, 150)), [-0.05, -0.036, -0.05], [0.05, 0.06, 0.05], 0.0032), kit.cloth('a'))),
};

/* ---- Earrings, hanging from the yellow discs of the ears ------------------------------------------ */
const earrings = (make: (way: 1 | -1) => Object3D) =>
  pair((way) => {
    const one = at(make(way), way * 0.153, 0.064, 0.022);
    return live(one, (_, sway, fall) => {
      one.rotation.z = -sway * 0.8;
      one.rotation.x = fall * 0.5;
    });
  });
const hook = (kit: Kit) => at(ring(0.0065, 0.0018, kit.metal('#f3b93b'), PI * 2, 18), 0, 0, 0);
const charm = (kit: Kit, shape: Shape, size = 0.02) =>
  earrings(() => group(hook(kit), at(plate(shape, 0.006, kit.shiny('a')), 0, -size - 0.004, -0.002)));
export const EARRINGS: Record<string, Make> = {
  argola: (kit) => earrings(() => at(ring(0.03, 0.0034, kit.metal('a'), PI * 2, 40), 0, -0.024, 0, 0, 0.3)),
  perola: (kit) => earrings(() => group(hook(kit), at(sphere(0.0135, kit.shiny('a')), 0, -0.018, 0))),
  brilhante: (kit) => earrings(() => at(gem(kit, 'a', 0.0125), 0, 0.03, 0.022)),
  coracao: (kit) => charm(kit, heart(0.018)),
  estrela: (kit) => charm(kit, star(0.022)),
  gota: (kit) =>
    earrings(() =>
      group(hook(kit), at(mesh(solid(pill([0, -0.02, 0], [0, 0.004, 0], 0.0145, 0.002), [-0.02, -0.04, -0.02], [0.02, 0.012, 0.02], 0.003), kit.shiny('a')), 0, -0.012, 0)),
    ),
  franja: (kit) =>
    earrings(() =>
      group(
        hook(kit),
        at(drum(0.0075, 0.012, kit.metal('#f3b93b'), 0.006, 14), 0, -0.012, 0),
        at(drum(0.013, 0.05, kit.cloth('a'), 0.0072, 14), 0, -0.043, 0),
      ),
    ),
  pena: (kit) =>
    earrings(() => {
      const feather = outline([[0, 0], [0.012, -0.02], [0.012, -0.05], [0, -0.072], [-0.012, -0.05], [-0.01, -0.02]], true);
      return group(
        hook(kit),
        at(sphere(0.006, kit.shiny('b'), 12, 8), 0, -0.012, 0),
        at(plate(feather, 0.003, kit.cloth('a')), 0, -0.016, 0),
        at(drum(0.0012, 0.07, kit.plain('b'), 0.0012, 6), 0, -0.05, 0.0035),
      );
    }),
};

/* ---- Round the eye --------------------------------------------------------------------------- */
const lash = (turn: number, far: number, lean: number): Field => {
  const [s, c] = [sin(turn), cos(turn)];
  const [i, j] = [s * 0.049, EYE + 0.0185 - 0.0185 + c * 0.049];
  return rope(
    0.004,
    0.0042,
    0.0012,
    [i, j, 0.118],
    [i + s * far * 0.55, j + c * far * 0.55, 0.13],
    [i + sin(turn + lean) * far, j + cos(turn + lean) * far + 0.004, 0.137],
  );
};
const lashes = (kit: Kit, all: readonly Field[]) =>
  mesh(solid(blend(0.002, ...all), [-0.1, EYE - 0.09, 0.105], [0.1, EYE + 0.1, 0.15], 0.0032), kit.plain('a'));
export const LASHES: Record<string, Make> = {
  delicados: (kit) => lashes(kit, [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75].map((turn) => lash(turn, 0.018, turn * 0.2))),
  volumosos: (kit) =>
    lashes(kit, [-1.12, -0.84, -0.56, -0.28, 0, 0.28, 0.56, 0.84, 1.12].map((turn) => lash(turn, 0.03, turn * 0.24))),
  gatinho: (kit) =>
    lashes(kit, [-1.32, -1.08, -0.84, 0.84, 1.08, 1.32].map((turn) => lash(turn, 0.024 + abs(turn) * 0.012, -Math.sign(turn) * 0.42))),
  boneca: (kit) =>
    lashes(kit, [...[-1.05, -0.7, -0.35, 0, 0.35, 0.7, 1.05].map((turn) => lash(turn, 0.026, turn * 0.2)), ...[2.4, 2.75, 3.14, 3.53, 3.88].map((turn) => lash(turn, 0.014, 0))]),
};
const brow = (kit: Kit, thick: number, end: number, points: readonly P3[]) =>
  mesh(solid(rope(0.006, thick, end, ...points), [-0.1, 0.16, 0.1], [0.1, 0.24, 0.14], 0.0034), kit.hair('a'));
export const BROWS: Record<string, Make> = {
  reta: (kit) => brow(kit, 0.0075, 0.0075, [[-0.044, 0.1845, 0.117], [0.044, 0.1845, 0.117]]),
  arqueada: (kit) => brow(kit, 0.0048, 0.0048, [[-0.05, 0.178, 0.117], [-0.028, 0.19, 0.118], [0, 0.1945, 0.118], [0.028, 0.19, 0.118], [0.05, 0.178, 0.117]]),
  grossa: (kit) =>
    mesh(
      solid(
        carved(mirror(egg([0.018, 0.187, 0.117], [0.036, 0.0125, 0.011])), (x, y) => 0.0016 * sin(x * 380 + y * 160)),
        [-0.07, 0.16, 0.1],
        [0.07, 0.21, 0.14],
        0.0034,
      ),
      kit.hair('a'),
    ),
  desafio: (kit) => brow(kit, 0.0085, 0.005, [[-0.046, 0.178, 0.117], [0.0, 0.187, 0.118], [0.03, 0.2, 0.117], [0.05, 0.194, 0.116]]),
};
const cheeks = (kit: Kit, draw: Parameters<Kit['picture']>[2]) => {
  const paint = kit.picture(96, 96, draw, { clear: true });
  return pair((way) => {
    const one = at(mesh(new PlaneGeometry(0.056, 0.056), paint), way * 0.081, 0.066, 0.1128);
    one.scale.x = way;
    return one;
  });
};
export const CHEEKS: Record<string, Make> = {
  blush: (kit) =>
    cheeks(kit, (pen, [a], w) => {
      const glow = pen.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w * 0.46);
      glow.addColorStop(0, `${a}d0`);
      glow.addColorStop(0.55, `${a}80`);
      glow.addColorStop(1, `${a}00`);
      pen.fillStyle = glow;
      pen.fillRect(0, 0, w, w);
    }),
  bolinha: (kit) =>
    cheeks(kit, (pen, [a], w) => {
      pen.fillStyle = a;
      pen.beginPath();
      pen.arc(w / 2, w / 2, w * 0.3, 0, PI * 2);
      pen.fill();
    }),
  sardas: (kit) =>
    cheeks(kit, (pen, [a], w) => {
      pen.fillStyle = a;
      for (const [x, y, r] of [[22, 40, 5], [40, 28, 6], [58, 42, 5], [36, 56, 6], [74, 32, 5], [62, 64, 5]] as const) {
        pen.beginPath();
        pen.arc((x / 96) * w, (y / 96) * w, r, 0, PI * 2);
        pen.fill();
      }
    }),
  coracao: (kit) =>
    cheeks(kit, (pen, [a], w) => {
      pen.translate(w / 2, w / 2);
      pen.fillStyle = a;
      drawHeart(pen, w * 0.28);
    }),
  estrela: (kit) =>
    cheeks(kit, (pen, [a], w) => {
      pen.translate(w / 2, w / 2);
      pen.fillStyle = a;
      drawStar(pen, w * 0.36);
    }),
  riscos: (kit) =>
    cheeks(kit, (pen, [a, b], w) => {
      pen.lineCap = 'round';
      pen.lineWidth = 10;
      [a, b].forEach((color, i) => {
        pen.strokeStyle = color;
        pen.beginPath();
        pen.moveTo(w * 0.2, w * (0.36 + i * 0.26));
        pen.lineTo(w * 0.8, w * (0.3 + i * 0.26));
        pen.stroke();
      });
    }),
  bigodes: (kit) =>
    // Of a cat.
    cheeks(kit, (pen, [a], w) => {
      pen.strokeStyle = a;
      pen.lineCap = 'round';
      pen.lineWidth = 6;
      for (const [from, to] of [[0.4, 0.26], [0.54, 0.54], [0.68, 0.82]] as const) {
        pen.beginPath();
        pen.moveTo(w * 0.1, w * from);
        pen.lineTo(w * 0.92, w * to);
        pen.stroke();
      }
    }),
};
export { TOP as HEAD_TOP, live, curly, gem };
