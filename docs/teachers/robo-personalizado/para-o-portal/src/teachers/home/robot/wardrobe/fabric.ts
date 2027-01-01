import {
  BackSide,
  BoxGeometry,
  CanvasTexture,
  DoubleSide,
  FrontSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
  type Material,
  type Texture,
} from 'three';

import { isLight } from './quality';
import { drawPrint, luck, TILE, TILE_WIDE, tone, type Pen, type Tints } from './prints';

/* The paints of the pieces and of the robot, and how the light comes back from them. */
export * from './prints';
/** One of the two colours of the piece, or a colour of its own. */
export type Ink = 'a' | 'b' | `#${string}`;

const { max, min, sqrt } = Math;

/** Where the robot lives there may be no page (robot.worker.ts). */
export function board(width: number, height: number) {
  const canvas =
    typeof document === 'undefined'
      ? new OffscreenCanvas(width, height)
      : Object.assign(document.createElement('canvas'), { width, height });
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return { pen: canvas.getContext('2d') as Pen, texture, width, height };
}

/** Threads that cross, and a cloth that is not the same all over: only lighter and darker, as the colour is of the paint. */
function drawThreads(pen: Pen, size: number) {
  const dots = pen.createImageData(size, size);
  let seed = 7;
  const luck = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const waves = Array.from({ length: 7 }, () => [1 + Math.floor(luck() * 4), 1 + Math.floor(luck() * 4), luck() * 6.3] as const);
  const turn = (Math.PI * 2) / size;
  for (let y = 0; y < size; y += 1)
    for (let x = 0; x < size; x += 1) {
      const patch = waves.reduce((all, [a, b, from]) => all + Math.sin(x * turn * a + from) * Math.sin(y * turn * b - from), 0);
      const thread = ((x >> 1) + (y >> 1)) % 2 ? 5 : -5;
      const light = 226 + patch * 1.3 + thread + (luck() - 0.5) * 10;
      dots.data.set([light, light, light, 255], (y * size + x) * 4);
    }
  pen.putImageData(dots, 0, 0);
}

/* ---- Paints -------------------------------------------------------------------------------- */
type Dyed = { paint: Material; ink: Ink; much: number };
type Shine = Pick<MeshPhysicalMaterial, 'roughness'> &
  Partial<Pick<MeshPhysicalMaterial, 'sheen' | 'sheenRoughness' | 'clearcoat' | 'clearcoatRoughness' | 'side'>>;
/** What the light does on it. A light robot has one kind of paint, with the shine it can tell. */
const paintOf = ({ roughness, side = FrontSide, clearcoat = 0, clearcoatRoughness, sheen, sheenRoughness }: Shine) => {
  if (isLight()) return new MeshStandardMaterial({ roughness: roughness * (1 - clearcoat * 0.35), side });
  const all = { roughness, side, clearcoat, clearcoatRoughness, sheen, sheenRoughness };
  return new MeshPhysicalMaterial(
    Object.fromEntries(Object.entries(all).filter(([, value]) => value !== undefined)),
  );
};

/** The paints of one piece. They know which of its two colours they take, so that the teacher changes a
 * colour without the piece being made again. */
export function openKit(first: Tints, print = 'liso') {
  let tints = first;
  const made = new Map<string, Material>();
  const dyed: Dyed[] = [];
  const drawn: { draw: (pen: Pen, tints: Tints) => void; on: ReturnType<typeof board> }[] = [];
  const read = (ink: Ink, much: number) => {
    const color = { a: tints[0], b: tints[1] }[ink as 'a'] ?? ink;
    return much ? tone(color, much) : color;
  };
  const color = ({ paint, ink, much }: Dyed) => {
    const wanted = read(ink, much);
    const all = paint as MeshPhysicalMaterial;
    all.color.set(wanted);
    if (all.userData.glows) all.emissive.set(wanted);
    if (all.sheen) all.sheenColor.set(tone(wanted, all.vertexColors ? 0.12 : 0.45));
  };
  const once = <M extends Material>(kind: string, ink: Ink, much: number, make: () => M): M => {
    const name = `${kind} ${ink} ${much}`;
    const known = made.get(name);
    if (known) return known as M;
    const paint = make();
    made.set(name, paint);
    const dye = { paint, ink, much };
    dyed.push(dye);
    color(dye);
    return paint;
  };
  const kit = {
    get tints() {
      return tints;
    },
    /** Its own print, or none. */
    print,
    /** Matt, with a little down that catches the light. */
    cloth: (ink: Ink = 'a', much = 0) =>
      once(
        'cloth',
        ink,
        much,
        () => paintOf({ roughness: 0.84, sheen: 0.55, sheenRoughness: 0.55 }),
      ),
    /** Cloth seen from both sides: skirts, capes, brims. */
    drape: (ink: Ink = 'a', much = 0) =>
      once(
        'drape',
        ink,
        much,
        () =>
          paintOf({ roughness: 0.82, sheen: 0.55, sheenRoughness: 0.55, side: DoubleSide }),
      ),
    /** One side of a heavy cloth, with its threads and how much light gets to each part of it (cape.ts). */
    woven: (ink: Ink, inside: boolean) =>
      once(`woven${inside}`, ink, 0, () => {
        const on = board(128, 128);
        drawThreads(on.pen, 128);
        on.texture.wrapS = on.texture.wrapT = RepeatWrapping;
        drawn.push({ draw: () => undefined, on });
        const paint = paintOf({ roughness: 0.86, sheen: 0.4, sheenRoughness: 0.45, side: inside ? BackSide : FrontSide });
        return Object.assign(paint, {
          // Heavy cloth keeps its colour where the light only brushes it.
          envMapIntensity: 0.75,
          map: on.texture,
          vertexColors: true,
          ...(!isLight() && { bumpMap: on.texture, bumpScale: 0.35 }),
        });
      }),
    hair: (ink: Ink = 'a', much = 0) =>
      once(
        'hair',
        ink,
        much,
        () => paintOf({ roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4 }),
      ),
    shiny: (ink: Ink = 'a', much = 0) =>
      once(
        'shiny',
        ink,
        much,
        () => paintOf({ roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.16 }),
      ),
    plain: (ink: Ink = 'a', much = 0) =>
      once('plain', ink, much, () => new MeshStandardMaterial({ roughness: 0.55 })),
    leather: (ink: Ink = 'a', much = 0) =>
      once(
        'leather',
        ink,
        much,
        () => paintOf({ roughness: 0.5, clearcoat: 0.28, clearcoatRoughness: 0.5 }),
      ),
    metal: (ink: Ink = '#f3b93b', much = 0) =>
      once('metal', ink, much, () => new MeshStandardMaterial({ roughness: 0.22, metalness: 1 })),
    glow: (ink: Ink = 'a', strong = 0.6) =>
      once(`glow${strong}`, ink, 0, () => {
        const paint = new MeshStandardMaterial({ roughness: 0.35, emissiveIntensity: strong });
        paint.userData.glows = true;
        return paint;
      }),
    glass: (ink: Ink = 'a', clear = 0.4) =>
      once(
        `glass${clear}`,
        ink,
        0,
        () =>
          Object.assign(paintOf({ roughness: 0.05, clearcoat: 1, side: DoubleSide }), {
            transparent: true,
            opacity: clear,
            depthWrite: false,
            // Drawn once, and not each of its sides at a time.
            forceSinglePass: true,
          }),
      ),
    light: (ink: Ink = 'a', clear = 1) =>
      once(
        `light${clear}`,
        ink,
        0,
        () => new MeshBasicMaterial({ transparent: clear < 1, opacity: clear }),
      ),
    /** The cloth of the piece with what is printed on it. */
    printed(both = false) {
      const name = `printed${both}`;
      const known = made.get(name);
      if (known) return known;
      const on = board(TILE, TILE);
      on.texture.wrapS = on.texture.wrapT = RepeatWrapping;
      on.texture.repeat.setScalar(1 / TILE_WIDE);
      const paint = Object.assign(
        paintOf({ roughness: 0.82, sheen: 0.4, sheenRoughness: 0.6, side: both ? DoubleSide : FrontSide }),
        { map: on.texture },
      );
      drawn.push({ draw: (pen, now) => drawPrint(pen, print, now), on });
      drawPrint(on.pen, print, tints);
      made.set(name, paint);
      return paint;
    },
    /** A drawing of the piece's own. */
    picture(
      width: number,
      height: number,
      draw: (pen: Pen, tints: Tints, width: number, height: number) => void,
      { clear = false, both = false, bright = false } = {},
    ) {
      const on = board(width, height);
      const again = (pen: Pen, now: Tints) => {
        pen.clearRect(0, 0, width, height);
        pen.save();
        draw(pen, now, width, height);
        pen.restore();
      };
      again(on.pen, tints);
      drawn.push({ draw: again, on });
      const side = both ? DoubleSide : FrontSide;
      const paint = bright
        ? new MeshBasicMaterial({ map: on.texture, transparent: clear, side, forceSinglePass: true })
        : new MeshStandardMaterial({
            map: on.texture,
            roughness: 0.5,
            transparent: clear,
            alphaTest: clear ? 0.02 : 0,
            side,
            forceSinglePass: true,
          });
      made.set(`picture${made.size}`, paint);
      return paint;
    },
    /** Its colours change where they are. */
    tint(next: Tints) {
      tints = next;
      dyed.forEach(color);
      for (const { draw, on } of drawn) {
        draw(on.pen, tints);
        on.texture.needsUpdate = true;
      }
    },
    throwAway() {
      for (const { on } of drawn) on.texture.dispose();
      for (const paint of made.values()) paint.dispose();
    },
  };
  return kit;
}
export type Kit = ReturnType<typeof openKit>;

/** The robot's own paint with what is drawn on it, and the grains of glitter. */
const coatOf = ({ map }: { map?: Texture | null }, finish: Finish) =>
  new MeshPhysicalMaterial({
    map: map ?? null,
    ...FINISHES[finish],
    ...(finish === 'glitter' && { roughnessMap: map ?? null, metalnessMap: map ?? null }),
  });
/** One of each kind of paint there is, on almost nothing: made ready before anybody asks for a piece,
 * and never thrown away, or the whole robot would wait for the first piece of each kind. */
export function samples() {
  const kit = openKit(['#ffffff', '#ffffff']);
  const none = () => undefined;
  const looks = [
    kit.printed(),
    kit.printed(true),
    ...[{}, { clear: true }, { both: true }, { bright: true }].map((how) => kit.picture(2, 2, none, how)),
  ];
  const paints = [
    kit.cloth(), kit.drape(), kit.woven('a', false), kit.woven('a', true), kit.hair(), kit.plain(), kit.glow(), kit.glass(), kit.light(), kit.light('a', 0.5),
    ...looks,
    ...(['brilhante', 'fosco', 'perolado', 'glitter'] as const).map((finish) => coatOf(kit.picture(2, 2, none), finish)),
  ];
  const dot = new BoxGeometry(0.001, 0.001, 0.001);
  const all = new Group();
  all.add(...paints.map((paint) => new Mesh(dot, paint)));
  return all;
}

/* ---- The robot's own paint ------------------------------------------------------------------ */
/** How the light comes back from its paint. */
export const FINISHES = {
  brilhante: { roughness: 0.36, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.18 },
  fosco: { roughness: 0.82, metalness: 0, clearcoat: 0, clearcoatRoughness: 0.5 },
  metalico: { roughness: 0.3, metalness: 0.75, clearcoat: 0.6, clearcoatRoughness: 0.14 },
  espelhado: { roughness: 0.1, metalness: 1, clearcoat: 1, clearcoatRoughness: 0.04 },
  perolado: {
    roughness: 0.3,
    metalness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    iridescence: 1,
  },
  glitter: { roughness: 0.42, metalness: 0.35, clearcoat: 0.9, clearcoatRoughness: 0.1 },
} as const;
export type Finish = keyof typeof FINISHES;

/** Grains that shine each its own way: how rough the paint is, dot by dot. */
export function drawGlitter(pen: Pen) {
  pen.fillStyle = '#5a5a5a';
  pen.fillRect(0, 0, TILE, TILE);
  for (let i = 0; i < 5200; i += 1) {
    const light = luck(i, 30);
    pen.fillStyle = `rgb(255 ${Math.floor(light * 255)} ${light > 0.55 ? 255 : 30})`;
    const size = 1 + luck(i, 33) * 2.2;
    pen.fillRect(luck(i, 31) * TILE, luck(i, 32) * TILE, size, size);
  }
}
export const METALS = {
  cromo: '#aab0b7',
  grafite: '#4a4e57',
  ouro: '#e8b04a',
  rose: '#e8a596',
  cobre: '#c46f45',
  branco: '#f4f4f2',
  azul: '#5b8cff',
  lilas: '#b79bff',
  esmeralda: '#33b58a',
} as const;
export type Metal = keyof typeof METALS;
/** Two of them are painted, not bare metal. */
export const isPainted = (metal: string) => metal === 'branco';

export { max as most, min as least, sqrt as root };
