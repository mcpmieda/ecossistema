import {
  Box3,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  DepthTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  NeutralToneMapping,
  NoBlending,
  PCFShadowMap,
  PerspectiveCamera,
  Raycaster,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  Spherical,
  TextureLoader,
  SRGBColorSpace,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
  Matrix4,
  type Material,
  type MeshStandardMaterial,
  type Texture,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { CAMERA, SCHOOL_ROOMS, type Floor, type Ground, type Landing } from './school-rooms';
import type { Plan, Point } from './plans';
import { reducedMotion } from './standing';

/** Where a room's sign is on the screen, in px: its foot in the room and its head. */
export type Sign = { foot: Vector2; head: Vector2; depth: number };
/** The picture of a room on its page, and what goes in the room with it. */
export type Picture = {
  /** Where it is on the canvas. */
  box: DOMRect;
  plan: Plan;
  /** The place of each student in it. */
  places: readonly Point[];
  /** At each moment of the flight: where the students are, how large, and the corners of the board's
   * screen, all in the canvas's px. */
  follow: (seats: readonly Seat[], screen: readonly Vector2[]) => void;
};
export type Seat = { x: number; y: number; scale: number };
export type SchoolScene = {
  /** The rooms with a class, which can be touched, and the one of the class that is open. */
  offer: (rooms: readonly number[], open: number | undefined) => void;
  /** Lifts the floor over the two rooms below, or puts it back. */
  show: (floor: Floor) => void;
  light: (room: number | null) => void;
  /** Goes into a room, and then says so. */
  enter: (room: number, then: () => void) => void;
  /** Flies to where a room's picture was taken from, and stops with the room over the picture; or
   * leaves from there, up to the whole school. */
  fly: (
    way: 'in' | 'out',
    room: number,
    landing: Landing,
    picture: Picture,
    then: { begun?: () => void; done: () => void },
  ) => Promise<void>;
  dispose: () => void;
};

const WALLS = 2.7;
/** How far a sign stands over its room, or away from the wall it hangs by. */
const POLE = { up: 3.4, out: 3.2 };
/** What the camera frames on each floor: the corners of the school or of the two rooms below. */
const FRAMES: Record<Floor, readonly Ground[]> = {
  cima: [
    [-34, -9],
    [-24, -30.5],
    [15.6, -18],
    [14.5, -8],
    [2, -5],
    [-27, -3],
  ],
  baixo: [
    [-34, -9],
    [-24, -30.5],
    [-16, -28],
    [-18, -20],
    [-25, -8.5],
  ],
};
/** The earth the school stands on: the hill of the patio and, at its back, the low yard of the two
 * rooms below. */
const HILL: readonly Ground[] = [
  [-16.3, -29.4],
  [-6, -27.2],
  [6, -23.6],
  [16.4, -19.6],
  [17.4, -13],
  [13.6, -7],
  [2, -3.4],
  [-12, -1.2],
  [-26, -1.2],
  [-32.6, -3.4],
  [-30.4, -7.2],
  [-26.4, -8.3],
  [-24.4, -14],
  [-22.6, -19.3],
  [-19.1, -20.4],
  [-17.4, -25],
];
const YARD: readonly Ground[] = [
  [-13, -30],
  [-19, -32.6],
  [-26, -31.6],
  [-31, -26],
  [-34.6, -20],
  [-37, -11],
  [-35, -5],
  [-28, -3.6],
  [-14, -12],
];
const OPEN = new Color('#ff5a62');
const PLAIN = new Color('#5b78ff');

const shapeOf = (points: readonly Ground[]) =>
  new Shape(points.map(([x, z]) => new Vector2(x, -z)));
/** Small stains, so that grass and earth are not one flat colour. */
function stains(grass: string, dark: string) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = grass;
  pen.fillRect(0, 0, size, size);
  pen.fillStyle = dark;
  for (let spot = 0; spot < 2600; spot += 1) {
    pen.globalAlpha = 0.04 + Math.random() * 0.13;
    const wide = 1 + Math.random() * 5;
    pen.fillRect(Math.random() * size, Math.random() * size, wide, 1 + Math.random() * 3);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(0.11, 0.11);
  return texture;
}
/** A slab of earth with grass on it, from one height to another. */
function slab(points: readonly Ground[], top: number, bottom: number) {
  const round = new CatmullRomCurve3(
    points.map(([x, z]) => new Vector3(x, 0, z)),
    true,
  );
  const outline = round.getPoints(90).map(({ x, z }): Ground => [x, z]);
  const geometry = new ExtrudeGeometry(shapeOf(outline), {
    depth: top - bottom,
    bevelEnabled: true,
    bevelSize: 0.45,
    bevelThickness: 0.35,
    bevelSegments: 4,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, bottom, 0);
  const earth = [stains('#8a9560', '#4f5f33'), stains('#8f6c4a', '#5b4029')].map(
    (map) => new MeshLambertMaterial({ map }),
  );
  earth.forEach(dresses);
  const mesh = new Mesh(geometry, earth);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return mesh;
}
const ease = (t: number) => 1 - (1 - t) ** 3;
/** Slow at both ends: a flight takes off and lands. */
const glide = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
/** How far from a room without a flight of its own it stops, or starts. */
const CLOSE = 11;
const between = (a: number, b: number, share: number) => a + (b - a) * share;
/** The wall between the camera and the room it lands in goes down: what is ahead of it, over this
 * height, is not drawn. Beyond the wall, the corridor stays up to a parapet. */
const sinking = {
  from: { value: new Vector3() },
  ahead: { value: new Vector3() },
  share: { value: 0 },
};
/** On the way, the room's own picture is thrown over it, as by a projector standing where the flight
 * ends: from there the model and the picture are the same thing, with nothing to change on arrival.
 * What the projector does not see keeps the model's paint, and round the room the school fades into
 * the picture of the page. */
const projector = {
  room: { value: null as Texture | null },
  school: { value: null as Texture | null },
  depth: { value: null as DepthTexture | null },
  /** From the school as it is measured to the projector's own view. */
  view: { value: new Matrix4() },
  /** Undoes how the school is stretched at this moment. */
  measured: { value: new Matrix4() },
  frame: { value: new Vector2(1, 1) },
  /** Where the room's picture is in the frame: left, top, width and height. */
  cut: { value: new Vector4(0, 0, 1, 1) },
  range: { value: new Vector2(1, 400) },
  /** The shadow under the room's picture: how far down, and how soft across and down. */
  shade: { value: new Vector3() },
  share: { value: 0 },
  round: { value: 0 },
};
const PROJECTOR = /* glsl */ `
varying vec4 vThrown;
uniform sampler2D projectorRoom;
uniform sampler2D projectorSchool;
uniform sampler2D projectorDepth;
uniform vec2 projectorFrame;
uniform vec4 projectorCut;
uniform vec2 projectorRange;
uniform vec3 projectorShade;
uniform float projectorShare;
uniform float projectorRound;
bool within(vec2 at) {
  return all(greaterThan(at, vec2(0.0))) && all(lessThan(at, vec2(1.0)));
}
vec2 thrownAt() {
  vec3 seen = vThrown.xyz / vThrown.w;
  return vec2(seen.x * 0.5 + 0.5, 0.5 - seen.y * 0.5);
}
vec4 roomAt(vec2 inside) {
  return within(inside) ? texture2D(projectorRoom, vec2(inside.x, 1.0 - inside.y)) : vec4(0.0);
}
// The school in the page's picture, already with the room's shadow over it.
vec4 roundAt(vec2 spot, vec2 inside) {
  vec4 school = within(spot) ? texture2D(projectorSchool, vec2(spot.x, 1.0 - spot.y)) : vec4(0.0);
  float shade = 0.0;
  for (int i = -1; i <= 1; i++)
    for (int j = -1; j <= 1; j++) {
      vec2 at = inside - vec2(0.0, projectorShade.x) + vec2(i, j) * projectorShade.yz * 1.2;
      if (within(at)) shade += textureLod(projectorRoom, vec2(at.x, 1.0 - at.y), 4.0).a;
    }
  shade *= 0.32 / 9.0;
  return vec4(school.rgb * school.a * (1.0 - shade), school.a + shade * (1.0 - school.a));
}
`;
const PROJECTED = /* glsl */ `
if (projectorShare > 0.0) {
  vec2 spot = thrownAt();
  float near = projectorRange.x, far = projectorRange.y;
  float deep = texture2D(projectorDepth, vec2(spot.x, 1.0 - spot.y)).x * 2.0 - 1.0;
  float first = 2.0 * near * far / (far + near - deep * (far - near));
  // From the projector's own place, on arrival, all that is seen is painted.
  float shown = max(vThrown.w > first + 0.22 ? 0.0 : 1.0, smoothstep(0.9, 1.0, projectorRound));
  vec2 inside = (spot * projectorFrame - projectorCut.xy) / projectorCut.zw;
  vec4 room = roomAt(inside);
  vec3 paint = mix(gl_FragColor.rgb, room.rgb, projectorShare * shown * step(0.5, room.a));
  float outside = projectorRound * (1.0 - step(0.5, room.a));
  gl_FragColor = vec4(paint, gl_FragColor.a);
  if (outside > 0.0) gl_FragColor = mix(gl_FragColor, roundAt(spot, inside), outside);
}
`;
/** Lies under the school and has what the model has not: the trees, the hills and the shadow, which
 * come with the flight and not after it. On arrival it is the page's own picture. */
const CARPET = /* glsl */ `
${PROJECTOR}
void main() {
  vec2 spot = thrownAt();
  vec2 inside = (spot * projectorFrame - projectorCut.xy) / projectorCut.zw;
  vec4 room = roomAt(inside);
  vec4 round = roundAt(spot, inside) * projectorRound;
  float over = room.a * smoothstep(0.9, 1.0, projectorRound);
  gl_FragColor = vec4(room.rgb * over + round.rgb * (1.0 - over), over + round.a * (1.0 - over));
}
`;
const THROWN = {
  projectorRoom: projector.room,
  projectorSchool: projector.school,
  projectorDepth: projector.depth,
  projectorView: projector.view,
  projectorMeasured: projector.measured,
  projectorFrame: projector.frame,
  projectorCut: projector.cut,
  projectorRange: projector.range,
  projectorShade: projector.shade,
  projectorShare: projector.share,
  projectorRound: projector.round,
};
function dresses(material: Material) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      sinkFrom: sinking.from,
      sinkAhead: sinking.ahead,
      sinkShare: sinking.share,
      ...THROWN,
    });
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vPlace;
        varying vec4 vThrown;
        uniform mat4 projectorView;
        uniform mat4 projectorMeasured;`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vec4 place = modelMatrix * vec4(transformed, 1.0);
        vPlace = place.xyz;
        vThrown = projectorView * projectorMeasured * place;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vPlace;
        uniform vec3 sinkFrom;
        uniform vec3 sinkAhead;
        uniform float sinkShare;
        ${PROJECTOR}`,
      )
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        float ahead = dot(vPlace - sinkFrom, sinkAhead);
        float left = ahead > 0.25 ? 1.0 : 0.3;
        if (sinkShare > 0.0 && ahead > 0.0 && vPlace.y - sinkFrom.y > mix(3.2, left, sinkShare)) discard;`,
      )
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>\n${PROJECTED}`);
  };
}

/** The open school, that a finger or the mouse turns and brings closer. It is drawn only while
 * something moves, so a phone rests when nobody touches it. */
export async function mountSchool(
  canvas: HTMLCanvasElement,
  url: string,
  /** The pictures of the rooms it may fly to. */
  plans: readonly Plan[],
  /** The room it is seen from at first, rising from it. */
  risesFrom: number | undefined,
  /** Nobody waits for it any more. */
  gone: AbortSignal,
  events: {
    /** What the page's own words and buttons take of the picture, over and under, in px. */
    taken: () => { over: number; under: number };
    onHover: (room: number | null) => void;
    onPick: (room: number) => void;
    onSigns: (signs: ReadonlyMap<number, Sign>) => void;
  },
): Promise<SchoolScene> {
  const model = (await new GLTFLoader().loadAsync(url)).scene;
  // One canvas has one renderer: a second one, even idle, would leave the first drawing wrong.
  gone.throwIfAborted();
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 1, 400);

  // The light of the morning, low enough for the walls to draw their shadows on the floors.
  scene.add(new HemisphereLight('#e6efff', '#b9a184', 2.5));
  const sun = new DirectionalLight('#fff0d2', 3.2);
  sun.position.set(-30, 34, -40);
  sun.target.position.set(-10, -3, -17);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.06;
  sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, {
    left: -32,
    right: 32,
    top: 26,
    bottom: -26,
    near: 5,
    far: 90,
  });
  scene.add(sun, sun.target);
  /** The school and its ground, which get wider together on the way to a room. */
  const whole = new Group();
  whole.matrixAutoUpdate = false;
  whole.add(slab(YARD, -5.8, -8.4), slab(HILL, -3.1, -8.4), model);
  scene.add(whole);
  const carpet = new Mesh(
    new BufferGeometry(),
    new ShaderMaterial({
      uniforms: THROWN,
      vertexShader: /* glsl */ `
        varying vec4 vThrown;
        uniform mat4 projectorView;
        uniform mat4 projectorMeasured;
        void main() {
          vec4 place = modelMatrix * vec4(position, 1.0);
          vThrown = projectorView * projectorMeasured * place;
          gl_Position = projectionMatrix * viewMatrix * place;
        }`,
      fragmentShader: CARPET,
      blending: NoBlending,
      depthTest: false,
      depthWrite: false,
      side: DoubleSide,
    }),
  );
  carpet.renderOrder = -1;
  carpet.frustumCulled = false;
  carpet.visible = false;
  whole.add(carpet);

  const upper = model.getObjectByName('cima') ?? new Group();
  /** The upper floor has its own materials, to fade by itself. */
  const fading: Material[] = [];
  const own = new Map<Material, Material>();
  /** The plainest paint: on an old computer it turned at 27 pictures a second with the model's own. */
  const plain = new Map<Material, Material>();
  model.traverse((item) => {
    if (!(item instanceof Mesh)) return;
    const from = item.material as MeshStandardMaterial;
    const { color, map, transparent, opacity, side } = from;
    if (!plain.has(from)) {
      const paint = new MeshLambertMaterial({ color, map, transparent, opacity, side });
      dresses(paint);
      plain.set(from, paint);
    }
    item.material = plain.get(from)!;
    item.castShadow = !transparent;
    item.receiveShadow = true;
  });
  upper.traverse((item) => {
    if (!(item instanceof Mesh)) return;
    const from = item.material as Material;
    const mine = own.get(from) ?? from.clone();
    if (!own.has(from)) {
      dresses(mine);
      own.set(from, mine);
      mine.userData.opacity = from.opacity;
      mine.userData.glass = from.transparent;
      fading.push(mine);
    }
    item.material = mine;
  });

  /** Of each room: what is touched, which is all of it up to the top of the walls, and its floor,
   * which lights up. */
  const rooms = Object.entries(SCHOOL_ROOMS).map(([id, room]) => {
    const shape = shapeOf(room.corners);
    const solid = new ExtrudeGeometry(shape, { depth: WALLS, bevelEnabled: false });
    solid.rotateX(-Math.PI / 2);
    solid.translate(0, room.y, 0);
    const box = new Mesh(solid);
    box.userData.room = Number(id);
    box.updateMatrixWorld();
    const flat = new ShapeGeometry(shape);
    flat.rotateX(-Math.PI / 2);
    flat.translate(0, room.y + 0.06, 0);
    const paint = new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    const plate = new Mesh(flat, paint);
    whole.add(plate);
    const middle = new Vector3(
      room.corners.reduce((sum, [x]) => sum + x, 0) / 4,
      room.y,
      room.corners.reduce((sum, [, z]) => sum + z, 0) / 4,
    );
    return { id: Number(id), ...room, box, plate, paint, middle };
  });
  const roomOf = (id: number) => rooms.find((room) => room.id === id)!;

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.rotateSpeed = 0.7;
  controls.minPolarAngle = 0.12;
  controls.maxPolarAngle = 1.12;

  /** What is taken: the school is in the middle of the rest. */
  let taken = { over: 0, under: 0 };
  let floor: Floor = 'cima';
  let lifted = 0;
  /** Somebody chose how near it is; until then it keeps itself whole in sight as it turns. */
  let zoomed = false;
  let offered = new Set<number>();
  let opened: number | undefined;
  let lit: number | null = null;
  /** On its way to a room's picture, or from it. */
  let landing = false;
  let moving: {
    step: (share: number) => void;
    from: number;
    ms: number;
    end?: () => void;
    pace: (share: number) => number;
  } | null = null;
  let frame = 0;
  let last = 0;
  /** The points it is drawn with for each of the screen's: fewer while it moves. */
  let sized = 0;
  const sharp = (points: number) => {
    if (points === sized) return;
    sized = points;
    renderer.setPixelRatio(points);
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  };
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(draw);
  };
  const move = (
    ms: number,
    step: (share: number) => void,
    end?: () => void,
    pace: (share: number) => number = ease,
  ) => {
    moving = { step, end, pace, from: performance.now(), ms: reducedMotion() ? 1 : ms };
    wake();
  };

  /** The outer walls of the rooms below, down to the yard: from their side they are framed too. */
  const below = rooms
    .filter(({ floor: its }) => its === 'baixo')
    .flatMap(({ corners, y }) => corners.map(([x, z]) => new Vector3(x, y, z)));
  /** Where the camera stands to have everything it frames in sight, signs too, from that side, and how
   * far the picture goes up to have it in the middle of what is free. */
  const standFor = (which: Floor, around: number, over: number) => {
    const y = which === 'cima' ? -2.3 : -5.2;
    const framed = FRAMES[which].flatMap(([x, z]) => [
      new Vector3(x, y, z),
      new Vector3(x, y + 5.4, z),
    ]);
    const target = new Box3().setFromPoints(framed).getCenter(new Vector3()).setY(y);
    const points = [...framed, ...below];
    const { clientWidth: wide, clientHeight: high } = canvas;
    const top = taken.over + high * 0.015;
    const bottom = high * 0.985 - taken.under;
    const eye = camera.clone();
    eye.setViewOffset(wide, high, 0, 0, wide, high);
    const spanFrom = (distance: number) => {
      eye.position.setFromSpherical(new Spherical(distance, over, around)).add(target);
      eye.lookAt(target);
      eye.updateMatrixWorld();
      const seen = points.map((point) => point.clone().project(eye));
      const heights = seen.map(({ y: up }) => ((1 - up) / 2) * high);
      return {
        beyond: Math.max(...seen.map(({ x }) => Math.abs(x))),
        first: Math.min(...heights),
        last: Math.max(...heights),
      };
    };
    let [near, far] = [8, 200];
    for (let turn = 0; turn < 14; turn += 1) {
      const middle = (near + far) / 2;
      const { beyond, first, last } = spanFrom(middle);
      if (beyond < 0.95 && last - first < bottom - top) far = middle;
      else near = middle;
    }
    const { first, last } = spanFrom(far);
    return { target, distance: far, shift: (first + last - top - bottom) / 2 };
  };
  const raise = (shift: number) => {
    const { clientWidth, clientHeight } = canvas;
    camera.setViewOffset(clientWidth, clientHeight, 0, shift, clientWidth, clientHeight);
  };
  /** A tall screen has the school lying along it. */
  const firstSide = () => (camera.aspect < 0.9 ? -1.2 : -0.12);
  const place = (target: Vector3, distance: number, around: number, over: number) => {
    controls.target.copy(target);
    camera.position.setFromSpherical(new Spherical(distance, over, around)).add(target);
    camera.lookAt(target);
  };
  const limit = (distance: number) => {
    controls.minDistance = distance * 0.32;
    controls.maxDistance = distance * 1.25;
  };
  const frameOn = (which: Floor, ms: number, around: number, over: number) => {
    const to = standFor(which, around, over);
    const from = {
      target: controls.target.clone(),
      side: new Spherical().setFromVector3(camera.position.clone().sub(controls.target)),
      shift: camera.view?.offsetY ?? 0,
    };
    controls.minDistance = 0;
    controls.maxDistance = Infinity;
    zoomed = false;
    move(
      ms,
      (share) => {
        const part = (a: number, b: number) => between(a, b, share);
        raise(part(from.shift, to.shift));
        place(
          from.target.clone().lerp(to.target, share),
          part(from.side.radius, to.distance),
          part(from.side.theta, around),
          part(from.side.phi, over),
        );
      },
      () => limit(to.distance),
    );
  };

  const at = new Vector3();
  const onScreen = (x: number, y: number, z: number) => {
    at.set(x, y, z).project(camera);
    return new Vector2(
      ((at.x + 1) / 2) * canvas.clientWidth,
      ((1 - at.y) / 2) * canvas.clientHeight,
    );
  };
  const signs = () => {
    const found = new Map<number, Sign>();
    for (const { id, middle, y, floor: its, outside } of rooms) {
      if (landing || !offered.has(id) || (floor === 'baixo' && its === 'cima')) continue;
      const depth = camera.position.distanceTo(middle);
      if (outside && floor === 'cima') {
        const away = new Vector2(outside[0] - middle.x, outside[1] - middle.z).setLength(POLE.out);
        found.set(id, {
          depth,
          foot: onScreen(outside[0], y + 1.3, outside[1]),
          head: onScreen(outside[0] + away.x, y + 1.3, outside[1] + away.y),
        });
      } else
        found.set(id, {
          depth,
          foot: onScreen(middle.x, y + 0.1, middle.z),
          head: onScreen(middle.x, y + POLE.up, middle.z),
        });
    }
    events.onSigns(found);
  };

  /** The floor over the two rooms below goes up and fades, all of it at 1. */
  function lift(share: number) {
    lifted = share;
    upper.position.y = lifted * 9;
    upper.visible = lifted < 0.97;
    for (const material of fading) {
      const { opacity, glass } = material.userData as { opacity: number; glass: boolean };
      material.transparent = glass || lifted > 0;
      material.opacity = opacity * Math.max(0, 1 - lifted * 1.15);
    }
    renderer.shadowMap.needsUpdate = true;
  }
  function draw(now: number) {
    frame = 0;
    const passed = Math.min(50, now - last);
    last = now;
    let more = false;
    /** The camera is going somewhere: what passes by needs fewer points. */
    let travels = moving !== null;
    if (moving) {
      const { step, from, ms, end, pace } = moving;
      const share = Math.min(1, Math.max(0, (now - from) / ms));
      step(pace(share));
      if (share < 1) more = true;
      else {
        moving = null;
        end?.();
        more = moving !== null;
      }
    } else if (controls.update()) {
      more = true;
      travels = true;
    }
    const near = (value: number, to: number) => {
      const next = value + (to - value) * (1 - Math.exp(-passed / 90));
      if (Math.abs(to - next) < 0.004) return to;
      more = true;
      return next;
    };
    if (!moving && !zoomed && controls.enabled) {
      const side = new Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      const { distance, shift } = standFor(floor, side.theta, side.phi);
      const now2 = camera.view?.offsetY ?? 0;
      if (Math.abs(shift - now2) > 0.5) raise(near(now2, shift));
      controls.maxDistance = Math.max(controls.maxDistance, distance * 1.25);
      if (Math.abs(distance - side.radius) > 0.05)
        place(controls.target, near(side.radius, distance), side.theta, side.phi);
    }
    const wanted = floor === 'baixo' ? 1 : 0;
    if (lifted !== wanted) lift(near(lifted, wanted));
    for (const { id, paint, plate, floor: its } of rooms) {
      const mine = offered.has(id) && !landing;
      let to = mine ? 0.14 : 0;
      if (id === opened && mine) to = 0.46;
      if (id === lit) to = 0.66;
      paint.color.copy(id === opened ? OPEN : PLAIN);
      paint.opacity = near(paint.opacity, to);
      plate.visible = paint.opacity > 0 && (its === 'baixo' || lifted < 0.5);
    }
    const fewer = devicePixelRatio < 2 ? 1 : 1.5;
    sharp(Math.min(devicePixelRatio, travels ? fewer : 2));
    renderer.render(scene, camera);
    signs();
    // One more after it stops, with every point.
    if (more || travels) wake();
  }

  const ray = new Raycaster();
  const roomUnder = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new Vector2(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        1 - ((event.clientY - box.top) / box.height) * 2,
      ),
      camera,
    );
    const touched = rooms.filter(({ floor: its }) => floor === 'cima' || its === 'baixo');
    const [hit] = ray.intersectObjects(touched.map(({ box: solid }) => solid));
    const id = hit?.object.userData.room as number | undefined;
    return id !== undefined && offered.has(id) ? id : null;
  };
  let pressed: { x: number; y: number; id: number } | null = null;
  const off = new AbortController();
  const on = (type: string, handler: (event: PointerEvent) => void) =>
    canvas.addEventListener(type, handler as EventListener, { signal: off.signal });
  on('pointerdown', (event) => {
    // A second finger is bringing it closer, not choosing.
    if (!event.isPrimary) zoomed = true;
    pressed = event.isPrimary ? { x: event.clientX, y: event.clientY, id: event.pointerId } : null;
    canvas.dataset.held = 'true';
  });
  on('pointermove', (event) => {
    if (event.pointerType === 'mouse' && !event.buttons) events.onHover(roomUnder(event));
  });
  on('pointerleave', () => events.onHover(null));
  on('pointercancel', () => {
    pressed = null;
    delete canvas.dataset.held;
  });
  on('pointerup', (event) => {
    delete canvas.dataset.held;
    if (!pressed || pressed.id !== event.pointerId) return;
    const still = Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) < 8;
    pressed = null;
    const id = still ? roomUnder(event) : null;
    if (id !== null) events.onPick(id);
  });
  canvas.addEventListener('wheel', () => (zoomed = true), { passive: true, signal: off.signal });
  controls.addEventListener('change', wake);

  const seenFirst = new WebGLRenderTarget(1400, 700, { depthTexture: new DepthTexture(1400, 700) });
  // For the projector's view too, or the first flight would stop to prepare it.
  renderer.setRenderTarget(seenFirst);
  const unseen = renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(null);
  await Promise.all([unseen, renderer.compileAsync(scene, camera)]);
  /** The pictures are at hand before anyone flies: nothing is left to load on the way. */
  const pictures = new Map<string, Promise<Texture | null>>();
  const pictureOf = (address: string | undefined) => {
    if (!address) return Promise.resolve(null);
    if (!pictures.has(address))
      pictures.set(
        address,
        new TextureLoader().loadAsync(address).then(
          (texture) => {
            texture.anisotropy = 4;
            renderer.initTexture(texture);
            return texture;
          },
          () => null,
        ),
      );
    return pictures.get(address)!;
  };
  for (const plan of plans) void Promise.all([pictureOf(plan.light), pictureOf(plan.school)]);
  const blank = new CanvasTexture(document.createElement('canvas'));
  let shaped = false;
  const fit = () => {
    sized = 0;
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    taken = events.taken();
    raise(camera.view?.offsetY ?? 0);
  };
  const watch = new ResizeObserver(() => {
    if (!canvas.clientWidth || !canvas.clientHeight || landing) return;
    fit();
    if (!shaped) {
      // It arrives turning, so whoever sees it knows that it turns.
      shaped = true;
      const side = firstSide();
      const { target, distance, shift } = standFor('cima', side, 0.78);
      raise(shift);
      if (risesFrom === undefined) place(target, distance * 1.35, side + 0.75, 1.05);
      else place(roomOf(risesFrom).middle, CLOSE, side + 0.3, 0.78);
      renderer.shadowMap.needsUpdate = true;
      frameOn('cima', 1700, side, 0.78);
    } else if (!moving) limit(standFor(floor, controls.getAzimuthalAngle(), 0.78).distance);
    wake();
  });
  watch.observe(canvas);

  return {
    offer: (list, open) => {
      offered = new Set(list);
      opened = open;
      wake();
    },
    show: (next) => {
      if (next === floor) return;
      floor = next;
      frameOn(next, 900, controls.getAzimuthalAngle(), Math.min(0.8, controls.getPolarAngle()));
    },
    light: (room) => {
      lit = room;
      wake();
    },
    enter: (id, then) => {
      const { middle } = roomOf(id);
      const from = camera.position.clone();
      const target = controls.target.clone();
      const to = middle.clone().add(new Vector3().subVectors(from, target).setLength(CLOSE));
      controls.enabled = false;
      controls.minDistance = 0;
      lit = id;
      move(
        720,
        (share) => {
          camera.position.lerpVectors(from, to, share);
          controls.target.lerpVectors(target, middle, share);
          camera.lookAt(controls.target);
        },
        then,
      );
    },
    fly: async (way, id, landed, { box, plan, places, follow }, { begun, done }) => {
      const { facing, board: boardAt, over, side, shift, wider, heads } = landed;
      const { floor: its } = roomOf(id);
      const across2 = (plan.around[2] / 100) * plan.width;
      const high2 = across2 / CAMERA.ratio;
      const [x, y] = [(-plan.around[0] / 100) * plan.width, (-plan.around[1] / 100) * plan.height];
      landing = true;
      // A room downstairs is under another: the upper floor goes on the way in, and comes back.
      floor = way === 'in' ? its : 'cima';
      if (way === 'out' && its === 'baixo') lift(1);
      if (way === 'out') {
        shaped = true;
        fit();
        const { target, distance, shift: up1 } = standFor('cima', firstSide(), 0.78);
        raise(up1);
        place(target, distance, firstSide(), 0.78);
      }
      const whole1 = { lens: camera.fov, min: controls.minPolarAngle, max: controls.maxPolarAngle };
      controls.enabled = false;
      controls.minDistance = 0;
      controls.maxDistance = Infinity;
      controls.minPolarAngle = 0;
      controls.maxPolarAngle = Math.PI;
      lit = null;
      const [photo, round] = await Promise.all([pictureOf(plan.light), pictureOf(plan.school)]);
      const { corners, middle } = roomOf(id);
      const along = (from: Ground, to: Ground) => new Vector3(to[0] - from[0], 0, to[1] - from[1]);
      const across = along(corners[0], corners[1]);
      const deep = along(corners[0], corners[3]);
      const [back, right] = {
        front: [deep.clone().negate(), across.clone().negate()],
        back: [deep.clone(), across.clone()],
        left: [across.clone().negate(), deep.clone()],
        right: [across.clone(), deep.clone().negate()],
      }[facing] as [Vector3, Vector3];
      const [halfDeep, halfWide] = [back.length() / 2, right.length() / 2];
      back.normalize();
      right.normalize();
      sinking.ahead.value.copy(back).negate();
      sinking.from.value.copy(middle).addScaledVector(back, -halfDeep + 0.012);

      const radians = Math.PI / 180;
      const up = new Vector3(0, 1, 0);
      const target = middle.clone().setY(middle.y + CAMERA.height);
      const eye = right
        .clone()
        .multiplyScalar(Math.sin(side * radians))
        .addScaledVector(back, -Math.cos(side * radians))
        .multiplyScalar(Math.cos(over * radians))
        .setY(Math.sin(over * radians))
        .multiplyScalar(CAMERA.away);
      const to = new Spherical().setFromVector3(eye);
      const there = new Matrix4()
        .makeTranslation(middle)
        .multiply(new Matrix4().makeBasis(right, up, right.clone().cross(up)));
      const home = there.clone().invert();
      const stretched = (share: number) =>
        there
          .clone()
          .multiply(new Matrix4().makeScale(between(1, wider, share), 1, 1))
          .multiply(home);

      // The projector: the camera the picture was taken with, in its own points.
      const lens = (across2 * CAMERA.away) / CAMERA.across;
      const eyeOfPhoto = new PerspectiveCamera(
        (2 * Math.atan(high2 / 2 / lens)) / radians,
        across2 / high2,
        1,
        400,
      );
      eyeOfPhoto.setViewOffset(across2, high2, 0, -shift * across2, across2, high2);
      eyeOfPhoto.position.copy(target).add(eye);
      eyeOfPhoto.lookAt(target);
      eyeOfPhoto.updateMatrixWorld();
      const wide3 = stretched(1);
      projector.room.value = photo ?? blank;
      projector.school.value = round ?? blank;
      projector.view.value
        .multiplyMatrices(eyeOfPhoto.projectionMatrix, eyeOfPhoto.matrixWorldInverse)
        .multiply(wide3);
      projector.frame.value.set(across2, high2);
      projector.cut.value.set(x, y, plan.width, plan.height);
      projector.shade.value.set(26 / box.height, 13 / box.width, 13 / box.height);
      projector.share.value = 0;
      // What it sees first, once, so that nothing behind is painted.
      whole.matrix.copy(wide3);
      whole.matrixWorldNeedsUpdate = true;
      sinking.share.value = 1;
      carpet.visible = false;
      for (const { plate } of rooms) plate.visible = false;
      projector.depth.value = null;
      // Leaving from a room, this is the first time it is drawn at all.
      renderer.shadowMap.needsUpdate = true;
      const over1 = upper.visible;
      upper.visible = its === 'cima';
      renderer.setRenderTarget(seenFirst);
      renderer.render(scene, eyeOfPhoto);
      renderer.setRenderTarget(null);
      upper.visible = over1;
      projector.depth.value = seenFirst.depthTexture;
      sinking.share.value = 0;

      // Where the marks of the picture are in the school, as it is measured.
      const backTo = wide3.clone().invert();
      const placeOf = ([left, top]: Point, on: Vector3, facingTo: Vector3) => {
        const ray3 = new Vector3(
          ((x + (left / 100) * plan.width) / across2) * 2 - 1,
          1 - ((y + (top / 100) * plan.height) / high2) * 2,
          0.5,
        )
          .unproject(eyeOfPhoto)
          .sub(eyeOfPhoto.position);
        const reach = on.clone().sub(eyeOfPhoto.position).dot(facingTo) / ray3.dot(facingTo);
        return eyeOfPhoto.position.clone().addScaledVector(ray3, reach).applyMatrix4(backTo);
      };
      const ground = [
        [0, 0],
        [across2, 0],
        [0, high2],
        [across2, high2],
      ].map(([left, top]) =>
        placeOf([((left! - x) / plan.width) * 100, ((top! - y) / plan.height) * 100], middle, up),
      );
      carpet.geometry.setFromPoints(ground).setIndex([0, 1, 2, 2, 1, 3]);
      const seats = places.map((seat) => placeOf(seat, middle.clone().setY(middle.y + heads), up));
      const board =
        boardAt === facing
          ? { on: middle.clone().addScaledVector(back, halfDeep), facing: back }
          : { on: middle.clone().addScaledVector(right, -halfWide * wider), facing: right };
      const screen = plan.screen.map((corner) => placeOf(corner, board.on, board.facing));

      // How the picture's own camera falls on this canvas.
      const scale = box.width / plan.width;
      const { clientWidth: wide, clientHeight: high } = canvas;
      const focus = lens * scale;
      const centre = {
        x: box.left + (across2 / 2 - x) * scale,
        y: box.top + (high2 / 2 + shift * across2 - y) * scale,
      };
      const start = {
        target: controls.target.clone(),
        side: new Spherical().setFromVector3(camera.position.clone().sub(controls.target)),
        focus: high / 2 / Math.tan((camera.fov * radians) / 2),
        x: camera.view?.offsetX ?? 0,
        y: camera.view?.offsetY ?? 0,
      };
      // By the shortest way round.
      const turn = Math.atan2(
        Math.sin(to.theta - start.side.theta),
        Math.cos(to.theta - start.side.theta),
      );
      /** From this far round the picture would show its other side. */
      const [from, whole2] = Math.abs(turn) > 1 ? [0.55, 0.88] : [0.1, 0.5];
      const part = (share: number, a: number, b: number) =>
        Math.min(1, Math.max(0, (share - a) / (b - a)));
      const step = (share: number) => {
        whole.matrix.copy(stretched(share));
        whole.matrixWorldNeedsUpdate = true;
        projector.measured.value.copy(whole.matrix).invert();
        projector.share.value = Math.max(0.0001, part(share, from, whole2));
        projector.round.value = part(share, 0.45, 1);
        carpet.visible = projector.round.value > 0;
        sinking.share.value = part(share, 0.3, 0.9);
        const now = start.focus * (focus / start.focus) ** share;
        camera.fov = (2 * Math.atan(high / 2 / now)) / radians;
        camera.setViewOffset(
          wide,
          high,
          between(start.x, wide / 2 - centre.x, share),
          between(start.y, high / 2 - centre.y, share),
          wide,
          high,
        );
        place(
          start.target.clone().lerp(target, share),
          start.side.radius * (to.radius / start.side.radius) ** share,
          start.side.theta + turn * share,
          between(start.side.phi, to.phi, share),
        );
        camera.updateMatrixWorld();
        const seen = (point: Vector3) => {
          const now3 = point.clone().applyMatrix4(whole.matrix);
          return { now3, at: onScreen(now3.x, now3.y, now3.z) };
        };
        follow(
          seats.map((seat) => {
            const { now3, at: spot } = seen(seat);
            const size1 = now / now3.distanceTo(camera.position);
            const size0 = focus / seat.clone().applyMatrix4(wide3).distanceTo(eyeOfPhoto.position);
            return { x: spot.x, y: spot.y, scale: size1 / size0 };
          }),
          screen.map((corner) => seen(corner).at),
        );
      };
      if (way === 'in') return move(2100, step, done, glide);
      step(1);
      sharp(Math.min(devicePixelRatio, 2));
      renderer.render(scene, camera);
      begun?.();
      move(
        2100,
        (share) => step(1 - share),
        () => {
          landing = false;
          projector.share.value = 0;
          carpet.visible = false;
          camera.fov = whole1.lens;
          controls.minPolarAngle = whole1.min;
          controls.maxPolarAngle = whole1.max;
          controls.enabled = true;
          limit(start.side.radius);
          done();
        },
        glide,
      );
    },
    dispose: () => {
      cancelAnimationFrame(frame);
      frame = -1;
      sinking.share.value = 0;
      projector.share.value = 0;
      projector.round.value = 0;
      // They were of this renderer: the next one would take them for its own.
      projector.room.value = null;
      projector.school.value = null;
      projector.depth.value = null;
      seenFirst.dispose();
      for (const picture of pictures.values()) void picture.then((texture) => texture?.dispose());
      off.abort();
      watch.disconnect();
      controls.dispose();
      scene.traverse((item) => {
        if (!(item instanceof Mesh)) return;
        (item.geometry as { dispose: () => void }).dispose();
        for (const material of [item.material].flat() as Material[]) material.dispose();
      });
      renderer.dispose();
    },
  };
}
