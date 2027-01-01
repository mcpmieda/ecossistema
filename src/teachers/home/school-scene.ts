import {
  AdditiveBlending,
  BasicShadowMap,
  Box3,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  DepthTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  ImageBitmapLoader,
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
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
  Matrix4,
  type Material,
  type MeshStandardMaterial,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { CAMERA, HEADS, SCHOOL_ROOMS, type Floor, type Ground, type Landing } from './school-rooms';
import { bareDesk, type ClassPlan, type Point } from './plans';
import { FINGER, reducedMotion } from './device';

/** Where a room's sign is on the screen, in px: its foot in the room and its head. */
export type Sign = { foot: Vector2; head: Vector2; depth: number };
/** The picture of a room on its page, and what goes in the room with it. */
export type Picture = {
  /** Where it is on the canvas now: the page may still be settling round it. */
  box: () => DOMRect;
  plan: ClassPlan;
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
  /** A room was touched or, with none, where there is nothing of the school. */
  onPick: (room: number | null) => void;
  onSigns: (signs: ReadonlyMap<number, Sign>) => void;
};
export type SchoolScene = {
  canvas: HTMLCanvasElement;
  /** Has the pictures of a room at hand, so that a flight there or from there has nothing to wait for. */
  bring: (plan: ClassPlan) => Promise<unknown>;
  /** Comes to a page, whole or rising from one of its rooms; what it gives puts it away again. */
  appear: (its: SchoolEvents, risesFrom: number | undefined) => () => void;
  /** The rooms with a class, which can be touched, and the one of the class that is open. */
  offer: (rooms: readonly number[], open: number | undefined) => void;
  /** Lifts the floor over the two rooms below, or puts it back. */
  show: (floor: Floor) => void;
  light: (room: number | null) => void;
  /** A still of the whole school, as it is by day or with the lamp of a room on, and where its sign goes, in parts
   * of it; nothing while the school is on a page of its own. */
  take: (room: number, isLit: boolean, onto: HTMLCanvasElement) => Point | null;
  /** The rooms that were asked for: each with a light up from it and, unless they are all of them, the rest of
   * the school in the dark. */
  shine: (rooms: readonly number[]) => void;
  /** Goes into a room, and then says so. */
  enter: (room: number, then: () => void) => void;
  /** Stands where a room's picture was taken from, with the school just as in it; false when the page
   * went away meanwhile. */
  stand: (landing: Landing, picture: Picture) => Promise<boolean>;
  /** Flies to a room's picture and stops with the room over it: from the whole school or, standing at
   * another room, over the school from the one to the other. */
  fly: (landing: Landing, picture: Picture) => Promise<void>;
  /** Leaves the room it stands at, up to the whole school. */
  leave: () => Promise<void>;
};
/** Where the camera is and to where it looks, its lens and how far the picture is moved, in px, and how
 * the school is stretched, round which place. */
type Stand = {
  target: Vector3;
  side: Spherical;
  focus: number;
  x: number;
  y: number;
  middle: Vector3;
  stretch: Matrix4;
};
/** An end of a flight: the picture of a room, and the camera it was taken with. */
type End = {
  floor: Floor;
  /** Where the camera has the school just under the picture, with the page as it is now. */
  at: () => Stand;
  /** Of the picture's camera, in the picture's own points. */
  lens: number;
  /** Has this picture thrown over the school from now on, and no other. */
  take: () => void;
  /** The wall ahead of the room, which sinks, as the school is measured. */
  edge: Vector3;
  /** Has the students and the screen of the page where they are in the school. */
  follow: (focus: number) => void;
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
/** The light of the rooms that were asked for, how high it goes, and how strong the day is round them. */
const LAMP = new Color('#ffd27a');
const BEAM = 8;
const DAY = { sky: 2.5, sun: 3.2 };
const NIGHT = { sky: 0.7, sun: 0.45 };
/** A still is taken from over the classrooms, which the gate has at the back, with all of the ground in it; and small
 * as it is, the night round the lamp is not as dark. */
const STILL = { around: 3.02, over: 0.6, away: 1.24, dusk: 0.6 };

const shapeOf = (points: readonly Ground[]) =>
  new Shape(points.map(([x, z]) => new Vector2(x, -z)));
/** The light up from a room: all of it on its floor, and round it less and less on the way up. */
function beamOf(shape: Shape, floor: number): BufferGeometry {
  const beam = new ExtrudeGeometry(shape, { depth: BEAM, steps: 10, bevelEnabled: false });
  beam.rotateX(-Math.PI / 2);
  const { position, normal } = beam.attributes;
  const paint = Array.from({ length: position!.count }, (_, at) => {
    const left = 1 - position!.getY(at) / BEAM;
    const isFlat = Math.abs(normal!.getY(at)) > 0.5;
    return [1, 1, 1, isFlat ? left : 0.75 * left ** 2];
  });
  beam.setAttribute('color', new BufferAttribute(new Float32Array(paint.flat()), 4));
  return beam.translate(0, floor + 0.08, 0);
}
const ease = (t: number) => 1 - (1 - t) ** 3;
/** Slow at both ends, and soon on its way: a flight takes off and lands. */
const glide = (t: number) => t * t * (3 - 2 * t);
/** Long enough to be followed, and no longer (owner request of 29/12/2026). */
const FLIGHT_MS = 1300;
/** From a room to another, at the same height. */
const SLIDE_MS = 900;
/** From how near to a room, from 0 to 1, its picture comes over it and how near it is all there; from
 * where the school of the picture comes round it, and the wall ahead of it sinks. */
type Coming = { photo: readonly [number, number]; round: number; sink: number };
const SLIDING: Coming = { photo: [0.55, 0.95], round: 0.5, sink: 0.5 };
/** From above, by how much it has to turn: from far round the picture would show its other side. */
const landingBy = (turn: number): Coming => ({
  photo: Math.abs(turn) > 1 ? [0.55, 0.88] : [0.1, 0.5],
  round: 0.45,
  sink: 0.3,
});
/** How much of the way in from which the class is seen in its room: before it, nobody is moved. */
const NEAR = 0.4;
const LENS = 30;
/** How far from a room without a flight of its own it stops, or starts. */
const CLOSE = 11;
const RADIANS = Math.PI / 180;
const between = (a: number, b: number, share: number) => a + (b - a) * share;
/** How much of the way from `a` to `b` is made, from 0 to 1. */
const partOf = (share: number, a: number, b: number) =>
  Math.min(1, Math.max(0, (share - a) / (b - a)));
/** By the shortest way round. */
const turnBetween = (from: Spherical, to: Spherical) =>
  Math.atan2(Math.sin(to.theta - from.theta), Math.cos(to.theta - from.theta));
/** Stretches round a place, which stays where it is. */
const stretchedRound = (middle: Vector3, stretch: Matrix4) =>
  new Matrix4()
    .makeTranslation(middle)
    .multiply(stretch)
    .multiply(new Matrix4().makeTranslation(middle.clone().negate()));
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
  /** The model as faint and blue as the school of the page's pictures: from a room to another. */
  faint: { value: 0 },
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
uniform float projectorFaint;
bool within(vec2 at) {
  return all(greaterThan(at, vec2(0.0))) && all(lessThan(at, vec2(1.0)));
}
vec2 thrownAt() {
  return vThrown.xy / vThrown.w * 0.5 + 0.5;
}
vec4 roomAt(vec2 at) {
  vec2 inside = (vec2(at.x, 1.0 - at.y) * projectorFrame - projectorCut.xy) / projectorCut.zw;
  return within(inside) ? textureLod(projectorRoom, inside, projectorFar) : vec4(0.0);
}
vec4 aroundAt(vec2 at) {
  return within(at) ? textureLod(projectorAround, at, 0.0) : vec4(0.0);
}
`;
const PROJECTED = /* glsl */ `
if (projectorShare > 0.0) {
  float solid = gl_FragColor.a;
  float light = dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  vec3 faint = mix(vec3(light), gl_FragColor.rgb, 0.42) * 0.34 + light * vec3(0.1, 0.13, 0.3);
  gl_FragColor = mix(gl_FragColor, vec4(faint, 0.74 * solid), projectorFaint);
  vec2 at = thrownAt();
  float near = projectorRange.x, far = projectorRange.y;
  float deep = textureLod(projectorDepth, at, 0.0).x * 2.0 - 1.0;
  float first = 2.0 * near * far / (far + near - deep * (far - near));
  // From the projector's own place, on arrival, all that is seen is painted.
  float shown = max(vThrown.w > first + 0.22 ? 0.0 : 1.0, smoothstep(0.9, 1.0, projectorRound));
  vec4 room = roomAt(at);
  float isRoom = step(0.5, room.a);
  gl_FragColor = mix(gl_FragColor, vec4(room.rgb, solid), projectorShare * shown * isRoom);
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
  vec4 school = texture2D(projectorSchool, vec2(vAt.x, 1.0 - vAt.y));
  vec2 inside = (vec2(vAt.x, 1.0 - vAt.y) * projectorFrame - projectorCut.xy) / projectorCut.zw;
  float shade = 0.0;
  for (int i = -1; i <= 1; i++)
    for (int j = -1; j <= 1; j++) {
      vec2 at = inside - vec2(0.0, projectorShade.x) + vec2(i, j) * projectorShade.yz * 1.2;
      if (all(greaterThan(at, vec2(0.0))) && all(lessThan(at, vec2(1.0))))
        shade += textureLod(projectorRoom, at, 4.0).a;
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
  projectorFaint: projector.faint,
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
  const sky = new HemisphereLight('#e6efff', '#b9a184', DAY.sky);
  const sun = new DirectionalLight('#fff0d2', DAY.sun);
  scene.add(sky);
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
  /** What is seen from the picture at an end of a flight: the school of its page, and how far everything is. */
  const viewFrom = () => ({
    around: new WebGLRenderTarget(1200, 600, { depthBuffer: false }),
    first: new WebGLRenderTarget(1400, 700, { depthTexture: new DepthTexture(1400, 700) }),
  });
  type View = ReturnType<typeof viewFrom>;
  const views = { from: viewFrom(), to: viewFrom() };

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
    const glow = new MeshBasicMaterial({
      blending: AdditiveBlending,
      color: LAMP,
      depthWrite: false,
      opacity: 0,
      side: DoubleSide,
      transparent: true,
      vertexColors: true,
    });
    const beam = new Mesh(beamOf(shape, room.y), glow);
    beam.visible = false;
    // The floor over the two rooms below fades, and so is painted late: what is on it comes after, whatever
    // side it is seen from, and what is under it before.
    const order = room.floor === 'cima' ? 1 : -1;
    plate.renderOrder = order;
    beam.renderOrder = order;
    whole.add(plate, beam);
    const middle = new Vector3(
      room.corners.reduce((sum, [x]) => sum + x, 0) / 4,
      room.y,
      room.corners.reduce((sum, [, z]) => sum + z, 0) / 4,
    );
    return { id: Number(id), ...room, box, plate, paint, beam, glow, middle };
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
  let shining = new Set<number>();
  /** How dark it is round the rooms that shine, up to 1. */
  let dusk = 0;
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
  /** A flight keeps the points it left with: with others on the way, everything would stop to have the
   * canvas made again. */
  let isSteady = false;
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
    eye.fov = LENS;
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
  const darken = (share: number) => {
    dusk = share;
    sky.intensity = between(DAY.sky, NIGHT.sky, dusk);
    sun.intensity = between(DAY.sun, NIGHT.sun, dusk);
  };
  /** The light up from the rooms that were asked for, and the dark round them. */
  const shineRooms = (near: Near) => {
    const isSome = shining.size > 0 && shining.size < rooms.length;
    const wanted = isSome && !landing ? 1 : 0;
    if (dusk !== wanted) darken(near(dusk, wanted));
    for (const { id, beam, glow, floor: its } of rooms) {
      // From below, it would come out through the rooms over it.
      const isSeen = its === floor && !landing;
      glow.opacity = near(glow.opacity, shining.has(id) && isSeen ? 0.62 : 0);
      beam.visible = glow.opacity > 0;
    }
  };
  /** The floor of each room there is to choose, and of the open and the pointed one a little more. */
  const lightRooms = (near: Near) => {
    for (const { id, paint, plate, floor: its } of rooms) {
      const mine = offered.has(id) && !landing;
      let to = mine ? 0.14 : 0;
      if (id === opened && mine) to = 0.46;
      if (id === lit) to = 0.66;
      // A room that shines has its own light, and in the dark the others are back.
      to *= shining.has(id) ? 0 : 1 - 0.6 * dusk;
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
    shineRooms(near);
    if (travels) watchPace(passed);
    if (!isSteady) sharp(travels || landing);
    isSteady = landing;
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
    if (!still) return;
    const id = roomUnder(event);
    if (id !== null || !ray.intersectObject(model).length) events.onPick(id);
  });
  canvas.addEventListener('wheel', () => (zoomed = true), { passive: true });
  controls.addEventListener('change', wake);

  /** The pictures of the last three rooms: a phone has no place in its graphics card for all of them. They
   * are read away from the page, which goes on meanwhile, and so their first line is the top one. */
  const pictures = new Map<string, Promise<Texture | null>>();
  const read = (address: string) => new ImageBitmapLoader().loadAsync(address);
  /** The room as on its page: nothing on the desks nobody sits at. */
  const drawRoom = async (plan: ClassPlan) => {
    const [room, desks] = await Promise.all([
      read(plan.light),
      plan.bare && read(plan.bare).catch(() => null),
    ]);
    if (!desks) return room;
    const { width, height } = room;
    const sheet = Object.assign(document.createElement('canvas'), { width, height });
    const pen = sheet.getContext('2d')!;
    pen.drawImage(room, 0, 0);
    for (const seat of plan.free) {
      const { column, row, left, top, wide, high } = bareDesk(plan, seat);
      pen.drawImage(desks, column * wide, row * high, wide, high, left, top, wide, high);
    }
    return sheet;
  };
  const textureOf = (name: string, draw: () => Promise<ImageBitmap | HTMLCanvasElement>) => {
    const picture =
      pictures.get(name) ??
      draw().then(
        (image) => {
          const texture = Object.assign(new Texture(image), { anisotropy: 4, flipY: false });
          texture.needsUpdate = true;
          renderer.initTexture(texture);
          return texture;
        },
        () => null,
      );
    // The last asked for is the last to go.
    pictures.delete(name);
    pictures.set(name, picture);
    if (pictures.size > 6) {
      const [oldest, its] = [...pictures][0]!;
      pictures.delete(oldest);
      void its.then((texture) => texture?.dispose());
    }
    return picture;
  };
  const picturesOf = (plan: ClassPlan) => {
    const { light, school, free } = plan;
    return Promise.all([
      textureOf(`${light} ${free.join()}`, () => drawRoom(plan)),
      school ? textureOf(school, () => read(school)) : null,
    ]);
  };
  const blank = new CanvasTexture(document.createElement('canvas'));
  /** The room it is seen from at first, rising from it, and whether it already was. */
  let risesFrom: number | undefined;
  let shaped = false;
  const fit = () => {
    [wide, high] = [canvas.clientWidth, canvas.clientHeight];
    ofScreen = devicePixelRatio * (canvas.getBoundingClientRect().width / wide);
    [sized, isSteady] = [0, false];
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
  /** The room it stands at, and the one whose picture is thrown over the school now. */
  let stood: End | null = null;
  let thrown: End | null = null;
  /** Out of a flight: the school by itself again, for a finger to turn. */
  const rest = () => {
    landing = isSteady = false;
    [stood, thrown] = [null, null];
    dress('still');
    whole.matrix.identity();
    whole.matrixWorldNeedsUpdate = true;
    projector.share.value = projector.round.value = projector.faint.value = 0;
    sinking.share.value = 0;
    carpet.visible = false;
    camera.fov = LENS;
    Object.assign(controls, { enabled: true, minPolarAngle: 0.12, maxPolarAngle: 1.12 });
  };
  /** What the projector sees first, once, so that nothing behind it is painted. */
  const measure = (from: PerspectiveCamera, isUp: boolean, { around, first }: View) => {
    const wasUp = upper.visible;
    upper.visible = isUp;
    carpet.visible = false;
    for (const { plate } of rooms) plate.visible = false;
    scene.overrideMaterial = measuring;
    renderer.setRenderTarget(first);
    renderer.render(scene, from);
    scene.overrideMaterial = null;
    renderer.setRenderTarget(around);
    renderer.render(composing, from);
    renderer.setRenderTarget(null);
    upper.visible = wasUp;
  };

  const focusOf = (fov: number) => high / 2 / Math.tan((fov * RADIANS) / 2);
  /** An end of a flight, with the pictures of the room at hand. None when the page went away meanwhile. */
  const endAt = async (
    landed: Landing,
    { box, plan, places, follow }: Picture,
    view: View,
  ): Promise<End | null> => {
    landing = true;
    const watching = events;
    const [photo, school] = await picturesOf(plan);
    // The school may already be another page's.
    if (events !== watching) return null;
    Object.assign(controls, {
      enabled: false,
      minDistance: 0,
      maxDistance: Infinity,
      minPolarAngle: 0,
      maxPolarAngle: Math.PI,
    });
    lit = null;
    events.onSigns(new Map());
    const { facing, board: boardAt, over, side, shift, across: sees, ratio } = landed;
    const [wider, deeper] = plan.grown;
    const { floor: its, corners, middle } = roomOf(plan.room);
    /** The frame the picture was cut from, and where in it, in the picture's own points. */
    const across = (plan.around[2] / 100) * plan.width;
    const tall = across / ratio;
    const [x, y] = [(-plan.around[0] / 100) * plan.width, (-plan.around[1] / 100) * plan.height];

    const along = (from: Ground, to: Ground) => new Vector3(to[0] - from[0], 0, to[1] - from[1]);
    const front = along(corners[0], corners[1]);
    const deep = along(corners[0], corners[3]);
    const [back, right] = {
      front: [deep.clone().negate(), front.clone().negate()],
      back: [deep.clone(), front.clone()],
      left: [front.clone().negate(), deep.clone()],
      right: [front.clone(), deep.clone().negate()],
    }[facing] as [Vector3, Vector3];
    const [halfDeep, halfWide] = [back.length() / 2, right.length() / 2];
    back.normalize();
    right.normalize();
    const up = new Vector3(0, 1, 0);
    const axes = new Matrix4().makeBasis(right, up, right.clone().cross(up));
    const stretch = axes
      .clone()
      .multiply(new Matrix4().makeScale(wider, 1, deeper))
      .multiply(axes.clone().invert());
    const target = middle.clone().setY(middle.y + CAMERA.height);
    const eye = right
      .clone()
      .multiplyScalar(Math.sin(side * RADIANS))
      .addScaledVector(back, -Math.cos(side * RADIANS))
      .multiplyScalar(Math.cos(over * RADIANS))
      .setY(Math.sin(over * RADIANS))
      .multiplyScalar(CAMERA.away);

    // The projector: the camera the picture was taken with, in its own points.
    const lens = (across * CAMERA.away) / sees;
    const photographer = new PerspectiveCamera(
      (2 * Math.atan(tall / 2 / lens)) / RADIANS,
      ratio,
      1,
      400,
    );
    photographer.setViewOffset(across, tall, 0, -shift * across, across, tall);
    photographer.position.copy(target).add(eye);
    photographer.lookAt(target);
    photographer.updateMatrixWorld();
    const landedOn = stretchedRound(middle, stretch);
    const backTo = landedOn.clone().invert();
    const edge = middle.clone().addScaledVector(back, 0.012 / deeper - halfDeep);

    /** Where a mark of the picture is in the school, as it is measured. */
    const placeOf = ([left, top]: Point, on: Vector3, facingTo: Vector3) => {
      const ray3 = new Vector3(
        ((x + (left / 100) * plan.width) / across) * 2 - 1,
        1 - ((y + (top / 100) * plan.height) / tall) * 2,
        0.5,
      )
        .unproject(photographer)
        .sub(photographer.position);
      const reach = on.clone().sub(photographer.position).dot(facingTo) / ray3.dot(facingTo);
      return photographer.position.clone().addScaledVector(ray3, reach).applyMatrix4(backTo);
    };
    const ground = [
      [0, 0],
      [across, 0],
      [0, tall],
      [across, tall],
    ].map(([left, top]) =>
      placeOf([((left! - x) / plan.width) * 100, ((top! - y) / plan.height) * 100], middle, up),
    );
    const faces = middle.clone().setY(middle.y + HEADS);
    const seats = places.map((seat) => placeOf(seat, faces, up));
    const farOf = seats.map((seat) =>
      seat.clone().applyMatrix4(landedOn).distanceTo(photographer.position),
    );
    const board =
      boardAt === facing
        ? { on: middle.clone().addScaledVector(back, halfDeep * deeper), facing: back }
        : { on: middle.clone().addScaledVector(right, -halfWide * wider), facing: right };
    const screen = plan.screen.map((corner) => placeOf(corner, board.on, board.facing));

    const thrownBy = new Matrix4()
      .multiplyMatrices(photographer.projectionMatrix, photographer.matrixWorldInverse)
      .multiply(landedOn);
    const end: End = {
      floor: its,
      lens,
      edge,
      at: () => {
        const seen = box();
        const scale = seen.width / plan.width;
        return {
          target,
          side: new Spherical().setFromVector3(eye),
          focus: lens * scale,
          x: wide / 2 - seen.left - (across / 2 - x) * scale,
          y: high / 2 - seen.top - (tall / 2 + shift * across - y) * scale,
          middle,
          stretch,
        };
      },
      take: () => {
        const { width: seenWide, height: seenHigh } = box();
        projector.room.value = photo ?? blank;
        projector.school.value = school ?? blank;
        projector.around.value = view.around.texture;
        projector.depth.value = view.first.depthTexture;
        projector.view.value.copy(thrownBy);
        projector.frame.value.set(across, tall);
        projector.cut.value.set(x, y, plan.width, plan.height);
        projector.shade.value.set(26 / seenHigh, 13 / seenWide, 13 / seenHigh);
        sinking.ahead.value.copy(back).negate();
        carpet.geometry.setFromPoints(ground).setIndex([0, 1, 2, 2, 1, 3]);
      },
      follow: (focus) => {
        const seen = box();
        const scale = seen.width / plan.width;
        const now = (point: Vector3) => point.clone().applyMatrix4(whole.matrix);
        follow(
          seen,
          seats.map((seat, index) => {
            const place3 = now(seat);
            const size = focus / place3.distanceTo(camera.position);
            const { x: left, y: top } = onScreen(place3.x, place3.y, place3.z);
            return { x: left, y: top, scale: size / ((lens * scale) / farOf[index]!) };
          }),
          screen.map((corner) => {
            const { x: left, y: top, z } = now(corner);
            return onScreen(left, top, z);
          }),
        );
      },
    };
    // In the shape of the picture's frame, as large on its longer side.
    const [wideAs, highAs] = ratio > 1 ? [1, 1 / ratio] : [ratio, 1];
    view.around.setSize(1200 * wideAs, 1200 * highAs);
    view.first.setSize(1400 * wideAs, 1400 * highAs);
    end.take();
    whole.matrix.copy(landedOn);
    whole.matrixWorldNeedsUpdate = true;
    sinking.from.value.copy(edge).applyMatrix4(landedOn);
    sinking.share.value = 1;
    measure(photographer, its === 'cima', view);
    thrown = null;
    dress('flying');
    return end;
  };
  /** One moment of a flight: so near to a room's picture, from 0 to 1, on the way from another stand. */
  const moment = (other: Stand, end: End, near: number, { photo, round, sink }: Coming) => {
    const to = end.at();
    const part = (a: number, b: number) => between(a, b, near);
    const middle = other.middle.clone().lerp(to.middle, near);
    const stretch = to.stretch.elements.map((value, at) =>
      part(other.stretch.elements[at]!, value),
    );
    whole.matrix.copy(stretchedRound(middle, new Matrix4().fromArray(stretch)));
    whole.matrixWorldNeedsUpdate = true;
    const focus = other.focus * (to.focus / other.focus) ** near;
    camera.fov = (2 * Math.atan(high / 2 / focus)) / RADIANS;
    camera.setViewOffset(wide, high, part(other.x, to.x), part(other.y, to.y), wide, high);
    const away = other.side.radius * (to.side.radius / other.side.radius) ** near;
    place(
      other.target.clone().lerp(to.target, near),
      away,
      other.side.theta + turnBetween(other.side, to.side) * near,
      part(other.side.phi, to.side.phi),
    );
    camera.updateMatrixWorld();
    if (thrown !== end) end.take();
    thrown = end;
    projector.measured.value.copy(whole.matrix).invert();
    projector.share.value = Math.max(0.0001, partOf(near, ...photo));
    projector.round.value = partOf(near, round, 1);
    projector.far.value = Math.max(
      0,
      -Math.log2((focus / away) * (CAMERA.away / end.lens) * sized),
    );
    carpet.visible = projector.round.value > 0;
    sinking.from.value.copy(end.edge).applyMatrix4(whole.matrix);
    sinking.share.value = partOf(near, sink, 0.9);
    return focus;
  };
  const travel = (ms: number, step: (share: number) => void) =>
    new Promise<void>((done) => move(ms, step, done, glide));

  // Every paint is prepared, and all of it is in the graphics card, before anybody asks to see it.
  projector.room.value = projector.school.value = blank;
  projector.around.value = views.to.around.texture;
  projector.depth.value = views.to.first.depthTexture;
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
  for (const view of Object.values(views)) measure(camera, true, view);
  rest();

  return {
    canvas,
    bring: picturesOf,
    appear: (its, from) => {
      events = its;
      rest();
      lift(0);
      darken(0);
      shining = new Set();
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
    take: (id, isLit, onto) => {
      if (events !== NOBODY) return null;
      const now: Near = (_, to) => to;
      const room = roomOf(id);
      rest();
      floor = room.floor;
      lift(floor === 'baixo' ? 1 : 0);
      [wide, high, sized] = [onto.width, onto.height, 0];
      taken = { over: 0, under: 0 };
      offered = new Set();
      renderer.setPixelRatio(1);
      renderer.setSize(wide, high, false);
      camera.aspect = wide / high;
      const { target, distance, shift } = standFor('cima', STILL.around, STILL.over);
      raise(shift);
      place(target, distance * STILL.away, STILL.around, STILL.over);
      shining = new Set(isLit ? [id] : []);
      lightRooms(now);
      shineRooms(now);
      if (isLit) darken(STILL.dusk);
      renderer.render(scene, camera);
      const pen = onto.getContext('2d')!;
      pen.clearRect(0, 0, wide, high);
      pen.drawImage(canvas, 0, 0);
      const { x, y } = onScreen(room.middle.x, room.y + POLE.up, room.middle.z);
      const at: Point = [x / wide, y / high];
      shining = new Set();
      shineRooms(now);
      wide = 0;
      return at;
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
    shine: (list) => {
      shining = new Set(list);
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
    stand: async (landed, picture) => {
      const end = await endAt(landed, picture, views.from);
      if (!end) return false;
      stood = end;
      floor = end.floor;
      if (floor === 'baixo') lift(1);
      shaped = true;
      fit();
      sharp(true);
      isSteady = true;
      moment(end.at(), end, 1, landingBy(0));
      renderer.render(scene, camera);
      return true;
    },
    fly: async (landed, picture) => {
      const from = stood;
      const end = await endAt(landed, picture, views.to);
      if (!end) return;
      // A room downstairs is under another: the upper floor goes on the way in, and comes back.
      floor = end.floor;
      if (from) {
        projector.faint.value = 1;
        await travel(SLIDE_MS, (share) => {
          // The page is already of the room it goes to: whoever was in the other one is not in it.
          if (share < 0.5) moment(end.at(), from, 1 - share, SLIDING);
          else end.follow(moment(from.at(), end, share, SLIDING));
        });
        return;
      }
      const start: Stand = {
        ...end.at(),
        target: controls.target.clone(),
        side: new Spherical().setFromVector3(camera.position.clone().sub(controls.target)),
        focus: focusOf(LENS),
        x: camera.view?.offsetX ?? 0,
        y: camera.view?.offsetY ?? 0,
        stretch: new Matrix4(),
      };
      const coming = landingBy(turnBetween(start.side, end.at().side));
      await travel(FLIGHT_MS, (share) => {
        const focus = moment(start, end, share, coming);
        if (share >= NEAR) end.follow(focus);
      });
    },
    leave: async () => {
      const from = stood!;
      floor = 'cima';
      const { target, distance, shift } = standFor('cima', firstSide(), 0.78);
      const up: Stand = {
        ...from.at(),
        target,
        side: new Spherical(distance, 0.78, firstSide()),
        focus: focusOf(LENS),
        x: 0,
        y: shift,
        stretch: new Matrix4(),
      };
      const coming = landingBy(turnBetween(up.side, from.at().side));
      await travel(FLIGHT_MS, (share) => {
        const focus = moment(up, from, 1 - share, coming);
        if (1 - share >= NEAR) from.follow(focus);
      });
      rest();
      limit(distance);
      wake();
    },
  };
}
/** The school is made once, before it is asked for when there is time, and waits for the next time it
 * is opened. If the browser takes it out of the graphics card, it is made again. */
let made: Promise<SchoolScene> | undefined;
/** It is made, and may be asked for with nothing to wait for. */
let isMade = false;
export const isSchoolReady = () => isMade;
/** Asked once: a browser that has no 3D does not get it later, and the model would be read for nothing. */
let has3D: boolean | undefined;
export const theSchool = (url: string): Promise<SchoolScene> => {
  has3D ??= document.createElement('canvas').getContext('webgl2') !== null;
  if (!has3D) return Promise.reject(new Error('This browser has no 3D'));
  const forget = () => {
    made = undefined;
    isMade = false;
  };
  made ??= makeSchool(url, forget).then(
    (school) => {
      isMade = true;
      return school;
    },
    (cause: unknown) => {
      forget();
      throw cause;
    },
  );
  return made;
};
