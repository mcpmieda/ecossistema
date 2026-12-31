// node testes/cape.mjs out.png [look] [a,b] [seconds] : the cape from the front, from near, from the side and from behind.
import { studio, createCanvas, fs, errors } from './kit.mjs'; import * as T from 'three'; import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
if (!process.env.READY) { const { bundle } = await import('./bundle.mjs'); await bundle('testes/entry.ts', 'testes/out/entry.mjs'); } const M = await import('./out/entry.mjs'); if (process.env.LIGHT) M.beLight(true);
const [, , out, look = '-', colors = '', seconds = '0.6'] = process.argv; const three = await import('three');
const w = 330, h = 430, s = studio(three, RoomEnvironment, w, h, 1.5), robot = M.buildRobot(), clothes = M.dress(M.bodyOf(robot)); s.S.add(robot.root); await new Promise((r) => setTimeout(r, 30));
robot.arms.forEach((arm, i) => { const l = i ? 1 : -1; arm.reach(new three.Vector3(l * 0.262, -0.01, 0.045), new three.Vector3(l * 0.05, -1, 0.22), 0); });
const base = structuredClone(look === '-' ? M.SCHOOL_LOOK : M.readLook(M.keepLook(M.READY_LOOKS.find((r) => r.id === look).look))); const cape = [...M.wornOf(M.slotOf('costas').pieces.find((p) => p.id === 'capa'))]; colors.split(',').forEach((c, i) => { if (c) cape[i + 1] = c; }); if (process.env.HAIR) base.worn.cabelo = M.wornOf(M.slotOf('cabelo').pieces.find((p) => p.id === process.env.HAIR)); if (process.env.TOP) base.worn.cima = M.wornOf(M.slotOf('cima').pieces.find((p) => p.id === process.env.TOP)); base.worn.costas = cape; clothes.wear(base);
for (let t = 0; t <= +seconds; t += 0.05) clothes.tick?.(t, 0.05);
if (process.env.UP) { robot.arms[1].reach(new three.Vector3(0.36, 0.52, 0.08), new three.Vector3(0.25, 1, 0.1), 0.3); robot.arms[0].reach(new three.Vector3(-0.1, 0.18, 0.24), new three.Vector3(1, 0.3, 0.3), 0.3); }
const views = [['frente', 0, 0.62, 1.42], ['perto', -0.35, 0.72, 0.7], ['lado', 1.35, 0.62, 1.42], ['costas', 2.75, 0.62, 1.42]], sheet = createCanvas(w * 4 * 1.5, h * 1.5), x = sheet.getContext('2d'); x.fillStyle = '#4148b4'; x.fillRect(0, 0, 9999, 9999);
for (const [i, [name, turn, middle, tall]] of views.entries()) { robot.root.rotation.y = turn; s.aim(middle, tall); x.drawImage(s.take(), i * w * 1.5, 0); }
fs.writeFileSync(out, sheet.toBuffer('image/png')); console.log(s.R.info.render, errors.slice(0, 3)); process.exit();
