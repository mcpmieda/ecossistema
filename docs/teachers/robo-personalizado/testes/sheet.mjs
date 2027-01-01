// node testes/sheet.mjs <slot|ready|look ids…> out.png [turn] : every piece of a place, on the robot.
import { bundle } from './bundle.mjs'; import { studio, createCanvas, loadImage, fs, errors } from './kit.mjs';
if (!process.env.READY) await bundle('testes/entry.ts', 'testes/out/entry.mjs');
const M = await import('./out/entry.mjs'); if (process.env.LIGHT) M.beLight(true); const { T } = M;
const [, , what, out, turn = '0', only = '', focus = ''] = process.argv;
const VIEWS = { all: [0.6, 1.5], head: [1.0, 0.86], face: [0.96, 0.5], body: [0.52, 1.06], feet: [0.17, 0.6], back: [0.6, 1.5], pet: [0.42, 1.05, 0.14] };
const slot = M.SLOTS.find((s) => s.id === what), tab = slot && M.tabOf(what);
const f = focus || (what === 'ready' || what === 'dates' ? 'all' : what === 'costas' ? 'all' : what === 'mao' || what === 'pescoco' || what === 'broche' ? 'body' : tab.look), wide0 = f === 'all' || f === 'body' || f === 'pet' ? 190 : 210, high0 = f === 'all' ? 250 : f === 'body' ? 220 : 190;
const Z = +(process.env.Z ?? 1), wide = wide0 * Z, high = high0 * Z; const st = studio(T, M.RoomEnvironment, wide, high);
const robot = M.buildRobot(), logo = await loadImage('pagina/escudo.webp'); robot.emblem.material.map.image.getContext('2d').drawImage(logo, 0, 0, 256, 256); robot.emblem.material.map.needsUpdate = true; st.S.add(robot.root);
const t0 = performance.now(), W = M.dress(M.bodyOf(robot)), V = T.Vector3; console.log('open', (performance.now() - t0) | 0);
const rows = what === 'dates' ? M.DATES.flatMap((d) => d.worn.map((_, i) => [d.name, M.lookOn(M.SCHOOL_LOOK, d, i)])) : what === 'ready' ? M.READY_LOOKS.map((r) => [r.name, r.look]) : slot.pieces.map((p) => { const base = M.SCHOOL_LOOK; return [p.name, { ...base, name: 'Robo', worn: { ...base.worn, [what]: M.wornOf(p, 'liso') } }]; });
const list = only ? rows.filter(([n], i) => only.split(',').includes(String(i))) : rows, cols = Math.min(list.length, f === 'all' ? 6 : 6), sheet = createCanvas(wide * cols * 1.5, (high + 18) * 1.5 * Math.ceil(list.length / cols)), x = sheet.getContext('2d'); x.scale(1.5, 1.5); x.fillStyle = '#2b3192'; x.fillRect(0, 0, 9999, 9999); let slow = [];
for (const [i, [name, look]] of list.entries()) {
  const t = performance.now(); W.wear(look); const ms = performance.now() - t; if (ms > 60) slow.push(name + ' ' + (ms | 0));
  const p = { ...M.AT_REST, ...(W.holds ? M.HOLDING[W.holds] : {}) }; robot.arms[0].reach(new V(p.lx, p.ly, p.lz), new V(p.lu, p.lv, p.lw), p.lo); robot.arms[1].reach(new V(p.rx, p.ry, p.rz), new V(p.ru, p.rv, p.rw), p.ro);
  M.drawEye(robot.eye.pen, 192, { x: 0, y: 0, pupil: 1, lids: 0.06, joy: 0 }, W.eye, 1); robot.eye.texture.needsUpdate = true; M.drawGlass(robot.screen.pen, 300, 105, W.screen.color); M.drawShow(robot.screen.pen, 300, 105, { ...W.screen, beat: 0.35 }); robot.screen.texture.needsUpdate = true;
  W.tick(0.6, 0, 0); robot.root.rotation.y = +turn; st.aim(...VIEWS[f]); const im = st.take(), X = (i % cols) * wide, Y = Math.floor(i / cols) * (high + 18); x.drawImage(im, X, Y, wide, high); x.fillStyle = '#fff'; x.font = '12px sans-serif'; x.fillText(name, X + 6, Y + high + 11);
}
fs.writeFileSync(out, sheet.toBuffer('image/png')); console.log(what, 'tri', st.R.info.render.triangles, 'slow', slow.join(', '), 'err', [...new Set(errors)].slice(0, 5)); process.exit();
