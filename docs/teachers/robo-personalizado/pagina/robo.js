import { bodyOf, buildRobot, dress, FACE, HEAD, NECK, WAIST } from './robo/corpo.js';

/* O que constrói as peças dos movimentos e das datas, em metros, com o robô olhando para +z. */
export const CINTURA = WAIST, ROSTO = FACE;
export const OLHO_EM = WAIST + NECK + HEAD + FACE;
const PERNA = 0.29, ANCA = 0.088;

/** Tudo que constrói peças: guarda o THREE e o jeito de criar um canvas (no navegador ou fora dele). */
export function oficina(T, novoCanvas) {
  /* caixa de cantos redondos (mesma conta do RoundedBoxGeometry do three.js, sem as coordenadas de imagem) */
  const caixaRedonda = (w, h, d, voltas, raio) => {
    raio = Math.min(w / 2, h / 2, d / 2, raio);
    const n = voltas * 2 + 1, g = new T.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, q = g.attributes.normal;
    const uv = g.attributes.uv, b = new T.Vector3(w, h, d).divideScalar(2).subScalar(raio), v = new T.Vector3(), o = new T.Vector3(), meio = 0.5 / n;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); o.copy(v);
      o.x -= Math.sign(o.x) * meio; o.y -= Math.sign(o.y) * meio; o.z -= Math.sign(o.z) * meio; o.normalize();
      const face = [q.getX(i), q.getY(i), q.getZ(i)];
      const X = b.x * Math.sign(v.x) + o.x * raio, Y = b.y * Math.sign(v.y) + o.y * raio, Z = b.z * Math.sign(v.z) + o.z * raio;
      p.setXYZ(i, X, Y, Z); q.setXYZ(i, o.x, o.y, o.z);
      if (face[2]) uv.setXY(i, 0.5 + Math.sign(face[2]) * X / w, 0.5 + Y / h);
    }
    return g;
  };
  const O = {
    T, novoCanvas,
    tinta: (cor, aspero = 0.45, metal = 0) => new T.MeshStandardMaterial({ color: cor, roughness: aspero, metalness: metal }),
    lustro: (cor, aspero = 0.36) => new T.MeshPhysicalMaterial({ color: cor, roughness: aspero, clearcoat: 0.55, clearcoatRoughness: 0.18 }),
    brilho: (cor, quanto) => new T.MeshStandardMaterial({ color: cor, emissive: new T.Color(cor), emissiveIntensity: quanto, roughness: 0.3 }),
    luz: (cor, opaco = 1) => new T.MeshBasicMaterial({ color: cor, transparent: opaco < 1, opacity: opaco, depthWrite: opaco >= 1 }),
    peca: (geo, tinta) => new T.Mesh(geo, tinta),
    caixa: (x, y, z, raio, tinta, voltas = 3) => new T.Mesh(caixaRedonda(x, y, z, voltas, raio), tinta),
    em: (coisa, x, y, z, rx = 0, ry = 0, rz = 0) => { coisa.position.set(x, y, z); if (rx || ry || rz) coisa.rotation.set(rx, ry, rz); return coisa; },
    cano(raio, comp, tinta, eixo = 'y', fim = raio, lados = 28) {
      const m = new T.Mesh(new T.CylinderGeometry(fim, raio, comp, lados), tinta);
      if (eixo === 'x') m.rotation.z = -Math.PI / 2;
      if (eixo === 'z') m.rotation.x = Math.PI / 2;
      return m;
    },
    bola: (raio, tinta, l = 24, a = 16) => new T.Mesh(new T.SphereGeometry(raio, l, a), tinta),
    torno: (pontos, tinta, lados = 32) => new T.Mesh(new T.LatheGeometry(pontos.map(([x, y]) => new T.Vector2(x, y)), lados), tinta),
    junta: (...coisas) => { const g = new T.Group(); if (coisas.length) g.add(...coisas); return g; },
    chapa(forma, fundo, tinta, quina = 0) {
      return new T.Mesh(new T.ExtrudeGeometry(forma, quina
        ? { depth: fundo, bevelSize: quina, bevelThickness: quina, bevelSegments: 2, curveSegments: 16 }
        : { depth: fundo, bevelEnabled: false, curveSegments: 16 }), tinta);
    },
    quadro(w, h) {
      const canvas = novoCanvas(w, h), textura = new T.CanvasTexture(canvas);
      textura.colorSpace = T.SRGBColorSpace;
      return { pena: canvas.getContext('2d'), textura, w, h };
    },
    /** Um retângulo com um desenho. */
    placa(w, h, px, pinta, extra = {}) {
      const q = O.quadro(px, Math.round(px * h / w)); pinta(q.pena, q.w, q.h); q.textura.needsUpdate = true;
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: q.textura, roughness: 0.6, side: T.DoubleSide, transparent: !!extra.vaza, ...(extra.vaza ? { alphaTest: 0.03 } : {}) }));
      m.userData.quadro = q; return m;
    },
    letra(texto, cor, tam = 0.12) {
      const m = O.placa(tam * Math.max(1, texto.length * 0.62), tam, 128 * Math.max(1, texto.length * 0.62), (c, w, h) => {
        c.font = `900 ${h * 0.86}px Geist, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = cor; c.fillText(texto, w / 2, h * 0.54);
      }, { vaza: true });
      m.material = new T.MeshBasicMaterial({ map: m.material.map, transparent: true, side: T.DoubleSide, depthWrite: false }); return m;
    },
    /** Tubo sanfonado que segue qualquer caminho. */
    sanfona(raio, dobras, fundo, tinta) {
      const CADA = 6, LADOS = 14, aneis = dobras * CADA + 1, P = new Float32Array(aneis * LADOS * 3), N = new Float32Array(P.length), F = [];
      for (let a = 0; a < aneis - 1; a++) for (let l = 0; l < LADOS; l++) { const i = a * LADOS + l, j = a * LADOS + ((l + 1) % LADOS); F.push(i, j, i + LADOS, j, j + LADOS, i + LADOS); }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setIndex(F);
      const malha = new T.Mesh(g, tinta); malha.frustumCulled = false;
      const aqui = new T.Vector3(), la = new T.Vector3(), rumo = new T.Vector3(), l1 = new T.Vector3(), l2 = new T.Vector3(), fora = new T.Vector3();
      const COS = Array.from({ length: LADOS }, (_, l) => Math.cos(l / LADOS * Math.PI * 2)), SEN = Array.from({ length: LADOS }, (_, l) => Math.sin(l / LADOS * Math.PI * 2));
      return { malha, segue(caminho, primeiro) {
        l1.copy(primeiro);
        for (let a = 0; a < aneis; a++) {
          const s = a / (aneis - 1); caminho(s, aqui); caminho(Math.min(1, s + 0.01), la);
          if (s < 1) rumo.subVectors(la, aqui).normalize();
          l1.addScaledVector(rumo, -l1.dot(rumo)).normalize(); l2.crossVectors(rumo, l1);
          const f = (a % CADA) / CADA * Math.PI * 2, r = raio * (1 - fundo * (0.5 + 0.5 * Math.cos(f))), rampa = Math.sin(f) * 0.85;
          for (let l = 0; l < LADOS; l++) {
            const k = (a * LADOS + l) * 3;
            fora.copy(l1).multiplyScalar(COS[l]).addScaledVector(l2, SEN[l]);
            P[k] = aqui.x + fora.x * r; P[k + 1] = aqui.y + fora.y * r; P[k + 2] = aqui.z + fora.z * r;
            fora.addScaledVector(rumo, -rampa).normalize(); N[k] = fora.x; N[k + 1] = fora.y; N[k + 2] = fora.z;
          }
        }
        g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
      } };
    },
    estrela(fora, dentro) {
      const f = new T.Shape();
      for (let p = 0; p < 10; p++) { const a = Math.PI / 2 + p * Math.PI / 5, r = p % 2 ? dentro : fora; f[p ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
      f.closePath(); return f;
    },
  };
  return O;
}

/**
 * O robô desta página é o do Portal do Professor: o corpo vem pronto de `corpo.js`, que é o body.ts do portal sem os
 * tipos. Aqui ele só ganha pernas que dobram e pés que pisam, para andar, pular e sentar.
 */
export function montaRobo(O) {
  const { T, junta } = O, r = buildRobot();
  const palco = junta(r.root), pernas = r.legs.map(({ tube, foot }, i) => {
    const lado = i ? 1 : -1, pe = foot; pe.rotation.order = 'YXZ'; palco.add(tube.mesh, pe);
    const alto = new T.Vector3(), baixo = new T.Vector3(), c1 = new T.Vector3(), c2 = new T.Vector3(), frente = new T.Vector3(), cima = new T.Vector3(), desce = new T.Vector3(), lateral = new T.Vector3();
    return { tubo: tube.mesh, pe, lado, estica(senta) {
      alto.set(lado * ANCA, 0.004, 0).applyMatrix4(r.waist.matrixWorld);
      baixo.set(0, 0.108, 0).applyMatrix4(pe.matrixWorld);
      cima.set(0, 1, 0).transformDirection(pe.matrixWorld); frente.set(0, 0, 1).transformDirection(pe.matrixWorld);
      desce.set(0, -1, 0).transformDirection(r.waist.matrixWorld);
      if (senta) { lateral.set(0, 0, 1).transformDirection(r.waist.matrixWorld); desce.lerp(lateral, senta).normalize(); }
      const d = alto.distanceTo(baixo), sobra = Math.sqrt(Math.max(0, PERNA * PERNA - d * d)), puxa = Math.max(d, PERNA * 0.6) * (senta ? 0.62 : 0.36);
      c1.copy(alto).addScaledVector(desce, puxa); c2.copy(baixo).addScaledVector(cima, puxa);
      if (!senta) { c1.addScaledVector(frente, sobra * 0.62); c2.addScaledVector(frente, sobra * 0.62); }
      lateral.set(1, 0, 0).transformDirection(r.waist.matrixWorld);
      tube.follow((s, p) => { const q = 1 - s; return p.copy(alto).multiplyScalar(q ** 3).addScaledVector(c1, 3 * q * q * s).addScaledVector(c2, 3 * q * s * s).addScaledVector(baixo, s ** 3); }, lateral);
    } };
  });
  const ate = new T.Vector3(), rumo = new T.Vector3();
  const bracos = r.arms.map(({ hand, reach }) => ({ mao: hand, alcanca(x, y, z, u, v, w, abre) { reach(ate.set(x, y, z), rumo.set(u, v, w), abre); } }));
  O.lanterna = r.props.torch;
  return { palco, raiz: r.root, cintura: r.waist, pescoco: r.neck, cabeca: r.head, pernas, bracos, olho: { pena: r.eye.pen, textura: r.eye.texture, w: r.eye.width, h: r.eye.height }, tela: { pena: r.screen.pen, textura: r.screen.texture, w: r.screen.width, h: r.screen.height },
    dentes: r.teeth, antena: r.antenna, bolinha: r.tip, lampada: r.bulb, botoes: r.buttons, girar: r.knob, escudo: r.emblem, roupas: dress(bodyOf(r)) };
}
