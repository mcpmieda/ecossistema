/* Movimentos das 18 datas de 2027 marcadas com sim na página "Datas do robô". */
import { sin, cos, PI, abs, max, min, floor, vai, uma, mola, mistura, mao, maos, cenas, anda, gingado, pernas, troca, pulo, soma, pes, acaso, PE_CASA, NA_CINTURA, NO_ALTO, NO_PEITO, OFERECE, ATRAS } from './base.js';
import { confete } from './dia.js';
const data = (id, dia, nome, ideia, quando, dur, resto) => ({ id, dia, nome, ideia, quando, dur, grupo: 'datas', selo: 'novo', cor: ['#2d3290', '#4148b4', '#232879'], perto: 2, parado: 1.5, ...resto });
const fogos = (R, t, lista) => lista.forEach(([a, x, y, cor, r = 0.34], k) => { const u = t - a; if (u < 0 || u > 1.5) return; for (let i = 0; i < 26; i++) { const g = i / 26 * 2 * PI + k, v = i % 2 ? 1 : 0.62, e = 1 - Math.exp(-u * 3.4); R.ponto(k * 26 + i, x + cos(g) * r * v * e, y + sin(g) * r * v * e - 0.1 * u * u, -0.45, 0.016 * (1 - u / 1.5) * (1 + 0.4 * sin(u * 40 + i)), i % 5 ? cor : '#ffffff'); } });

/* folclore: quatro personagens, uma troca rápida entre eles */
const CENA = 4.3, SOME = CENA - 0.45, QUEM = ['Saci', 'Curupira', 'Boto', 'Iara'];
const ROUPA = [['gorroSaci'], ['cabeloCurupira', 'folhas'], ['chapeuBoto', 'terno'], ['cabeloIara', 'cauda', 'pedra', 'espelho', 'pente', 'ondas']];
const troca4 = t => { const n = min(3, floor(t / CENA)), u = t - n * CENA; return { n, u, fundo: u > SOME ? -1.32 * vai(u, SOME, CENA - 0.08) : n || t < 0.4 ? -1.32 * (1 - mola(u, 0.02, 0.5)) : 0 }; };
const batida = (t, ini, passo) => (t < ini ? 0 : ((t - ini) / passo) % 1);

export const DATAS = [
  data('mulher', '08/03', 'Dia da Mulher', 'A antena vira uma flor. Ele colhe e entrega.', '1 semana antes, só para as mulheres', 6.4, {
    cor: ['#7b3fb8', '#9558cf', '#66329c'], perto: 1, parado: 5, objetos: ['florAntena', 'florNaMao'],
    pernas: t => pernas({ hip: -0.012 * abs(sin(t * 2.2)) - 0.03 * uma(t, 4.1, 1), hx: 0.012 * sin(t * 1.4) }),
    pose: t => cenas(t, [
      [0, { ...maos([0.2, 0.16, 0.16], [-0.4, 0.7, 0.4], 0.1), nod: -0.3, pupil: 0.9, bulbo: 1.5, gaze: 0 }],
      [1.3, { ...maos([0.23, 0.26, 0.16], [0.1, 0.9, 0.3], 0.3), nod: -0.34, lids: 0, pupil: 1.25, joy: 0.3, gaze: 0 }],
      [2.0, { ...mao(1, [0.11, 0.66, 0.02], [-0.5, 0.86, -0.03], 0.16), ...mao(-1, ...NA_CINTURA), nod: -0.05, cock: -0.06, gaze: 0 }],
      [2.75, { ...mao(1, [0.11, 0.65, 0.02], [-0.5, 0.86, -0.03], 0), ...mao(-1, ...NA_CINTURA), nod: 0.02, gaze: 0 }],
      [3.0, { ...mao(1, [0.13, 0.24, 0.25], [-0.2, 1, 0.02], 0), ...mao(-1, ...NA_CINTURA), nod: 0.12, lids: 0.8, joy: 0.6, gaze: 0 }],
      [4.0, t => ({ ...mao(1, [0.15, 0.2 + 0.008 * sin(t * 4), 0.31], [0.05, 1, 0.18], 0), ...mao(-1, ...NO_PEITO), lean: 0.14 * uma(t, 4.0, 1.4), cock: -0.12, joy: 0.9, mouth: 0.4 })]]),
    faz(t, R) { const a = R.o('florAntena'), b = R.o('florNaMao'), k = mola(t, 0.7, 1.35); a.visible = t < 2.8 && k > 0.01; a.scale.setScalar(max(0.001, k)); a.rotation.z = 0.12 * sin(t * 3); b.visible = t >= 2.8; b.rotation.y = 0.2 * sin(t * 1.5); R.semBolinha = t > 0.75 && t < 6; },
  }),
  data('pascoa', '28/03', 'Páscoa', 'Pula como coelho, mostra o ovo e pede segredo.', '1 semana antes', 6.8, {
    cor: ['#64b5e8', '#93cff5', '#489dd4'], claro: true, parado: 3.6, roupa: ['orelhasCoelho'], objetos: ['ovoNaMao'],
    pernas: t => { const p = soma(pulo(t, 0.4, 0.11, 0.42), pulo(t, 1.05, 0.11, 0.42), pulo(t, 1.7, 0.13, 0.46)), x = -0.16 * vai(t, 0.4, 0.82) + 0.32 * vai(t, 1.05, 1.47) - 0.16 * vai(t, 1.7, 2.16); return pernas({ bx: x, hop: p.hop, hip: p.hip, ...pes(0, p.bico, 0.85) }); },
    pose: t => cenas(t, [
      [0, { ...maos([0.11, 0.24, 0.17], [-0.1, -0.7, 0.7], 0), nod: 0.05, joy: 0.5, mouth: 0.3 }],
      [2.2, { ...mao(-1, [0.11, 0.24, 0.17], [-0.1, -0.7, 0.7], 0), ...mao(1, ...ATRAS), yaw: -0.4, cock: 0.1, lids: 0.25, gaze: 0 }],
      [2.9, { ...mao(-1, [0.11, 0.24, 0.17], [-0.1, -0.7, 0.7], 0), ...mao(1, ...ATRAS), yaw: 0.4, cock: -0.1, lids: 0.25, gaze: 0 }],
      [3.4, t => ({ ...mao(1, [0.2, 0.24, 0.25], [0.02, 1, 0.12], 0.3), ...mao(-1, [0.23, 0.2, 0.2], [0.3, 0.75, 0.5], 0.3), px: 0.2, py: 0.445, pz: 0.28, joy: 0.9, mouth: 0.8, cock: -0.12, nod: -0.05 })],
      [4.8, t => ({ ...mao(1, [0.19, 0.06, 0.24], [-0.05, 1, 0.12], 0.3), ...mao(-1, [0.085, 0.385, 0.21], [0.42, 1, 0.02], -0.14), px: 0.185, py: 0.265, pz: 0.27, lids: 0.45, cock: 0.12, yaw: 0.1 * sin(t * 2.5), lean: 0.07 })]]),
    faz(t, R) { const o = R.o('ovoNaMao'), ears = R.o('orelhasCoelho').userData.orelhas; o.visible = t > 3.35; o.position.set(R.pose.px, R.pose.py, R.pose.pz); o.rotation.set(0.1, t * 1.2, -0.1); ears.forEach((e, i) => { const l = i ? 1 : -1; e.rotation.z = -l * 0.16 + R.balanco * 1.6; e.rotation.x = -0.1 + R.cai * 1.1 * (i ? 1 : 0.8) + (t > 4.8 && i ? 0.5 * vai(t, 4.8, 5.1) : 0); }); },
  }),
  data('matematica', '06/05', 'Dia da Matemática', 'Rege os números no ar até a conta fechar.', '1 semana antes, só para quem dá matemática', 6.6, {
    cor: ['#0f5d4a', '#187a62', '#0b4a3b'], parado: 5.0, objetos: ['conta'],
    pernas: t => { const p = pulo(t, 4.35, 0.055, 0.32); return pernas({ hop: p.hop, hip: p.hip - 0.01 * abs(sin(t * 5)) * (t < 3 ? 1 : 0), hx: 0.02 * sin(t * 2.4) * (t < 4 ? 1 : 0), ...pes(0, p.bico) }); },
    pose: t => cenas(t, [
      [0, t => { const n = min(4, floor((t - 0.25) / 0.42)), s = uma((t - 0.25) % 0.42, 0, 0.42), x = (n - 2) * 0.09; return { ...mao(1, [0.2 + max(0, x) * 0.7, 0.42 + 0.14 * s, 0.17], [x * 2, 1, 0.1], -0.12), ...mao(-1, [0.2 + max(0, -x) * 0.7, 0.34 + 0.08 * (1 - s), 0.17], [x, 1, 0.1], 0.1), nod: -0.22, yaw: x * 1.6, gaze: 0, joy: 0.3 }; }],
      [2.5, t => ({ ...mao(-1, [0.085, 0.452, 0.158], [-0.42, 0.9, -0.12], 0.05), ...mao(1, ...NA_CINTURA), nod: -0.24, cock: 0.14, yaw: 0.1, pupil: 0.8, gaze: 0 })],
      [3.4, t => ({ ...mao(1, [0.22, 0.24 + 0.03 * sin(t * 18), 0.22], [0, 1, 0.3], 0.18 * abs(sin(t * 9))), ...mao(-1, [0.22, 0.24 - 0.03 * sin(t * 18), 0.22], [0, 1, 0.3], 0.18 * abs(cos(t * 9))), nod: 0.16, lids: 0.4, gaze: 0 })],
      [4.3, { ...mao(1, [0.27, 0.6, 0.06], [0.3, 1, 0.05], -0.14), ...mao(-1, ...NA_CINTURA), nod: -0.16, joy: 0.9, mouth: 0.9, lids: 0, bulbo: 2.5 }]]),
    faz(t, R) { const L = R.o('conta').userData.letras; L.forEach((m, i) => { const res = i === 5, k = res ? mola(t, 4.45, 4.8) : mola(t, 0.3 + i * 0.42, 0.62 + i * 0.42) * (i === 4 ? 1 - vai(t, 4.35, 4.48) : 1); m.visible = k > 0.01; m.scale.setScalar(max(0.001, k * (res ? 1.1 : 1))); const c = min(4, i); m.position.set((c - 2) * 0.135 + (res ? 0.06 : 0), 1.32 + 0.012 * sin(t * 3 + i) + 0.05 * uma(t, 4.4 + i * 0.05, 0.4), 0.05); m.rotation.z = 0.06 * sin(t * 2.2 + i * 1.7); }); },
  }),
  data('maes', '09/05', 'Dia das Mães', 'Traz o cartão junto do peito, abre e as flores saltam.', '1 semana antes, para todos', 6.4, {
    cor: ['#e8487e', '#f26d99', '#cf3568'], perto: 1, parado: 4, objetos: ['cartaoMae'],
    pernas: t => pernas({ hx: 0.022 * sin(t * 2.4), hip: -0.01 * abs(sin(t * 2.4)), roll: 0.015 * sin(t * 2.4) }),
    pose: t => cenas(t, [
      [0, t => ({ ...maos([0.115, 0.2, 0.24], [-0.85, 0.42, 0], 0.08), px: 0, py: 0.28, pz: 0.205, nod: 0.2, lids: 0.75, joy: 0.7, cock: 0.12 * sin(t * 2.4), gaze: 0 })],
      [2.2, { ...maos([0.2, 0.15, 0.27], [-0.42, 0.9, 0.05], 0.05), px: 0, py: 0.3, pz: 0.31, nod: 0.16, lids: 0, gaze: 0 }],
      [3.1, t => ({ ...maos([0.215, 0.15, 0.27], [-0.36, 0.92, 0.05], 0.05), px: 0, py: 0.3, pz: 0.31, nod: -0.06, cock: 0.1 * sin(t * 2.4), joy: 0.95, mouth: 0.5, lean: 0.04 })]]),
    faz(t, R) { const g = R.o('cartaoMae'), a = vai(t, 2.3, 2.95); g.position.set(R.pose.px, R.pose.py, R.pose.pz); g.rotation.set(-0.12, (1 - a) * 1.35, 0.05 * sin(t * 2.4)); g.userData.abre(0.06 + 0.84 * a); g.userData.flores.forEach((f, i) => { const k = mola(t, 2.8 + i * 0.16, 3.2 + i * 0.16); f.visible = k > 0.01; f.scale.setScalar(max(0.001, k)); f.rotation.z = -(i - 1) * 0.3 + 0.08 * sin(t * 3 + i); }); },
  }),
  data('meio-ambiente', '05/06', 'Meio Ambiente', 'Rega a muda e ela cresce na hora.', '1 semana antes', 7, {
    cor: ['#8ccf6d', '#aee092', '#6fb850'], claro: true, parado: 3.4, objetos: ['vaso', 'regador'],
    pernas: t => troca(pernas({}), pernas({ bx: -0.17, hx: 0.01, roll: -0.03 * vai(t, 1.4, 1.8) * (1 - vai(t, 4.2, 4.6)) }), min(1, vai(t, 0.1, 0.6)) * (1 - vai(t, 6.4, 6.9))),
    pose: t => cenas(t, [
      [0, { ...mao(1, [0.26, 0.12, 0.16], [0, 1, 0.1], 0), yaw: 0.3, nod: 0.2, gaze: 0 }],
      [1.1, t => ({ ...mao(1, [0.27, 0.3 + 0.012 * sin(t * 6), 0.17], [0.1, 1, 0.05], 0), ...mao(-1, ...NA_CINTURA), yaw: 0.52, nod: 0.3, cock: -0.12, tilt: -0.05, joy: 0.3, gaze: 0 })],
      [4.3, t => ({ ...mao(1, [0.26, 0.1, 0.14], [0.05, 1, 0.1], 0), ...mao(-1, [0.24, 0.42, 0.18], [0.1, 1, 0.1], 0.3), yaw: 0.45, nod: -0.02, cock: 0.12, joy: 0.95, mouth: 0.8, lids: 0, gaze: 0 })],
      [5.5, { ...mao(1, [0.26, 0.1, 0.14], [0.05, 1, 0.1], 0), ...mao(-1, ...NO_PEITO), yaw: 0, cock: -0.12, joy: 0.9 }]]),
    faz(t, R) { const v = R.o('vaso'), r = R.o('regador'), c = mistura(0.12, 1.12, mola(t, 2.0, 4.3)); v.position.set(0.31, 0, 0.12); v.userData.planta.scale.set(c, c, c); v.userData.folhas.forEach((f, i) => { f.rotation.z = 0.1 * sin(t * 2.5 + i) + 0.45 * (1 - vai(t, 2 + i * 0.25, 3 + i * 0.25)); f.scale.setScalar(max(0.05, vai(t, 1.9 + i * 0.28, 2.7 + i * 0.28))); });
      r.userData.corpo ??= r.children[0]; const i = vai(t, 1.4, 1.8) * (1 - vai(t, 4.0, 4.3)); r.scale.x = -1; r.rotation.z = -0.62 * i; if (i > 0.8) for (let k = 0; k < 16; k++) { const u = ((t * 1.9 + k / 16) % 1); R.ponto(k, 0.275 + 0.02 * u + 0.014 * sin(k * 5), 0.83 - 0.58 * u * u - 0.08 * u, 0.13 + 0.012 * cos(k * 3), 0.0085, '#d6f3ff'); } },
  }),
  data('copa', '24/06', 'Copa Feminina', 'Embaixadinhas: pé, pé, joelho, cabeça e domina.', '1 mês antes, até o fim da Copa', 7, {
    cor: ['#0b8f4a', '#1ca85d', '#08753b'], parado: 1.72, roupa: ['camisaBrasil'], objetos: ['futebol'], firme: 1.3,
    pernas: t => { const T = [0.7, 1.25, 1.8, 2.35], c = (a, l) => 1 - min(1, abs(t - a) / 0.24) ** 1.5, d = max(0, c(T[0]), c(T[2])), e = max(0, c(T[1])), j = max(0, c(T[3])), p = pulo(t, 5.0, 0.14, 0.46); return pernas({ hop: p.hop, hip: -0.02 * abs(sin(t * 5.7)) * (t < 4 ? 1 : 0) - 0.04 * uma(t, 2.75, 0.4) + 0.012 * uma(t, 3.0, 0.3) + p.hip, hx: -0.03 * d + 0.03 * max(e, j), e: [-0.088, 0.13 * e + 0.17 * j, 0.1 * e + 0.06 * j, -0.05, -0.25 * e + 0.45 * j + p.bico], d: [0.088, 0.13 * d, 0.1 * d, 0.05, -0.25 * d + p.bico] }); },
    pose: t => cenas(t, [
      [0, t => ({ ...mao(-1, [0.32, 0.18 + 0.05 * sin(t * 5.7), 0.03], [0.9, -0.15, 0.1], 0.25), ...mao(1, [0.32, 0.18 - 0.05 * sin(t * 5.7), 0.03], [0.9, -0.15, 0.1], 0.25), nod: 0.2 - 0.12 * abs(sin(t * 5.7)), lean: 0.03, gaze: 0, joy: 0.2 })],
      [2.45, { ...maos([0.32, 0.24, 0.0], [0.9, 0.1, 0], 0.3), nod: -0.26, lids: 0, gaze: 0 }],
      [3.05, { ...maos([0.32, 0.24, 0.0], [0.9, 0.1, 0], 0.3), nod: 0.06, gaze: 0 }],
      [3.3, { ...maos([0.3, 0.26, 0.08], [0.6, 0.4, 0.2], 0.3), nod: -0.26, lids: 0, gaze: 0 }],
      [3.7, { ...maos([0.17, 0.17, 0.24], [-0.32, 0.72, 0.4], 0.12), nod: 0.2, gaze: 0 }],
      [4.7, t => ({ ...mao(1, [0.22, 0.56, 0.1], [0.02, 1, 0.1], 0.34), ...mao(-1, ...NO_ALTO), joy: 1, mouth: 1, nod: -0.1 })]]),
    faz(t, R) { const b = R.o('futebol'), P = [[0.35, 0.1, 0.4, 0.23], [0.7, 0.095, 0.235, 0.2], [1.25, -0.095, 0.235, 0.2], [1.8, 0.095, 0.235, 0.2], [2.35, -0.09, 0.42, 0.18], [3.05, 0.0, 1.145, 0.09], [3.85, 0.0, 0.66, 0.29]]; let x, y, z;
      if (t < P[0][0]) { x = 0.1; z = 0.23; y = mistura(0.75, 0.4, (t / 0.35) ** 2); } else if (t >= 3.85) { const k = vai(t, 4.6, 5.0); R.maoNoMundo(1, 0.21, b.position); x = mistura(0, b.position.x, k); y = mistura(0.655, b.position.y, k); z = mistura(0.29, b.position.z, k); } else { let i = 0; while (t >= P[i + 1][0]) i++; const [a, x0, y0, z0] = P[i], [c, x1, y1, z1] = P[i + 1], d = c - a, u = (t - a) / d, h = i ? 0.82 * d * d : 0; x = mistura(x0, x1, u); z = mistura(z0, z1, u); y = mistura(y0, y1, u) + 4 * h * u * (1 - u) * (i === 4 ? 1.1 : 1.05); }
      b.position.set(x, y, z); b.rotation.set(t * 5.5, t * 1.2, 0); confete(R, t - 5.1, { n: 60, y: 0.8, de: 0 }); },
  }),
  data('sao-joao', '24/06', 'São João', 'Toca sanfona e grita “Olha a chuva!”… É mentira!', '1 semana antes', 8.6, {
    cor: ['#2b2f86', '#3b41a6', '#c4702a'], parado: 1.9, roupa: ['chapeuPalha', 'bandeirinhas'], objetos: ['sanfona'],
    fala: t => (t > 4.3 && t < 6.0 ? 'Olha a chuva!' : t >= 6.1 && t < 8.3 ? 'É mentira!' : null),
    pernas: t => { const w = 7.2, s = sin(t * w), toca = t < 4.3 || t > 6.6, p = pulo(t, 6.3, 0.1, 0.36); return toca && p.hop <= 0 ? pernas({ hx: 0.03 * s, hip: -0.02 * abs(cos(t * w)) + (t > 6.6 ? p.hip : 0), roll: 0.02 * s, e: [-0.095, 0.045 * max(0, s), 0.01, -0.1, 0.25 * max(0, s)], d: [0.095, 0.045 * max(0, -s), 0.01, 0.1, 0.25 * max(0, -s)] }) : pernas({ hip: -0.085 * vai(t, 4.35, 4.6) * (1 - vai(t, 6.0, 6.3)) + p.hip, hop: p.hop, hx: 0.004 * sin(t * 40) * (t < 6 ? 1 : 0), ...pes(0, p.bico, 0.85) }); },
    pose(t) { const x = 0.1 + 0.055 * sin(t * 3.6), g = 0.1 + 0.14 * vai(sin(t * 3.6), -1, 1), W = x + 0.185; return cenas(t, [
      [0, t => ({ ...mao(-1, [W, 0.19 + g * 0.1, 0.2], [-1, -0.2, 0.18], 0.05), ...mao(1, [W, 0.19 + g * 0.1, 0.2], [-1, -0.2, 0.18], 0.05), cock: 0.14 * sin(t * 3.6), tilt: 0.05 * sin(t * 3.6), nod: 0.06, joy: 0.85, mouth: 0.5 + 0.4 * sin(t * 7.2), lids: 0.3 })],
      [4.3, t => ({ ...maos([0.23, 0.55, 0.1], [-0.32, 0.9, -0.1], 0.2), nod: -0.24, lids: 0, pupil: 1.3, mouth: 1, gaze: 0 })],
      [4.95, t => ({ ...maos([0.23, 0.55, 0.1], [-0.32, 0.9, -0.1], 0.1), nod: 0.26, lids: 0.75, tilt: 0.02 * sin(t * 22), gaze: 0 })],
      [6.05, { ...maos([0.3, 0.36, 0.14], [0.6, 0.8, 0.3], 0.34), nod: -0.12, lids: 0, joy: 0.9, mouth: 1 }],
      [6.75, t => ({ ...mao(-1, ...NA_CINTURA), ...mao(1, [0.21, 0.36, 0.22], [0.2 * sin(t * 14), 1, 0.3], -0.12), tilt: 0.05 * sin(t * 15), nod: -0.1, joy: 1, mouth: 0.9 * abs(sin(t * 12)) })]]); },
    faz(t, R) { const s = R.o('sanfona'), x = 0.1 + 0.055 * sin(t * 3.6), toca = t < 4.4; s.position.set(0, toca ? 0.14 : 0.13, 0.205); s.rotation.x = 0.08; s.userData.abre(toca ? x : 0.075, toca ? 0.1 + 0.14 * vai(sin(t * 3.6), -1, 1) : 0.02); R.o('bandeirinhas').userData.band.forEach((b, i) => { b.rotation.x = 0.25 * sin(t * 2.6 + i * 0.7); });
      if (t > 4.35 && t < 6.0) for (let i = 0; i < 70; i++) { const u = (t * 2.3 + acaso(i)) % 1; R.papel(i, (acaso(i, 2) - 0.5) * 1.9, 1.55 * (1 - u), (acaso(i, 3) - 0.4) * 0.9, 0, 0, 0.06, 0.05, '#bfe6ff', 0.09); } },
  }),
  data('dois-de-julho', '02/07', 'Independência da Bahia', 'Tambor grande no gingado baiano, com as baquetas no alto.', '1 semana antes', 6.8, {
    cor: ['#1c62c4', '#3a80de', '#144e9f'], parado: 3.05, roupa: ['faixaBahia', 'tamborBahia', 'macetaE', 'macetaD'], firme: 1.6,
    pernas: t => { const w = PI / 0.4, s = sin(t * w / 2), g = t > 5.2 ? 2 * PI * vai(t, 5.2, 6.1) : 0, pisa = abs(sin(t * 9)); return t > 5.2 ? pernas({ face: g, e: [-0.088 * cos(g), t < 6.1 ? 0.022 * pisa : 0, 0.088 * sin(g), g, 0], d: [0.088 * cos(g), t < 6.1 ? 0.022 * (1 - pisa) : 0, -0.088 * sin(g), g, 0] }) : pernas({ hx: 0.04 * s, hip: -0.035 * abs(sin(t * w)) - 0.01, roll: 0.035 * s, e: [-0.11, 0.04 * max(0, s), 0.02, -0.2, 0.2 * max(0, s)], d: [0.11, 0.04 * max(0, -s), 0.02, 0.2, 0.2 * max(0, -s)] }); },
    pose(t) { const f = (t / 0.4) % 8, bate = (q, ini) => { const u = ((t / 0.4 - ini) % 2 + 2) % 2 / 2, k = u < 0.18 ? 1 - u / 0.18 : u > 0.72 ? (u - 0.72) / 0.28 : 0; return mao(q, [0.245, mistura(0.42, 0.305, k), mistura(0.09, 0.12, k)], [mistura(-0.25, -0.66, k), mistura(0.75, -0.5, k), mistura(0.45, 0.55, k)], 0); };
      const alto = f > 6 && t < 5.2, x = sin(t * PI / 0.2) * 0.5; return { ...(alto ? { ...mao(-1, [0.19, 0.6, 0.12], [-0.42 + 0.2 * x, 0.9, 0], 0), ...mao(1, [0.19, 0.6, 0.12], [-0.42 - 0.2 * x, 0.9, 0], 0), nod: -0.12, joy: 1, mouth: 0.9 } : t > 5.2 && t < 6.1 ? { ...maos([0.3, 0.56, 0.02], [0.4, 0.9, 0], 0), joy: 1 } : { ...bate(-1, 0), ...bate(1, 1), nod: 0.12 + 0.06 * sin(t * PI / 0.2), joy: 0.7, mouth: 0.4 }), cock: 0.14 * sin(t * PI / 0.8), turn: 0.1 * sin(t * PI / 0.8) * (t < 5.2 ? 1 : 0), gaze: 0.2 }; },
  }),
  data('pais', '08/08', 'Dia dos Pais', 'Ajeita a gravata, estufa o peito e mostra o cartão.', '1 semana antes', 6.4, {
    cor: ['#f0b02c', '#f8c95f', '#d99a17'], claro: true, perto: 1, parado: 4.4, roupa: ['gravata'], objetos: ['cartaoPai'],
    pernas: t => pernas({ hip: 0.012 * vai(t, 1.8, 2.1) * (1 - vai(t, 2.8, 3)) - 0.008 * abs(sin(t * 2.4)), ...pes(0, 0, 1.12) }),
    pose: t => cenas(t, [
      [0, t => ({ ...mao(-1, [0.13, 0.3 + 0.008 * sin(t * 13), 0.22], [0.5, 0.8, -0.25], 0.06), ...mao(1, [0.13, 0.3 - 0.008 * sin(t * 13), 0.22], [-0.5, 0.8, -0.25], 0.06), nod: 0.1 - 0.18 * vai(t, 0.6, 1), cock: 0.1 * sin(t * 6.5), lids: 0.3, gaze: 0 })],
      [1.75, { ...maos(...NA_CINTURA), lean: -0.07, nod: -0.14, joy: 0.8, lids: 0.2 }],
      [2.8, { ...mao(-1, ...NA_CINTURA), ...mao(1, ...ATRAS), cock: 0.14, joy: 0.4, px: 0.3, py: 0.1, pz: -0.1 }],
      [3.35, t => ({ ...mao(-1, ...NA_CINTURA), ...mao(1, [0.235, 0.16, 0.24], [-0.05, 1, 0.1], 0.02), px: 0.228, py: 0.4 + 0.006 * sin(t * 5), pz: 0.27, cock: -0.14, joy: 0.95, mouth: 0.6, lean: 0.03 })],
      [5.1, t => ({ ...mao(-1, [0.24, 0.42, 0.16], [0.1 + 0.4 * sin(t * 10), 1, 0.1], 0.3), ...mao(1, [0.235, 0.16, 0.24], [-0.05, 1, 0.1], 0.02), px: 0.228, py: 0.4, pz: 0.27, cock: 0.12, joy: 1, mouth: 0.7 })]]),
    faz(t, R) { const g = R.o('cartaoPai'); g.visible = t > 3.25; g.position.set(R.pose.px, R.pose.py, R.pose.pz); g.rotation.set(-0.08, -0.1, 0.05 + 0.03 * sin(t * 3)); R.o('gravata').userData.pano.rotation.z = 0.06 * sin(t * 13) * (t < 1.7 ? 1 : 0) + R.balanco * 0.5; },
  }),
  data('folclore', '22/08', 'Folclore', 'Saci, Curupira, Boto e Iara no mesmo dia: abaixa, some e volta com outra roupa.', '1 semana antes', CENA * 4, {
    cor: ['#14603f', '#1d7d54', '#0f4a30'], parado: 1.4, fixo: true, objetos: [...ROUPA.flat(), 'redemoinho'],
    corDe: t => [['#14603f', '#1d7d54', '#0f4a30'], ['#3f7d1e', '#58a02f', '#2f6315'], ['#5a2f8f', '#7644b3', '#472474'], ['#0a6f8f', '#1690b3', '#08586f']][troca4(t).n],
    fala: t => { const { n, u } = troca4(t); return u > 0.5 && u < SOME ? QUEM[n] : null; },
    pernas(t) { const { n, u, fundo } = troca4(t); let g;
      if (n === 0) { const b = (u % 0.62) / 0.62, sobe = 0.085 * 4 * b * (1 - b) * (u < 2.9 ? 1 : 0), x = 0.13 * sin(u * 1.6); g = pernas({ bx: x, hop: sobe, hip: -0.05 * (1 - vai(b, 0, 0.25)) * (u < 2.9 ? 1 : 0) - 0.05 * uma(b, 0.85, 0.3), hx: 0.0, roll: 0.05 * sin(u * 5), face: u > 2.9 ? 9 * vai(u, 2.9, SOME) : 0 }); const F = g.face; g.d = [0.02 * cos(F), 0, -0.02 * sin(F), F, sobe > 0 ? 0.4 : 0]; g.e = null; }
      else if (n === 1) { const a = anda(u, -0.22, [{ ate: 0.22, ini: 0.7, fim: 2.3 }], { C: 0.24, vira: 0.95 }); g = { ...a, e: null, d: null }; const E = a.e ?? PE_CASA(-1, a.face), D = a.d ?? PE_CASA(1, a.face); g.e = [E[0], E[1], E[2], E[3] + PI, -E[4]]; g.d = [D[0], D[1], D[2], D[3] + PI, -D[4]]; }
      else if (n === 2) { const s = sin(u * 3.3); g = pernas({ hx: 0.03 * s, hip: -0.012 * abs(s), roll: 0.02 * s, d: [0.1, 0, 0.05, 0.2, -0.3 * max(0, sin(u * 6.6)) * (u < 1.6 ? 1 : 0)] }); }
      else g = pernas({ hip: -0.19 });
      g.hop += fundo; return g; },
    pose(t) { const { n, u } = troca4(t); return [
      () => (u > 2.85 ? { ...maos([0.3, 0.5, 0.04], [0.6, 0.8, 0], 0.3), joy: 1, mouth: 1, gaze: 0 } : cenas(u, [[0, u => ({ ...mao(-1, ...NA_CINTURA), ...mao(1, [0.3, 0.36 + 0.06 * sin(u * 10), 0.1], [0.5, 0.9, 0.1], 0.3), joy: 0.8, mouth: 0.8, cock: 0.12 * sin(u * 5), lids: 0.2 })], [1.7, u => ({ ...mao(-1, [0.1, 0.4, 0.2], [0.5, 0.9, 0], -0.1), ...mao(1, ...NA_CINTURA), cock: -0.16, joy: 0.5, lids: 0.4 })]])),
      () => { const g = this.pernas(t); return u < 2.6 ? { ...gingado({ fase: 0, m: 0, ...g, face: g.face }, 0.08), ...mao(-1, [0.25, 0.3, 0.2], [0.2, 1, 0.1], -0.1), nod: 0.04, yaw: -0.35 - 0.5 * uma(u, 1.0, 1.0), lids: 0.1, joy: 0.3 } : { ...maos([0.27, 0.42, 0.14], [0.35, 1, 0.1], 0.32), nod: -0.05, cock: 0.14 * sin(u * 8), joy: 0.9, mouth: 0.8, lids: 0 }; },
      () => cenas(u, [[0, { ...mao(1, [0.18, 0.56, 0.12], [-0.45, 0.9, -0.05], 0.05), ...mao(-1, ...NA_CINTURA), nod: 0.18, lids: 0.5, cock: -0.1 }], [1.2, { ...mao(1, [0.2, 0.62, 0.1], [-0.35, 1, -0.05], 0.02), ...mao(-1, ...NA_CINTURA), nod: 0.02, cock: -0.16, joy: 0.5, lids: 0.3 }], [1.9, { ...mao(1, [0.27, 0.42, 0.24], [0.2, 0.9, 0.3], 0.02), ...mao(-1, ...NO_PEITO), lean: 0.28, nod: 0.16, lids: 0.7, gaze: 0 }], [2.9, { ...mao(1, [0.18, 0.58, 0.12], [-0.45, 0.9, -0.05], 0.02), ...mao(-1, ...NA_CINTURA), cock: 0.12, joy: 0.7, lids: 0.45 }]]),
      () => ({ ...mao(-1, [0.24, 0.2, 0.24], [-0.1, 1, 0], 0), ...mao(1, [0.27, 0.42 - 0.1 * vai((u * 0.9) % 1, 0, 0.75), 0.14], [-0.12, 1, -0.05], 0), yaw: -0.3, nod: 0.03, cock: 0.12 + 0.04 * sin(u * 2), turn: 0.08 * sin(u * 1.4), joy: 0.55, lids: 0.3, gaze: 0 })][n](); },
    faz(t, R) { const { n, u } = troca4(t); ROUPA.forEach((l, i) => l.forEach(x => { R.o(x).visible = i === n; }));
      const w = R.o('redemoinho'), k = n === 0 ? vai(u, 2.85, 3.3) : 0, k0 = n === 1 ? 1 - vai(u, 0.1, 0.5) : 0, q = max(k, k0); w.visible = q > 0.01; w.scale.set(max(0.001, q), max(0.001, 0.4 + 0.7 * q), max(0.001, q)); w.position.x = n ? -0.1 * (1 - k0) : R.pernas.bx; w.children.forEach((a, i) => { a.rotation.z = -t * (13 - i) + i; }); w.userData.tinta.opacity = 0.7 * q; if (q > 0.1) for (let i = 0; i < 16; i++) { const a = t * 9 + i * 2.1, r = 0.2 + 0.18 * acaso(i); R.ponto(i, w.position.x + cos(a) * r, 0.05 + ((t * 0.9 + acaso(i, 2)) % 1) * 0.95, sin(a) * r, 0.012 * q, '#f1e3c4'); }
      if (n === 0) { R.semPernaE = true; R.o('gorroSaci').userData.ponta.rotation.z = -0.95 + R.balanco * 2.4 + 0.25 * R.cai; }
      if (n === 1) R.o('cabeloCurupira').userData.fogo.forEach((f, i) => { f.scale.y = 1 + 0.16 * sin(t * 13 + i * 1.9); f.rotation.x = -0.12 - (i / 7 | 0) * 0.22 + 0.08 * sin(t * 9 + i); });
      if (n === 3) { R.semPernaE = R.semPernaD = true; const S = R.pernas.hop; R.o('pedra').position.y = S; const o = R.o('ondas').userData.on; o[0].position.set(0.1 * sin(t * 1.4), 0.015 + S * 0.1, 0.3); o[1].position.set(-0.1 * sin(t * 1.4) + 0.17, -0.008 + S * 0.1, 0.34); const Z = [0.45, 0.3, 0.32, 0.36, 0.42, 0.5]; R.o('cauda').userData.elos.forEach((e, i) => e.rotation.set(i ? 0 : -0.85, 0, Z[i] + (0.03 + 0.022 * i) * sin(t * 2.6 - i * 0.7))); R.o('cabeloIara').userData.fios.forEach((f, i) => { f.rotation.z = R.balanco * 0.6 + 0.03 * sin(t * 1.7 + i); f.rotation.x = 0.03 * sin(t * 1.3 + i * 2); }); } },
  }),
  data('setembro-amarelo', 'Set.', 'Setembro Amarelo', 'Só o laço no peito. Mão no coração e a outra estendida.', '1 semana antes e o mês todo', 6, {
    cor: ['#f4c22f', '#fbd766', '#dcab1b'], claro: true, perto: 1, parado: 3.2, roupa: ['lacoAmarelo'],
    pernas: t => pernas({ hip: 0.004 * sin(t * 1.6) }),
    pose: t => cenas(t, [[0, { ...mao(1, [0.2, 0.2, 0.2], [-0.5, 0.6, 0.1], 0.05), nod: 0.16, gaze: 0 }], [0.9, t => ({ ...mao(1, [0.19, 0.075 + 0.004 * sin(t * 2), 0.205], [-0.62, 0.8, -0.06], 0.1), nod: 0.06, lids: 0.35 })], [2.2, t => ({ ...mao(1, [0.19, 0.075 + 0.004 * sin(t * 2), 0.205], [-0.62, 0.8, -0.06], 0.1), ...mao(-1, [0.215, 0.22 + 0.008 * sin(t * 1.6), 0.27], [0.12, 0.6, 0.85], 0.32), lean: 0.05, cock: 0.12, joy: 0.35, pupil: 1.15 })]]),
    faz: (t, R) => laco(R, 'lacoAmarelo', t, 0),
  }),
  data('independencia', '07/09', 'Independência', 'Entra marchando com a caixa, para e presta continência.', '1 semana antes', 8, {
    cor: ['#ffcf1a', '#ffdd57', '#e5b400'], claro: true, parado: 0, vem: true, roupa: ['quepe', 'caixaClara', 'baquetaE', 'baquetaD'], firme: 1.7,
    dur: c => 2.3 * (c.meia + 0.35) + 3.6,
    pernas(t, c) { const x0 = -(c.meia + 0.35), T = -2.3 * x0, u = t - T; if (u < 0.42) return anda(t, x0, [{ ate: 0, ini: 0, fim: T }], { C: 0.26, alto: 0.1, vira: 0.95 }); const m = u < 1.5 ? 1 : 0, s = sin((u - 0.42) * 2 * PI / 0.54); return pernas({ hip: 0.004 * abs(s) * m, e: [-0.088, 0.1 * max(0, s) * m, 0.05 * max(0, s) * m, 0, 0.35 * max(0, s) * m], d: [0.088, 0.1 * max(0, -s) * m, 0.05 * max(0, -s) * m, 0, 0.35 * max(0, -s) * m], hx: 0.02 * s * m }); },
    pose(t, c) { const T = 2.3 * (c.meia + 0.35), u = t - T, g = this.pernas(t, c), r = (q, f) => { const k = 0.5 + 0.5 * sin(t * 23 + f); return mao(q, [0.215, 0.265 + 0.05 * k, 0.085], [-0.66, -0.44 + 0.42 * k, 0.6], 0); }; return u < 1.6 ? { ...r(-1, 0), ...r(1, PI), turn: -g.face * 0.35, yaw: -g.face * 0.4, nod: -0.05, lean: -0.03, joy: 0.3, gaze: 0 } : cenas(u, [[1.6, { ...mao(-1, [0.25, 0.0, 0.03], [0.02, -1, 0.05], 0), ...mao(1, [0.27, 0.3, 0.12], [0.2, 0.9, 0.1], 0), nod: -0.04, lids: 0.15, gaze: 0 }], [1.95, { ...mao(-1, [0.25, 0.0, 0.03], [0.02, -1, 0.05], 0), ...mao(1, [0.27, 0.535, 0.12], [-0.86, 0.56, 0], -0.2), nod: -0.06, lids: 0.1, gaze: 0 }], [3.0, { ...mao(-1, [0.25, 0.0, 0.03], [0.02, -1, 0.05], 0), joy: 0.9, nod: 0.08 }]]); },
    faz(t, R) { const u = t - 2.3 * (R.meia + 0.35); R.o('baquetaD').visible = u < 1.7; },
    quadroParado: c => 2.3 * (c.meia + 0.35) + 2.6,
  }),
  data('outubro-rosa', 'Out.', 'Outubro Rosa', 'Só o laço no peito. Ajeita com cuidado e acena com a cabeça.', '1 semana antes e o mês todo', 5.6, {
    cor: ['#f58bb6', '#f9abc9', '#e2709f'], claro: true, perto: 1, parado: 1.7, roupa: ['lacoRosa'],
    pernas: t => pernas({ hip: 0.004 * sin(t * 1.6), hx: 0.008 * sin(t * 0.9) }),
    pose: t => cenas(t, [[0, { ...mao(-1, [0.2, 0.2, 0.2], [-0.5, 0.6, 0.1], 0.05), nod: 0.14, gaze: 0 }], [0.8, t => ({ ...mao(1, [0.215, 0.185 + 0.006 * sin(t * 8), 0.25], [-0.48, 0.8, -0.3], 0.12 + 0.05 * sin(t * 8)), ...mao(-1, [0.2, 0.0, 0.1], [0.1, -1, 0.1], 0), nod: 0.24, yaw: 0.12, cock: -0.08, gaze: 0 })], [2.6, t => ({ ...maos([0.12, 0.09, 0.2], [-0.86, 0.35, 0.1], 0.05), nod: 0.1 * uma(t, 3.0, 0.5) + 0.1 * uma(t, 3.6, 0.5), cock: -0.08, joy: 0.45, pupil: 1.1 })]]),
    faz: (t, R) => laco(R, 'lacoRosa', t, 0.05 * sin(t * 8) * (t > 0.8 && t < 2.5 ? 1 : 0)),
  }),
  data('professor', '15/10', 'Dia do Professor', 'A principal: chega escondendo as flores, mostra e se curva.', '1 semana antes', 8, {
    cor: ['#5b2a9e', '#7741c4', '#48207f'], vem: true, parado: 0, objetos: ['buque'], fala(t, c) { return t > 2.0 * (c.meia + 0.35) + 1.9 ? 'Obrigado, professor!' : null; },
    dur: c => 2.0 * (c.meia + 0.35) + 5.2, quadroParado: c => 2.0 * (c.meia + 0.35) + 2.3,
    pernas(t, c) { const x0 = -(c.meia + 0.35), T = -2 * x0, u = t - T, g = anda(t, x0, [{ ate: 0, ini: 0, fim: T }], { C: 0.27 }), p = pulo(u, 1.35, 0.07, 0.34); return { ...g, hop: p.hop, hip: g.hip + p.hip - 0.05 * uma(u, 2.6, 1.3) }; },
    pose(t, c) { const g = this.pernas(t, c), u = t - 2 * (c.meia + 0.35); return { ...gingado(g), ...cenas(u, [[-99, { ...mao(1, ...ATRAS), joy: 0.4 }], [0.35, u => ({ ...maos(...ATRAS), cock: 0.14 * sin(u * 5), lids: 0.3, joy: 0.3, yaw: 0.12 * sin(u * 5) })], [1.3, { ...mao(1, [0.22, 0.17, 0.27], [0.06, 1, 0.12], 0), ...mao(-1, [0.27, 0.42, 0.14], [0.35, 1, 0.1], 0.32), joy: 0.9, mouth: 0.9, lids: 0, nod: -0.08 }], [2.55, { ...mao(1, [0.14, 0.2, 0.31], [-0.02, 1, 0.3], 0), ...mao(-1, ...NO_PEITO), lean: 0.36, nod: 0.12, lids: 0.85, gaze: 0 }], [3.7, u => ({ ...mao(1, [0.21, 0.15, 0.3], [0.04, 1, 0.16], 0), ...mao(-1, ...NO_PEITO), cock: 0.12 * sin(u * 2.4), joy: 0.95, mouth: 0.4 })]]) }; },
    faz(t, R) { const u = t - 2 * (R.meia + 0.35); if (u > 1.4) for (let i = 0; i < 26; i++) { const k = (u - 1.4 - i * 0.05) / 2.6; if (k > 0 && k < 1) R.papel(i, (acaso(i) - 0.5) * 1.3 + 0.05 * sin(t * 3 + i), 1.35 - 1.3 * k, 0.1 + (acaso(i, 2) - 0.5) * 0.5, t * 2 + i, i, t * 1.5 + i, 0.03, ['#ff8fb0', '#ffd84a', '#ffffff'][i % 3]); } },
  }),
  data('novembro-azul', 'Nov.', 'Novembro Azul', 'Só o laço no peito. Fica firme, mostra o laço e cumprimenta.', '1 semana antes e o mês todo', 5.6, {
    cor: ['#3fa0e6', '#6cbcf3', '#2b87ca'], claro: true, perto: 1, parado: 1.9, roupa: ['lacoAzul'],
    pernas: t => pernas({ hip: 0.004 * sin(t * 1.6), ...pes(0, 0, 1.12) }),
    pose: t => cenas(t, [[0, { ...maos(...ATRAS), nod: 0.02, lids: 0.15 }], [1.0, { ...mao(-1, ...ATRAS), ...mao(1, [0.27, 0.2, 0.22], [-0.7, 0.62, -0.05], -0.12), nod: 0.08, yaw: 0.06, cock: -0.06 }], [2.6, t => ({ ...mao(-1, ...ATRAS), ...mao(1, [0.25, 0.36, 0.2], [0.05, 1, 0.12], 0.3), nod: 0.05, joy: 0.5, cock: 0.05 })], [3.9, { ...maos(...ATRAS), nod: 0.14 }]]),
    faz: (t, R) => laco(R, 'lacoAzul', t, 0),
  }),
  data('natal', '25/12', 'Natal', 'Liga a tomada e as luzinhas acendem uma por uma.', 'Desde 1º de dezembro', 7.4, {
    cor: ['#0c5a3a', '#14764e', '#08452c'], perto: 1, parado: 4.6, roupa: ['gorroNatal', 'pisca'], objetos: ['tomada', 'soquete'],
    pernas: t => { const p = pulo(t, 1.62, 0.05, 0.28), s = sin((t - 4) * 6); return pernas({ hop: p.hop, hip: p.hip + (t > 4.2 ? -0.02 * abs(cos((t - 4) * 6)) : 0), hx: t > 4.2 ? 0.03 * s : 0, e: [-0.09, t > 4.2 ? 0.035 * max(0, s) : 0, 0, 0, p.bico], d: [0.09, t > 4.2 ? 0.035 * max(0, -s) : 0, 0, 0, p.bico] }); },
    pose: t => cenas(t, [
      [0, { ...mao(-1, [0.27, 0.27, 0.26], [0.95, 0.12, 0.05], 0), ...mao(1, [0.28, 0.27, 0.26], [-0.95, 0.12, 0.05], 0), nod: 0.2, lids: 0.1, gaze: 0 }],
      [0.9, { ...mao(-1, [0.3, 0.27, 0.26], [0.95, 0.12, 0.05], 0), ...mao(1, [0.3, 0.27, 0.26], [-0.95, 0.12, 0.05], 0), nod: 0.2, lids: 0.5, gaze: 0 }],
      [1.3, { ...mao(-1, [0.16, 0.27, 0.26], [0.95, 0.12, 0.05], 0), ...mao(1, [0.185, 0.27, 0.26], [-0.95, 0.12, 0.05], 0), nod: 0.24, lids: 0.9, gaze: 0 }],
      [1.75, { ...maos([0.3, 0.3, 0.14], [0.5, 0.7, 0.3], 0.34), lids: 0, pupil: 1.3, nod: 0.16, gaze: 0 }],
      [2.6, t => ({ ...maos([0.31, 0.16, 0.1], [0.7, 0.2, 0.3], 0.3), nod: 0.24 - 0.3 * vai(t, 2.6, 3.8), yaw: 0.35 * sin(t * 2.4), lids: 0, joy: 0.4, mouth: 0.5, gaze: 0 })],
      [4.1, t => ({ ...mao(-1, [0.27, 0.42 + 0.1 * sin(t * 6), 0.1], [0.2, 1, 0.1], 0.3), ...mao(1, [0.27, 0.42 - 0.1 * sin(t * 6), 0.1], [0.2, 1, 0.1], 0.3), cock: 0.12 * sin(t * 6), joy: 1, mouth: 0.7 })]]),
    faz(t, R) { const L = R.o('pisca').userData.luzes; L.forEach((m, i) => { const lig = 1.75 + (L.length - 1 - i) * 0.095, on = t > lig; m.emissiveIntensity = on ? (t < lig + 0.15 ? 3.4 : 1.35 + 0.95 * sin(t * 5 + i * 2.1) * vai(t, 4, 4.4)) : 0.02; }); R.o('tomada').visible = R.o('soquete').visible = t < 1.9; R.o('gorroNatal').userData.ponta.rotation.z = -1.15 + R.balanco * 2.2 + 0.2 * R.cai; },
  }),
  data('ano-novo', '31/12', 'Ano Novo', 'Pula as sete ondas na contagem e solta os fogos.', 'Depois do Natal', 8.4, {
    cor: ['#0d1140', '#1d2464', '#2fb7d6'], parado: 5.3, roupa: ['camisaBranca', 'ondas'],
    palavra: t => (t < 0.25 ? null : t < 4.1 ? String(7 - min(6, floor((t - 0.25) / 0.55))) : '2028'),
    pernas: t => { let p = { hop: 0, hip: 0, bico: 0 }; for (let i = 0; i < 7; i++) { const u = (t - 0.35 - i * 0.55) / 0.36; if (u > 0 && u < 1) p = { hop: 0.075 * 4 * u * (1 - u), hip: 0, bico: 0.45 * sin(u * PI) }; } p = soma(p, pulo(t, 4.35, 0.26, 0.64)); if (t < 4.1 && !p.hop) p.hip = -0.035; return pernas({ hop: p.hop, hip: p.hip, hx: t > 5.3 ? 0.025 * sin(t * 5) : 0, ...pes(0, p.bico, p.hop > 0.1 ? 1.3 : 0.9) }); },
    pose: t => cenas(t, [
      [0, t => { const s = uma((t - 0.35 + 5.5) % 0.55, 0, 0.36); return { ...maos([0.29, 0.1 + 0.12 * s, 0.05], [0.7, -0.5 + 0.8 * s, 0.1], 0.2), nod: 0.14 - 0.1 * s, joy: 0.45, mouth: 0.3 + 0.5 * s }; }],
      [4.05, { ...maos([0.25, 0.04, -0.03], [0.25, -0.8, -0.3], 0), nod: 0.16, lids: 0.4 }],
      [4.35, { ...maos([0.27, 0.61, 0.04], [0.3, 1, 0], 0.34), nod: -0.2, joy: 1, mouth: 1 }],
      [5.3, t => ({ ...mao(1, [0.26, 0.58, 0.06], [0.1 + 0.4 * sin(t * 8), 1, 0], 0.3), ...mao(-1, [0.3, 0.3, 0.14], [0.6, 0.7, 0.3], 0.3), nod: -0.2, yaw: 0.35 * sin(t * 1.5), joy: 0.9, mouth: 0.7, gaze: 0 })]]),
    faz(t, R) { const o = R.o('ondas').userData.on, s = vai((t % 0.55) / 0.55, 0, 1); o[0].position.set(((t * 0.63) % 0.349) - 0.17, 0.0 + 0.012 * sin(t * 5.7), 0.27); o[1].position.set(-((t * 0.5) % 0.349) + 0.17, -0.02, 0.31); const m = min(0.62, R.meia * 0.72); fogos(R, t, [[4.6, -m, 1.18, '#ffd84a'], [4.95, m, 1.26, '#ff6b8a'], [5.4, -m * 0.75, 0.86, '#5fe0ff', 0.26], [5.8, m * 0.9, 0.9, '#8dff9e', 0.3], [6.3, -m, 1.24, '#ff9af0'], [6.8, m * 0.8, 1.2, '#ffd84a']]); },
  }),
  data('volta-as-aulas', 'Fev.', 'Volta às aulas', 'Entra de mochila, ergue a garra na chamada e mostra a primeira aula.', '3 semanas a 1 mês', 8, {
    cor: ['#f0a62c', '#f8c25f', '#d8901a'], claro: true, vem: true, parado: 0, roupa: ['mochila'],
    dur: c => 1.8 * (c.meia + 0.35) + 5.4, quadroParado: c => 1.8 * (c.meia + 0.35) + 1.4,
    palavra(t, c) { return t > 1.8 * (c.meia + 0.35) + 2.5 ? '7A 7h' : null; },
    pernas(t, c) { const x0 = -(c.meia + 0.35), T = -1.8 * x0, u = t - T, p = pulo(u, 0.95, 0.08, 0.34); const g = anda(t, x0, [{ ate: 0, ini: 0, fim: T }], { C: 0.32, alto: 0.06 }); return { ...g, hop: p.hop, hip: g.hip + p.hip, ...(p.hop > 0 ? pes(0, p.bico) : {}) }; },
    pose(t, c) { const g = this.pernas(t, c), u = t - 1.8 * (c.meia + 0.35); return { ...gingado(g, 0.14), ...cenas(u, [[-99, { joy: 0.6, mouth: 0.3 }], [0.4, { ...maos([0.17, 0.2, 0.2], [-0.25, 0.9, -0.1], 0.05), nod: 0.05, joy: 0.4 }], [0.95, u => ({ ...mao(1, [0.24, 0.6 + 0.02 * sin(u * 14), 0.04], [0.05, 1, 0], 0.32), ...mao(-1, [0.17, 0.2, 0.2], [-0.25, 0.9, -0.1], 0.05), nod: -0.1, cock: -0.08, joy: 0.8, mouth: 0.9, lids: 0 })], [2.5, u => ({ ...mao(-1, [0.13, 0.17, 0.2], [0.65, 0.72, -0.1], -0.1), ...mao(1, [0.24, 0.24, 0.24], [0.2, 0.75, 0.6], 0.3), nod: 0.06, cock: 0.1 * sin(u * 2.4), joy: 0.7, mouth: 0.4 })], [4.4, u => ({ ...mao(1, [0.25, 0.5, 0.1], [0.1 + 0.4 * sin(u * 10), 1, 0], 0.3), ...mao(-1, ...NA_CINTURA), joy: 1 })]]) }; },
  }),
];
function laco(R, nome, t, mexe) { const g = R.o(nome), k = mola(t, 0.45, 0.85); g.visible = k > 0.01; g.position.set(0.118, 0.318, 0.128); g.rotation.z = mexe; g.scale.setScalar(max(0.001, 1.15 * k)); }
/* na ordem do calendário escolar: fevereiro primeiro */
DATAS.unshift(DATAS.pop());
