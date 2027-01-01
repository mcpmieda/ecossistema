import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  type Material,
  type Object3D,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { isLight, sides, stride } from './quality';

/*
 * What the clothes are made of. Soft things (hair, hats, shoes, animals) are described by how far each
 * point is from their surface, and only then become triangles: they join without a seam, as something
 * moulded. Nothing is downloaded.
 */

/** How far a point is from a surface, in metres: negative inside. */
export type Field = (x: number, y: number, z: number) => number;
export type P3 = readonly [x: number, y: number, z: number];

const { abs, atan2, ceil, cos, max, min, PI, sin, sqrt } = Math;
const long = (x: number, y: number, z: number) => sqrt(x * x + y * y + z * z);

export const ball =
  ([a, b, c]: P3, r: number): Field =>
  (x, y, z) =>
    long(x - a, y - b, z - c) - r;
export const egg =
  ([a, b, c]: P3, [p, q, r]: P3): Field =>
  (x, y, z) => {
    const [i, j, k] = [(x - a) / p, (y - b) / q, (z - c) / r];
    const near = long(i, j, k);
    return near < 1e-6 ? -min(p, q, r) : (near * (near - 1)) / long(i / p, j / q, k / r);
  };
/** A stick with round ends, which may be thinner at one of them. */
export const pill = ([a, b, c]: P3, [d, e, f]: P3, r: number, end = r): Field => {
  const [u, v, w] = [d - a, e - b, f - c];
  const all = u * u + v * v + w * w || 1e-9;
  return (x, y, z) => {
    const [i, j, k] = [x - a, y - b, z - c];
    const share = max(0, min(1, (i * u + j * v + k * w) / all));
    return long(i - u * share, j - v * share, k - w * share) - (r + (end - r) * share);
  };
};
/** A box with round edges, from its middle to its sides. */
export const block =
  ([a, b, c]: P3, [p, q, r]: P3, round = 0.01): Field =>
  (x, y, z) => {
    const i = abs(x - a) - p + round;
    const j = abs(y - b) - q + round;
    const k = abs(z - c) - r + round;
    return long(max(i, 0), max(j, 0), max(k, 0)) + min(max(i, j, k), 0) - round;
  };
/** A ring lying flat. */
export const hoop =
  ([a, b, c]: P3, wide: number, r: number): Field =>
  (x, y, z) => {
    const out = sqrt((x - a) ** 2 + (z - c) ** 2) - wide;
    return sqrt(out * out + (y - b) ** 2) - r;
  };
export const above =
  (level: number): Field =>
  (_, y) =>
    level - y;
export const below =
  (level: number): Field =>
  (_, y) =>
    y - level;

const melt = (a: number, b: number, soft: number) => {
  const near = max(soft - abs(a - b), 0) / soft;
  return min(a, b) - near * near * soft * 0.25;
};
/** Together, melted where they meet. */
export const blend = (soft: number, ...all: readonly Field[]): Field => {
  const [first, ...rest] = all as [Field, ...Field[]];
  return (x, y, z) => rest.reduce((so, next) => melt(so, next(x, y, z), soft), first(x, y, z));
};
/** What is in both. */
export const both = (soft: number, ...all: readonly Field[]): Field => {
  const [first, ...rest] = all as [Field, ...Field[]];
  return (x, y, z) => rest.reduce((so, next) => -melt(-so, -next(x, y, z), soft), first(x, y, z));
};
export const carve =
  (soft: number, from: Field, by: Field): Field =>
  (x, y, z) =>
    -melt(-from(x, y, z), by(x, y, z), soft);
/** The same on both sides. */
export const mirror =
  (field: Field): Field =>
  (x, y, z) =>
    field(abs(x), y, z);
/** With a relief over it: locks of hair, wool, folds. */
export const carved =
  (field: Field, relief: Field): Field =>
  (x, y, z) =>
    field(x, y, z) + relief(x, y, z);
/** A stick through many points. */
export const rope = (soft: number, r: number, end: number, ...points: readonly P3[]): Field => {
  const last = points.length - 1;
  return blend(
    soft,
    ...points
      .slice(1)
      .map((to, i) =>
        pill(points[i]!, to, r + ((end - r) * i) / last, r + ((end - r) * (i + 1)) / last),
      ),
  );
};

/** The corners of a cell and the pairs of them with an edge between. */
const EDGES = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((a) =>
  [1, 2, 4].filter((bit) => !(a & bit)).map((bit) => [a, a | bit] as const),
);
/** From the largest block of dots measured at once to the smallest. */
const BLOCK = 8;

/** The triangles of a field inside a box of space, a dot at every `fine` or a little more. */
export function solid(field: Field, low: P3, high: P3, fine: number): BufferGeometry {
  const step = fine * stride();
  const [nx, ny, nz] = [0, 1, 2].map((i) => ceil((high[i]! - low[i]!) / step) + 1) as [
    number,
    number,
    number,
  ];
  const [x0, y0, z0] = low;
  const all = new Float32Array(nx * ny * nz);
  const row = nx;
  const floor = nx * ny;
  // Far from the surface one measure is worth a whole block; near it, the block is opened in smaller ones.
  const measure = (i: number, j: number, k: number, size: number) => {
    if (i >= nx || j >= ny || k >= nz) return;
    const half = (size - 1) / 2;
    const middle = field(x0 + (i + half) * step, y0 + (j + half) * step, z0 + (k + half) * step);
    const [toI, toJ, toK] = [min(nx, i + size), min(ny, j + size), min(nz, k + size)];
    if (abs(middle) > (half * 2 + 1.6) * step) {
      for (let c = k; c < toK; c += 1)
        for (let b = j; b < toJ; b += 1) {
          const from = b * row + c * floor;
          all.fill(middle, from + i, from + toI);
        }
      return;
    }
    if (size > 2) {
      const next = size / 2;
      for (let c = k; c < toK; c += next)
        for (let b = j; b < toJ; b += next)
          for (let a = i; a < toI; a += next) measure(a, b, c, next);
      return;
    }
    for (let c = k; c < toK; c += 1)
      for (let b = j; b < toJ; b += 1)
        for (let a = i; a < toI; a += 1)
          all[a + b * row + c * floor] = field(x0 + a * step, y0 + b * step, z0 + c * step);
  };
  for (let k = 0; k < nz; k += BLOCK)
    for (let j = 0; j < ny; j += BLOCK) for (let i = 0; i < nx; i += BLOCK) measure(i, j, k, BLOCK);

  const places: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const at = new Int32Array(all.length).fill(-1);
  const corners = [0, 1, row, row + 1, floor, floor + 1, floor + row, floor + row + 1];
  const tiny = step * 0.5;
  for (let k = 0; k < nz - 1; k += 1)
    for (let j = 0; j < ny - 1; j += 1)
      for (let i = 0; i < nx - 1; i += 1) {
        const cell = i + j * row + k * floor;
        let inside = 0;
        for (let c = 0; c < 8; c += 1) if (all[cell + corners[c]!]! < 0) inside += 1;
        if (inside === 0 || inside === 8) continue;
        let [x, y, z, many] = [0, 0, 0, 0];
        for (const [a, b] of EDGES) {
          const p = all[cell + corners[a]!]!;
          const q = all[cell + corners[b]!]!;
          if (p < 0 === q < 0) continue;
          const share = p / (p - q);
          x += (a & 1) + ((b & 1) - (a & 1)) * share;
          y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * share;
          z += (a >> 2) + ((b >> 2) - (a >> 2)) * share;
          many += 1;
        }
        x = x0 + (i + x / many) * step;
        y = y0 + (j + y / many) * step;
        z = z0 + (k + z / many) * step;
        // Four measures round it tell where the surface looks and how far it still is.
        const one = field(x + tiny, y - tiny, z - tiny);
        const two = field(x - tiny, y - tiny, z + tiny);
        const three = field(x - tiny, y + tiny, z - tiny);
        const four = field(x + tiny, y + tiny, z + tiny);
        const [dx, dy, dz] = [one - two - three + four, three + four - one - two, two + four - one - three];
        const size = long(dx, dy, dz) || 1;
        const off = max(-step / 2, min(step / 2, (one + two + three + four) / 4));
        at[cell] = places.length / 3;
        places.push(x - (dx / size) * off, y - (dy / size) * off, z - (dz / size) * off);
        normals.push(dx / size, dy / size, dz / size);
        uvs.push(atan2(x, z) * 0.14, y);
      }
  const faces: number[] = [];
  const ways = [
    [1, row, floor],
    [row, floor, 1],
    [floor, 1, row],
  ] as const;
  for (let k = 1; k < nz - 1; k += 1)
    for (let j = 1; j < ny - 1; j += 1)
      for (let i = 1; i < nx - 1; i += 1) {
        const cell = i + j * row + k * floor;
        const isIn = all[cell]! < 0;
        for (const [along, u, v] of ways) {
          if (all[cell + along]! < 0 === isIn) continue;
          const [a, b, c, d] = [at[cell]!, at[cell - u]!, at[cell - u - v]!, at[cell - v]!];
          if (isIn) faces.push(a, b, c, a, c, d);
          else faces.push(a, c, b, a, d, c);
        }
      }
  return geometryOf(places, normals, uvs, faces);
}

function geometryOf(
  places: ArrayLike<number>,
  normals: ArrayLike<number>,
  uvs: ArrayLike<number>,
  faces: number[],
) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(Float32Array.from(places), 3));
  geometry.setAttribute('normal', new BufferAttribute(Float32Array.from(normals), 3));
  geometry.setAttribute('uv', new BufferAttribute(Float32Array.from(uvs), 2));
  geometry.setIndex(faces);
  return geometry;
}

/** Cloth: where each of its points is, going across (`u`) and down (`v`), both from 0 to 1. `size` is
 * its size in metres, for what is printed on it. */
export function sheet(
  across: number,
  down: number,
  size: readonly [number, number],
  place: (u: number, v: number) => P3,
): BufferGeometry {
  const many = (across + 1) * (down + 1);
  const uvs = new Float32Array(many * 2);
  const faces: number[] = [];
  for (let j = 0; j <= down; j += 1)
    for (let i = 0; i <= across; i += 1) {
      const here = j * (across + 1) + i;
      uvs[here * 2] = (i / across - 0.5) * size[0];
      uvs[here * 2 + 1] = -(j / down) * size[1];
      if (i === across || j === down) continue;
      const under = here + across + 1;
      faces.push(here, under, here + 1, here + 1, under, under + 1);
    }
  const geometry = geometryOf(new Float32Array(many * 3), new Float32Array(many * 3), uvs, faces);
  spread(geometry, across, down, place);
  return geometry;
}
/** Puts the cloth in another place. */
export function spread(
  { attributes }: BufferGeometry,
  across: number,
  down: number,
  place: (u: number, v: number) => P3,
) {
  const { position, normal } = attributes as { position: BufferAttribute; normal: BufferAttribute };
  const EPS = 0.004;
  for (let j = 0; j <= down; j += 1)
    for (let i = 0; i <= across; i += 1) {
      const [u, v] = [i / across, j / down];
      const here = j * (across + 1) + i;
      const [x, y, z] = place(u, v);
      const [a, b, c] = place(u + EPS, v);
      const [d, e, f] = place(u - EPS, v);
      const [g, h, k] = place(u, v + EPS);
      const [l, m, n] = place(u, v - EPS);
      const [p, q, r] = [a - d, b - e, c - f];
      const [s, t, w] = [g - l, h - m, k - n];
      const [nx, ny, nz] = [t * r - w * q, w * p - s * r, s * q - t * p];
      const size = long(nx, ny, nz) || 1;
      position.setXYZ(here, x, y, z);
      normal.setXYZ(here, nx / size, ny / size, nz / size);
    }
  position.needsUpdate = true;
  normal.needsUpdate = true;
}

/** Where a box of round corners has its side, looked from above, in each direction. */
export const roundSide = (turn: number, wide: number, deep: number, square = 4): P3 => {
  const [s, c] = [sin(turn), cos(turn)];
  const far = (abs(s / wide) ** square + abs(c / deep) ** square) ** (-1 / square);
  return [s * far, 0, c * far];
};

/** The four sides of a box one after the other, as a label round a tin, in metres. */
export function wrapBox(geometry: BufferGeometry, [w, , d]: P3) {
  const position = geometry.attributes.position as BufferAttribute;
  const uv = new BufferAttribute(new Float32Array(position.count * 2), 2);
  // Both the box of the page and three's own keep the six sides one after the other.
  const each = position.count / 6;
  for (let i = 0; i < position.count; i += 1) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    const side = Math.floor(i / each);
    if (side === 0) uv.setXY(i, w / 2 + d / 2 - z, y);
    else if (side === 1) uv.setXY(i, -w / 2 - d / 2 + z, y);
    else if (side < 4) uv.setXY(i, x, y + (side === 2 ? d / 2 - z : z - d / 2));
    else uv.setXY(i, side === 4 ? x : w + d - x, y);
  }
  geometry.setAttribute('uv', uv);
  return geometry;
}

/** A box with round edges and its label round it. */
export function softBox([w, h, d]: P3, round: number, paint: Material, turns = 5) {
  const many = min(turns, isLight() ? 3 : 5) * 2 + 1;
  const geometry = new BoxGeometry(1, 1, 1, many, many, many);
  const position = geometry.attributes.position as BufferAttribute;
  const normal = geometry.attributes.normal as BufferAttribute;
  const half = 0.5 / many;
  const inner = [w / 2 - round, h / 2 - round, d / 2 - round] as const;
  for (let i = 0; i < position.count; i += 1) {
    const all = [position.getX(i), position.getY(i), position.getZ(i)] as const;
    const out = all.map((value) => value - Math.sign(value) * half) as [number, number, number];
    const size = long(...out) || 1;
    const [x, y, z] = [0, 1, 2].map(
      (axis) => inner[axis]! * Math.sign(all[axis]!) + (out[axis]! / size) * round,
    ) as [number, number, number];
    position.setXYZ(i, x, y, z);
    normal.setXYZ(i, out[0] / size, out[1] / size, out[2] / size);
  }
  return new Mesh(wrapBox(geometry, [w, h, d]), paint);
}

export const at = <T extends Object3D>(item: T, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0): T => {
  item.position.set(x, y, z);
  item.rotation.set(rx, ry, rz);
  return item;
};
export const group = (...all: readonly Object3D[]) => {
  const one = new Group();
  if (all.length) one.add(...all);
  return one;
};
/** Many small pieces that never move by themselves, drawn at once: one mesh for each paint. */
export const still = (...all: readonly Object3D[]) => {
  const whole = group(...all);
  const by = new Map<Material, BufferGeometry[]>();
  whole.updateMatrixWorld(true);
  whole.traverse((one) => {
    if (!(one instanceof Mesh)) return;
    const paint = one.material as Material;
    by.set(paint, [...(by.get(paint) ?? []), one.geometry.applyMatrix4(one.matrixWorld)]);
  });
  return group(...[...by].map(([paint, parts]) => new Mesh(mergeGeometries(parts), paint)));
};
/** The same piece on both sides. */
export const pair = (make: (way: 1 | -1) => Object3D) => group(make(-1), make(1));

export const mesh = (geometry: BufferGeometry, paint: Material) => new Mesh(geometry, paint);
export const sphere = (r: number, paint: Material, wide = 24, tall = 16) =>
  new Mesh(new SphereGeometry(r, sides(wide), sides(tall)), paint);
/** Round and standing, `r` wide at its foot and `top` at its top. */
export const drum = (r: number, tall: number, paint: Material, top = r, many = 36) =>
  new Mesh(new CylinderGeometry(top, r, tall, sides(many)), paint);
export const ring = (r: number, thick: number, paint: Material, arc = PI * 2, many = 40) =>
  new Mesh(new TorusGeometry(r, thick, sides(12), sides(many), arc), paint);
/** Turned on a lathe: the half of its outline, from the middle outwards. */
export const turned = (
  outline: readonly (readonly [number, number])[],
  paint: Material,
  many = 40,
) => new Mesh(new LatheGeometry(outline.map(([x, y]) => new Vector2(x, y)), sides(many)), paint);
/** Cut from a flat plate, with its edge rounded. */
export const plate = (shape: Shape, thick: number, paint: Material, edge = thick / 3) =>
  new Mesh(
    new ExtrudeGeometry(shape, {
      depth: thick - edge * 2,
      bevelSize: edge,
      bevelThickness: edge,
      bevelSegments: isLight() ? 2 : 3,
      curveSegments: sides(20),
    }),
    paint,
  );

/* ---- Outlines ----------------------------------------------------------------------------- */
export function star(outer: number, inner = outer * 0.47, tips = 5) {
  const shape = new Shape();
  for (let tip = 0; tip < tips * 2; tip += 1) {
    const turn = PI / 2 + (tip * PI) / tips;
    const far = tip % 2 ? inner : outer;
    shape[tip ? 'lineTo' : 'moveTo'](cos(turn) * far, sin(turn) * far);
  }
  shape.closePath();
  return shape;
}
export function heart(r: number) {
  const shape = new Shape();
  shape.moveTo(0, -r);
  shape.bezierCurveTo(-r * 0.5, -r * 0.55, -r * 1.15, -r * 0.1, -r * 1.05, r * 0.4);
  shape.bezierCurveTo(-r * 0.95, r * 0.98, -r * 0.22, r * 1.02, 0, r * 0.45);
  shape.bezierCurveTo(r * 0.22, r * 1.02, r * 0.95, r * 0.98, r * 1.05, r * 0.4);
  shape.bezierCurveTo(r * 1.15, -r * 0.1, r * 0.5, -r * 0.55, 0, -r);
  return shape;
}
export function outline(points: readonly (readonly [number, number])[], curved = false) {
  const shape = new Shape();
  const all = points.map(([x, y]) => new Vector2(x, y));
  shape.moveTo(all[0]!.x, all[0]!.y);
  if (curved) shape.splineThru([...all.slice(1), all[0]!]);
  else for (const { x, y } of all.slice(1)) shape.lineTo(x, y);
  return shape;
}
export function disc(r: number) {
  const shape = new Shape();
  shape.absarc(0, 0, r, 0, PI * 2, false);
  return shape;
}
