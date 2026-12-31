import { DIA } from './dia.js';
import { DATAS } from './datas.js';
import { PORTAL } from './portal.js';
import { oficina, montaRobo, OLHO_EM } from './robo.js';
import { criaCena } from './cena.js';
import { beLight, readLook, samples } from './robo/corpo.js';

/* A parte da página com todos os movimentos. Só é carregada quando alguém a abre. */
const $ = i => document.getElementById(i), palco = $('palco'), lugar = $('lugar'), lista = $('lista'), abas = document.querySelector('.abas');
/* gravados em Blender: são imagens prontas, não passam pelo 3D da página */
const REAL = [
  { id: 'real-estrela', grupo: 'real', nome: 'Estrela e capa', ideia: 'Tira a estrela do rosto, abraça no peito e balança com a capa.', cor: ['#2d3290', '#4148b4', '#232879'], arquivo: 'real-estrela.webp', parado: 'real-estrela-parado.webp', mini: 'mini-estrela.webp', nota: 'animado', perto: 1 },
  { id: 'real-corpo', grupo: 'real', nome: 'Corpo inteiro', ideia: 'O mesmo robô em pé, com a estrela e a capa. Imagem parada.', cor: ['#2d3290', '#4148b4', '#232879'], arquivo: 'real-corpo.webp', parado: 'real-corpo.webp', mini: 'mini-corpo.webp', nota: 'imagem', perto: 2 }];
const MOVS = [...DIA, ...DATAS, ...PORTAL, ...REAL], novos = l => l.filter(m => m.selo === 'novo').length;
const GRUPOS = [
  ['real', 'Realista', REAL, 'Seu robô em metal, tinta e tecido de verdade.'],
  ['dia', 'Dia a dia', DIA, `${novos(DIA)} novos e ${DIA.length - novos(DIA)} adaptados do que o portal já tem.`],
  ['datas', 'Datas', DATAS, 'Todos novos, só com as datas que você marcou com sim.'],
  ['portal', 'Já no portal', PORTAL, 'Como estão hoje, para comparar.']];
const COL = 10, W = 66, H = 72;
let aberta = true, meu = null, comMeu = true;
let grupo = 'real', atual = REAL[0], vive = () => {}, cena = null, emFila = false, visita = null, noSite = false, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- botões ---------- */
abas.innerHTML = GRUPOS.map(([id, nome, l]) => `<button type="button" role="tab" id="aba-${id}" data-g="${id}">${nome}<b>${l.length}</b></button>`).join('');
const pe = m => (m.nota ? m.nota : m.grupo === 'datas' ? m.dia : m.grupo === 'dia' ? (m.selo === 'novo' ? 'novo' : `era “${m.de}”`) : '');
const quebra = n => n.replace(/(Indepen|Cumpri|Malaba|Espregui|Come|Apresen|Descon|Procu)(?=[a-zç]{4})/, '$1&shy;');
const pinta = () => {
  const g = GRUPOS.find(x => x[0] === grupo);
  for (const b of abas.children) b.setAttribute('aria-selected', b.dataset.g === grupo);
  $('conta').textContent = g[3]; $('todos').hidden = $('quem').hidden = grupo === 'real';
  lista.innerHTML = g[2].map(m => { const i = MOVS.indexOf(m); return `<button type="button" data-m="${m.id}" aria-pressed="${m === atual}"><i${m.mini ? ' class="mini"' : ''} style="${m.mini ? `--f:url(${m.mini});` : ''}--c:${m.cor[0]};--x:${-(i % COL) * W - 6}px;--y:${-Math.floor(i / COL) * H}px"></i><span>${quebra(m.nome)}${pe(m) ? `<small>${pe(m)}</small>` : ''}</span></button>`; }).join('');
};
const ehReal = () => atual.grupo === 'real', no3d = () => (ehReal() ? DIA[0] : atual);
/* troca entre a imagem realista e o robô em 3D da página */
let corAgora = '', recado = 'Montando o robô…';
const aviso = t => { recado = t; $('aviso').hidden = !t || (ehReal() && !calmo); if (t) $('aviso').textContent = t; };
const mostraReal = () => {
  const r = ehReal(), i = $('real'); palco.classList.toggle('real', r); i.hidden = !r;
  if (!calmo) $('aviso').hidden = r || !recado;
  if (!r) return;
  /* a imagem parada aparece na hora; a animada, que é pesada, entra quando termina de baixar */
  const quer = atual; i.alt = 'Robô realista: ' + quer.nome;
  if (calmo || quer.arquivo === quer.parado) i.src = quer.parado;
  else if (i.getAttribute('src') !== quer.arquivo) { i.src = quer.parado; const p = new Image(); p.onload = () => { if (atual === quer) i.src = quer.arquivo; }; p.src = quer.arquivo; }
  corAgora = ''; quer.cor.forEach((v, k) => palco.style.setProperty('--w' + k, v));
  palco.classList.toggle('inteiro', quer.perto > 1); $('fala').classList.remove('on');
};
const conta = m => { $('nome').textContent = m.nome; $('ideia').textContent = m.ideia + (m.quando ? ` Aparece: ${m.quando[0].toLowerCase()}${m.quando.slice(1)}.` : ''); };
const escolhe = (m, veio) => {
  if (m.grupo !== grupo) { grupo = m.grupo; atual = m; pinta(); }
  atual = m; visita = null; conta(m);
  for (const b of lista.children) b.setAttribute('aria-pressed', b.dataset.m === m.id);
  if (veio !== 'link') try { history.replaceState(null, '', '#' + m.id); } catch { /* sem endereço próprio */ }
  mostraReal(); if (cena && !ehReal()) calmo ? para() : cena.toca(m); vive();
};
abas.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; grupo = b.dataset.g; pinta(); if (grupo === 'real') { fila(false); if (!ehReal()) escolhe(REAL[0]); } else if (emFila) escolhe(GRUPOS.find(x => x[0] === grupo)[2][0]); });
lista.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; fila(false); escolhe(MOVS.find(m => m.id === b.dataset.m)); });
const fila = v => { emFila = v; $('todos').textContent = v ? 'Parar' : 'Passar todos'; };
$('todos').addEventListener('click', () => { fila(!emFila); if (emFila) { const l = GRUPOS.find(x => x[0] === grupo)[2]; escolhe(l.includes(atual) && atual !== l.at(-1) ? atual : l[0]); } });
const doLink = () => { const m = MOVS.find(x => '#' + x.id === location.hash); if (m && m !== atual) escolhe(m, 'link'); };
pinta(); conta(atual); mostraReal(); doLink();

/* o robô como o professor montou, ou o da escola */
function vesteMeu() { cena?.roupas.wear(readLook(comMeu ? meu : null)); $('quem').textContent = comMeu ? 'Meu robô' : 'Da escola'; $('quem').setAttribute('aria-pressed', comMeu); if (cena && calmo) para(); }
$('quem').addEventListener('click', () => { comMeu = !comMeu; vesteMeu(); });
export const movimentos = { ver(v, visual) { aberta = v; if (JSON.stringify(visual) !== JSON.stringify(meu)) { meu = visual; vesteMeu(); } vive(); }, ir: doLink, tem: () => MOVS.some(m => '#' + m.id === location.hash) };

/* ---------- 3D ---------- */
let para = () => {};
try {
  const T = await import('./lib/three.module.min.js').catch(() => import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js'));
  await Promise.race([document.fonts.load('800 40px Geist'), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
  const tela = document.createElement('canvas'); tela.setAttribute('role', 'img'); tela.setAttribute('aria-label', 'Robô vermelho em 3D');
  const pintor = new T.WebGLRenderer({ canvas: tela, antialias: true, alpha: true, powerPreference: 'high-performance' });
  pintor.toneMapping = T.NeutralToneMapping; pintor.toneMappingExposure = 0.94;
  /* nada aparece abaixo do chão: é por ali que ele some para trocar de roupa */
  pintor.clippingPlanes = [new T.Plane(new T.Vector3(0, 1, 0), 0)];
  const mundo = new T.Scene(), camera = new T.PerspectiveCamera(20, 1, 0.2, 30);
  mundo.environment = luzes(T, pintor); mundo.environmentIntensity = 0.55;
  const sol = new T.DirectionalLight('#fff4df', 2.1), fundo = new T.DirectionalLight('#8fb4ff', 1.6); sol.position.set(-1.4, 2.6, 2.4); fundo.position.set(2, 1.4, -1.6); mundo.add(sol, fundo);
  /* celular, ou computador fraco: menos detalhe, que nesse tamanho não aparece */
  const leve = matchMedia('(hover:none)').matches || (navigator.hardwareConcurrency || 8) <= 4; beLight(leve);
  const O = oficina(T, (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })), robo = montaRobo(O);
  /* as tintas ficam prontas antes: a primeira roupa não espera por elas */
  pintor.render(mundo, camera);
  await Promise.race([pintor.compileAsync(samples(), new T.PerspectiveCamera(), mundo), new Promise(r => setTimeout(r, 4000))]).catch(() => {});
  mundo.add(robo.palco); cena = criaCena(O, robo); cena.repete = true; vesteMeu();

  let dens = Math.min(leve ? 1.6 : 2, devicePixelRatio || 1), larg = 1, alt = 1, meia = 0.8, perto = 2, rosto = { x: 0, y: 0 };
  const P = new T.Vector3(), mix = (a, b, k) => a + (b - a) * k;
  const enquadra = () => {
    const a = larg / alt; camera.aspect = a;
    if (noSite) { const n = perto, H2 = n <= 1 ? mix(0.4, 0.86, n) : mix(0.86, 1.5, n - 1), b = n <= 1 ? mix(OLHO_EM - 0.2, OLHO_EM - 0.56, n) : mix(OLHO_EM - 0.56, -0.05, n - 1), D = 2.5; camera.position.set(0.16, b + H2 / 2 + 0.16, D); camera.lookAt(0, b + H2 / 2, 0); camera.zoom = 2 * D * Math.tan(Math.PI / 18) / H2; meia = 0.75 * a; }
    else { const H1 = Math.max(1.62, 1.26 / a), b = -0.12, D = H1 / (2 * Math.tan(Math.PI / 18)); camera.zoom = 1; camera.position.set(0, b + H1 / 2 + 0.32, D); camera.lookAt(0, b + H1 / 2, 0); meia = H1 * a / 2; }
    camera.updateProjectionMatrix(); camera.updateMatrixWorld(); cena.meia = meia;
    P.set(0, OLHO_EM, 0.1).project(camera); rosto = { x: (P.x + 1) / 2 * larg, y: (1 - P.y) / 2 * alt };
    if (!noSite) { P.set(0, 0, -0.3).project(camera); document.querySelector('.chao').style.height = (P.y + 1) / 2 * 100 + '%'; }
  };
  const mede = () => { larg = Math.max(1, lugar.clientWidth); alt = Math.max(1, lugar.clientHeight); pintor.setPixelRatio(dens); pintor.setSize(larg, alt, false); enquadra(); if (calmo) para(); };
  const observa = new ResizeObserver(mede);

  let falaAgora = '';
  const veste = e => {
    const c = e.cor.join(); if (c !== corAgora) { corAgora = c; e.cor.forEach((v, i) => palco.style.setProperty('--w' + i, v)); }
    const f = e.fala ?? ''; if (f !== falaAgora) { falaAgora = f; if (f) $('fala').textContent = f; $('fala').classList.toggle('on', !!f); }
    if (noSite) { const quer = e.perto ?? Math.max(0, Math.min(1, e.near)); perto += (quer - perto) * 0.12; palco.classList.toggle('inteiro', quer > 1.2); enquadra(); }
  };
  const desenha = () => { cena.mostra(); pintor.render(mundo, camera); };
  para = () => { if (ehReal()) return; cena.para(atual); if (noSite) perto = cena.estado.perto ?? 1; veste(cena.estado); cena.para(atual); pintor.render(mundo, camera); };

  /* a cada quadro: se o aparelho sofre, desenha com menos pontos */
  let antes = 0, soma = 0, quantos = 0, pede = 0, visto = true;
  const quadro = agora => {
    pede = requestAnimationFrame(quadro);
    /* um quadro com erro não acaba com os outros; muitos seguidos, sim */
    try { umQuadro(agora); erros = 0; } catch (e) { console.error(e); if (++erros === 12) parou('E', String(e)); }
  };
  let erros = 0, tomado = 0;
  const umQuadro = agora => {
    const dt = Math.min(0.1, (agora - antes) / 1000 || 0.016); antes = agora;
    if (dt < 0.09) { soma += dt; if (++quantos >= 50) { if (soma / quantos > 0.024 && dens > 1) { dens = Math.max(1, dens * 0.75); mede(); } soma = quantos = 0; } }
    cena.avanca(dt); const e = cena.estado; veste(e); desenha();
    if (e.fase === 'toca' && e.t > e.fim + (visita ? 0.1 : 0.7)) {
      if (visita) { visita = null; conta(atual); cena.toca(atual); }
      else if (emFila && e.mov === atual) { const l = GRUPOS.find(x => x[0] === atual.grupo)[2]; const m = l[(l.indexOf(atual) + 1) % l.length]; escolhe(m); lista.querySelector(`[data-m="${m.id}"]`)?.scrollIntoView({ block: 'nearest' }); }
    }
  };
  const deve = () => aberta && !calmo && !ehReal() && visto && !document.hidden && !tomado;
  vive = () => { cancelAnimationFrame(pede); if (deve()) { antes = performance.now(); pede = requestAnimationFrame(quadro); } };
  /* alguns aparelhos param de pedir quadros: um relógio pede no lugar deles */
  setInterval(() => { if (deve() && performance.now() - antes > 400) { cancelAnimationFrame(pede); quadro(performance.now()); } }, 60);
  const parou = (letra, porque = '') => {
    aviso('O robô parou de se mexer aqui.'); const b = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Recarregar' }), n = document.createElement('small');
    b.addEventListener('click', () => location.reload()); n.textContent = `Código M${letra} ${porque.slice(0, 80)}`; n.style.display = 'block'; $('aviso').append(b, n);
  };
  document.addEventListener('visibilitychange', vive); new IntersectionObserver(l => { visto = l.at(-1).isIntersecting; vive(); }).observe(palco);

  /* o olho segue o dedo ou o mouse; tocar no robô faz cócegas */
  let esquece = 0;
  addEventListener('pointermove', e => { if (!aberta || ehReal()) return; const q = lugar.getBoundingClientRect(); cena.olha({ x: e.clientX - q.left - rosto.x, y: e.clientY - q.top - rosto.y }); clearTimeout(esquece); esquece = setTimeout(() => cena.olha(null), 2600); }, { passive: true });
  const TOQUE = ['p-cocegas', 'p-girar', 'p-esconder', 'p-dancar', 'p-cumprimentar'].map(i => PORTAL.find(m => m.id === i)); let vez = 0;
  lugar.addEventListener('click', () => { if (calmo || ehReal()) return; fila(false); visita = TOQUE[vez++ % TOQUE.length]; $('nome').textContent = visita.nome; $('ideia').textContent = 'Porque você tocou nele. Já existe no portal.'; cena.toca(visita); });

  const vista = v => { noSite = v; palco.classList.toggle('site', v); $('site').hidden = !v; $('v-grande').setAttribute('aria-pressed', !v); $('v-site').setAttribute('aria-pressed', v); perto = atual.perto ?? 1; mede(); };
  $('v-grande').addEventListener('click', () => vista(false)); $('v-site').addEventListener('click', () => vista(true));

  lugar.append(tela); observa.observe(lugar); mede(); $('foto').remove(); aviso('');
  if (calmo) { para(); $('aviso').hidden = false; $('aviso').textContent = 'Seu aparelho pede menos animação.'; const b = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Ver em movimento' }); b.addEventListener('click', () => { calmo = false; aviso(''); mostraReal(); cena.toca(no3d()); vive(); }); $('aviso').append(b); }
  else { cena.toca(no3d(), true); vive(); }
  /* o aparelho pode tomar o desenho quando falta memória; quase sempre devolve logo */
  tela.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(pede); tomado = setInterval(() => { if (aberta && !document.hidden && !ehReal()) { clearInterval(tomado); parou('G'); } }, 3000); });
  tela.addEventListener('webglcontextrestored', () => { clearInterval(tomado); tomado = 0; mundo.environment = luzes(T, pintor); aviso(''); if (calmo) para(); vive(); });
  /* deixa as roupas prontas aos poucos, para a primeira troca não travar */
  const nomes = [...new Set(MOVS.flatMap(m => [...(m.roupa ?? []), ...(m.objetos ?? [])]))]; const folga = f => (self.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 120));
  const faz = () => { if (!aberta) return setTimeout(faz, 1500); const n = nomes.shift(); if (n) { cena.item(n); folga(faz); } else pintor.compileAsync(mundo, camera).catch(() => {}); }; setTimeout(faz, 2500);
} catch (erro) {
  console.error(erro); cena = null; aviso('O 3D não abriu neste aparelho. As miniaturas mostram cada pose.');
}

/* sala com painéis de luz para o metal refletir (a mesma ideia da RoomEnvironment do three.js) */
function luzes(T, pintor) {
  const s = new T.Scene(), g = new T.BoxGeometry(), sala = new T.Mesh(g, new T.MeshStandardMaterial({ side: T.BackSide })), l = new T.PointLight(0xffffff, 900, 28, 2); s.position.y = -3.5; l.position.set(0.418, 16.199, 0.3); sala.position.set(-0.757, 13.219, 0.717); sala.scale.set(31.713, 28.305, 28.591); s.add(l, sala);
  for (const [p, r, e] of [[[-10.906, 2.009, 1.846], -0.195, [2.328, 7.905, 4.651]], [[-5.607, -0.754, -0.758], 0.994, [1.97, 1.534, 3.955]], [[6.167, 0.857, 7.803], 0.561, [3.927, 6.285, 3.687]], [[-2.017, 0.018, 6.124], 0.333, [2.002, 4.566, 2.064]], [[2.291, -0.756, -2.621], -0.286, [1.546, 1.552, 1.496]], [[-2.193, -0.369, -5.547], 0.516, [3.875, 3.487, 2.986]]]) { const m = new T.Mesh(g, new T.MeshStandardMaterial()); m.position.set(...p); m.rotation.y = r; m.scale.set(...e); s.add(m); }
  for (const [p, e, f] of [[[-16.116, 14.37, 8.208], [0.1, 2.428, 2.739], 50], [[-16.109, 18.021, -8.207], [0.1, 2.425, 2.751], 50], [[14.904, 12.198, -1.832], [0.15, 4.265, 6.331], 17], [[-0.462, 8.89, 14.52], [4.38, 5.441, 0.088], 43], [[3.235, 11.486, -12.541], [2.5, 2, 0.1], 20], [[0, 20, 0], [1, 0.1, 1], 100]]) { const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: 0x000000, emissive: 0xffffff, emissiveIntensity: f })); m.position.set(...p); m.scale.set(...e); s.add(m); }
  const c = new T.PMREMGenerator(pintor), t = c.fromScene(s, 0.04).texture; c.dispose(); return t;
}
