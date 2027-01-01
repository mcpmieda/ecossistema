/*
 * A base dos movimentos. As juntas e os nomes são os mesmos do robô do portal (moods.ts da PR 1797), para um movimento
 * daqui poder ser levado para lá. "l" é a mão à esquerda de quem olha e "r" a da direita; a posição é em metros a partir
 * da cintura e (u, v, w) é para onde a garra aponta.
 */
export const { sin, cos, PI, abs, max, min, floor, sqrt, hypot, exp } = Math;
export const DESCANSO = {
  turn: 0, lean: 0, tilt: 0, yaw: 0, nod: 0, cock: 0,
  lx: -0.262, ly: -0.01, lz: 0.045, lu: -0.05, lv: -1, lw: 0.22, lo: 0,
  rx: 0.262, ry: -0.01, rz: 0.045, ru: 0.05, rv: -1, rw: 0.22, ro: 0,
  lids: 0.06, joy: 0, pupil: 1, mouth: 0, near: 0, px: 0, py: 0.2, pz: 0.24, gaze: 1, bulbo: 0,
};
export const JUNTAS = Object.keys(DESCANSO);
/** De 0 a 1 entre dois segundos, suave. */
export const vai = (t, a, b) => { const s = min(1, max(0, (t - a) / (b - a))); return s * s * (3 - 2 * s); };
/** Sobe e desce uma vez. */
export const uma = (t, a, dura) => (t < a || t > a + dura ? 0 : sin(((t - a) / dura) * PI));
/** Passa um pouco do lugar e volta. */
export const mola = (t, a, b) => { const s = min(1, max(0, (t - a) / (b - a))) - 1; return s <= -1 ? 0 : 1 + 2.7 * s ** 3 + 1.7 * s * s; };
export const mistura = (a, b, k) => a + (b - a) * k;
export const lado = sorte => (sorte < 0.5 ? -1 : 1);
export const mao = (q, [x, y, z], [u, v, w], o = 0) => (q < 0 ? { lx: -x, ly: y, lz: z, lu: -u, lv: v, lw: w, lo: o } : { rx: x, ry: y, rz: z, ru: u, rv: v, rw: w, ro: o });
export const maos = (p, d, o) => ({ ...mao(-1, p, d, o), ...mao(1, p, d, o) });
/** A pose que vale em cada momento: a última cuja hora já chegou. As molas do corpo fazem a passagem. */
export const cenas = (t, lista) => { let p = lista[0][1]; for (const [hora, pose] of lista) if (t >= hora) p = pose; return typeof p === 'function' ? p(t) : p; };
/** Lugares de mão que se repetem. */
export const NA_CINTURA = [[0.232, 0.085, 0.07], [-0.86, -0.42, 0.16], 0.05];
export const NO_ALTO = [[0.25, 0.6, 0.04], [0.1, 1, 0], 0.3];
export const NO_PEITO = [[0.085, 0.215, 0.19], [-0.88, 0.42, -0.1], 0.12];
export const OFERECE = [[0.2, 0.2, 0.25], [0.12, 0.62, 0.78], 0.3];
export const ATRAS = [[0.2, 0.08, -0.14], [-0.85, 0.1, -0.35], 0];

/* ---------- pernas ---------- */
const ANCA = 0.088;
export const PE_CASA = (l, face) => [l * ANCA * cos(face), 0, -l * ANCA * sin(face), face, 0];
export const pernas = extra => ({ bx: 0, bz: 0, hop: 0, hip: 0, hx: 0, face: 0, roll: 0, senta: 0, e: null, d: null, ...extra });
const peMeio = (a, b, k, sobe) => { const s = k * k * (3 - 2 * k), p = a.map((v, i) => mistura(v, b[i], s)); p[1] += sobe * sin(k * PI); return p; };
/** De um jeito de pisar para outro, um pé de cada vez. */
export const troca = (A, B, k, sobe = 0.03) => {
  const pa = [A.e ?? PE_CASA(-1, A.face), A.d ?? PE_CASA(1, A.face)], pb = [B.e ?? PE_CASA(-1, B.face), B.d ?? PE_CASA(1, B.face)], s = k * k * (3 - 2 * k), r = {};
  for (const c of ['bx', 'bz', 'hop', 'hip', 'hx', 'face', 'roll', 'senta']) r[c] = mistura(A[c], B[c], s);
  /* os pés são guardados a partir do corpo: enquanto o corpo anda, quem está no chão fica no chão */
  const noChao = (p, L) => [p[0] + L.bx, p[1], p[2] + L.bz, p[3], p[4]], volta = p => [p[0] - r.bx, p[1], p[2] - r.bz, p[3], p[4]];
  const andou = hypot(pa[0][0] + A.bx - pb[0][0] - B.bx, pa[0][2] + A.bz - pb[0][2] - B.bz) + abs(A.face - B.face) * 0.1, h = min(1, andou / 0.05) * sobe;
  r.e = volta(peMeio(noChao(pa[0], A), noChao(pb[0], B), min(1, k / 0.6), h)); r.d = volta(peMeio(noChao(pa[1], A), noChao(pb[1], B), max(0, (k - 0.4) / 0.6), h)); return r;
};
/** Onde está cada pé depois de andar d metros: 60% do passo no chão, parado; o resto no ar. */
const passo = (d, C, fora, alto) => {
  const p = d / C + fora, n = floor(p), u = p - n, chao = C * (n - fora + 0.3) - d;
  if (u < 0.6) return [chao, 0, u < 0.1 ? -0.3 * (1 - u / 0.1) : u > 0.5 ? 0.35 * ((u - 0.5) / 0.1) : 0];
  const w = (u - 0.6) / 0.4, s = w * w * (3 - 2 * w); return [chao + C * s, alto * sin(PI * w), mistura(0.35, -0.3, s)];
};
const ritmo = u => { const a = 0.16, v = 1 / (1 - a); return u <= 0 ? 0 : u >= 1 ? 1 : u < a ? v * u * u / (2 * a) : u > 1 - a ? 1 - v * (1 - u) ** 2 / (2 * a) : v * (u - a / 2); };
/**
 * Anda de um lugar a outro. Cada etapa: { ate, ini, fim } em x, ou { z, ini, fim } para a frente e para trás.
 * Devolve as pernas e também o quanto está andando (m) e o ponto do passo (fase), para os braços acompanharem.
 */
export const anda = (t, de, etapas, { C = 0.3, alto = 0.05, vira = 1.15, costas = false } = {}) => {
  let x = de, z = 0, r = pernas({ bx: x, bz: z, m: 0, fase: 0 });
  for (let i = 0; i < etapas.length; i++) {
    const e = etapas[i], emZ = e.z !== undefined, de0 = emZ ? z : x, D = (emZ ? e.z : e.ate) - de0, s = Math.sign(D) || 1, face = emZ ? 0 : s * vira * (costas || e.costas ? -1 : 1), virando = emZ ? 0.12 : 0.3;
    if (t < e.ini - virando) return r;
    const estado = dist => {
      const c = de0 + s * dist, sentido = costas || e.costas ? -1 : 1, q = [0, 0.5].map((o, k) => { const [a, y, inc] = passo(dist, C, o, alto), l = k ? 1 : -1; return emZ ? [l * ANCA, y, s * a, 0, inc * s] : [l * ANCA * cos(face) + s * a, y, -l * ANCA * sin(face), face, inc * sentido]; });
      const f = dist / C; return pernas({ bx: emZ ? x : c, bz: emZ ? c : z, face, hip: -0.02 + 0.012 * cos(f * 4 * PI + 0.9), hx: 0.012 * sin(f * 2 * PI) * (emZ ? 1 : 0.3), roll: emZ ? 0.03 * sin(f * 2 * PI) : 0, e: q[0], d: q[1], fase: f, m: 1 });
    };
    if (t < e.ini) { const k = (t - e.ini + virando) / virando; return { ...troca(r, estado(0), k), m: k * 0.5, fase: 0 }; }
    if (t < e.fim) return estado(abs(D) * ritmo((t - e.ini) / (e.fim - e.ini)));
    if (emZ) z = e.z; else x = e.ate;
    const seguinte = etapas[i + 1], logo = seguinte && seguinte.z === undefined && seguinte.ini - e.fim < 0.5, casa = pernas({ bx: x, bz: z, m: 0, fase: 0 }), k = min(1, (t - e.fim) / 0.4);
    if (logo && t < seguinte.ini) { const s2 = Math.sign(seguinte.ate - x) || 1; r = { ...troca(estado(abs(D)), pernas({ bx: x, bz: z, face: 0 }), min(1, (t - e.fim) / max(0.05, seguinte.ini - e.fim - 0.3))), m: 0, fase: 0 }; if (t < seguinte.ini - 0.3) return r; r = casa; } else { r = { ...troca(estado(abs(D)), casa, k), m: 1 - k, fase: 0 }; if (k >= 1) r = casa; }
  }
  return r;
};
/** Braços e tronco de quem anda: o braço vai com a perna do outro lado. */
export const gingado = (g, braco = 0.11) => { const f = g.fase * 2 * PI, b = braco * g.m; return { lz: 0.045 - b * cos(f + 0.3), ly: 0.01 * g.m, lw: 0.22 - 1.6 * b * cos(f + 0.3), rz: 0.045 + b * cos(f + 0.3), ry: 0.01 * g.m, rw: 0.22 + 1.6 * b * cos(f + 0.3), turn: -g.face * 0.3, yaw: -g.face * 0.38, tilt: 0.03 * sin(f) * g.m, cock: -0.03 * sin(f) * g.m, nod: 0.03 * cos(2 * f) * g.m, gaze: 1 - g.m * 0.7 }; };
/** Agacha, pula e amortece. */
export const pulo = (t, a, alto, ar = 0.5) => { const u = (t - a) / ar, voa = u > 0 && u < 1; return { hop: voa ? alto * 4 * u * (1 - u) : 0, hip: -0.1 * uma(t, a - 0.34, 0.36) - 0.085 * uma(t, a + ar - 0.02, 0.36), bico: voa ? 0.5 * sin(u * PI) : 0 }; };
export const soma = (...ps) => ps.reduce((a, p) => ({ hop: a.hop + p.hop, hip: a.hip + p.hip, bico: a.bico + p.bico }), { hop: 0, hip: 0, bico: 0 });
export const pes = (face, bico, abre = 1) => ({ e: [-ANCA * abre * cos(face), 0, ANCA * abre * sin(face), face, bico], d: [ANCA * abre * cos(face), 0, -ANCA * abre * sin(face), face, bico] });
/** Número sempre igual para o mesmo i: papel picado e faíscas sem sorteio a cada quadro. */
export const acaso = (i, k = 1) => { const v = sin(i * 127.1 + k * 311.7) * 43758.5453; return v - floor(v); };
