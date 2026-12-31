/* The places the robot can be in, drawn as vectors: a few hundred letters each, and none is a file. */

const { cos, PI, round, sin } = Math;
const many = (count: number, draw: (i: number) => string) => Array.from({ length: count }, (_, i) => draw(i)).join('');
/** Always the same luck, so that a place never changes. */
const luck = (i: number, k = 1) => {
  const value = sin(i * 127.1 + k * 311.7) * 43758.5453;
  return value - Math.floor(value);
};
const n = (value: number) => String(round(value * 10) / 10);
const box = (x: number, y: number, w: number, h: number, fill: string, more = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${more}/>`;
const dot = (x: number, y: number, r: number, fill: string, more = '') =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${more}/>`;
const path = (d: string, fill: string, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d: string, color: string, wide: number, more = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const fade = (id: string, from: string, to: string, middle = '') =>
  `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${from}"/>${middle && `<stop offset=".5" stop-color="${middle}"/>`}<stop offset="1" stop-color="${to}"/></linearGradient>`;
const light = (id: string, color: string, much = 0.8) =>
  `<radialGradient id="${id}"><stop stop-color="${color}" stop-opacity="${much}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;

type Scene = {
  /** Its top and its light, of what the robot stands on. */
  floor: readonly [top: string, light: string];
  draw: (id: string) => string;
};
/* Drawn on 800 × 800; the middle is always in sight, whatever the shape of the place. */
export const SCENES: Record<string, Scene> = {
  portal: {
    floor: ['#2d3290', '#8f9af0'],
    draw: (id) =>
      `<defs>${fade(`${id}a`, '#20277f', '#3a42b4')}${light(`${id}b`, '#7d88ff', 0.6)}</defs>${box(0, 0, 800, 800, `url(#${id}a)`)}${dot(400, 370, 300, '#4148b4')}${dot(400, 370, 236, '#5159cc')}${dot(400, 330, 420, `url(#${id}b)`)}${many(26, (i) => dot(luck(i) * 800, luck(i, 2) * 620, 1.6 + luck(i, 3) * 3.4, '#fff', `opacity="${n(0.12 + luck(i, 4) * 0.4)}"`))}${box(0, 640, 800, 160, '#232879')}`,
  },
  lousa: {
    floor: ['#8a5a34', '#ffe1ab'],
    draw: (id) =>
      `<defs>${fade(`${id}a`, '#1f5a48', '#174536')}${light(`${id}b`, '#d8fff0', 0.22)}</defs>${box(0, 0, 800, 800, '#e9ddc6')}${box(36, 60, 728, 480, '#9a6a3f', 'rx="16"')}${box(56, 80, 688, 440, `url(#${id}a)`, 'rx="6"')}${dot(260, 220, 260, `url(#${id}b)`)}<g fill="#f4fbf6" font-family="Geist Variable,Geist,system-ui,sans-serif" font-weight="600" opacity=".88"><text x="92" y="156" font-size="44">a² + b² = c²</text><text x="560" y="150" font-size="60">π</text><text x="100" y="452" font-size="38">x = 7</text><text x="600" y="462" font-size="40">H₂O</text></g>${line('M630 220l58 104h-116z', '#ffe27a', 5)}${line('M116 250c34-40 60 40 94 0s60 40 94 0', '#9fdcff', 5)}${line('M612 116l12 26 28 3-21 19 6 28-25-14-25 14 6-28-21-19 28-3z', '#ffb3c9', 4, 'transform="translate(40 222)"')}${dot(160, 350, 34, 'none', 'stroke="#ffb3c9" stroke-width="5"')}${box(56, 524, 688, 14, '#c98f58', 'rx="6"')}${box(180, 514, 46, 10, '#fff', 'rx="5"')}${box(240, 514, 34, 10, '#ffd84a', 'rx="5"')}${box(560, 508, 78, 18, '#3b4256', 'rx="5"')}${box(0, 640, 800, 160, '#b98a5a')}${box(0, 640, 800, 10, '#a37546')}`,
  },
  biblioteca: {
    floor: ['#6b3f22', '#ffcf7a'],
    draw: (id) => {
      const colors = ['#b8140b', '#2d3290', '#0f8f7f', '#e2a23a', '#7b3fd0', '#d9a679', '#27604a', '#ee6a26', '#4b4f8c'];
      const shelf = (y: number, row: number) => {
        let x = 34;
        let books = '';
        for (let i = 0; x < 752; i += 1) {
          const wide = 15 + luck(i, row + 5) * 17;
          const tall = 84 + luck(i, row + 9) * 42;
          if (luck(i, row + 20) > 0.93) {
            x += 34;
            continue;
          }
          books += `${box(x, y - tall, wide, tall, colors[Math.floor(luck(i, row + 2) * colors.length)]!, 'rx="2.5"')}${box(x + 3, y - tall + 14, wide - 6, 4, '#f3d9a0', 'opacity=".75"')}`;
          x += wide + 2.5;
        }
        return `${box(24, y - 142, 752, 142, '#3a2214')}${books}${box(16, y, 768, 16, '#8a5430')}`;
      };
      return `<defs>${light(`${id}b`, '#ffd58a', 0.42)}</defs>${box(0, 0, 800, 800, '#5b3620')}${shelf(170, 1)}${shelf(328, 2)}${shelf(486, 3)}${shelf(640, 4)}${dot(400, 300, 480, `url(#${id}b)`)}${box(0, 652, 800, 148, '#7a4a2a')}`;
    },
  },
  quadra: {
    floor: ['#c8682e', '#ffffff'],
    draw: (id) =>
      `<defs>${fade(`${id}a`, '#0f2450', '#28589c')}${light(`${id}b`, '#fff', 0.75)}</defs>${box(0, 0, 800, 800, `url(#${id}a)`)}${many(3, (row) => many(34, (i) => dot(12 + i * 24 + (row % 2) * 12, 416 + row * 30, 11, ['#f3b93b', '#e0384a', '#fff', '#4fb4ff', '#27a567'][Math.floor(luck(i, row + 3) * 5)]!, 'opacity=".55"')))}${[90, 710].map((x) => `${dot(x, 90, 130, `url(#${id}b)`)}${box(x - 46, 66, 92, 44, '#dfe7ff', 'rx="6"')}`).join('')}${box(248, 96, 304, 190, '#f7f9ff', 'rx="10"')}${box(248, 96, 304, 190, 'none', 'rx="10" stroke="#d32f3e" stroke-width="10"')}${box(344, 176, 112, 82, 'none', 'stroke="#d32f3e" stroke-width="7"')}<ellipse cx="400" cy="292" rx="58" ry="12" fill="none" stroke="#ee6a26" stroke-width="9"/>${line('M346 298l20 66 34-60 34 60 20-66M366 364h68', '#fff', 3.5)}${box(0, 500, 800, 300, '#d9803e')}${line('M0 560H800M400 500V800', '#fff', 7)}<ellipse cx="400" cy="690" rx="250" ry="74" fill="none" stroke="#fff" stroke-width="7"/>`,
  },
  laboratorio: {
    floor: ['#dfe7f5', '#33d6a6'],
    draw: (id) => {
      const flask = (x: number, y: number, color: string, big = 1) =>
        `<g transform="translate(${x} ${y}) scale(${big})">${path('M-13-92h26v34L46 8q6 14-9 14H-37q-15 0-9-14L-13-58z', '#fff', 'opacity=".35"')}${path('M-30-20h60L46 8q6 14-9 14H-37q-15 0-9-14z', color)}${dot(-10, -4, 5, '#fff', 'opacity=".7"')}${dot(12, 6, 7, '#fff', 'opacity=".55"')}${box(-18, -98, 36, 9, '#fff', 'rx="4" opacity=".8"')}</g>`;
      const tube = (x: number, y: number, color: string) =>
        `${box(x, y - 84, 22, 84, '#fff', 'rx="11" opacity=".4"')}${box(x, y - 48, 22, 48, color, 'rx="11"')}`;
      return `<defs>${fade(`${id}a`, '#103a5e', '#1b6d86')}${light(`${id}b`, '#7dffd9', 0.4)}</defs>${box(0, 0, 800, 800, `url(#${id}a)`)}${dot(400, 330, 420, `url(#${id}b)`)}${box(40, 210, 260, 14, '#e8f3ff')}${box(500, 210, 260, 14, '#e8f3ff')}${box(40, 420, 220, 14, '#e8f3ff')}${box(540, 420, 220, 14, '#e8f3ff')}${flask(100, 186, '#ff6fa5')}${flask(206, 186, '#8ccf4d', 0.8)}${tube(540, 208, '#ffd43b')}${tube(576, 208, '#4fb4ff')}${tube(612, 208, '#e0384a')}${flask(700, 186, '#b79bff')}${flask(120, 396, '#4fb4ff', 1.1)}${tube(196, 418, '#8ccf4d')}${flask(660, 396, '#ff9b2e', 1.15)}${many(16, (i) => dot(80 + luck(i) * 640, 60 + luck(i, 2) * 500, 4 + luck(i, 3) * 9, '#bff7ff', 'opacity=".22"'))}${box(0, 640, 800, 160, '#c5d5ea')}`;
    },
  },
  palco: {
    floor: ['#7a3d1e', '#ffe14a'],
    draw: (id) =>
      `<defs>${fade(`${id}a`, '#2a0a2e', '#5d1550')}${fade(`${id}c`, '#e0263a', '#8d0c1e')}${light(`${id}b`, '#fff3c0', 0.6)}</defs>${box(0, 0, 800, 800, `url(#${id}a)`)}${path('M210-20L70 660h300z', '#fff3c0', 'opacity=".17"')}${path('M590-20L430 660h300z', '#ffd0f0', 'opacity=".17"')}${path('M400-20L240 660h320z', '#fff', 'opacity=".12"')}${dot(400, 360, 320, `url(#${id}b)`)}${[0, 1, 2].map((i) => `${path(`M${i * 52 - 6} 0h54q-4 330-${18 + i * 14} 660h-${36 - i * 2}z`, i % 2 ? '#a81228' : `url(#${id}c)`)}${path(`M${806 - i * 52} 0h-54q4 330 ${18 + i * 14} 660h${36 - i * 2}z`, i % 2 ? '#a81228' : `url(#${id}c)`)}`).join('')}${many(8, (i) => path(`M${i * 100} 0h100v44q-50 56-100 0z`, i % 2 ? '#b8162c' : '#d5203a'))}${box(0, 0, 800, 14, '#f3b93b')}${box(0, 640, 800, 160, '#5a2b16')}${many(12, (i) => box(i * 68, 640, 3, 160, '#45200f'))}`,
  },
  'por-do-sol': {
    floor: ['#8c4a2c', '#ffd27a'],
    draw: (id) =>
      `<defs>${fade(`${id}a`, '#4a2a86', '#ffb35c', '#f0637a')}${light(`${id}b`, '#fff2b0', 0.8)}</defs>${box(0, 0, 800, 800, `url(#${id}a)`)}${dot(400, 440, 330, `url(#${id}b)`)}${dot(400, 440, 118, '#ffe9a3')}${path('M0 520q120-90 250-40t260-30 290 50v300H0z', '#7a2f5e', 'opacity=".8"')}${path('M0 580q180-70 380-26t420-16v262H0z', '#4c1f45')}<g fill="#2d1230">${box(96, 380, 26, 220, '#2d1230', 'rx="13"')}${path('M96 500H70q-18 0-18-18v-44h18v36h26zM122 470h26q18 0 18-18v-62h-18v54h-26z', '#2d1230')}${box(676, 420, 24, 180, '#2d1230', 'rx="12"')}${path('M676 530h-22q-16 0-16-16v-36h16v30h22zM700 510h24q16 0 16-16v-54h-16v46h-24z', '#2d1230')}</g>${line('M210 210q14-14 28 0 14-14 28 0M300 160q11-11 22 0 11-11 22 0M560 220q12-12 24 0 12-12 24 0', '#3a1748', 5)}${box(0, 640, 800, 160, '#3a1836')}`,
  },
  noite: {
    floor: ['#23306e', '#b9c8ff'],
    draw: (id) =>
      `<defs>${fade(`${id}a`, '#070a2a', '#28348c')}${light(`${id}b`, '#dfe6ff', 0.45)}</defs>${box(0, 0, 800, 800, `url(#${id}a)`)}${many(90, (i) => dot(luck(i) * 800, luck(i, 2) * 560, 0.8 + luck(i, 3) * 2.4, '#fff', `opacity="${n(0.3 + luck(i, 4) * 0.7)}"`))}${dot(610, 170, 170, `url(#${id}b)`)}${dot(610, 170, 66, '#f7f1d5')}${dot(588, 152, 13, '#e2d9b2')}${dot(630, 190, 18, '#e2d9b2')}${dot(622, 142, 8, '#e2d9b2')}${line('M120 90l92 46', '#fff', 3, 'opacity=".8"')}${dot(210, 380, 40, '#ee8a4a')}<ellipse cx="210" cy="380" rx="72" ry="14" fill="none" stroke="#ffd9a0" stroke-width="7" transform="rotate(-18 210 380)"/>${path('M0 590q160-110 330-30t470-50v290H0z', '#18205c')}${box(0, 640, 800, 160, '#10164a')}`,
  },
  praia: {
    floor: ['#ecc98a', '#ffffff'],
    draw: (id) =>
      `<defs>${fade(`${id}a`, '#3aa9f2', '#c9f1ff')}${fade(`${id}c`, '#0f8fc2', '#3fd3d0')}</defs>${box(0, 0, 800, 800, `url(#${id}a)`)}${dot(640, 120, 62, '#fff3a6')}${dot(640, 120, 92, '#fff3a6', 'opacity=".35"')}${[[120, 120, 1], [360, 80, 0.7]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".92"><ellipse rx="78" ry="26"/><ellipse cx="-24" cy="-20" rx="36" ry="30"/><ellipse cx="22" cy="-26" rx="44" ry="36"/></g>`).join('')}${box(0, 420, 800, 170, `url(#${id}c)`)}${line('M40 470q20-12 40 0t40 0M520 455q20-12 40 0t40 0M300 500q20-12 40 0t40 0M640 520q20-12 40 0t40 0', '#fff', 5, 'opacity=".7"')}${path('M430 420l70-120v120zM420 432h110l-18 22h-74z', '#fff')}${path('M0 560q200-34 400 0t400-6v246H0z', '#f7dda4')}${path('M96 640q-6-180 44-330l18 6q-40 150-26 324z', '#9a6637')}<g fill="#1f9a58">${path('M150 312q-90-46-140 18 70-26 134 4zM150 312q-60-86-138-50 78 0 130 58zM152 310q10-98 100-96-74 28-88 100zM152 312q86-52 146 6-72-20-140 10z', '#1f9a58')}</g>${dot(142, 324, 11, '#6b4226')}${dot(162, 326, 11, '#6b4226')}${box(0, 640, 800, 160, '#efcf92')}`,
  },
  jardim: {
    floor: ['#5fae4b', '#ffffff'],
    draw: (id) => {
      const flower = (x: number, y: number, color: string, s: number) =>
        `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})">${line('M0 0v46', '#2c8a3f', 6)}${many(6, (i) => dot(sin((i * PI) / 3) * 14, cos((i * PI) / 3) * 14, 10, color))}${dot(0, 0, 9, '#ffd43b')}</g>`;
      return `<defs>${fade(`${id}a`, '#7cc9ff', '#e8f8ff')}</defs>${box(0, 0, 800, 800, `url(#${id}a)`)}${dot(660, 110, 54, '#fff1a0')}<g fill="#fff" opacity=".9"><ellipse cx="200" cy="120" rx="80" ry="24"/><ellipse cx="180" cy="100" rx="40" ry="30"/><ellipse cx="228" cy="96" rx="44" ry="34"/></g>${path('M0 440q190-130 400-40t400-50v450H0z', '#a5dc86')}${path('M0 520q240-90 460-20t340-30v330H0z', '#79c462')}${box(664, 330, 26, 190, '#8a5a34', 'rx="8"')}${dot(676, 290, 92, '#3f9e55')}${dot(616, 322, 56, '#4bb163')}${dot(738, 322, 56, '#36904b')}${[[650, 270], [706, 250], [620, 330], [740, 330], [684, 320]].map(([x, y]) => dot(x!, y!, 9, '#e0384a')).join('')}${many(13, (i) => flower(24 + i * 63 + luck(i) * 20, 552 + luck(i, 2) * 44, ['#ff6f9f', '#ffffff', '#ff9b2e', '#b79bff', '#e0384a'][i % 5]!, 0.7 + luck(i, 3) * 0.4))}${box(0, 640, 800, 160, '#5aa848')}`;
    },
  },
  festa: {
    floor: ['#6a2fb8', '#ffe14a'],
    draw: (id) => {
      const colors = ['#e0384a', '#ffd43b', '#19b5c4', '#ff6f9f', '#8ccf4d', '#ffffff'];
      const flags = (y: number, deep: number, k: number) =>
        `${line(`M-20 ${y}Q400 ${y + deep * 2} 820 ${y}`, '#fff', 3, 'opacity=".7"')}${many(16, (i) => {
          const x = 14 + i * 50;
          const s = x / 800;
          const top = y + 4 * deep * s * (1 - s);
          return path(`M${n(x)} ${n(top)}h38v48l-19-15-19 15z`, colors[(i + k) % 6]!);
        })}`;
      const balloon = (x: number, y: number, color: string) =>
        `${line(`M${x} ${y + 52}q-14 60 4 130`, '#fff', 2.5, 'opacity=".6"')}<ellipse cx="${x}" cy="${y}" rx="42" ry="52" fill="${color}"/><ellipse cx="${x - 14}" cy="${y - 20}" rx="9" ry="14" fill="#fff" opacity=".5"/>`;
      return `<defs>${fade(`${id}a`, '#3b1a86', '#a43aa8')}${light(`${id}b`, '#ffd3f4', 0.5)}</defs>${box(0, 0, 800, 800, `url(#${id}a)`)}${dot(400, 360, 400, `url(#${id}b)`)}${balloon(92, 330, '#e0384a')}${balloon(170, 290, '#ffd43b')}${balloon(640, 290, '#19b5c4')}${balloon(716, 336, '#ff6f9f')}${flags(40, 60, 0)}${flags(120, 74, 3)}${many(46, (i) => `<rect x="${n(luck(i) * 800)}" y="${n(luck(i, 2) * 600)}" width="9" height="15" rx="2" fill="${colors[i % 6]}" transform="rotate(${n(luck(i, 3) * 180)} ${n(luck(i) * 800)} ${n(luck(i, 2) * 600)})" opacity=".85"/>`)}${box(0, 640, 800, 160, '#4d1f94')}`;
    },
  },
  neon: {
    floor: ['#17123c', '#19d3ff'],
    draw: (id) =>
      `<defs>${fade(`${id}a`, '#0b0726', '#3a0f5c')}${fade(`${id}c`, '#ffe14a', '#ff3d9a')}</defs>${box(0, 0, 800, 800, `url(#${id}a)`)}${dot(400, 380, 190, `url(#${id}c)`)}${many(6, (i) => box(200, 400 + i * 28, 400, 5 + i * 3, '#1c0a40'))}${path('M0 560l110-150 90 90 110-170 100 160 90-110 120 140 90-70 90 110v240H0z', '#150a38', 'opacity=".92"')}${line('M0 560l110-150 90 90 110-170 100 160 90-110 120 140 90-70 90 110', '#ff3d9a', 4)}${box(0, 570, 800, 230, '#0d0730')}${many(17, (i) => line(`M400 570L${-1000 + i * 175} 800`, '#19d3ff', 2.5, 'opacity=".75"'))}${[576, 592, 616, 652, 706].map((y) => line(`M0 ${y}H800`, '#19d3ff', 2.5, 'opacity=".75"')).join('')}`,
  },
};
let drawn = 0;
/** A place, as a picture that fills whatever it is put in. */
export function sceneSvg(id: string) {
  const scene = SCENES[id] ?? SCENES.portal!;
  // Each drawing has shades of its own, even with two of the same place on the page.
  drawn += 1;
  return `<svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${scene.draw(`rs${drawn}`)}</svg>`;
}
