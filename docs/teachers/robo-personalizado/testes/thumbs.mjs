// node testes/thumbs.mjs <slot…> : the little pictures of the pieces, one file for each place.
import { studio, createCanvas, fs, errors } from './kit.mjs';
const M = await import('./out/entry.mjs'); const { T } = M; const CELL = 144, COLS = 6;
const out = 'para-o-portal/src/teachers/home/robot/studio/pecas/'; fs.mkdirSync(out, { recursive: true });
const V = { cabelo: [0.97, 0.56], barba: [0.93, 0.36], chapeu: [1.05, 0.5], oculos: [0.985, 0.34], brinco: [0.965, 0.3, -0.13], cilios: [0.985, 0.26], sobrancelha: [0.985, 0.26], sombra: [0.985, 0.26], bochecha: [0.965, 0.3], boca: [0.935, 0.2], cima: [0.57, 0.62], baixo: [0.27, 0.62], sapato: [0.09, 0.35], pescoco: [0.76, 0.36], costas: [0.62, 0.72], acabamento: [0.56, 0.46, -0.05], metal: [0.36, 0.56, 0.12], broche: [0.482, 0.11, 0.092], ready: [0.62, 1.42], antena: [1.18, 0.12] };
const TURN = { sapato: 0.62, brinco: 0.55, costas: 2.7, chapeu: 0.18, cabelo: 0.28, baixo: 0.12, broche: 0, pescoco: 0.12, metal: 0.4, acabamento: 0.5 };
const GHOST = { ...M.SCHOOL_LOOK, worn: { ...M.SCHOOL_LOOK.worn, pintura: ['liso', '#6b77dd', '#ffffff', 'liso'], painel: ['cor', '#dfe3ff', '#8f9af0', 'liso'], olho: ['redondo', '#4553d6', '', 'liso'], boca: ['luzes', '#aab4ff', '', 'liso'], tela: ['batimento', '#8f9af0', '', 'liso'] } };
let total = 0;
for (const what of process.argv.slice(2)) {
  const slot = M.SLOTS.find((s) => s.id === what), alone = ['mao', 'bicho', 'antena', 'broche'].includes(what), w = what === 'ready' ? 132 : CELL, h = what === 'ready' ? 176 : CELL, D = 2;
  const st = studio(T, M.RoomEnvironment, w, h, D), robot = M.buildRobot(); st.S.add(robot.root); const W = M.dress(M.bodyOf(robot));
  const list = what === 'ready' ? M.READY_LOOKS.map((r) => r.look) : slot.pieces.filter((p) => !M.isNone(p.id)).map((p) => ({ ...GHOST, worn: { ...GHOST.worn, ...(what === 'acabamento' && { pintura: ['liso', '#d32f3e', '#ffffff', 'liso'], olho: M.SCHOOL_LOOK.worn.olho, painel: M.SCHOOL_LOOK.worn.painel }), [what]: M.wornOf(p) } }));
  const sheet = createCanvas(w * COLS, h * Math.ceil(list.length / COLS)), x = sheet.getContext('2d'); x.imageSmoothingQuality = 'high'; const P = T.Vector3;
  for (const [i, look] of list.entries()) {
    W.wear(look); const p = { ...M.AT_REST, ...(W.holds ? M.HOLDING[W.holds] : {}) };
    robot.arms[0].reach(new P(p.lx, p.ly, p.lz), new P(p.lu, p.lv, p.lw), p.lo); robot.arms[1].reach(new P(p.rx, p.ry, p.rz), new P(p.ru, p.rv, p.rw), p.ro);
    M.drawEye(robot.eye.pen, 192, { x: 0, y: 0, pupil: 1, lids: what === 'sombra' ? 0.45 : 0.06, joy: 0 }, W.eye, 1); robot.eye.texture.needsUpdate = true; M.drawGlass(robot.screen.pen, 300, 105, W.screen.color); M.drawShow(robot.screen.pen, 300, 105, { ...W.screen, beat: 0.35 }); robot.screen.texture.needsUpdate = true;
    W.tick(0.6, 0, 0); robot.root.rotation.y = what === 'costas' && look.worn.costas[0] === 'capa' ? 0.3 : (TURN[what] ?? 0); robot.root.updateMatrixWorld(true); robot.emblem.visible = what === 'ready';
    const parts = W.partsOf(what);
    if (alone && parts.length) {
      const keep = new Set(); for (const q of parts) { q.traverse((o) => keep.add(o)); q.traverseAncestors((o) => keep.add(o)); }
      const hidden = []; robot.root.traverse((o) => { if (o.isMesh && !keep.has(o) && o.visible) { hidden.push(o); o.visible = false; } });
      const b = new T.Box3(); parts.forEach((q) => b.expandByObject(q)); const c = b.getCenter(new P()), s = b.getSize(new P()), far = 4.2, size = Math.max(s.x, s.y) * 1.16;
      st.cam.position.set(c.x, c.y + 0.3, c.z + far); st.cam.lookAt(c); st.cam.zoom = 2 * far * Math.tan(Math.PI / 18) / size; st.cam.updateProjectionMatrix();
      x.drawImage(st.take(), (i % COLS) * w, Math.floor(i / COLS) * h, w, h); hidden.forEach((o) => (o.visible = true));
    } else { st.aim(...(what === 'costas' && look.worn.costas[0] === 'baloes' ? [0.93, 0.8] : what === 'costas' && look.worn.costas[0] === 'capa' ? [0.52, 1.16] : V[what])); x.drawImage(st.take(), (i % COLS) * w, Math.floor(i / COLS) * h, w, h); }
  }
  const data = sheet.toBuffer('image/webp', 82); total += data.length; fs.writeFileSync(`${out}${what === 'ready' ? 'prontos' : what}.webp`, data); if (process.env.LOOK) { const c = createCanvas(sheet.width, sheet.height), y = c.getContext('2d'); y.fillStyle = '#232a80'; y.fillRect(0, 0, 9999, 9999); y.drawImage(sheet, 0, 0); fs.writeFileSync(`testes/out/t-${what}.png`, c.toBuffer('image/png')); }
  console.log(what, list.length, (data.length / 1024).toFixed(0) + ' KB', [...new Set(errors)].slice(0, 3));
}
process.exit();
