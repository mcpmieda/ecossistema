/*
 * O motor: molas nas juntas (o corpo passa um pouco do lugar e volta, como algo com peso), pernas que pisam, troca de roupa
 * por baixo do chão, olho, tela do peito, papel picado. Não sabe nada de página nem de tela: serve para o site e para testar.
 */
import { DESCANSO, JUNTAS, pernas, troca, PE_CASA, vai, mola, sin, cos, PI, abs, max, min, hypot, mistura } from './base.js';
import { CINTURA } from './robo.js';
import { ONDE, constroi } from './aderecos.js';
import { drawEye, drawGlass, drawShow, drawVoice, drawWord, HOLDING } from './robo/corpo.js';

/** A roupa de cada data toma o lugar da que o professor escolheu, e devolve quando acaba. */
const TOMA = { mochila: ['costas'], orelhasCoelho: ['chapeu'], camisaBrasil: ['cima'], chapeuPalha: ['chapeu'], faixaBahia: ['pescoco'], gravata: ['pescoco'], lacoAmarelo: ['broche'], lacoRosa: ['broche'], lacoAzul: ['broche'], quepe: ['chapeu'], gorroNatal: ['chapeu'], camisaBranca: ['cima'], florAntena: ['antena'], gorroSaci: ['chapeu', 'cabelo'], cabeloCurupira: ['chapeu', 'cabelo'], chapeuBoto: ['chapeu'], terno: ['cima'], cabeloIara: ['chapeu', 'cabelo'], cauda: ['baixo', 'sapato'], fone: ['chapeu'] };

const PUXA = 95, SEGURA = 13.5, CALMAS = new Set(['near', 'lids', 'joy', 'pupil', 'mouth', 'gaze', 'px', 'py', 'pz', 'bulbo']);
const FUNDO = -1.35, onda = (t, s) => sin(t * 0.73 + s) * 0.6 + sin(t * 1.31 + s * 2.7) * 0.4;
export const QUIETO = { id: 'quieto', nome: 'Respirar e piscar', dur: 9e9, pose: (_, { segura } = {}) => HOLDING[segura] ?? {}, cor: ['#2d3290', '#4148b4', '#232879'], perto: 1 };

export function criaCena(O, robo) {
  const { T } = O, r = robo, roupas = r.roupas; O.olho = r.olho.textura;
  const partes = { palco: r.palco, cintura: r.cintura, cabeca: r.cabeca, antena: r.antena, maoE: r.bracos[0].mao, maoD: r.bracos[1].mao, peE: r.pernas[0].pe, peD: r.pernas[1].pe };
  const pose = { ...DESCANSO }, vel = Object.fromEntries(JUNTAS.map(j => [j, 0])), itens = new Map();
  let mov = QUIETO, t = 0, relogio = 0, coracao = 0, sorte = 0.7, pisca = 1.6, fase = 'toca', fim = 0, proximo = null, meia = 0.75, alvo = null, repete = true;
  let L = pernas({}), Lde = null, desde = 0, vestido = new Set(), usa = new Set(), altura = 0, sobe = 0, quadros = 0;
  const olho = { x: 0, y: 0, ax: 0, ay: 0, prox: 0 }, ant = { a: 0, v: 0 }, cai = { a: 0, v: 0 };

  /* papel picado, chuva, faíscas e fumaça */
  const chuva = (geo, n) => { const m = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ side: T.DoubleSide }), n); m.frustumCulled = false; m.count = 0; m.setColorAt(0, new T.Color('#ffffff')); r.palco.add(m); return m; };
  const papeis = chuva(new T.PlaneGeometry(1, 1), 120), pontos = chuva(new T.SphereGeometry(1, 8, 6), 170), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(), COR = {}, cor = c => (COR[c] ??= new T.Color(c));
  const poe = (malha, i, x, y, z, rx, ry, rz, sx, sy, c) => { if (malha.count >= malha.instanceMatrix.count) return; M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sx)); malha.setMatrixAt(malha.count, M); malha.setColorAt(malha.count++, cor(c)); };
  /* sombra macia no chão */
  const s = O.quadro(64, 64), d = s.pena.createRadialGradient(32, 32, 2, 32, 32, 31); d.addColorStop(0, 'rgba(6,8,40,.62)'); d.addColorStop(0.55, 'rgba(6,8,40,.28)'); d.addColorStop(1, 'rgba(6,8,40,0)'); s.pena.fillStyle = d; s.pena.fillRect(0, 0, 64, 64); s.textura.needsUpdate = true;
  const sombras = [0.2, 0.2, 0.44].map(w => { const m = new T.Mesh(new T.PlaneGeometry(w, w * 1.15), new T.MeshBasicMaterial({ map: s.textura, transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.position.y = 0.002; m.renderOrder = -1; r.palco.add(m); return m; });

  const item = nome => {
    let i = itens.get(nome);
    if (!i) { const dentro = constroi(nome, O), fora = O.junta(dentro); fora.visible = false; partes[ONDE[nome]].add(fora); i = { fora, dentro, casa: dentro.position.clone(), giro: dentro.rotation.clone(), k: 0 }; itens.set(nome, i); }
    return i;
  };
  const R = {
    pose, get pernas() { return L; }, get meia() { return meia; }, balanco: 0, cai: 0, semPernaE: false, semPernaD: false, semBolinha: false,
    o: nome => item(nome).dentro,
    papel: (i, x, y, z, rx, ry, rz, tam, c, fino = 0.7) => poe(papeis, i, x, y, z, rx, ry, rz, tam * fino, tam, c),
    ponto: (i, x, y, z, tam, c) => tam > 0 && poe(pontos, i, x, y, z, 0, 0, 0, tam, tam, c),
    maoNoMundo(q, longe, em) { const c = q ? 'r' : 'l'; P.set(pose[c + 'u'], pose[c + 'v'], pose[c + 'w']).normalize().multiplyScalar(longe); return em.set(pose[c + 'x'], pose[c + 'y'], pose[c + 'z']).add(P).applyMatrix4(r.cintura.matrixWorld); },
  };
  const ctx = () => ({ sorte, meia, segura: roupas.holds });
  const dura = m => (typeof m.dur === 'function' ? m.dur(ctx()) : m.dur);
  const veste = m => { usa = new Set([...(m.roupa ?? []), ...(m.objetos ?? [])]); vestido = new Set(m.roupa ?? []); for (const n of usa) item(n); roupas.lend([...usa].flatMap(n => TOMA[n] ?? [])); roupas.busy([...usa].some(n => !TOMA[n])); };
  const pernasDe = (m, q) => { if (m.pernas) return m.pernas(q, ctx()); const p = m.pose(q, ctx()), g = m.gira?.(q) ?? 0; return pernas({ hop: (p.hop ?? 0) < -0.1 ? p.hop * 2.2 : max(0, p.hop ?? 0), hip: (p.hop ?? 0) < -0.1 ? 0 : 0.0022 * sin(relogio * 1.9) - 0.003, face: g, hx: 0.004 * onda(relogio, 2) }); };
  const foraDaTela = () => abs(L.bx) > meia + 0.12 || L.hop < -0.9 || L.hop > 1.1;

  const comeca = m => { mov = m; t = 0; sorte = ((relogio * 7.13) % 1 + 1) % 1; Lde = foraDaTela() || m.vem ? null : { ...L, e: [...(L.e ?? PE_CASA(-1, L.face))], d: [...(L.d ?? PE_CASA(1, L.face))] }; if (Lde) Lde.face = Math.atan2(sin(Lde.face), cos(Lde.face)); desde = 0; fase = 'toca'; fim = dura(m); veste(m); };
  /** Passa para outro movimento. Se a roupa muda, ou se ele entra pela beirada, abaixa, some e volta. */
  const toca = (m, ja = false) => {
    const outra = [...(m.roupa ?? [])].join() !== [...vestido].join(), some = !foraDaTela() && (m.vem || outra || m.fixo);
    if (ja) { L = pernas({}); comeca(m); Lde = null; return; }
    proximo = m; if (some) { fase = 'some'; desde = 0; } else if (foraDaTela() && !m.vem) { fase = 'surge'; desde = 0; mov = QUIETO; veste(m); if (m.fixo) { L = pernas({ hop: FUNDO }); comeca(m); } } else comeca(m);
  };

  const quer = dt => {
    const vivo = fase === 'toca' && t <= fim, p = vivo ? mov.pose(t, ctx()) : {}, w = { ...DESCANSO, ...p };
    if (fase === 'some') Object.assign(w, { nod: 0.1, lids: 0.6 });
    if (fase === 'surge') Object.assign(w, { nod: -0.12, joy: 0.6, pupil: 1.15 });
    w.tilt += onda(relogio, 1) * 0.012; w.cock += onda(relogio, 4) * 0.022; w.lean += onda(relogio, 7) * 0.008;
    if (alvo && w.gaze > 0) { const longe = hypot(alvo.x, alvo.y) + 220; w.yaw += alvo.x / longe * 0.62 * w.gaze; w.nod += alvo.y / longe * 0.4 * w.gaze; olho.ax = alvo.x / longe * 0.9; olho.ay = alvo.y / longe * 0.9; }
    else if (w.gaze < 0.5 && vivo) { olho.ax = max(-0.85, min(0.85, w.yaw * 1.5)); olho.ay = max(-0.7, min(0.7, w.nod * 1.9)); }
    else if (relogio > olho.prox) { olho.prox = relogio + 0.6 + (sin(relogio * 91) + 1) * 1.2; const a = sin(relogio * 57), b = sin(relogio * 83); olho.ax = abs(a) < 0.45 ? 0 : a * 0.55; olho.ay = abs(b) < 0.5 ? 0 : b * 0.35; }
    if (relogio > pisca) { if (relogio - pisca < 0.15) w.lids = 1; else pisca = relogio + (sin(relogio * 37) > 0.7 ? 0.18 : 2.2 + 1.8 * sin(relogio * 13)); }
    return w;
  };
  const passo = dt => {
    relogio += dt; desde += dt; coracao += dt * 0.42 * (mov.pulso ?? 1); if (fase === 'toca') t += dt;
    if (fase === 'some' && desde > 0.42) { L = pernas({ hop: FUNDO }); const m = proximo; if (m.vem || m.fixo) { for (const n of itens.keys()) itens.get(n).k = m.roupa?.includes(n) ? 1 : 0; comeca(m); } else { veste(m); for (const [n, i] of itens) i.k = m.roupa?.includes(n) ? 1 : 0; mov = QUIETO; fase = 'surge'; desde = 0; } }
    if (fase === 'surge' && desde > 0.62) comeca(proximo);
    if (fase === 'toca' && t > fim + 0.9 && repete && mov !== QUIETO) toca(mov);
    /* pernas */
    let novo = fase === 'toca' ? pernasDe(mov, min(t, fim)) : pernasDe(QUIETO, 0);
    if (fase === 'some') novo = { ...(Lde0 ?? novo), hop: FUNDO * vai(desde, 0.08, 0.4), hip: -0.06 * vai(desde, 0, 0.1) };
    if (fase === 'surge') novo.hop = FUNDO * (1 - mola(desde, 0, 0.5));
    if (fase !== 'some') Lde0 = novo;
    const passa = 0.34; if (fase === 'toca' && Lde && desde < passa) novo = troca(Lde, novo, desde / passa, 0.035);
    sobe = (novo.hop - L.hop) / dt; L = { ...novo };
    /* molas */
    const w = quer(dt), f = fase === 'toca' ? mov.firme ?? 1 : 1; let vc = 0;
    for (const j of JUNTAS) { const calma = CALMAS.has(j), k = calma ? 170 * (j[0] === 'p' ? f * f : 1) : PUXA * f * f, h = calma ? 26 * (j[0] === 'p' ? f : 1) : SEGURA * f; vel[j] += (k * (w[j] - pose[j]) - h * vel[j]) * dt; pose[j] += vel[j] * dt; }
    /* antena, orelhas e pontas de gorro chegam atrasadas */
    ant.v += (-(vel.cock + vel.tilt) * 5 - vel.yaw * 2.2 - 190 * ant.a - 5.5 * ant.v) * dt; ant.a += ant.v * dt;
    cai.v += ((max(-3, min(3, sobe)) - altura) * 26 + vel.nod * 3 - 150 * cai.a - 9 * cai.v) * dt; altura = max(-3, min(3, sobe)); cai.a += cai.v * dt;
    const e = 1 - Math.exp(-dt * 16); olho.x += (olho.ax - olho.x) * e; olho.y += (olho.ay - olho.y) * e;
    for (const [n, i] of itens) i.k = max(0, min(1, i.k + (usa.has(n) && !(fase !== 'toca' && !vestido.has(n)) && !(fase === 'toca' && t > fim && !vestido.has(n)) ? dt / 0.3 : -dt / 0.18)));
  };
  let Lde0 = null;

  /* o olho e a tela são os do portal, no jeito que o professor escolheu */
  const pintaOlho = () => {
    const { pena, w, textura } = r.olho; drawEye(pena, w, { x: olho.x, y: olho.y, pupil: pose.pupil, lids: pose.lids, joy: pose.joy }, roupas.eye, relogio); textura.needsUpdate = true;
  };
  const pintaTela = () => {
    const { pena: c, w, h, textura } = r.tela, vivo = fase === 'toca' && t <= fim, texto = vivo ? mov.palavra?.(t, ctx()) : null, faz = vivo ? mov.tela?.(t, ctx()) : null;
    drawGlass(c, w, h, roupas.screen.color);
    if (typeof faz === 'function') faz(c, w, h); else if (texto) drawWord(c, w, h, texto); else if (faz === 'voz') drawVoice(c, h, relogio); else drawShow(c, w, h, { ...roupas.screen, beat: coracao });
    c.shadowBlur = 0; textura.needsUpdate = true;
  };

  /** Põe tudo no lugar para o quadro de agora. */
  const mostra = () => {
    const vivo = fase === 'toca';
    r.raiz.position.set(L.bx, L.hop, L.bz); r.raiz.rotation.set(0, L.face, L.roll);
    r.cintura.position.set(L.hx, CINTURA + L.hip + 0.0022 * sin(relogio * 1.9), 0); r.cintura.rotation.set(pose.lean, pose.turn, pose.tilt);
    r.pescoco.rotation.set(pose.nod * 0.35, pose.yaw * 0.35, pose.cock * 0.4); r.cabeca.rotation.set(pose.nod * 0.65, pose.yaw * 0.65, pose.cock * 0.6); r.antena.rotation.z = ant.a;
    r.bracos[0].alcanca(pose.lx, pose.ly, pose.lz, pose.lu, pose.lv, pose.lw, pose.lo); r.bracos[1].alcanca(pose.rx, pose.ry, pose.rz, pose.ru, pose.rv, pose.rw, pose.ro);
    [L.e ?? PE_CASA(-1, L.face), L.d ?? PE_CASA(1, L.face)].forEach((q, i) => { const pe = r.pernas[i].pe, inc = q[4]; pe.position.set(q[0] + L.bx, q[1] + L.hop + abs(sin(inc)) * 0.1, q[2] + L.bz); pe.rotation.set(inc, q[3], 0); const a = max(0, 1 - max(0, q[1] + L.hop) * 3.2) * (L.hop < -0.05 ? 0 : 1); sombras[i].position.set(q[0] + L.bx, 0.002, q[2] + L.bz + 0.02); sombras[i].material.opacity = a; });
    sombras[2].position.set(L.bx + L.hx, 0.0015, L.bz); sombras[2].material.opacity = 0.75 * max(0, 1 - max(0, L.hop) * 2.4) * (L.hop < -0.05 ? 0 : 1);
    r.raiz.updateMatrixWorld(true); r.pernas[0].pe.updateMatrixWorld(true); r.pernas[1].pe.updateMatrixWorld(true);
    R.balanco = max(-0.6, min(0.6, ant.a)); R.cai = max(-0.7, min(0.7, cai.a)); R.semPernaE = R.semPernaD = R.semBolinha = false; papeis.count = pontos.count = 0;
    for (const [n, i] of itens) { i.fora.visible = i.k > 0.01; i.fora.scale.setScalar(max(0.001, vestido.has(n) ? 1 : mola(i.k, 0, 1))); i.dentro.visible = true; }
    if (vivo) mov.faz?.(min(t, fim), R, ctx());
    papeis.instanceMatrix.needsUpdate = pontos.instanceMatrix.needsUpdate = true; if (papeis.instanceColor) papeis.instanceColor.needsUpdate = true; if (pontos.instanceColor) pontos.instanceColor.needsUpdate = true;
    /* objetos que seguem a mira da pose */
    if (mov.grupo === 'portal' || mov.id === 'procurar') for (const n of mov.objetos ?? []) if (ONDE[n] === 'cintura') { item(n).dentro.position.set(pose.px, pose.py, pose.pz); }
    r.pernas.forEach((p, i) => { const v = !(i ? R.semPernaD : R.semPernaE); p.pe.visible = p.tubo.visible = v; if (v) p.estica(L.senta); });
    roupas.tick(relogio, ant.a, cai.a); r.bolinha.visible = !R.semBolinha && roupas.look.worn.antena[0] === 'bolinha'; const b = pose.bulbo; r.lampada.emissiveIntensity = 0.35 + pose.near * 0.6 * (0.6 + 0.4 * sin(relogio * 5)) + b; r.girar.rotation.z = -pose.near * 2.2;
    r.botoes.forEach((m, i) => { m.emissiveIntensity = 0.12 + 0.8 * max(0, sin(relogio * 1.8 - i * 1.1)); }); r.dentes.forEach((d, i) => { const a = 0.75 + abs(sin(relogio * 11 + i * 1.9)) * pose.mouth * 0.9; d.scale.y = mistura(1, a, min(1, pose.mouth * 3)); });
    if (quadros % 2 === 0) pintaOlho(); if (quadros++ % 4 === 0) pintaTela();
  };
  veste(QUIETO);
  return {
    toca, mostra, R, item, roupas,
    avanca(dt) { let falta = min(0.14, dt); while (falta > 1e-6) { const k = min(falta, 1 / 120); passo(k); falta -= k; } },
    /** Vai direto para o meio do movimento, parado: para quem pede menos animação e para as miniaturas. */
    para(m, quando) { toca(m, true); const q = quando ?? m.quadroParado?.(ctx()) ?? m.parado ?? 1; for (const [n, i] of itens) i.k = usa.has(n) ? 1 : 0; for (let k = 0; k < q; k += 1 / 120) passo(1 / 120); for (const [n, i] of itens) i.k = usa.has(n) ? 1 : 0; quadros = 0; mostra(); },
    olha: a => { alvo = a; }, set meia(v) { meia = v; }, set repete(v) { repete = v; },
    get estado() { const vivo = fase === 'toca'; return { mov, t, fim, fase, fala: vivo && t <= fim ? mov.fala?.(t, ctx()) ?? null : null, cor: vivo && mov.corDe ? mov.corDe(min(t, fim)) : (fase === 'toca' ? mov : proximo ?? mov).cor, perto: (vivo ? mov : proximo ?? mov).perto ?? null, near: pose.near, fora: foraDaTela(), pose, L }; },
  };
}
