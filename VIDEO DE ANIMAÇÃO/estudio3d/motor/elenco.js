// Personagens em estilo "bloquinho" (cabeça redonda, corpo de blocos) com sistema de poses.
// criarBoneco(tipo) -> ator ; atualizarAtor(ator, t, acoes, andar) desenha a pose no tempo t.
import * as THREE from "./lib/three.module.js";

export const MAT = (c, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
const BASIC = (c) => new THREE.MeshBasicMaterial({ color: c });

export const PERSONAGENS = {
  empresario:  { pele: "#c8956b", camisa: "#d8463c", calca: "#2b3140", sapato: "#4a3326", cabelo: "#2a1d14" },
  contador:    { pele: "#7a4a2e", camisa: "#1f2b42", calca: "#1f2b42", sapato: "#3a2a20", cabelo: "#1d140e", oculos: true, terno: true },
  atendente:   { pele: "#8d5a3b", camisa: "#3aa35a", calca: "#2b3140", sapato: "#3a2a20", cabelo: "#1d140e", cracha: true },
  concorrente: { pele: "#e2b48e", camisa: "#e08a2e", calca: "#3a3f4c", sapato: "#4a3326", cabelo: "#6b4428" },
  consultora:  { pele: "#d9a07a", camisa: "#1f2b42", calca: "#1f2b42", sapato: "#7a2a33", cabelo: "#5a3420", menina: true },
  cliente:     { pele: "#a86c48", camisa: "#5b6bd6", calca: "#2b3140", sapato: "#3a2a20", cabelo: "#2a1d14", menina: true },
};

export function criarBoneco(tipo = "empresario", sobrescrever = {}) {
  const P = { ...(PERSONAGENS[tipo] || PERSONAGENS.empresario), ...sobrescrever };
  const g = new THREE.Group();
  const corpo = new THREE.Group(); g.add(corpo);
  const tronco = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.5, 0.62), MAT(P.camisa)); tronco.position.y = 1.95; corpo.add(tronco);
  if (P.terno) {
    const cb = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.0, 0.02), MAT("#f2efe8")); cb.position.set(0, 2.2, 0.32); corpo.add(cb);
    const gr = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.03), MAT("#c9ad6e", 0.5)); gr.position.set(0, 2.15, 0.34); corpo.add(gr);
    for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.7, 0.03), MAT("#16203a")); l.position.set(sx * 0.22, 2.35, 0.335); l.rotation.z = sx * 0.35; corpo.add(l); }
  }
  if (P.cracha) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.02), BASIC("#ffffff")); c.position.set(0.3, 2.3, 0.32); corpo.add(c); }
  if (P.menina) {
    const gola = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.45, 3), MAT("#f2efe8")); gola.rotation.z = Math.PI; gola.position.set(0, 2.5, 0.315); gola.scale.z = 0.05; corpo.add(gola);
    const faixa = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 0.64), MAT("#c9ad6e", 0.4)); faixa.position.y = 1.4; corpo.add(faixa);
  }
  const pescoco = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.35, 10), MAT(P.pele)); pescoco.position.y = 2.85; corpo.add(pescoco);

  const pernas = [];
  for (const sx of [-0.28, 0.28]) {
    const p = new THREE.Group(); p.position.set(sx, 1.2, 0);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.1, 0.44), MAT(P.calca)); m.position.y = -0.55; p.add(m);
    const pe = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.24, 0.66), MAT(P.sapato)); pe.position.set(0, -1.08, 0.1); p.add(pe);
    g.add(p); pernas.push(p);
  }
  const bracos = [];
  for (const sx of [-0.73, 0.73]) {
    const b = new THREE.Group(); b.position.set(sx, 2.6, 0);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.2, 0.34), MAT(P.camisa)); m.position.y = -0.58; b.add(m);
    const mao = new THREE.Group(); mao.position.y = -1.25; b.add(mao);
    mao.add(new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10), MAT(P.pele)));
    b.userData.mao = mao;
    corpo.add(b); bracos.push(b);
  }
  const cab = new THREE.Group(); cab.position.y = 3.7; corpo.add(cab);
  cab.add(new THREE.Mesh(new THREE.SphereGeometry(0.88, 32, 24), MAT(P.pele, 0.7)));
  const cabelo = new THREE.Mesh(new THREE.SphereGeometry(0.915, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.47), MAT(P.cabelo));
  cabelo.rotation.x = -0.42; cab.add(cabelo);
  const franja = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), MAT(P.cabelo));
  franja.scale.set(1.05, 0.33, 0.7); franja.position.set(0.2, 0.55, 0.6); franja.rotation.z = -0.35; cab.add(franja);
  if (P.menina) {
    const tras = new THREE.Mesh(new THREE.CapsuleGeometry(0.78, 1.1, 8, 20), MAT(P.cabelo)); tras.position.set(0, -0.55, -0.32); tras.scale.set(1.15, 1, 0.6); cab.add(tras);
    for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.0, 6, 12), MAT(P.cabelo)); m.position.set(sx * 0.82, -0.45, 0.12); m.rotation.z = sx * 0.08; cab.add(m); }
    franja.scale.set(1.5, 0.4, 0.8); franja.position.set(0.12, 0.55, 0.58);
  }
  const olhos = [];
  for (const sx of [-0.3, 0.3]) {
    const br = new THREE.Mesh(new THREE.SphereGeometry(0.23, 24, 16), BASIC("#ffffff")); br.position.set(sx, 0.08, 0.74); cab.add(br);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), BASIC("#111111")); pu.position.set(sx, 0.06, 0.85); cab.add(pu);
    const sob = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.06), BASIC(P.cabelo)); sob.position.set(sx, 0.42, 0.78); sob.rotation.z = sx < 0 ? 0.1 : -0.1; cab.add(sob);
    if (P.menina) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, 0.04), BASIC("#111111")); c.position.set(sx + (sx < 0 ? -0.2 : 0.2), 0.27, 0.78); c.rotation.z = sx < 0 ? 0.6 : -0.6; cab.add(c); }
    olhos.push({ br, pu, sob, sx });
  }
  if (P.oculos) {
    for (const sx of [-0.3, 0.3]) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.035, 8, 28), BASIC("#111111")); a.position.set(sx, 0.08, 0.9); cab.add(a); }
    const pt = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.03), BASIC("#111111")); pt.position.set(0, 0.12, 0.92); cab.add(pt);
  }
  // bocas: sorriso (arco), aberta (disco escuro), triste (arco invertido)
  const sorriso = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 20, Math.PI), BASIC("#6b2a20")); sorriso.rotation.z = Math.PI; sorriso.position.set(0.03, -0.3, 0.8); cab.add(sorriso);
  const aberta = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), BASIC("#4a1410")); aberta.position.set(0.03, -0.36, 0.84); aberta.scale.y = 1.2; cab.add(aberta);
  const triste = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.035, 8, 20, Math.PI), BASIC("#6b2a20")); triste.position.set(0.03, -0.45, 0.8); cab.add(triste);

  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return { g, corpo, cab, bracos, pernas, olhos, bocas: { sorriso, aberta, triste }, tipo };
}

// ---------------------------------------------------------------- poses
// bE/bD = braço esquerdo/direito do personagem: [rotX, rotZ] ; cab = [rotX, rotY] ; boca ; olhos (escala) ; salto (altura)
export const POSES = {
  parado:    { bE: [0, -0.12], bD: [0, 0.12], cab: [0, 0], boca: "sorriso", olhos: 1, salto: 0 },
  aponta:    { bE: [0, -0.18], bD: [0, 1.4], cab: [0, 0.25], boca: "aberta", olhos: 1, salto: 0 },
  explica:   { bE: [-0.7, -0.35], bD: [-0.7, 0.35], cab: [0, 0], boca: "aberta", olhos: 1, salto: 0 },
  acena:     { bE: [0, -0.12], bD: [0, 2.6], cab: [0, 0], boca: "sorriso", olhos: 1, salto: 0, aceno: 1 },
  bengala:   { bE: [0.05, -0.12], bD: [-0.25, 0.42], cab: [0.12, 0], boca: "sorriso", olhos: 1, salto: 0, sob: 0.1 }, // apoiado na bengala
  caido:     { bE: [0.75, -0.5], bD: [0.75, 0.5], cab: [-0.12, 0], boca: "o", olhos: 1.3, salto: 0, sob: 0.3 }, // sentado no chão depois da queda, mãos apoiadas atrás
  assustado: { bE: [-0.3, -2.4], bD: [-0.3, 2.4], cab: [-0.1, 0], boca: "o", olhos: 1.4, salto: 0.35, sob: 0.2, palp: -0.3 },
  pensando:  { bE: [0, -0.15], bD: [-2.1, 0.55], cab: [0.18, -0.25], boca: "preocupado", olhos: 1, salto: 0, sob: 0.3, palp: 0.25 },
  comemora:  { bE: [0, -2.8], bD: [0, 2.8], cab: [-0.15, 0], boca: "aberta", olhos: 1.1, salto: 0.5, pulo: 1, sob: -0.15 },
  triste:    { bE: [0, -0.05], bD: [0, 0.05], cab: [0.35, 0], boca: "triste", olhos: 0.9, salto: 0, sob: 0.45 },
  rosca:     { bE: [-1.55, -0.18], bD: [-1.55, 0.18], cab: [0.05, 0], boca: "aberta", olhos: 1, salto: 0 }, // halteres para cima (rosca)
  vitoria:   { bE: [0, -2.8], bD: [0.05, 0.14], cab: [-0.15, 0], boca: "aberta", olhos: 1.1, salto: 0.4, pulo: 1, sob: -0.15 }, // um braço para cima, o outro segura o saco
  pega:      { bE: [-1.2, -0.2], bD: [-1.2, 0.2], cab: [0.1, 0], boca: "preocupado", olhos: 0.95, salto: 0, sob: 0.4, curva: 1.0, dor: 1 }, // abaixa com a coluna dobrada para pegar o saco do chão
  curvado:   { bE: [0.1, -0.15], bD: [0.05, 0.14], cab: [0.3, 0], boca: "triste", olhos: 0.85, salto: 0, sob: 0.5, curva: 0.55 }, // carregando peso com a coluna curvada (mão no saco)
  dor_costas:{ bE: [0.95, -0.35], bD: [0.95, 0.35], cab: [0.25, 0.1], boca: "preocupado", olhos: 0.9, salto: 0, sob: 0.5, curva: 0.35, dor: 1 }, // mãos na lombar
  alonga:    { bE: [0, -2.95], bD: [0, 2.95], cab: [0, 0], boca: "sorriso", olhos: 1, salto: 0, lado: 0.32, ladoOnda: 1 }, // braços para cima, inclina de um lado para o outro
  equilibrio:{ bE: [0, -1.5], bD: [0, 1.5], cab: [0, 0], boca: "sorriso", olhos: 1, salto: 0, ergue: 1 }, // num pé só, braços abertos
  ereto:     { bE: [0.05, -0.12], bD: [0.05, 0.14], cab: [-0.08, 0], boca: "aberta", olhos: 1.05, salto: 0 }, // carrega o saco com a postura alinhada
  escala:    { bE: [-2.7, -0.15], bD: [-2.7, 0.15], cab: [-0.2, 0], boca: "aberta", olhos: 1, salto: 0, ergue: 1 }, // escalando: braços para cima agarrando a borda, um joelho levantado
  alonga2:   { bE: [0, -1.55], bD: [0, 1.55], cab: [0, 0], boca: "sorriso", olhos: 1, salto: 0, lado: 0.4, ladoOnda: 1 }, // braços abertos, inclina de um lado para o outro
  entrega:   { bE: [-1.35, -0.25], bD: [-1.35, 0.25], cab: [0.1, 0], boca: "sorriso", olhos: 1, salto: 0 }, // dois braços para a frente (entrega/recebe)
  segura:    { bE: [0, -0.12], bD: [-1.3, 0.2], cab: [0.1, 0], boca: "sorriso", olhos: 1, salto: 0 },
  desespero: { bE: [-0.9, -0.5], bD: [-2.5, -0.45], cab: [0.42, 0.1], boca: "triste", olhos: 0.9, salto: 0, sob: 0.45 },
  ombros:    { bE: [-0.55, -1.0], bD: [-0.55, 1.0], cab: [0.05, 0.12], boca: "triste", olhos: 1.1, salto: 0.08 },
  discursa:  { bE: [-0.8, -0.2], bD: [-0.25, 2.55], cab: [-0.08, 0], boca: "aberta", olhos: 1, salto: 0 },
  confuso:   { bE: [0, -0.15], bD: [-2.3, 0.9], cab: [0.1, 0.35], boca: "preocupado", olhos: 1.15, salto: 0, sob: 0.35 },
  esforco:   { bE: [0.08, -0.22], bD: [0.08, 0.22], cab: [0.38, 0], boca: "triste", olhos: 0.85, salto: 0, sob: 0.5, treme: 1 },
  dor_pescoco:{ bE: [0, -0.1], bD: [-2.55, 1.15], cab: [0.15, -0.35], boca: "preocupado", olhos: 0.85, salto: 0, sob: 0.3, dor: 1, dorEm: "pescoco" }, // mão na nuca, cabeça de lado
  dor_joelho:{ bE: [-0.85, -0.05], bD: [-0.85, 0.05], cab: [0.35, 0], boca: "preocupado", olhos: 0.85, salto: 0, sob: 0.5, curva: 0.6, dor: 1, dorEm: "joelho" }, // curvado, mãos no joelho
  dor_ombro: { bE: [-1.2, 0.9], bD: [0.05, 0.14], cab: [0.1, -0.3], boca: "preocupado", olhos: 0.85, salto: 0, sob: 0.3, dor: 1, dorEm: "ombro" }, // mão no ombro oposto
  cansado:   { bE: [-0.5, -0.35], bD: [0.1, 0.06], cab: [0.42, 0.15], boca: "triste", olhos: 0.8, salto: 0, sob: 0.55, treme: 1 },
};
const lerp = (a, b, k) => a + (b - a) * k;
const suave = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

function poseEm(acoes, t) {
  // acoes: [{t, pose}] ordenadas ; transição de 0,3 s
  let ant = POSES.parado, atual = POSES.parado, k = 1, tAtual = -99;
  for (const a of acoes) { if (a.t <= t) { ant = atual; atual = POSES[a.pose] || POSES.parado; tAtual = a.t; } }
  k = suave((t - tAtual) / 0.3);
  return { ant, atual, k, tAtual };
}

export function atualizarAtor(A, t, { acoes = [], andar = [], olharPara = null, base = { x: 0, z: 0, rot: 0, y: 0 } } = {}) {
  const { ant, atual, k, tAtual } = poseEm(acoes, t);
  const mix = (c, i) => lerp(ant[c][i], atual[c][i], k);
  // deslocamento (andar): [{t0, t1, de:[x,z], para:[x,z]}]
  let x = base.x, z = base.z, rot = base.rot, andando = false, correndo = false, yAnd = base.y || 0, lento = false; let degrau = null;
  for (const w of andar) {
    if (t >= w.t0) {
      const u = Math.min(1, (t - w.t0) / Math.max(0.01, w.t1 - w.t0));
      x = lerp(w.de[0], w.para[0], u); z = lerp(w.de[1], w.para[1], u);
      if (w.y1 !== undefined) { const uy = Math.min(1, Math.max(0, (u - 0.25) / 0.5)); yAnd = lerp(w.y0 ?? yAnd, w.y1, uy * uy * (3 - 2 * uy)); } // degrau: sobe no meio do passo
      if (u < 1 && w.degrau) { degrau = { u, perna: w.perna || 0 }; }
      if (u < 1 && !w.degrau) { andando = true; lento = !!w.lento; rot = Math.atan2(w.para[0] - w.de[0], w.para[1] - w.de[1]);
        correndo = Math.hypot(w.para[0] - w.de[0], w.para[1] - w.de[1]) / Math.max(0.01, w.t1 - w.t0) > 2.5; } // rápido = corre
      else rot = w.rotFinal ?? base.rot;
    }
  }
  A.g.position.x = x; A.g.position.z = z; A.g.rotation.y = rot;
  const passo = andando ? Math.sin(t * (correndo ? 16 : lento ? 4.5 : 9)) : 0, amp = correndo ? 0.95 : lento ? 0.38 : 0.55;
  A.pernas[0].rotation.x = passo * amp; A.pernas[1].rotation.x = -passo * amp;
  if (degrau) { // subir um degrau: a perna da frente levanta e apoia, a de trás empurra
    const lev = Math.sin(Math.PI * Math.min(1, degrau.u / 0.7));
    const emp = Math.sin(Math.PI * Math.max(0, (degrau.u - 0.35) / 0.65));
    A.pernas[degrau.perna].rotation.x = -1.05 * lev; A.pernas[1 - degrau.perna].rotation.x = 0.3 * emp;
    const jf = A.pernas[degrau.perna].userData.joelho, jt = A.pernas[1 - degrau.perna].userData.joelho;
    if (jf) jf.rotation.x = 1.25 * lev; // joelho da frente dobra: o pé sobe e desce em cima do degrau
    if (jt) jt.rotation.x = 0.55 * emp; // a de trás dobra ao sair do degrau de baixo
  } else {
    // andando: o joelho dobra quando a perna vai para trás e passa para a frente; parado, perna reta
    A.pernas.forEach((pp, i) => { const j = pp.userData.joelho; if (!j) return; const ph = i ? -passo : passo; j.rotation.x = andando ? Math.max(0, ph) * amp * 1.3 + 0.06 : 0; });
  }

  const desdeAcao = t - tAtual;
  let salto = lerp(ant.salto, atual.salto, k) * Math.sin(Math.PI * Math.min(1, Math.max(0, desdeAcao / 0.45)));
  if (atual.pulo) salto = Math.abs(Math.sin(desdeAcao * 7)) * 0.45;
  A.g.position.y = yAnd + salto + (andando ? Math.abs(passo) * (correndo ? 0.16 : 0.06) : 0);
  const treme = (atual.treme || 0) * k + (ant.treme || 0) * (1 - k);
  A.g.position.x += treme * Math.sin(t * 31) * 0.018; // esforço: o corpo treme de leve

  A.bracos[0].rotation.x = mix("bE", 0) + (andando ? -passo * 0.5 : 0);
  A.bracos[0].rotation.z = mix("bE", 1);
  A.bracos[1].rotation.x = mix("bD", 0) + (andando ? passo * 0.5 : 0);
  A.bracos[1].rotation.z = mix("bD", 1) + (atual.aceno ? Math.sin(t * 10) * 0.35 * k : 0);
  A.cab.rotation.x = mix("cab", 0);
  A.cab.rotation.y = mix("cab", 1) + Math.sin(t * 1.7 + x) * 0.04;
  A.cab.rotation.z = treme * Math.sin(t * 23) * 0.04;
  if (olharPara) { A.cab.rotation.y += THREE.MathUtils.clamp((olharPara[0] - x) * 0.12, -0.5, 0.5); }
  A.corpo.children[0].scale.y = 1 + Math.sin(t * 3 + z) * 0.012; // respiração
  { // dor: sinais vermelhos de "doeu!" piscando em volta da lombar (no lugar de tremer)
    const dw = lerp(ant.dor || 0, atual.dor || 0, k);
    if (dw > 0.01 && !A._dor) {
      const gd = new THREE.Group(), mt = new THREE.MeshBasicMaterial({ color: "#ff2a2a" });
      const dirs = [[0.5, 0.45, -1], [0.5, -0.3, -1]]; // só dois risquinhos discretos atrás da lombar
      for (const d of dirs) { const v = new THREE.Vector3(...d).normalize();
        const tr = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.32, 4, 8), mt); tr.position.copy(v.clone().multiplyScalar(1.05)); tr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v); gd.add(tr);
      }
      gd.position.set(0, (A.base || 2.9) + 0.45, -0.75); A.corpo.add(gd); A._dor = gd; }
    if (A._dor && dw > 0.01) { const em = (dw === (atual.dor || 0) ? atual.dorEm : ant.dorEm) || atual.dorEm || ant.dorEm || "lombar";
      if (A._dorEm !== em) { A._dorEm = em; const b = A.base || 2.9;
        const P = { lombar: [[0, b + 0.45, -0.75], [0, 0, 0]], pescoco: [[0, b + 1.55, -0.35], [0, 0, 0]], ombro: [[-0.75, b + 1.3, 0.1], [0, 1.3, 0]], joelho: [[0.3, 2.0, 0.75], [0, Math.PI, 0]] }[em];
        A._dor.position.set(...P[0]); A._dor.rotation.set(...P[1]); } }
    if (A._dor) { const pu = 0.85 + 0.25 * Math.abs(Math.sin(t * 5)); A._dor.visible = dw > 0.01; A._dor.scale.setScalar(Math.max(0.001, dw * pu)); }
  }
  { // postura: "curva" inclina o tronco para a frente a partir do quadril; "lado" inclina para o lado; "ergue" levanta uma perna
    const cv = lerp(ant.curva || 0, atual.curva || 0, k), ld = lerp(ant.lado || 0, atual.lado || 0, k) * (atual.ladoOnda ? Math.sin(t * 2.2) : 1);
    if (cv || ld || A._post) { const B0 = A.base || A.quadril || 3;
      A.corpo.rotation.x = cv; A.corpo.rotation.z = ld;
      const h = new THREE.Vector3(0, B0, 0).applyEuler(A.corpo.rotation); A.corpo.position.set(-h.x, B0 - h.y, -h.z); // gira em volta do quadril
      A.cab.rotation.x -= cv * 0.6; A._post = !!(cv || ld); }
    if (A.corcunda && A.corcunda.morphTargetInfluences) A.corcunda.morphTargetInfluences[0] = Math.min(1, Math.max(0, cv / 0.45)); // costas arqueiam com a postura; reto = some
    const eg = lerp(ant.ergue || 0, atual.ergue || 0, k);
    if (eg) { const pp = A.pernas[1]; pp.rotation.x = -0.35 * eg; pp.rotation.z = 0.15 * eg; const j = pp.userData.joelho; if (j) j.rotation.x = 1.5 * eg; A.g.position.y += 0; }
  }

  let boca = k < 0.5 ? ant.boca : atual.boca;
  if (!A.bocas[boca]) boca = { o: "aberta", preocupado: "triste" }[boca] || "sorriso"; // bonecos antigos não têm todas as bocas
  for (const [nome, m] of Object.entries(A.bocas)) m.visible = nome === boca;
  if (boca === "aberta") A.bocas.aberta.scale.set(1, 1.0 + Math.abs(Math.sin(t * 11)) * 0.35, 1);
  const pisca = (t + x * 0.37) % 3.1 > 2.97 ? 0.12 : 1;
  const ol = lerp(ant.olhos, atual.olhos, k);
  A.olhos.forEach((o) => { const pk = o.palp ? 1 : pisca; const oc = 1 + Math.min(Math.max(ol - 1, -0.2), 0.12); if (o.og) o.og.scale.setScalar((o.base || 1) * oc); o.br.scale.set(1, 1.08 * pk, 0.45); o.pu.scale.set(1, (pisca < 1 ? 0.05 : 1.1), pisca < 1 ? 0.2 : 1); o.pu.visible = pisca >= 1; // no piscar a íris some atrás da pálpebra o.sob.position.y = (o.sobY ?? 0.42) + (ol - 1) * 0.3;
    if (o.sobRZ === undefined) o.sobRZ = o.sob.rotation.z;
    const sa = lerp(ant.sob || 0, atual.sob || 0, k); o.sob.rotation.z = o.sobRZ + (o.sx < 0 ? sa : -sa);
    if (o.palp) o.palp.rotation.x = pisca < 1 ? 1.5 : -0.95 + lerp(ant.palp || 0, atual.palp || 0, k); }); // pisca com a pálpebra
}
