// node testes/moves.mjs out.png view look id[@seconds]… : the page's own files, moving. view: grande | site | mini
import { studio, createCanvas, loadImage, errors, fs } from './kit.mjs'; import path from 'node:path';
globalThis.createImageBitmap = async (b) => (b instanceof Blob ? loadImage(Buffer.from(await b.arrayBuffer())) : createCanvas(1, 1));
globalThis.document ??= { createElement: () => createCanvas(8, 8) };
const L = path.resolve('pagina') + '/', T = await import(L + 'lib/three.module.min.js'), { oficina, montaRobo, OLHO_EM } = await import(L + 'robo.js'), { criaCena, QUIETO } = await import(L + 'cena.js');
const { RoomEnvironment } = await import(path.resolve('pagina-fonte/RoomEnvironment.js')).catch(() => ({}));
const { DIA } = await import(L + 'dia.js'), { DATAS } = await import(L + 'datas.js'), { PORTAL } = await import(L + 'portal.js'), { readLook } = await import(L + 'robo/corpo.js'), { READY_LOOKS, keepLook } = await import('./out/entry.mjs');
const [, , out, view, look, ...ids] = process.argv, w = view === 'site' ? 200 : view === 'mini' ? 66 : 250, h = view === 'site' ? 212 : view === 'mini' ? 72 : 300;
const dense = view === 'mini' ? 2 : 1.6; const RE = RoomEnvironment ?? class extends T.Scene {}; const { R, S, cam, take } = studio(T, RE, w, h, view === 'mini' ? 4 : dense);
R.clippingPlanes = [new T.Plane(new T.Vector3(0, 1, 0), 0)];
const O = oficina(T, (a, b) => createCanvas(a, b)), robo = montaRobo(O); S.add(robo.palco); await new Promise((r) => setTimeout(r, 60)); const cena = criaCena(O, robo);
if (look !== '-') cena.roupas.wear(readLook(keepLook(READY_LOOKS.find((r) => r.id === look).look)));
const all = [QUIETO, ...DIA, ...DATAS, ...PORTAL], list = ids[0] === 'dia' ? DIA.map((m) => m.id) : ids[0] === 'datas' ? DATAS.map((m) => m.id) : ids[0] === 'portal' ? PORTAL.map((m) => m.id) : ids;
const cols = Math.min(list.length, view === 'site' ? 8 : 7), sheet = createCanvas(cols * w * dense, Math.ceil(list.length / cols) * h * dense), x = sheet.getContext('2d'); x.scale(dense, dense); x.font = '11px sans-serif'; let ms = 0, most = 0; const mix = (a, b, k) => a + (b - a) * k, ta = Math.tan(Math.PI / 18);
for (const [i, q] of list.entries()) {
  const [id, at] = q.split('@'), m = all.find((k) => k.id === id); if (!m) throw Error(id); const a = w / h;
  if (view === 'site') { const n = m.perto ?? 1, H = n <= 1 ? mix(0.4, 0.86, n) : mix(0.86, 1.5, n - 1), b = n <= 1 ? mix(OLHO_EM - 0.2, OLHO_EM - 0.56, n) : mix(OLHO_EM - 0.56, -0.05, n - 1); cam.position.set(0.16, b + H / 2 + 0.16, 2.5); cam.lookAt(0, b + H / 2, 0); cam.zoom = 5 * ta / H; cena.meia = H * a / 2; }
  else { const H = Math.max(1.62, 1.26 / a), b = -0.12, D = H / (2 * ta); cam.zoom = 1; cam.position.set(0, b + H / 2 + 0.32, D); cam.lookAt(0, b + H / 2, 0); cena.meia = H * a / 2; }
  cam.updateProjectionMatrix(); cena.para(m, at ? +at : undefined); await new Promise((r) => setTimeout(r)); const t0 = performance.now(), im = take(); ms += performance.now() - t0; most = Math.max(most, R.info.render.triangles);
  const X = (i % cols) * w, Y = Math.floor(i / cols) * h, [k0, k1, k2] = cena.estado.cor; if (view !== 'mini') { x.fillStyle = view === 'site' ? '#141854' : k0; x.fillRect(X, Y, w, h); if (view !== 'site') { x.fillStyle = k1; x.beginPath(); x.arc(X + w / 2, Y + h * 0.48, h * 0.37, 0, 7); x.fill(); x.fillStyle = k2; x.fillRect(X, Y + h * 0.86, w, h * 0.14); } }
  x.drawImage(im, X, Y, w, h); if (view !== 'mini') { x.fillStyle = '#fff'; x.fillText(q, X + 5, Y + 12); }
}
fs.writeFileSync(out, out.endsWith('.webp') ? sheet.toBuffer('image/webp', 90) : sheet.toBuffer('image/png')); console.log('ms', (ms / list.length).toFixed(0), 'tri', most, 'errors', [...new Set(errors)].slice(0, 4)); process.exit();
