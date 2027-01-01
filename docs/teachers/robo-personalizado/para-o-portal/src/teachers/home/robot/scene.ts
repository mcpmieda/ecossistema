import {
  CylinderGeometry,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildRobot, type Board, type Prop } from './body';
import {
  AT_REST,
  bagOf,
  JOINTS,
  TOUCH_LASTS,
  TOUCHED,
  WAYS,
  type Act,
  type Joint,
  type Mood,
  type Pose,
} from './moods';
import { HEAD, NECK, seenAt, WAIST } from './sizes';
import type { Focus } from './wardrobe/catalog';
import type { DateId } from './wardrobe/dates';
import type { Wardrobe } from './wardrobe/dress';
import { drawEye, drawGlass, drawShow, drawVoice, drawWord } from './wardrobe/face';
import type { KeptLook } from './wardrobe/look';
import { beLight } from './wardrobe/quality';

export type RobotScene = {
  /** What it goes through, and the word on its chest: none is its heart. */
  feel: (mood: Mood, word?: string) => void;
  /** Somebody touched it. */
  touch: () => void;
  /** A key was pressed: it follows with a little nod. */
  tick: () => void;
  /** What it looks at, in px from its face; nothing is wherever it wants. */
  look: (to: { x: number; y: number } | null) => void;
  /** How large it is drawn, in px, and how many dots each px has. */
  fit: (width: number, height: number, dense: number) => void;
  /** Whether anybody sees it: without, it stops where it is. */
  live: (seen: boolean) => void;
  /** As a teacher has it; nothing is as the school has it. On a date of the year it borrows what that
   * date wears. */
  wear: (look: KeptLook | null, date?: DateId | null) => void;
  /** Its hello, the one the teacher chose or another. */
  hello: (id?: string) => void;
  /** In the dressing room it is seen whole, or only where something is being chosen, and turned round;
   * nothing is as everywhere else. */
  show: (view: View | null) => void;
};
/** What it tells of itself to whoever has it (alive.ts): that it is dressed as it was asked to, that
 * something failed, or that the device took its drawing away and gave it back. */
export type News =
  | { is: 'worn' }
  | { is: 'failed'; what: string }
  | { is: 'broken'; what: string }
  | { is: 'lost' }
  | { is: 'back' };
/** One robot on one canvas. */
export type OneRobot = RobotScene & {
  /** How many pictures of it were drawn until now. */
  readonly drawn: () => number;
  /** Gives back all that it had. */
  readonly end: () => void;
};
export type View = {
  focus: Focus;
  turn: number;
  /** Of what it stands on: its top and the light round it. */
  floor: readonly [top: string, light: string];
};

/** How hard each joint is pulled to its place, and how much that is held back: under the double of
 * the root it goes a little past and comes back, as something with weight. */
const PULL = 95;
const HOLD = 13.5;
/** What arrives without a swing. */
const CALM = new Set<Joint>([
  'near',
  'lids',
  'joy',
  'pupil',
  'mouth',
  'gaze',
  'aim',
  'scan',
  'px',
  'py',
  'pz',
]);
/** Pictures a second: fewer while it only breathes, and fewer still while it sleeps. */
const LIVELY = 60;
const QUIET = 30;
/** Pictures it takes to know whether they come late, and how late is late, in milliseconds. */
const MEASURED = 45;
const LATE = 24;
const ASLEEP = 8;
const FAR = 2.5;
/** Pictures in a row that fail before it gives up, and how long without one until a clock asks for them. */
const FAILED = 12;
const FORGOTTEN = 300;

/** The paints are waited for this long: past it they are made as they are needed. */
const WARMS = 6000;
const after = (time: number) => new Promise((done) => setTimeout(done, time));

const mix = (a: number, b: number, share: number) => a + (b - a) * share;
/** Two slow waves that never meet again: breathing and balance that do not repeat. */
const drift = (seconds: number, seed: number) =>
  Math.sin(seconds * 0.73 + seed) * 0.6 + Math.sin(seconds * 1.31 + seed * 2.7) * 0.4;

/** What goes on the screen of its chest: a word, the voice it hears or what the teacher put there. */
function drawScreen(
  { pen, width, height, texture }: Board,
  { word, beat, voice, look }: { word: string; beat: number; voice: boolean; look: typeof FIRST },
) {
  drawGlass(pen, width, height, look.screen.color);
  if (word) drawWord(pen, width, height, word);
  else if (voice) drawVoice(pen, height, beat);
  else drawShow(pen, width, height, { ...look.screen, beat });
  pen.shadowBlur = 0;
  texture.needsUpdate = true;
}
/** Its eye and its screen before anybody dresses it. */
const FIRST: Pick<Wardrobe, 'eye' | 'screen'> = {
  eye: { shape: 'redondo', color: '#2f86ff', lid: '#c3190f' },
  screen: { show: 'batimento', color: '#35ffa6', name: '' },
};

/** Eyes that turn by themselves. */
const MOVING = new Set(['espiral', 'galaxia']);

/** Where the camera is in the dressing room: how high it looks, how much it sees, in metres and how
 * far to the right it looks. */
const VIEWS: Record<Focus, readonly [middle: number, tall: number, side: number]> = {
  all: [0.575, 1.56, 0],
  head: [1.05, 0.82, 0],
  face: [0.975, 0.54, 0],
  body: [0.52, 1.1, 0],
  feet: [0.18, 0.66, 0],
  back: [0.575, 1.56, 0],
  pet: [0.38, 1.05, 0.16],
};

/** Ways to say hello. */
const HELLOS: Record<string, Act> = {
  acenar: WAYS.greet.acts[0]!,
  dancar: TOUCHED[4]!,
  comemorar: WAYS.cheer.acts[0]!,
  girar: TOUCHED[2]!,
  cocegas: TOUCHED[1]!,
  pular: (t) => ({
    hop: 0.17 * Math.max(0, Math.sin(t * 6.2)) * (t < 2 ? 1 : 0),
    lean: 0.05 * Math.sin(t * 6.2),
    joy: 1,
    mouth: 0.7,
    lx: -0.29,
    rx: 0.29,
    ly: 0.16,
    ry: 0.16,
    lv: -0.2,
    rv: -0.2,
    lu: -0.9,
    ru: 0.9,
    near: 0.9,
  }),
};

/** The robot alive on a canvas: springs in its joints, a mood that says where they go, and a life of
 * its own in between. With `still` it only takes each pose, without moving. */
export function mountRobot(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  still: boolean,
  isLight = false,
  tell: (news: News) => void = () => undefined,
): OneRobot {
  beLight(isLight);
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 0.94;
  const scene = new Scene();
  /** The light of the room, which is drawn too: it is lost with everything else that was. */
  const lit = () => {
    const light = new PMREMGenerator(renderer);
    scene.environment = light.fromScene(new RoomEnvironment(), 0.04).texture;
    light.dispose();
  };
  lit();
  scene.environmentIntensity = 0.55;
  const sun = new DirectionalLight('#fff4df', 2.1);
  sun.position.set(-1.4, 2.6, 2.4);
  const rim = new DirectionalLight('#8fb4ff', 1.6);
  rim.position.set(2, 1.4, -1.6);
  scene.add(sun, rim);
  const camera = new PerspectiveCamera(20, 1, 0.2, 10);
  const robot = buildRobot();
  scene.add(robot.root);

  // What a teacher made of it. Whoever leaves it as the school has it never loads the wardrobe.
  let clothes: Wardrobe | undefined;
  let holding: typeof import('./wardrobe/dress').HOLDING | undefined;
  let worn: KeptLook | null = null;
  let dressed = 0;
  let warm: Promise<unknown> | undefined;
  let isLive = false;
  // The dressing room.
  let view: View | null = null;
  const seen = { middle: 0.575, tall: 1.56, side: 0, turn: 0 };
  let stand: { all: Group; top: MeshStandardMaterial; light: MeshBasicMaterial } | undefined;
  const platform = () => {
    const top = new MeshStandardMaterial({ roughness: 0.34, metalness: 0.2 });
    const light = new MeshBasicMaterial({ toneMapped: false });
    const all = new Group();
    const disc = new Mesh(new CylinderGeometry(0.5, 0.53, 0.05, 72), top);
    disc.position.y = -0.0255;
    const ring = new Mesh(new TorusGeometry(0.505, 0.0055, 10, 96), light);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.004;
    all.add(disc, ring);
    scene.add(all);
    return { all, top, light };
  };

  const pose: Pose = { ...AT_REST };
  const speed = Object.fromEntries(JOINTS.map((joint) => [joint, 0])) as Pose;
  let mood: Mood = 'rest';
  let word = '';
  let acts = bagOf(WAYS.rest.acts);
  const touched = bagOf(TOUCHED);
  let act = WAYS.rest.acts[0]!;
  let luck = Math.random();
  /** When the act began and when it gives its place to another, in seconds of its own clock. */
  let began = 0;
  let ends = 0;
  let taken = 0;
  let clock = 0;
  let beat = 0;
  let blinks = 1.5;
  let nodded = 0;
  let target: { x: number; y: number } | null = null;
  const eye = { x: 0, y: 0, toX: 0, toY: 0, next: 0 };
  const sway = { angle: 0, speed: 0 };
  /** What hangs from it falls after it. */
  const fall = { angle: 0, speed: 0, rose: 0 };
  let last = 0;
  let frame = 0;
  let drawn = 0;
  /** The device stopped asking for pictures: until it asks again, a clock does. */
  let isLeft = false;
  let clockwork = 0;
  let failed = 0;
  let drawnEye = '';
  let drawnScreen = '';
  /** As large as it was asked for, and how many of those dots are really drawn. */
  let asked = { width: 1, height: 1, dense: 1 };
  let share = 1;
  let isSlow = false;
  let ticked = 0;
  const late = { sum: 0, many: 0, before: Infinity };
  const size = () => {
    const { width, height, dense } = asked;
    renderer.setPixelRatio(Math.max(0.8, Math.min(dense, isLight ? 1.6 : 2) * share));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
  };

  const next = () => {
    // A whole turn ends where it began: nothing to undo.
    pose.turn = Math.atan2(Math.sin(pose.turn), Math.cos(pose.turn));
    const { lasts = [6, 9] } = WAYS[mood];
    luck = Math.random();
    began = clock;
    ends = clock + mix(lasts[0], lasts[1], Math.random());
    act = acts();
    // Between two of its little lives, a while only breathing.
    if (mood === 'rest' && Math.random() < 0.62) act = () => ({});
  };

  const wantedNow = (): Pose => {
    const hold = mood === 'rest' && clothes?.holds;
    const wanted = {
      ...AT_REST,
      ...(hold ? holding?.[hold] : {}),
      ...act(clock - began, luck),
    };
    wanted.tilt += drift(clock, 1) * 0.012;
    wanted.cock += drift(clock, 4) * 0.022;
    wanted.lean += drift(clock, 7) * 0.008;
    wanted.hop += Math.sin(clock * 1.9) * 0.0022;
    wanted.nod += nodded * 0.12;
    if (target && wanted.gaze > 0) {
      const { x, y } = target;
      const far = Math.hypot(x, y) + 220;
      wanted.yaw += (x / far) * 0.62 * wanted.gaze;
      wanted.nod += (y / far) * 0.4 * wanted.gaze;
      eye.toX = (x / far) * 0.9;
      eye.toY = (y / far) * 0.9;
      const long = Math.hypot(x, y) || 1;
      wanted.ru = mix(wanted.ru, x / long, wanted.aim);
      wanted.rv = mix(wanted.rv, -y / long, wanted.aim);
    } else if (wanted.scan > 0) {
      // On the line it is reading, without a blink.
      eye.toX = 0.3 * Math.sin(clock * 9);
      eye.toY = 0.35 + 0.55 * wanted.scan;
      blinks = clock + 0.6;
    } else if (clock > eye.next) {
      // With nothing to look at, the eye jumps a little from one thing to another.
      eye.next = clock + 0.5 + Math.random() * 2.4;
      eye.toX = Math.random() < 0.4 ? 0 : Math.random() * 1.2 - 0.6;
      eye.toY = Math.random() < 0.4 ? 0 : Math.random() * 0.8 - 0.4;
    }
    if (clock > blinks) {
      const since = clock - blinks;
      if (since < 0.15) wanted.lids = 1;
      else blinks = clock + (Math.random() < 0.2 ? 0.18 : 1.6 + Math.random() * 4.2);
    }
    return wanted;
  };

  let isLost = false;
  const draw = () => {
    renderer.render(scene, camera);
    if (!isLost) drawn += 1;
  };
  const put = () => {
    const { root, waist, neck, head, arms, props, antenna } = robot;
    root.position.y = pose.hop;
    waist.rotation.set(pose.lean, pose.turn, pose.tilt);
    neck.rotation.set(pose.nod * 0.35, pose.yaw * 0.35, pose.cock * 0.4);
    head.rotation.set(pose.nod * 0.65, pose.yaw * 0.65, pose.cock * 0.6);
    arms[0]!.reach(
      new Vector3(pose.lx, pose.ly, pose.lz),
      new Vector3(pose.lu, pose.lv, pose.lw),
      pose.lo,
    );
    arms[1]!.reach(
      new Vector3(pose.rx, pose.ry, pose.rz),
      new Vector3(pose.ru, pose.rv, pose.rw),
      pose.ro,
    );
    for (const [name, prop] of Object.entries(props))
      if (name !== 'phones' && name !== 'torch') prop.position.set(pose.px, pose.py, pose.pz);
    if (props.sheet.visible) robot.read(pose.scan);
    antenna.rotation.z = sway.angle;
    robot.knob.rotation.z = -pose.near * 2.2;
    robot.bulb.emissiveIntensity = 0.3 + pose.near * 0.9 * (0.6 + 0.4 * Math.sin(clock * 5));
    robot.mist.emissiveIntensity = 1.1 + 0.7 * Math.sin(clock * 2.6);
    robot.buttons.forEach((button, index) => {
      const lit = Math.max(0, Math.sin(clock * (mood === 'work' ? 7 : 1.4) - index * 1.1));
      button.emissiveIntensity = 0.12 + pose.near * 0.8 * lit;
    });
    robot.teeth.forEach((tooth, index) => {
      const open = 0.75 + Math.abs(Math.sin(clock * 11 + index * 1.9)) * pose.mouth * 0.7;
      tooth.scale.y = mix(1, open, Math.min(1, pose.mouth * 3));
    });
    const look = clothes ?? FIRST;
    const { pen, width, texture } = robot.eye;
    const { pupil, lids, joy } = pose;
    // Drawn again only when something in it changed, to the eye of who looks.
    const seenNow = [eye.x, eye.y, pupil, lids, joy].map((value) => value.toFixed(2)).join();
    const turns = MOVING.has(look.eye.shape) ? Math.floor(clock * 20) : 0;
    const eyeNow = `${seenNow} ${Object.values(look.eye).join()} ${turns}`;
    if (eyeNow !== drawnEye) {
      drawnEye = eyeNow;
      drawEye(pen, width, { x: eye.x, y: eye.y, pupil, lids, joy }, look.eye, clock);
      texture.needsUpdate = true;
    }
    const screenNow = `${word} ${Object.values(look.screen).join()} ${mood} ${Math.floor(clock * 15)}`;
    if (screenNow !== drawnScreen) {
      drawnScreen = screenNow;
      drawScreen(robot.screen, { word, beat, voice: mood === 'hear', look });
    }
    if (view) {
      root.rotation.y = seen.turn;
      stand!.all.rotation.y = seen.turn;
      const away = 4.2;
      camera.position.set(seen.side, seen.middle + 0.34, away);
      camera.lookAt(seen.side, seen.middle, 0);
      // As wide as the robot with whoever goes with it, however narrow the picture is.
      const wide = seen.tall / Math.min(1, camera.aspect * 1.16);
      camera.zoom = (2 * away * Math.tan((camera.fov * Math.PI) / 360)) / wide;
      camera.updateProjectionMatrix();
      draw();
      return;
    }
    // From only the head to the waist, always with its foot on the edge of the picture.
    const { tall: usual, low } = seenAt(pose.near);
    // A high hat makes it a little smaller, never without its top.
    const tall = Math.max(usual, clothes ? WAIST + NECK + HEAD + clothes.top + 0.03 - low : 0);
    camera.position.set(0.16, low + tall / 2 + 0.16, FAR);
    camera.lookAt(0, low + tall / 2, 0);
    camera.zoom = (2 * FAR * Math.tan((camera.fov * Math.PI) / 360)) / tall;
    camera.updateProjectionMatrix();
    draw();
  };

  const step = (seconds: number) => {
    clock += seconds;
    beat += seconds * 0.42 * (WAYS[mood].heart ?? 1);
    nodded *= Math.exp(-seconds * 9);
    if (taken && clock > taken) {
      taken = 0;
      next();
    } else if (clock > ends && !taken) next();
    const wanted = wantedNow();
    for (const joint of JOINTS) {
      const [pull, hold] = CALM.has(joint) ? [170, 26] : [PULL, HOLD];
      speed[joint] += (pull * (wanted[joint] - pose[joint]) - hold * speed[joint]) * seconds;
      pose[joint] += speed[joint] * seconds;
    }
    // The antenna is late to everything the head does.
    const pushed = -(speed.cock + speed.tilt) * 5 - speed.yaw * 2.2 - speed.hop * 8;
    sway.speed += (pushed - 190 * sway.angle - 5.5 * sway.speed) * seconds;
    sway.angle += sway.speed * seconds;
    const rises = Math.max(-3, Math.min(3, speed.hop));
    fall.speed +=
      ((rises - fall.rose) * 26 + speed.nod * 3 - 150 * fall.angle - 9 * fall.speed) * seconds;
    fall.rose = rises;
    fall.angle += fall.speed * seconds;
    clothes?.tick(clock, sway.angle, fall.angle);
    if (view) {
      const [middle, tall, side] = VIEWS[view.focus];
      const near = 1 - Math.exp(-seconds * 6);
      seen.middle += (middle - seen.middle) * near;
      seen.tall += (tall - seen.tall) * near;
      seen.side += (side - seen.side) * near;
      seen.turn += (view.turn - seen.turn) * (1 - Math.exp(-seconds * 12));
    }
    const ease = 1 - Math.exp(-seconds * 16);
    eye.x += (eye.toX - eye.x) * ease;
    eye.y += (eye.toY - eye.y) * ease;
  };

  /** When its pictures come late it is drawn with fewer dots, and then fewer times. */
  const keepPace = (passed: number) => {
    if (isSlow || passed > 200) return;
    late.sum += passed;
    late.many += 1;
    if (late.many < MEASURED) return;
    const each = late.sum / late.many;
    late.sum = late.many = 0;
    if (each < LATE) return;
    // When fewer dots are no help, it is the device that goes slowly: it has its dots back.
    if (share > 0.6 && each < late.before * 0.92) {
      share *= 0.78;
      late.before = each;
    } else {
      isSlow = true;
      if (each > late.before * 0.92 && share > 0.7) share = 1;
    }
    size();
  };

  /** One of the pieces that wait. One that cannot be made is left out, and the others go on. */
  const work = () => {
    try {
      return clothes?.work() ?? false;
    } catch (error) {
      tell({ is: 'failed', what: `peça: ${String(error)}` });
      return true;
    }
  };
  const picture = (now: number) => {
    // One piece at a time, with the robot moving in between.
    if (work()) last = Math.max(last, now - 1000 / 30);
    else keepPace(now - ticked);
    ticked = now;
    const isTurning = view && Math.abs(view.turn - seen.turn) > 0.01;
    let pace = isSlow ? QUIET : LIVELY;
    if (mood === 'rest' && pose.near < 0.05 && !taken && !isTurning) pace = QUIET;
    if (mood === 'nap' && clock > began + 3) pace = ASLEEP;
    const passed = now - last;
    if (passed < 1000 / pace - 4) return;
    last = now;
    // In short steps, so that a slow moment does not throw its arms away.
    let left = Math.min(0.14, passed / 1000);
    while (left > 0) {
      const part = Math.min(left, 1 / 90);
      step(part);
      left -= part;
    }
    put();
  };
  const run = (now: number) => {
    frame = requestAnimationFrame(onTime);
    // A picture that fails is not the last one: only many in a row are.
    try {
      picture(now);
      failed = 0;
    } catch (error) {
      failed += 1;
      if (failed === 1) tell({ is: 'failed', what: String(error) });
      if (failed === FAILED) tell({ is: 'broken', what: String(error) });
    }
  };
  const onTime = (now: number) => {
    isLeft = false;
    run(now);
  };
  /** Some devices stop asking for pictures and never ask again, with the robot in sight. */
  const wind = () => {
    if (!isLive || (performance.now() - ticked < FORGOTTEN && !isLeft)) return;
    if (!isLeft) late.sum = late.many = 0;
    isLeft = true;
    cancelAnimationFrame(frame);
    run(performance.now());
  };
  /** Without movement it goes straight to the middle of the pose. */
  const pause = () => {
    clock = began + 1.2;
    Object.assign(pose, { ...AT_REST, ...act(1.2, luck) });
    put();
  };

  /** Does one thing at once, whatever it was doing. */
  const take = (one: Act) => {
    if (still) return;
    act = one;
    luck = Math.random();
    began = clock;
    taken = clock + TOUCH_LASTS;
  };

  // The device may take its drawing away, when it is short of memory or was put aside for a while.
  canvas.addEventListener('webglcontextlost', () => {
    isLost = true;
    tell({ is: 'lost' });
  });
  canvas.addEventListener('webglcontextrestored', () => {
    isLost = false;
    lit();
    drawnEye = drawnScreen = '';
    if (still) pause();
    else put();
    tell({ is: 'back' });
  });

  next();
  // Already there when its picture goes.
  if (still) pause();
  else put();
  return {
    feel: (nextMood, nextWord = '') => {
      word = nextWord;
      if (nextMood !== mood) {
        const { acts: list, props = [] } = WAYS[nextMood];
        // Awake at once.
        if (mood === 'nap') nodded = -1.6;
        mood = nextMood;
        acts = bagOf(list);
        taken = 0;
        next();
        // The first thing it does in a mood is the one that tells it.
        if (nextMood !== 'rest') act = list[0]!;
        if (nextMood === 'greet' && worn?.hello) act = HELLOS[worn.hello] ?? act;
        for (const name of Object.keys(robot.props) as Prop[])
          robot.props[name].visible = props.includes(name);
        clothes?.busy(props.length > 0);
      }
      if (still) pause();
    },
    touch: () => take(touched()),
    hello: (id) => take(HELLOS[id ?? worn?.hello ?? 'acenar'] ?? HELLOS.acenar!),
    wear: (look, date) => {
      worn = look;
      const order = (dressed += 1);
      if (!look && !date && !clothes) return tell({ is: 'worn' });
      const fetched = import('./wardrobe/dress').then(async (wardrobe) => {
        const { dress, bodyOf, dateOf, lookOn, readLook, samples, HOLDING } = wardrobe;
        // Every kind of paint is ready before the first piece: the robot never waits for one.
        warm ??= Promise.race([renderer.compileAsync(samples(), camera, scene), after(WARMS)]);
        await warm;
        // Another look may have come while the wardrobe did.
        if (order !== dressed) return;
        holding = HOLDING;
        const isFirst = !clothes;
        clothes ??= dress(bodyOf(robot));
        const day = date ? dateOf(date) : null;
        clothes.wear(lookOn(readLook(look), day, new Date().getHours()), !isFirst && isLive);
        clothes.busy(Boolean(WAYS[mood].props));
        // The first piece is on at once: whoever touched it is looking.
        if (isLive) work();
        if (still) pause();
        else put();
        tell({ is: 'worn' });
      });
      fetched.catch((error: unknown) => tell({ is: 'broken', what: `roupas: ${String(error)}` }));
    },
    show: (next) => {
      if (next && !view) {
        const [middle, tall, side] = VIEWS[next.focus];
        Object.assign(seen, { middle, tall, side, turn: next.turn });
      }
      view = next;
      if (next) {
        stand ??= platform();
        stand.top.color.set(next.floor[0]);
        stand.light.color.set(next.floor[1]);
      }
      if (stand) stand.all.visible = next !== null;
      if (!next) robot.root.rotation.y = 0;
      if (still) {
        if (next) {
          const [middle, tall, side] = VIEWS[next.focus];
          Object.assign(seen, { middle, tall, side, turn: next.turn });
        }
        pause();
      }
    },
    tick: () => {
      nodded = Math.min(1, nodded + 0.55);
    },
    look: (to) => {
      target = to;
    },
    fit: (width, height, dense) => {
      if (!width || !height) return;
      asked = { width, height, dense };
      size();
      put();
    },
    live: (isSeen) => {
      cancelAnimationFrame(frame);
      clearInterval(clockwork);
      isLive = isSeen && !still;
      isLeft = false;
      if (!isLive) return;
      last = ticked = performance.now();
      late.sum = late.many = 0;
      frame = requestAnimationFrame(onTime);
      clockwork = setInterval(wind, 1000 / QUIET) as unknown as number;
    },
    drawn: () => drawn,
    end: () => {
      cancelAnimationFrame(frame);
      clearInterval(clockwork);
      isLive = false;
      dressed += 1;
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
