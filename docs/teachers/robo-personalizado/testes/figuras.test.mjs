// node testes/figuras.test.mjs [pasta da página] : every picture of the dressing room, asked for by its true address on a server,
// opened and looked at in its own place of the sheet. Then with a net that fails, that is slow, that hangs and that comes back.
import { JSDOM } from 'jsdom'; import { createCanvas, loadImage } from '@napi-rs/canvas'; import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import assert from 'node:assert/strict'; import { pathToFileURL } from 'node:url';
const root = path.resolve(process.argv[2] ?? 'pagina'), net = { fail: 0, wait: () => 0, hang: false, off: false }, asked = {}; let n = 0; const luck = () => (n = (n * 48271 + 11) % 2147483647) / 2147483647;
const server = http.createServer((q, r) => { const name = decodeURIComponent(q.url.slice(1)); (asked[name] ??= []).push(performance.now()); if (net.hang) return; setTimeout(() => { if (net.off || luck() < net.fail) return r.writeHead(503).end(); const at = path.join(root, name); if (!fs.existsSync(at)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': at.endsWith('.webp') ? 'image/webp' : 'text/plain' }).end(fs.readFileSync(at)); }, net.wait()); });
await new Promise((r) => server.listen(0, '127.0.0.1', r)); const home = `http://127.0.0.1:${server.address().port}/`, disk = pathToFileURL(root + '/').href;
const { window } = new JSDOM('<!doctype html><body><div id="host"></div></body>', { pretendToBeVisual: true, url: home }), { document } = window;
/** Modules come from the disk here, and what they name beside themselves is where the server would have it. Anything else is beside the page, as in a browser. */
const address = (src) => { const full = new URL(src, document.baseURI).href; return full.startsWith(disk) ? home + full.slice(disk.length) : full; };
const opened = new Map(); class Picture { set src(v) { const at = address(v); fetch(at).then(async (a) => { if (!a.ok || !/^image/.test(a.headers.get('content-type'))) throw 0; const bytes = Buffer.from(await a.arrayBuffer()); if (!opened.has(at)) { const im = await loadImage(bytes), c = createCanvas(im.width, im.height), x = c.getContext('2d'); x.drawImage(im, 0, 0); opened.set(at, { w: im.width, h: im.height, px: x.getImageData(0, 0, im.width, im.height).data }); } this.onload?.(); }).catch(() => this.onerror?.()); } }
for (const k of ['document', 'HTMLElement', 'Element', 'Event']) globalThis[k] = window[k];
Object.assign(globalThis, { window, Image: Picture, devicePixelRatio: 2, matchMedia: () => ({ matches: true, addEventListener() {} }), ResizeObserver: class { observe() {} disconnect() {} }, IntersectionObserver: class { observe() {} disconnect() {} } }); window.Image = Picture;
window.HTMLCanvasElement.prototype.getContext = function () { return (this.__c ??= createCanvas(this.width || 300, this.height || 150)).getContext('2d'); };
const nothing = () => {}, robot = () => ({ canvas: document.createElement('canvas'), ...Object.fromEntries(['feel', 'touch', 'tick', 'look', 'fit', 'live', 'wear', 'hello', 'show', 'hear', 'again', 'end'].map((k) => [k, nothing])) });
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), host = document.getElementById('host'); let copy = 0;
/** As if the page were opened again: nothing known yet. */
const start = async () => { host.replaceChildren(); opened.clear(); for (const k in asked) delete asked[k]; const { mountStudio } = await import(pathToFileURL(path.join(root, 'robo/estudio.js')).href + '?' + copy++); return mountStudio(host, { kept: null, open: async () => robot(), keep: nothing, still: true }); };
const all = (q) => [...host.querySelectorAll(q)], tap = (b) => b.dispatchEvent(new window.MouseEvent('click', { bubbles: true })), faces = () => all('.rs-card .rs-face');
/** What is wrong with what a card shows now: nothing, or in a few words. */
const wrong = (face) => {
  const url = face.style.backgroundImage.match(/url\("?(.*?)"?\)/)?.[1]; if (!url) return face.dataset.waits ? 'waits' : face.childElementCount ? null : 'empty'; if (url.startsWith('data:')) return null;
  const sheet = opened.get(address(url)); if (!sheet) return 'not here: ' + address(url); if (face.childElementCount) return 'sign over it';
  const [across, rows] = face.style.backgroundSize.split(' ').map((v) => Math.round(parseFloat(v) / 100)), [x, y] = face.style.backgroundPosition.split(' ').map(parseFloat); const w = sheet.w / across, h = sheet.h / rows, i = Math.round(x / 100 * (across - 1)), j = Math.round(y / 100 * (rows - 1)); let seen = 0;
  for (let b = 0; b < h; b += 3) for (let a = 0; a < w; a += 3) if (sheet.px[((j * h + b | 0) * sheet.w + (i * w + a | 0)) * 4 + 3] > 60) seen++; return seen / (w * h / 9) > 0.006 ? null : 'nothing drawn there ' + [i, j, seen];
};
const settle = async (most) => { const end = performance.now() + most; while (faces().some((f) => f.dataset.waits) && performance.now() < end) await wait(20); };
const everywhere = async (see) => { for (const name of all('.rs-tab').map((b) => b.dataset.tab)) { tap(host.querySelector(`[data-tab="${name}"].rs-tab`)); const chips = all('.rs-chip[aria-current]').filter(() => name !== 'jeito').length; if (name === 'jeito') continue; for (let k = 0; k < Math.max(1, chips); k++) { if (chips) tap(all('.rs-chip')[k]); await see(name + '/' + (all('.rs-chip')[k]?.getAttribute('aria-label') ?? '')); } } };

/* 1. everything, on a good net */
await start(); let cards = 0, pictures = 0; const places = [], bad = []; await everywhere(async (where) => { await settle(4000); places.push(where); for (const f of faces()) { cards++; if (f.style.backgroundImage) pictures++; const w = wrong(f); if (w) bad.push(where + ' · ' + f.parentElement.getAttribute('aria-label') + ' · ' + w); } });
const sheets = [...opened.keys()].map((k) => k.slice(home.length)); console.log('places', places.length, 'cards', cards, 'with a picture', pictures, 'sheets opened', sheets.length, 'wrong', bad.length, bad.slice(0, 4)); assert.equal(bad.length, 0); assert.ok(sheets.length >= 21); assert.ok(Object.values(asked).every((a) => a.length === 1), 'each sheet once');
/* 2. again: at once, and nothing asked for */
const before = Object.values(asked).flat().length; await everywhere(async (where) => { for (const f of faces()) assert.equal(wrong(f), null, where); }); assert.equal(Object.values(asked).flat().length, before);
/* 3. half of what is asked fails, and it is slow; tabs changed without waiting */
await start(); net.fail = 0.5; net.wait = () => 20 + luck() * 250; for (let k = 0; k < 150; k++) { const t = all('.rs-tab'); tap(t[Math.floor(luck() * t.length)]); const c = all('.rs-chip[aria-current]'); if (c.length && luck() < 0.7) tap(c[Math.floor(luck() * c.length)]); for (const f of faces()) assert.ok(!['empty'].includes(wrong(f)), 'never blank'); await wait(luck() * 25); }
net.fail = 0.35; let slow = 0; const late = []; await everywhere(async (where) => { const t = performance.now(); await settle(9000); slow = Math.max(slow, performance.now() - t); for (const f of faces()) if (wrong(f)) late.push(where + ' ' + wrong(f)); }); console.log('failing net: asked', Object.values(asked).flat().length, 'times, slowest place', Math.round(slow), 'ms, missing', late.length, late.slice(0, 3)); assert.equal(late.length, 0);
/* 4. no net at all, and then it comes back */
net.fail = 0; net.wait = () => 0; net.off = true; await start(); tap(host.querySelector('[data-tab="cabelo"].rs-tab')); await wait(700); assert.ok(faces().filter((f) => f.dataset.waits).length > 10 && faces().every((f) => f.childElementCount)); net.off = false; window.dispatchEvent(new window.Event('online')); await settle(300); assert.ok(faces().every((f) => !wrong(f)), 'back with the net'); console.log('net back: all there');
console.log('ok'); process.exit();
