import { BufferAttribute, BufferGeometry, Mesh } from 'three';
import type { Kit } from './fabric';
import { live } from './head';
import { FALL, SHADE, STEP } from './cape-fall';
import { isLight } from './quality';
import { group } from './shapes';

/*
 * The cape of the realistic robot. How it falls is not drawn here: a cloth was let fall on this same
 * robot, over its shoulders and behind its arms, and cape-fall.ts keeps where it came to rest. Here it is
 * read, edged all round, and moved a little by the wind and by what the robot does.
 */

/** The points of the cloth that are kept, across it and from the neck to the hem. */
const [ACROSS, DOWN] = [49, 25];
const EDGE = 0.0052;
const { cos, max, PI, sin, sqrt } = Math;

/** How far from its middle what is worn under it goes, that way and at that height. */
export type Room = (x: number, y: number, z: number) => number;

const read = (text: string) => Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));
/** Between four in a row, softly: the two in the middle and how they come from the others. */
const soft = (a: number, b: number, c: number, d: number, t: number) =>
  b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));

/** Where each point rests: a grid as fine as it is asked for. */
function rest(fine: number) {
  const kept = new Float32Array(ACROSS * DOWN * 3);
  const bytes = new DataView(read(FALL).buffer);
  // The first row is where each one is; the others, how far they are from the one above.
  for (let i = 0; i < ACROSS * 3; i += 1) kept[i] = bytes.getInt16(i * 2, true) * STEP;
  for (let i = ACROSS * 3; i < kept.length; i += 1)
    kept[i] = kept[i - ACROSS * 3]! + bytes.getInt8(ACROSS * 3 + i) * STEP;
  const [across, down] = [(ACROSS - 1) * fine + 1, (DOWN - 1) * fine + 1];
  if (fine === 1) return { across, down, at: kept };
  const at = new Float32Array(across * down * 3);
  const get = (i: number, j: number, k: number) => {
    // Past the edge it goes on as it was going.
    if (i < 0) return 2 * kept[j * ACROSS * 3 + k]! - kept[(j * ACROSS + 1) * 3 + k]!;
    if (i >= ACROSS) return 2 * kept[(j * ACROSS + ACROSS - 1) * 3 + k]! - kept[(j * ACROSS + ACROSS - 2) * 3 + k]!;
    return kept[(j * ACROSS + i) * 3 + k]!;
  };
  const row = (x: number, j: number, k: number) => {
    const i = Math.min(ACROSS - 2, Math.floor(x));
    return soft(get(i - 1, j, k), get(i, j, k), get(i + 1, j, k), get(i + 2, j, k), x - i);
  };
  for (let q = 0; q < down; q += 1)
    for (let p = 0; p < across; p += 1)
      for (let k = 0; k < 3; k += 1) {
        const j = Math.min(DOWN - 2, Math.floor(q / fine));
        const x = p / fine;
        const [b, c] = [row(x, j, k), row(x, j + 1, k)];
        const a = j ? row(x, j - 1, k) : 2 * b - c;
        const d = j + 2 < DOWN ? row(x, j + 2, k) : 2 * c - b;
        at[(q * across + p) * 3 + k] = soft(a, b, c, d, q / fine - j);
      }
  return { across, down, at };
}

/** How much light gets to each side of the cloth, from what is around it: kept at every other point. */
function shade(across: number, down: number, inside: boolean) {
  const [wide, tall] = [(ACROSS + 1) / 2, (DOWN + 1) / 2];
  const kept = read(SHADE).subarray(inside ? wide * tall : 0);
  const colors = new Float32Array(across * down * 3);
  for (let q = 0; q < down; q += 1)
    for (let p = 0; p < across; p += 1) {
      const [x, y] = [(p / (across - 1)) * (wide - 1), (q / (down - 1)) * (tall - 1)];
      const [i, j] = [Math.min(wide - 2, Math.floor(x)), Math.min(tall - 2, Math.floor(y))];
      const [s, t] = [x - i, y - j];
      const [a, b, c, d] = [kept[j * wide + i]!, kept[j * wide + i + 1]!, kept[(j + 1) * wide + i]!, kept[(j + 1) * wide + i + 1]!];
      const much = ((a * (1 - s) + b * s) * (1 - t) + (c * (1 - s) + d * s) * t) / 255;
      colors.fill(much, (q * across + p) * 3, (q * across + p) * 3 + 3);
    }
  return new BufferAttribute(colors, 3);
}

/** The cape: the cloth from both sides, and the ribbon sewn round it. */
export function cape(kit: Kit) {
  const fine = isLight() ? 1 : 2;
  const { across, down, at } = rest(fine);
  const first = at.slice();
  const many = across * down;
  const [place, normal] = [new Float32Array(at), new Float32Array(many * 3)];
  const uvs = new Float32Array(many * 2);
  const faces: number[] = [];
  for (let j = 0; j < down; j += 1)
    for (let i = 0; i < across; i += 1) {
      const here = j * across + i;
      uvs.set([(i / (across - 1)) * 9, (j / (down - 1)) * 5.6], here * 2);
      if (i === across - 1 || j === down - 1) continue;
      faces.push(here, here + 1, here + across, here + 1, here + across + 1, here + across);
    }
  const [position, facing] = [new BufferAttribute(place, 3), new BufferAttribute(normal, 3)];
  const uv = new BufferAttribute(uvs, 2);
  const side = (inside: boolean) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', position);
    geometry.setAttribute('normal', facing);
    geometry.setAttribute('uv', uv);
    geometry.setAttribute('color', shade(across, down, inside));
    geometry.setIndex(faces);
    return new Mesh(geometry, kit.woven('a', inside));
  };

  /** Which way the cloth looks at each point. */
  const face = () => {
    for (let j = 0; j < down; j += 1)
      for (let i = 0; i < across; i += 1) {
        const a = (j * across + max(0, i - 1)) * 3;
        const b = (j * across + Math.min(across - 1, i + 1)) * 3;
        const c = (max(0, j - 1) * across + i) * 3;
        const d = (Math.min(down - 1, j + 1) * across + i) * 3;
        const [p, q, r] = [place[b]! - place[a]!, place[b + 1]! - place[a + 1]!, place[b + 2]! - place[a + 2]!];
        const [s, t, u] = [place[d]! - place[c]!, place[d + 1]! - place[c + 1]!, place[d + 2]! - place[c + 2]!];
        const [x, y, z] = [q * u - r * t, r * s - p * u, p * t - q * s];
        const size = sqrt(x * x + y * y + z * z) || 1;
        const here = (j * across + i) * 3;
        normal[here] = x / size;
        normal[here + 1] = y / size;
        normal[here + 2] = z / size;
      }
  };
  face();
  const still = normal.slice();

  // The ribbon: down one side, along the hem and up the other.
  const path = [
    ...Array.from({ length: down }, (_, j) => j * across),
    ...Array.from({ length: across - 2 }, (_, i) => (down - 1) * across + i + 1),
    ...Array.from({ length: down }, (_, j) => (down - j) * across - 1),
  ];
  const round = isLight() ? 6 : 10;
  const ribbon = new BufferGeometry();
  const [edge, out] = [new Float32Array(path.length * round * 3), new Float32Array(path.length * round * 3)];
  const turns: number[] = [];
  for (let i = 0; i < path.length - 1; i += 1)
    for (let k = 0; k < round; k += 1) {
      const [a, b] = [i * round + k, i * round + ((k + 1) % round)];
      turns.push(a, b, a + round, b, b + round, a + round);
    }
  ribbon.setAttribute('position', new BufferAttribute(edge, 3));
  ribbon.setAttribute('normal', new BufferAttribute(out, 3));
  ribbon.setIndex(turns);
  const sew = () => {
    path.forEach((here, i) => {
      const [a, b] = [path[max(0, i - 1)]! * 3, path[Math.min(path.length - 1, i + 1)]! * 3];
      let [x, y, z] = [place[b]! - place[a]!, place[b + 1]! - place[a + 1]!, place[b + 2]! - place[a + 2]!];
      const size = sqrt(x * x + y * y + z * z) || 1;
      [x, y, z] = [x / size, y / size, z / size];
      const [n, m, o] = [normal[here * 3]!, normal[here * 3 + 1]!, normal[here * 3 + 2]!];
      const [p, q, r] = [y * o - z * m, z * n - x * o, x * m - y * n];
      const wide = i && i < path.length - 1 ? EDGE : EDGE * 0.4;
      for (let k = 0; k < round; k += 1) {
        const [c, s] = [cos((k / round) * PI * 2), sin((k / round) * PI * 2)];
        const to = (i * round + k) * 3;
        const way = [n * c + p * s, m * c + q * s, o * c + r * s];
        for (let e = 0; e < 3; e += 1) {
          out[to + e] = way[e]!;
          edge[to + e] = place[here * 3 + e]! + way[e]! * wide;
        }
      }
    });
  };
  sew();

  /** Over a skirt or a long coat it opens as much as they need, and as little as that. */
  const over = (room: Room | null) => {
    const push = new Float32Array(many);
    const wide = (here: number) => sqrt(first[here * 3]! ** 2 + first[here * 3 + 2]! ** 2);
    for (let i = 0; room && i < across; i += 1) {
      const own = Array.from({ length: down }, (_, j) => wide(j * across + i));
      const need = own.map((r, j) => {
        const here = (j * across + i) * 3;
        return j ? max(r, room(first[here]!, first[here + 1]!, first[here + 2]!) + 0.014) : r;
      });
      let last = down - 1;
      while (last >= 0 && need[last]! <= own[last]! + 0.001) last -= 1;
      // A cloth held out is tight from where it hangs to there, and falls straight after.
      for (let from = 0; from < last; ) {
        let to = from + 1;
        const slope = (j: number) => (need[j]! - need[from]!) / (j - from);
        for (let j = from + 2; j <= last; j += 1) if (slope(j) >= slope(to)) to = j;
        const [much, start] = [slope(to), need[from]!];
        for (let j = from + 1; j < to; j += 1) need[j] = start + much * (j - from);
        from = to;
      }
      for (let j = 1; j < down; j += 1)
        push[j * across + i] = (last > 0 && j > last ? max(need[j]!, need[last]!) : need[j]!) - own[j]!;
    }
    // What is beside it goes along.
    for (let turn = 0; room && turn < 4 * fine; turn += 1) {
      const was = push.slice();
      for (let here = across; here < many; here += 1) {
        const i = here % across;
        push[here] = max(was[here]!, (was[here - (i ? 1 : 0)]! + was[here + (i < across - 1 ? 1 : 0)]!) / 2);
      }
    }
    for (let here = 0; here < many; here += 1) {
      const [x, z] = [first[here * 3]!, first[here * 3 + 2]!];
      const far = sqrt(x * x + z * z) || 1;
      at[here * 3] = x + (x / far) * push[here]!;
      at[here * 3 + 2] = z + (z / far) * push[here]!;
    }
    place.set(at);
    face();
    still.set(normal);
    sew();
  };

  const cloth = [side(false), side(true)] as const;
  const sewn = new Mesh(ribbon, kit.plain('b'));
  // It never leaves the robot, and to measure it at each move would cost more than to draw it.
  for (const one of [...cloth, sewn]) one.frustumCulled = false;
  const all = group(...cloth, sewn);
  all.userData.over = over;
  return live(all, (seconds, sway, fall) => {
    const rise = max(0, -fall);
    for (let j = 1; j < down; j += 1) {
      const far = j / (down - 1);
      const much = far ** 1.7;
      for (let i = 0; i < across; i += 1) {
        const here = (j * across + i) * 3;
        const wide = (i / (across - 1) - 0.5) * 2;
        // The wind only takes it away from the robot, never into it.
        const wind = much * (0.011 + 0.011 * sin(seconds * 1.5 - far * 2.6 + wide * 2.4) + 0.005 * sin(seconds * 2.7 - far * 4 - wide * 5) + rise * 0.16);
        place[here] = at[here]! + still[here]! * wind + much * (sway * 0.14 + 0.008 * sin(seconds * 0.9));
        place[here + 1] = at[here + 1]! + still[here + 1]! * wind + much * rise * 0.2;
        place[here + 2] = at[here + 2]! + still[here + 2]! * wind - much * rise * 0.08;
      }
    }
    face();
    sew();
    position.needsUpdate = facing.needsUpdate = true;
    ribbon.attributes.position!.needsUpdate = ribbon.attributes.normal!.needsUpdate = true;
  });
}
