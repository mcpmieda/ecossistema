// node testes/warm.mjs [antes] : in the movements, how many paints are still made after the warm-up
import { studio, createCanvas, loadImage, errors } from './kit.mjs'; import path from 'node:path';
globalThis.createImageBitmap = async (b) => (b instanceof Blob ? loadImage(Buffer.from(await b.arrayBuffer())) : createCanvas(1, 1)); globalThis.document ??= { createElement: () => createCanvas(8, 8) };
const L = path.resolve('pagina') + '/', T = await import(L + 'lib/three.module.min.js'), { oficina, montaRobo } = await import(L + 'robo.js'), { criaCena } = await import(L + 'cena.js');
const { RoomEnvironment } = await import(path.resolve('pagina-fonte/RoomEnvironment.js')).catch(() => ({})), { DIA } = await import(L + 'dia.js'), { DATAS } = await import(L + 'datas.js'), { PORTAL } = await import(L + 'portal.js');
const { readLook, samples, beLight } = await import(L + 'robo/corpo.js'), { READY_LOOKS, keepLook } = await import('./out/entry.mjs'); beLight(true);
const { R, S, cam } = studio(T, RoomEnvironment, 160, 180, 1); R.clippingPlanes = [new T.Plane(new T.Vector3(0, 1, 0), 0)]; const how = process.argv[2];
const O = oficina(T, (a, b) => createCanvas(a, b)), robo = montaRobo(O), n = () => R.info.programs.length;
if (how !== 'antes') { R.render(S, cam); await R.compileAsync(samples(), new T.PerspectiveCamera(), S); } console.log('ready', n());
S.add(robo.palco); const cena = criaCena(O, robo); cam.position.set(0, 0.8, 4); cam.lookAt(0, 0.6, 0); const all = [...DIA, ...DATAS, ...PORTAL], took = [];
if (how === 'tudo') { for (const k of new Set(all.flatMap((m) => [...(m.roupa ?? []), ...(m.objetos ?? [])]))) cena.item(k); const t = performance.now(); await R.compileAsync(S, cam); console.log('accessories', n(), (performance.now() - t).toFixed(0)); }
let was = n(); for (const [i, m] of all.entries()) { const t = performance.now(); if (i % 4 === 0) cena.roupas.wear(readLook(keepLook(READY_LOOKS[(i / 4) % READY_LOOKS.length].look))); cena.para(m); const mid = performance.now(); R.render(S, cam); took.push([(performance.now() - t).toFixed(0), n() - was, m.id, (mid - t).toFixed(0)]); was = n(); }
took.sort((a, b) => b[0] - a[0]); console.log('end', n(), 'made in', took.filter((x) => x[1] > 0).length, 'of', took.length, '| slowest ms, new paints, move, ms of the pieces:', took.slice(0, 6).map((x) => x.join(' ')).join(' · '), errors.slice(0, 3)); process.exit();
