/* Colours and what is printed on things. Every print is drawn here, in the two colours the teacher chose:
 * none is a file. Nothing of 3D: the teacher's screen draws them too. */

export type Pen = CanvasRenderingContext2D;
/** The two colours of a piece. */
export type Tints = readonly [a: string, b: string];

const { cos, PI, sin } = Math;

type Rgb = [red: number, green: number, blue: number];
const read = (color: string): Rgb => {
  const value = Number.parseInt(color.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};
/** Colours are mixed as light is, not as they are written. */
const lit = (part: number) => (part / 255 <= 0.04045 ? part / 3294.6 : ((part / 255 + 0.055) / 1.055) ** 2.4);
const kept = (light: number) =>
  Math.round(255 * (light <= 0.0031308 ? light * 12.92 : 1.055 * light ** (1 / 2.4) - 0.055));
/** Lighter above zero, darker below. */
export function tone(color: string, much: number) {
  const to = much > 0 ? 1 : 0;
  const share = Math.abs(much);
  return `#${read(color)
    .map((part) =>
      kept(lit(part) * (1 - share) + to * share)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}
/** How light a colour is seen, from 0 to 1. */
export function lightOf(color: string) {
  const [red, green, blue] = read(color);
  return (red * 0.299 + green * 0.587 + blue * 0.114) / 255;
}

/* ---- Prints: a tile of 256 dots that repeats ---------------------------------------------- */
export const TILE = 256;
/** How wide a tile is on the robot, in metres. */
export const TILE_WIDE = 0.171;

/** Drawn also over the edges of the tile, so that it goes on in the next one. */
function over(pen: Pen, x: number, y: number, draw: () => void) {
  for (const i of [-TILE, 0, TILE])
    for (const j of [-TILE, 0, TILE]) {
      if (x + i < -90 || x + i > TILE + 90 || y + j < -90 || y + j > TILE + 90) continue;
      pen.save();
      pen.translate(x + i, y + j);
      draw();
      pen.restore();
    }
}
const spot = (pen: Pen, x: number, y: number, r: number, color: string) => {
  pen.fillStyle = color;
  pen.beginPath();
  pen.arc(x, y, r, 0, PI * 2);
  pen.fill();
};
export function drawHeart(pen: Pen, r: number) {
  pen.beginPath();
  pen.moveTo(0, r);
  pen.bezierCurveTo(-r * 0.5, r * 0.55, -r * 1.2, r * 0.1, -r * 1.05, -r * 0.42);
  pen.bezierCurveTo(-r * 0.9, -r, -r * 0.2, -r * 1.02, 0, -r * 0.42);
  pen.bezierCurveTo(r * 0.2, -r * 1.02, r * 0.9, -r, r * 1.05, -r * 0.42);
  pen.bezierCurveTo(r * 1.2, r * 0.1, r * 0.5, r * 0.55, 0, r);
  pen.fill();
}
export function drawStar(pen: Pen, r: number, inner = 0.46) {
  pen.beginPath();
  for (let tip = 0; tip < 10; tip += 1) {
    const far = tip % 2 ? r * inner : r;
    pen.lineTo(sin((tip * PI) / 5) * far, -cos((tip * PI) / 5) * far);
  }
  pen.closePath();
  pen.fill();
}
export function drawFlower(pen: Pen, r: number, petals: string, middle: string, many = 5) {
  for (let i = 0; i < many; i += 1) {
    const turn = (i / many) * PI * 2;
    spot(pen, sin(turn) * r * 0.58, -cos(turn) * r * 0.58, r * 0.46, petals);
  }
  spot(pen, 0, 0, r * 0.3, middle);
}
const leaf = (pen: Pen, long: number, wide: number) => {
  pen.beginPath();
  pen.moveTo(0, 0);
  pen.quadraticCurveTo(wide, -long / 2, 0, -long);
  pen.quadraticCurveTo(-wide, -long / 2, 0, 0);
  pen.fill();
};
/** The same places every time. */
export const luck = (i: number, k = 1) => {
  const value = sin(i * 127.1 + k * 311.7) * 43758.5453;
  return value - Math.floor(value);
};
const words = (pen: Pen, all: readonly string[], size: number, colors: readonly string[]) =>
  all.forEach((word, i) => {
    const [x, y] = [(i % 3) * 85 + 42 + (Math.floor(i / 3) % 2) * 30, Math.floor(i / 3) * 85 + 42];
    over(pen, x, y, () => {
      pen.rotate((luck(i, 4) - 0.5) * 0.7);
      pen.fillStyle = colors[i % colors.length]!;
      pen.font = `800 ${size}px 'Geist Variable', Geist, system-ui, sans-serif`;
      pen.textAlign = 'center';
      pen.textBaseline = 'middle';
      pen.fillText(word, 0, 0);
    });
  });

type Print = (pen: Pen, a: string, b: string) => void;
export const PRINTS = {
  listras: (pen, _, b) => {
    pen.fillStyle = b;
    for (let i = 0; i < 4; i += 1) pen.fillRect(0, i * 64, TILE, 32);
  },
  marinheiro: (pen, _, b) => {
    pen.fillStyle = b;
    for (let i = 0; i < 4; i += 1) pen.fillRect(0, i * 64 + 10, TILE, 13);
  },
  risca: (pen, _, b) => {
    pen.fillStyle = b;
    for (let i = 0; i < 8; i += 1) pen.fillRect(i * 32 + 12, 0, 4, TILE);
  },
  bolinhas: (pen, _, b) => {
    for (let i = 0; i < 32; i += 1) {
      const row = Math.floor(i / 4);
      over(pen, (i % 4) * 64 + (row % 2) * 32, row * 32, () => spot(pen, 0, 0, 10, b));
    }
  },
  bolas: (pen, a, b) =>
    [b, tone(b, 0.35), tone(a, 0.4), b, tone(a, -0.3)].forEach((color, i) =>
      over(pen, luck(i, 2) * TILE, i * 51 + 20, () => spot(pen, 0, 0, 22 + luck(i, 3) * 20, color)),
    ),
  xadrez: (pen, a, b) => {
    for (const [from, wide, color, clear] of [
      [0, 74, b, 0.62],
      [100, 12, tone(a, 0.75), 0.75],
      [150, 40, tone(b, -0.45), 0.5],
      [222, 8, tone(b, 0.5), 0.8],
    ] as const) {
      pen.globalAlpha = clear;
      pen.fillStyle = color;
      pen.fillRect(from, 0, wide, TILE);
      pen.fillRect(0, from, TILE, wide);
    }
  },
  vichy: (pen, _, b) => {
    pen.fillStyle = b;
    pen.globalAlpha = 0.55;
    for (let i = 0; i < 4; i += 1) {
      pen.fillRect(i * 64, 0, 32, TILE);
      pen.fillRect(0, i * 64, TILE, 32);
    }
  },
  tabuleiro: (pen, _, b) => {
    pen.fillStyle = b;
    for (let i = 0; i < 16; i += 1)
      pen.fillRect((i % 4) * 64 + (Math.floor(i / 4) % 2) * 0, Math.floor(i / 4) * 64, 32, 32);
    for (let i = 0; i < 16; i += 1)
      pen.fillRect((i % 4) * 64 + 32, Math.floor(i / 4) * 64 + 32, 32, 32);
  },
  losangos: (pen, a, b) => {
    for (const [x, y] of [
      [64, 64],
      [192, 192],
      [192, 64],
      [64, 192],
    ] as const) {
      pen.fillStyle = x === y ? b : tone(b, 0.45);
      pen.beginPath();
      pen.moveTo(x, y - 64);
      pen.lineTo(x + 48, y);
      pen.lineTo(x, y + 64);
      pen.lineTo(x - 48, y);
      pen.fill();
    }
    pen.strokeStyle = tone(a, 0.7);
    pen.lineWidth = 3;
    pen.setLineDash([10, 7]);
    for (const way of [-1, 1])
      for (let i = -1; i < 3; i += 1) {
        pen.beginPath();
        pen.moveTo(i * 128 + 64, way < 0 ? TILE : 0);
        pen.lineTo(i * 128 + 64 + 96 * 2, way < 0 ? 0 : TILE);
        pen.moveTo(i * 128 + 64, way < 0 ? TILE : 0);
        pen.stroke();
      }
    pen.setLineDash([]);
  },
  ondas: (pen, _, b) => {
    for (let row = -1; row < 5; row += 1) {
      pen.strokeStyle = row % 2 ? b : tone(b, 0.4);
      pen.lineWidth = 15;
      pen.beginPath();
      for (let x = -8; x <= TILE + 8; x += 8)
        pen.lineTo(x, row * 64 + 32 + 15 * sin((x / 128) * PI * 2));
      pen.stroke();
    }
  },
  ziguezague: (pen, _, b) => {
    for (let row = -1; row < 5; row += 1) {
      pen.strokeStyle = row % 2 ? b : tone(b, 0.42);
      pen.lineWidth = 17;
      pen.lineJoin = 'miter';
      pen.beginPath();
      for (let i = -1; i <= 9; i += 1) pen.lineTo(i * 32, row * 64 + (i % 2 ? 48 : 16));
      pen.stroke();
    }
  },
  coracoes: (pen, _, b) => {
    for (let i = 0; i < 8; i += 1) {
      const row = Math.floor(i / 2);
      over(pen, (i % 2) * 128 + (row % 2) * 64 + 32, row * 64 + 32, () => {
        pen.rotate((row % 2 ? 1 : -1) * 0.18);
        pen.fillStyle = row % 2 ? tone(b, 0.35) : b;
        drawHeart(pen, 22);
      });
    }
  },
  estrelas: (pen, _, b) => {
    for (let i = 0; i < 10; i += 1)
      over(pen, luck(i, 5) * TILE, i * 25.6 + 12, () => {
        pen.rotate(luck(i, 6));
        pen.fillStyle = i % 3 ? b : tone(b, 0.5);
        drawStar(pen, 12 + luck(i, 7) * 15);
      });
  },
  floral: (pen, a, b) => {
    for (let i = 0; i < 7; i += 1)
      over(pen, luck(i, 8) * TILE, i * 36.5 + 14, () => {
        pen.rotate(i);
        pen.fillStyle = tone('#3f8f5a', i % 2 ? 0.15 : -0.1);
        leaf(pen, 40, 16);
        pen.rotate(2.2);
        leaf(pen, 34, 14);
        drawFlower(
          pen,
          20 + luck(i, 9) * 12,
          i % 2 ? b : tone(b, 0.45),
          lightOf(a) > 0.7 ? '#e8a11d' : '#ffd95e',
        );
      });
  },
  chita: (pen, _, b) => {
    // The large flowers of the cloth of the northeast.
    const big = [b, tone(b, 0.3), '#ffc928'];
    [
      [60, 66, 62],
      [190, 190, 66],
      [200, 58, 34],
      [58, 196, 36],
    ].forEach(([x, y, r], i) =>
      over(pen, x!, y!, () => {
        pen.rotate(i * 1.3);
        for (let j = 0; j < 4; j += 1) {
          pen.fillStyle = j % 2 ? '#1f8a4c' : '#36ad64';
          pen.rotate(PI / 2);
          leaf(pen, r! * 1.25, r! * 0.55);
        }
        drawFlower(pen, r!, tone(big[i % 3]!, -0.18), '#fff3c4', 6);
        pen.rotate(0.5);
        drawFlower(pen, r! * 0.7, big[i % 3]!, '#fff3c4', 6);
      }),
    );
  },
  folhagem: (pen, _, b) => {
    for (let i = 0; i < 9; i += 1)
      over(pen, luck(i, 10) * TILE, i * 28.4 + 10, () => {
        pen.rotate(luck(i, 11) * 6.3);
        pen.fillStyle = [b, tone(b, 0.32), tone(b, -0.28)][i % 3]!;
        for (let j = -3; j <= 3; j += 1) {
          pen.save();
          pen.rotate(j * 0.34);
          leaf(pen, 62 - Math.abs(j) * 7, 9);
          pen.restore();
        }
      });
  },
  camuflado: (pen, a, b) => {
    [b, tone(b, -0.45), tone(a, 0.28)].forEach((color, layer) => {
      pen.fillStyle = color;
      for (let i = 0; i < 6; i += 1)
        over(pen, luck(i, 12 + layer) * TILE, luck(i, 15 + layer) * TILE, () => {
          pen.beginPath();
          for (let j = 0; j <= 14; j += 1) {
            const turn = (j / 14) * PI * 2;
            const far = 26 + 18 * sin(turn * 2 + i * 2 + layer) + 9 * sin(turn * 3 + i);
            pen.lineTo(cos(turn) * far * 1.5, sin(turn) * far * 0.8);
          }
          pen.fill();
        });
    });
  },
  onca: (pen, _, b) => {
    for (let i = 0; i < 20; i += 1)
      over(
        pen,
        (i % 4) * 64 + (Math.floor(i / 4) % 2) * 32 + luck(i, 18) * 16,
        Math.floor(i / 4) * 51 + luck(i, 19) * 14,
        () => {
          pen.rotate(luck(i, 20) * 6.3);
          spot(pen, 0, 0, 13, tone(b, 0.32));
          pen.strokeStyle = b;
          pen.lineCap = 'round';
          pen.lineWidth = 9;
          for (let j = 0; j < 3; j += 1) {
            pen.beginPath();
            pen.arc(0, 0, 17, j * 2.1, j * 2.1 + 1.25);
            pen.stroke();
          }
        },
      );
  },
  zebra: (pen, _, b) => {
    pen.fillStyle = b;
    for (let row = -1; row < 5; row += 1) {
      const edge = (x: number, way: number) =>
        row * 56 +
        way * (9 + 7 * sin((x / TILE) * PI * 2 * 2 + row * 2)) +
        20 * sin((x / TILE) * PI * 2 + row * 1.1) +
        20;
      pen.beginPath();
      for (let x = 0; x <= TILE; x += 8) pen.lineTo(x, edge(x, -1));
      for (let x = TILE; x >= 0; x -= 8) pen.lineTo(x, edge(x, 1));
      pen.fill();
    }
  },
  raios: (pen, _, b) => {
    for (let i = 0; i < 8; i += 1) {
      const row = Math.floor(i / 2);
      over(pen, (i % 2) * 128 + (row % 2) * 64 + 32, row * 64 + 32, () => {
        pen.rotate(0.2);
        pen.scale(1.15, 1.15);
        pen.fillStyle = row % 2 ? tone(b, 0.4) : b;
        pen.beginPath();
        for (const [x, y] of [
          [6, -26],
          [-15, 4],
          [-2, 4],
          [-7, 26],
          [15, -6],
          [2, -6],
        ] as const)
          pen.lineTo(x, y);
        pen.fill();
      });
    }
  },
  contas: (pen, a, b) =>
    words(pen, ['7', '×', '+', 'π', '9', '=', '√', '3', '÷'], 52, [b, tone(b, 0.4), tone(a, 0.55)]),
  letras: (pen, a, b) =>
    words(pen, ['A', 'e', 'ç', 'M', '?', 'ã', '!', 'R', 'g'], 58, [b, tone(b, 0.4), tone(a, 0.55)]),
  notas: (pen, _, b) => {
    for (let i = 0; i < 8; i += 1) {
      const row = Math.floor(i / 2);
      over(pen, (i % 2) * 128 + (row % 2) * 64 + 34, row * 64 + 34, () => {
        pen.rotate(luck(i, 21) * 0.6 - 0.3);
        pen.fillStyle = row % 2 ? tone(b, 0.4) : b;
        pen.strokeStyle = pen.fillStyle;
        pen.lineWidth = 6;
        pen.beginPath();
        pen.ellipse(-14, 18, 11, 8, -0.4, 0, PI * 2);
        pen.ellipse(16, 12, 11, 8, -0.4, 0, PI * 2);
        pen.fill();
        pen.beginPath();
        pen.moveTo(-5, 16);
        pen.lineTo(-5, -20);
        pen.lineTo(25, -26);
        pen.lineTo(25, 10);
        pen.stroke();
        pen.fillRect(-7, -26, 34, 9);
      });
    }
  },
  circuito: (pen, _, b) => {
    pen.strokeStyle = b;
    pen.lineWidth = 5;
    pen.lineJoin = 'round';
    for (let i = 0; i < 6; i += 1) {
      const y = i * 43 + 12;
      const turn = 40 + luck(i, 22) * 110;
      over(pen, 0, y, () => {
        pen.beginPath();
        pen.moveTo(0, 0);
        pen.lineTo(turn, 0);
        pen.lineTo(turn + 22, i % 2 ? 22 : -22);
        pen.lineTo(TILE - 40, i % 2 ? 22 : -22);
        pen.stroke();
        spot(pen, TILE - 40, i % 2 ? 22 : -22, 9, b);
        spot(pen, turn * 0.4, 0, 7, tone(b, 0.45));
      });
    }
  },
  caderno: (pen, _, b) => {
    pen.fillStyle = tone(b, 0.25);
    for (let i = 0; i < 8; i += 1) pen.fillRect(0, i * 32 + 14, TILE, 3);
    pen.fillStyle = '#e2445c';
    pen.fillRect(34, 0, 4, TILE);
  },
  mosaico: (pen, a, b) => {
    for (let i = 0; i < 16; i += 1) {
      const [x, y] = [(i % 4) * 64, Math.floor(i / 4) * 64];
      pen.fillStyle = [b, tone(b, 0.45), tone(a, -0.22), tone(a, 0.45)][(i * 7 + (i >> 2)) % 4]!;
      pen.beginPath();
      pen.moveTo(x, y);
      pen.lineTo(x + 64, i % 3 ? y : y + 64);
      pen.lineTo(x, y + 64);
      pen.fill();
      pen.fillStyle = [tone(a, 0.3), b, tone(b, -0.3)][i % 3]!;
      pen.beginPath();
      pen.moveTo(x + 64, y + 64);
      pen.lineTo(x + 64, y + 16);
      pen.lineTo(x + 16, y + 64);
      pen.fill();
    }
  },
  bandeirolas: (pen, _, b) => {
    const colors = [b, tone(b, 0.5), '#ffc928', '#2fa66a', '#ff6f5e', '#4aa8ff'];
    for (let row = 0; row < 3; row += 1) {
      const y = row * 86 + 12;
      pen.fillStyle = 'rgb(255 255 255 / 0.75)';
      pen.fillRect(0, y - 2, TILE, 3);
      for (let i = 0; i < 5; i += 1) {
        const x = i * 51.2 + 7;
        pen.fillStyle = colors[(i + row * 2) % 6]!;
        pen.beginPath();
        for (const [dx, dy] of [
          [0, 0],
          [37, 0],
          [37, 52],
          [18.5, 36],
          [0, 52],
        ] as const)
          pen.lineTo(x + dx, y + dy);
        pen.fill();
      }
    }
  },
} as const satisfies Record<string, Print>;
export type PrintId = keyof typeof PRINTS;
export const isPrint = (id: string): id is PrintId => id in PRINTS;

/** The tile of a print, or only its colour. */
export function drawPrint(pen: Pen, id: string, [a, b]: Tints) {
  pen.save();
  pen.globalAlpha = 1;
  pen.fillStyle = a;
  pen.fillRect(0, 0, TILE, TILE);
  if (isPrint(id)) PRINTS[id](pen, a, b);
  pen.restore();
}
