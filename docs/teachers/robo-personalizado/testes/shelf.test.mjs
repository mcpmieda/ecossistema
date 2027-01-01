// node testes/shelf.test.mjs : dressed little by little, with pieces that come back from the shelf, it ends as if it were dressed at once.
import './kit.mjs'; import assert from 'node:assert/strict'; import { bundle } from './bundle.mjs';
if (!process.env.READY) await bundle('testes/entry.ts', 'testes/out/entry.mjs');
const M = await import('./out/entry.mjs'); M.beLight(true);
const fresh = () => { const robot = M.buildRobot(); return { robot, clothes: M.dress(M.bodyOf(robot)) }; };
/** Everything that is seen of it: each piece of geometry, where it is and its paint. */
const seen = ({ robot }) => { const all = []; robot.root.updateMatrixWorld(true); robot.root.traverseVisible((one) => { if (!one.isMesh) return; const { color, roughness, metalness, side, map } = one.material; all.push([one.geometry.attributes.position.count, one.geometry.attributes.position.array.reduce((sum, n, i) => sum + n * (1 + (i % 7)), 0).toFixed(1), one.matrixWorld.elements.map((n) => n.toFixed(4)).join(), color?.getHexString(), roughness?.toFixed(3), metalness?.toFixed(3), side, !!map].join(' ')); }); return all.sort(); };
let seed = 11; const luck = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = (list) => list[Math.floor(luck() * list.length)];
const { robot, clothes } = fresh(); let look = M.SCHOOL_LOOK, most = 0, waits = 0; const kept = [];
for (let i = 0; i < 60; i += 1) {
  const how = luck();
  if (how < 0.2 && kept.length) look = pick(kept);
  else if (how < 0.35) look = pick(M.READY_LOOKS).look;
  else if (how < 0.45) look = M.shuffleLook(look, null, new Set());
  else { const slot = pick(M.SLOTS), piece = pick(slot.pieces), colors = M.PALETTE; look = { ...look, worn: { ...look.worn, [slot.id]: luck() < 0.5 ? M.wornOf(piece) : [look.worn[slot.id][0], look.worn[slot.id][1] && pick(colors), look.worn[slot.id][2] && pick(colors), look.worn[slot.id][3]] } }; look = M.readLook(M.keepLook(look)); }
  if (i % 2) look = { ...look, worn: { ...look.worn, costas: M.wornOf(M.slotOf('costas').pieces.find((p) => p.id === 'capa')) } };
  kept.push(look); clothes.wear(look, true); let steps = 0; const leaves = luck() < 0.25 ? 1 : Infinity; while (steps < leaves && clothes.work()) steps += 1; most = Math.max(most, steps); waits += steps;
  if (i % 6 !== 5) continue;
  while (clothes.work()); const other = fresh(); other.clothes.wear(look); assert.deepEqual(seen({ robot }), seen(other), `visual ${i}`);
}
const old = M.readLook({ worn: { costas: ['capa', '#b8140b', '#7e0d07', 'liso'] } }).worn.costas; assert.deepEqual(old, M.wornOf(M.slotOf('costas').pieces.find((p) => p.id === 'capa'))); assert.equal(M.readLook({ worn: { costas: ['capa', '#2f6fe0', '#7e0d07', 'liso'] } }).worn.costas[1], '#2f6fe0');
console.log('ok', { steps: waits, most }); process.exit();
