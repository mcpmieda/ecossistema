import {
  DirectionalLight,
  NeutralToneMapping,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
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
  type Joint,
  type Mood,
  type Pose,
} from './moods';
import { seenAt } from './sizes';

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
/** Pictures a second: fewer while nobody asks for anything, and fewer still while it only breathes or sleeps.
 * Each one costs battery, all day long, beside whoever is only reading the page. */
const LIVELY = 60;
const QUIET = 30;
const BREATHES = 12;
const ASLEEP = 8;
/** All its joints together moving less than this, a second, is only breathing. */
const STILL = 0.25;
const FAR = 2.5;

const mix = (a: number, b: number, share: number) => a + (b - a) * share;
/** Two slow waves that never meet again: breathing and balance that do not repeat. */
const drift = (seconds: number, seed: number) =>
  Math.sin(seconds * 0.73 + seed) * 0.6 + Math.sin(seconds * 1.31 + seed * 2.7) * 0.4;

/** The line of a heart at each moment of its beat, from 0 to 100. */
function pulse(at: number): number {
  if (at > 28 && at < 34) return -7 * Math.sin(((at - 28) / 6) * Math.PI);
  if (at > 40 && at < 46) return -38 * (1 - Math.abs(at - 43) / 3);
  if (at >= 46 && at < 50) return 24 * (1 - Math.abs(at - 48) / 2);
  if (at > 60 && at < 72) return -9 * Math.sin(((at - 60) / 12) * Math.PI);
  return 0;
}
/** What goes on the screen of its chest: a word, the voice it hears or its heart. */
function drawWord({ pen, width, height }: Board, word: string) {
  const size = Math.min(94, (width * 1.5) / Math.max(2, word.length));
  pen.font = `800 ${size}px 'Geist Variable', system-ui, sans-serif`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.fillText(word, width / 2, height / 2 + size * 0.05, width - 20);
}
function drawVoice({ pen, height }: Board, beat: number) {
  for (let bar = 0; bar < 13; bar += 1) {
    const tall = 12 + 62 * Math.abs(Math.sin(beat * 5 + bar * 1.7) * Math.sin(beat * 2.3 + bar));
    pen.fillRect(20 + bar * 20.5, (height - tall) / 2, 11, tall);
  }
}
function drawHeart({ pen, width, height }: Board, beat: number) {
  pen.lineWidth = 6;
  pen.lineJoin = 'round';
  pen.beginPath();
  for (let x = -4; x <= width + 4; x += 3)
    pen.lineTo(x, height / 2 + 8 + pulse((((x / width) * 1.9 + beat) % 1) * 100));
  pen.stroke();
}
function drawScreen(
  board: Board,
  { word, beat, voice }: { word: string; beat: number; voice: boolean },
) {
  const { pen, width, height, texture } = board;
  pen.fillStyle = '#04150f';
  pen.fillRect(0, 0, width, height);
  pen.strokeStyle = 'rgb(60 220 150 / 0.16)';
  pen.lineWidth = 1;
  pen.beginPath();
  for (let x = 15; x < width; x += 30) {
    pen.moveTo(x, 0);
    pen.lineTo(x, height);
  }
  for (let y = 15; y < height; y += 25) {
    pen.moveTo(0, y);
    pen.lineTo(width, y);
  }
  pen.stroke();
  pen.shadowColor = '#35ffa6';
  pen.shadowBlur = 14;
  pen.strokeStyle = '#7dffc8';
  pen.fillStyle = '#9dffd6';
  if (word) drawWord(board, word);
  else if (voice) drawVoice(board, beat);
  else drawHeart(board, beat);
  pen.shadowBlur = 0;
  texture.needsUpdate = true;
}

/** Its only eye: the iris that looks round, the pupil that opens and the lids. */
function drawEye(
  { pen, width, texture }: Board,
  { x, y, pupil, lids, joy }: { x: number; y: number; pupil: number; lids: number; joy: number },
) {
  const middle = width / 2;
  pen.save();
  pen.fillStyle = '#0b1230';
  pen.fillRect(0, 0, width, width);
  pen.translate(middle + x * 20, middle + y * 20);
  const iris = pen.createRadialGradient(0, 0, 14, 0, 0, 76);
  iris.addColorStop(0, '#0c3f9e');
  iris.addColorStop(0.55, '#2f86ff');
  iris.addColorStop(0.86, '#9fdcff');
  iris.addColorStop(1, '#1d55b8');
  pen.fillStyle = iris;
  pen.beginPath();
  pen.arc(0, 0, 76, 0, Math.PI * 2);
  pen.fill();
  pen.strokeStyle = 'rgb(222 243 255 / 0.4)';
  pen.lineWidth = 2;
  pen.beginPath();
  for (let ray = 0; ray < 30; ray += 1) {
    const turn = (ray / 30) * Math.PI * 2;
    pen.moveTo(Math.cos(turn) * 36, Math.sin(turn) * 36);
    pen.lineTo(Math.cos(turn) * 70, Math.sin(turn) * 70);
  }
  pen.stroke();
  pen.fillStyle = '#050812';
  pen.beginPath();
  pen.arc(0, 0, 30 * pupil, 0, Math.PI * 2);
  pen.fill();
  pen.fillStyle = 'rgb(255 255 255 / 0.95)';
  pen.beginPath();
  pen.arc(-22, -25, 13, 0, Math.PI * 2);
  pen.arc(19, 21, 5, 0, Math.PI * 2);
  pen.fill();
  pen.restore();
  // The lids, in the red of its head, with a line where they end.
  pen.fillStyle = '#c3190f';
  pen.strokeStyle = '#7e0d07';
  pen.lineWidth = 5;
  const upper = lids * (joy > 0.5 ? 0.6 : 1) * width;
  pen.beginPath();
  pen.moveTo(-6, -6);
  pen.lineTo(-6, upper - 14);
  pen.quadraticCurveTo(middle, upper + 14, width + 6, upper - 14);
  pen.lineTo(width + 6, -6);
  if (upper > 14) pen.stroke();
  pen.fill();
  if (joy > 0.02) {
    const lower = width - joy * width * 0.44;
    pen.beginPath();
    pen.moveTo(-6, width + 6);
    pen.lineTo(-6, lower + 26);
    pen.quadraticCurveTo(middle, lower - 26, width + 6, lower + 26);
    pen.lineTo(width + 6, width + 6);
    pen.stroke();
    pen.fill();
  }
  texture.needsUpdate = true;
}

/** The robot alive on a canvas: springs in its joints, a mood that says where they go, and a life of
 * its own in between. With `still` it only takes each pose, without moving. */
export function mountRobot(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  still: boolean,
): RobotScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 0.94;
  const scene = new Scene();
  const light = new PMREMGenerator(renderer);
  scene.environment = light.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  light.dispose();
  const sun = new DirectionalLight('#fff4df', 2.1);
  sun.position.set(-1.4, 2.6, 2.4);
  const rim = new DirectionalLight('#8fb4ff', 1.6);
  rim.position.set(2, 1.4, -1.6);
  scene.add(sun, rim);
  const camera = new PerspectiveCamera(20, 1, 0.2, 10);
  const robot = buildRobot();
  scene.add(robot.root);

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
  let last = 0;
  let frame = 0;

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
    const wanted = { ...AT_REST, ...act(clock - began, luck) };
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
    drawEye(robot.eye, { x: eye.x, y: eye.y, pupil: pose.pupil, lids: pose.lids, joy: pose.joy });
    drawScreen(robot.screen, { word, beat, voice: mood === 'hear' });
    // From only the head to the waist, always with its foot on the edge of the picture.
    const { tall, low } = seenAt(pose.near);
    camera.position.set(0.16, low + tall / 2 + 0.16, FAR);
    camera.lookAt(0, low + tall / 2, 0);
    camera.zoom = (2 * FAR * Math.tan((camera.fov * Math.PI) / 360)) / tall;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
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
    const ease = 1 - Math.exp(-seconds * 16);
    eye.x += (eye.toX - eye.x) * ease;
    eye.y += (eye.toY - eye.y) * ease;
  };

  const run = (now: number) => {
    frame = requestAnimationFrame(run);
    let pace = LIVELY;
    const moving = JOINTS.reduce((sum, joint) => sum + Math.abs(speed[joint]), 0);
    if (mood === 'rest' && !taken && pose.near < 0.05) pace = moving < STILL ? BREATHES : QUIET;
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
  /** Without movement it goes straight to the middle of the pose. */
  const pause = () => {
    clock = began + 1.2;
    Object.assign(pose, { ...AT_REST, ...act(1.2, luck) });
    put();
  };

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
        for (const name of Object.keys(robot.props) as Prop[])
          robot.props[name].visible = props.includes(name);
      }
      if (still) pause();
    },
    touch: () => {
      if (still) return;
      act = touched();
      luck = Math.random();
      began = clock;
      taken = clock + TOUCH_LASTS;
    },
    tick: () => {
      nodded = Math.min(1, nodded + 0.55);
    },
    look: (to) => {
      target = to;
    },
    fit: (width, height, dense) => {
      renderer.setPixelRatio(dense);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      put();
    },
    live: (seen) => {
      cancelAnimationFrame(frame);
      if (!seen || still) return;
      last = performance.now();
      frame = requestAnimationFrame(run);
    },
  };
}
