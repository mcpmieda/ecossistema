import { CatmullRomCurve3, CircleGeometry, TubeGeometry, Vector3, type Material, type Object3D } from 'three';
import { cape } from './cape';
import { drawFlower, drawHeart, drawStar, tone, type Kit, type Pen } from './fabric';
import { bow, curly, flower, gem, live, type Make } from './head';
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
  softBox,
  solid,
  sphere,
  still,
  spread,
  star,
  turned,
  type Field,
  type P3,
} from './shapes';

/* What is pinned on it, what it carries and who goes with it. */

const { abs, atan2, cos, max, min, PI, sin } = Math;

/* ---- Pins: a drawing under enamel ----------------------------------------------------------------- */
type Drawing = (pen: Pen, ink: string) => void;
/** Every drawing goes from -50 to 50. */
const line = (pen: Pen, wide: number, ...points: readonly (readonly [number, number])[]) => {
  pen.lineWidth = wide;
  pen.beginPath();
  for (const [x, y] of points) pen.lineTo(x, y);
  pen.stroke();
};
const letters = (pen: Pen, text: string, size: number, y = 3) => {
  pen.font = `900 ${size}px 'Geist Variable', Geist, system-ui, sans-serif`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.fillText(text, 0, y);
};
const circle = (pen: Pen, x: number, y: number, r: number) => {
  pen.beginPath();
  pen.arc(x, y, r, 0, PI * 2);
};
const DRAWINGS: Record<string, Drawing> = {
  portugues: (pen) => letters(pen, 'Aa', 62),
  redacao: (pen) => {
    pen.rotate(PI / 4);
    pen.fillRect(-9, -44, 18, 62);
    pen.beginPath();
    pen.moveTo(-9, 22);
    pen.lineTo(9, 22);
    pen.lineTo(0, 44);
    pen.fill();
  },
  matematica: (pen) => {
    pen.lineJoin = 'round';
    line(pen, 9, [-42, 6], [-30, 0], [-16, 32], [0, -34], [42, -34]);
    letters(pen, 'x', 46, 6);
  },
  ciencias: (pen) => {
    for (let i = 0; i < 3; i += 1) {
      pen.save();
      pen.rotate((i * PI) / 3);
      pen.lineWidth = 6;
      pen.beginPath();
      pen.ellipse(0, 0, 42, 16, 0, 0, PI * 2);
      pen.stroke();
      pen.restore();
    }
    circle(pen, 0, 0, 9);
    pen.fill();
  },
  historia: (pen) => {
    pen.beginPath();
    pen.moveTo(-42, -16);
    pen.lineTo(0, -42);
    pen.lineTo(42, -16);
    pen.fill();
    for (const x of [-30, -10, 10, 30]) pen.fillRect(x - 6, -10, 12, 36);
    pen.fillRect(-42, 30, 84, 11);
  },
  geografia: (pen) => {
    pen.lineWidth = 6;
    circle(pen, 0, 0, 38);
    pen.stroke();
    pen.beginPath();
    pen.ellipse(0, 0, 16, 38, 0, 0, PI * 2);
    pen.stroke();
    line(pen, 6, [-38, 0], [38, 0]);
    line(pen, 6, [-32, -20], [32, -20]);
    line(pen, 6, [-32, 20], [32, 20]);
  },
  ingles: (pen) => letters(pen, 'Hi!', 52),
  arte: (pen, ink) => {
    pen.beginPath();
    pen.ellipse(0, 0, 42, 34, -0.2, 0, PI * 2);
    pen.fill();
    pen.fillStyle = ink;
    circle(pen, 16, 14, 9);
    pen.fill();
    for (const [x, y, color] of [[-22, 2, '#e0384a'], [-10, -16, '#ffc928'], [12, -17, '#2f7be0'], [-10, 17, '#27a567']] as const) {
      pen.fillStyle = color;
      circle(pen, x, y, 7);
      pen.fill();
    }
  },
  'educacao-fisica': (pen) => {
    pen.lineWidth = 6;
    circle(pen, 0, 0, 38);
    pen.stroke();
    line(pen, 5, [0, -38], [0, 38]);
    line(pen, 5, [-38, 0], [38, 0]);
    for (const way of [-1, 1]) {
      pen.beginPath();
      pen.arc(way * 46, 0, 32, way > 0 ? PI - 0.95 : -0.95, way > 0 ? PI + 0.95 : 0.95);
      pen.stroke();
    }
  },
  computacao: (pen) => {
    pen.lineCap = 'round';
    pen.lineJoin = 'round';
    line(pen, 10, [-16, -24], [-40, 0], [-16, 24]);
    line(pen, 10, [16, -24], [40, 0], [16, 24]);
    line(pen, 8, [7, -32], [-7, 32]);
  },
  etica: (pen) => {
    line(pen, 7, [0, -40], [0, 34]);
    line(pen, 7, [-36, -26], [36, -26]);
    pen.fillRect(-20, 32, 40, 9);
    for (const way of [-1, 1]) {
      line(pen, 4, [way * 36, -26], [way * 22, 6], [way * 50, 6], [way * 36, -26]);
      pen.beginPath();
      pen.arc(way * 36, 5, 14, 0, PI);
      pen.fill();
    }
  },
  religiao: (pen) => {
    // A dove would be of one of them: a light is of all.
    pen.beginPath();
    pen.moveTo(0, -46);
    pen.bezierCurveTo(24, -14, 20, 10, 0, 10);
    pen.bezierCurveTo(-20, 10, -24, -14, 0, -46);
    pen.fill();
    pen.fillRect(-11, 14, 22, 30);
  },
  coracao: (pen) => drawHeart(pen, 36),
  estrela: (pen) => drawStar(pen, 44),
  sorriso: (pen) => {
    pen.lineWidth = 9;
    pen.lineCap = 'round';
    pen.beginPath();
    pen.arc(0, -2, 28, 0.35, PI - 0.35);
    pen.stroke();
    for (const x of [-15, 15]) {
      circle(pen, x, -14, 7);
      pen.fill();
    }
  },
  flor: (pen, ink) => drawFlower(pen, 38, '#ffffff', tone(ink, 0.35)),
  cafe: (pen) => {
    pen.beginPath();
    pen.roundRect(-30, -10, 46, 42, [2, 2, 18, 18]);
    pen.fill();
    pen.lineWidth = 7;
    pen.beginPath();
    pen.arc(18, 7, 12, -PI / 2, PI / 2);
    pen.stroke();
    pen.lineCap = 'round';
    for (const x of [-18, -5, 8]) line(pen, 5, [x, -20], [x + 4, -28], [x, -36]);
  },
  livro: (pen, ink) => {
    pen.beginPath();
    pen.moveTo(0, -20);
    pen.quadraticCurveTo(-20, -36, -44, -26);
    pen.lineTo(-44, 24);
    pen.quadraticCurveTo(-20, 14, 0, 32);
    pen.quadraticCurveTo(20, 14, 44, 24);
    pen.lineTo(44, -26);
    pen.quadraticCurveTo(20, -36, 0, -20);
    pen.fill();
    pen.strokeStyle = ink;
    line(pen, 5, [0, -18], [0, 30]);
  },
  musica: (pen) => {
    for (const [x, y] of [[-22, 28], [22, 20]] as const) {
      pen.beginPath();
      pen.ellipse(x, y, 13, 10, -0.4, 0, PI * 2);
      pen.fill();
    }
    line(pen, 7, [-12, 26], [-12, -26], [32, -36], [32, 18]);
    pen.beginPath();
    pen.moveTo(-15, -30);
    pen.lineTo(35, -41);
    pen.lineTo(35, -24);
    pen.lineTo(-15, -13);
    pen.fill();
  },
};
export const PINS: Record<string, Make> = Object.fromEntries(
  Object.entries(DRAWINGS).map(([id, draw]) => [
    id,
    (kit: Kit) =>
      group(
        at(drum(0.0375, 0.0055, kit.metal('b'), 0.0375, 44), 0, 0, 0, PI / 2),
        at(
          mesh(
            new CircleGeometry(0.0335, 44),
            kit.picture(160, 160, (pen, [a], w) => {
              pen.fillStyle = a;
              pen.fillRect(0, 0, w, w);
              pen.translate(w / 2, w / 2);
              pen.scale(1.15, 1.15);
              pen.fillStyle = pen.strokeStyle = '#ffffff';
              draw(pen, a);
            }),
          ),
          0, 0, 0.0034,
        ),
      ),
  ]),
);

/** The ribbon of the months of care: of the dates only (dates.ts). */
PINS.fita = (kit) => {
  const ribbon = mesh(
    solid(
      both(0.002, rope(0.002, 0.0085, 0.0085, [-0.021, -0.036, 0], [0, 0.004, 0.003], [0.013, 0.026, 0.002], [0.007, 0.039, 0], [-0.007, 0.039, 0], [-0.013, 0.026, -0.002], [0, 0.004, -0.003], [0.021, -0.036, 0]), (_, __, z) => abs(z) - 0.0062),
      [-0.04, -0.055, -0.014],
      [0.04, 0.058, 0.014],
      0.0032,
    ),
    kit.shiny('a'),
  );
  return at(group(ribbon), 0, 0.0, 0.006);
};

/* ---- On its back ---------------------------------------------------------------------------------- */
const wings = (half: Object3D, speed: number, much: number, rest = 0.28) => {
  const both = [1, -1].map((way) => {
    const one = group(half.clone());
    one.scale.x = way;
    return at(group(one), way * 0.025, 0.27, -0.128, 0, way * rest);
  });
  return live(group(...both), (seconds, _, fall) => {
    const flap = rest + much * sin(seconds * speed) - fall * 0.8;
    both[0]!.rotation.y = flap;
    both[1]!.rotation.y = -flap;
  });
};
export const BACKS: Record<string, Make> = {
  capa: cape,
  mochila: (kit) =>
    group(
      mesh(solid(blend(0.012, block([0, 0.21, -0.176], [0.128, 0.156, 0.056], 0.044), block([0, 0.135, -0.24], [0.1, 0.07, 0.026], 0.022)), [-0.16, 0.02, -0.29], [0.16, 0.4, -0.1], 0.0066), kit.cloth('a')),
      at(ring(0.028, 0.0075, kit.cloth('b'), PI, 20), 0, 0.366, -0.176),
      at(softBox([0.15, 0.009, 0.007], 0.003, kit.metal('#e8c06a'), 2), 0, 0.206, -0.234),
      at(softBox([0.13, 0.007, 0.007], 0.003, kit.cloth('b'), 2), 0, 0.182, -0.266),
      pair((way) => {
        const strap = mesh(
          solid(both(0.002, block([0, 0.207, 0], [0.171 + 0.0185, 0.201 + 0.0165, 0.111 + 0.0175], 0.05), block([0.146, 0.2, 0], [0.0145, 0.4, 0.4], 0.003), (_, y) => 0.06 - y), [0.12, 0.04, -0.15], [0.17, 0.45, 0.15], 0.0046),
          kit.cloth('b'),
        );
        strap.scale.x = way;
        return strap;
      }),
    ),
  borboleta: (kit) => {
    const up = outline([[0, 0.0], [0.05, 0.12], [0.17, 0.21], [0.26, 0.17], [0.23, 0.04], [0.1, -0.01]], true);
    const low = outline([[0, 0], [0.1, -0.015], [0.2, -0.06], [0.19, -0.16], [0.1, -0.19], [0.03, -0.1]], true);
    return wings(
      group(
        plate(up, 0.007, kit.shiny('a'), 0.0025),
        plate(low, 0.007, kit.shiny('a', 0.12), 0.0025),
        ...([[0.17, 0.13, 0.04, 'b'], [0.1, 0.075, 0.024, '#ffffff'], [0.2, 0.07, 0.018, '#ffffff'], [0.125, -0.1, 0.034, 'b'], [0.075, -0.05, 0.016, '#ffffff']] as const).map(([x, y, r, ink]) => at(plate(disc(r), 0.0095, kit.shiny(ink), 0.003), x, y, -0.0012)),
      ),
      3.1,
      0.24,
    );
  },
  anjo: (kit) => {
    const feathers = [0, 1, 2].flatMap((row) =>
      Array.from({ length: 6 - row }, (_, i): Field => {
        const share = i / (5 - row);
        const turn = 0.5 + share * 1.75 + row * 0.12;
        const long = (0.2 - row * 0.055) * (0.72 + 0.4 * sin(share * PI * 0.9 + 0.4));
        const [x, y] = [0.03 + share * 0.028, 0.05 - share * 0.055 - row * 0.004];
        return pill([x, y, row * 0.008], [x + sin(turn) * long, y + cos(turn) * long, row * 0.011], 0.013, 0.026 - row * 0.004);
      }),
    );
    return wings(
      mesh(solid(both(0.004, blend(0.005, ...feathers), (_, __, z) => abs(z - 0.01) - 0.024), [-0.02, -0.24, -0.03], [0.32, 0.32, 0.05], 0.0062), kit.cloth('a')),
      1.6,
      0.12,
      0.34,
    );
  },
  dragao: (kit) => {
    const skin = outline([[0, 0.03], [0.09, 0.15], [0.19, 0.2], [0.3, 0.16], [0.235, 0.07], [0.225, -0.03], [0.16, 0.01], [0.13, -0.09], [0.08, -0.02], [0.02, -0.08]]);
    const bone = (...points: readonly P3[]) => mesh(solid(rope(0.006, 0.0105, 0.005, ...points), [-0.02, -0.12, -0.012], [0.33, 0.23, 0.03], 0.0052), kit.leather('a'));
    return wings(group(plate(skin, 0.005, kit.leather('b'), 0.0018), bone([0, 0.02, 0.004], [0.09, 0.15, 0.004], [0.19, 0.2, 0.004], [0.3, 0.16, 0.004]), bone([0.19, 0.2, 0.004], [0.226, 0.08, 0.004], [0.225, -0.03, 0.004]), bone([0.19, 0.2, 0.004], [0.15, 0.05, 0.004], [0.13, -0.09, 0.004])), 2.2, 0.26, 0.3);
  },
  jato: (kit) => {
    const flames = [1, -1].map((way) =>
      at(group(at(drum(0.0, 0.12, kit.light('#ff9a2e', 0.92), 0.032, 18), 0, -0.06, 0), at(drum(0.0, 0.075, kit.light('#fff3b0'), 0.018, 14), 0, -0.036, 0)), way * 0.066, 0.05, -0.182),
    );
    return live(
      group(
        pair((way) =>
          at(
            group(
              mesh(solid(pill([0, -0.06, 0], [0, 0.11, 0], 0.056), [-0.07, -0.13, -0.07], [0.07, 0.19, 0.07], 0.006), kit.shiny('a')),
              at(drum(0.0575, 0.022, kit.shiny('b'), 0.0575), 0, 0.055, 0),
              at(drum(0.046, 0.046, kit.metal('#8d949c'), 0.03, 28), 0, -0.13, 0),
            ),
            way * 0.066, 0.235, -0.182,
          ),
        ),
        at(softBox([0.07, 0.16, 0.05], 0.01, kit.metal('#5b616b'), 3), 0, 0.24, -0.15),
        ...flames,
      ),
      (seconds) => flames.forEach((flame, i) => flame.scale.set(1, 0.8 + 0.3 * abs(sin(seconds * 21 + i)), 1)),
    );
  },
  violao: (kit) => {
    const body = outline([[0, -0.15], [0.085, -0.13], [0.1, -0.06], [0.066, 0.005], [0.074, 0.06], [0.05, 0.1], [0, 0.11], [-0.05, 0.1], [-0.074, 0.06], [-0.066, 0.005], [-0.1, -0.06], [-0.085, -0.13]], true);
    return group(
      at(
        group(
          plate(body, 0.05, kit.shiny('a'), 0.006),
          at(mesh(plate(body, 0.004, kit.shiny('b'), 0.001).geometry, kit.shiny('b')), 0, 0, -0.0095),
          at(drum(0.026, 0.003, kit.plain('#2a160d'), 0.026, 32), 0, 0.012, -0.0125, PI / 2),
          at(softBox([0.032, 0.26, 0.018], 0.005, kit.plain('#4a2816'), 3), 0, 0.22, 0.002),
          at(softBox([0.048, 0.07, 0.016], 0.006, kit.plain('#4a2816'), 3), 0, 0.375, 0.004),
          at(softBox([0.06, 0.012, 0.008], 0.003, kit.plain('#2a160d'), 2), 0, -0.075, -0.013),
          ...[-0.009, -0.003, 0.003, 0.009].map((x) => at(drum(0.0007, 0.42, kit.metal('#e6e8ec'), 0.0007, 5), x, 0.13, -0.0155)),
          ...[-1, 1].flatMap((way) => [0.355, 0.375, 0.395].map((y) => at(sphere(0.0062, kit.metal('#e6e8ec'), 10, 8), way * 0.03, y, 0.004))),
        ),
        -0.02, 0.22, -0.128, 0, 0, -0.62,
      ),
    );
  },
  baloes: (kit) => {
    const all = ([[-0.11, 0.66, 'a'], [0.02, 0.75, 'b'], [0.13, 0.65, '#ffc928'], [0.05, 0.6, 'a'], [-0.05, 0.58, 'b']] as const).map(([x, y, ink], i) => {
      const one = group(
        mesh(solid(blend(0.01, egg([0, 0, 0], [0.062, 0.074, 0.062]), pill([0, -0.074, 0], [0, -0.082, 0], 0.005, 0.009)), [-0.08, -0.1, -0.08], [0.08, 0.09, 0.08], 0.0075), kit.shiny(ink)),
        mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(0, -0.08, 0), new Vector3(-x * 0.4, -0.2, 0.01), new Vector3(-x, 0.36 - y, 0.02)]), 16, 0.0014, 5), kit.plain('#ffffff')),
      );
      return at(one, x, y, -0.19 - (i % 2) * 0.05);
    });
    return live(group(...all), (seconds, sway) =>
      all.forEach((one, i) => {
        one.rotation.z = 0.05 * sin(seconds * 1.4 + i) - sway * 0.3;
      }),
    );
  },
  casco: (kit) =>
    group(
      mesh(
        solid(
          carved(both(0.012, egg([0, 0.2, -0.1], [0.19, 0.205, 0.13]), (_, __, z) => z + 0.112), (x, y) => {
            const [i, j] = [x * 11, y * 11 - 2.2];
            return 0.0052 * max(0, 1 - min(abs(sin(i * 1.5 + j * 2.6)), abs(sin(i * 1.5 - j * 2.6)), abs(sin(i * 3))) * 5);
          }),
          [-0.22, -0.03, -0.27],
          [0.22, 0.44, -0.09],
          0.0062,
        ),
        kit.shiny('a'),
      ),
      mesh(solid(both(0.006, carve(0.004, egg([0, 0.2, -0.104], [0.212, 0.226, 0.05]), egg([0, 0.2, -0.104], [0.184, 0.198, 0.2])), (_, __, z) => abs(z + 0.122) - 0.016), [-0.23, -0.05, -0.16], [0.23, 0.45, -0.08], 0.0062), kit.shiny('b')),
    ),
  skate: (kit) =>
    group(
      at(
        group(
          mesh(solid((x, y, z) => block([0, 0, 0], [0.056, 0.22, 0.007], 0.006)(x, y, z - 0.9 * max(0, abs(y) - 0.14) ** 2 * 7), [-0.07, -0.24, -0.02], [0.07, 0.24, 0.08], 0.0062), kit.shiny('a')),
          ...[-0.13, 0.13].flatMap((y) => [
            at(softBox([0.05, 0.024, 0.02], 0.005, kit.metal('#c9ced6'), 2), 0, y, -0.018),
            ...[-1, 1].map((way) => at(drum(0.0185, 0.022, kit.shiny('b'), 0.0185, 24), way * 0.042, y, -0.034, 0, 0, PI / 2)),
          ]),
        ),
        0.0, 0.215, -0.142, 0, 0, 0.6,
      ),
    ),
};

/* ---- In its hand: along +y, from the claw ------------------------------------------------------------ */
export type Held = {
  make: Make;
  /** How it holds it while it only waits, when it cannot hang from its hand. */
  hold?: 'up' | 'out' | 'chest';
};
const long = (r: number, from: number, to: number, paint: Parameters<typeof mesh>[1], end = r) => at(drum(r, to - from, paint, end, 24), 0, (from + to) / 2, 0);
export const HELD: Record<string, Held> = {
  lapis: {
    hold: 'up',
    make: (kit) =>
      group(
        long(0.018, 0.02, 0.3, kit.shiny('a')),
        at(drum(0.018, 0.05, kit.plain('#f0cfa0'), 0.0065, 6), 0, 0.325, 0),
        at(drum(0.0065, 0.018, kit.plain('#23242c'), 0.0005, 8), 0, 0.359, 0),
        long(0.0192, -0.006, 0.022, kit.metal('#c9ced6')),
        at(sphere(0.0185, kit.plain('b'), 18, 12), 0, -0.012, 0),
      ),
  },
  caneta: {
    make: (kit) => group(long(0.0085, 0.04, 0.22, kit.shiny('a')), at(drum(0.0085, 0.026, kit.metal('#e8c06a'), 0.0018, 16), 0, 0.233, 0), at(softBox([0.004, 0.06, 0.005], 0.0015, kit.metal('#e8c06a'), 1), 0, 0.08, 0.011)),
  },
  livro: {
    hold: 'chest',
    make: (kit) =>
      group(
        at(
          group(
            at(softBox([0.15, 0.2, 0.034], 0.006, kit.leather('a'), 3), 0, 0, 0),
            at(softBox([0.146, 0.188, 0.026], 0.002, kit.plain('#fbf6e8'), 2), 0.005, 0, 0),
            at(plate(star(0.028), 0.004, kit.metal('b')), 0, 0.012, 0.0175),
            at(softBox([0.08, 0.008, 0.004], 0.001, kit.metal('b'), 1), 0, -0.045, 0.018),
          ),
          0, 0.17, 0.0,
        ),
      ),
  },
  cafe: {
    hold: 'out',
    make: (kit) => {
      const steam = [0, 1].map((i) =>
        at(mesh(new TubeGeometry(new CatmullRomCurve3([0, 1, 2, 3].map((j) => new Vector3((j % 2 ? 1 : -1) * 0.007, j * 0.02, 0))), 18, 0.0032, 6), kit.light('#ffffff', 0.5)), i * 0.026 - 0.013, 0.17, 0),
      );
      return live(
        group(
          turned([[0, 0.066], [0.036, 0.068], [0.041, 0.074], [0.044, 0.15], [0.0415, 0.152], [0.039, 0.146], [0.036, 0.08], [0, 0.078]], kit.shiny('a')),
          at(drum(0.0385, 0.002, kit.plain('#4a2816'), 0.0385), 0, 0.139, 0),
          at(ring(0.023, 0.0062, kit.shiny('a'), PI * 1.15, 24), 0.043, 0.11, 0, 0, 0, -PI / 2 - 0.2),
          at(plate(heart(0.016), 0.004, kit.shiny('b')), 0, 0.112, 0.0415),
          ...steam,
        ),
        (seconds) =>
          steam.forEach((one, i) => {
            const share = (seconds * 0.45 + i * 0.5) % 1;
            one.position.y = 0.156 + share * 0.05;
            one.scale.setScalar(0.5 + 0.7 * sin(share * PI));
          }),
      );
    },
  },
  maca: {
    hold: 'out',
    make: (kit) =>
      at(
        group(
          mesh(solid(carve(0.02, blend(0.02, mirror(egg([0.016, 0, 0], [0.036, 0.043, 0.043]))), egg([0, 0.052, 0], [0.018, 0.02, 0.018])), [-0.06, -0.05, -0.055], [0.06, 0.055, 0.055], 0.0042), kit.shiny('a')),
          at(drum(0.0034, 0.034, kit.plain('#6b4226'), 0.0028, 8), 0.002, 0.044, 0, 0, 0, -0.15),
          at(plate(outline([[0, 0], [0.018, 0.018], [0.044, 0.014], [0.024, -0.006]], true), 0.005, kit.shiny('b')), 0.004, 0.044, -0.002),
        ),
        0, 0.118, 0,
      ),
  },
  flor: {
    hold: 'up',
    make: (kit) =>
      group(
        long(0.0048, 0.02, 0.24, kit.plain('#2f8a45')),
        ...[1, -1].map((way) => {
          const leaf = at(sphere(0.026, kit.plain('#3f9e55'), 14, 8), way * 0.024, 0.15 + way * 0.014, 0, 0, 0, -way * 0.95);
          leaf.scale.set(0.42, 1.15, 0.2);
          return leaf;
        }),
        at(flower(kit, 0.056, 'a', 'b'), 0, 0.262, 0.008, -0.16),
      ),
  },
  buque: {
    hold: 'chest',
    make: (kit) =>
      group(
        at(mesh(sheet(40, 4, [0.4, 0.1], (u, v) => [sin(u * PI * 2) * (0.022 + v * 0.07 + 0.006 * v * sin(u * PI * 16)), 0.07 + v * 0.12, cos(u * PI * 2) * (0.022 + v * 0.07)]), kit.drape('#fff6ea')), 0, 0, 0),
        at(bow(kit, 0.5, 'b'), 0, 0.09, 0.034),
        still(
          ...Array.from({ length: 11 }, (_, i) => {
            const turn = i * 2.4;
            const r = Math.sqrt(i / 11) * 0.078;
            return at(flower(kit, 0.032, (['a', 'b', '#ffffff', 'a'] as const)[i % 4]!, i % 4 === 1 ? '#fff3c4' : '#ffd34d'), sin(turn) * r, 0.218 - r * 0.45, cos(turn) * r, -0.75 + cos(turn) * r * 8, 0, -sin(turn) * r * 7);
          }),
          ...Array.from({ length: 8 }, (_, i) => {
            const leaf = at(sphere(0.026, kit.plain('#3f9e55'), 10, 6), sin(i * 0.8) * 0.088, 0.186, cos(i * 0.8) * 0.088, cos(i * 0.8) * 0.8, 0, -sin(i * 0.8) * 0.8);
            leaf.scale.set(0.5, 1.2, 0.2);
            return leaf;
          }),
        ),
      ),
  },
  balao: {
    hold: 'up',
    make: (kit) => {
      const one = at(group(mesh(solid((x, y, z) => {
        const flatHeart = blend(0.03, mirror(pill([0.032, 0.02, 0], [0.0, -0.05, 0], 0.044, 0.012)));
        return flatHeart(x, y, z * 1.12) * 0.9;
      }, [-0.09, -0.08, -0.06], [0.09, 0.08, 0.06], 0.0056), kit.shiny('a')), at(drum(0.0085, 0.01, kit.shiny('a'), 0.003, 12), 0, -0.066, 0)), 0, 0.44, 0);
      return live(group(long(0.0016, 0.03, 0.375, kit.plain('#ffffff')), one), (seconds, sway) => {
        one.rotation.z = 0.07 * sin(seconds * 1.6) - sway * 0.4;
      });
    },
  },
  microfone: {
    hold: 'up',
    make: (kit) =>
      group(
        long(0.0135, 0.02, 0.17, kit.shiny('b'), 0.0195),
        at(ring(0.0225, 0.004, kit.metal('#c9ced6'), PI * 2, 28), 0, 0.176, 0, PI / 2),
        mesh(solid(carved(egg([0, 0.206, 0], [0.032, 0.036, 0.032]), (x, y, z) => 0.0018 * (sin(atan2(x, z) * 22) + sin(y * 300))), [-0.045, 0.165, -0.045], [0.045, 0.25, 0.045], 0.0036), kit.metal('a')),
      ),
  },
  celular: {
    hold: 'chest',
    make: (kit) =>
      at(
        group(
          softBox([0.084, 0.165, 0.011], 0.0052, kit.shiny('a'), 3),
          at(mesh(sheet(1, 1, [1, 1], (u, v) => [(u - 0.5) * 0.074, (0.5 - v) * 0.15, 0.0058]), kit.light('b')), 0, 0, 0),
          at(plate(heart(0.018), 0.002, kit.light('#ffffff')), 0, 0.01, 0.0062),
        ),
        0, 0.17, 0,
      ),
  },
  bola: {
    hold: 'out',
    make: (kit) =>
      at(
        group(
          sphere(0.066, kit.leather('a'), 32, 22),
          ...[[0, 0, 0], [PI / 2, 0, 0], [0, PI / 2, 0]].map(([x, y]) => at(ring(0.0662, 0.0016, kit.plain('b'), PI * 2, 48), 0, 0, 0, x!, y!)),
          ...[1, -1].map((way) => at(ring(0.05, 0.0016, kit.plain('b'), PI * 2, 40), way * 0.0425, 0, 0, 0, PI / 2)),
        ),
        0, 0.146, 0,
      ),
  },
  pincel: {
    hold: 'up',
    make: (kit) =>
      group(
        long(0.0062, 0.0, 0.2, kit.shiny('b'), 0.0098),
        long(0.0125, 0.2, 0.236, kit.metal('#c9ced6'), 0.0115),
        mesh(solid(pill([0, 0.24, 0], [0, 0.285, 0], 0.0145, 0.0022), [-0.02, 0.22, -0.02], [0.02, 0.3, 0.02], 0.003), kit.shiny('a')),
      ),
  },
  varinha: {
    hold: 'up',
    make: (kit) => {
      const top = at(plate(star(0.052, 0.026), 0.016, kit.glow('a', 0.55), 0.005), 0, 0.27, -0.006);
      return live(group(long(0.0062, 0.02, 0.23, kit.shiny('b')), top), (seconds) => {
        top.rotation.y = sin(seconds * 1.5) * 0.6;
      });
    },
  },
  'guarda-chuva': {
    hold: 'up',
    make: (kit) =>
      group(
        long(0.0045, 0.0, 0.42, kit.metal('#c9ced6')),
        at(ring(0.018, 0.0062, kit.shiny('b'), PI, 20), 0.018, 0.002, 0, 0, 0, PI),
        mesh(
          sheet(64, 10, [1, 0.2], (u, v) => {
            const turn = u * PI * 2;
            const rib = abs(((u * 8) % 1) * 2 - 1);
            const r = sin(v * 1.42) * 0.2;
            return [sin(turn) * r, 0.42 - (1 - cos(v * 1.42)) * 0.115 + v * v * (1 - rib) * 0.02, cos(turn) * r];
          }),
          kit.printed(true),
        ),
        at(drum(0.0042, 0.028, kit.shiny('b'), 0.002, 10), 0, 0.432, 0),
      ),
  },
  bolsa: {
    make: (kit) =>
      group(
        at(ring(0.044, 0.0052, kit.leather('b'), PI, 28), 0, 0.15, 0, PI),
        at(
          group(
            mesh(solid((x, y, z) => block([0, 0, 0], [0.078 + y * -0.12, 0.058, 0.03 - y * -0.05], 0.016)(x, y, z), [-0.11, -0.08, -0.06], [0.11, 0.08, 0.06], 0.0052), kit.leather('a')),
            at(softBox([0.03, 0.024, 0.006], 0.003, kit.metal('#e8c06a'), 2), 0, -0.006, 0.034),
          ),
          0, 0.205, 0, 0, 0, PI,
        ),
      ),
  },
  pasta: {
    make: (kit) =>
      group(
        at(ring(0.026, 0.0052, kit.leather('a', -0.2), PI, 24), 0, 0.128, 0, PI),
        at(softBox([0.22, 0.14, 0.052], 0.014, kit.leather('a'), 3), 0, 0.2, 0),
        at(softBox([0.222, 0.006, 0.054], 0.0025, kit.leather('a', -0.3), 2), 0, 0.175, 0),
        ...[-1, 1].map((way) => at(softBox([0.022, 0.026, 0.006], 0.002, kit.metal('b'), 2), way * 0.062, 0.18, 0.0275)),
      ),
  },
  trofeu: {
    hold: 'up',
    make: (kit) =>
      group(
        at(softBox([0.07, 0.03, 0.07], 0.005, kit.shiny('b'), 2), 0, 0.075, 0),
        turned([[0, 0.09], [0.024, 0.09], [0.011, 0.106], [0.0095, 0.136], [0.02, 0.146], [0.042, 0.17], [0.052, 0.22], [0.055, 0.224], [0.05, 0.226], [0.036, 0.18], [0, 0.164]], kit.metal('a')),
        pair((way) => at(ring(0.02, 0.0046, kit.metal('a'), PI, 24), way * 0.051, 0.196, 0, 0, 0, way > 0 ? -PI / 2 : PI / 2)),
        at(plate(star(0.018), 0.004, kit.metal('a', 0.4)), 0, 0.2, 0.046),
      ),
  },
  sorvete: {
    hold: 'up',
    make: (kit) =>
      group(
        at(drum(0.006, 0.11, kit.picture(96, 96, (pen, _, w) => {
          pen.fillStyle = '#e0a25a';
          pen.fillRect(0, 0, w, w);
          pen.strokeStyle = '#b87734';
          pen.lineWidth = 3;
          for (let i = -6; i < 7; i += 1) {
            pen.beginPath();
            pen.moveTo(i * 16, 0);
            pen.lineTo(i * 16 + w, w);
            pen.moveTo(i * 16 + w, 0);
            pen.lineTo(i * 16, w);
            pen.stroke();
          }
        }), 0.033, 28), 0, 0.12, 0),
        mesh(solid(carved(blend(0.012, ball([0, 0.196, 0], 0.036), both(0.004, ball([0, 0.184, 0], 0.04), below(0.182))), curly(0.0022, 220)), [-0.05, 0.14, -0.05], [0.05, 0.24, 0.05], 0.004), kit.cloth('a')),
        mesh(solid(carved(blend(0.012, ball([0, 0.244, 0], 0.031), ball([0, 0.226, 0], 0.032)), curly(0.0022, 220)), [-0.05, 0.19, -0.05], [0.05, 0.285, 0.05], 0.004), kit.cloth('b')),
        at(sphere(0.0115, kit.shiny('#d1152f'), 14, 10), 0, 0.282, 0),
      ),
  },
  lupa: {
    hold: 'up',
    make: (kit) =>
      group(
        long(0.0105, 0.0, 0.13, kit.shiny('b'), 0.0088),
        at(ring(0.056, 0.0068, kit.metal('a'), PI * 2, 48), 0, 0.194, 0),
        at(plate(disc(0.054), 0.003, kit.glass('#cfeaff', 0.35), 0.001), 0, 0.194, 0),
      ),
  },
  regua: {
    hold: 'up',
    make: (kit) =>
      group(
        at(softBox([0.042, 0.3, 0.006], 0.002, kit.shiny('a'), 2), 0, 0.19, 0),
        ...Array.from({ length: 15 }, (_, i) => at(softBox([i % 5 ? 0.012 : 0.021, 0.0022, 0.001], 0.0003, kit.plain('b'), 1), -0.021 + (i % 5 ? 0.006 : 0.0105), 0.06 + i * 0.019, 0.0034)),
      ),
  },
  estrela: {
    hold: 'chest',
    make: (kit) => at(plate(star(0.092, 0.045), 0.026, kit.shiny('a'), 0.009), 0, 0.2, -0.008),
  },
  bandeirinha: {
    hold: 'up',
    make: (kit) => {
      const place = (seconds: number) => (u: number, v: number): P3 => [0.006 + u * 0.17, 0.33 - v * 0.115 + 0.006 * sin(seconds * 3 - u * 7) * u, 0.018 * u * sin(seconds * 4 - u * 8)];
      const cloth = mesh(sheet(16, 6, [0.17, 0.115], place(0)), kit.printed(true));
      return live(group(long(0.005, 0.0, 0.345, kit.shiny('b')), at(sphere(0.009, kit.metal('#e8c06a'), 12, 8), 0, 0.348, 0), cloth), (seconds) => spread(cloth.geometry, 16, 6, place(seconds)));
    },
  },
};

/* ---- Who goes with it: standing on the ground, looking to +z -------------------------------------------- */
const eyes = (kit: Kit, x: number, y: number, z: number, r = 0.011, white = false) =>
  pair((way) =>
    group(
      white ? at(sphere(r * 1.75, kit.shiny('#ffffff'), 18, 12), way * x, y, z - r * 0.7) : group(),
      at(sphere(r, kit.shiny('#14151c'), 16, 12), way * x, y, z + (white ? r * 0.5 : 0)),
      at(sphere(r * 0.36, kit.light('#ffffff'), 8, 6), way * x - r * 0.35, y + r * 0.42, z + r * (white ? 1.36 : 0.86)),
    ),
  );
const pet = (kit: Kit, field: Field, low: P3, high: P3, paint: Material = kit.cloth('a'), step = 0.0056) => mesh(solid(field, low, high, step), paint);
/** Breathes, and turns its head now and then. */
const alive = (body: Object3D, head: Object3D, extra?: (seconds: number) => void) =>
  live(group(body, head), (seconds) => {
    body.scale.y = 1 + 0.014 * sin(seconds * 2.4);
    head.position.y = (head.userData.y ??= head.position.y) + 0.0024 * sin(seconds * 2.4 - 0.5);
    head.rotation.y = 0.32 * sin(seconds * 0.7) * max(0, sin(seconds * 0.31));
    head.rotation.z = 0.08 * sin(seconds * 0.9);
    extra?.(seconds);
  });
export const PETS: Record<string, Make> = {
  gato: (kit) => {
    const tail = at(pet(kit, rope(0.02, 0.0125, 0.011, [0, 0, 0], [0.04, 0.02, -0.03], [0.066, 0.075, -0.03], [0.05, 0.13, -0.02]), [-0.02, -0.02, -0.06], [0.09, 0.15, 0.01], undefined, 0.0052), 0.03, 0.022, -0.05);
    return alive(
      group(
        pet(kit, blend(0.024, egg([0, 0.062, -0.01], [0.056, 0.066, 0.056]), mirror(pill([0.028, 0.05, 0.036], [0.029, 0.008, 0.044], 0.016, 0.0145)), mirror(egg([0.044, 0.024, 0.0], [0.024, 0.024, 0.044]))), [-0.08, -0.006, -0.08], [0.08, 0.14, 0.075]),
        pet(kit, egg([0, 0.066, 0.034], [0.03, 0.034, 0.02]), [-0.04, 0.02, 0.0], [0.04, 0.11, 0.07], kit.cloth('b'), 0.005),
        tail,
      ),
      at(
        group(
          pet(kit, blend(0.014, egg([0, 0, 0], [0.064, 0.052, 0.052]), mirror(both(0.008, pill([0.036, 0.03, 0], [0.047, 0.078, 0], 0.027, 0.004), (_, __, z) => abs(z) - 0.013))), [-0.08, -0.065, -0.065], [0.08, 0.1, 0.065]),
          pet(kit, mirror(egg([0.0125, -0.019, 0.044], [0.018, 0.0145, 0.0145])), [-0.04, -0.04, 0.02], [0.04, 0.004, 0.07], kit.cloth('b'), 0.0042),
          pair((way) => at(plate(outline([[-0.01, 0], [0.012, 0], [0.004, 0.026]]), 0.003, kit.cloth('b')), way * 0.042, 0.046, 0.0125, 0, 0, -way * 0.16)),
          at(sphere(0.0058, kit.shiny('#ef7f95'), 10, 8), 0, -0.008, 0.0575),
          eyes(kit, 0.026, 0.008, 0.043),
          pair((way) => group(...[-1, 0, 1].map((i) => at(drum(0.0008, 0.044, kit.plain('#ffffff'), 0.0008, 5), way * 0.046, -0.017 + i * 0.006, 0.047, 0, way * 0.4, PI / 2 + i * way * 0.16)))),
        ),
        0, 0.158, 0.014,
      ),
      (seconds) => {
        tail.rotation.z = 0.24 * sin(seconds * 1.9);
      },
    );
  },
  cachorro: (kit) => {
    const tail = at(pet(kit, pill([0, 0, 0], [0.006, 0.06, -0.026], 0.0135, 0.0085), [-0.03, -0.02, -0.05], [0.03, 0.08, 0.02], undefined, 0.0048), 0, 0.054, -0.06);
    return alive(
      group(
        pet(kit, blend(0.024, egg([0, 0.066, -0.01], [0.06, 0.07, 0.058]), mirror(pill([0.031, 0.05, 0.036], [0.033, 0.01, 0.046], 0.0185, 0.0165)), mirror(egg([0.048, 0.026, -0.004], [0.027, 0.027, 0.05]))), [-0.09, -0.01, -0.08], [0.09, 0.15, 0.08]),
        pet(kit, egg([0, 0.07, 0.034], [0.034, 0.04, 0.022]), [-0.05, 0.02, 0.0], [0.05, 0.12, 0.07], kit.cloth('b'), 0.005),
        tail,
        at(ring(0.043, 0.0062, kit.leather('#d32f3e'), PI * 2, 30), 0, 0.124, 0.006, PI / 2 + 0.16),
        at(drum(0.01, 0.004, kit.metal('#f0c14d'), 0.01, 18), 0, 0.111, 0.053, PI / 2),
      ),
      at(
        group(
          pet(kit, blend(0.02, egg([0, 0.004, 0], [0.056, 0.053, 0.05]), egg([0, -0.016, 0.044], [0.032, 0.025, 0.03])), [-0.075, -0.06, -0.06], [0.075, 0.07, 0.09]),
          pet(kit, blend(0.01, egg([0, -0.018, 0.049], [0.03, 0.0225, 0.028])), [-0.05, -0.05, 0.01], [0.05, 0.02, 0.09], kit.cloth('b'), 0.0046),
          pair((way) => at(pet(kit, egg([0, -0.03, 0], [0.018, 0.043, 0.0125]), [-0.03, -0.085, -0.02], [0.03, 0.02, 0.02], kit.cloth('a', -0.28), 0.0046), way * 0.057, 0.034, 0, 0, 0, way * 0.24)),
          at(sphere(0.0105, kit.shiny('#14151c'), 14, 10), 0, -0.006, 0.0765),
          eyes(kit, 0.023, 0.014, 0.044, 0.0095),
          at(pet(kit, egg([0, 0, 0], [0.0095, 0.0145, 0.004]), [-0.02, -0.02, -0.01], [0.02, 0.02, 0.01], kit.shiny('#f0708a'), 0.003), 0, -0.043, 0.0665, 0.3),
        ),
        0, 0.17, 0.014,
      ),
      (seconds) => {
        tail.rotation.z = 0.5 * sin(seconds * 9) * max(0.25, sin(seconds * 0.8));
      },
    );
  },
  coruja: (kit) =>
    alive(
      group(
        pet(kit, carved(egg([0, 0.076, 0], [0.066, 0.078, 0.06]), (x, y, z) => 0.0014 * sin(y * 260 + sin(atan2(x, z) * 16) * 1.6)), [-0.08, -0.01, -0.075], [0.08, 0.17, 0.075]),
        pet(kit, both(0.006, egg([0, 0.066, 0.012], [0.05, 0.058, 0.056]), (_, __, z) => 0.03 - z), [-0.06, 0, 0.01], [0.06, 0.14, 0.08], kit.cloth('b'), 0.005),
        pair((way) => at(pet(kit, egg([0, 0, 0], [0.018, 0.054, 0.04]), [-0.03, -0.07, -0.055], [0.03, 0.07, 0.055], kit.cloth('a', -0.22), 0.005), way * 0.066, 0.074, 0, 0, 0, way * 0.14)),
        pair((way) => at(pet(kit, mirror(egg([0.008, 0, 0.004], [0.008, 0.0075, 0.018])), [-0.02, -0.012, -0.018], [0.02, 0.014, 0.028], kit.shiny('#f0a52e'), 0.0036), way * 0.024, 0.006, 0.036)),
      ),
      at(
        group(
          pet(kit, blend(0.02, egg([0, 0, 0], [0.07, 0.054, 0.054]), mirror(pill([0.04, 0.034, 0.008], [0.062, 0.07, 0.006], 0.02, 0.004))), [-0.085, -0.065, -0.065], [0.085, 0.09, 0.07]),
          pair((way) => at(drum(0.031, 0.008, kit.cloth('b'), 0.031, 32), way * 0.027, 0.002, 0.048, PI / 2, 0, -way * 0.14)),
          pair((way) => group(at(sphere(0.0205, kit.shiny('#ffd34d'), 20, 14), way * 0.027, 0.002, 0.041), at(sphere(0.0132, kit.shiny('#14151c'), 16, 12), way * 0.027, 0.002, 0.052), at(sphere(0.0045, kit.light('#ffffff'), 8, 6), way * 0.027 - 0.005, 0.0075, 0.0635))),
          at(drum(0.0, 0.022, kit.shiny('#f0a52e'), 0.0095, 12), 0, -0.014, 0.06, 0.35),
        ),
        0, 0.165, 0.004,
      ),
    ),
  arara: (kit) =>
    alive(
      group(
        pet(kit, blend(0.02, egg([0, 0.104, 0], [0.044, 0.062, 0.042]), pill([0, 0.07, -0.02], [0, 0.0, -0.075], 0.026, 0.01)), [-0.06, -0.012, -0.1], [0.06, 0.18, 0.055], kit.cloth('a')),
        ...([['#2f7be0', 0.0], ['#ffc928', 0.012]] as const).map(([ink, x], i) => pair((way) => at(pet(kit, pill([0, 0, 0], [0, -0.095, -0.05], 0.018 - i * 0.004, 0.007), [-0.03, -0.12, -0.08], [0.03, 0.03, 0.03], kit.cloth(i ? ink : 'b'), 0.005), way * (0.041 - x * 0.1), 0.124 - i * 0.02, -0.008 - i * 0.004, 0, 0, way * 0.05))),
        pair((way) => at(pet(kit, mirror(egg([0.0075, 0, 0], [0.007, 0.007, 0.018])), [-0.02, -0.012, -0.024], [0.02, 0.012, 0.024], kit.shiny('#4b4d57'), 0.0036), way * 0.018, 0.046, 0.022)),
        at(drum(0.0095, 0.13, kit.plain('#8a5a32'), 0.0095, 14), 0, 0.036, 0.018, 0, 0, PI / 2),
        at(drum(0.012, 0.04, kit.plain('#8a5a32'), 0.0095, 14), 0, 0.016, 0.018),
        at(drum(0.05, 0.01, kit.plain('#6f4626'), 0.046, 24), 0, 0.004, 0.018),
      ),
      at(
        group(
          pet(kit, egg([0, 0, 0], [0.042, 0.042, 0.042]), [-0.055, -0.055, -0.055], [0.055, 0.055, 0.055]),
          pair((way) => at(sphere(0.022, kit.plain('#fff6ea'), 16, 12), way * 0.022, 0.0, 0.022)),
          eyes(kit, 0.032, 0.008, 0.036, 0.0072),
          pet(kit, blend(0.008, rope(0.01, 0.0185, 0.004, [0, 0.0, 0.036], [0, 0.002, 0.056], [0, -0.022, 0.064]), egg([0, -0.016, 0.044], [0.011, 0.011, 0.012])), [-0.03, -0.04, 0.02], [0.03, 0.03, 0.085], kit.shiny('#2b2d36'), 0.0042),
        ),
        0, 0.19, 0.01,
      ),
    ),
  tartaruga: (kit) =>
    alive(
      group(
        pet(kit, carved(both(0.01, egg([0, 0.034, -0.012], [0.082, 0.07, 0.09]), (_, y) => 0.028 - y), (x, _, z) => 0.003 * max(0, 1 - min(abs(sin(x * 38 + z * 22)), abs(sin(x * 38 - z * 22)), abs(sin(z * 44))) * 5)), [-0.1, 0.01, -0.12], [0.1, 0.12, 0.09], kit.shiny('b')),
        pet(kit, blend(0.02, both(0.008, egg([0, 0.028, -0.012], [0.088, 0.018, 0.095]), below(0.036)), mirror(pill([0.058, 0.024, 0.044], [0.078, 0.008, 0.062], 0.0185)), mirror(pill([0.056, 0.024, -0.066], [0.074, 0.008, -0.082], 0.0165)), pill([0, 0.024, -0.09], [0, 0.018, -0.122], 0.011, 0.004)), [-0.11, -0.014, -0.13], [0.11, 0.06, 0.1]),
      ),
      at(
        group(
          pet(kit, blend(0.02, egg([0, 0, 0.012], [0.036, 0.034, 0.034]), pill([0, -0.02, -0.022], [0, -0.03, -0.044], 0.018)), [-0.05, -0.055, -0.07], [0.05, 0.05, 0.06]),
          eyes(kit, 0.018, 0.012, 0.038, 0.0085),
          at(ring(0.0125, 0.0018, kit.plain('#1c3b2a'), PI * 0.7, 14), 0, -0.0055, 0.0445, 0.0, 0, PI + 0.48),
        ),
        0, 0.072, 0.094,
      ),
    ),
  dragaozinho: (kit) => {
    const wing = outline([[0, 0], [0.026, 0.05], [0.07, 0.058], [0.056, 0.026], [0.05, 0.002], [0.03, 0.008], [0.016, -0.014]]);
    const flaps = [1, -1].map((way) => {
      const one = group(plate(wing, 0.004, kit.cloth('b')));
      one.scale.x = way;
      return at(group(one), way * 0.02, 0.09, -0.044);
    });
    return alive(
      group(
        pet(kit, blend(0.024, egg([0, 0.062, 0], [0.054, 0.066, 0.052]), mirror(egg([0.036, 0.014, 0.024], [0.022, 0.016, 0.032])), rope(0.02, 0.03, 0.005, [0, 0.036, -0.04], [0.03, 0.018, -0.086], [0.08, 0.02, -0.1], [0.108, 0.05, -0.086]), mirror(pill([0.044, 0.078, 0.022], [0.052, 0.054, 0.05], 0.0135, 0.0125))), [-0.08, -0.012, -0.13], [0.13, 0.14, 0.08]),
        pet(kit, both(0.005, carved(egg([0, 0.056, 0.012], [0.038, 0.05, 0.046]), (_, y) => 0.0018 * sin(y * 330)), (_, __, z) => 0.026 - z), [-0.05, 0, 0.01], [0.05, 0.12, 0.07], kit.cloth('b'), 0.0046),
        ...flaps,
      ),
      at(
        group(
          pet(kit, blend(0.022, egg([0, 0.004, 0], [0.056, 0.052, 0.05]), egg([0, -0.016, 0.04], [0.036, 0.024, 0.03]), mirror(pill([0.026, 0.04, -0.012], [0.038, 0.076, -0.03], 0.0115, 0.0025))), [-0.075, -0.055, -0.06], [0.075, 0.09, 0.085]),
          ...[-0.02, 0.006, 0.034].map((z, i) => at(drum(0.011, 0.024, kit.cloth('b'), 0.0008, 10), 0, 0.052 - abs(i - 1) * 0.007, -z * 0.9, -z * 6)),
          eyes(kit, 0.026, 0.012, 0.041, 0.0118),
          pair((way) => at(sphere(0.003, kit.plain('#14151c'), 8, 6), way * 0.011, -0.007, 0.0665)),
        ),
        0, 0.158, 0.012,
      ),
      (seconds) => {
        const flap = 0.35 + 0.45 * sin(seconds * 7) * max(0, sin(seconds * 0.9));
        flaps[0]!.rotation.y = flap;
        flaps[1]!.rotation.y = -flap;
      },
    );
  },
  coelho: (kit) =>
    alive(
      group(
        pet(kit, carved(blend(0.024, egg([0, 0.056, -0.008], [0.056, 0.06, 0.058]), mirror(egg([0.034, 0.012, 0.034], [0.018, 0.0135, 0.036])), mirror(pill([0.022, 0.05, 0.044], [0.018, 0.034, 0.058], 0.0125)), ball([0, 0.04, -0.066], 0.022)), curly(0.0012, 260)), [-0.075, -0.008, -0.095], [0.075, 0.13, 0.08]),
        pet(kit, egg([0, 0.056, 0.032], [0.032, 0.036, 0.022]), [-0.045, 0.01, 0.0], [0.045, 0.1, 0.065], kit.cloth('b'), 0.005),
      ),
      at(
        group(
          pet(kit, blend(0.012, egg([0, 0, 0], [0.05, 0.046, 0.046]), mirror(egg([0.012, -0.017, 0.038], [0.0165, 0.0135, 0.014])), pill([0.022, 0.034, -0.006], [0.036, 0.118, -0.012], 0.0145, 0.0165), pill([-0.022, 0.034, -0.006], [-0.034, 0.092, -0.006], 0.0145, 0.0165), pill([-0.034, 0.092, -0.006], [-0.056, 0.078, 0.014], 0.0165, 0.0145)), [-0.08, -0.06, -0.06], [0.07, 0.15, 0.065]),
          at(pet(kit, egg([0, 0, 0], [0.0085, 0.036, 0.005]), [-0.02, -0.05, -0.01], [0.02, 0.05, 0.01], kit.cloth('#ffb3c4'), 0.004), 0.031, 0.084, 0.0045, 0, 0, -0.14),
          at(sphere(0.0055, kit.shiny('#ef7f95'), 10, 8), 0, -0.0085, 0.05),
          eyes(kit, 0.025, 0.006, 0.038, 0.0092),
          at(softBox([0.012, 0.011, 0.004], 0.0015, kit.shiny('#ffffff'), 2), 0, -0.03, 0.046),
        ),
        0, 0.14, 0.012,
      ),
    ),
  peixinho: (kit) => {
    const fish = group(
      pet(kit, blend(0.014, egg([0, 0, 0], [0.032, 0.022, 0.016]), both(0.004, pill([-0.03, 0, 0], [-0.058, 0, 0], 0.005, 0.02), (_, __, z) => abs(z) - 0.0045), both(0.003, pill([0.0, 0.014, 0], [-0.012, 0.03, 0], 0.012, 0.004), (_, __, z) => abs(z) - 0.004)), [-0.09, -0.035, -0.025], [0.045, 0.045, 0.025], kit.shiny('a'), 0.0042),
      ...[1, -1].map((way) => group(at(sphere(0.0062, kit.shiny('#ffffff'), 10, 8), 0.018, 0.006, way * 0.0115), at(sphere(0.0036, kit.shiny('#14151c'), 8, 6), 0.02, 0.006, way * 0.0162))),
      at(softBox([0.008, 0.03, 0.03], 0.003, kit.shiny('b'), 2), 0.002, 0, 0),
    );
    const bubbles = Array.from({ length: 4 }, (_, i) => at(sphere(0.0035 + i * 0.0008, kit.glass('#ffffff', 0.6), 8, 6), 0.03 - i * 0.012, 0.08, 0.01 * i - 0.01));
    return live(
      group(
        at(sphere(0.082, kit.glass('#d8f1ff', 0.2), 36, 24), 0, 0.088, 0),
        at(ring(0.05, 0.005, kit.glass('#ffffff', 0.55), PI * 2, 36), 0, 0.152, 0, PI / 2),
        mesh(solid(both(0.002, ball([0, 0.088, 0], 0.078), below(0.13)), [-0.09, 0.0, -0.09], [0.09, 0.14, 0.09], 0.0075), kit.glass('#4fb4ff', 0.34)),
        mesh(solid(both(0.003, ball([0, 0.088, 0], 0.077), carved(below(0.03), (x, _, z) => 0.002 * sin(x * 200) * sin(z * 220))), [-0.07, 0.0, -0.07], [0.07, 0.045, 0.07], 0.005), kit.plain('#f0c98a')),
        ...[-0.034, 0.036].map((x, i) => at(pet(kit, rope(0.006, 0.005, 0.0025, [0, 0, 0], [0.006, 0.026, 0], [-0.004, 0.052, 0], [0.004, 0.075, 0]), [-0.015, -0.01, -0.01], [0.015, 0.085, 0.01], kit.plain('#37a35c'), 0.0036), x, 0.026, -0.022 + i * 0.006)),
        fish,
        ...bubbles,
        at(drum(0.05, 0.012, kit.shiny('b'), 0.044, 32), 0, 0.006, 0),
      ),
      (seconds) => {
        const turn = seconds * 0.9;
        at(fish, cos(turn) * 0.03, 0.088 + 0.01 * sin(seconds * 1.7), sin(turn) * 0.03, 0, -turn - PI / 2 + PI, 0);
        bubbles.forEach((one, i) => {
          one.position.y = 0.05 + ((seconds * 0.05 + i * 0.021) % 0.08);
        });
      },
    );
  },
  plantinha: (kit) => {
    const plant = group(
      pet(kit, carved(blend(0.012, pill([0, 0, 0], [0, 0.085, 0], 0.031, 0.029), rope(0.012, 0.0145, 0.013, [0.02, 0.034, 0], [0.056, 0.036, 0], [0.06, 0.07, 0]), rope(0.012, 0.0135, 0.012, [-0.02, 0.052, 0], [-0.052, 0.054, 0], [-0.055, 0.082, 0])), (x, _, z) => 0.0024 * sin(atan2(x, z) * 12)), [-0.08, -0.02, -0.045], [0.085, 0.13, 0.045], kit.plain('a'), 0.0048),
      at(flower(kit, 0.022, 'b'), 0.004, 0.122, 0.006, -0.5),
      eyes(kit, 0.012, 0.062, 0.0305, 0.0062),
      at(ring(0.0085, 0.0017, kit.plain('#14151c'), PI * 0.8, 14), 0, 0.053, 0.0335, 0, 0, PI + 0.32),
      ...[1, -1].map((way) => {
        const pink = at(sphere(0.0062, kit.plain('#ff9db0'), 10, 8), way * 0.021, 0.0525, 0.0265);
        pink.scale.z = 0.4;
        return pink;
      }),
    );
    return live(
      group(
        turned([[0, 0.002], [0.04, 0.002], [0.052, 0.056], [0.058, 0.057], [0.059, 0.074], [0.05, 0.075], [0.047, 0.066], [0, 0.066]], kit.plain('#cf6a3c')),
        at(drum(0.047, 0.006, kit.plain('#4a2f1e'), 0.047), 0, 0.066, 0),
        at(plant, 0, 0.086, 0),
      ),
      (seconds) => {
        plant.rotation.z = 0.09 * sin(seconds * 2.2);
        plant.scale.y = 1 + 0.03 * sin(seconds * 4.4);
      },
    );
  },
  drone: (kit) => {
    const blades = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) =>
      at(group(drum(0.034, 0.0015, kit.glass('#ffffff', 0.3), 0.034, 28), softBox([0.064, 0.002, 0.008], 0.0008, kit.plain('#23242c'), 1)), x! * 0.075, 0.032, z! * 0.055),
    );
    const eye = at(group(at(drum(0.021, 0.012, kit.shiny('#14151c'), 0.021, 28), 0, 0, 0, PI / 2), at(drum(0.014, 0.004, kit.glow('b', 1), 0.014, 24), 0, 0, 0.0065, PI / 2), at(sphere(0.004, kit.light('#ffffff'), 8, 6), -0.005, 0.005, 0.0095)), 0, 0.002, 0.04);
    const body = group(
      pet(kit, blend(0.016, egg([0, 0, 0], [0.047, 0.031, 0.043]), ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => pill([0, 0.006, 0], [x! * 0.075, 0.016, z! * 0.055], 0.009, 0.0085))), [-0.1, -0.045, -0.08], [0.1, 0.05, 0.08], kit.shiny('a'), 0.005),
      eye,
      ...blades,
    );
    return live(at(group(body), 0, 0, 0), (seconds) => {
      at(body, 0.02 * sin(seconds * 0.9), 0.42 + 0.02 * sin(seconds * 1.9), 0.02, 0.05, 0.3 * sin(seconds * 0.6), 0.07 * sin(seconds * 1.3));
      blades.forEach((one, i) => {
        one.rotation.y = seconds * 26 * (i % 2 ? 1 : -1);
      });
    });
  },
  passarinho: (kit) => {
    const flaps = [1, -1].map((way) => {
      const one = pet(kit, both(0.003, egg([0.026, 0, -0.004], [0.033, 0.0075, 0.02]), () => -1), [-0.01, -0.014, -0.03], [0.065, 0.014, 0.022], kit.cloth('b'), 0.0042);
      one.scale.x = way;
      return at(group(one), way * 0.022, 0.006, 0);
    });
    const body = group(
      pet(kit, blend(0.016, egg([0, 0, 0], [0.033, 0.03, 0.036]), egg([0, 0.021, 0.022], [0.026, 0.0245, 0.0245]), both(0.003, pill([0, 0.0, -0.03], [0, 0.008, -0.07], 0.0145, 0.019), (_, y, z) => abs(y - 0.004 + z * 0.1) - 0.0045)), [-0.045, -0.04, -0.1], [0.045, 0.055, 0.055], undefined, 0.0046),
      pet(kit, egg([0, -0.006, 0.012], [0.0255, 0.0255, 0.027]), [-0.035, -0.04, -0.02], [0.035, 0.03, 0.05], kit.cloth('#fff4e2'), 0.0044),
      at(drum(0.0062, 0.0175, kit.shiny('#f0a52e'), 0.0003, 10), 0, 0.0185, 0.052, PI / 2),
      eyes(kit, 0.0135, 0.0265, 0.0405, 0.0052),
      ...flaps,
    );
    return live(group(body), (seconds) => {
      at(body, 0.05 * sin(seconds * 0.8), 0.5 + 0.03 * sin(seconds * 2.1), 0.02 + 0.03 * cos(seconds * 0.8), 0, 0.6 * cos(seconds * 0.8), 0.12 * sin(seconds * 1.6));
      flaps[0]!.rotation.z = 0.75 * sin(seconds * 17);
      flaps[1]!.rotation.z = -0.75 * sin(seconds * 17);
    });
  },
  robozinho: (kit) => {
    const face = kit.picture(128, 96, (pen, [, b], w, h) => {
      pen.fillStyle = '#0b1230';
      pen.fillRect(0, 0, w, h);
      pen.fillStyle = pen.strokeStyle = tone(b, 0.35);
      for (const way of [-1, 1]) {
        pen.beginPath();
        pen.ellipse(w / 2 + way * 26, h * 0.42, 10, 14, 0, 0, PI * 2);
        pen.fill();
      }
      pen.lineWidth = 7;
      pen.lineCap = 'round';
      pen.beginPath();
      pen.arc(w / 2, h * 0.52, 17, 0.4, PI - 0.4);
      pen.stroke();
    }, { bright: true });
    const wheels = [1, -1].map((way) => at(group(at(drum(0.028, 0.02, kit.plain('#23242c'), 0.028, 28), 0, 0, 0, 0, 0, PI / 2), at(drum(0.012, 0.022, kit.metal('#c9ced6'), 0.012, 6), 0, 0, 0, 0, 0, PI / 2)), way * 0.052, 0.028, 0));
    return alive(
      group(at(softBox([0.082, 0.07, 0.07], 0.016, kit.shiny('a'), 4), 0, 0.066, 0), ...wheels, at(drum(0.012, 0.004, kit.glow('b', 0.8), 0.012, 20), 0.018, 0.07, 0.0355, PI / 2)),
      at(
        group(
          softBox([0.112, 0.084, 0.078], 0.02, kit.shiny('a'), 4),
          at(mesh(sheet(1, 1, [1, 1], (u, v) => [(u - 0.5) * 0.084, (0.5 - v) * 0.058, 0]), face), 0, 0, 0.0398),
          at(drum(0.0024, 0.034, kit.metal('#c9ced6'), 0.0024, 8), 0, 0.058, 0),
          at(sphere(0.0085, kit.glow('b', 0.9), 12, 8), 0, 0.078, 0),
          pair((way) => at(drum(0.015, 0.01, kit.plain('b'), 0.015, 20), way * 0.06, 0, 0, 0, 0, PI / 2)),
        ),
        0, 0.152, 0,
      ),
      (seconds) => wheels.forEach((one) => one.rotateX(0.02 * sin(seconds))),
    );
  },
};
/** Who flies does not stand on the ground. */
export const FLYING: ReadonlySet<string> = new Set(['drone', 'passarinho']);
export { gem };
