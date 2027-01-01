import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
  Vector3,
  type Material,
  type Object3D,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { SCHOOL_LOGO_SRC_V1 } from '../../../shared/brand/school-logo-v1';
import { FACE, HEAD, NECK, TORCH_TIP, WAIST } from './sizes';

/*
 * The class's robot, in metres and with the measures it was designed with: red painted boxes, tubes
 * of corrugated aluminium for arms and legs, one eye, an antenna. It looks to +z.
 */

/** Where an arm leaves the body. */
const SHOULDER = new Vector3(0.204, 0.342, 0);
/** How far an arm goes on in its own direction before it bends. */
const BEND = 0.17;

const box = (x: number, y: number, z: number, radius: number, paint: Material, turns = 5) =>
  new Mesh(new RoundedBoxGeometry(x, y, z, turns, radius), paint);
const at = <T extends Object3D>(item: T, x: number, y: number, z: number): T => {
  item.position.set(x, y, z);
  return item;
};
/** A round piece lying along x, y or z. */
function round(
  radius: number,
  long: number,
  paint: Material,
  along: 'x' | 'y' | 'z' = 'y',
  end = radius,
  sides = 36,
) {
  const piece = new Mesh(new CylinderGeometry(end, radius, long, sides), paint);
  if (along === 'x') piece.rotation.z = -Math.PI / 2;
  if (along === 'z') piece.rotation.x = Math.PI / 2;
  return piece;
}

/** A corrugated tube that follows any path: its rings are placed again each time it bends. */
function hose(radius: number, folds: number, deep: number, paint: Material) {
  const EACH = 6;
  const SIDES = 14;
  const rings = folds * EACH + 1;
  const places = new Float32Array(rings * SIDES * 3);
  const normals = new Float32Array(places.length);
  const faces: number[] = [];
  for (let ring = 0; ring < rings - 1; ring += 1)
    for (let side = 0; side < SIDES; side += 1) {
      const [a, b] = [ring * SIDES + side, ring * SIDES + ((side + 1) % SIDES)];
      faces.push(a, b, a + SIDES, b, b + SIDES, a + SIDES);
    }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(places, 3));
  geometry.setAttribute('normal', new BufferAttribute(normals, 3));
  geometry.setIndex(faces);
  const mesh = new Mesh(geometry, paint);
  mesh.frustumCulled = false;
  const point = new Vector3();
  const next = new Vector3();
  const along = new Vector3();
  const side1 = new Vector3();
  const side2 = new Vector3();
  const out = new Vector3();
  const follow = (path: (share: number, into: Vector3) => Vector3, first: Vector3) => {
    side1.copy(first);
    for (let ring = 0; ring < rings; ring += 1) {
      const share = ring / (rings - 1);
      path(share, point);
      path(Math.min(1, share + 0.01), next);
      if (share < 1) along.subVectors(next, point).normalize();
      side1.addScaledVector(along, -side1.dot(along)).normalize();
      side2.crossVectors(along, side1);
      const phase = ((ring % EACH) / EACH) * Math.PI * 2;
      const wide = radius * (1 - deep * (0.5 + 0.5 * Math.cos(phase)));
      const slope = Math.sin(phase) * 0.85;
      for (let side = 0; side < SIDES; side += 1) {
        const turn = (side / SIDES) * Math.PI * 2;
        const to = (ring * SIDES + side) * 3;
        out.copy(side1).multiplyScalar(Math.cos(turn)).addScaledVector(side2, Math.sin(turn));
        places[to] = point.x + out.x * wide;
        places[to + 1] = point.y + out.y * wide;
        places[to + 2] = point.z + out.z * wide;
        out.addScaledVector(along, -slope).normalize();
        normals[to] = out.x;
        normals[to + 1] = out.y;
        normals[to + 2] = out.z;
      }
    }
    geometry.attributes.position!.needsUpdate = true;
    geometry.attributes.normal!.needsUpdate = true;
  };
  return { mesh, follow };
}

/** A drawing that is made again whenever it changes: the eye and the screen on the chest. */
function board(width: number, height: number) {
  // Where the robot lives there is no page (robot.worker.ts); in an older browser it lives in one.
  const canvas =
    typeof document === 'undefined'
      ? new OffscreenCanvas(width, height)
      : Object.assign(document.createElement('canvas'), { width, height });
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  const pen = canvas.getContext('2d') as CanvasRenderingContext2D;
  return { pen, texture, width, height };
}
export type Board = ReturnType<typeof board>;

const starShape = (outer: number, inner: number) => {
  const shape = new Shape();
  for (let tip = 0; tip < 10; tip += 1) {
    const angle = Math.PI / 2 + (tip * Math.PI) / 5;
    const reach = tip % 2 ? inner : outer;
    shape[tip ? 'lineTo' : 'moveTo'](Math.cos(angle) * reach, Math.sin(angle) * reach);
  }
  return shape.closePath() as unknown as Shape;
};

/** One of the two curved fingers of a claw, in its own plane. */
function finger(way: 1 | -1, metal: Material, tip: Material) {
  const from = [0, -0.004];
  const bend = [way * 0.07, 0.022];
  const to = [-way * 0.0135, 0.084];
  const curve = (share: number, axis: 0 | 1) =>
    (1 - share) ** 2 * from[axis]! + 2 * (1 - share) * share * bend[axis]! + share ** 2 * to[axis]!;
  const [left, right]: Vector2[][] = [[], []];
  for (let step = 0; step <= 16; step += 1) {
    const share = step / 16;
    const ahead = new Vector2(
      curve(share + 0.01, 0) - curve(share, 0),
      curve(share + 0.01, 1) - curve(share, 1),
    ).normalize();
    const wide = 0.0098 * (1 - share) + 0.0052 * share;
    const middle = new Vector2(curve(share, 0), curve(share, 1));
    left!.push(new Vector2(middle.x - ahead.y * wide, middle.y + ahead.x * wide));
    right!.unshift(new Vector2(middle.x + ahead.y * wide, middle.y - ahead.x * wide));
  }
  const geometry = new ExtrudeGeometry(new Shape([...left!, ...right!]), {
    depth: 0.013,
    bevelSize: 0.0012,
    bevelThickness: 0.0012,
    bevelSegments: 2,
  });
  geometry.translate(0, 0, -0.0065);
  const whole = new Group();
  const end = at(box(0.0135, 0.027, 0.021, 0.004, tip, 2), -way * 0.0125, 0.078, 0);
  end.rotation.z = way * 0.3;
  whole.add(new Mesh(geometry, metal), end);
  whole.position.set(way * 0.0145, 0.07, 0);
  return whole;
}

/** A leg and its foot. */
function stand(
  way: 1 | -1,
  { chrome, red, black, cream }: Record<'chrome' | 'red' | 'black' | 'cream', Material>,
) {
  const tube = hose(0.038, 18, 0.22, chrome);
  const x = way * 0.088;
  tube.follow((share, into) => into.set(x, 0.106 + share * 0.29, 0), new Vector3(1, 0, 0));
  const foot = at(new Group(), x, 0, 0);
  foot.add(
    at(box(0.136, 0.084, 0.204, 0.028, red), 0, 0.06, 0.02),
    at(box(0.144, 0.02, 0.212, 0.009, black, 2), 0, 0.013, 0.02),
    at(round(0.047, 0.016, cream), 0, 0.106, 0),
    ...[0.085, -0.045].map((z) => at(round(0.027, 0.016, black, 'x'), way * 0.07, 0.028, z)),
  );
  return { tube, foot };
}

export type Prop =
  | 'star'
  | 'ball'
  | 'laptop'
  | 'phones'
  | 'lens'
  | 'projector'
  | 'clipboard'
  | 'ruler'
  | 'torch'
  | 'sheet';

export function buildRobot() {
  const red = new MeshPhysicalMaterial({
    color: '#b8140b',
    roughness: 0.36,
    clearcoat: 0.55,
    clearcoatRoughness: 0.18,
  });
  const cream = new MeshStandardMaterial({ color: '#e6d6b8', roughness: 0.5 });
  const white = new MeshStandardMaterial({ color: '#eee8dc', roughness: 0.46 });
  const chrome = new MeshStandardMaterial({ color: '#aab0b7', roughness: 0.27, metalness: 1 });
  const steel = new MeshStandardMaterial({ color: '#a9afb6', roughness: 0.36, metalness: 0.9 });
  const black = new MeshStandardMaterial({ color: '#1b1b1e', roughness: 0.52 });
  const orange = new MeshStandardMaterial({ color: '#ee6a26', roughness: 0.42 });
  const yellow = new MeshStandardMaterial({ color: '#eda90f', roughness: 0.42 });
  const glow = (color: string, much: number) =>
    new MeshStandardMaterial({
      color,
      emissive: new Color(color),
      emissiveIntensity: much,
      roughness: 0.3,
    });

  const root = new Group();
  const waist = at(new Group(), 0, WAIST, 0);
  const neck = at(new Group(), 0, NECK, 0);
  const head = at(new Group(), 0, HEAD, 0);
  root.add(waist);
  waist.add(neck);
  neck.add(head);

  const legs = ([-1, 1] as const).map((way) => stand(way, { chrome, red, black, cream }));
  for (const { tube, foot } of legs) root.add(tube.mesh, foot);

  // The body: the panel, the screen, the buttons, the school's sticker.
  const screen = board(300, 105);
  const logo = board(256, 256);
  const sticker = new MeshStandardMaterial({
    map: logo.texture,
    transparent: true,
    roughness: 0.4,
  });
  void fetch(SCHOOL_LOGO_SRC_V1)
    .then((answer) => answer.blob())
    .then(createImageBitmap)
    .then((picture) => {
      logo.pen.drawImage(picture, 0, 0, logo.width, logo.height);
      logo.texture.needsUpdate = true;
    });
  const chest = at(box(0.342, 0.402, 0.222, 0.042, red, 7), 0, 0.207, 0);
  const emblem = at(new Mesh(new CircleGeometry(0.043, 40), sticker), -0.092, 0.064, 0.1125);
  waist.add(
    chest,
    at(box(0.3, 0.024, 0.19, 0.01, cream, 3), 0, -0.002, 0),
    at(box(0.256, 0.226, 0.012, 0.006, cream, 3), 0, 0.239, 0.1115),
    at(
      new Mesh(new PlaneGeometry(0.2, 0.07), new MeshBasicMaterial({ map: screen.texture })),
      0,
      0.293,
      0.1184,
    ),
    emblem,
  );
  const buttons = (
    [
      [-0.084, '#ec7f98'],
      [-0.036, '#f0b552'],
      [0.012, '#4fc0de'],
    ] as const
  ).map(([x, color]) => {
    const light = glow(color, 0.25);
    const cap = new Mesh(new SphereGeometry(0.0142, 24, 12), light);
    cap.scale.z = 0.62;
    waist.add(at(round(0.0182, 0.004, chrome, 'z'), x, 0.213, 0.119), at(cap, x, 0.213, 0.1205));
    return light;
  });
  const knob = at(new Group(), 0.08, 0.213, 0.123);
  knob.add(
    round(0.0225, 0.013, black, 'z'),
    at(new Mesh(new BoxGeometry(0.0026, 0.013, 0.001), white), 0, 0.0085, 0.007),
  );
  waist.add(knob);
  for (const way of [-1, 1])
    waist.add(
      at(round(0.058, 0.028, cream, 'x'), way * 0.178, SHOULDER.y, 0),
      at(round(0.036, 0.018, black, 'x'), way * 0.198, SHOULDER.y, 0),
    );

  // The neck bends between the body and the head.
  const throat = hose(0.047, 7, 0.3, black);
  throat.follow((share, into) => into.set(0, -0.016 + share * 0.102, 0), new Vector3(1, 0, 0));
  neck.add(throat.mesh);
  for (const x of [-0.058, 0.058])
    neck.add(
      at(round(0.0045, 0.086, chrome), x, 0.033, 0.012),
      at(round(0.008, 0.044, black), x, 0.01, 0.012),
    );

  // The head: the face, the eye, the mouth, the ears and the antenna.
  const eye = board(192, 192);
  const skull = at(box(0.28, 0.212, 0.214, 0.036, red, 7), 0, FACE, 0);
  head.add(
    skull,
    at(box(0.232, 0.182, 0.012, 0.006, white, 3), 0, FACE, 0.1055),
    at(new Mesh(new TorusGeometry(0.0455, 0.0072, 14, 56), orange), 0, FACE + 0.018, 0.112),
    at(
      new Mesh(new CircleGeometry(0.0425, 48), new MeshBasicMaterial({ map: eye.texture })),
      0,
      FACE + 0.018,
      0.1135,
    ),
    at(box(0.094, 0.021, 0.006, 0.003, black, 2), 0, FACE - 0.066, 0.1105),
  );
  const teeth = Array.from({ length: 8 }, (_, tooth) => {
    const light = glow('#39c9d6', 0.6);
    const bar = new Mesh(new BoxGeometry(0.0066, 0.0125, 0.003), light);
    head.add(at(bar, -0.0357 + 0.0102 * tooth, FACE - 0.066, 0.1145));
    return bar;
  });
  const pin = new Mesh(
    new ExtrudeGeometry(starShape(0.02, 0.0088), { depth: 0.002, bevelEnabled: false }),
    glow('#f7bf3a', 0.25),
  );
  pin.rotation.z = -0.2;
  head.add(at(pin, 0.078, FACE + 0.058, 0.111));
  for (const way of [-1, 1]) {
    const cone = round(0.021, 0.05, chrome, 'x', 0.0072);
    if (way < 0) cone.rotation.z = Math.PI / 2;
    head.add(
      at(round(0.041, 0.02, yellow, 'x'), way * 0.148, FACE + 0.002, 0),
      at(round(0.028, 0.01, black, 'x'), way * 0.163, FACE + 0.002, 0),
      at(cone, way * 0.193, FACE + 0.002, 0),
      at(new Mesh(new SphereGeometry(0.0085, 16, 10), chrome), way * 0.221, FACE + 0.002, 0),
    );
  }
  const antenna = at(new Group(), 0, FACE + 0.11, -0.02);
  const bulb = glow('#f58aa6', 0.35);
  const tip = at(new Mesh(new SphereGeometry(0.0155, 24, 16), bulb), 0, 0.094, 0);
  antenna.add(at(round(0.003, 0.082, chrome, 'y', 0.003, 10), 0, 0.045, 0), tip);
  head.add(at(round(0.026, 0.01, cream), 0, FACE + 0.109, -0.02), antenna);

  // The arms: from the shoulder to wherever the hand is.
  const arms = ([-1, 1] as const).map((way) => {
    const tube = hose(0.0335, 15, 0.24, chrome);
    const hand = new Group();
    const fingers = [finger(-1, steel, orange), finger(1, steel, orange)] as const;
    hand.add(
      at(round(0.031, 0.05, red, 'y', 0.0385), 0, 0.022, 0),
      at(box(0.044, 0.026, 0.03, 0.004, black, 2), 0, 0.058, 0),
      ...fingers,
    );
    waist.add(tube.mesh, hand);
    const from = SHOULDER.clone().setX(SHOULDER.x * way);
    const out = from.clone().add(new Vector3(way * BEND * 0.62, -BEND * 0.25, 0));
    const before = new Vector3();
    const facing = new Vector3();
    const across = new Vector3();
    return {
      hand,
      tube: tube.mesh,
      /** Puts the hand there, pointing that way, and bends the arm to it. */
      reach(to: Vector3, way1: Vector3, spread: number) {
        const ahead = way1.normalize();
        before.copy(to).addScaledVector(ahead, -BEND);
        tube.follow(
          (share, into) => {
            const rest = 1 - share;
            return into
              .copy(from)
              .multiplyScalar(rest ** 3)
              .addScaledVector(out, 3 * rest * rest * share)
              .addScaledVector(before, 3 * rest * share * share)
              .addScaledVector(to, share ** 3);
          },
          new Vector3(0, 0, 1),
        );
        // The claw opens sideways, as whoever looks at the robot sees it best.
        across.crossVectors(ahead, new Vector3(0, 0, 1));
        if (across.lengthSq() < 0.05) across.set(1, 0, 0);
        across.normalize();
        facing.crossVectors(across, ahead);
        hand.matrixAutoUpdate = false;
        hand.matrix.makeBasis(across, ahead, facing).setPosition(to);
        hand.matrixWorldNeedsUpdate = true;
        fingers[0].rotation.z = spread;
        fingers[1].rotation.z = -spread;
      },
    };
  });

  // What it takes when it needs it.
  const star = new Group();
  const gold = new MeshPhysicalMaterial({
    color: '#f6b92c',
    roughness: 0.3,
    clearcoat: 0.6,
    emissive: new Color('#a86400'),
    emissiveIntensity: 0.35,
  });
  star.add(
    new Mesh(
      new ExtrudeGeometry(starShape(0.115, 0.054), {
        depth: 0.016,
        bevelSize: 0.008,
        bevelThickness: 0.008,
        bevelSegments: 3,
      }),
      gold,
    ),
  );
  const ball = new Group();
  const glass = new MeshPhysicalMaterial({
    color: '#b8fff0',
    transparent: true,
    opacity: 0.34,
    roughness: 0.04,
    clearcoat: 1,
    depthWrite: false,
  });
  const mist = glow('#7df5d6', 1.4);
  mist.transparent = true;
  mist.opacity = 0.72;
  const foot = new Mesh(
    new LatheGeometry(
      [
        [0.02, -0.075],
        [0.056, -0.098],
        [0.05, -0.112],
        [0, -0.112],
      ].map(([x, y]) => new Vector2(x, y)),
      32,
    ),
    yellow,
  );
  ball.add(
    new Mesh(new SphereGeometry(0.05, 24, 16), mist),
    new Mesh(new SphereGeometry(0.088, 40, 24), glass),
    foot,
  );
  const wine = new MeshPhysicalMaterial({ color: '#5d0f14', roughness: 0.32, clearcoat: 0.4 });
  const laptop = new Group();
  const lid = at(new Group(), 0, 0, 0.09);
  lid.add(at(box(0.27, 0.176, 0.007, 0.003, wine, 2), 0, 0.088, 0));
  lid.rotation.x = 0.28;
  laptop.add(box(0.27, 0.01, 0.18, 0.004, wine, 2), lid);
  const phones = at(new Group(), 0, FACE, 0);
  const band = new Mesh(new TorusGeometry(0.163, 0.009, 10, 48, Math.PI), steel);
  band.scale.y = 0.82;
  phones.add(band);
  for (const way of [-1, 1]) phones.add(at(round(0.05, 0.03, steel, 'x'), way * 0.163, 0.002, 0));
  // A lens with its own eye in it, larger.
  const lens = new Group();
  const handle = at(round(0.011, 0.12, wine), 0.082, -0.1, 0);
  handle.rotation.z = 0.68;
  lens.add(
    new Mesh(new TorusGeometry(0.077, 0.008, 12, 56), steel),
    new Mesh(new CircleGeometry(0.074, 48), new MeshBasicMaterial({ map: eye.texture })),
    handle,
  );
  // Its light goes to the side, wider as it goes.
  const projector = new Group();
  const beam = round(
    0.024,
    0.25,
    new MeshBasicMaterial({
      color: '#fff2b8',
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: DoubleSide,
    }),
    'x',
    0.105,
  );
  projector.add(
    box(0.15, 0.066, 0.12, 0.014, white, 3),
    at(round(0.027, 0.03, black, 'x'), 0.084, 0.002, 0.01),
    at(round(0.0045, 0.004, glow('#39c9d6', 1), 'z'), -0.05, 0.012, 0.061),
    at(beam, 0.225, 0.002, 0.01),
  );
  projector.rotation.z = 0.2;
  // The call: a line for each student, and who was not there.
  const clipboard = new Group();
  clipboard.add(
    box(0.17, 0.222, 0.008, 0.004, wine, 2),
    at(box(0.148, 0.19, 0.003, 0.001, white, 1), 0, -0.006, 0.005),
    at(box(0.06, 0.022, 0.012, 0.004, steel, 2), 0, 0.104, 0.006),
  );
  for (let line = 0; line < 6; line += 1)
    clipboard.add(
      at(box(0.082, 0.007, 0.002, 0.001, black, 1), -0.018, 0.062 - line * 0.027, 0.007),
      at(
        round(0.0066, 0.003, line % 3 === 1 ? red : chrome, 'z'),
        0.05,
        0.062 - line * 0.027,
        0.007,
      ),
    );
  clipboard.rotation.set(-0.12, 0, 0.09);
  const ruler = new Group();
  ruler.add(box(0.4, 0.046, 0.006, 0.002, yellow, 1));
  for (let tick = 0; tick <= 20; tick += 1) {
    const tall = tick % 5 ? 0.012 : 0.022;
    ruler.add(
      at(
        box(0.0024, tall, 0.001, 0.0004, black, 1),
        -0.18 + tick * 0.018,
        0.022 - tall / 2,
        0.0036,
      ),
    );
  }
  // Held in the claw at the right, it points where that does.
  const torch = new Group();
  torch.add(
    at(round(0.0165, 0.12, black), 0, 0.13, 0),
    at(round(0.0185, 0.012, yellow), 0, 0.166, 0),
    at(round(0.019, 0.046, yellow, 'y', 0.036), 0, 0.195, 0),
    at(round(0.038, 0.01, black), 0, 0.222, 0),
    at(round(0.032, 0.004, glow('#fff3c4', 1.6)), 0, TORCH_TIP, 0),
  );
  // What it was sent, leaning back for its eye to read it: a line for each student, with the grade at its end.
  const sheet = new Group();
  const [WIDE, TALL] = [0.186, 0.226];
  const [ink, blue] = [glow('#8f99ad', 0.1), glow('#2450dc', 0.25)];
  sheet.add(box(WIDE, TALL, 0.003, 0.001, white, 1));
  for (let line = 0; line < 8; line += 1) {
    const y = 0.089 - line * 0.0254;
    sheet.add(
      at(box(0.1 - (line % 3) * 0.014, 0.0066, 0.001, 0.0004, ink, 1), -0.026, y, 0.002),
      at(box(0.027, 0.0098, 0.001, 0.0004, blue, 1), 0.061, y, 0.002),
    );
  }
  sheet.rotation.x = -0.6;
  // The light of its eye, which opens from there to the line that it is at.
  const lamp = new Group();
  const line = at(box(WIDE, 0.0095, 0.002, 0.001, glow('#16b8ff', 1.1), 1), 0, 0, 0.003);
  const ray = new BufferGeometry();
  const corners = new BufferAttribute(new Float32Array(9), 3);
  const shades = [0.8, 0.24, 0.24].flatMap((much) => [0.36, 0.84, 1, much]);
  ray.setAttribute('position', corners);
  ray.setAttribute('color', new BufferAttribute(new Float32Array(shades), 4));
  const light = new MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  });
  const fan = new Mesh(ray, light);
  fan.frustumCulled = false;
  lamp.add(line, fan);
  sheet.add(lamp);
  const eyeAt = new Vector3();
  /** Puts the light of its eye so far down the paper, wherever the head and the paper are: at 0 it is out. */
  const read = (share: number) => {
    lamp.visible = share > 0.02;
    const y = (0.46 - 0.92 * share) * TALL;
    line.position.y = y;
    root.updateMatrixWorld();
    sheet.worldToLocal(head.localToWorld(eyeAt.set(0, FACE + 0.018, 0.116)));
    corners.setXYZ(0, eyeAt.x, eyeAt.y, eyeAt.z);
    corners.setXYZ(1, -WIDE / 2, y, 0.004);
    corners.setXYZ(2, WIDE / 2, y, 0.004);
    corners.needsUpdate = true;
  };
  waist.add(star, ball, laptop, lens, projector, clipboard, ruler, sheet);
  head.add(phones);
  arms[1]!.hand.add(torch);
  const props: Record<Prop, Group> = {
    star,
    ball,
    laptop,
    phones,
    lens,
    projector,
    clipboard,
    ruler,
    torch,
    sheet,
  };
  for (const prop of Object.values(props)) prop.visible = false;

  return {
    root,
    waist,
    neck,
    head,
    arms,
    eye,
    screen,
    teeth,
    antenna,
    bulb,
    buttons,
    knob,
    mist,
    props,
    // What it is dressed by (wardrobe/dress.ts).
    legs,
    chest,
    skull,
    emblem,
    tip,
    paints: { red, cream, white, chrome, steel, orange },
    read,
  };
}
export type Robot = ReturnType<typeof buildRobot>;
