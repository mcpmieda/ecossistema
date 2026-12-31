import { drawHeart, drawStar, tone, type Pen } from './prints';

/* The robot's only eye and the screen on its chest, as the teacher wants them. The drawings are the
 * ones of the portal's robot (scene.ts), with the shape and the colours as something to choose. */

const { abs, cos, max, min, PI, sin } = Math;

export const EYES = [
  'redondo',
  'brilhante',
  'gatinho',
  'estrela',
  'coracao',
  'flor',
  'digital',
  'camera',
  'espiral',
  'galaxia',
  'bola',
  'arco-iris',
] as const;
export type EyeShape = (typeof EYES)[number];

export type EyeLook = {
  shape: string;
  color: string;
  /** Of the lids: the head's paint, or a shadow over it. */
  lid: string;
};
export type EyeState = { x: number; y: number; pupil: number; lids: number; joy: number };

/** The school's own shades, dot by dot as its robot has always had them; of any other colour they are made. */
const IRIS_SHADES: Record<string, readonly [dark: string, light: string, edge: string]> = {
  '#2f86ff': ['#0c3f9e', '#9fdcff', '#1d55b8'],
};
const LID_EDGES: Record<string, string> = { '#c3190f': '#7e0d07' };
const GLASS_SHADES: Record<string, readonly [glass: string, grid: string, line: string, fill: string]> = {
  '#35ffa6': ['#04150f', 'rgb(60 220 150 / 0.16)', '#7dffc8', '#9dffd6'],
};

export function drawEye(
  pen: Pen,
  wide: number,
  { x, y, pupil, lids, joy }: EyeState,
  { shape, color, lid }: EyeLook,
  seconds = 0,
) {
  const middle = wide / 2;
  const open = max(0.05, pupil);
  pen.save();
  pen.fillStyle = shape === 'digital' ? '#050912' : '#0b1230';
  pen.fillRect(0, 0, wide, wide);
  pen.translate(middle + x * 20, middle + y * 20);
  IRIS[(shape in IRIS ? shape : 'redondo') as keyof typeof IRIS](pen, color, open, seconds);
  pen.restore();
  // The lids, with a line where they end.
  pen.fillStyle = lid;
  pen.strokeStyle = LID_EDGES[lid] ?? tone(lid, -0.42);
  pen.lineWidth = 5;
  const upper = max(0, lids) * (joy > 0.5 ? 0.6 : 1) * wide;
  pen.beginPath();
  pen.moveTo(-6, -6);
  pen.lineTo(-6, upper - 14);
  pen.quadraticCurveTo(middle, upper + 14, wide + 6, upper - 14);
  pen.lineTo(wide + 6, -6);
  if (upper > 14) pen.stroke();
  pen.fill();
  if (joy > 0.02) {
    const lower = wide - joy * wide * 0.44;
    pen.beginPath();
    pen.moveTo(-6, wide + 6);
    pen.lineTo(-6, lower + 26);
    pen.quadraticCurveTo(middle, lower - 26, wide + 6, lower + 26);
    pen.lineTo(wide + 6, wide + 6);
    pen.stroke();
    pen.fill();
  }
}

const round = (pen: Pen, x: number, y: number, r: number, color: string | CanvasGradient) => {
  pen.fillStyle = color;
  pen.beginPath();
  pen.arc(x, y, max(0, r), 0, PI * 2);
  pen.fill();
};
function iris(pen: Pen, color: string, rays = 30) {
  const [dark, light, edge] = IRIS_SHADES[color] ?? [
    tone(color, -0.62),
    tone(color, 0.55),
    tone(color, -0.35),
  ];
  const glow = pen.createRadialGradient(0, 0, 14, 0, 0, 76);
  glow.addColorStop(0, dark);
  glow.addColorStop(0.55, color);
  glow.addColorStop(0.86, light);
  glow.addColorStop(1, edge);
  round(pen, 0, 0, 76, glow);
  pen.strokeStyle = 'rgb(222 243 255 / 0.4)';
  pen.lineWidth = 2;
  pen.beginPath();
  for (let ray = 0; ray < rays; ray += 1) {
    const turn = (ray / rays) * PI * 2;
    pen.moveTo(cos(turn) * 36, sin(turn) * 36);
    pen.lineTo(cos(turn) * 70, sin(turn) * 70);
  }
  pen.stroke();
}
const shine = (pen: Pen) => {
  round(pen, -22, -25, 13, 'rgb(255 255 255 / 0.95)');
  round(pen, 19, 21, 5, 'rgb(255 255 255 / 0.95)');
};
const DARK = '#050812';

const IRIS = {
  redondo: (pen: Pen, color: string, open: number) => {
    iris(pen, color);
    round(pen, 0, 0, 30 * open, DARK);
    shine(pen);
  },
  brilhante: (pen: Pen, color: string, open: number) => {
    const glow = pen.createLinearGradient(0, -80, 0, 80);
    glow.addColorStop(0, tone(color, -0.62));
    glow.addColorStop(0.5, color);
    glow.addColorStop(1, tone(color, 0.7));
    round(pen, 0, 0, 82, glow);
    round(pen, 0, -4, 40 * open, DARK);
    round(pen, -27, -32, 21, '#fff');
    round(pen, 26, 22, 12, 'rgb(255 255 255 / 0.9)');
    round(pen, -14, 46, 7, 'rgb(255 255 255 / 0.7)');
    pen.save();
    pen.translate(32, -26);
    pen.fillStyle = '#fff';
    drawStar(pen, 13, 0.3);
    pen.restore();
  },
  gatinho: (pen: Pen, color: string, open: number) => {
    iris(pen, color, 40);
    pen.fillStyle = DARK;
    pen.beginPath();
    pen.ellipse(0, 0, 13 * open * open, 60, 0, 0, PI * 2);
    pen.fill();
    shine(pen);
  },
  estrela: (pen: Pen, color: string, open: number) => {
    iris(pen, color, 0);
    pen.fillStyle = '#fff6c9';
    drawStar(pen, 50 * open);
    round(pen, -30, -34, 10, '#fff');
  },
  coracao: (pen: Pen, color: string, open: number) => {
    iris(pen, color, 0);
    pen.fillStyle = tone(color, -0.72);
    pen.save();
    pen.translate(0, 4);
    drawHeart(pen, 42 * open);
    pen.restore();
    round(pen, -20, -18, 11, '#fff');
    round(pen, 34, 34, 6, 'rgb(255 255 255 / 0.8)');
  },
  flor: (pen: Pen, color: string, open: number) => {
    round(pen, 0, 0, 82, tone(color, -0.7));
    for (let i = 0; i < 8; i += 1) {
      const turn = (i / 8) * PI * 2;
      round(pen, sin(turn) * 44, -cos(turn) * 44, 23, i % 2 ? color : tone(color, 0.35));
    }
    round(pen, 0, 0, 27 * open, '#ffd34d');
    round(pen, -10, -11, 7, '#fff');
  },
  digital: (pen: Pen, color: string, open: number) => {
    pen.shadowColor = color;
    pen.shadowBlur = 10;
    pen.fillStyle = tone(color, 0.35);
    const each = 19;
    const half = open > 0.9 ? 2 : 1;
    for (let i = -3; i <= 3; i += 1)
      for (let j = -3; j <= 3; j += 1) {
        const isEdge = abs(i) + abs(j) > 4;
        const isPupil = abs(i) < half && abs(j) < half && !(i < 0 && j < 0);
        if (isEdge || isPupil) continue;
        pen.fillRect(i * each - 8, j * each - 8, 16, 16);
      }
    pen.shadowBlur = 0;
  },
  camera: (pen: Pen, color: string, open: number) => {
    round(pen, 0, 0, 84, '#1b1e27');
    pen.strokeStyle = '#59606f';
    pen.lineWidth = 5;
    pen.beginPath();
    pen.arc(0, 0, 70, 0, PI * 2);
    pen.stroke();
    // The blades that open and close.
    for (let i = 0; i < 7; i += 1) {
      pen.save();
      pen.rotate((i / 7) * PI * 2);
      pen.fillStyle = i % 2 ? '#2c313d' : '#363c4a';
      pen.beginPath();
      pen.moveTo(0, -62);
      pen.arc(0, 0, 62, -PI / 2, -PI / 2 + 0.95);
      pen.lineTo(14, -26 * open);
      pen.fill();
      pen.restore();
    }
    const glass = pen.createRadialGradient(-10, -12, 4, 0, 0, 40 * open);
    glass.addColorStop(0, tone(color, 0.6));
    glass.addColorStop(0.5, color);
    glass.addColorStop(1, tone(color, -0.75));
    round(pen, 0, 0, 38 * open, glass);
    round(pen, -14, -15, 8, 'rgb(255 255 255 / 0.95)');
  },
  espiral: (pen: Pen, color: string, _: number, seconds: number) => {
    round(pen, 0, 0, 82, tone(color, 0.82));
    pen.rotate(-seconds * 2.4);
    pen.strokeStyle = color;
    pen.lineWidth = 13;
    pen.lineCap = 'round';
    pen.beginPath();
    for (let i = 0; i <= 90; i += 1)
      pen.lineTo(cos(i * 0.2) * i * 0.86, sin(i * 0.2) * i * 0.86);
    pen.stroke();
  },
  galaxia: (pen: Pen, color: string, open: number, seconds: number) => {
    const sky = pen.createRadialGradient(0, 0, 6, 0, 0, 84);
    sky.addColorStop(0, '#fff');
    sky.addColorStop(0.16, tone(color, 0.5));
    sky.addColorStop(0.55, color);
    sky.addColorStop(1, '#0a0b2c');
    round(pen, 0, 0, 84, sky);
    for (let i = 0; i < 46; i += 1) {
      const turn = i * 0.62 + seconds * 0.5;
      const far = 12 + i * 1.55;
      round(pen, cos(turn) * far, sin(turn) * far * 0.72, 1 + ((i * 7) % 5) * 0.55, '#fff');
    }
    round(pen, 0, 0, 17 * open, DARK);
  },
  bola: (pen: Pen, color: string, open: number) => {
    round(pen, 0, 0, 82, '#f6f4ec');
    round(pen, 0, 0, 44 * open + 4, tone(color, -0.35));
    round(pen, 0, 0, 44 * open, color);
    round(pen, 0, 0, 21 * open, DARK);
    round(pen, -13, -14, 9, '#fff');
  },
  'arco-iris': (pen: Pen, color: string, open: number) => {
    ['#ef4a57', '#ff9b3d', '#ffd84a', '#3fc07a', '#3f8fff', '#8a5bff'].forEach((band, i) =>
      round(pen, 0, 0, 84 - i * 9, band),
    );
    round(pen, 0, 0, 30 * min(1.15, open), tone(color, -0.75));
    shine(pen);
  },
};

/* ---- The screen --------------------------------------------------------------------------- */
export const SCREENS = [
  'batimento',
  'sorriso',
  'coracoes',
  'onda',
  'nome',
  'equalizador',
  'estrelas',
  'jogo',
] as const;
export type ScreenShow = (typeof SCREENS)[number];

/** The line of a heart at each moment of its beat, from 0 to 100. */
function pulse(at: number): number {
  if (at > 28 && at < 34) return -7 * sin(((at - 28) / 6) * PI);
  if (at > 40 && at < 46) return -38 * (1 - abs(at - 43) / 3);
  if (at >= 46 && at < 50) return 24 * (1 - abs(at - 48) / 2);
  if (at > 60 && at < 72) return -9 * sin(((at - 60) / 12) * PI);
  return 0;
}
/** The voice it hears, while it hears it. */
export function drawVoice(pen: Pen, tall: number, beat: number) {
  for (let bar = 0; bar < 13; bar += 1) {
    const high = 12 + 62 * abs(sin(beat * 5 + bar * 1.7) * sin(beat * 2.3 + bar));
    pen.fillRect(20 + bar * 20.5, (tall - high) / 2, 11, high);
  }
}
/** The dark glass with its grid. What is drawn after it shines in the same colour. */
export function drawGlass(pen: Pen, wide: number, tall: number, color: string) {
  const [glass, grid, line, fill] = GLASS_SHADES[color] ?? [
    tone(color, -0.93),
    `${color}28`,
    tone(color, 0.45),
    tone(color, 0.55),
  ];
  pen.shadowBlur = 0;
  pen.fillStyle = glass;
  pen.fillRect(0, 0, wide, tall);
  pen.strokeStyle = grid;
  pen.lineWidth = 1;
  pen.beginPath();
  for (let x = 15; x < wide; x += 30) {
    pen.moveTo(x, 0);
    pen.lineTo(x, tall);
  }
  for (let y = 15; y < tall; y += 25) {
    pen.moveTo(0, y);
    pen.lineTo(wide, y);
  }
  pen.stroke();
  pen.shadowColor = color;
  pen.shadowBlur = 14;
  pen.strokeStyle = line;
  pen.fillStyle = fill;
}
export function drawWord(pen: Pen, wide: number, tall: number, word: string) {
  const size = min(94, (wide * 1.5) / max(2, word.length));
  pen.font = `800 ${size}px 'Geist Variable', Geist, system-ui, sans-serif`;
  pen.textAlign = 'center';
  pen.textBaseline = 'middle';
  pen.fillText(word, wide / 2, tall / 2 + size * 0.05, wide - 20);
}

const SHOWS: Record<
  ScreenShow,
  (pen: Pen, wide: number, tall: number, beat: number, name: string) => void
> = {
  batimento: (pen, wide, tall, beat) => {
    pen.lineWidth = 6;
    pen.lineJoin = 'round';
    pen.beginPath();
    for (let x = -4; x <= wide + 4; x += 3)
      pen.lineTo(x, tall / 2 + 8 + pulse((((x / wide) * 1.9 + beat) % 1) * 100));
    pen.stroke();
  },
  sorriso: (pen, wide, tall, beat) => {
    const isBlink = beat % 2 > 1.88;
    for (const way of [-1, 1]) {
      pen.beginPath();
      pen.ellipse(wide / 2 + way * 46, tall * 0.36, 11, isBlink ? 2 : 15, 0, 0, PI * 2);
      pen.fill();
    }
    pen.lineWidth = 9;
    pen.lineCap = 'round';
    pen.beginPath();
    pen.arc(wide / 2, tall * 0.4, 38, 0.5, PI - 0.5);
    pen.stroke();
  },
  coracoes: (pen, wide, tall, beat) => {
    for (let i = 0; i < 3; i += 1) {
      const big = 1 + 0.22 * max(0, sin(beat * PI * 4 - i * 0.7));
      pen.save();
      pen.translate(wide / 2 + (i - 1) * 86, tall / 2);
      drawHeart(pen, 25 * big);
      pen.restore();
    }
  },
  onda: (pen, wide, tall, beat) => {
    for (const [i, clear] of [0.4, 0.7, 1].entries()) {
      pen.globalAlpha = clear;
      pen.lineWidth = 5;
      pen.beginPath();
      for (let x = -4; x <= wide + 4; x += 5)
        pen.lineTo(
          x,
          tall / 2 + 26 * sin(x * 0.032 + beat * 5 + i * 0.9) * sin((x / wide) * PI),
        );
      pen.stroke();
    }
    pen.globalAlpha = 1;
  },
  nome: (pen, wide, tall, _, name) => drawWord(pen, wide, tall, name || 'Oi!'),
  equalizador: (pen, _, tall, beat) => {
    for (let bar = 0; bar < 13; bar += 1) {
      const high = 14 + 64 * abs(sin(beat * 4 + bar * 1.7) * sin(beat * 1.9 + bar));
      pen.fillRect(20 + bar * 20.5, tall - 14 - high, 12, high);
    }
  },
  estrelas: (pen, wide, tall, beat) => {
    for (let i = 0; i < 9; i += 1) {
      pen.save();
      pen.translate((i * 97) % (wide - 24) + 14, ((i * 41) % (tall - 34)) + 18);
      pen.globalAlpha = 0.35 + 0.65 * abs(sin(beat * 3 + i * 1.3));
      drawStar(pen, 8 + (i % 3) * 5, 0.4);
      pen.restore();
    }
  },
  jogo: (pen, wide, tall, beat) => {
    // A ball between two paddles.
    const back = (value: number) => abs((value % 2) - 1);
    const [x, y] = [back(beat * 1.5), back(beat * 2.3 + 0.4)];
    pen.fillRect(12, y * (tall - 50) + 6, 9, 38);
    pen.fillRect(wide - 21, back(beat * 2.3 + 0.5) * (tall - 50) + 6, 9, 38);
    pen.fillRect(24 + x * (wide - 62), y * (tall - 34) + 10, 14, 14);
    for (let i = 0; i < 6; i += 1) pen.fillRect(wide / 2 - 2, i * 19 + 4, 4, 9);
  },
};
export function drawShow(
  pen: Pen,
  wide: number,
  tall: number,
  { show, beat, name }: { show: string; beat: number; name: string },
) {
  (SHOWS[show as ScreenShow] ?? SHOWS.batimento)(pen, wide, tall, beat, name);
}
