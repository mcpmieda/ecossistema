import {
  Box3,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  Raycaster,
  RepeatWrapping,
  Scene,
  Shape,
  ShapeGeometry,
  Spherical,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
  Matrix4,
  type Material,
  type MeshStandardMaterial,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { CAMERA, SCHOOL_ROOMS, type Floor, type Ground, type Landing } from './school-rooms';
import { reducedMotion } from './standing';

/** Where a room's sign is on the screen, in px: its foot in the room and its head. */
export type Sign = { foot: Vector2; head: Vector2; depth: number };
export type SchoolScene = {
  /** The rooms with a class, which can be touched, and the one of the class that is open. */
  offer: (rooms: readonly number[], open: number | undefined) => void;
  /** Lifts the floor over the two rooms below, or puts it back. */
  show: (floor: Floor) => void;
  light: (room: number | null) => void;
  /** Goes into a room, and then says so. */
  enter: (room: number, then: () => void) => void;
  /** Flies to where a room's picture was taken from, and stops with the room over the picture, which
   * is at `box` on the canvas and this many of its own points wide. */
  land: (room: number, landing: Landing, box: DOMRect, points: number, then: () => void) => void;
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
  const mesh = new Mesh(geometry, earth);
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return mesh;
}
const ease = (t: number) => 1 - (1 - t) ** 3;
/** Slow at both ends: a flight takes off and lands. */
const glide = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
const between = (a: number, b: number, share: number) => a + (b - a) * share;
/** The wall between the camera and the room it lands in goes down: what is ahead of it, over this
 * height, is not drawn. Beyond the wall, the corridor stays up to a parapet. */
const sinking = {
  from: { value: new Vector3() },
  ahead: { value: new Vector3() },
  share: { value: 0 },
};
function sinks(material: Material) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      sinkFrom: sinking.from,
      sinkAhead: sinking.ahead,
      sinkShare: sinking.share,
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPlace;')
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvPlace = (modelMatrix * vec4(transformed, 1.0)).xyz;',
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vPlace;\nuniform vec3 sinkFrom;\nuniform vec3 sinkAhead;\nuniform float sinkShare;',
      )
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        float ahead = dot(vPlace - sinkFrom, sinkAhead);
        float left = ahead > 0.25 ? 1.0 : 0.3;
        if (sinkShare > 0.0 && ahead > 0.0 && vPlace.y - sinkFrom.y > mix(3.2, left, sinkShare)) discard;`,
      );
  };
}

/** The open school, that a finger or the mouse turns and brings closer. It is drawn only while
 * something moves, so a phone rests when nobody touches it. */
export async function mountSchool(
  canvas: HTMLCanvasElement,
  url: string,
  events: {
    /** What the page's own words and buttons take of the picture, over and under, in px. */
    taken: () => { over: number; under: number };
    onHover: (room: number | null) => void;
    onPick: (room: number) => void;
    onSigns: (signs: ReadonlyMap<number, Sign>) => void;
  },
): Promise<SchoolScene> {
  const model = (await new GLTFLoader().loadAsync(url)).scene;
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
      sinks(paint);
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
      sinks(mine);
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

  /** Where the camera stands to have everything it frames in sight, signs too, from that side. */
  const standFor = (which: Floor, around: number, over: number) => {
    const y = which === 'cima' ? -2.3 : -5.2;
    const points = FRAMES[which].flatMap(([x, z]) => [
      new Vector3(x, y, z),
      new Vector3(x, y + 5.4, z),
    ]);
    const target = new Box3().setFromPoints(points).getCenter(new Vector3()).setY(y);
    const eye = camera.clone();
    const seen = (distance: number) => {
      eye.position.setFromSpherical(new Spherical(distance, over, around)).add(target);
      eye.lookAt(target);
      eye.updateMatrixWorld();
      return points.every((point) => {
        const { x, y: up } = point.clone().project(eye);
        const { clientHeight } = canvas;
        return (
          Math.abs(x) < 0.95 &&
          up < 0.97 - (2 * taken.over) / clientHeight &&
          up > (2 * taken.under) / clientHeight - 0.97
        );
      });
    };
    let [near, far] = [8, 200];
    for (let turn = 0; turn < 14; turn += 1) {
      const middle = (near + far) / 2;
      if (seen(middle)) far = middle;
      else near = middle;
    }
    return { target, distance: far };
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
    };
    controls.minDistance = 0;
    controls.maxDistance = Infinity;
    zoomed = false;
    move(
      ms,
      (share) => {
        const part = (a: number, b: number) => between(a, b, share);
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
      const { distance } = standFor(floor, side.theta, side.phi);
      controls.maxDistance = Math.max(controls.maxDistance, distance * 1.25);
      if (Math.abs(distance - side.radius) > 0.05)
        place(controls.target, near(side.radius, distance), side.theta, side.phi);
    }
    const wanted = floor === 'baixo' ? 1 : 0;
    if (lifted !== wanted) {
      lifted = near(lifted, wanted);
      upper.position.y = lifted * 9;
      upper.visible = lifted < 0.97;
      for (const material of fading) {
        const { opacity, glass } = material.userData as { opacity: number; glass: boolean };
        material.transparent = glass || lifted > 0;
        material.opacity = opacity * Math.max(0, 1 - lifted * 1.15);
      }
      renderer.shadowMap.needsUpdate = true;
    }
    for (const { id, paint, plate, floor: its } of rooms) {
      const mine = offered.has(id);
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

  await renderer.compileAsync(scene, camera);
  let shaped = false;
  let landing = false;
  const watch = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight || landing) return;
    sized = 0;
    camera.aspect = clientWidth / clientHeight;
    taken = events.taken();
    const shift = (taken.under - taken.over) / 2;
    camera.setViewOffset(clientWidth, clientHeight, 0, shift, clientWidth, clientHeight);
    if (!shaped) {
      // It arrives turning, so whoever sees it knows that it turns.
      shaped = true;
      const side = firstSide();
      const { target, distance } = standFor('cima', side, 0.78);
      place(target, distance * 1.35, side + 0.75, 1.05);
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
      const to = middle.clone().add(new Vector3().subVectors(from, target).setLength(11));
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
    land: (id, { facing, over, side, shift, wider, frame: size, x, y }, box, points, then) => {
      landing = true;
      controls.enabled = false;
      controls.minDistance = 0;
      controls.maxDistance = Infinity;
      controls.minPolarAngle = 0;
      controls.maxPolarAngle = Math.PI;
      offered = new Set();
      lit = null;
      const { corners, middle } = roomOf(id);
      const along = (from: Ground, to: Ground) =>
        new Vector3(to[0] - from[0], 0, to[1] - from[1]).normalize();
      const [first, second, , last4] = corners;
      const across = along(first, second);
      const deep = along(first, last4);
      const back = facing === 'far' ? deep : across.clone().negate();
      const right = facing === 'far' ? across : deep;
      const half =
        facing === 'far'
          ? Math.hypot(last4[0] - first[0], last4[1] - first[1]) / 2
          : Math.hypot(second[0] - first[0], second[1] - first[1]) / 2;
      sinking.ahead.value.copy(back).negate();
      sinking.from.value.copy(middle).addScaledVector(back, -half + 0.012);

      const radians = Math.PI / 180;
      const target = middle.clone().setY(middle.y + CAMERA.height);
      const eye = right
        .clone()
        .multiplyScalar(Math.sin(side * radians))
        .addScaledVector(back, -Math.cos(side * radians))
        .multiplyScalar(Math.cos(over * radians))
        .setY(Math.sin(over * radians));
      const to = new Spherical().setFromVector3(eye.multiplyScalar(CAMERA.away));
      // How the picture's own camera falls on this canvas.
      const scale = box.width / points;
      const { clientWidth: wide, clientHeight: high } = canvas;
      const focus = (size[0] * scale * CAMERA.away) / CAMERA.across;
      const centre = {
        x: box.left + (size[0] / 2 - x) * scale,
        y: box.top + (size[1] / 2 + shift * size[0] - y) * scale,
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
      const frameOf = new Matrix4().makeBasis(
        right,
        new Vector3(0, 1, 0),
        right.clone().cross(new Vector3(0, 1, 0)),
      );
      const there = new Matrix4().makeTranslation(middle).multiply(frameOf);
      const home = there.clone().invert();
      move(
        1700,
        (share) => {
          const size2 = new Matrix4().makeScale(between(1, wider, share), 1, 1);
          whole.matrix.copy(there).multiply(size2).multiply(home);
          whole.matrixWorldNeedsUpdate = true;
          sinking.share.value = Math.max(0, (share - 0.35) / 0.65);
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
        },
        then,
        glide,
      );
    },
    dispose: () => {
      cancelAnimationFrame(frame);
      frame = -1;
      sinking.share.value = 0;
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
