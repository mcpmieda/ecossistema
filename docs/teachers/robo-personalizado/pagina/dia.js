/* Movimentos do dia a dia no site: 8 adaptados do que o portal já tem e 12 novos. */
import { sin, cos, PI, abs, max, min, floor, vai, uma, mola, mistura, mao, maos, cenas, anda, gingado, pernas, troca, pulo, soma, pes, acaso, NA_CINTURA, NO_ALTO, NO_PEITO, OFERECE, ATRAS } from './base.js';
const ROYAL = ['#2d3290', '#4148b4', '#232879'], NOITE = ['#171b58', '#262c80', '#101347'], TURQUESA = ['#0e7480', '#1a929c', '#0a5c66'], OURO = ['#f0b02c', '#f8c95f', '#d99a17'], VERDE = ['#12805a', '#1f9c70', '#0d6748'], CEU = ['#5bb5ec', '#8bcdf5', '#3f9cd8'], LILAS = ['#6a55c8', '#8571dc', '#5542ad'];
const dia = (id, nome, ideia, selo, dur, resto) => ({ id, nome, ideia, selo, dur, grupo: 'dia', cor: ROYAL, parado: 1.2, ...resto });
const novo = (...a) => dia(a[0], a[1], a[2], 'novo', a[3], a[4]);
const adapt = (id, nome, ideia, de, dur, resto) => dia(id, nome, ideia, 'adaptado', dur, { de, ...resto });
const CONFETE = ['#ffd84a', '#ff6b8a', '#4fc0de', '#ffffff', '#5fd8a0', '#ff9a3c'];
/** Papel picado que sobe, abre e cai girando. */
export const confete = (R, t, { x = 0, y = 0.75, z = 0.1, n = 70, forca = 1.7, de = 0 } = {}) => {
  if (t < 0) return;
  for (let i = 0; i < n; i++) {
    const a = acaso(i) * 2 * PI, v = 0.35 + acaso(i, 2) * 0.65, k = 1 - Math.exp(-t * 2.2), X = x + cos(a) * v * 0.62 * k * forca / 1.7, Y = y + (0.55 + acaso(i, 3) * 0.5) * k * forca / 1.7 - 0.27 * t * t * (0.6 + acaso(i, 4) * 0.6), Z = z + sin(a) * v * 0.3 * k + 0.04 * sin(t * 4 + i);
    if (Y > 0.01) R.papel(de + i, X + 0.03 * sin(t * 5 + i), Y, Z, t * (3 + acaso(i, 5) * 5) + i, i, t * 4 * acaso(i, 6), 0.024, CONFETE[i % 6]);
  }
};

export const DIA = [
  novo('entrar', 'Entrar andando', 'Quando a página abre. Vem da beirada com passos de verdade.', 5, {
    vem: true, cor: ROYAL, perto: 2, parado: 4.2,
    dur: c => 1.9 * (c.meia + 0.35) + 2.4,
    pernas(t, c) { const x0 = -(c.meia + 0.35); return anda(t, x0, [{ ate: 0, ini: 0, fim: 1.9 * -x0 }]); },
    pose(t, c) { const g = this.pernas(t, c), f = 1.9 * (c.meia + 0.35), d = t - f; return { ...gingado(g), ...(d > 0.35 ? { ...mao(1, [0.25, 0.5, 0.08], [0.1 + 0.35 * sin(d * 9), 1, 0.05], 0.25), cock: 0.12, joy: 0.8, mouth: 0.4 } : { joy: 0.35 }) }; },
  }),
  novo('sair', 'Sair andando', 'Quando o professor fecha a ajuda. Dá tchau e vai embora.', 5, {
    cor: ROYAL, perto: 2, parado: 0.9, sai: true, dur: c => 1.3 + 1.9 * (c.meia + 0.35) + 0.5,
    pernas(t, c) { const x1 = c.meia + 0.35; return anda(t, 0, [{ ate: x1, ini: 1.5, fim: 1.5 + 1.9 * x1 }]); },
    pose(t, c) { const g = this.pernas(t, c), tchau = t < 1.2; return { ...gingado(g), ...(tchau ? { ...mao(-1, [0.25, 0.54, 0.07], [0.1 + 0.42 * sin(t * 10), 1, 0.05], 0.22), cock: 0.14, joy: 0.9, mouth: 0.5 * abs(sin(t * 8)) } : {}), ...(t > 2.2 && t < 3 ? { yaw: -1.15, joy: 0.6 } : {}) }; },
  }),
  adapt('acenar', 'Acenar', 'Dizer oi. Agora com a mão na cintura e o corpo todo no balanço.', 'Cumprimentar', 3.6, {
    cor: OURO, claro: true, perto: 1, parado: 1.3,
    pernas: t => { const s = 0.02 * sin(t * 5) * vai(t, 0.3, 0.7) * (1 - vai(t, 2.8, 3.2)); return pernas({ hx: s, hip: -0.012 * abs(sin(t * 5)), ...pes(0, 0) }); },
    pose: t => cenas(t, [
      [0, { ...mao(1, [0.28, 0.12, 0.1], [0.4, -0.6, 0.3], 0), cock: -0.08, lids: 0.3 }],
      [0.28, t => ({ ...mao(1, [0.27 + 0.05 * sin(t * 9.5), 0.56, 0.08], [0.12 + 0.5 * sin(t * 9.5), 1, 0.05], 0.34), ...mao(-1, ...NA_CINTURA), cock: 0.16, tilt: 0.05 * sin(t * 5), yaw: 0.06, joy: 0.95, mouth: 0.7 * abs(sin(t * 7)) })],
      [2.9, { ...mao(-1, ...NA_CINTURA), nod: 0.14, joy: 1 }]]),
  }),
  novo('vidro', 'Bater na tela', 'Aviso importante: chega bem perto e bate no vidro.', 6.4, {
    cor: TURQUESA, perto: 1, parado: 1.75, objetos: ['toques'],
    pernas: t => anda(t, 0, [{ z: 0.62, ini: 0.15, fim: 1.25 }, { z: 0, ini: 4.7, fim: 6, costas: false }], { C: 0.26 }),
    pose(t) { const g = this.pernas(t), b = t > 1.4 && t < 2.6, tx = b ? max(0, sin((t - 1.4) * 2 * PI * 2.5)) : 0; return { ...gingado(g, 0.07), ...cenas(t, [[0, {}], [1.2, { ...mao(1, [0.15, 0.42, 0.17 + 0.11 * tx], [-0.1, 0.25, 1], -0.1), lean: 0.07 + 0.02 * tx, pupil: 1.15, lids: 0 }], [2.7, { ...mao(1, [0.235, 0.545, 0.07], [-0.12, 1, 0.1], 0.36), cock: 0.2, yaw: -0.1, pupil: 1.2 }], [3.7, { ...mao(1, [0.24, 0.5, 0.12], [0.1 + 0.3 * sin(t * 11), 1, 0.1], 0.3), joy: 0.9, mouth: 0.5 }], [4.6, { joy: 0.4 }]]) }; },
    faz(t, R) { const g = R.o('toques'); g.children.forEach((a, i) => { const f = [0, 1, 2].map(k => t - 1.5 - k * 0.4).filter(v => v >= 0).pop() ?? 9, k = f / 0.38; a.visible = k < 1; a.position.set(0.1, 0.87, 0.98); a.rotation.z = -PI * 0.02 + 0.0; a.scale.setScalar(0.5 + k * 0.9); a.material.opacity = 1 - k; }); },
  }),
  adapt('ideia', 'Pensar e ter uma ideia', 'Pensa batendo o pé e a antena acende quando descobre.', 'Pensar', 5.2, {
    cor: NOITE, perto: 1, parado: 3.5, objetos: ['raios'],
    pernas: t => { const p = pulo(t, 3.05, 0.09, 0.36), b = t < 2.5 ? 0.28 * max(0, sin(t * 7)) : p.bico; return pernas({ hop: p.hop, hip: p.hip, hx: -0.015 * (1 - vai(t, 2.4, 2.8)), e: [-0.088, 0, 0, 0, p.bico], d: [0.088 + 0.012, 0, 0.01, 0.12, -b] }); },
    pose: t => cenas(t, [
      [0, t => ({ ...mao(-1, [0.1, 0.365 + 0.006 * sin(t * 7), 0.17], [-0.42, 0.9, -0.12], 0.05), ...mao(1, [0.09, 0.17, 0.17], [-0.95, 0.12, 0.1], 0.02), cock: -0.22, nod: -0.16, yaw: 0.2 * sin(t * 1.6), pupil: 0.8, gaze: 0 })],
      [2.55, { ...maos([0.18, 0.1, 0.15], [-0.2, 0.8, 0.4], 0), lids: 1, nod: 0.18, gaze: 0 }],
      [3.0, { ...mao(1, [0.19, 0.62, 0.06], [0.02, 1, 0.05], -0.12), ...mao(-1, [0.28, 0.2, 0.12], [0.6, 0.6, 0.3], 0.3), lids: 0, pupil: 1.25, joy: 0.35, mouth: 0.8, cock: 0.06, bulbo: 3 }],
      [4.1, t => ({ ...mao(1, [0.19, 0.58 + 0.03 * sin(t * 12), 0.08], [0.02, 1, 0.05], -0.12), ...mao(-1, ...NA_CINTURA), joy: 0.9, mouth: 0.4, bulbo: 2.4 })]]),
    faz(t, R) { const g = R.o('raios'), k = mola(t, 3.0, 3.3) * (1 - vai(t, 4.8, 5.1)); g.visible = k > 0.01; g.scale.setScalar(max(0.001, k * (1 + 0.08 * sin(t * 14)))); },
  }),
  novo('carimbo', 'Carimbar “salvo”', 'A nota foi gravada: carimba e mostra o papel.', 5, {
    cor: VERDE, perto: 1, parado: 3.6, objetos: ['folha', 'carimbo'], firme: 1.7,
    palavra: t => (t > 1.55 ? 'SALVO' : null),
    pernas: t => pernas({ hip: 0.012 * uma(t, 0.6, 0.6) - 0.045 * uma(t, 1.42, 0.35) }),
    pose: t => ({ ...mao(-1, [0.17, 0.12, 0.17], [-0.62, 0.72, 0.3], 0.06), ...cenas(t, [
      [0, { ...mao(1, [0.24, 0.3, 0.24], [-0.3, -0.7, -0.4], 0.02), nod: 0.24, gaze: 0 }],
      [0.6, { ...mao(1, [0.2, 0.58, 0.22], [-0.25, -0.7, -0.35], 0.02), nod: -0.05, lean: -0.05, lids: 0, gaze: 0 }],
      [1.4, { ...mao(1, [0.055, 0.29, 0.36], [-0.1, -0.68, -0.72], 0.02), nod: 0.3, lean: 0.12, lids: 0.5, gaze: 0 }],
      [2.1, { ...mao(1, [0.26, 0.34, 0.22], [0.2, 0.9, 0.2], 0.02), nod: 0.12, gaze: 0.3 }],
      [2.6, t => ({ ...mao(1, [0.27, 0.26, 0.14], [0.35, 0.85, 0.2], 0.02), ...mao(-1, [0.2, -0.02, 0.235], [-0.3, 0.92, 0.12], 0.06), joy: 0.9, mouth: 0.6, cock: -0.12 })]]) }),
    faz(t, R) { const f = R.o('folha'), k = vai(t, 2.15, 2.7); f.position.set(mistura(-0.02, -0.065, k), mistura(0.14, 0.115, k) - 0.02 * uma(t, 1.42, 0.25), mistura(0.215, 0.265, k)); f.rotation.set(mistura(-0.75, -0.06, k), 0, mistura(0, 0.07, k)); f.userData.visto.visible = t > 1.5; },
  }),
  adapt('comemorar', 'Comemorar pulando', 'Turma completa: agacha, pula, gira no ar e solta papel picado.', 'Comemorar', 4.6, {
    cor: LILAS, perto: 2, parado: 1.62,
    pernas: t => { const p = soma(pulo(t, 0.55, 0.15, 0.46), pulo(t, 1.45, 0.24, 0.62)), g = 2 * PI * vai(t, 1.42, 2.1); return pernas({ hop: p.hop, hip: p.hip, face: g, ...pes(g, p.bico, 1 + 0.35 * uma(t, 0.55, 0.46)) }); },
    pose: t => cenas(t, [
      [0, { ...maos([0.25, 0.04, -0.05], [0.25, -0.8, -0.4], 0), nod: 0.12, joy: 0.4 }],
      [0.5, { ...maos([0.27, 0.6, 0.04], [0.28, 1, 0], 0.34), nod: -0.12, joy: 1, mouth: 1 }],
      [1.05, { ...maos([0.25, 0.08, 0.02], [0.2, -0.7, -0.1], 0), joy: 1 }],
      [1.42, { ...maos([0.25, 0.62, 0.04], [0.16, 1, 0], 0.34), nod: -0.16, joy: 1, mouth: 1 }],
      [2.35, t => ({ ...mao(-1, [0.25, 0.5 + 0.08 * sin(t * 11), 0.08], [0.15, 1, 0], 0.3), ...mao(1, [0.25, 0.5 - 0.08 * sin(t * 11), 0.08], [0.15, 1, 0], 0.3), tilt: 0.05 * sin(t * 11), joy: 1, mouth: 0.8 })]]),
    faz: (t, R) => confete(R, t - 1.5, { y: 0.7, n: 90 }),
  }),
  adapt('mostrar', 'Mostrar onde tocar', 'Dá um passo, aponta duas vezes e olha de volta para você.', 'Mostrar o caminho', 4.6, {
    cor: TURQUESA, perto: 1, parado: 1.5, objetos: ['anel'],
    pernas: t => { const k = vai(t, 0.1, 0.6) - vai(t, 3.9, 4.4), a = pernas({ bx: 0 }), b = pernas({ bx: -0.1, hx: 0.02, roll: 0 }); return troca(a, b, max(0, min(1, k))); },
    pose: t => cenas(t, [
      [0, { ...mao(1, [0.16, 0.3, 0.12], [-0.3, 0.8, 0.3], 0), yaw: 0.2, cock: 0.05 }],
      [0.45, t => ({ ...mao(1, [0.36 + 0.035 * max(0, sin((t - 0.45) * 8)), 0.46, 0.1], [1, 0.42, 0.05], -0.14), ...mao(-1, ...NA_CINTURA), yaw: 0.55, nod: -0.14, tilt: -0.05, turn: 0.18, gaze: 0, pupil: 1.1 })],
      [2.1, { ...mao(1, [0.38, 0.46, 0.1], [1, 0.42, 0.05], -0.14), ...mao(-1, [0.2, 0.22, 0.24], [0.1, 0.7, 0.7], 0.3), yaw: -0.05, cock: -0.14, turn: 0.1, joy: 0.8, mouth: 0.4 }],
      [3.8, { joy: 0.5 }]]),
    faz(t, R) { const g = R.o('anel'), [a, b] = g.children, k = (t * 1.3) % 1, v = mola(t, 0.6, 0.95) * (1 - vai(t, 3.8, 4.1)), x = min(0.6, R.meia - 0.1); g.visible = v > 0.01; g.position.set(x, 1.02, 0.1); a.scale.setScalar(max(0.001, v * 0.8)); b.scale.setScalar(max(0.001, v * (0.8 + k))); b.material.opacity = 1 - k; },
  }),
  adapt('procurar', 'Procurar pela tela', 'Pesquisa: anda com a lupa de um lado ao outro até achar.', 'Procurar com a lupa', 7.4, {
    cor: OURO, claro: true, perto: 2, parado: 1.6, objetos: ['lupa'],
    pernas: (t, c) => { const a = min(0.42, c.meia - 0.3); const g = anda(t, 0, [{ ate: -a, ini: 0.4, fim: 1.6 }, { ate: a * 0.75, ini: 2.4, fim: 4.3 }, { ate: 0, ini: 6.0, fim: 6.9 }], { C: 0.24, vira: 0.8 }), p = pulo(t, 4.95, 0.07, 0.34); return { ...g, hop: p.hop, hip: g.hip - 0.035 * (1 - vai(t, 4.6, 4.8)) + p.hip }; },
    pose(t, c) { const g = this.pernas(t, c), achou = t > 4.75, x = 0.012 + 0.02 * sin(t * 2.1), y = 0.6 + 0.012 * sin(t * 3.1); return achou
      ? { ...mao(1, [0.3, 0.29, 0.18], [0, 1, 0.03], -0.06), ...mao(-1, ...NO_ALTO), px: 0.3, py: 0.515, pz: 0.2, joy: 0.9, mouth: 0.8, lids: 0, cock: -0.1, turn: -g.face * 0.3 }
      : { ...gingado(g, 0.05), ...mao(1, [x + 0.128, y - 0.182, 0.215], [-0.55, 0.84, 0.05], -0.06), px: x, py: y, pz: 0.225, lean: 0.14, nod: 0.12 + 0.05 * sin(t * 2), yaw: 0.22 * sin(t * 2.3) - g.face * 0.3, pupil: 1.12, lids: 0, gaze: 0 }; },
    faz(t, R) { const f = R.o('lupa'); f.rotation.z = -0.68 * vai(t, 4.75, 4.95); },
  }),
  novo('malabares', 'Malabarismo', 'Enquanto a página carrega. A última cai na cabeça.', 6.6, {
    cor: LILAS, perto: 1, parado: 2.02, objetos: ['bolinhas'], firme: 2.6,
    pernas: t => pernas({ hip: -0.012 + 0.012 * sin(t * PI / 0.42), hx: 0.008 * sin(t * PI / 0.42) }),
    pose(t) { const T = 0.42, h = s => { let q = (t / T - s) % 2; if (q < 0) q += 2; return { x: 0.16 - 0.05 * cos(PI * q), y: 0.19 - (q > 1 ? 0.045 * sin(PI * (q - 1)) : 0) }; }, E = h(0), D = h(1), fim = t > 5.05;
      return fim ? cenas(t, [[0, { ...maos([0.2, 0.2, 0.22], [0.3, 0.8, 0.5], 0.34), nod: -0.2, lids: 0, pupil: 1.2, gaze: 0 }], [5.5, { ...maos([0.2, 0.2, 0.22], [0.3, 0.8, 0.5], 0.34), nod: 0.3, lids: 1, cock: 0.1 }], [5.95, { ...maos([0.24, 0.16, 0.17], [0.42, 0.8, 0.4], 0.3), joy: 0.9, cock: 0.18, mouth: 0.5 }]]) : { ...mao(-1, [E.x, E.y, 0.2], [0, 1, 0.22], 0.3), ...mao(1, [D.x, D.y, 0.2], [0, 1, 0.22], 0.3), nod: -0.17, yaw: 0.12 * sin(t * PI / T), pupil: 0.95, joy: 0.3, gaze: 0 }; },
    faz(t, R) { const T = 0.42, g = R.o('bolinhas'), fim = 5.04; g.children.forEach((b, i) => {
      const x = t / T - i, n = max(0, floor(x / 3)), p = x - n * 3, j = i + 3 * n, de = j % 2 ? 1 : -1, H = q => ({ x: 0.16 - 0.05 * cos(PI * q), y: 0.19 - (q > 1 ? 0.045 * sin(PI * (q - 1)) : 0) });
      let X, Y; if (x < 0) { const q = H(0); X = (i % 2 ? 1 : -1) * q.x; Y = 0.335 + (i === 2 ? 0.05 : 0); if (i === 2) X = -0.13; } else if (p < 2) { const u = p / 2; X = mistura(de * 0.11, -de * 0.21, u); Y = 0.345 + 0.5 * 4 * u * (1 - u); } else { const q = H(p - 1); X = -de * q.x; Y = q.y + 0.155; }
      b.position.set(X, Y, 0.245); b.visible = true;
      if (t > fim) { const u = t - fim; if (i === 1) { const cai = min(1, u / 0.42); b.position.set(cai < 1 ? mistura(0.1, 0.03, cai) : 0.03 + (u - 0.42) * 0.62, cai < 1 ? 0.95 - 0.21 * cai * cai : 0.74 + 0.5 * (u - 0.42) - 2.2 * (u - 0.42) ** 2, 0.05 + (cai < 1 ? 0 : (u - 0.42) * 0.3)); } else { const l = i ? 1 : -1; b.position.set(l * mistura(0.16, 0.22, vai(u, 0, 0.4)), mistura(0.345, 0.35, vai(u, 0, 0.3)), 0.25); } }
    }); },
  }),
  novo('imprimir', 'Imprimir um papel', 'Baixar ou imprimir: o papel sai pela boca e ele entrega.', 5.8, {
    cor: CEU, claro: true, perto: 1, parado: 2.3, objetos: ['tira', 'papelNaMao'],
    pernas: t => pernas({ hx: t < 2.5 ? 0.003 * sin(t * 60) : 0, hip: -0.02 * uma(t, 3.0, 0.4) }),
    pose: t => cenas(t, [
      [0, { ...maos([0.23, 0.12, 0.1], [-0.8, -0.3, 0.2], 0.05), lids: 0.5, nod: 0.05 }],
      [0.4, t => ({ ...mao(-1, ...NA_CINTURA), ...mao(1, ...NA_CINTURA), nod: 0.02 + 0.03 * abs(sin(t * 14)), mouth: 1, pupil: 0.85 + 0.1 * sin(t * 14), gaze: 0, lids: 0.3 })],
      [2.35, { ...mao(-1, ...NA_CINTURA), ...mao(1, [0.09, 0.2, 0.2], [-0.4, 0.95, -0.12], 0.3), nod: 0.1, gaze: 0, mouth: 0.5 }],
      [2.95, { ...mao(-1, ...NA_CINTURA), ...mao(1, [0.09, 0.17, 0.21], [-0.4, 0.95, -0.12], 0), nod: 0.14, lids: 0.6, gaze: 0 }],
      [3.2, { ...mao(1, [0.24, 0.2, 0.26], [0.16, 1, 0.15], 0), nod: -0.1, lids: 0, joy: 0.3 }],
      [3.7, t => ({ ...mao(1, [0.23, 0.19 + 0.012 * sin(t * 6), 0.29], [0.1, 1, 0.2], 0), ...mao(-1, [0.22, 0.2, 0.2], [0.2, 0.7, 0.6], 0.3), cock: -0.14, joy: 0.9, mouth: 0.4, lean: 0.05 })]]),
    faz(t, R) { const a = R.o('tira'), b = R.o('papelNaMao'), sai = min(1, max(0, (t - 0.5) / 1.8)), degrau = (floor(sai * 9) + vai(sai * 9 % 1, 0.3, 0.8)) / 9; a.visible = t < 3.12 && sai > 0; a.scale.y = max(0.001, min(1, degrau)); a.children[0].rotation.x = 0.1; b.visible = t >= 3.12; b.rotation.set(0, 0, -0.12); },
  }),
  novo('sinal', 'Procurar sinal', 'Sem internet: procura até achar e fica parado na pose.', 6.6, {
    cor: NOITE, perto: 2, parado: 5.1,
    pernas: t => { const g = anda(t, 0, [{ ate: -0.16, ini: 1.2, fim: 1.75 }, { ate: 0.04, ini: 2.5, fim: 3.2 }], { C: 0.22, vira: 0.7 }), k = vai(t, 3.7, 4.2) * (1 - vai(t, 6.1, 6.5)); return { ...g, hx: g.hx + 0.075 * k, roll: -0.1 * k, e: k > 0 ? [-0.1 - 0.1 * k, 0.12 * k, -0.02 * k, -0.2 * k, 0.5 * k] : g.e }; },
    pose(t) { const g = this.pernas(t); return { ...gingado(g, 0.05), ...cenas(t, [
      [0, { ...mao(1, [0.15, 0.6, 0.02], [-0.42, 0.9, 0], 0.05), lids: 0.4, cock: -0.12, nod: 0.05 }],
      [0.45, { ...mao(1, [0.19, 0.57, 0.02], [-0.7, 0.75, 0], 0), cock: -0.05 }],
      [0.7, { ...mao(1, [0.15, 0.6, 0.02], [-0.42, 0.9, 0], 0), cock: -0.16, lids: 0.6 }],
      [1.1, t => ({ ...mao(1, [0.24, 0.56, 0.08], [0.15 * sin(t * 4), 1, 0.1], 0.3), nod: -0.25, yaw: 0.35 * sin(t * 2.2), gaze: 0, pupil: 0.9 })],
      [3.7, t => ({ ...mao(1, [0.34, 0.6, 0.04], [0.55, 1, 0], 0.3), ...mao(-1, [0.4, 0.3, 0.02], [1, 0.25, 0], 0.25), tilt: -0.12, cock: 0.1, nod: -0.12, yaw: 0.2, lids: 0, pupil: 1.2, gaze: 0 })],
      [4.7, t => ({ ...mao(1, [0.34, 0.6, 0.04], [0.55, 1, 0], 0.3), ...mao(-1, [0.4, 0.3 + 0.02 * sin(t * 13), 0.02], [1, 0.25, 0], 0.25), tilt: -0.12, cock: 0.18, yaw: -0.05, joy: 0.75, mouth: 0.5, gaze: 0 })],
      [6.1, { joy: 0.5 }]]) }; },
    tela: t => (c, w, h) => { const achou = t > 4.6, n = achou ? min(4, floor((t - 4.6) * 8) + 1) : t > 3.7 ? 1 : 0; for (let i = 0; i < 4; i++) { const H = 18 + i * 17; c.globalAlpha = i < n ? 1 : 0.22; c.fillRect(96 + i * 30, 86 - H, 20, H); } c.globalAlpha = 1; if (!achou && floor(t * 2.4) % 2) { c.lineWidth = 7; c.strokeStyle = '#ff7a86'; c.beginPath(); c.moveTo(62, 32); c.lineTo(84, 54); c.moveTo(84, 32); c.lineTo(62, 54); c.stroke(); } },
  }),
  novo('tempo', 'Avisar do tempo', 'O prazo está acabando: a contagem no peito e o pé batendo.', 5.4, {
    cor: OURO, claro: true, perto: 2, parado: 1.4,
    pernas: t => { const b = t < 3.6 ? -0.42 * max(0, sin(t * 11)) : 0; return pernas({ hx: -0.018, e: [-0.088, 0, 0, 0, 0], d: [0.115, 0, 0.03, 0.25, b] }); },
    pose: t => cenas(t, [
      [0, t => ({ ...mao(-1, [0.13, 0.17, 0.2], [0.65, 0.72, -0.1], -0.1), ...mao(1, [0.15, 0.16, 0.2], [-0.62, 0.74, -0.1], -0.1), nod: 0.1, cock: 0.08 * sin(t * 2), lids: 0.24, pupil: 1.05 })],
      [2.2, t => ({ ...mao(-1, ...NA_CINTURA), ...mao(1, [0.21, 0.34 + 0.02 * sin(t * 11), 0.2], [-0.2, 1, 0.12], -0.12), nod: 0.03, cock: -0.12, lids: 0.3 })],
      [3.6, t => ({ ...mao(-1, [0.22, 0.24, 0.2], [0.2, 0.8, 0.5], 0.3), ...mao(1, [0.28 - 0.08 * abs(sin(t * 7)), 0.36, 0.2 - 0.05 * abs(sin(t * 7))], [0.3 - 0.8 * abs(sin(t * 7)), 0.9, 0.2], 0.2), joy: 0.5, mouth: 0.6, lean: 0.05 })]]),
    palavra: t => `0:${String(max(0, 59 - floor(t * 2))).padStart(2, '0')}`,
  }),
  novo('livros', 'Sentar nos livros', 'Descansar entre um pedido e outro, balançando as pernas.', 7, {
    cor: CEU, claro: true, perto: 2, parado: 2.6, objetos: ['livros'],
    pernas: t => { const s = vai(t, 0.75, 1.15) * (1 - vai(t, 6.2, 6.6)), p = pulo(t, 0.7, 0.1, 0.4), q = pulo(t, 6.25, 0.04, 0.32), b = a => 0.13 + 0.05 * sin(t * 4.2 + a), k = a => 0.045 + 0.035 * sin(t * 4.2 + a); return pernas({ hop: (p.hop + q.hop), hip: mistura(p.hip + q.hip, -0.185, s), senta: s, e: [-0.088, mistura(0, k(0), s), mistura(0, b(0), s), 0, mistura(p.bico, 0.1 + 0.25 * sin(t * 4.2), s)], d: [0.088, mistura(0, k(PI), s), mistura(0, b(PI), s), 0, mistura(p.bico, 0.1 + 0.25 * sin(t * 4.2 + PI), s)] }); },
    pose: t => cenas(t, [
      [0, { ...maos([0.25, 0.02, -0.06], [0.2, -0.8, -0.3], 0), nod: 0.2, yaw: 0.25, gaze: 0 }],
      [0.7, { ...maos([0.28, 0.3, 0.05], [0.6, 0.5, 0], 0.3), lids: 0, nod: -0.05 }],
      [1.3, t => ({ ...maos([0.205, 0.0, 0.07], [0.12, -1, 0.1], 0.05), cock: 0.12 * sin(t * 2.1), tilt: 0.05 * sin(t * 2.1), joy: 0.6, mouth: 0.35 + 0.3 * abs(sin(t * 4.2)), yaw: 0.18 * sin(t * 0.9) })],
      [4.4, t => ({ ...mao(-1, [0.205, 0.0, 0.07], [0.12, -1, 0.1], 0.05), ...mao(1, [0.24, 0.42, 0.16], [0.1 + 0.3 * sin(t * 9), 1, 0.1], 0.3), cock: -0.1, joy: 0.9 })],
      [5.8, { ...maos([0.25, 0.1, -0.02], [0.2, -0.8, -0.1], 0), nod: 0.15 }]]),
  }),
  adapt('dormir', 'Dormir e acordar assustado', 'Ninguém usa a página. No toque, acorda e disfarça.', 'Cochilar', 8.4, {
    cor: NOITE, perto: 1, parado: 4.6, objetos: ['zzz'],
    pernas: t => { const s = vai(t, 1.8, 3.4) * (1 - vai(t, 6.0, 6.08)), p = pulo(t, 6.02, 0.1, 0.34); return pernas({ hip: -0.055 * s - 0.006 * sin(t * 1.6) * s + (t > 6.3 ? p.hip : 0), hop: p.hop, hx: 0.012 * s, roll: 0.03 * s, ...pes(0, p.bico) }); },
    pose: t => cenas(t, [
      [0, t => ({ ...mao(1, [0.1, 0.375, 0.2], [-0.4, 0.9, -0.05], 0.1), lids: 0.55 + 0.45 * uma(t, 0.4, 1.2), mouth: uma(t, 0.3, 1.4), nod: -0.12, gaze: 0 })],
      [1.8, { nod: 0.14, lids: 0.7, cock: 0.05, gaze: 0 }], [2.3, { nod: 0.05, lids: 0.45, cock: 0, gaze: 0 }], [2.8, { nod: 0.24, lids: 0.9, cock: 0.12, gaze: 0 }],
      [3.4, t => ({ nod: 0.38 + 0.03 * sin(t * 1.6), lids: 1, cock: 0.2, lean: 0.05, tilt: 0.03, gaze: 0, lz: 0.07, rz: 0.07 })],
      [6.0, { ...maos([0.3, 0.42, 0.05], [0.7, 0.8, 0], 0.4), nod: -0.2, lids: 0, pupil: 1.35, mouth: 1, gaze: 0 }],
      [6.5, { ...maos([0.26, 0.2, 0.1], [0.4, 0.4, 0.3], 0.2), yaw: -0.5, lids: 0, pupil: 1.2, gaze: 0 }], [6.95, { ...maos([0.26, 0.2, 0.1], [0.4, 0.4, 0.3], 0.2), yaw: 0.5, lids: 0, pupil: 1.2, gaze: 0 }],
      [7.4, t => ({ ...mao(1, [0.12, 0.62, 0.1], [-0.55, 0.85, 0], 0.05), ...mao(-1, ...ATRAS), cock: -0.12, joy: 0.85, yaw: 0.12 * sin(t * 3) })]]),
    faz(t, R) { const g = R.o('zzz'); g.children.forEach((z, i) => { const k = ((t - 3.6 - i * 0.75) / 2.25) % 1, on = t > 3.6 + i * 0.75 && t < 6.0; z.visible = on; z.position.set(0.15 + k * 0.2 + 0.03 * sin(k * 7), 1.05 + k * 0.26, 0.16); z.scale.setScalar(0.45 + k * 0.8); z.material.opacity = uma(k, 0, 1); z.rotation.z = -0.15; }); },
  }),
  adapt('espiar', 'Espiar pela beirada', 'Tem novidade: aparece na borda, some e volta.', 'Esconder', 7.2, {
    cor: LILAS, perto: 2, parado: 3.0, vem: true,
    pernas: (t, c) => { const f = c.meia, k = t < 5 ? 0 : 1; if (k) { const g = anda(t, f + 0.3, [{ ate: 0, ini: 5.1, fim: 5.1 + 1.5 * (f + 0.3) }], { C: 0.3 }); return g; } const e = vai(t, 0.5, 1.1) - vai(t, 1.9, 2.1) + vai(t, 2.6, 2.85) - vai(t, 4.3, 4.6); return pernas({ bx: f + 0.3, roll: 0.46 * e }); },
    dur: c => 5.1 + 1.5 * (c.meia + 0.3) + 1,
    pose(t, c) { const g = this.pernas(t, c); return t < 5 ? { ...mao(-1, [0.26, 0.36, 0.14], [0.5, 0.8, 0.2], 0.1), cock: 0.16, yaw: -0.25, lids: t > 1.4 && t < 1.7 ? 0.7 : 0, pupil: 1.2, joy: t > 3.3 ? 0.8 : 0, gaze: 0, ...(t > 3.2 && t < 4.3 ? mao(-1, [0.3, 0.42, 0.14], [0.4 + 0.4 * sin(t * 11), 1, 0.1], 0.3) : {}) } : { ...gingado(g), joy: 0.7, mouth: 0.3 }; },
  }),
  adapt('dancar', 'Dançar', 'Só por alegria: passo para os lados, braços de robô e giro.', 'Dançar', 6.4, {
    cor: ['#b3247a', '#cf3f95', '#931a63'], perto: 2, parado: 1.35, firme: 1.5,
    pernas: t => { const w = PI / 0.42, s = sin(t * w), solo = t < 4.5, g = 2 * PI * vai(t, 4.55, 5.35), pisa = abs(sin(t * w * 1.5)); return solo ? pernas({ hx: 0.045 * s, hip: -0.03 * abs(cos(t * w)) - 0.008, roll: 0.03 * s, e: [-0.1, 0.05 * max(0, s), 0, -0.15, 0.3 * max(0, s)], d: [0.1, 0.05 * max(0, -s), 0, 0.15, 0.3 * max(0, -s)] }) : pernas({ face: g, hip: -0.02 * uma(t, 4.5, 0.9), e: [-0.088 * cos(g), t < 5.4 ? 0.025 * pisa : 0, 0.088 * sin(g), g, 0], d: [0.088 * cos(g), t < 5.4 ? 0.025 * (1 - pisa) : 0, -0.088 * sin(g), g, 0] }); },
    pose: t => { const b = floor(t / 0.42) % 8; return t > 5.4 ? { ...mao(1, [0.27, 0.6, 0.04], [0.35, 1, 0], -0.1), ...mao(-1, ...NA_CINTURA), cock: 0.16, joy: 1, mouth: 0.7 } : t > 4.5 ? { ...maos([0.34, 0.33, 0], [1, 0.05, 0], 0.2), joy: 1 } : { ...[
      [mao(-1, [0.27, 0.4, 0.1], [0.1, 1, 0.1], 0), mao(1, [0.27, 0.2, 0.1], [0.1, -1, 0.1], 0)], [mao(-1, [0.27, 0.2, 0.1], [0.1, -1, 0.1], 0), mao(1, [0.27, 0.4, 0.1], [0.1, 1, 0.1], 0)],
      [mao(-1, [0.27, 0.4, 0.1], [0.1, 1, 0.1], 0), mao(1, [0.27, 0.2, 0.1], [0.1, -1, 0.1], 0)], [mao(-1, [0.36, 0.33, 0.04], [1, 0, 0], 0.2), mao(1, [0.36, 0.33, 0.04], [1, 0, 0], 0.2)],
      [mao(-1, [0.1, 0.3, 0.22], [0.9, 0.05, 0.1], 0), mao(1, [0.36, 0.36, 0.06], [1, 0.1, 0.1], 0)], [mao(-1, [0.36, 0.36, 0.06], [1, 0.1, 0.1], 0), mao(1, [0.1, 0.3, 0.22], [0.9, 0.05, 0.1], 0)],
      [mao(-1, [0.25, 0.58, 0.04], [0.1, 1, 0], 0.3), mao(1, [0.25, 0.58, 0.04], [0.1, 1, 0], 0.3)], [mao(-1, ...NA_CINTURA), mao(1, ...NA_CINTURA)]][b].reduce((a, x) => ({ ...a, ...x }), {}), cock: (b % 2 ? 1 : -1) * 0.12, yaw: b === 4 ? 0.5 : b === 5 ? -0.5 : 0, joy: 0.85, mouth: 0.5, gaze: 0.2 }; },
  }),
  novo('tropecar', 'Tropeçar e disfarçar', 'Deu erro na página, mas nada se perdeu.', 6.6, {
    cor: TURQUESA, perto: 2, parado: 2.2, vem: true, dur: c => 1.7 * (c.meia + 0.2) + 4.6,
    pernas(t, c) { const x0 = -(c.meia + 0.35), T = 1.7 * (c.meia + 0.2), xt = -0.15, u = t - T; if (u < 0) return anda(t, x0, [{ ate: xt, ini: 0, fim: T }]);
      const g = anda(u, xt, [{ ate: 0.05, ini: 0, fim: 0.95 }], { C: 0.13, alto: 0.05 }), cai = uma(u, 0, 1); return { ...g, hip: g.hip - 0.07 * cai, roll: -0.13 * cai }; },
    pose(t, c) { const g = this.pernas(t, c), u = t - 1.7 * (c.meia + 0.2); return u < 0 ? { ...gingado({ fase: 0, m: 0, ...g }), joy: 0.7, nod: -0.05, mouth: 0.4 } : { ...cenas(u, [
      [0, u => ({ ...mao(-1, [0.32, 0.4 + 0.14 * sin(u * 17), 0.1 * cos(u * 17)], [0.8, 0.5 * sin(u * 17), 0.2], 0.35), ...mao(1, [0.32, 0.4 - 0.14 * sin(u * 17), -0.1 * cos(u * 17)], [0.8, -0.5 * sin(u * 17), 0.2], 0.35), lean: 0.3, nod: -0.2, lids: 0, pupil: 1.4, mouth: 1, gaze: 0 })],
      [0.95, { ...maos([0.3, 0.16, 0.08], [0.5, -0.4, 0.2], 0.3), lids: 0, pupil: 1.2, gaze: 0 }],
      [1.5, { nod: 0.34, yaw: -0.5, lids: 0.15, gaze: 0, cock: -0.08 }], [2.4, { yaw: 0.45, lids: 0, pupil: 1.1, gaze: 0 }],
      [2.9, u => ({ ...maos([0.2, 0.08, -0.14], [-0.85, 0.1, -0.35], 0), nod: -0.12, cock: 0.1 * sin(u * 5), tilt: 0.04 * sin(u * 5), joy: 0.5, mouth: 0.5, gaze: 0 })]]) }; },
  }),
  novo('nao', 'Dizer não', 'Fora do prazo ou sem permissão: balança a cabeça e a garra.', 3.8, {
    cor: ROYAL, perto: 1, parado: 1.1,
    pernas: t => { const k = vai(t, 0.05, 0.4); return pernas({ hx: -0.018 * k, hip: -0.01, ...pes(0, 0, 1.15) }); },
    pose: t => cenas(t, [
      [0, { ...mao(1, [0.2, 0.3, 0.16], [-0.2, 0.8, 0.2], 0), ...mao(-1, ...NA_CINTURA), nod: -0.06 }],
      [0.3, t => ({ ...mao(1, [0.19 + 0.045 * sin(t * 10), 0.36, 0.24], [0.42 * sin(t * 10), 1, 0.15], -0.14), ...mao(-1, ...NA_CINTURA), yaw: 0.3 * sin(t * 7.4), lids: 0.3, tilt: -0.03, gaze: 0 })],
      [2.5, t => ({ ...maos([0.13, 0.2, 0.22], [-0.92, 0.3, 0.05], 0), nod: 0.12, cock: 0.1, lids: 0.34 })]]),
    palavra: t => (t > 0.3 ? 'NÃO' : null),
  }),
  novo('voar', 'Voar com os foguetes', 'Trocar de página: liga os foguetes dos pés, sobe e pousa.', 7.4, {
    cor: NOITE, perto: 2, parado: 2.3, objetos: ['fogoE', 'fogoD'],
    pernas: (t) => { const sobe = 0.2 * vai(t, 1.0, 1.7) + 0.018 * sin(t * 5) * vai(t, 1.6, 2) * (1 - vai(t, 3, 3.2)), vai1 = t > 3.2 ? 3.4 * (t - 3.2) ** 2 * 0.9 : 0, volta = t > 4.8, y = volta ? 1.5 * (1 - vai(t, 4.8, 6.2)) ** 1.6 : sobe + vai1 - 0.04 * uma(t, 2.95, 0.3); return pernas({ hop: max(0, y), hip: -0.1 * uma(t, 0.45, 0.6) - 0.08 * uma(t, 6.05, 0.45), roll: 0.05 * sin(t * 2.6) * vai(t, 1.4, 1.8) * (1 - vai(t, 5.8, 6.1)), ...pes(0, (y > 0.02 ? 0.42 : 0) * min(1, y / 0.1)) }); },
    pose: t => cenas(t, [
      [0, { nod: 0.3, yaw: 0.1, gaze: 0 }], [0.45, { ...maos([0.27, 0.05, 0.02], [0.35, -0.9, 0], 0.1), nod: 0.05, lids: 0.4 }],
      [1.0, t => ({ ...maos([0.32, 0.1 + 0.03 * sin(t * 9), 0.02], [0.75, -0.6, 0], 0.3), joy: 0.4, mouth: 0.4, nod: 0.05 })],
      [2.1, { ...mao(1, [0.17, 0.62, 0.12], [-0.75, 0.6, 0.1], 0), ...mao(-1, [0.32, 0.1, 0.02], [0.75, -0.6, 0], 0.3), joy: 0.7 }],
      [3.0, { ...mao(1, [0.17, 0.68, 0.02], [0, 1, 0], -0.1), ...mao(-1, [0.25, 0, 0], [0.1, -1, 0], 0), nod: -0.3, lids: 0, gaze: 0 }],
      [4.8, t => ({ ...maos([0.34, 0.26 + 0.03 * sin(t * 10), 0.02], [0.95, 0.1, 0], 0.3), nod: 0.24, lids: 0.1, gaze: 0 })],
      [6.3, { ...mao(1, ...NO_ALTO), ...mao(-1, ...NA_CINTURA), joy: 1, mouth: 0.8 }]]),
    faz(t, R) { const liga = t < 4.8 ? vai(t, 0.75, 1.0) : 1 - vai(t, 6.0, 6.15); for (const [i, n] of ['fogoE', 'fogoD'].entries()) { const f = R.o(n); f.visible = liga > 0.02; f.scale.set(liga, liga * (0.85 + 0.25 * sin(t * 47 + i * 2) + (t > 3.2 && t < 4.6 ? 0.8 : 0)), liga); }
      const base = t < 4.8 ? 0.85 : 5.8; for (let i = 0; i < 26; i++) { const u = (t - base - i * 0.045) / 1.1; if (u > 0 && u < 1) { const a = acaso(i) * 2 * PI, r = 0.1 + 0.42 * Math.sqrt(u); R.ponto(i, cos(a) * r, 0.03 + 0.07 * u, sin(a) * r * 0.5 + 0.05, (0.035 + 0.05 * u) * (1 - u), '#dfe4ff'); } } },
  }),
];
