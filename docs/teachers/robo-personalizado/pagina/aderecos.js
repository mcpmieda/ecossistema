/*
 * Roupas e objetos do robô. Cada um diz em que parte ele fica preso ("em") e só é construído quando aparece pela primeira
 * vez. Partes: palco (chão), cintura (barriga), cabeca, antena, maoE e maoD (a mão à esquerda e à direita de quem olha).
 */
export const ONDE = {};
const FEITOS = {};
const peca = (nome, onde, faz) => { ONDE[nome] = onde; FEITOS[nome] = faz; };
export const constroi = (nome, O) => FEITOS[nome](O);
const { PI, sin, cos } = Math;

/* ---------- já existiam no portal ---------- */
/* a lanterna é a do próprio corpo do robô */
peca('lanterna', 'maoD', O => { O.lanterna.visible = true; return O.lanterna; });
peca('estrela', 'cintura', O => O.chapa(O.estrela(0.115, 0.054), 0.016, new O.T.MeshPhysicalMaterial({ color: '#f6b92c', roughness: 0.3, clearcoat: 0.6, emissive: new O.T.Color('#a86400'), emissiveIntensity: 0.35 }), 0.008));
peca('bolaDeVer', 'cintura', O => {
  const nevoa = O.brilho('#7df5d6', 1.4); nevoa.transparent = true; nevoa.opacity = 0.72;
  const vidro = new O.T.MeshPhysicalMaterial({ color: '#b8fff0', transparent: true, opacity: 0.34, roughness: 0.04, clearcoat: 1, depthWrite: false });
  return O.junta(O.bola(0.05, nevoa), O.bola(0.088, vidro, 40, 24), O.torno([[0.02, -0.075], [0.056, -0.098], [0.05, -0.112], [0, -0.112]], O.tinta('#eda90f')));
});
peca('notebook', 'cintura', O => {
  const v = O.lustro('#5d0f14', 0.32), tampa = O.em(O.junta(O.em(O.caixa(0.27, 0.176, 0.007, 0.003, v, 2), 0, 0.088, 0)), 0, 0, 0.09); tampa.rotation.x = 0.28;
  return O.junta(O.caixa(0.27, 0.01, 0.18, 0.004, v, 2), tampa);
});
peca('fone', 'cabeca', O => {
  const a = O.tinta('#a9afb6', 0.36, 0.9), arco = O.peca(new O.T.TorusGeometry(0.163, 0.009, 10, 48, PI), a); arco.scale.y = 0.82;
  return O.em(O.junta(arco, ...[-1, 1].map(l => O.em(O.cano(0.05, 0.03, a, 'x'), l * 0.163, 0.002, 0))), 0, 0.106, 0);
});
peca('lupa', 'cintura', (O, R) => {
  const cabo = O.em(O.cano(0.011, 0.12, O.lustro('#5d0f14', 0.32)), 0.082, -0.1, 0); cabo.rotation.z = 0.68;
  return O.junta(O.peca(new O.T.TorusGeometry(0.077, 0.008, 12, 56), O.tinta('#a9afb6', 0.36, 0.9)), O.peca(new O.T.CircleGeometry(0.074, 48), new O.T.MeshBasicMaterial({ map: O.olho })), cabo);
});
peca('projetor', 'cintura', O => {
  const facho = O.cano(0.024, 0.25, new O.T.MeshBasicMaterial({ color: '#fff2b8', transparent: true, opacity: 0.42, depthWrite: false, side: O.T.DoubleSide }), 'x', 0.105);
  const g = O.junta(O.caixa(0.15, 0.066, 0.12, 0.014, O.tinta('#eee8dc')), O.em(O.cano(0.027, 0.03, O.tinta('#1b1b1e'), 'x'), 0.084, 0.002, 0.01), O.em(facho, 0.225, 0.002, 0.01)); g.rotation.z = 0.2; return g;
});
peca('prancheta', 'cintura', O => {
  const g = O.junta(O.caixa(0.17, 0.222, 0.008, 0.004, O.lustro('#5d0f14', 0.32), 2), O.em(O.caixa(0.148, 0.19, 0.003, 0.001, O.tinta('#eee8dc'), 1), 0, -0.006, 0.005), O.em(O.caixa(0.06, 0.022, 0.012, 0.004, O.tinta('#a9afb6', 0.36, 0.9), 2), 0, 0.104, 0.006));
  const p = O.tinta('#1b1b1e'), v = O.tinta('#b8140b'), c = O.tinta('#8d949c');
  for (let i = 0; i < 6; i++) g.add(O.em(O.caixa(0.082, 0.007, 0.002, 0.001, p, 1), -0.018, 0.062 - i * 0.027, 0.007), O.em(O.cano(0.0066, 0.003, i % 3 === 1 ? v : c, 'z'), 0.05, 0.062 - i * 0.027, 0.007));
  g.rotation.set(-0.12, 0, 0.09); return g;
});
peca('regua', 'cintura', O => {
  const g = O.junta(O.caixa(0.4, 0.046, 0.006, 0.002, O.tinta('#eda90f'), 1)), p = O.tinta('#1b1b1e');
  for (let i = 0; i <= 20; i++) { const h = i % 5 ? 0.012 : 0.022; g.add(O.em(O.caixa(0.0024, h, 0.001, 0.0004, p, 1), -0.18 + i * 0.018, 0.022 - h / 2, 0.0036)); }
  return g;
});

/* ---------- dia a dia ---------- */
peca('raios', 'antena', O => {
  const g = O.junta(), l = O.luz('#ffd84a');
  for (let i = 0; i < 7; i++) { const a = -PI * 0.62 + i * PI * 1.24 / 6, r = O.caixa(0.008, 0.034, 0.008, 0.003, l, 1); g.add(O.em(r, sin(a) * 0.056, cos(a) * 0.056, 0, 0, 0, -a)); }
  return O.em(g, 0, 0.094, 0);
});
peca('zzz', 'palco', O => { const g = O.junta(); for (let i = 0; i < 3; i++) g.add(O.letra('z', '#ffffff', 0.13)); return g; });
peca('anel', 'palco', O => { const g = O.junta(O.peca(new O.T.TorusGeometry(0.07, 0.007, 10, 48), O.luz('#ffd84a')), O.peca(new O.T.TorusGeometry(0.07, 0.005, 10, 48), new O.T.MeshBasicMaterial({ color: '#ffd84a', transparent: true, depthWrite: false }))); return g; });
peca('toques', 'palco', O => { const g = O.junta(); for (let i = 0; i < 3; i++) { const a = O.peca(new O.T.TorusGeometry(0.05 + i * 0.03, 0.005, 8, 24, PI * 0.5), new O.T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); a.rotation.z = -PI * 0.0; g.add(a); } return g; });
peca('carimbo', 'maoD', O => O.em(O.junta(O.cano(0.012, 0.07, O.lustro('#5a2f14')), O.em(O.bola(0.019, O.lustro('#5a2f14')), 0, -0.04, 0), O.em(O.caixa(0.09, 0.026, 0.055, 0.006, O.lustro('#5a2f14')), 0, 0.045, 0), O.em(O.caixa(0.086, 0.008, 0.051, 0.002, O.tinta('#157a4c')), 0, 0.061, 0)), 0, 0.128, 0));
peca('folha', 'cintura', O => {
  const base = O.placa(0.19, 0.235, 256, (c, w, h) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#2d3290'; c.fillRect(22, 24, 120, 16); c.fillStyle = '#c4c8dc'; for (let i = 0; i < 7; i++) c.fillRect(22, 66 + i * 34, i % 3 ? 206 : 170, 9); });
  const visto = O.em(O.placa(0.15, 0.075, 256, (c, w, h) => { c.strokeStyle = c.fillStyle = '#0f8a50'; c.lineWidth = 9; c.strokeRect(8, 8, w - 16, h - 16); c.font = `900 ${h * 0.56}px Geist, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SALVO', w / 2, h * 0.54); }, { vaza: true }), 0, -0.02, 0.004, 0, 0, 0.16);
  const g = O.junta(O.em(O.caixa(0.205, 0.25, 0.008, 0.004, O.lustro('#2d3290'), 1), 0, 0, -0.006), base, visto); g.userData.visto = visto; return g;
});
peca('bolinhas', 'cintura', O => O.junta(...['#ff8fa8', '#ffc24a', '#3fc3e6'].map(c => O.bola(0.034, O.lustro(c, 0.3)))));
peca('tira', 'cabeca', O => {
  const m = O.placa(0.088, 0.2, 128, (c, w, h) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#2d3290'; c.fillRect(14, 16, 70, 14); c.fillStyle = '#aab0c8'; for (let i = 0; i < 8; i++) c.fillRect(14, 52 + i * 26, i % 2 ? 100 : 76, 7); }); m.geometry.translate(0, -0.1, 0); return O.em(O.junta(m), 0, 0.106 - 0.07, 0.118);
});
peca('papelNaMao', 'maoD', O => { const m = O.placa(0.088, 0.2, 128, (c, w, h) => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#2d3290'; c.fillRect(14, 16, 70, 14); c.fillStyle = '#aab0c8'; for (let i = 0; i < 8; i++) c.fillRect(14, 52 + i * 26, i % 2 ? 100 : 76, 7); }); return O.junta(O.em(m, 0, 0.2, 0.006)); });
peca('livros', 'palco', O => {
  const g = O.junta(), p = O.tinta('#f5efe0', 0.8);
  [['#1f6fd1', 0, 0.02], ['#e2a412', 0.05, -0.012], ['#17805a', -0.06, 0.008]].forEach(([c, r, x], i) => { const l = O.junta(O.caixa(0.36, 0.064, 0.25, 0.008, O.lustro(c)), O.em(O.caixa(0.35, 0.046, 0.245, 0.002, p, 1), 0.012, 0, 0.006)); g.add(O.em(l, x, 0.032 + i * 0.065, 0, 0, r, 0)); });
  return O.em(g, 0, 0, -0.07);
});
peca('pilha', 'cintura', O => {
  const g = O.junta(), p = O.tinta('#f5efe0', 0.8);
  [['#1f6fd1', 0.24], ['#e2a412', 0.21], ['#17805a', 0.23], ['#d2571f', 0.19], ['#6a4fc0', 0.21]].forEach(([c, w], i) => g.add(O.em(O.junta(O.caixa(w, 0.044, 0.16, 0.006, O.lustro(c)), O.em(O.caixa(w - 0.01, 0.03, 0.158, 0.002, p, 1), 0.007, 0, 0.004)), sin(i * 2) * 0.008, 0.022 + i * 0.045, 0, 0, sin(i * 5) * 0.1, 0)));
  return g;
});
for (const [n, l] of [['fogoE', 'peE'], ['fogoD', 'peD']]) peca(n, l, O => O.em(O.junta(O.em(O.cano(0.034, 0.16, O.luz('#ff9a2e', 0.9), 'y', 0.0, 16), 0, -0.08, 0, PI), O.em(O.cano(0.019, 0.1, O.luz('#fff3b0'), 'y', 0.0, 12), 0, -0.05, 0, PI)), 0, 0.004, 0.02));

/* ---------- datas ---------- */
peca('mochila', 'cintura', O => {
  const az = O.lustro('#1f63d6', 0.5), am = O.tinta('#ffb81c'), g = O.junta(O.em(O.caixa(0.27, 0.31, 0.12, 0.045, az, 5), 0, 0.23, -0.178), O.em(O.caixa(0.2, 0.13, 0.05, 0.02, O.lustro('#184fae', 0.5), 4), 0, 0.15, -0.245), O.em(O.caixa(0.15, 0.012, 0.012, 0.004, am, 1), 0, 0.2, -0.272));
  const alca = O.peca(new O.T.TorusGeometry(0.028, 0.008, 8, 20, PI), az); g.add(O.em(alca, 0, 0.385, -0.178));
  for (const l of [-1, 1]) g.add(O.em(O.caixa(0.03, 0.3, 0.012, 0.005, az, 2), l * 0.142, 0.235, 0.115), O.em(O.caixa(0.03, 0.012, 0.25, 0.005, az, 2), l * 0.142, 0.407, -0.02), O.em(O.caixa(0.034, 0.024, 0.016, 0.004, am, 1), l * 0.142, 0.17, 0.117));
  return g;
});
peca('orelhasCoelho', 'cabeca', O => {
  const b = O.tinta('#fdf6f0', 0.8), r = O.tinta('#ff9db5', 0.8), g = O.junta(O.em(O.caixa(0.286, 0.02, 0.05, 0.009, b), 0, 0.212, 0.03));
  g.userData.orelhas = [-1, 1].map(l => { const e = O.bola(0.04, b), i = O.bola(0.026, r); e.scale.set(0.8, 2.7, 0.42); i.scale.set(0.7, 2.7, 0.4); const o = O.em(O.junta(O.em(e, 0, 0.1, 0), O.em(i, 0, 0.1, 0.0115)), l * 0.072, 0.212, 0.03, 0, 0, -l * 0.16); g.add(o); return o; });
  return g;
});
const ovo = (O, a, b, c) => { const q = O.quadro(256, 128), p = q.pena; p.fillStyle = a; p.fillRect(0, 0, 256, 128); p.fillStyle = b; p.fillRect(0, 48, 256, 30); p.fillStyle = c; for (let i = 0; i < 8; i++) { p.beginPath(); p.arc(16 + i * 32, 63, 9, 0, 7); p.fill(); p.beginPath(); p.moveTo(i * 32, 100); p.lineTo(16 + i * 32, 86); p.lineTo(32 + i * 32, 100); p.lineTo(16 + i * 32, 108); p.fill(); } q.textura.needsUpdate = true; const m = O.peca(new O.T.SphereGeometry(0.05, 28, 20), new O.T.MeshPhysicalMaterial({ map: q.textura, roughness: 0.35, clearcoat: 0.6 })); m.scale.set(1, 1.3, 1); return m; };
peca('ovo', 'palco', O => O.junta(ovo(O, '#ffd1e0', '#7a3fd0', '#ffe14a')));
peca('ovoNaMao', 'cintura', O => O.junta(ovo(O, '#ffd1e0', '#7a3fd0', '#ffe14a')));
peca('chapeuPalha', 'cabeca', O => {
  const p = O.tinta('#e8bd5c', 0.9), g = O.junta(O.torno([[0, 0.092], [0.055, 0.09], [0.088, 0.07], [0.098, 0.012], [0.1, 0.004], [0.225, -0.006], [0.23, -0.001], [0.1, 0.012]], p, 40), O.em(O.cano(0.101, 0.024, O.tinta('#b01e2e'), 'y', 0.099, 40), 0, 0.022, 0));
  p.side = O.T.DoubleSide; for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI + sin(i * 7) * 0.08; g.add(O.em(O.caixa(0.004, 0.002, 0.05, 0.001, p, 1), sin(a) * 0.24, -0.002 + sin(i * 3) * 0.006, cos(a) * 0.24, 0, a, 0)); }
  g.scale.set(1.12, 1.1, 0.92); return O.em(g, 0, 0.212, 0, -0.05);
});
peca('sanfona', 'cintura', O => {
  const v = O.lustro('#c01a38'), b = O.tinta('#fbf6ea'), p = O.tinta('#1b1b1e'), g = O.junta();
  const lado = l => { const c = O.junta(O.caixa(0.06, 0.2, 0.12, 0.014, v, 4)); if (l > 0) for (let i = 0; i < 7; i++) c.add(O.em(O.caixa(0.03, 0.019, 0.012, 0.003, b, 1), 0.004, 0.072 - i * 0.024, 0.062)); else for (let i = 0; i < 12; i++) c.add(O.em(O.cano(0.0065, 0.008, b, 'z', 0.0065, 10), -0.012 + (i % 2) * 0.024, 0.07 - (i >> 1) * 0.028, 0.062)); c.add(O.em(O.caixa(0.05, 0.006, 0.122, 0.002, O.tinta('#ffc93c'), 1), 0, 0.09, 0), O.em(O.caixa(0.05, 0.006, 0.122, 0.002, O.tinta('#ffc93c'), 1), 0, -0.09, 0)); return c; };
  const E = lado(-1), D = lado(1), dobras = Array.from({ length: 11 }, (_, i) => O.caixa(0.012, 0.186, 0.106, 0.004, i % 2 ? p : O.tinta('#f0b429'), 1)); g.add(E, D, ...dobras);
  g.userData.abre = (x, giro) => { E.position.x = -x; D.position.x = x; E.rotation.z = -giro; D.rotation.z = giro; dobras.forEach((d, i) => { const s = (i + 1) / 12 * 2 - 1; d.position.set(s * (x - 0.03), Math.abs(giro) * 0.06 * (1 - s * s), 0); d.rotation.z = giro * s; }); }; g.userData.abre(0.08, 0); return g;
});
peca('bandeirinhas', 'palco', O => {
  const g = O.junta(), cs = ['#ffcf33', '#ff6b4a', '#35c08a', '#ffffff', '#56b3ff', '#ff8fc0'].map(c => new O.T.MeshBasicMaterial({ color: c, side: O.T.DoubleSide })), fio = new O.T.MeshBasicMaterial({ color: '#ffffff' });
  const f = new O.T.Shape(); f.moveTo(-0.034, 0); f.lineTo(0.034, 0); f.lineTo(0.034, -0.085); f.lineTo(0, -0.058); f.lineTo(-0.034, -0.085); const geo = new O.T.ShapeGeometry(f);
  g.userData.band = [];
  for (let l = 0; l < 2; l++) for (let i = 0; i < 27; i++) { const x = -1.35 + i * 0.104, y = 1.33 - l * 0.13 - 0.07 * (1 - ((x * (l ? -1 : 1) + 0.2) / 1.35) ** 2) * (l ? 0.6 : 1); const m = O.em(O.peca(geo, cs[(i + l * 2) % 6]), x, y, -0.42 - l * 0.05); g.add(m); g.userData.band.push(m); if (i) { const a = g.userData.band.at(-2).position, d = Math.hypot(x - a.x, y - a.y); g.add(O.em(O.peca(new O.T.BoxGeometry(d, 0.004, 0.002), fio), (x + a.x) / 2, (y + a.y) / 2, m.position.z, 0, 0, Math.atan2(y - a.y, x - a.x))); } }
  return g;
});
const camisa = (O, cor, punho, extra) => { const c = O.lustro(cor, 0.7); c.clearcoat = 0; const p = O.tinta(punho, 0.7), g = O.junta(O.em(O.caixa(0.354, 0.405, 0.2316, 0.045, c, 7), 0, 0.2085, -0.0005)); for (const l of [-1, 1]) g.add(O.em(O.cano(0.062, 0.05, c, 'x', 0.056), l * 0.2, 0.342, 0), O.em(O.cano(0.0585, 0.008, p, 'x'), l * 0.227, 0.342, 0)); extra?.(g, c, p); return g; };
peca('camisaBrasil', 'cintura', O => camisa(O, '#ffce0a', '#0b8f4a', (g, c, p) => {
  g.add(O.em(O.peca(new O.T.TorusGeometry(0.066, 0.011, 10, 36), p), 0, 0.413, 0, PI / 2), O.em(O.caixa(0.312, 0.03, 0.2, 0.012, O.tinta('#1c48b8', 0.7)), 0, -0.004, 0));
  g.add(O.em(O.placa(0.18, 0.2, 256, (k, w, h) => { k.fillStyle = '#0b8f4a'; k.font = `900 ${h * 0.92}px Geist, system-ui, sans-serif`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('10', w / 2, h * 0.54, w); }, { vaza: true }), 0, 0.22, -0.1185, 0, PI, 0));
}));
peca('camisaBranca', 'cintura', O => camisa(O, '#ffffff', '#ffd77a', (g, c, p) => g.add(O.em(O.peca(new O.T.TorusGeometry(0.066, 0.01, 10, 36), c), 0, 0.412, 0, PI / 2), O.em(O.caixa(0.312, 0.03, 0.2, 0.012, c), 0, -0.004, 0))));
peca('terno', 'cintura', O => camisa(O, '#f7f5ef', '#d8d2c0', (g, c, p) => { for (const l of [-1, 1]) g.add(O.em(O.caixa(0.05, 0.16, 0.012, 0.004, O.tinta('#fffdf8', 0.7), 1), l * 0.095, 0.345, 0.12, 0, 0, l * 0.34)); g.add(O.em(O.caixa(0.312, 0.03, 0.2, 0.012, c), 0, -0.004, 0), O.em(O.bola(0.017, O.tinta('#e8203c')), l0(1) * 0.112, 0.318, 0.13)); }));
const l0 = x => x;
peca('futebol', 'palco', O => {
  const q = O.quadro(512, 256), c = q.pena; c.fillStyle = '#ffffff'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#17193f';
  for (const [la, n, off] of [[0.5, 1, 0], [0.295, 5, 0], [-0.295, 5, 0.5], [-0.5, 1, 0]]) for (let i = 0; i < n; i++) { const cx = (i + off) / n * 512 + 40, cy = (0.5 - la) * 256, k = Math.max(0.12, cos(la * PI)); for (const dx of [0, -512]) { c.beginPath(); for (let j = 0; j < 5; j++) { const a = j * 2 * PI / 5 - PI / 2; c.lineTo(cx + dx + cos(a) * 30 / k, cy + sin(a) * 30); } c.fill(); } }
  q.textura.needsUpdate = true; return O.junta(O.peca(new O.T.SphereGeometry(0.062, 32, 22), new O.T.MeshPhysicalMaterial({ map: q.textura, roughness: 0.4, clearcoat: 0.4 })));
});
peca('faixaBahia', 'cintura', O => {
  const m = O.placa(0.5, 0.062, 512, (c, w, h) => { ['#ffffff', '#d6202c', '#ffffff', '#1c48b8'].forEach((x, i) => { c.fillStyle = x; c.fillRect(0, h * i / 4, w, h / 4 + 1); }); });
  const costas = m.clone(); return O.junta(O.em(m, 0, 0.21, 0.1335, 0, 0, -0.86), O.em(costas, 0, 0.21, -0.118, 0, 0, -0.86), O.em(O.caixa(0.066, 0.014, 0.25, 0.004, O.tinta('#1c48b8'), 1), -0.15, 0.408, 0.006, 0, 0, 0.5), O.em(O.bola(0.02, O.tinta('#d6202c')), 0.152, 0.036, 0.137));
});
const tambor = (O, r, h, cs) => { const g = O.junta(O.cano(r, h, O.lustro(cs[0]), 'y', r, 40), O.em(O.cano(r * 0.96, 0.004, O.tinta('#fbf4e2', 0.7), 'y', r * 0.96, 40), 0, h / 2 + 0.003, 0)); for (const l of [-1, 1]) g.add(O.em(O.peca(new O.T.TorusGeometry(r + 0.003, 0.007, 10, 44), O.lustro(cs[1])), 0, l * h / 2, 0, PI / 2)); const n = 10; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, x = O.caixa(0.007, h * 1.02, 0.004, 0.002, O.tinta(cs[2]), 1); g.add(O.em(x, sin(a) * (r + 0.004), 0, cos(a) * (r + 0.004), 0, a, i % 2 ? 0.34 : -0.34)); } return g; };
peca('tamborBahia', 'cintura', O => O.junta(O.em(tambor(O, 0.115, 0.17, ['#1c48b8', '#d6202c', '#ffffff']), 0, 0.075, 0.245, 0.5)));
peca('caixaClara', 'cintura', O => O.junta(O.em(tambor(O, 0.09, 0.09, ['#0b8f4a', '#ffce0a', '#ffce0a']), 0, 0.09, 0.225, 0.42)));
for (const [n, m] of [['macetaE', 'maoE'], ['macetaD', 'maoD']]) peca(n, m, O => O.junta(O.em(O.cano(0.007, 0.2, O.tinta('#d9a45c')), 0, 0.2, 0), O.em(O.bola(0.027, O.tinta('#fff6e6', 0.9)), 0, 0.3, 0)));
for (const [n, m] of [['baquetaE', 'maoE'], ['baquetaD', 'maoD']]) peca(n, m, O => O.junta(O.em(O.cano(0.0062, 0.17, O.tinta('#e6bd7c'), 'y', 0.0045), 0, 0.185, 0), O.em(O.bola(0.009, O.tinta('#e6bd7c')), 0, 0.272, 0)));
peca('quepe', 'cabeca', O => {
  const a = O.lustro('#20285c', 0.6), d = O.tinta('#ffc93c', 0.35, 0.4), p = O.lustro('#111218', 0.25), aba = O.peca(new O.T.SphereGeometry(0.115, 30, 8, 0, PI, PI * 0.36, 0.42), p); p.side = O.T.DoubleSide; aba.scale.set(1.02, 0.42, 0.92);
  return O.em(O.junta(O.cano(0.112, 0.042, a, 'y', 0.112, 40), O.em(O.cano(0.1135, 0.012, d, 'y', 0.1135, 40), 0, -0.004, 0), O.em(O.cano(0.112, 0.022, a, 'y', 0.146, 40), 0, 0.032, 0), O.em(O.cano(0.146, 0.014, a, 'y', 0.128, 40), 0, 0.05, -0.002), O.em(aba, 0, -0.045, 0.045), O.em(O.chapa(O.estrela(0.024, 0.011), 0.004, d), 0, 0.03, 0.128)), 0, 0.236, 0.006, -0.06);
});
peca('gorroSaci', 'cabeca', O => {
  const v = O.tinta('#e01f2f', 0.8), g = O.junta(O.torno([[0.128, -0.012], [0.136, 0.006], [0.124, 0.022], [0.1, 0.07], [0.062, 0.105], [0, 0.118]], v, 36)); const p = O.em(O.junta(O.em(O.cano(0.058, 0.1, v, 'y', 0.026, 24), 0, 0.03, 0), O.em(O.bola(0.027, v), 0, 0.082, 0)), 0.03, 0.1, 0, 0, 0, -0.95); g.add(p); g.userData.ponta = p; g.scale.set(1.04, 1.1, 0.86); return O.em(g, 0, 0.21, 0);
});
peca('redemoinho', 'palco', O => {
  const g = O.junta(), t = new O.T.MeshBasicMaterial({ color: '#f1e3c4', transparent: true, opacity: 0.75, depthWrite: false, side: O.T.DoubleSide });
  for (let i = 0; i < 9; i++) { const r = 0.07 + i * 0.026, a = O.peca(new O.T.TorusGeometry(r, 0.011 + i * 0.0016, 6, 40, PI * 1.5), t); a.rotation.set(PI / 2 + sin(i * 2) * 0.12, 0, i * 1.3); g.add(O.em(a, 0, 0.04 + i * 0.105, 0, PI / 2 + sin(i * 2) * 0.1, 0, i * 1.3)); }
  g.userData.tinta = t; return g;
});
peca('cabeloCurupira', 'cabeca', O => {
  const g = O.junta(), cs = [O.brilho('#ff5a14', 0.45), O.brilho('#ff8c1a', 0.5), O.brilho('#ffc21f', 0.5)]; g.userData.fogo = [];
  for (let i = 0; i < 21; i++) { const f = i % 7, l = i / 7 | 0, x = (f - 3) * 0.043, h = 0.15 - Math.abs(f - 3) * 0.017 - l * 0.012, c = O.cano(0.036, h, cs[(f + l) % 3], 'y', 0.002, 12), j = O.em(O.junta(O.em(c, 0, h / 2, 0)), x, 0.2, 0.062 - l * 0.06, -0.12 - l * 0.22, 0, -(f - 3) * 0.13); g.add(j); g.userData.fogo.push(j); }
  return g;
});
peca('folhas', 'cintura', O => { const g = O.junta(), cs = [O.tinta('#1f8a45', 0.7), O.tinta('#38b05a', 0.7), O.tinta('#14693a', 0.7)]; for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * PI, f = O.bola(0.05, cs[i % 3], 12, 8); f.scale.set(0.5, 1.15, 0.14); g.add(O.em(f, sin(a) * 0.17, -0.012 - (i % 2) * 0.014, cos(a) * 0.118, 0.25 * cos(a), a, 0)); } return g; });
peca('chapeuBoto', 'cabeca', O => { const b = O.tinta('#fffdf5', 0.7); b.side = O.T.DoubleSide; const g = O.junta(O.torno([[0, 0.082], [0.05, 0.092], [0.092, 0.08], [0.108, 0.006], [0.2, -0.004], [0.206, 0.004], [0.108, 0.014]], b, 40), O.em(O.cano(0.112, 0.026, O.tinta('#1b1b1e'), 'y', 0.107, 40), 0, 0.022, 0)); g.scale.set(1.1, 1.1, 0.9); return O.em(g, 0, 0.214, 0.004); });
peca('cabeloIara', 'cabeca', O => {
  const c = O.lustro('#123f38', 0.4), g = O.junta(), topo = O.bola(0.15, c, 28, 16); topo.scale.set(1.02, 0.42, 0.84); g.add(O.em(topo, 0, 0.196, -0.01)); g.userData.fios = [];
  for (const l of [-1, 1]) for (let i = 0; i < 4; i++) { const j = O.em(O.junta(), l * (0.146 + (i === 1 || i === 2 ? 0.012 : 0)), 0.2, 0.082 - i * 0.056); for (let k = 0; k < 6; k++) { const b = O.bola(0.033 - k * 0.0022, c, 12, 9); b.scale.y = 1.6; j.add(O.em(b, l * sin(k * 0.9 + i) * 0.007, -0.03 - k * 0.062, 0)); } g.add(j); g.userData.fios.push(j); }
  const flor = O.junta(...Array.from({ length: 5 }, (_, i) => O.em(O.bola(0.018, O.tinta('#ff7fb0', 0.6), 12, 8), sin(i * 1.257) * 0.021, cos(i * 1.257) * 0.021, 0)), O.em(O.bola(0.012, O.tinta('#ffd84a')), 0, 0, 0.012)); g.add(O.em(flor, -0.108, 0.215, 0.098)); return g;
});
peca('cauda', 'cintura', O => {
  const v = new O.T.MeshPhysicalMaterial({ color: '#12a08c', roughness: 0.25, clearcoat: 0.9, metalness: 0.25 }), f = new O.T.MeshPhysicalMaterial({ color: '#4fe0c0', roughness: 0.3, clearcoat: 0.8, side: O.T.DoubleSide }), g = O.junta(), elos = []; let pai = g;
  for (let i = 0; i < 6; i++) { const r = 0.128 - i * 0.017, e = O.em(O.junta(), 0, i ? -0.066 : 0.01, 0), b = O.bola(r, v, 24, 14); b.scale.set(1.12, 0.7, 0.86); e.add(b); for (let k = 0; k < 2; k++) { const s = O.peca(new O.T.TorusGeometry(r * 0.97, 0.0035, 6, 30), f); s.scale.set(1.12, 0.86, 1); e.add(O.em(s, 0, 0.012 - k * 0.03, 0, PI / 2)); } pai.add(e); elos.push(e); pai = e; }
  const s = new O.T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.03, -0.03, 0.15, -0.05, 0.17, -0.14); s.bezierCurveTo(0.09, -0.11, 0.03, -0.1, 0, -0.07); s.bezierCurveTo(-0.03, -0.1, -0.09, -0.11, -0.17, -0.14); s.bezierCurveTo(-0.15, -0.05, -0.03, -0.03, 0, 0); pai.add(O.em(O.chapa(s, 0.008, f, 0.003), 0, -0.012, -0.004)); g.userData.elos = elos; return g;
});
peca('pedra', 'palco', O => { const p = O.tinta('#6f7f8c', 0.95), g = O.junta(); [[0, 0.07, -0.03, 0.2, 0.62, 0.72], [-0.17, 0.045, 0.0, 0.12, 0.7, 0.8], [0.18, 0.05, -0.03, 0.13, 0.7, 0.8]].forEach(([x, y, z, r, a, b]) => { const m = O.peca(new O.T.IcosahedronGeometry(r, 1), p); p.flatShading = true; m.scale.set(1.1, a, b); g.add(O.em(m, x, y, z)); }); return g; });
peca('ondas', 'palco', O => { const g = O.junta(), t = [new O.T.MeshBasicMaterial({ color: '#5fd0ea' }), new O.T.MeshBasicMaterial({ color: '#e9fbff' })]; g.userData.on = []; for (let l = 0; l < 2; l++) { const f = new O.T.Shape(); f.moveTo(-1.6, -0.2); for (let i = 0; i <= 80; i++) { const x = -1.6 + i * 0.04; f.lineTo(x, 0.035 * Math.abs(sin(x * 9))); } f.lineTo(1.6, -0.2); const m = O.em(O.peca(new O.T.ShapeGeometry(f), t[l]), 0, 0, 0.24 + l * 0.04); g.add(m); g.userData.on.push(m); } return g; });
peca('espelho', 'maoE', O => O.junta(O.em(O.cano(0.009, 0.09, O.lustro('#ffb84a')), 0, 0.14, 0), O.em(O.cano(0.058, 0.012, O.lustro('#ffb84a'), 'z', 0.058, 36), 0, 0.236, 0), O.em(O.cano(0.049, 0.004, O.tinta('#cfeeff', 0.05, 0.9), 'z', 0.049, 36), 0, 0.236, -0.007), O.em(O.cano(0.049, 0.004, O.tinta('#cfeeff', 0.05, 0.9), 'z', 0.049, 36), 0, 0.236, 0.007)));
peca('pente', 'maoD', O => { const t = O.lustro('#ffd84a'), g = O.junta(O.em(O.caixa(0.022, 0.14, 0.01, 0.004, t, 1), 0, 0.18, 0)); for (let i = 0; i < 9; i++) g.add(O.em(O.caixa(0.034, 0.006, 0.006, 0.002, t, 1), -0.024, 0.124 + i * 0.014, 0)); return O.junta(g); });
const florzinha = (O, cor, r = 0.03, miolo = '#ffd84a') => { const g = O.junta(), p = O.tinta(cor, 0.6); for (let i = 0; i < 6; i++) { const a = i * PI / 3, b = O.bola(r * 0.62, p, 12, 8); b.scale.set(1, 1, 0.45); g.add(O.em(b, sin(a) * r * 0.72, cos(a) * r * 0.72, 0)); } g.add(O.em(O.bola(r * 0.46, O.tinta(miolo)), 0, 0, r * 0.25)); return g; };
peca('buque', 'maoD', O => {
  const g = O.junta(O.em(O.cano(0.02, 0.15, O.tinta('#fff3e2', 0.8), 'y', 0.09, 28), 0, 0.17, 0), O.em(O.cano(0.012, 0.09, O.tinta('#1f8a45')), 0, 0.08, 0), O.em(O.cano(0.03, 0.018, O.lustro('#2d3290')), 0, 0.125, 0)), cs = ['#ff5d7e', '#ffb52e', '#ffffff', '#b06be8', '#ff8fb0', '#ffd84a', '#ff5d7e', '#ffffff', '#ffb52e', '#b06be8', '#ff8fb0'];
  cs.forEach((c, i) => { const a = i * 2.4, r = Math.sqrt(i / 11) * 0.088, f = florzinha(O, c, 0.034, c === '#ffd84a' ? '#d2571f' : '#ffd84a'); f.rotation.x = -PI / 2 + 0.6; g.add(O.em(f, sin(a) * r, 0.262 + 0.03 * cos(r * 14), cos(a) * r, -0.5 + cos(a) * r * 4, sin(a) * r * 5, 0)); });
  for (let i = 0; i < 7; i++) { const f = O.bola(0.03, O.tinta('#2f9e52', 0.7), 10, 8); f.scale.set(0.5, 1.2, 0.2); g.add(O.em(f, sin(i * 0.9) * 0.092, 0.243, cos(i * 0.9) * 0.092, cos(i * 0.9) * 0.7, 0, -sin(i * 0.9) * 0.7)); } return g;
});
peca('florAntena', 'antena', O => O.em(O.junta(florzinha(O, '#ff6f9f', 0.05)), 0, 0.094, 0.014));
peca('florNaMao', 'maoD', O => { const v = O.tinta('#1f8a45'), fo = O.bola(0.026, v, 10, 8); fo.scale.set(1.3, 0.5, 0.2); return O.junta(O.em(O.cano(0.0055, 0.17, v), 0, 0.17, 0), O.em(fo, 0.03, 0.17, 0, 0, 0, 0.5), O.em(florzinha(O, '#ff6f9f', 0.056), 0, 0.27, 0.012)); });
peca('gorroNatal', 'cabeca', O => {
  const v = O.tinta('#d3142a', 0.85), b = O.tinta('#ffffff', 0.95), aro = O.peca(new O.T.TorusGeometry(0.128, 0.027, 12, 40), b); aro.scale.set(1, 0.84, 1); const g = O.junta(O.em(aro, 0, 0.006, 0, PI / 2), O.torno([[0.128, 0], [0.116, 0.05], [0.084, 0.095], [0.045, 0.118], [0, 0.124]], v, 36));
  const p = O.em(O.junta(O.em(O.cano(0.062, 0.12, v, 'y', 0.022, 24), 0, 0.04, 0), O.em(O.bola(0.036, b), 0, 0.115, 0)), 0.036, 0.09, 0, 0, 0, -1.15); g.add(p); g.userData.ponta = p; g.scale.set(1.06, 1.05, 0.9); return O.em(g, 0, 0.216, 0);
});
peca('pisca', 'cintura', O => {
  const g = O.junta(), cs = ['#ff3b4e', '#ffd23c', '#35e08a', '#4fb4ff', '#ff8fd8'], pts = []; g.userData.luzes = [];
  for (let i = 0; i <= 72; i++) { const s = i / 72, a = s * PI * 2 * 2.6 + 0.6, y = 0.39 - s * 0.36, c = cos(a), d = sin(a), k = 1 / Math.max(Math.abs(c) / 0.181, Math.abs(d) / 0.126), q = 1 - 0.09 * sin(2 * a) ** 2; pts.push(new O.T.Vector3(c * k * q, y + 0.012 * sin(i), d * k * q + 0.004)); }
  g.add(O.peca(new O.T.TubeGeometry(new O.T.CatmullRomCurve3(pts), 150, 0.0034, 6), O.tinta('#0e6b3a')));
  for (let i = 1; i < 72; i += 3) { const m = O.brilho(cs[(i / 3 | 0) % 5], 0), l = O.bola(0.0125, m, 12, 10); l.scale.y = 1.35; m.color.multiplyScalar(0.16); g.add(O.em(l, pts[i].x * 1.035, pts[i].y - 0.008, pts[i].z * 1.05)); g.userData.luzes.push(m); } return g;
});
peca('tomada', 'maoD', O => O.junta(O.em(O.caixa(0.034, 0.05, 0.03, 0.007, O.tinta('#0e6b3a')), 0, 0.135, 0), ...[-1, 1].map(l => O.em(O.cano(0.0035, 0.026, O.tinta('#d8d8d8', 0.3, 1)), l * 0.009, 0.172, 0))));
peca('soquete', 'maoE', O => O.junta(O.em(O.caixa(0.05, 0.05, 0.036, 0.008, O.tinta('#fbf6ea')), 0, 0.135, 0)));
peca('conta', 'palco', O => { const g = O.junta(); g.userData.letras = ['7', '×', '8', '=', '?', '56'].map((c, i) => { const l = O.letra(c, i > 3 ? '#ffd84a' : '#ffffff', i === 5 ? 0.17 : 0.155); g.add(l); return l; }); return g; });
const cartao = (O, fora, dentro, pinta) => { const g = O.junta(), faz = l => { const j = O.junta(), m = O.caixa(0.13, 0.17, 0.005, 0.002, O.tinta(fora, 0.7), 1), p = O.placa(0.122, 0.162, 160, (c, w, h) => { c.fillStyle = dentro; c.fillRect(0, 0, w, h); pinta(c, w, h, l); }); j.add(O.em(m, l * 0.065, 0, 0), O.em(p, l * 0.065, 0, 0.0032)); return j; }; const E = faz(-1), D = faz(1); g.add(E, D); g.userData.abre = a => { E.rotation.y = (1 - a) * PI / 2 * 0.98; D.rotation.y = -(1 - a) * PI / 2 * 0.98; }; g.userData.abre(1); return g; };
const coracao = (c, x, y, r, cor) => { c.fillStyle = cor; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.7, y - r * 0.1, x - r * 0.9, y - r * 1.3, x, y - r * 0.35); c.bezierCurveTo(x + r * 0.9, y - r * 1.3, x + r * 1.7, y - r * 0.1, x, y + r); c.fill(); };
peca('cartaoMae', 'cintura', O => { const g = cartao(O, '#ff6f9f', '#fff6ee', (c, w, h, l) => { if (l < 0) { c.fillStyle = '#c22a5e'; c.font = `900 ${w * 0.26}px Geist, system-ui, sans-serif`; c.textAlign = 'center'; c.fillText('Mãe', w / 2, h * 0.42); coracao(c, w / 2, h * 0.68, w * 0.15, '#ff5d7e'); } else { c.fillStyle = '#d9c4cc'; for (let i = 0; i < 6; i++) c.fillRect(w * 0.14, h * (0.2 + i * 0.12), w * (i % 2 ? 0.7 : 0.56), 6); } }); g.userData.flores = ['#ff5d7e', '#ffb52e', '#b06be8'].map((c, i) => { const f = O.junta(O.em(O.cano(0.003, 0.07, O.tinta('#2f9e52')), 0, 0.035, 0), O.em(florzinha(O, c, 0.026), 0, 0.075, 0.004)); g.add(O.em(f, (i - 1) * 0.052, 0.075, 0.01, 0, 0, -(i - 1) * 0.3)); return f; }); return g; });
peca('cartaoPai', 'cintura', O => O.junta(O.em(O.caixa(0.17, 0.2, 0.006, 0.003, O.tinta('#1f63d6', 0.7), 1), 0, 0, 0), O.em(O.placa(0.162, 0.192, 200, (c, w, h) => { c.fillStyle = '#1f63d6'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.font = `900 ${w * 0.3}px Geist, system-ui, sans-serif`; c.textAlign = 'center'; c.fillText('Pai', w / 2, h * 0.38); c.fillStyle = '#ffd84a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = w * (i % 2 ? 0.09 : 0.2); c.lineTo(w / 2 + cos(a) * r, h * 0.68 + sin(a) * r); } c.fill(); }), 0, 0, 0.0036)));
peca('gravata', 'cintura', O => {
  const f = new O.T.Shape(); f.moveTo(-0.014, 0); f.lineTo(0.014, 0); f.lineTo(0.032, -0.16); f.lineTo(0, -0.2); f.lineTo(-0.032, -0.16); const t = O.tinta('#1f63d6', 0.6), a = O.tinta('#ffd84a', 0.6), pano = O.junta(O.chapa(f, 0.004, t, 0.002)); for (let i = 0; i < 4; i++) pano.add(O.em(O.caixa(0.034 + i * 0.008, 0.009, 0.003, 0.001, a, 1), 0, -0.035 - i * 0.036, 0.0062, 0, 0, 0.42));
  const no = new O.T.Shape(); no.moveTo(-0.021, 0.014); no.lineTo(0.021, 0.014); no.lineTo(0.013, -0.02); no.lineTo(-0.013, -0.02); const g = O.junta(O.em(pano, 0, 0.365, 0.129), O.em(O.chapa(no, 0.01, t, 0.003), 0, 0.38, 0.126), ...[-1, 1].map(l => O.em(O.caixa(0.06, 0.03, 0.01, 0.003, O.tinta('#ffffff', 0.7), 1), l * 0.036, 0.398, 0.118, -0.2, 0, l * -0.5)), O.em(O.peca(new O.T.TorusGeometry(0.068, 0.01, 8, 32), O.tinta('#ffffff', 0.7)), 0, 0.41, 0.04, PI / 2)); g.userData.pano = pano; return g;
});
peca('vaso', 'palco', O => { const g = O.junta(O.torno([[0.052, 0], [0.072, 0.09], [0.084, 0.092], [0.086, 0.112], [0.074, 0.114], [0.07, 0.1], [0, 0.1]], O.tinta('#d2622c', 0.8), 32), O.em(O.cano(0.07, 0.006, O.tinta('#4a2f1e', 1)), 0, 0.1, 0)), v = O.tinta('#2f9e52', 0.65), pl = O.em(O.junta(O.em(O.cano(0.006, 0.2, O.tinta('#2a7d40')), 0, 0.1, 0)), 0, 0.1, 0); pl.userData = {}; g.userData.planta = pl; g.userData.folhas = []; for (let i = 0; i < 7; i++) { const b = O.bola(0.045, v, 14, 10); b.scale.set(1.15, 0.24, 0.55); const j = O.em(O.junta(O.em(b, 0.046, 0.012, 0, 0, 0, 0.35)), 0, 0.05 + i * 0.026, 0, 0, i * 2.4, 0); pl.add(j); g.userData.folhas.push(j); } g.add(pl); return g; });
peca('regador', 'maoD', O => { const a = O.lustro('#2a9fd6'), g = O.junta(O.cano(0.055, 0.1, a, 'y', 0.046), O.em(O.cano(0.014, 0.13, a, 'y', 0.009), -0.085, 0.02, 0, 0, 0, 0.95), O.em(O.cano(0.026, 0.012, a, 'y', 0.026), -0.142, 0.06, 0, 0, 0, 0.95), O.em(O.peca(new O.T.TorusGeometry(0.043, 0.008, 8, 24, PI), a), 0.03, 0.045, 0, 0, 0, -0.5)); g.userData.corpo = g; return O.em(O.junta(g), 0, 0.15, 0); });
for (const [n, cor] of [['lacoAmarelo', '#ffd000'], ['lacoRosa', '#ff5fa2'], ['lacoAzul', '#2196f3']]) peca(n, 'cintura', O => {
  const t = O.lustro(cor, 0.5), c = new O.T.CatmullRomCurve3([[-0.034, -0.06, 0.004], [-0.004, -0.004, 0.006], [0.021, 0.034, 0.003], [0.014, 0.056, 0], [0, 0.062, 0], [-0.014, 0.056, 0], [-0.021, 0.034, -0.002], [0.004, -0.004, -0.004], [0.034, -0.06, -0.003]].map(p => new O.T.Vector3(...p))), N = 60, L = 0.0095, P = [], I = [], F = [];
  for (let i = 0; i <= N; i++) { const p = c.getPoint(i / N), d = c.getTangent(i / N), nx = -d.y, ny = d.x, k = Math.hypot(nx, ny) || 1; for (const s of [-1, 1]) for (const z of [0, 0.004]) P.push(p.x + s * nx / k * L, p.y + s * ny / k * L, p.z + z); if (i < N) { const a = i * 4, b = a + 4; for (const [x, y] of [[1, 3], [3, 2], [2, 0], [0, 1]]) I.push(a + x, b + x, a + y, a + y, b + x, b + y); } }
  const g = new O.T.BufferGeometry(); g.setAttribute('position', new O.T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); t.side = O.T.DoubleSide; const m = O.peca(g, t); m.scale.setScalar(1.05); return O.junta(m);
});
