import {
  Box3,
  Color,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  RepeatWrapping,
  Vector3,
  type BufferAttribute,
  type Material,
  type MeshStandardMaterial,
  type Object3D,
} from 'three';
import type { Room } from './cape';
import { isNone, type SlotId, type Worn } from './catalog';
import { BOTTOMS, NECKS, SHOES, TOPS, type Cloth } from './clothes';
import { BACKS, FLYING, HELD, PETS, PINS, type Held } from './extras';
import {
  board,
  drawGlitter,
  drawPrint,
  FINISHES,
  isPainted,
  METALS,
  openKit,
  TILE,
  tone,
  type Finish,
  type Kit,
  type Metal,
  type Tints,
} from './fabric';
import type { EyeLook } from './face';
import { BEARDS, BROWS, CHEEKS, EARRINGS, GLASSES, HAIR, HATS, LASHES, TIPS, type Make } from './head';
import type { Robot } from '../body';
import { SCHOOL_LOOK, type Look } from './look';
import { isLight } from './quality';
import { at, group, wrapBox, type P3 } from './shapes';

/*
 * Dresses the robot. It takes the robot as it is, whoever built it: where things are tied and which
 * paints it has. It puts, takes away and paints, and leaves everything as it was when nothing is worn.
 */

export type Body = {
  waist: Object3D;
  head: Object3D;
  antenna: Object3D;
  /** Where the feet stand; whoever goes with the robot stands here too. */
  ground: Object3D;
  /** The left of whoever looks, and then the right. A hand points to +y. */
  hands: readonly [Object3D, Object3D];
  /** All that is of each foot, and nothing else. */
  feet: readonly [Object3D, Object3D];
  /** The two boxes that take the print, and their measures. */
  shell: readonly { mesh: Mesh; size: P3 }[];
  arms: readonly [Mesh, Mesh];
  legs: readonly [Mesh, Mesh];
  /** The school's emblem on the body. */
  emblem: Object3D;
  /** The light at the tip of the antenna. */
  bulb: Mesh;
  teeth: readonly Mesh[];
  paints: Record<'red' | 'cream' | 'white' | 'chrome' | 'steel' | 'orange', MeshStandardMaterial>;
};
/** The portal's robot (body.ts), as it is dressed. */
export const bodyOf = (robot: Robot): Body => {
  const [left, right] = robot.legs;
  return {
    waist: robot.waist,
    head: robot.head,
    antenna: robot.antenna,
    ground: robot.root,
    hands: [robot.arms[0]!.hand, robot.arms[1]!.hand],
    feet: [left!.foot, right!.foot],
    shell: [
      { mesh: robot.chest, size: [0.342, 0.402, 0.222] },
      { mesh: robot.skull, size: [0.28, 0.212, 0.214] },
    ],
    arms: [robot.arms[0]!.tube, robot.arms[1]!.tube],
    legs: [left!.tube.mesh, right!.tube.mesh],
    emblem: robot.emblem,
    bulb: robot.tip,
    teeth: robot.teeth,
    paints: robot.paints,
  };
};
/** How far the clothes go from the middle of the body, all round it and below the neck. */
function roomOf(waist: Object3D, clothes: readonly Object3D[]): Room {
  const [AROUND, HIGH, LOW, TALL] = [40, 34, -0.4, 0.8];
  const far = new Float32Array(AROUND * HIGH);
  const [point, back] = [new Vector3(), new Matrix4()];
  waist.updateWorldMatrix(true, false);
  back.copy(waist.matrixWorld).invert();
  const cell = (x: number, z: number) => Math.min(AROUND - 1, Math.floor((Math.atan2(x, -z) / (Math.PI * 2) + 0.5) * AROUND));
  for (const one of clothes) {
    one.updateWorldMatrix(false, true);
    one.traverse((part) => {
      const place = (part as Mesh).geometry?.attributes.position;
      if (!place) return;
      for (let i = 0; i < place.count; i += 1) {
        point.fromBufferAttribute(place as BufferAttribute, i).applyMatrix4(part.matrixWorld).applyMatrix4(back);
        const high = Math.floor(((point.y - LOW) / TALL) * HIGH);
        if (high < 0 || high >= HIGH || point.y > 0.398) continue;
        const at = high * AROUND + cell(point.x, point.z);
        far[at] = Math.max(far[at]!, Math.hypot(point.x, point.z));
      }
    });
  }
  return (x, y, z) => {
    const [high, side] = [Math.floor(((y - LOW) / TALL) * HIGH), cell(x, z)];
    let most = 0;
    for (const j of [high, high + 1])
      for (const i of [side - 1, side, side + 1])
        if (j >= 0 && j < HIGH) most = Math.max(most, far[j * AROUND + ((i + AROUND) % AROUND)]!);
    return most;
  };
}

type Live = (seconds: number, sway: number, fall: number) => void;
type On = {
  worn: Worn;
  /** What it was made for besides its colours: the hat over the hair. */
  so: string;
  kit: Kit;
  parts: Object3D[];
  /** Where each part is tied. */
  homes: Object3D[];
  live: Live[];
};
/** How many pieces already made are kept for when they are asked for again. */
const SHELF = () => (isLight() ? 16 : 40);

/** What goes over the hair, and not in its place. */
const OVER_HAIR = new Set([
  'fone', 'tiara', 'laco', 'lacinho', 'faixa', 'testeira', 'gato', 'coelho', 'aureola', 'viseira', 'flores', 'coroa',
]);
const PET_AT: P3 = [0.33, 0, 0.06];
const PIN_AT: P3 = [0.092, 0.064, 0.1125];
/** Each place, where it is tied and what there is for it. */
const TABLES: Partial<Record<SlotId, { on: 'head' | 'waist' | 'antenna' | 'ground'; all: Record<string, Make | { make: Make }> }>> = {
  cabelo: { on: 'head', all: HAIR },
  barba: { on: 'head', all: BEARDS },
  chapeu: { on: 'head', all: HATS },
  oculos: { on: 'head', all: GLASSES },
  antena: { on: 'antenna', all: TIPS },
  brinco: { on: 'head', all: EARRINGS },
  cilios: { on: 'head', all: LASHES },
  sobrancelha: { on: 'head', all: BROWS },
  bochecha: { on: 'head', all: CHEEKS },
  cima: { on: 'waist', all: TOPS },
  baixo: { on: 'waist', all: BOTTOMS },
  pescoco: { on: 'waist', all: NECKS },
  broche: { on: 'waist', all: PINS },
  costas: { on: 'waist', all: BACKS },
  bicho: { on: 'ground', all: PETS },
};
const WORN_SLOTS = [...(Object.keys(TABLES) as SlotId[]), 'sapato', 'mao'] as SlotId[];

export function dress(body: Body) {
  const on = new Map<SlotId, On>();
  const { paints, shell } = body;
  // As it was.
  const own = Object.fromEntries(
    Object.entries(paints).map(([name, paint]) => [name, { color: paint.color.clone(), roughness: paint.roughness, metalness: paint.metalness }]),
  ) as Record<keyof Body['paints'], { color: Color; roughness: number; metalness: number }>;
  const emblemAt = body.emblem.position.z;
  const antennaAt = body.antenna.position.y;
  const [armsOwn, legsOwn] = [body.arms.map((one) => one.material), body.legs.map((one) => one.material)];
  const bulbColor = (body.bulb.material as MeshStandardMaterial).color.clone();
  const teethColor = (body.teeth[0]!.material as MeshStandardMaterial).color.clone();

  // The head and the body share a paint of their own, for the print to go only over them.
  const print = board(TILE, TILE);
  print.texture.wrapS = print.texture.wrapT = RepeatWrapping;
  print.texture.repeat.setScalar(1 / 0.171);
  const grain = board(TILE, TILE);
  grain.texture.wrapS = grain.texture.wrapT = RepeatWrapping;
  grain.texture.repeat.setScalar(1 / 0.12);
  grain.texture.colorSpace = '';
  let hasGrain = false;
  const coat = new MeshPhysicalMaterial({ map: print.texture, ...FINISHES.brilhante });
  for (const { mesh, size } of shell) {
    mesh.geometry = wrapBox(mesh.geometry.clone(), size);
  }

  let look: Look = SCHOOL_LOOK;
  let shown = SCHOOL_LOOK.worn;
  /** What a costume of a date took for itself. */
  let lent: ReadonlySet<SlotId> = new Set();
  let isBusy = false;
  /** How high it goes over the middle of its head, once measured. */
  let top = 0;

  /** The pieces taken off, the last ones at its end. */
  const shelf = new Map<string, On>();
  /** What is still to be put on, when it is done little by little. */
  let waiting: SlotId[] = [];
  /** What failed when it was made. */
  const impossible = new Set<string>();
  /** Which piece is really on in a place. */
  const idOn = (slot: SlotId) => on.get(slot)?.worn[0] ?? '';

  const tied = (item: Object3D, to: Object3D, live: Live[]) => {
    item.traverse((one) => {
      const move = one.userData.live as Live | undefined;
      if (move) live.push(move);
    });
    to.add(item);
    return item;
  };
  /** The colours of a piece. */
  const tintsOf = ([, a, b]: Worn): Tints => [a || '#ffffff', b || a || '#ffffff'];
  const nameOf = (slot: SlotId, { worn, so }: Pick<On, 'worn' | 'so'>) => `${slot} ${worn[0]} ${worn[3]} ${so}`;
  const throwOut = ({ parts, kit }: On) => {
    for (const part of parts) part.traverse((one) => (one as Mesh).geometry?.dispose());
    kit.throwAway();
  };
  const takeOff = (slot: SlotId) => {
    const worn = on.get(slot);
    if (!worn) return;
    for (const part of worn.parts) part.removeFromParent();
    on.delete(slot);
    shelf.set(nameOf(slot, worn), worn);
    const [oldest] = shelf;
    if (oldest && shelf.size > SHELF()) {
      shelf.delete(oldest[0]);
      throwOut(oldest[1]);
    }
  };
  /** Whether the hair has to leave the top of the head to a hat. */
  const hasHat = () =>
    lent.has('chapeu') || (!isNone(shown.chapeu[0]) && !OVER_HAIR.has(shown.chapeu[0]));
  const soOf = (slot: SlotId) => (slot === 'cabelo' ? String(hasHat()) : '');
  /** Whether it takes time: a piece that is not on, nor on the shelf. */
  const isWork = (slot: SlotId) => {
    const worn = shown[slot];
    const so = soOf(slot);
    const now = on.get(slot);
    if (now?.worn[0] === worn[0] && now.worn[3] === worn[3] && now.so === so) return false;
    const name = nameOf(slot, { worn, so });
    return !shelf.has(name) && !impossible.has(name) && Object.hasOwn(tableOf(slot), worn[0]);
  };
  const tableOf = (slot: SlotId): Record<string, unknown> =>
    TABLES[slot]?.all ?? (slot === 'mao' ? HELD : SHOES);
  const put = (slot: SlotId) => {
    const worn = shown[slot];
    const [id, a, b, printId] = worn;
    const so = soOf(slot);
    const before = on.get(slot);
    if (before && before.worn[0] === id && before.worn[3] === printId && before.so === so) {
      // The same piece in other colours.
      if (before.worn[1] !== a || before.worn[2] !== b) before.kit.tint(tintsOf(worn));
      before.worn = worn;
      return;
    }
    takeOff(slot);
    const name = nameOf(slot, { worn, so });
    const again = shelf.get(name);
    if (again) {
      shelf.delete(name);
      if (again.worn[1] !== a || again.worn[2] !== b) again.kit.tint(tintsOf(worn));
      again.worn = worn;
      again.parts.forEach((part, i) => again.homes[i]!.add(part));
      on.set(slot, again);
      return;
    }
    const table = tableOf(slot);
    if (!Object.hasOwn(table, id) || impossible.has(name)) return;
    const piece = table[id] as Make | Cloth | Held;
    const kit = openKit(tintsOf(worn), printId);
    const parts: Object3D[] = [];
    const live: Live[] = [];
    if (slot === 'sapato') {
      const shoe = piece as (typeof SHOES)[string];
      ([-1, 1] as const).forEach((way, i) => parts.push(tied(shoe.foot(kit, way), body.feet[i]!, live)));
    } else {
      const make = typeof piece === 'function' ? piece : piece.make;
      const place = slot === 'mao' ? body.hands[1] : body[TABLES[slot]!.on];
      const item = make(kit, { hat: hasHat() });
      const root = slot === 'broche' || slot === 'bicho' ? at(group(item), ...(slot === 'bicho' ? PET_AT : PIN_AT)) : item;
      parts.push(tied(root, place, live));
      if (typeof piece !== 'function' && 'hand' in piece && piece.hand)
        ([-1, 1] as const).forEach((way, i) => parts.push(tied(piece.hand!(kit, way), body.hands[i]!, live)));
      if (typeof piece !== 'function' && 'foot' in piece && piece.foot)
        ([-1, 1] as const).forEach((way, i) => parts.push(tied(piece.foot!(kit, way), body.feet[i]!, live)));
    }
    on.set(slot, { worn, so, kit, parts, homes: parts.map((part) => part.parent!), live });
  };

  let printed = '';
  /** The robot's own paints and what the clothes change in it. */
  const paint = () => {
    const { pintura, acabamento, metal, painel, boca, antena } = shown;
    const finish = FINISHES[acabamento[0] as Finish] ?? FINISHES.brilhante;
    if (printed !== pintura.join()) {
      printed = pintura.join();
      drawPrint(print.pen, pintura[0], [pintura[1], pintura[2]]);
      print.texture.needsUpdate = true;
    }
    const isGlitter = acabamento[0] === 'glitter';
    if (isGlitter && !hasGrain) {
      drawGlitter(grain.pen);
      grain.texture.needsUpdate = true;
      hasGrain = true;
    }
    const wanted = { iridescence: 0, ...finish };
    if (coat.roughnessMap !== (isGlitter ? grain.texture : null) || !!coat.iridescence !== !!wanted.iridescence || !!coat.clearcoat !== !!wanted.clearcoat) coat.needsUpdate = true;
    Object.assign(coat, wanted, { roughnessMap: isGlitter ? grain.texture : null, metalnessMap: isGlitter ? grain.texture : null });
    // As the school has it, it keeps the school's own paint.
    const isPlain = pintura[0] === 'liso' && acabamento[0] === 'brilhante';
    for (const { mesh } of shell) mesh.material = isPlain ? paints.red : coat;
    paints.red.color.set(pintura[1]);
    Object.assign(paints.red, { roughness: finish.roughness, metalness: finish.metalness });
    paints.cream.color.set(painel[1]);
    paints.white.color.set(tone(painel[1], 0.45));
    paints.orange.color.set(painel[2]);
    const isOwn = metal[0] === 'cromo';
    for (const name of ['chrome', 'steel'] as const) {
      paints[name].color.copy(isOwn ? own[name].color : new Color(METALS[metal[0] as Metal] ?? METALS.cromo));
      paints[name].roughness = isOwn ? own[name].roughness : 0.26;
      paints[name].metalness = isPainted(metal[0]) ? 0 : isOwn ? own[name].metalness : 1;
    }
    for (const tooth of body.teeth) {
      const light = tooth.material as MeshStandardMaterial;
      light.color.set(boca[1] || teethColor);
      light.emissive.set(boca[1] || teethColor);
    }
    const bulb = body.bulb.material as MeshStandardMaterial;
    const isBall = antena[0] === 'bolinha';
    bulb.color.set(isBall ? antena[1] : bulbColor);
    bulb.emissive.set(isBall ? antena[1] : bulbColor);
    body.bulb.visible = isBall;

    // The clothes over the robot's own tubes, feet and emblem.
    const top = TOPS[idOn('cima')];
    const bottom = BOTTOMS[idOn('baixo')];
    const sleeves = top?.arms?.(on.get('cima')!.kit);
    const trousers = top?.legs?.(on.get('cima')!.kit) ?? bottom?.legs?.(on.get('baixo')!.kit);
    body.arms.forEach((one, i) => (one.material = sleeves ?? (armsOwn[i] as Material)));
    body.legs.forEach((one, i) => (one.material = trousers ?? (legsOwn[i] as Material)));
    const shoe = SHOES[idOn('sapato')];
    const kept = new Set(['sapato', 'cima', 'baixo'].flatMap((slot) => on.get(slot as SlotId)?.parts ?? []));
    for (const foot of body.feet)
      for (const part of foot.children) if (!kept.has(part)) part.visible = !shoe || !!shoe.barefoot;
    const thick = Math.max(top ? (top.thick ?? 0.0058) : 0, bottom ? (bottom.thick ?? 0) : 0);
    // Over a belt there is less room for the emblem and for the pin beside it.
    const isTied = !!bottom || !!top?.waist;
    const pin = on.get('broche')?.parts[0];
    for (const [one, z, size] of [
      [body.emblem, emblemAt + thick, isTied ? 0.76 : 1],
      [pin, PIN_AT[2] + thick + 0.002, isTied ? 0.88 : 1],
    ] as const) {
      one?.position.setZ(z).setY(isTied ? 0.09 : PIN_AT[1]);
      one?.scale.setScalar(size);
    }
    body.antenna.position.y = antennaAt + (HATS[idOn('chapeu')]?.lift ?? 0);
    // Under a high hat there is no antenna to be seen.
    body.antenna.visible = (HATS[idOn('chapeu')]?.lift ?? 0) <= 0.3;
  };

  /** With `slowly`, what takes time waits for `work`: the piece that is on stays until the other is made. */
  const refresh = (slowly = false) => {
    const covered = TOPS[look.worn.cima[0]]?.covers ?? [];
    shown = Object.fromEntries(
      Object.entries(look.worn).map(([slot, worn]) => [
        slot,
        lent.has(slot as SlotId) || (covered.includes(slot) && !lent.has('cima')) ? SCHOOL_LOOK.worn[slot as SlotId] : worn,
      ]),
    ) as Look['worn'];
    waiting = slowly ? WORN_SLOTS.filter(isWork) : [];
    for (const slot of WORN_SLOTS) if (!waiting.includes(slot)) put(slot);
    settle();
  };
  /** What hangs behind it goes over what it has on: measured only when one of them changes. */
  let measured = '';
  const clear = () => {
    const over = on.get('costas')?.parts[0]?.userData.over as ((room: Room | null) => void) | undefined;
    if (!over) return void (measured = '');
    const under = (['cima', 'baixo'] as const).map((slot) => on.get(slot)?.parts[0]).filter((part) => !!part);
    const now = [on.get('costas')!.parts[0]!, ...under].map(({ id }) => id).join();
    if (now === measured) return;
    measured = now;
    over(under.length ? roomOf(body.waist, under) : null);
  };
  const settle = () => {
    clear();
    paint();
    hold();
    top = 0;
  };
  const hold = () => {
    for (const part of on.get('mao')?.parts ?? []) part.visible = !isBusy;
  };
  refresh();

  return {
    wear(next: Look, slowly = false) {
      look = next;
      refresh(slowly);
    },
    /** One more piece of the ones that wait; whether there was any. */
    work() {
      const next = waiting.shift();
      if (!next) return false;
      try {
        put(next);
      } catch (error) {
        // It is not tried again at each touch: what is missing is only this piece.
        impossible.add(nameOf(next, { worn: shown[next], so: soOf(next) }));
        settle();
        throw error;
      }
      settle();
      return true;
    },
    /** A costume of a date takes these places while it lasts; with none, everything comes back. */
    lend(slots: Iterable<SlotId>) {
      const next = new Set(slots);
      if (next.size === lent.size && [...next].every((slot) => lent.has(slot))) return;
      lent = next;
      refresh();
    },
    /** Its hands are taken by something else: what it carries is put away. */
    busy(next: boolean) {
      if (next === isBusy) return;
      isBusy = next;
      hold();
    },
    /** What moves by itself: capes, wings, tails, whoever goes with it. */
    tick(seconds: number, sway = 0, fall = 0) {
      for (const { live } of on.values()) for (const move of live) move(seconds, sway, fall);
    },
    /** How the eye is drawn. */
    get eye(): EyeLook {
      const [shape, color] = shown.olho;
      // Its lids are a little lighter than its paint.
      const own = shown.pintura[1] === '#b8140b' ? '#c3190f' : tone(shown.pintura[1], 0.04);
      const lid = isNone(shown.sombra[0]) ? own : shown.sombra[1];
      return { shape, color, lid };
    },
    get screen() {
      const [show, color] = shown.tela;
      return { show, color, name: look.name };
    },
    /** How it stands while it only waits, with something in its hand. */
    get holds(): Held['hold'] {
      return isBusy ? undefined : HELD[idOn('mao')]?.hold;
    },
    /** How high its hat, its hair and its antenna go over where the head turns, in metres. */
    get top() {
      if (!top) {
        body.head.updateWorldMatrix(true, true);
        const box = new Box3();
        const parts = ['chapeu', 'cabelo'] as const;
        for (const slot of parts) for (const part of on.get(slot)?.parts ?? []) box.expandByObject(part);
        const from = body.head.matrixWorld.elements[13]!;
        const tip = body.antenna.visible ? body.antenna.position.y + 0.115 : 0;
        top = Math.max(tip, box.isEmpty() ? 0 : box.max.y - from);
      }
      return top;
    },
    get petFlies() {
      return FLYING.has(shown.bicho[0]);
    },
    get look() {
      return look;
    },
    /** What is worn in a place, for its little picture. */
    partsOf: (slot: SlotId): readonly Object3D[] => on.get(slot)?.parts ?? [],
    throwAway() {
      for (const slot of WORN_SLOTS) takeOff(slot);
      shelf.forEach(throwOut);
      coat.dispose();
      print.texture.dispose();
      grain.texture.dispose();
    },
  };
}
export type Wardrobe = ReturnType<typeof dress>;
export { dateOf, lookOn } from './dates';
export { samples } from './fabric';
export { readLook } from './look';

/** A hand that holds something, in the joints of the robot's poses (moods.ts): the right one. */
export const HOLDING = {
  up: { rx: 0.262, ry: 0.2, rz: 0.17, ru: 0.12, rv: 1, rw: 0.12, ro: 0.04 },
  out: { rx: 0.236, ry: 0.16, rz: 0.2, ru: 0.02, rv: 1, rw: 0.28, ro: 0.16 },
  chest: { rx: 0.27, ry: 0.13, rz: 0.17, ru: 0.02, rv: 1, rw: 0.16, ro: 0.06 },
} as const;
