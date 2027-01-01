// node testes/page.test.mjs : the page itself: its three parts, its links, and that every file it names is there.
import { JSDOM } from 'jsdom'; import { createCanvas } from '@napi-rs/canvas'; import fs from 'node:fs'; import assert from 'node:assert/strict'; import path from 'node:path';
const html = fs.readFileSync('pagina/index.html', 'utf8'), script = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
const dom = new JSDOM(html.replace(/<script type="module">[\s\S]*?<\/script>/, ''), { url: 'https://example.test/' + (process.argv[2] ?? ''), pretendToBeVisual: true }), { window } = dom, { document } = window;
const seen = []; console.error = (...a) => seen.push(String(a[0]?.stack ?? a[0]).slice(0, 300));
for (const k of ['document', 'HTMLElement', 'Element', 'Event', 'localStorage', 'location', 'history', 'Image', 'Node', 'SVGElement']) Object.defineProperty(globalThis, k, { value: window[k], configurable: true });
const watch = class { observe() {} disconnect() {} unobserve() {} };
Object.assign(globalThis, { window, devicePixelRatio: 2, ResizeObserver: watch, IntersectionObserver: watch, matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener: window.addEventListener.bind(window), scrollTo() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {} });
document.fonts = { load: async () => {}, add() {} }; window.HTMLElement.prototype.scrollIntoView = function () {};
window.HTMLCanvasElement.prototype.getContext = function (kind) { return kind === '2d' ? (this.__c ??= createCanvas(this.width || 300, this.height || 150)).getContext('2d') : null; };
const file = 'pagina/.teste.mjs'; fs.writeFileSync(file, script); await import(path.resolve(file)); fs.unlinkSync(file); const wait = (t = 60) => new Promise((r) => setTimeout(r, t)); await wait(400);
const press = (b) => b.dispatchEvent(new window.MouseEvent('click', { bubbles: true })), $ = (q) => document.querySelector(q), all = (q) => [...document.querySelectorAll(q)], shown = () => ['personalizar', 'chat', 'movimentos'].filter((p) => !$('#ver-' + p).hidden).join();
if (process.argv[3]) { fs.writeFileSync(process.argv[3], document.documentElement.outerHTML); process.exit(); }
if (process.argv[2]) { console.log(process.argv[2], '→', shown(), $('#nome').textContent); process.exit(); }
assert.equal(shown(), 'personalizar'); assert.ok(all('.rs-tab').length >= 8, 'tabs'); assert.ok(all('.rs-card').length >= 16);
press(all('.rs-card').find((b) => /Cientista/.test(b.textContent))); await wait(); assert.ok(localStorage.getItem('robo-do-professor')?.includes('jaleco'), 'kept as it is touched'); assert.equal($('.rs-saved').textContent, 'Salvo');
press($('[data-modo=chat]')); await wait(300); assert.equal(shown(), 'chat'); const chips = all('#ver-chat button'); assert.ok(chips.length > 20, 'chat chips ' + chips.length); for (const b of chips) press(b);
press($('[data-modo=movimentos]')); await wait(900); assert.equal(shown(), 'movimentos'); let moves = 0; for (const t of all('.abas button')) { press(t); await wait(5); for (const b of all('#lista button')) { press(b); moves++; } } press($('#v-site')); press($('#v-grande')); press($('#todos')); press($('#quem')); 
press($('[data-modo=personalizar]')); await wait(); assert.equal(shown(), 'personalizar');
/* every file named is there */
const missing = [], named = new Set(); for (const f of fs.readdirSync('pagina', { recursive: true }).filter((f) => /\.(js|css|html)$/.test(f) && !f.startsWith('guarda-roupa') && !f.startsWith('lib'))) for (const [, n] of fs.readFileSync('pagina/' + f, 'utf8').matchAll(/["'(`]((?:\.{0,2}\/)?[\w./-]+\.(?:webp|js|css|woff2))["')`]/g)) { if (/^https?|^\/\//.test(n) || n === 'corpo.js') continue; // 'corpo.js' alone is only a mention
 /* what is in robo/ names what is beside it; the rest is named from the page */ const at = path.join('pagina', path.dirname(f), n); named.add(n); if (!fs.existsSync(at)) missing.push(f + ' → ' + n); } assert.deepEqual(missing.filter((m) => !m.endsWith('real-estrela.webp')), []); // the big animation (4.2 MB) may be left out: its still picture is shown
console.log('ok', { chips: chips.length, moves, named: named.size, missing, errors: [...new Set(seen)] }); process.exit();
