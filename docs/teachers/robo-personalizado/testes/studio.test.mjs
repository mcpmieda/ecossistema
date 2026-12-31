// node testes/studio.test.mjs : the dressing room without a browser: every tab, piece, colour and print is pressed.
import { JSDOM } from 'jsdom';
import { createCanvas } from '@napi-rs/canvas';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

await build({ entryPoints: ['testes/studio-entry.ts'], outfile: 'testes/out/studio.mjs', bundle: true, format: 'esm', logLevel: 'error', loader: { '.webp': 'file', '.css': 'empty' }, assetNames: '[name]' });
const { window } = new JSDOM('<!doctype html><body><div id="host"></div></body>', { pretendToBeVisual: true, url: 'https://example.test/' });
const { document } = window;
for (const k of ['document', 'HTMLElement', 'Element', 'Node', 'Event', 'KeyboardEvent', 'HTMLInputElement', 'HTMLTextAreaElement', 'localStorage']) globalThis[k] = window[k];
Object.assign(globalThis, { Image: class { set src(v) { setTimeout(() => this.onload?.()); } },
  window,
  devicePixelRatio: 2,
  ResizeObserver: class { observe() {} disconnect() {} },
  IntersectionObserver: class { observe() {} disconnect() {} },
  matchMedia: () => ({ matches: false }),
});
window.HTMLCanvasElement.prototype.getContext = function () {
  return (this.__c ??= createCanvas(this.width || 300, this.height || 150)).getContext('2d');
};
window.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/webp;base64,AAAA';
window.HTMLElement.prototype.setPointerCapture = () => {};
const errors = [];
window.addEventListener('error', (e) => errors.push(e.message));
process.on('unhandledRejection', (e) => errors.push(String(e)));
const M = await import('./out/studio.mjs');
const { mountStudio, TABS, SLOTS, SCHOOL_LOOK, READY_LOOKS, PRINT_PIECES, readLook, keepLook, shuffleLook, waysToDress, dateOn, lookOn } = M;

const calls = {};
const log = (name) => (...said) => { (calls[name] ??= []).push(said); };
const canvas = document.createElement('canvas');
Object.defineProperty(canvas, 'clientWidth', { value: 390 });
Object.defineProperty(canvas, 'clientHeight', { value: 340 });
const robot = Object.fromEntries(['feel', 'touch', 'tick', 'look', 'fit', 'live', 'wear', 'hello', 'show', 'hear', 'again', 'end'].map((n) => [n, log(n)]));
robot.canvas = canvas;
let saved, put, last, times = 0;
const host = document.getElementById('host');
const studio = mountStudio(host, { kept: null, open: async () => robot, keep: (v) => { saved = last = v; times += 1; }, keepAsides: (v) => { put = v; } });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await wait(20);
const $ = (q) => host.querySelector(q);
const $$ = (q) => [...host.querySelectorAll(q)];
const tap = (el) => { assert(el, 'falta o botão'); el.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); };
const byName = (q, name) => $$(q).find((b) => b.getAttribute('aria-label') === name);

assert.equal($$('.rs-tab').length, TABS.length + 2);
assert(calls.wear.length && calls.show.length, 'o robô entra vestido');
const wornIn = (id) => last?.worn?.[id] ?? SCHOOL_LOOK.worn[id];
let pressed = 0;
for (const tab of TABS) {
  tap(byName('.rs-tab', tab.name));
  for (const slot of tab.slots) {
    tap(byName('.rs-chip', slot.name));
    for (const piece of slot.pieces) {
      if (slot.pieces.length < 2 || wornIn(slot.id)[0] === piece.id) continue;
      tap(byName('.rs-card', piece.name));
      pressed += 1;
      assert.equal(wornIn(slot.id)[0], piece.id, `${slot.id} ${piece.id}`);
      assert.equal($$('.rs-card[aria-pressed="true"]').length, 1, piece.id);
      for (const name of $$('.rs-part').map((p) => p.getAttribute('aria-label'))) {
        tap(byName('.rs-part', name));
        const all = $$('.rs-ink:not(.rs-other), .rs-print');
        assert(all.length > 5, name);
        const was = String(wornIn(slot.id));
        const isOn = all[3].getAttribute('aria-pressed') === 'true';
        tap(all[3]);
        if (!isOn) assert.notEqual(String(wornIn(slot.id)), was, `${slot.id} ${piece.id} ${name}`);
      }
    }
    if (slot.pieces.length < 2)
      for (const name of $$('.rs-part').map((p) => p.getAttribute('aria-label'))) {
        tap(byName('.rs-part', name));
        tap($$('.rs-ink:not(.rs-other)')[5]);
      }
  }
}
const dressed = studio.look;
const bytes = JSON.stringify(dressed).length;
assert(bytes < 2200, `cabe no cadastro: ${bytes}`);
assert.deepEqual(keepLook(readLook(JSON.parse(JSON.stringify(dressed)))), dressed, 'guarda e volta igual');

// One touch never brings back what another had changed, and what is on is always the one marked.
tap(byName('.rs-tab', 'Roupa')); tap(byName('.rs-chip', 'Parte de cima')); if (wornIn('cima')[0] !== 'camiseta') tap(byName('.rs-card', 'Camiseta'));
const marked = () => $$('.rs-ink[aria-pressed="true"], .rs-print[aria-pressed="true"]').map((x) => x.getAttribute('aria-label'));
const cards = () => $$('.rs-card[aria-pressed="true"]').map((x) => x.getAttribute('aria-label'));
tap(byName('.rs-part', 'Cor')); const inks = $$('.rs-ink:not(.rs-other)').map((x) => x.getAttribute('aria-label')); tap(byName('.rs-ink', inks[4])); tap(byName('.rs-ink', inks[7])); assert.deepEqual(marked(), [inks[7]]);
tap(byName('.rs-part', 'Estampa')); tap($$('.rs-print')[5]); tap($$('.rs-print')[9]); const printed = wornIn('cima')[3]; assert.equal(wornIn('cima')[1], inks[7]); assert.equal(marked().length, 1);
tap(byName('.rs-part', 'Cor')); tap(byName('.rs-ink', inks[2])); assert.equal(wornIn('cima')[3], printed); tap(byName('.rs-round', 'Desfazer')); assert.equal(wornIn('cima')[1], inks[7]); assert.deepEqual(marked(), [inks[7]]);
if (byName('.rs-part', 'Detalhe')) { tap(byName('.rs-part', 'Detalhe')); tap(byName('.rs-ink', inks[6])); tap(byName('.rs-ink', inks[8])); assert.equal(wornIn('cima')[1], inks[7]); assert.equal(wornIn('cima')[2], inks[8]); assert.equal(wornIn('cima')[3], printed); }
assert.equal(cards().length, 1); tap(byName('.rs-card', 'Moletom')); assert.deepEqual(cards(), ['Moletom']);
tap(byName('.rs-tab', 'Prontos')); tap(byName('.rs-card', 'Rock')); assert.deepEqual(cards(), ['Rock']);

// Back and forth, drawn by lot, and what is locked.
const now = JSON.stringify(studio.look);
tap(byName('.rs-round', 'Desfazer'));
assert.notEqual(JSON.stringify(studio.look), now);
tap(byName('.rs-round', 'Refazer'));
assert.equal(JSON.stringify(studio.look), now);
tap(byName('.rs-tab', 'Cabelo'));
tap(byName('.rs-chip', 'Cabelo'));
tap($('.rs-lock'));
assert.equal($('.rs-lock').getAttribute('aria-pressed'), 'true');
const hair = String(readLook(studio.look).worn.cabelo);
tap(byName('.rs-round', 'Sortear'));
await wait(230);
assert.equal(String(readLook(studio.look).worn.cabelo), hair, 'preso não muda');
assert.notEqual(JSON.stringify(studio.look), now);

// The three ways of seeing the pieces.
tap(byName('.rs-tab', 'Roupa'));
tap(byName('.rs-chip', 'Parte de cima'));
const count = (name) => { tap(byName('.rs-filter button', name)); return $$('.rs-card').length; };
const [f, m, all] = [count('Feminino'), count('Masculino'), count('Todos')];
assert(f < all && m < all && f > 8 && m > 8, `${all} ${f} ${m}`);

// Its name and its ways.
tap(byName('.rs-tab', 'Jeito'));
const write = (i, text) => { const input = $$('.rs-field input')[i]; input.value = text; input.dispatchEvent(new window.Event('change')); };
write(0, 'Zeca');
assert.equal(studio.look.name, 'Zeca');
assert.equal($('.rs-plate').textContent, 'Zeca');
write(1, 'Bora estudar!');
assert.equal(studio.look.phrase, 'Bora estudar!');
tap(byName('.rs-chip', 'Dança'));
assert.equal(calls.hello.at(-1)[0], 'dancar');
assert.equal($('.rs-balloon').textContent, 'Bora estudar!');
write(1, '<img src=x onerror=1>');
assert.equal(host.querySelectorAll('img').length, 0, 'texto é só texto');
write(1, 'Bora estudar!');

// Ready looks, the ones put aside, and keeping.
tap(byName('.rs-tab', 'Prontos'));
assert.equal($$('.rs-card').length, READY_LOOKS.length + 3);
tap(byName('.rs-card', 'Guardar'));
assert.equal(put.filter(Boolean).length, 1);
tap(byName('.rs-card', 'Primavera'));
assert.equal(studio.look.worn.cima[0], 'vestido');
assert.equal(studio.look.name, 'Zeca', 'o nome fica');
tap(byName('.rs-card', 'Zeca'));
assert.deepEqual(studio.look, put[0].look, 'o guardado volta inteiro');
assert.deepEqual(saved, studio.look, 'cada toque já foi guardado');
assert.ok(times > pressed, 'um a um');
assert.equal($('.rs-saved').textContent, 'Salvo');
assert.equal($('.rs-saved').disabled, true, 'nada para apertar');
tap(byName('.rs-off', 'Tirar Zeca'));
assert.equal(put.filter(Boolean).length, 0);

// What comes from outside is never trusted.
for (const bad of [null, 1, 'x', [], { worn: 7 }, { worn: { mao: [{}], nada: ['x'] }, name: 'a'.repeat(99), hello: 'x', phrase: 4 }]) {
  const look = readLook(bad);
  assert.equal(Object.keys(look.worn).length, SLOTS.length);
  assert(look.name.length <= 14);
}
assert.deepEqual([...readLook({ worn: { cima: ['vestido', 'red', '#ABCDEF', 'nada'] } }).worn.cima], ['vestido', '#e0384a', '#abcdef', 'liso']);
for (let i = 0; i < 300; i += 1) {
  const style = [null, 'f', 'm'][i % 3];
  const look = shuffleLook(SCHOOL_LOOK, style);
  assert.deepEqual(readLook(keepLook(look)), look);
  for (const { id, pieces } of SLOTS) {
    const piece = pieces.find((x) => x.id === look.worn[id][0]);
    assert(!style || piece.style === 'n' || piece.style === style, `${id} ${piece.id}`);
  }
}

// Its mouth is always its own: only the colour of its lights is chosen, whoever kept another.
assert.deepEqual(SLOTS.find(({ id }) => id === 'boca').pieces.map(({ id }) => id), ['luzes']);
for (const id of ['batom', 'batom-forte']) assert.deepEqual([...readLook({ worn: { boca: [id, '#ffffff', '#d1254a', 'liso'] } }).worn.boca], [...SCHOOL_LOOK.worn.boca]);
for (const { look, id } of READY_LOOKS) assert.equal(look.worn.boca[0], 'luzes', id);

// The dates: the rule as the school gave it.
const is = (day, want, who, chosen) => assert.equal(dateOn(day, who, chosen)?.id ?? null, want, day);
is('2027-01-15', null);
is('2027-02-10', 'volta-as-aulas');
is('2027-03-05', null);
is('2027-03-05', 'mulher', { isWoman: true });
is('2027-03-21', 'pascoa');
is('2027-03-28', 'pascoa');
is('2027-03-29', null);
is('2027-05-03', 'matematica', { teachesMath: true });
is('2027-05-04', 'maes');
is('2027-05-09', 'maes');
is('2027-05-26', 'copa');
is('2027-06-01', 'meio-ambiente');
is('2027-06-20', 'sao-joao');
is('2027-06-26', 'dois-de-julho');
is('2027-07-10', 'copa');
is('2027-07-26', null);
is('2028-07-10', null);
is('2027-08-08', 'pais');
is('2027-08-20', 'folclore');
is('2027-08-26', 'setembro-amarelo');
is('2027-09-05', 'independencia');
is('2027-09-20', 'setembro-amarelo');
is('2027-10-12', 'professor');
is('2027-10-20', 'outubro-rosa');
is('2027-11-10', 'novembro-azul');
is('2027-12-01', 'natal');
is('2027-12-25', 'natal');
is('2027-12-26', 'ano-novo');
is('2028-01-05', null);
is('2027-12-10', null, {}, [{ date: null, from: '2027-12-08', to: '2027-12-12' }]);
is('2027-01-10', 'sao-joao', {}, [{ date: 'sao-joao', from: '2027-01-01', to: '2027-01-31' }]);
const mine = readLook(saved);
const xmas = lookOn(mine, dateOn('2027-12-10'));
assert.equal(xmas.worn.chapeu[0], 'natal');
assert.deepEqual(xmas.worn.sapato, mine.worn.sapato, 'o resto é do professor');
assert.equal(lookOn(mine, dateOn('2027-01-15')), mine, 'fora da data, o do professor');

studio.close();
assert.equal(calls.end.length, 1, 'o robô daqui acaba com a tela');
assert.equal(host.children.length, 0);
assert.deepEqual(errors, []);
const pieces = SLOTS.reduce((sum, { pieces: list }) => sum + list.filter(({ id }) => id !== 'nenhum').length, 0);
console.log('ok', { pressed, pieces, slots: SLOTS.length, prints: PRINT_PIECES.length - 1, ready: READY_LOOKS.length, bytes, digits: String(waysToDress()).length });
process.exit();
