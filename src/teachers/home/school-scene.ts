import {
  BasicShadowMap,
  Box3,
  BufferGeometry,
  CanvasTexture,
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
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShaderMaterial,
  Shape,
  ShapeGeometry,
  Spherical,
  TextureLoader,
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
import { FINGER, reducedMotion } from './device';

/** Where a room's sign is on the screen, in px: its foot in the room and its head. */
export type Sign = { foot: Vector2; head: Vector2; depth: number };
/** The picture of a room on its page, and what goes in the room with it. */
export type Picture = {
  /** Where it is on the canvas now: the page may still be settling round it. */
  box: () => DOMRect;
  plan: Plan;
  /** The place of each student in it. */
  places: readonly Point[];
  /** At each moment of the flight: where the picture is, where the students are, how large, and the
   * corners of the board's screen, all in the canvas's px. */
  follow: (box: DOMRect, seats: readonly Seat[], screen: readonly Vector2[]) => void;
};
type Seat = { x: number; y: number; scale: number };
type SchoolEvents = {
  /** What the page's own words and buttons take of the picture, over and under, in px. */
  taken: () => { over: number; under: number };
  onHover: (room: number | null) => void;
  onPick: (room: number) => void;
  onSigns: (signs: ReadonlyMap<number, Sign>) => void;
};
export type SchoolScene = {
  canvas: HTMLCanvasElement;
  /** Has the pictures of a room at hand, so that a flight there or from there has nothing to wait for. */
  bring: (plan: Plan) => Promise<unknown>;
  /** Comes to a page, whole or rising from one of its rooms; what it gives puts it away again. */
  appear: (its: SchoolEvents, risesFrom: number | undefined) => () => void;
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
};

const WALLS = 2.7;
/** How far a sign stands over its room, or away from the wall it hangs by. */
const POLE = { up: 3.4, out: 3.2 };
/** What the camera frames on each floor: the corners of the school or of the two rooms below. */
const FRAMES: Record<Floor, readonly Ground[]> = {
  cima: [
    [-34, -9],
    [-24, -30.5],
    [17.6, -18],
    [14, -1],
    [-3, 2],
    [-32, 5],
  ],
  baixo: [
    [-34, -9],
    [-24, -30.5],
    [-16, -28],
    [-18, -20],
    [-25, -8.5],
  ],
};
const OPEN = new Color('#ff5a62');
const PLAIN = new Color('#5b78ff');

const shapeOf = (points: readonly Ground[]) =>
  new Shape(points.map(([x, z]) => new Vector2(x, -z)));
const ease = (t: number) => 1 - (1 - t) ** 3;
/** Slow at both ends, and soon on its way: a flight takes off and lands. */
const glide = (t: number) => t * t * (3 - 2 * t);
/** Long enough to be followed, and no longer (owner request of 29/12/2026). */
const FLIGHT_MS = 1300;
/** How much of the way in from which the class is seen in its room: before it, nobody is moved. */
const NEAR = 0.4;
const LENS = 30;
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
  /** The school in the page's picture, already with the room's shadow over it: made once a flight. */
  around: { value: null as Texture | null },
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
  /** How many times smaller than its picture the room is now, in halves. */
  far: { value: 0 },
  share: { value: 0 },
  round: { value: 0 },
};
/* Every texture is read with its level given: read otherwise, the whole of this would run for each point of
 * the screen even while nothing is thrown. */
const PROJECTOR = /* glsl */ `
varying vec4 vThrown;
uniform sampler2D projectorRoom;
uniform sampler2D projectorAround;
uniform sampler2D projectorDepth;
uniform vec2 projectorFrame;
uniform vec4 projectorCut;
uniform vec2 projectorRange;
uniform float projectorFar;
uniform float projectorShare;
uniform float projectorRound;
bool within(vec2 at) {
  return all(greaterThan(at, vec2(0.0))) && all(lessThan(at, vec2(1.0)));
}
vec2 thrownAt() {
  return vThrown.xy / vThrown.w * 0.5 + 0.5;
}
vec4 roomAt(vec2 at) {
  vec2 inside = (vec2(at.x, 1.0 - at.y) * projectorFrame - projectorCut.xy) / projectorCut.zw;
  return within(inside) ? textureLod(projectorRoom, vec2(inside.x, 1.0 - inside.y), projectorFar) : vec4(0.0);
}
vec4 aroundAt(vec2 at) {
  return within(at) ? textureLod(projectorAround, at, 0.0) : vec4(0.0);
}
`;
const PROJECTED = /* glsl */ `
if (projectorShare > 0.0) {
  vec2 at = thrownAt();
  float near = projectorRange.x, far = projectorRange.y;
  float deep = textureLod(projectorDepth, at, 0.0).x * 2.0 - 1.0;
  float first = 2.0 * near * far / (far + near - deep * (far - near));
  // From the projector's own place, on arrival, all that is seen is painted.
  float shown = max(vThrown.w > first + 0.22 ? 0.0 : 1.0, smoothstep(0.9, 1.0, projectorRound));
  vec4 room = roomAt(at);
  float isRoom = step(0.5, room.a);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, room.rgb, projectorShare * shown * isRoom);
  gl_FragColor = mix(gl_FragColor, aroundAt(at), projectorRound * (1.0 - isRoom));
}
`;
/** Lies under the school and has what the model has not: the trees, the hills and the shadow, which
 * come with the flight and not after it. On arrival it is the page's own picture. */
const CARPET = /* glsl */ `
${PROJECTOR}
void main() {
  vec2 at = thrownAt();
  vec4 room = roomAt(at);
  vec4 around = aroundAt(at) * projectorRound;
  float over = room.a * smoothstep(0.9, 1.0, projectorRound);
  gl_FragColor = vec4(room.rgb * over + around.rgb * (1.0 - over), over + around.a * (1.0 - over));
}
`;
/** The school of the page's picture with the soft shadow of the room over it. */
const AROUND = /* glsl */ `
varying vec2 vAt;
uniform sampler2D projectorRoom;
uniform sampler2D projectorSchool;
uniform vec2 projectorFrame;
uniform vec4 projectorCut;
uniform vec3 projectorShade;
void main() {
  vec4 school = texture2D(projectorSchool, vAt);
  vec2 inside = (vec2(vAt.x, 1.0 - vAt.y) * projectorFrame - projectorCut.xy) / projectorCut.zw;
  float shade = 0.0;
  for (int i = -1; i <= 1; i++)
    for (int j = -1; j <= 1; j++) {
      vec2 at = inside - vec2(0.0, projectorShade.x) + vec2(i, j) * projectorShade.yz * 1.2;
      if (all(greaterThan(at, vec2(0.0))) && all(lessThan(at, vec2(1.0))))
        shade += textureLod(projectorRoom, vec2(at.x, 1.0 - at.y), 4.0).a;
    }
  shade *= 0.32 / 9.0;
  gl_FragColor = vec4(school.rgb * school.a * (1.0 - shade), school.a + shade * (1.0 - school.a));
}
`;
const THROWN = {
  projectorRoom: projector.room,
  projectorSchool: projector.school,
  projectorAround: projector.around,
  projectorDepth: projector.depth,
  projectorView: projector.view,
  projectorMeasured: projector.measured,
  projectorFrame: projector.frame,
  projectorCut: projector.cut,
  projectorRange: projector.range,
  projectorShade: projector.shade,
  projectorFar: projector.far,
  projectorShare: projector.share,
  projectorRound: projector.round,
};
const SINKING = {
  sinkFrom: sinking.from,
  sinkAhead: sinking.ahead,
  sinkShare: sinking.share,
};
/** Paint for a flight: the wall ahead of the room sinks and, `isThrown`, its picture is thrown over it. */
function flies<Paint extends Material>(material: Paint, isThrown: boolean): Paint {
  const written = (text: string) => (isThrown ? text : '');
  const thrown = written(`varying vec4 vThrown;
        uniform mat4 projectorView;
        uniform mat4 projectorMeasured;`);
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, SINKING, isThrown && THROWN);
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vPlace;
        ${thrown}`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vec4 place = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          place = instanceMatrix * place;
        #endif
        place = modelMatrix * place;
        vPlace = place.xyz;
        ${written('vThrown = projectorView * projectorMeasured * place;')}`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vPlace;
        uniform vec3 sinkFrom;
        uniform vec3 sinkAhead;
        uniform float sinkShare;
        ${written(PROJECTOR)}`,
      )
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        float ahead = dot(vPlace - sinkFrom, sinkAhead);
        float left = ahead > 0.25 ? 1.0 : 0.3;
        if (sinkShare > 0.0 && ahead > 0.0 && vPlace.y - sinkFrom.y > mix(3.2, left, sinkShare)) discard;`,
      )
      .replace(
        '#include <dithering_fragment>',
        `#include <dithering_fragment>\n${written(PROJECTED)}`,
      );
  };
  // Each of the two is a program of its own.
  material.customProgramCacheKey = () => (isThrown ? 'thrown' : 'sinking');
  return material;
}

/** Lets the page breathe between two pieces of the work: it is made while the teacher does other things. */
const breathe = () => new Promise((done) => setTimeout(done));
const NOBODY: SchoolEvents = {
  taken: () => ({ over: 0, under: 0 }),
  onHover: () => undefined,
  onPick: () => undefined,
  onSigns: () => undefined,
};

/** The open school, that a finger or the mouse turns and brings closer. It is drawn only while
 * something moves, so a phone rests when nobody touches it. */
async function makeSchool(url: string, onLost: () => void): Promise<SchoolScene> {
  const packed = await fetch(url);
  if (!packed.ok || !packed.body) throw new Error('The school did not come');
  const open = packed.body.pipeThrough(new DecompressionStream('gzip'));
  const loader = new GLTFLoader().register((parser) => {
    // Its pictures come in the file. By default they are fetched from it as blobs, which the site's CSP
    // refuses (connect-src): a page's own image may show them.
    Object.assign(parser, { textureLoader: new TextureLoader() });
    return { name: 'pictures' };
  });
  const model = (await loader.parseAsync(await new Response(open).arrayBuffer(), '')).scene;
  await breathe();
  const canvas = document.createElement('canvas');
  // On a computer without the graphics card's own smoothing, which took half of its time: at rest it is
  // drawn with more points than the screen has, and on the way nobody sees the difference. A phone's has
  // it for next to nothing, and its screen has too many points for the school to have more.
  const isSmoothed = FINGER.matches;
  const renderer = new WebGLRenderer({ canvas, antialias: isSmoothed, alpha: true });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = BasicShadowMap;
  renderer.shadowMap.autoUpdate = false;
  let events = NOBODY;
  canvas.addEventListener('webglcontextlost', onLost, { once: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(LENS, 1, 1, 400);

  // The light of the morning, on the side of the street as in the school's own photo.
  scene.add(new HemisphereLight('#e6efff', '#b9a184', 2.5));
  const sun = new DirectionalLight('#fff0d2', 3.2);
  sun.position.set(-26, 36, 24);
  sun.target.position.set(-11, -3, -13);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.06;
  sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, {
    left: -38,
    right: 38,
    top: 32,
    bottom: -32,
    near: 5,
    far: 100,
  });
  scene.add(sun, sun.target);
  /** The school and its ground, which get wider together on the way to a room. */
  const whole = new Group();
  whole.matrixAutoUpdate = false;
  whole.add(model);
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

  /** Draws the soft shadow of a room over the school of its picture, once for each flight. */
  const composing = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms: THROWN,
      vertexShader:
        'varying vec2 vAt; void main() { vAt = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: AROUND,
      blending: NoBlending,
      depthTest: false,
      depthWrite: false,
    }),
  );
  composing.frustumCulled = false;
  const around = new WebGLRenderTarget(1200, 600, { depthBuffer: false });
  const seenFirst = new WebGLRenderTarget(1400, 700, { depthTexture: new DepthTexture(1400, 700) });

  const upper = model.getObjectByName('cima') ?? new Group();
  /** The upper floor has its own materials, to fade by itself. */
  const fading: Material[] = [];
  /** Each piece with its paint for turning the school and the one for a flight, which costs more. The
   * plainest there is: on an old computer it turned at 27 pictures a second with the model's own. */
  const painted: { item: Mesh; still: Material; flying: Material }[] = [];
  const paints = new Map<string, { still: Material; flying: Material }>();
  const paintOf = (from: MeshStandardMaterial, isUpper: boolean) => {
    const key = `${from.uuid} ${isUpper}`;
    const kept = paints.get(key);
    if (kept) return kept;
    const { color, map, opacity, side, alphaTest } = from;
    const mix = () => {
      const paint = new MeshLambertMaterial({ color, map, opacity, side, alphaTest });
      // Seen through from the start: becoming so on the way would stop everything to prepare another paint.
      Object.assign(paint, { transparent: isUpper || from.transparent, forceSinglePass: true });
      if (!isUpper) return paint;
      paint.userData.opacity = opacity;
      fading.push(paint);
      return paint;
    };
    const made = { still: mix(), flying: flies(mix(), true) };
    paints.set(key, made);
    return made;
  };
  const uppers = new Set<unknown>();
  upper.traverse((item) => uppers.add(item));
  model.traverse((item) => {
    if (!(item instanceof Mesh)) return;
    const from = item.material as MeshStandardMaterial;
    painted.push({ item, ...paintOf(from, uppers.has(item)) });
    item.castShadow = !from.transparent;
    item.receiveShadow = true;
  });
  const dress = (paint: 'still' | 'flying') => {
    for (const piece of painted) piece.item.material = piece[paint];
  };
  dress('still');
  /** All that the projector needs of the school is how far it is. */
  const measuring = flies(new MeshBasicMaterial({ side: DoubleSide }), false);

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
    from: number | undefined;
    ms: number;
    end?: () => void;
    pace: (share: number) => number;
  } | null = null;
  let frame = 0;
  let last = 0;
  /** The canvas on the page, measured once: asked for at each step, the page would be laid out again. */
  let [wide, high] = [0, 0];
  /** The points it is drawn with for each of the page's. At rest, as many as the screen has, and more up
   * to what takes an old computer a blink; on the way, the screen's own and, when it does not keep up,
   * fewer. Past three of them nobody tells one from the next. */
  let sized = 0;
  let ofScreen = 1;
  let keepsUp = 1;
  let rhythm = 16;
  const AT_REST = 4_400_000;
  const ON_THE_WAY = isSmoothed ? 2 : 1.5;
  const sharp = (isTravelling: boolean) => {
    const points = isTravelling
      ? Math.min(ofScreen, ON_THE_WAY) * keepsUp
      : Math.max(Math.min(ofScreen, 3), Math.min(2, Math.sqrt(AT_REST / (wide * high))));
    if (points === sized) return;
    sized = points;
    renderer.setPixelRatio(points);
    renderer.setSize(wide, high, false);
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
    // It counts from its first picture on: a page that takes long to draw does not start halfway.
    moving = { step, end, pace, from: undefined, ms: reducedMotion() ? 1 : ms };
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
  const raise = (shift: number) => camera.setViewOffset(wide, high, 0, shift, wide, high);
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
    return new Vector2(((at.x + 1) / 2) * wide, ((1 - at.y) / 2) * high);
  };
  const signs = () => {
    const found = new Map<number, Sign>();
    for (const { id, middle, y, floor: its, outside } of rooms) {
      if (!offered.has(id) || (floor === 'baixo' && its === 'cima')) continue;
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
    for (const material of fading)
      material.opacity = (material.userData.opacity as number) * Math.max(0, 1 - lifted * 1.15);
    renderer.shadowMap.needsUpdate = true;
  }
  /** One step of a move of the camera, or of the finger that turns it: whether it goes on and, once it
   * is where it was going to, what comes next. */
  const advance = (now: number): { travels: boolean; arrived?: () => void } => {
    if (!moving) return { travels: controls.update() };
    const { step, ms, end, pace: paceOf } = moving;
    moving.from ??= now;
    const share = Math.min(1, (now - moving.from) / ms);
    step(paceOf(share));
    if (share < 1) return { travels: true };
    moving = null;
    return { travels: false, arrived: end };
  };
  type Near = (value: number, to: number) => number;
  /** Keeps the school whole in sight from the side it is seen. */
  const stand = (near: Near) => {
    const side = new Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    const { distance, shift } = standFor(floor, side.theta, side.phi);
    const raised = camera.view?.offsetY ?? 0;
    if (Math.abs(shift - raised) > 0.5) raise(near(raised, shift));
    controls.maxDistance = Math.max(controls.maxDistance, distance * 1.25);
    if (Math.abs(distance - side.radius) > 0.05)
      place(controls.target, near(side.radius, distance), side.theta, side.phi);
  };
  /** The floor of each room there is to choose, and of the open and the pointed one a little more. */
  const lightRooms = (near: Near) => {
    for (const { id, paint, plate, floor: its } of rooms) {
      const mine = offered.has(id) && !landing;
      let to = mine ? 0.14 : 0;
      if (id === opened && mine) to = 0.46;
      if (id === lit) to = 0.66;
      paint.color.copy(id === opened ? OPEN : PLAIN);
      paint.opacity = near(paint.opacity, to);
      plate.visible = paint.opacity > 0 && (its === 'baixo' || lifted < 0.5);
    }
  };
  /** A device that does not keep up gets fewer points on the way. */
  const watchPace = (passed: number) => {
    rhythm += (passed - rhythm) * 0.2;
    if (rhythm > 24 && keepsUp > 0.6) [keepsUp, rhythm] = [keepsUp * 0.85, 16];
  };
  function draw(now: number) {
    frame = 0;
    // Away from a page, or about to fly: what was there stays.
    if (!wide || (landing && !moving)) return;
    const passed = Math.min(50, now - last);
    last = now;
    /** The camera is going somewhere: what passes by needs fewer points. */
    const { travels, arrived } = advance(now);
    let more = travels;
    const near: Near = (value, to) => {
      const next = value + (to - value) * (1 - Math.exp(-passed / 90));
      if (Math.abs(to - next) < 0.004) return to;
      more = true;
      return next;
    };
    if (!moving && !zoomed && controls.enabled) stand(near);
    const wanted = floor === 'baixo' ? 1 : 0;
    if (lifted !== wanted) lift(near(lifted, wanted));
    lightRooms(near);
    if (travels) watchPace(passed);
    sharp(travels);
    renderer.render(scene, camera);
    if (!landing) signs();
    // Once it is seen where it was going to.
    arrived?.();
    // One more after it stops, with every point.
    if (more || moving) wake();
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
  const on = (type: string, handler: (event: PointerEvent) => void) =>
    canvas.addEventListener(type, handler as EventListener);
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
    if (pressed?.id !== event.pointerId) return;
    const still = Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) < 8;
    pressed = null;
    const id = still ? roomUnder(event) : null;
    if (id !== null) events.onPick(id);
  });
  canvas.addEventListener('wheel', () => (zoomed = true), { passive: true });
  controls.addEventListener('change', wake);

  /** Each picture is read once, and stays with the school. */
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
  const blank = new CanvasTexture(document.createElement('canvas'));
  /** The room it is seen from at first, rising from it, and whether it already was. */
  let risesFrom: number | undefined;
  let shaped = false;
  const fit = () => {
    [wide, high] = [canvas.clientWidth, canvas.clientHeight];
    ofScreen = devicePixelRatio * (canvas.getBoundingClientRect().width / wide);
    sized = 0;
    camera.aspect = wide / high;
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
      frameOn('cima', 1700, side, 0.78);
    } else if (!moving) limit(standFor(floor, controls.getAzimuthalAngle(), 0.78).distance);
    wake();
  });
  /** Out of a flight: the school by itself again, for a finger to turn. */
  const rest = () => {
    landing = false;
    dress('still');
    whole.matrix.identity();
    whole.matrixWorldNeedsUpdate = true;
    projector.share.value = projector.round.value = sinking.share.value = 0;
    carpet.visible = false;
    camera.fov = LENS;
    Object.assign(controls, { enabled: true, minPolarAngle: 0.12, maxPolarAngle: 1.12 });
  };
  /** What the projector sees first, once, so that nothing behind it is painted. */
  const measure = (from: PerspectiveCamera, isUp: boolean) => {
    const wasUp = upper.visible;
    upper.visible = isUp;
    carpet.visible = false;
    for (const { plate } of rooms) plate.visible = false;
    scene.overrideMaterial = measuring;
    renderer.setRenderTarget(seenFirst);
    renderer.render(scene, from);
    scene.overrideMaterial = null;
    renderer.setRenderTarget(around);
    renderer.render(composing, from);
    renderer.setRenderTarget(null);
    upper.visible = wasUp;
  };

  // Every paint is prepared, and all of it is in the graphics card, before anybody asks to see it.
  projector.room.value = projector.school.value = blank;
  projector.around.value = around.texture;
  projector.depth.value = seenFirst.depthTexture;
  renderer.setSize(8, 8, false);
  renderer.shadowMap.needsUpdate = true;
  for (const paint of ['still', 'flying'] as const) {
    dress(paint);
    carpet.visible = paint === 'flying';
    await renderer.compileAsync(scene, camera);
    await breathe();
    // Drawn once, where nobody sees it: only then is a paint really ready.
    renderer.render(scene, camera);
    await breathe();
  }
  measure(camera, true);
  rest();

  return {
    canvas,
    bring: (plan) => Promise.all([pictureOf(plan.light), pictureOf(plan.school)]),
    appear: (its, from) => {
      events = its;
      rest();
      lift(0);
      [floor, moving, zoomed, lit, opened, offered] = [
        'cima',
        null,
        false,
        null,
        undefined,
        new Set(),
      ];
      controls.minDistance = 0;
      controls.maxDistance = Infinity;
      camera.clearViewOffset();
      [risesFrom, shaped] = [from, false];
      watch.observe(canvas);
      return () => {
        if (events !== its) return;
        events = NOBODY;
        watch.disconnect();
        cancelAnimationFrame(frame);
        [frame, moving, wide] = [0, null, 0];
      };
    },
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
        560,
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
      const { floor: its, corners, middle } = roomOf(id);
      landing = true;
      const watching = events;
      const [photo, school] = await Promise.all([pictureOf(plan.light), pictureOf(plan.school)]);
      // The page went away meanwhile, and the school may already be another's.
      if (events !== watching) return;
      const across2 = (plan.around[2] / 100) * plan.width;
      const high2 = across2 / CAMERA.ratio;
      const [x, y] = [(-plan.around[0] / 100) * plan.width, (-plan.around[1] / 100) * plan.height];
      // A room downstairs is under another: the upper floor goes on the way in, and comes back.
      floor = way === 'in' ? its : 'cima';
      if (way === 'out') {
        if (its === 'baixo') lift(1);
        shaped = true;
        fit();
        const { target, distance, shift: up1 } = standFor('cima', firstSide(), 0.78);
        raise(up1);
        place(target, distance, firstSide(), 0.78);
      }
      Object.assign(controls, {
        enabled: false,
        minDistance: 0,
        maxDistance: Infinity,
        minPolarAngle: 0,
        maxPolarAngle: Math.PI,
      });
      lit = null;
      events.onSigns(new Map());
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
      const { width: seenWide, height: seenHigh } = box();
      projector.room.value = photo ?? blank;
      projector.school.value = school ?? blank;
      projector.view.value
        .multiplyMatrices(eyeOfPhoto.projectionMatrix, eyeOfPhoto.matrixWorldInverse)
        .multiply(wide3);
      projector.frame.value.set(across2, high2);
      projector.cut.value.set(x, y, plan.width, plan.height);
      projector.shade.value.set(26 / seenHigh, 13 / seenWide, 13 / seenHigh);
      whole.matrix.copy(wide3);
      whole.matrixWorldNeedsUpdate = true;
      sinking.share.value = 1;
      measure(eyeOfPhoto, its === 'cima');
      sinking.share.value = 0;
      dress('flying');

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
      const farOf = seats.map((seat) =>
        seat.clone().applyMatrix4(wide3).distanceTo(eyeOfPhoto.position),
      );
      const board =
        boardAt === facing
          ? { on: middle.clone().addScaledVector(back, halfDeep), facing: back }
          : { on: middle.clone().addScaledVector(right, -halfWide * wider), facing: right };
      const screen = plan.screen.map((corner) => placeOf(corner, board.on, board.facing));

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
        // How the picture's own camera falls on this canvas, with the page as it is now.
        const seen1 = box();
        const scale = seen1.width / plan.width;
        const focus = lens * scale;
        const centre = {
          x: seen1.left + (across2 / 2 - x) * scale,
          y: seen1.top + (high2 / 2 + shift * across2 - y) * scale,
        };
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
        const away = start.side.radius * (to.radius / start.side.radius) ** share;
        place(
          start.target.clone().lerp(target, share),
          away,
          start.side.theta + turn * share,
          between(start.side.phi, to.phi, share),
        );
        camera.updateMatrixWorld();
        projector.far.value = Math.max(0, -Math.log2((now / away) * (CAMERA.away / lens) * sized));
        if (share < NEAR) return;
        const seen = (point: Vector3) => {
          const now3 = point.clone().applyMatrix4(whole.matrix);
          return { now3, at: onScreen(now3.x, now3.y, now3.z) };
        };
        follow(
          seen1,
          seats.map((seat, index) => {
            const { now3, at: spot } = seen(seat);
            const size1 = now / now3.distanceTo(camera.position);
            return { x: spot.x, y: spot.y, scale: size1 / (focus / farOf[index]!) };
          }),
          screen.map((corner) => seen(corner).at),
        );
      };
      if (way === 'in') return move(FLIGHT_MS, step, done, glide);
      step(1);
      sharp(false);
      renderer.render(scene, camera);
      begun?.();
      move(
        FLIGHT_MS,
        (share) => step(1 - share),
        () => {
          rest();
          limit(start.side.radius);
          done();
          wake();
        },
        glide,
      );
    },
  };
}
/** The school is made once, before it is asked for when there is time, and waits for the next time it
 * is opened. If the browser takes it out of the graphics card, it is made again. */
let made: Promise<SchoolScene> | undefined;
/** Asked once: a browser that has no 3D does not get it later, and the model would be read for nothing. */
let has3D: boolean | undefined;
export const theSchool = (url: string): Promise<SchoolScene> => {
  has3D ??= document.createElement('canvas').getContext('webgl2') !== null;
  if (!has3D) return Promise.reject(new Error('This browser has no 3D'));
  const forget = () => (made = undefined);
  made ??= makeSchool(url, forget).catch((cause: unknown) => {
    forget();
    throw cause;
  });
  return made;
};
