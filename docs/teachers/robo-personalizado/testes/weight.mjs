// node testes/weight.mjs : triangles and build time of every ready look, and the heaviest pieces.
import './kit.mjs'; import { bundle } from './bundle.mjs'; await bundle('testes/entry.ts', 'testes/out/entry.mjs'); const M = await import('./out/entry.mjs');if (process.env.LIGHT) M.beLight(true);
const r = M.buildRobot(), body = M.bodyOf(r), clothes = M.dress(body); const tri = (o) => { let n = 0, d = 0; o.traverseVisible((m) => { if (!m.isMesh) return; const g = m.geometry; n += ((g.index ?? g.attributes.position).count / 3) * (m.isInstancedMesh ? m.count : 1); d++; }); return [Math.round(n / 1000), d]; };
console.log('school', tri(r.root), r.legs.map((l) => tri(l.foot)));
for (const l of M.READY_LOOKS) { const t = performance.now(); clothes.wear(M.readLook(M.keepLook(l.look))); const ms = performance.now() - t; const [k, d] = tri(r.root); console.log(l.id.padEnd(12), k + 'k', d + ' draws', ms.toFixed(0) + 'ms'); }
const heavy = []; const school = M.readLook(null);
for (const slot of M.SLOTS) for (const p of slot.pieces ?? []) { const look = structuredClone(school); if (!look.worn[slot.id]) continue; const w = M.pieceOf(slot.id, p.id); const kept = { worn: { [slot.id]: [p.id] } }; const was = tri(r.root); clothes.wear(school); const base = tri(r.root); const t = performance.now(); look.worn[slot.id] = [p.id, look.worn[slot.id][1], look.worn[slot.id][2], look.worn[slot.id][3]]; clothes.wear(look); const ms = performance.now() - t, now = tri(r.root); heavy.push([slot.id + ':' + p.id, now[0] - base[0], now[1] - base[1], Math.round(ms)]); }
const top = (k) => console.log(heavy.sort((x, y) => y[k] - x[k]).slice(0, 14).map((h) => h[0] + ' ' + h[k]).join(', ')); console.log(heavy.length); top(1); top(2); top(3);
process.exit();
