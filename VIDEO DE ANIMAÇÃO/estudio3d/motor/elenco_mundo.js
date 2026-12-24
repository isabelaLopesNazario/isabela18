// Personagens do estilo "mundo" (vídeos de curiosidade low-poly), feitos a partir das fichas de referência:
// cabeça grande e redonda, cabelo natural penteado para o lado, olhos médios embutidos com íris e pupila, sobrancelhas grossas,
// tronco de bloco, braços de bloco com mão redonda, calça escura e sapato marrom. Mesma interface do elenco.js.
import * as THREE from "./lib/three.module.js";

// sigla bordada no bolso da camisa social (azul-marinho com traço dourado)
const _siglas = {};
function texSigla(txt) {
  if (_siglas[txt]) return _siglas[txt];
  const c = document.createElement("canvas"); c.width = 256; c.height = 150; const x = c.getContext("2d");
  x.textAlign = "center"; x.textBaseline = "middle"; x.font = '900 104px Poppins, "Arial Black", Arial, sans-serif';
  x.lineWidth = 10; x.strokeStyle = "rgba(255,255,255,0.85)"; x.strokeText(txt, 128, 66);
  x.fillStyle = "#1f2b42"; x.fillText(txt, 128, 66);
  x.fillStyle = "#c9a23a"; x.beginPath(); x.roundRect(58, 124, 140, 14, 7); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return (_siglas[txt] = t);
}

// opções do roteiro (no editor não há roteiro: fica tudo no padrão antigo)
const RQ = (typeof window !== "undefined" && window.__ROTEIRO) || {};
const LISO = !!RQ.liso;                      // "liso": true -> mais segmentos nas peças arredondadas e normais suaves (nada facetado)
const BRINQ = RQ.material === "brinquedo";   // "material": "brinquedo" -> acabamento de brinquedo de vinil (verniz leve, sem véu branco)
// acabamento liso e "macio" (tecido e pele com leve brilho de borda), sem aspecto de pintura chapada
const M = (c, r = 0.75) => BRINQ
  ? new THREE.MeshPhysicalMaterial({ color: c, roughness: Math.min(0.5, Math.max(0.32, r * 0.6)), metalness: 0, clearcoat: 0.38, clearcoatRoughness: 0.32, sheen: 0.12, sheenRoughness: 0.5, sheenColor: new THREE.Color(c) })
  : new THREE.MeshPhysicalMaterial({ color: c, roughness: Math.min(0.9, r), metalness: 0, sheen: 0.45, sheenRoughness: 0.55, sheenColor: new THREE.Color("#ffffff"), clearcoat: r < 0.7 ? 0.12 : 0, clearcoatRoughness: 0.6 });
const B = (c) => new THREE.MeshBasicMaterial({ color: c });

const PELE = { muito_clara: "#fbdccd", clara: "#f2c6a0", media: "#d99c6e", morena: "#b87348", negra: "#7c4a2c" };

// função -> roupa (cores das fichas). Qualquer valor pode ser trocado em "cores" no roteiro.
// Campos: pele, cabelo, cabelo_estilo (natural|topete|cuia|longo|rabo|coque|black|espetado|careca), camisa, calca, sapato,
// roupa (comum|social|blazer|terno), saia (cor da saia social), meia, lenco (lenço no bolso do terno),
// casaco, gravata, gola, cracha, jaleco, oculos, bigode, barba, chapeu (cartola|quepe|bone|explorador|palha),
// cabeca (tamanho da cabeça, 1 = normal), olho (tamanho dos olhos), pupila, tronco e pernas (comprimento, 1 = normal),
// escala (tamanho do boneco todo).
// Bonecos criados no editor (editor/index.html) entram aqui com o nome escolhido.
export const ELENCO_MUNDO = {
  laboratorio: { camisa: "#f1ece0", gravata: "#f08a24", calca: "#1d2433", sapato: "#5a3620", cabelo: "#4a2c1a", pele: PELE.clara, gola: true },
  atendimento: { camisa: "#2f63d8", calca: "#1d2026", sapato: "#5a3620", cabelo: "#5a3820", pele: PELE.clara, cracha: true },
  emissor:     { camisa: "#7a1f2c", calca: "#1d2026", sapato: "#5a3620", cabelo: "#1d1410", pele: PELE.morena, cracha: true },
  cadastro:    { camisa: "#f4a35e", calca: "#1d2026", sapato: "#5a3620", cabelo: "#6b4226", pele: PELE.media, cracha: true },
  fiscal:      { camisa: "#22325c", gravata: "#e8c04a", calca: "#1a2240", sapato: "#2a1a10", cabelo: "#2a1a10", pele: PELE.clara, chapeu: "quepe", gola: true },
  cavalheiro:  { camisa: "#efe6d2", casaco: "#1b1b1f", gravata: "#a3262e", calca: "#202028", sapato: "#1a1410", cabelo: "#3a2616", pele: PELE.clara, chapeu: "cartola", bigode: true },
  explorador:  { camisa: "#c9b48a", calca: "#2b3140", sapato: "#4a2e1a", cabelo: "#3a2616", pele: PELE.clara, chapeu: "explorador" },
  seringueiro: { camisa: "#d8c7a2", calca: "#2b3140", sapato: "#4a2e1a", cabelo: "#2a1a10", pele: PELE.morena, chapeu: "palha" },
  cientista:   { camisa: "#ffffff", jaleco: true, gravata: "#3a7bd5", calca: "#2b3140", sapato: "#3a2a20", cabelo: "#9a9a9a", pele: PELE.clara, oculos: true, gola: true },
  menina:      { camisa: "#e0457b", calca: "#2b3140", sapato: "#5a3620", cabelo: "#3a2214", pele: PELE.media, longo: true },
  professor:   { camisa: "#1a1c1a", calca: "#2a2d2a", sapato: "#ccf200", cabelo: "#2a1a10", pele: PELE.morena, logo: "motor/lib/logo_doctorfit.png", logoProp: 586 / 148 },
  adulto:      { camisa: "#3a7bd5", calca: "#2b3140", sapato: "#4a3326", cabelo: "#3a2616", pele: PELE.clara },
  noel:        { camisa: "#d3242b", calca: "#c01f26", sapato: "#151515", cabelo: "#f6f5f1", pele: PELE.clara, chapeu: "noel", noel: true, cabelo_estilo: "cuia" },
  vovo:        { camisa: "#6f8f5a", calca: "#3a3f4c", sapato: "#4a3326", cabelo: "#e8e8e8", pele: PELE.clara, oculos: true },
  crianca:     { camisa: "#f2c230", calca: "#2f5fb0", sapato: "#c0392b", cabelo: "#4a2c1a", pele: PELE.media, escala: 0.72 },
  // roupa de escritório
  executivo:   { roupa: "social", camisa: "#f4f4f2", gravata: "#1f2b42", calca: "#1f2b42", sapato: "#16120f", cabelo: "#2a1a10", pele: PELE.media },
  executiva:   { roupa: "social", camisa: "#f4f4f2", saia: "#1f2b42", calca: "#1f2b42", sapato: "#16120f", cabelo: "#4a2c18", cabelo_estilo: "longo", pele: PELE.media },
  analista:    { roupa: "social", camisa: "#bcd6ef", calca: "#5a606b", sapato: "#3a2618", cabelo: "#1d1410", pele: PELE.clara, cracha: true, oculos: true },
  gerente:     { roupa: "terno", casaco: "#5a606b", camisa: "#f4f4f2", gravata: "#2f63d8", calca: "#5a606b", sapato: "#16120f", cabelo: "#6b4226", pele: PELE.clara },
  trabalhador: { camisa: "#2d7a3e", calca: "#2b3140", sapato: "#4a2e1a", cabelo: "#1d1410", pele: PELE.negra, chapeu: "bone" },
  // nomes antigos do estúdio também funcionam
  empresario:  { camisa: "#d8463c", calca: "#2b3140", sapato: "#4a3326", cabelo: "#2a1d14", pele: PELE.media },
  contador:    { camisa: "#f1ece0", casaco: "#1f2b42", gravata: "#c9ad6e", calca: "#1f2b42", sapato: "#3a2a20", cabelo: "#1d140e", pele: PELE.morena, oculos: true },
  consultora:  { camisa: "#1f2b42", calca: "#1f2b42", sapato: "#7a2a33", cabelo: "#5a3420", pele: PELE.media, longo: true },
  cliente:     { camisa: "#5b6bd6", calca: "#2b3140", sapato: "#3a2a20", cabelo: "#2a1d14", pele: PELE.morena, longo: true },
  atendente:   { camisa: "#3aa35a", calca: "#2b3140", sapato: "#3a2a20", cabelo: "#1d140e", pele: PELE.morena, cracha: true },
  concorrente: { camisa: "#e08a2e", calca: "#3a3f4c", sapato: "#4a3326", cabelo: "#6b4428", pele: PELE.clara },
};

// caixa com cantos arredondados (corpo, braços, pernas): cada vértice da caixa é empurrado para a "casca" de
// uma caixa menor com raio r, deixando o boneco fofo e arredondado em vez de quadrado.
function RB(w, h, d, r = 0.2, seg = 5, ry = r, barriga = 0) {
  if (LISO) seg = Math.max(seg * 2, 12); // cantos com curva de verdade, sem degraus na silhueta
  r = Math.min(r, w / 2 - 0.001, d / 2 - 0.001); ry = Math.min(ry, h / 2 - 0.001);
  const geo = new THREE.BoxGeometry(w, h, d, seg, seg, seg), pos = geo.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
  const hx = w / 2 - r, hy = h / 2 - ry, hz = d / 2 - r;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    c.set(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z)));
    v.sub(c); v.y *= r / ry; if (v.lengthSq() > 0) v.setLength(r); v.y *= ry / r; v.add(c);
    if (barriga) { const b = 1 + barriga * Math.sin(Math.PI * (v.y / h + 0.5)); v.x *= b; v.z *= 1 + (b - 1) * 0.6; } // um pouco mais cheio no meio
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals(); return geo;
}

// normais suaves ("liso"): vértices na mesma posição passam a dividir a normal média quando o ângulo entre as faces é
// menor que "limite" (graus). Tira as quinas de sombreado das caixas arredondadas e o facetado do cabelo extrudado,
// mas mantém as quinas de verdade (tampa de cilindro, borda de sapato).
function suavizar(geo, limite = 50) {
  const pos = geo.attributes.position, nor = geo.attributes.normal; if (!pos || !nor) return;
  const n0 = Float32Array.from(nor.array), grupos = new Map(), cl = Math.cos(limite * Math.PI / 180);
  for (let i = 0; i < pos.count; i++) {
    const k = Math.round(pos.getX(i) * 1e4) + "," + Math.round(pos.getY(i) * 1e4) + "," + Math.round(pos.getZ(i) * 1e4);
    (grupos.get(k) || grupos.set(k, []).get(k)).push(i);
  }
  for (const gr of grupos.values()) {
    if (gr.length < 2) continue;
    for (const i of gr) {
      let x = 0, y = 0, z = 0;
      for (const j of gr) {
        const d = n0[i * 3] * n0[j * 3] + n0[i * 3 + 1] * n0[j * 3 + 1] + n0[i * 3 + 2] * n0[j * 3 + 2];
        if (d >= cl) { x += n0[j * 3]; y += n0[j * 3 + 1]; z += n0[j * 3 + 2]; }
      }
      const l = Math.hypot(x, y, z) || 1; nor.setXYZ(i, x / l, y / l, z / l);
    }
  }
  nor.needsUpdate = true;
}

// tronco com forma: ombros cheios, cintura marcada (um terço de baixo) e quadril um pouco mais largo
function afinar(geo, TR) {
  const pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i); const u = v.y / TR + 0.5; // 0 = quadril, 1 = ombro
    const k = 1 - 0.2 * Math.exp(-Math.pow((u - 0.36) / 0.2, 2)) + 0.03 * Math.exp(-Math.pow((u - 0.86) / 0.12, 2));
    v.x *= k; v.z *= 1 - (1 - k) * 0.5; pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals(); return geo;
}

function chapeu(tipo, cab) {
  const g = new THREE.Group(); cab.add(g);
  if (tipo === "cartola") {
    const aba = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.08, 32), M("#141416")); aba.position.y = 0.72; g.add(aba);
    const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.76, 1.15, 32), M("#141416")); copa.position.y = 1.3; g.add(copa);
    const fita = new THREE.Mesh(new THREE.CylinderGeometry(0.77, 0.77, 0.2, 32), M("#a3262e")); fita.position.y = 0.88; g.add(fita);
  } else if (tipo === "quepe" || tipo === "bone") {
    const cor = tipo === "quepe" ? "#1e2a52" : "#c0392b";
    const copa = new THREE.Mesh(new THREE.SphereGeometry(1.2, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), M(cor)); copa.position.y = 0.42; copa.scale.y = 0.7; g.add(copa);
    const pala = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 24, 1, false, -Math.PI / 2, Math.PI), M(tipo === "quepe" ? "#111" : cor));
    pala.position.set(0, 0.56, 0.86); pala.rotation.x = 0.12; pala.scale.z = 0.85; g.add(pala);
    if (tipo === "quepe") { const e = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), B("#e8c04a")); e.position.set(0, 0.85, 0.93); e.rotation.x = -0.5; g.add(e); }
  } else if (tipo === "noel") { // gorro vermelho justo na cabeça (cobre todo o alto, sem cabelo aparecendo), barra branca felpuda, ponta caída e pompom
    const tampa = new THREE.Mesh(new THREE.SphereGeometry(1.06, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), M("#d3242b", 0.7)); tampa.position.y = 0.3; tampa.scale.y = 0.78; g.add(tampa);
    const barra = new THREE.Mesh(new THREE.TorusGeometry(1.03, 0.22, 16, 40), M("#fbfaf6", 0.95)); barra.rotation.x = Math.PI / 2 - 0.12; barra.position.set(0, 0.34, 0.02); g.add(barra);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.5, 32, 6), M("#d3242b", 0.7)); cone.position.set(0.1, 1.38, -0.05); cone.rotation.z = -0.22; g.add(cone);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14), M("#fbfaf6", 0.95)); pom.position.set(0.27, 2.1, -0.05); g.add(pom);
  } else if (tipo === "explorador" || tipo === "palha") {
    const cor = tipo === "palha" ? "#d9b866" : "#a07a4e";
    const aba = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.5, 0.08, 28), M(cor)); aba.position.y = 0.5; g.add(aba);
    const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.95, 0.65, 28), M(cor)); copa.position.y = 0.85; g.add(copa);
    const fita = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 0.14, 28), M("#5a3a20")); fita.position.y = 0.6; g.add(fita);
  }
  return g;
}

// tronco do Papai Noel numa peça só: bloco arredondado com a barriga moldada na frente e, como morph, as costas arqueadas
const barrigaNoel = (x, y) => 0.55 * Math.exp(-(((y + 0.2) / 0.95) ** 2)) * Math.exp(-((x / 0.8) ** 2));
const corcundaNoel = (x, y) => 0.8 * Math.exp(-(((y - 0.35) / 0.85) ** 2)) * Math.exp(-((x / 0.8) ** 2));
function frenteNoel(y, PROF) { return PROF / 2 + barrigaNoel(0, y); }
function troncoNoel(LARG, TR, PROF) {
  const geo = new THREE.SphereGeometry(1, 64, 48), pos = geo.attributes.position, n = pos.count;
  const f = (v) => Math.sign(v) * Math.abs(v) ** 0.45; // superelipsoide: quase um bloco, com cantos bem redondos
  const base = new Float32Array(n * 3), corc = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const ux = pos.getX(i), uy = pos.getY(i), uz = pos.getZ(i);
    const x = f(ux) * LARG / 2, y = f(uy) * TR / 2; let z = f(uz) * PROF / 2;
    const zb = z + (uz > 0 ? barrigaNoel(x, y) * Math.min(1, uz * 1.6) : 0);
    base.set([x, y, zb], i * 3);
    corc.set([x, y, zb - (uz < 0 ? corcundaNoel(x, y) * Math.min(1, -uz * 1.6) : 0)], i * 3);
  }
  geo.setAttribute("position", new THREE.BufferAttribute(base, 3)); geo.computeVertexNormals();
  const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.BufferAttribute(corc, 3)); g2.setIndex(geo.index); g2.computeVertexNormals();
  geo.morphAttributes.position = [new THREE.BufferAttribute(corc, 3)]; geo.morphAttributes.normal = [g2.attributes.normal];
  return geo;
}

export function criarMundo(tipo = "laboratorio", sobrescrever = {}) {
  const P = { ...(ELENCO_MUNDO[tipo] || ELENCO_MUNDO.laboratorio), ...sobrescrever };
  if (P.pele && PELE[P.pele]) P.pele = PELE[P.pele];
  const g = new THREE.Group();
  const corpo = new THREE.Group(); g.add(corpo);
  // proporções da ficha (≈ 1,70 m): cabeça ≈ 1/4 da altura, tronco ≈ 1/3, pernas ≈ 2/5.
  // "tronco" e "pernas" (1 = normal) esticam ou encurtam cada parte.
  const kt = P.tronco || 1, kp = P.pernas || 1;
  const FINO = !!P.fino; // corpo mais fino e com forma (ombro, cintura, quadril): personagem da Além de Mim
  const PERNA = 3.0 * kp, QUADRIL = PERNA + 0.05, TR = 2.5 * kt, LARG = FINO ? 1.42 : 1.75, PROF = FINO ? 0.8 : 0.95;
  const BASE = QUADRIL - 0.15, TOPO = BASE + TR, FRENTE = PROF / 2 + 0.01;
  // tronco (primeiro filho: a respiração mexe nele)
  const ROUPA = P.roupa || "comum", PALETO = ROUPA === "terno" || ROUPA === "blazer";
  if (PALETO && !P.casaco) P.casaco = "#1f2b42";
  if (ROUPA === "kimono" && !P.casaco) P.casaco = P.kimono || "#161616"; // kimono de luta: casaco cruzado + faixa; P.camisa aparece no V (rash guard)
  if (ROUPA === "social" || PALETO) P.gola = true;
  const corTronco = P.casaco || (P.jaleco ? "#f7f7f5" : P.camisa);
  const escurecer = (c, k = 0.82) => "#" + new THREE.Color(c).multiplyScalar(k).getHexString();
  const tronco = new THREE.Mesh(P.noel ? troncoNoel(LARG, TR, PROF) : FINO ? afinar(RB(LARG, TR, PROF, 0.4, 10, 0.24, 0), TR) : RB(LARG, TR, PROF, 0.46, 7, 0.24, 0.05), M(corTronco)); tronco.position.y = BASE + TR / 2; corpo.add(tronco);
  const cinto = new THREE.Mesh(RB(LARG + 0.02, 0.32, PROF + 0.02, 0.47, 7, 0.1), M(ROUPA === "comum" ? P.calca : "#1b1612", 0.5)); cinto.position.y = BASE + 0.16; corpo.add(cinto);
  let corcunda = null;
  if (P.noel) { // Papai Noel: barriga, cinto largo preto com fivela dourada, barra e faixa central brancas felpudas
    corcunda = tronco; // a corcunda é um morph do próprio tronco (sem emenda)
    const pelo = M("#fbfaf6", 0.95);
    const barra = new THREE.Mesh(RB(LARG + 0.12, 0.42, PROF + 0.12, 0.5, 7, 0.2), pelo); barra.position.y = BASE - 0.1; corpo.add(barra);
    { const pts = []; for (let k = 0; k <= 20; k++) { const y = -TR * 0.36 + (TR * 0.78) * k / 20; pts.push(new THREE.Vector3(0, BASE + TR / 2 + y, frenteNoel(y, PROF) + 0.02)); }
      const faixa = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.13, 10), pelo); faixa.scale.x = 1.2; corpo.add(faixa); } // faixa branca acompanhando a barriga
    const ci = new THREE.Mesh(RB(LARG + 0.22, 0.4, PROF + 0.55, 0.5, 7, 0.16), M("#151515", 0.45)); ci.position.set(0, BASE + 0.42, 0.12); corpo.add(ci);
    const fv = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 4), M("#e6b93a", 0.25)); fv.rotation.z = Math.PI / 4; fv.position.set(0, BASE + 0.42, FRENTE + 0.42); corpo.add(fv);
    const gola = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.16, 12, 28), pelo); gola.rotation.x = Math.PI / 2; gola.position.y = TOPO + 0.02; corpo.add(gola);
  }
  if (ROUPA === "social") { const f = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.04), M("#d8b45a", 0.3)); f.position.set(0, BASE + 0.16, FRENTE + 0.02); corpo.add(f); }
  if (P.jaleco) { const aba = new THREE.Mesh(RB(LARG + 0.04, 0.9, PROF + 0.04, 0.48, 7, 0.2), M("#f7f7f5")); aba.position.y = BASE - 0.2; corpo.add(aba); }
  if (P.casaco || P.jaleco) { // camisa aparecendo em V (mais aberto no blazer)
    const aberto = ROUPA === "blazer" ? 1.35 : 1, fundoV = ROUPA === "blazer" ? 0.55 : 0.45;
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.48 * aberto, 0.001, TR * fundoV, 3), M(P.camisa)); v.rotation.set(0, 0, Math.PI); v.scale.z = 0.04;
    v.position.set(0, TOPO - TR * fundoV / 2, FRENTE); corpo.add(v);
  }
  if (PALETO) { // lapelas, botões, bolso, barra do paletó por cima do cinto
    const corL = escurecer(P.casaco, 0.78), aberto = ROUPA === "blazer" ? 1.35 : 1, fundoV = ROUPA === "blazer" ? 0.55 : 0.45;
    for (const sx of [-1, 1]) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.2, TR * fundoV * 1.08, 0.05), M(corL));
      l.position.set(sx * (0.25 * aberto), TOPO - TR * fundoV / 2 - 0.02, FRENTE + 0.02); l.rotation.z = sx * (0.36 * aberto); corpo.add(l);
      const pt = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.05), M(corL)); pt.position.set(sx * 0.5 * aberto, TOPO - 0.42, FRENTE + 0.02); pt.rotation.z = sx * -0.5; corpo.add(pt);
    }
    const nb = ROUPA === "terno" ? 2 : 1;
    for (let i = 0; i < nb; i++) { const bt = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), M("#141414", 0.3)); bt.position.set(0, BASE + TR * (0.4 - i * 0.14), FRENTE + 0.03); bt.scale.z = 0.5; corpo.add(bt); }
    const bolso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.04), M(corL)); bolso.position.set(-0.48, TOPO - TR * 0.36, FRENTE + 0.02); corpo.add(bolso);
    for (const sx of [-1, 1]) { const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.04), M(corL)); b2.position.set(sx * 0.48, BASE + TR * 0.22, FRENTE + 0.02); corpo.add(b2); }
    if (P.lenco) { const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.001, 0.12, 0.16, 3), M(P.lenco)); ln.position.set(-0.48, TOPO - TR * 0.36 + 0.1, FRENTE + 0.02); ln.scale.z = 0.3; corpo.add(ln); }
    const barra = new THREE.Mesh(RB(LARG + 0.06, 0.5, PROF + 0.06, 0.49, 7, 0.16), M(P.casaco)); barra.position.y = BASE + 0.05; corpo.add(barra);
    const fenda = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.02), M(corL)); fenda.position.set(0, BASE + 0.05, FRENTE + 0.04); corpo.add(fenda);
  }
  if (ROUPA === "kimono") { // golas grossas cruzadas (esquerda por cima), saia do casaco abaixo da faixa, faixa com nó e pontas
    const corL = P.gola_kimono || "#" + new THREE.Color(P.casaco).multiplyScalar(0.55).getHexString(); // gola um pouco mais escura que o casaco
    for (const [sx, z] of [[1, 0.035], [-1, 0.055]]) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.3, TR * 0.62, 0.06), M(corL, 0.7));
      l.position.set(sx * 0.2, TOPO - TR * 0.29, FRENTE + z); l.rotation.z = sx * 0.42; corpo.add(l);
    }
    const saia = new THREE.Mesh(RB(LARG + 0.08, 0.62, PROF + 0.08, 0.5, 7, 0.16), M(P.casaco)); saia.position.y = BASE - 0.02; corpo.add(saia);
    const corF = P.faixa || "#e0337a";
    const fx = new THREE.Mesh(RB(LARG + 0.14, 0.26, PROF + 0.14, 0.52, 7, 0.08), M(corF, 0.6)); fx.position.y = BASE + 0.3; corpo.add(fx);
    const no = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.1), M(corF, 0.6)); no.position.set(0.05, BASE + 0.3, FRENTE + 0.1); corpo.add(no);
    const ponteira = (corF === "#141414" || corF === "#161616") ? "#c0392b" : "#141414";
    for (const [sx, rz] of [[-0.06, 0.08], [0.16, -0.1]]) { const pt = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.55, 0.05), M(corF, 0.6)); pt.position.set(sx, BASE + 0.02, FRENTE + 0.12); pt.rotation.z = rz; corpo.add(pt);
      const pb = new THREE.Mesh(new THREE.BoxGeometry(0.152, 0.1, 0.055), M(ponteira, 0.6)); pb.position.set(sx + rz * 0.22, BASE - 0.2, FRENTE + 0.125); pb.rotation.z = rz; corpo.add(pb); } // ponteira da faixa
  }
  if (ROUPA === "social") { // camisa social: carcela com botões e bolso no peito
    const cc = escurecer(P.camisa, 0.9);
    const car = new THREE.Mesh(new THREE.BoxGeometry(0.12, TR - 0.3, 0.03), M(cc)); car.position.set(0, BASE + 0.3 + (TR - 0.3) / 2, FRENTE + 0.01); corpo.add(car);
    for (let i = 0; i < 4; i++) { const bt = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), M("#fafafa", 0.3)); bt.position.set(0, BASE + 0.5 + i * (TR - 0.8) / 3, FRENTE + 0.03); bt.scale.z = 0.5; corpo.add(bt); }
    // bolso no peito esquerdo (lado +x do boneco) com a sigla PH bordada
    const bolso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.46, 0.03), M(cc)); bolso.position.set(0.44, TOPO - 0.7, FRENTE + 0.01); corpo.add(bolso);
    if (P.sigla !== false) {
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.25), new THREE.MeshStandardMaterial({ map: texSigla(P.sigla || "PH"), transparent: true, roughness: 0.7 }));
      sg.position.set(0.44, TOPO - 0.61, FRENTE + 0.03); corpo.add(sg);
    }
  }
  if (P.gola || P.gravata) {
    for (const sx of [-1, 1]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.06), M("#ffffff")); c.position.set(sx * 0.18, TOPO - 0.12, FRENTE + 0.01); c.rotation.z = sx * -0.5; corpo.add(c); }
  }
  if (P.gravata) {
    const n = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.06), M(P.gravata, 0.5)); n.position.set(0, TOPO - 0.24, FRENTE + 0.02); corpo.add(n);
    const lg = TR * 0.55;
    const gr = new THREE.Mesh(new THREE.BoxGeometry(0.22, lg, 0.05), M(P.gravata, 0.5)); gr.position.set(0, TOPO - 0.3 - lg / 2, FRENTE + 0.02); corpo.add(gr);
    const ponta = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.001, 0.22, 4), M(P.gravata, 0.5)); ponta.rotation.y = Math.PI / 4; ponta.scale.z = 0.3; ponta.position.set(0, TOPO - 0.3 - lg - 0.1, FRENTE + 0.02); corpo.add(ponta);
  }
  if (P.logo) { // logo da marca estampada no meio do peito
    const tex = new THREE.TextureLoader().load(P.logo); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const lw = LARG * 0.72, lh = lw / (P.logoProp || 4);
    const l = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    l.position.set(0, TOPO - TR * 0.36, FRENTE + 0.035); l.userData.semContorno = true; corpo.add(l);
  }
  if (P.cracha) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.03), B("#ffffff")); c.position.set(ROUPA === "social" ? -0.48 : 0.48, TOPO - 0.62, FRENTE + 0.01); corpo.add(c); }
  const pescoco = new THREE.Mesh(FINO ? new THREE.CylinderGeometry(0.22, 0.25, 0.4, 14) : new THREE.CylinderGeometry(0.3, 0.32, 0.4, 14), M(P.pele)); pescoco.position.y = TOPO + 0.12; corpo.add(pescoco);

  const pernas = [];
  for (const sx of FINO ? [-0.34, 0.34] : [-0.43, 0.43]) {
    const p = new THREE.Group(); p.position.set(sx, QUADRIL, 0);
    const corPerna = P.saia ? (P.meia || P.pele) : P.calca;
    // perna com joelho: coxa presa no quadril e canela (com o pé) num grupo "joelho" que dobra
    const LP = PERNA - 0.25, L1 = LP * 0.5, wP = P.saia ? 0.5 : FINO ? 0.52 : 0.66, dP = P.saia ? 0.54 : FINO ? 0.58 : 0.7, matP = M(corPerna);
    const coxa = new THREE.Mesh(RB(wP, L1 + 0.32, dP, 0.32, 6, 0.25), matP); coxa.position.y = -(L1 + 0.32) / 2 + 0.02; p.add(coxa);
    const joelho = new THREE.Group(); joelho.position.y = -L1; p.add(joelho); p.userData.joelho = joelho;
    const canela = new THREE.Mesh(RB(wP * 0.97, LP - L1 + 0.2, dP * 0.97, 0.31, 6, 0.25), matP); canela.position.y = -(LP - L1 + 0.2) / 2 + 0.2; joelho.add(canela);
    if (ROUPA !== "comum" && !P.saia) { const vm = M(escurecer(P.calca, 0.75));
      const v1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, L1 - 0.1, 0.02), vm); v1.position.set(0, -L1 / 2, 0.36); p.add(v1);
      const v2 = new THREE.Mesh(new THREE.BoxGeometry(0.03, LP - L1 - 0.15, 0.02), vm); v2.position.set(0, -(LP - L1) / 2, 0.36); joelho.add(v2); }
    const yPe = -(PERNA - 0.12) + L1;
    if (P.calcado === "birken") { // sandália de duas tiras com fivela (estilo Birkenstock): pé à mostra, solado de cortiça
      const ped = new THREE.Group(); ped.position.set(0, yPe, 0.14); joelho.add(ped);
      const sola = new THREE.Mesh(RB(0.76, 0.16, 1.1, 0.3, 6, 0.06), M("#c9a27a", 0.95)); sola.position.y = -0.12; ped.add(sola);
      const palm = new THREE.Mesh(RB(0.7, 0.05, 1.02, 0.28, 6, 0.02), M("#7a5638", 0.8)); palm.position.y = -0.03; ped.add(palm);
      const pele = new THREE.Mesh(RB(0.58, 0.24, 0.92, 0.27, 6, 0.12), M(P.pele, 0.65)); pele.position.y = 0.1; ped.add(pele);
      const corT = P.cor_calcado || "#3a2a20";
      for (const z of [0.2, -0.12]) {
        const tira = new THREE.Mesh(RB(0.74, 0.3, 0.2, 0.12, 4, 0.05), M(corT, 0.55)); tira.position.set(0, 0.08, z); ped.add(tira);
        const fv = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.12), M("#d4af37", 0.3)); fv.material.metalness = 0.6; fv.position.set(sx > 0 ? 0.38 : -0.38, 0.1, z); ped.add(fv);
      }
    } else if (P.calcado === "crocs") { // clog com furinhos no peito do pé e tira no calcanhar
      const ped = new THREE.Group(); ped.position.set(0, yPe, 0.14); joelho.add(ped);
      const corC = P.cor_calcado || "#f4f1ec", mC = M(corC, 0.55);
      const corpoC = new THREE.Mesh(RB(0.8, 0.44, 1.12, 0.36, 7, 0.2), mC); corpoC.position.y = 0.02; ped.add(corpoC);
      const sola = new THREE.Mesh(RB(0.82, 0.1, 1.14, 0.36, 7, 0.04), M(escurecer(corC, 0.85), 0.7)); sola.position.y = -0.2; ped.add(sola);
      const furo = M(escurecer(corC, 0.45), 0.8);
      for (let i = 0; i < 7; i++) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 10), furo); const lin = i < 4 ? 0 : 1; f.position.set((i < 4 ? -0.22 + i * 0.15 : -0.15 + (i - 4) * 0.15), 0.245, 0.3 - lin * 0.17); ped.add(f); }
      const tira = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 6, 20, Math.PI), mC); tira.rotation.set(0, Math.PI / 2, Math.PI); tira.rotation.order = "YXZ"; tira.position.set(0, 0.1, -0.2); tira.scale.set(1, 0.55, 1); ped.add(tira);
      for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 12), mC); r.rotation.z = Math.PI / 2; r.position.set(s * 0.41, 0.1, -0.2); ped.add(r); }
    } else {
      const pe = new THREE.Mesh(RB(0.72, 0.34, 1.02, 0.3, 6, 0.16), M(P.sapato, 0.6)); pe.position.set(0, yPe, 0.14); joelho.add(pe);
    }
    g.add(p); pernas.push(p);
  }
  if (P.saia) { // saia social (lápis) até o joelho
    const h = PERNA * 0.55;
    const sa = new THREE.Mesh(new THREE.CylinderGeometry(LARG * 0.5, LARG * 0.47, h, 20, 1), M(P.saia)); sa.scale.set(1, 1, PROF / LARG + 0.12);
    sa.position.y = QUADRIL + 0.05 - h / 2; g.add(sa);
  }
  const bracos = [], BRACO = 2.15 * kt;
  const AB = FINO ? 0.2 : 0.25; // braço mais perto do corpo no corpo fino
  for (const sx of [-(LARG / 2 + AB), LARG / 2 + AB]) {
    const b = new THREE.Group(); b.position.set(sx, TOPO - 0.25, 0);
    const m = new THREE.Mesh(FINO ? RB(0.36, BRACO, 0.4, 0.18, 6) : RB(0.48, BRACO, 0.52, 0.24, 6), M(corTronco)); m.position.y = -BRACO / 2 + 0.1; b.add(m);
    const mao = new THREE.Group(); mao.position.y = -BRACO - 0.08; b.add(mao);
    mao.add(new THREE.Mesh(new THREE.SphereGeometry(FINO ? 0.24 : 0.3, 16, 12), M(P.pele)));
    if (ROUPA !== "comum") { const pu = new THREE.Mesh(RB(0.5, 0.18, 0.54, 0.25, 6, 0.08), M(ROUPA === "kimono" ? escurecer(P.casaco, 0.7) : PALETO ? P.camisa : escurecer(P.camisa, 0.9))); pu.position.y = -BRACO + 0.1; b.add(pu); }
    b.userData.mao = mao;
    corpo.add(b); bracos.push(b);
  }

  // cabeça: grande e redonda
  const cab = new THREE.Group(); cab.position.y = TOPO + 1.22; corpo.add(cab);
  if (P.cabeca_oval) cab.scale.set(0.86, 1.04, 0.92); // rosto mais oval e menos redondo (Além de Mim)
  cab.add(new THREE.Mesh(new THREE.SphereGeometry(1.0, 40, 30), M(P.pele, 0.65)));
  // cabelo: "topete_lado" (padrão, escolhido pela usuária), "natural", "topete", "topete_texturizado", "topete_classico", "cuia", "longo", "rabo", "coque", "black", "espetado", "careca"
  const estilo = P.chapeu === "noel" ? "careca" : P.chapeu ? "cuia" : (P.cabelo_estilo || (P.longo ? "longo" : "topete_lado")); // com chapéu, sempre cuia (pedido da usuária)
  const MC = M(P.cabelo, 0.8);
  // casca de cabelo lisa (capacete), com a linha do cabelo desenhada por ângulo:
  // franja logo acima das sobrancelhas (um pouco de lado), cobre a ponta das orelhas e desce na nuca.
  // Os vértices abaixo da linha entram na cabeça (somem), deixando uma borda grossa e limpa.
  const casca = ({ testa = 0.66, lado = -0.05, nuca = -0.55, raio = 1.1, franja = true, lateral = false, mecha = true, topo = null } = {}) => {
    const geo = new THREE.SphereGeometry(raio, 120, 72), pos = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const ang = Math.abs(Math.atan2(v.x, v.z)); // 0 = frente, PI = nuca
      let linha = ang < 1.5 ? testa + (lado - testa) * Math.pow(ang / 1.5, 1.6) : lado + (nuca - lado) * ((ang - 1.5) / (Math.PI - 1.5));
      const a = Math.atan2(v.x, v.z);
      if (lateral && ang < 1.3) linha += 0.17 * a * (1 - ang / 1.3) * 1.6 + 0.018 * Math.cos(a * 7); // franja caindo para um lado, ondas suaves
      else if (franja && ang < 1.0) linha += -0.07 * a + 0.035 * Math.cos(a * 9); // franja de lado, com mechas
      const h = Math.hypot(v.x, v.z) || 1e-6;
      if (v.y < linha) { // abaixo da linha: dobra para dentro, formando uma borda lisa e grossa
        const fora = Math.sqrt(Math.max(0, raio * raio - linha * linha)), dentro = Math.sqrt(Math.max(0, 1 - linha * linha)) * 0.9;
        const u = Math.min(1, (linha - v.y) / 0.12);
        const r = fora + (dentro - fora) * u;
        v.set((v.x / h) * r, linha - 0.02 * u, (v.z / h) * r);
      } else {
        let k = 1 + 0.05 * Math.max(0, v.y / raio); // volume no alto
        if (lateral) {
          const nx = v.x / raio, ny = v.y / raio, nz = v.z / raio;
          k += 0.1 * Math.exp(-((nx + 0.3) ** 2 + (ny - 0.72) ** 2 + (nz - 0.62) ** 2) / 0.12); // onda de cabelo caindo para o lado
          if (nz > -0.2 && ny > 0.35) k -= 0.035 * Math.exp(-((nx - 0.36) ** 2) / 0.0035); // risca do lado
        }
        let sobe = 0;
        if (topo) { // topete: volume na frente do alto da cabeça, penteado para cima e para trás
          const nx = v.x / raio, ny = v.y / raio, nz = v.z / raio;
          const e = Math.exp(-((nx - topo.x) ** 2 / (topo.largo || 0.16) + (ny - topo.y) ** 2 / 0.06 + (nz - topo.z) ** 2 / 0.12));
          k += topo.h * 0.35 * e; sobe = topo.h * e; v.z += topo.h * 0.3 * e;
        }
        v.x *= k; v.z *= k; if (lateral && v.y > 0) v.y *= 1 + (k - 1) * 0.6;
        v.y += sobe;
      }
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, MC); cab.add(m);
    // mecha no topo (redemoinho) para não ficar um capacete liso demais
    if (mecha) { const m2 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.42, 6), MC); m2.position.set(0.18, raio + 0.02, -0.15); m2.rotation.set(-0.5, 0, -0.55); cab.add(m2); }
    return m;
  };
  const calota = (franja = true) => casca({ franja });
  if (estilo === "cuia") calota();
  if (estilo === "natural") casca({ franja: false, lateral: true, mecha: false, testa: 0.66, lado: -0.02 }); // curto, penteado para o lado
  // topetes (todos baixos, só um volume na frente; o nome escolhe a variação)
  if (estilo === "topete") casca({ franja: false, mecha: false, testa: 0.7, lado: -0.02, topo: { h: 0.2, x: 0, y: 0.84, z: 0.55 } });
  if (estilo === "topete_lado") casca({ franja: false, lateral: true, mecha: false, testa: 0.68, lado: -0.02, topo: { h: 0.18, x: -0.28, y: 0.84, z: 0.52 } });
  if (estilo === "topete_texturizado") {
    casca({ franja: false, mecha: false, testa: 0.7, lado: -0.05, topo: { h: 0.16, x: 0, y: 0.84, z: 0.55 } });
    for (const [x, y, z, rx, rz] of [[-0.34, 0.98, 0.62, 1.0, 0.35], [-0.1, 1.06, 0.6, 1.05, 0.1], [0.14, 1.06, 0.58, 1.0, -0.15], [0.36, 0.98, 0.58, 0.95, -0.4], [0.0, 1.12, 0.36, 0.7, 0]]) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 5), MC); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); cab.add(m);
    }
  }
  if (estilo === "topete_classico") casca({ franja: false, mecha: false, testa: 0.74, lado: 0.02, nuca: -0.5, topo: { h: 0.3, x: 0, y: 0.84, z: 0.52, largo: 0.22 } });
  if (estilo === "longo") { // liso, na altura dos ombros: topo de lado + uma "cortina" lisa que desce atrás e dos lados
    casca({ franja: false, lateral: !P.risca_meio, mecha: false, testa: 0.66, lado: -0.1, nuca: -0.4, raio: P.cabelo_junto ? 1.055 : 1.1 });
    if (P.risca_meio) { // risca no meio (Além de Mim): linha fina da cor da pele do alto da testa até o topo
      const pts = []; for (let k = 0; k <= 16; k++) { const a = 0.6 + k * 0.07; pts.push(new THREE.Vector3(0, 1.104 * Math.sin(a), 1.104 * Math.cos(a))); }
      cab.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.022, 6), M(escurecer(P.pele, 0.85), 0.7)));
    }
    const K = P.cabelo_comprimento || 1; // 1 = nos ombros; 1.4 = abaixo dos ombros (Além de Mim)
    const J = !!P.cabelo_junto; // cabelo comprido numa peça só com o de cima (sem degrau entre o topo e as mechas)
    const A = J ? 0.98 : 1.02, ext = J ? 1.06 : 1.13, int = J ? 0.9 : 0.97, topo = J ? 1.0 : 0.55, fim = -1.35 * K; // abertura do rosto (rad), raios, altura
    const forma = new THREE.Shape();
    forma.absarc(0, 0, ext, Math.PI / 2 + A, Math.PI * 2.5 - A, false); // contorna por trás (o +y da forma vira a frente)
    forma.absarc(0, 0, int, Math.PI * 2.5 - A, Math.PI / 2 + A, true);
    const geo = new THREE.ExtrudeGeometry(forma, { depth: topo - fim, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.05, bevelSegments: 3, curveSegments: 48, steps: 10 });
    geo.rotateX(Math.PI / 2); geo.translate(0, topo, 0); // extrusão vira altura (de topo até fim)
    const pos = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      if (v.y > 0) { const f = Math.sqrt(Math.max(J ? 0.0 : 0.05, (J ? 1.124 : 1.21) - v.y * v.y)) / (J ? 1.06 : 1.1); v.x *= f; v.z *= f; } // acompanha a cabeça no alto
      else { // cai liso e rente: mais fino atrás (perto da nuca), pontas abrindo de leve
        const t = Math.min(1, -v.y / (1.35 * K)), pontas = 0.05 * Math.max(0, (-v.y - (1.35 * K - 0.3)) / 0.3);
        v.x *= 1 - 0.07 * t + pontas; v.z *= (v.z < 0 ? 1 - 0.28 * t : 1 - 0.05 * t) + pontas;
      }
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    cab.add(new THREE.Mesh(geo, MC));
  }
  if (estilo === "rabo") {
    calota();
    const no = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), MC); no.position.set(0, 0.35, -1.02); cab.add(no);
    const rabo = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.9, 6, 12), MC); rabo.position.set(0, -0.25, -1.18); rabo.rotation.x = 0.25; cab.add(rabo);
  }
  if (estilo === "coque") {
    calota();
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), MC); c.position.set(0, 1.0, -0.45); cab.add(c);
  }
  if (estilo === "black") { // volume redondo com cachos (bolinhas na superfície)
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3, 3), MC); b.position.set(0, 0.45, -0.45); cab.add(b);
    const pts = new THREE.IcosahedronGeometry(1.32, 1).attributes.position, q = new THREE.Vector3();
    for (let i = 0; i < pts.count; i += 2) { q.fromBufferAttribute(pts, i); if (q.z > 1.0 && q.y < 0.6) continue;
      const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), MC); c.position.copy(q).add(new THREE.Vector3(0, 0.45, -0.45)); cab.add(c); }
  }
  if (estilo === "espetado") {
    casca({ franja: false, testa: 0.7 });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2, r = i % 2 ? 0.55 : 0.3;
      const k = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 6), MC);
      k.position.set(Math.cos(a) * r, 1.05 - r * 0.25, Math.sin(a) * r - 0.05); k.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); cab.add(k);
    }
  }
  if (P.barba) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(1.03, 32, 16, Math.PI * 0.1, Math.PI * 0.8, Math.PI * 0.55, Math.PI * 0.35), MC); cab.add(b);
  }
  // olhos com íris, pupila e brilho (reflexo de luz), pálpebra de cima, sobrancelha arredondada, nariz e bochecha corada
  const olhos = [];
  const tamOlho = P.olho || 1;
  const peleEsc = escurecer(P.pele, 0.9);
  const branco = new THREE.MeshStandardMaterial({ color: "#fbfbf8", roughness: 0.25 });
  const iris = M(P.iris || "#5b3a22", 0.3), preto = B(P.pupila || "#0e0e0e"), brilho = B("#ffffff");
  const corSob = P.cabelo === "#e8e8e8" ? "#bdbdbd" : escurecer(P.cabelo || "#2a1a10", 0.8);
  const matsSob = [];
  for (const sx of [-0.33, 0.33]) {
    // olho mais contido: globo menor e achatado, embutido na cabeça; pálpebra e cílios acompanham o tamanho do olho
    const og = new THREE.Group(); og.position.set(sx, 0.12, 0.9); og.scale.setScalar(tamOlho); cab.add(og);
    const br = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 24), branco); og.add(br);
    const pu = new THREE.Group(); pu.position.set(sx * 0.03, -0.015, 0.075); og.add(pu);
    const ir = new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 16), iris); ir.scale.z = 0.35; pu.add(ir);
    const pp = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), preto); pp.scale.z = 0.35; pp.position.z = 0.025; pu.add(pp);
    const bl = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), brilho); bl.scale.z = 0.4; bl.position.set(0.04, 0.045, 0.045); pu.add(bl);
    const bl2 = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 6), brilho); bl2.scale.z = 0.4; bl2.position.set(-0.035, -0.035, 0.045); pu.add(bl2);
    // pálpebra de cima (meia casca da cor da pele): desce para piscar e muda com a expressão
    const palp = new THREE.Mesh(new THREE.SphereGeometry(0.212, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M(P.pele, 0.6));
    const lw = new THREE.Group(); lw.scale.set(1.0, 1.06, 0.55); og.add(lw); palp.rotation.x = -0.95; lw.add(palp);
    if (P.cilios || P.cabelo_estilo === "longo" || P.longo) { // cílios saindo da borda da pálpebra, por fora do olho
      const lado = sx > 0 ? 1 : -1;
      for (let k = 0; k < 3; k++) {
        const a = 0.55 + k * 0.32; // ângulo a partir do alto, para o canto de fora
        const c = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.07, 2, 6), B("#1a1210"));
        const rr = 0.235; c.position.set(lado * Math.sin(a) * rr, Math.cos(a) * rr * 1.1, 0.06);
        c.rotation.z = -lado * a; lw.parent.add(c);
      }
    }
    if (P.delineado) { // delineado minimalista: traço fino na borda da pálpebra (pisca junto) + gatinho curto no canto de fora
      const corD = typeof P.delineado === "string" ? P.delineado : "#1a1210", lado = sx > 0 ? 1 : -1;
      const linha = new THREE.Mesh(new THREE.TorusGeometry(0.214, 0.011, 6, 32, Math.PI), B(corD)); linha.rotation.x = Math.PI / 2; palp.add(linha);
      const gato = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.06, 2, 6), B(corD));
      gato.position.set(lado * 0.225, 0.03, 0.05); gato.rotation.z = -lado * 1.05; og.add(gato);
    }
    const sob = new THREE.Mesh(new THREE.CapsuleGeometry(P.sobrancelha_grossa ? 0.068 : 0.05, P.sobrancelha_grossa ? 0.3 : 0.24, 4, 10), M(P.sobrancelha_grossa ? P.cabelo : corSob, 0.8)); matsSob.push(sob.material);
    sob.rotation.z = Math.PI / 2 + (sx < 0 ? 0.12 : -0.12); sob.position.set(sx, 0.47, 0.9);
    const sobG = new THREE.Group(); sobG.add(sob); sob.position.set(0, 0, 0); sobG.position.set(sx, 0.47, 0.9); sobG.rotation.z = sx < 0 ? 0.12 : -0.12; cab.add(sobG);
    olhos.push({ og, base: tamOlho, br, pu, sob: sobG, sx, sobY: 0.47, palp });
  }
  const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.12, 18, 12), M(peleEsc, 0.55)); nariz.scale.set(1, 0.85, 0.8); nariz.position.set(0, -0.1, 0.98); cab.add(nariz);
  for (const sx of [-0.52, 0.52]) { // bochecha corada
    const bo = new THREE.Mesh(new THREE.CircleGeometry(0.15, 20), new THREE.MeshBasicMaterial({ color: "#f08b80", transparent: true, opacity: 0.32, depthWrite: false }));
    bo.position.set(sx, -0.2, 0.86); bo.lookAt(sx * 3, -0.6, 3.5); cab.add(bo);
  }
  let oculosG = null;
  if (P.oculos || P.envelhece) {
    oculosG = new THREE.Group(); cab.add(oculosG);
    for (const sx of [-0.33, 0.33]) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.04, 8, 28), B("#151515")); a.position.set(sx, 0.12, 1.0); oculosG.add(a); }
    const pt = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.035, 0.035), B("#151515")); pt.position.set(0, 0.16, 1.03); oculosG.add(pt);
    if (!P.oculos) oculosG.visible = false;
  }
  if (P.bigode) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.38, 4, 8), B(P.cabelo)); b.rotation.z = Math.PI / 2; b.position.set(0, -0.22, 0.95); cab.add(b); }
  // bocas: sorriso, aberta (sorriso aberto com dentes e língua), triste, "o" (surpresa) e preocupado (boca torta)
  const labio = M(P.boca || "#7a2a22", 0.5), dentro = B("#5a1512"), dente = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.3 }), lingM = B("#e0645e");
  const sorriso = new THREE.Mesh(new THREE.TorusGeometry(0.2, P.labios_cheios ? 0.055 : 0.038, 10, 24, Math.PI * 0.9), labio); sorriso.rotation.z = Math.PI * 1.05; sorriso.position.set(0.03, -0.3, 0.93); cab.add(sorriso);
  const aberta = new THREE.Group(); aberta.position.set(0.03, -0.36, 0.94); cab.add(aberta);
  const fundo = new THREE.Mesh(new THREE.CircleGeometry(0.21, 28, Math.PI, Math.PI), dentro); aberta.add(fundo);
  const dentes = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.06), dente); dentes.position.set(0, -0.035, 0.004); aberta.add(dentes);
  const lingua = new THREE.Mesh(new THREE.CircleGeometry(0.1, 18, 0, Math.PI), lingM); lingua.position.set(0, -0.2, 0.006); aberta.add(lingua);
  aberta.lookAt(0.03, -0.4, 5);
  const triste = new THREE.Mesh(new THREE.TorusGeometry(0.16, P.labios_cheios ? 0.05 : 0.038, 10, 20, Math.PI * 0.85), labio); triste.rotation.z = Math.PI * 0.075; triste.position.set(0.03, -0.48, 0.89); cab.add(triste);
  const o = new THREE.Group(); o.position.set(0.03, -0.38, 0.93); cab.add(o);
  const oF = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), dentro); oF.scale.y = 1.3; o.add(oF);
  const oL = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.03, 8, 24), labio); oL.scale.y = 1.3; o.add(oL); o.lookAt(0.03, -0.4, 5);
  const preocupado = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.22, 4, 8), labio); preocupado.rotation.z = Math.PI / 2 - 0.22; preocupado.position.set(0.05, -0.38, 0.93); cab.add(preocupado);
  if (P.noel) {
    const MB = M("#fbfaf6", 0.95), bg = new THREE.Group(); cab.add(bg);
    const queixo = new THREE.Mesh(new THREE.SphereGeometry(0.72, 28, 20), MB); queixo.scale.set(1.18, 1.05, 0.62); queixo.position.set(0, -1.02, 0.5); bg.add(queixo);
    for (const sx of [-1, 1]) { const lado = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), MB); lado.position.set(sx * 0.72, -0.55, 0.52); lado.scale.set(0.8, 1.2, 0.7); bg.add(lado);
      const bi = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.3, 6, 12), MB); bi.rotation.z = sx * (Math.PI / 2 - 0.35); bi.position.set(sx * 0.24, -0.24, 0.98); bg.add(bi); }
    const ponta = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 14), MB); ponta.position.set(0, -1.55, 0.42); ponta.scale.set(1, 0.9, 0.6); bg.add(ponta);
  }
  if (P.chapeu) chapeu(P.chapeu, cab);
  if (P.cabeca) cab.scale.setScalar(P.cabeca);

  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; } });
  // barba que nasce com a idade (castanha, depois branca): queixo e costeletas com a boca livre, e bigode
  let barbaG = null, MBarba = null;
  if ((P.envelhece && P.barba_idade !== false) || P.barba_branca) {
    MBarba = M(P.barba_branca ? "#fafaf7" : P.cabelo, 0.85); barbaG = new THREE.Group(); cab.add(barbaG);
    // só bigode (a usuária preferiu sem barba): duas metades levemente caídas
    { const bg = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.24, 4, 10), MBarba); bg.rotation.z = Math.PI / 2; bg.scale.z = 0.6; bg.position.set(0.03, -0.205, 0.985); barbaG.add(bg); } // traço fino, minimalista
    barbaG.visible = !!P.barba_branca && !P.envelhece;
  }
  // envelhecer(u): 0 = como foi criado, 1 = idoso (cabelo e sobrancelhas brancos, óculos, tronco curvado para a frente a partir do quadril)
  let envelhecer = null;
  if (P.envelhece) {
    const c0 = new THREE.Color(P.cabelo), c1 = new THREE.Color("#ececea"), cb0 = new THREE.Color("#6b4528"), cb1 = new THREE.Color("#fafaf7"), s0 = new THREE.Color(corSob), s1 = new THREE.Color("#c4c4c4");
    envelhecer = (u) => {
      u = Math.min(1, Math.max(0, u));
      const k = u * u * (3 - 2 * u);
      const kb = Math.min(1, Math.max(0, (u - 0.3) / 0.65)), kc = kb * kb * (3 - 2 * kb); // fios brancos a partir dos ~45
      MC.color.copy(c0).lerp(c1, kc);
      for (const m of matsSob) m.color.copy(s0).lerp(s1, kc);
      if (P.cheinho) { // mais cheinho quando jovem; afina ao perder músculo
        const f = 1 + P.cheinho * (1 - k);
        for (const ch of corpo.children) if (ch !== cab && !bracos.includes(ch)) { ch.scale.x = f; ch.scale.z = f; }
        bracos.forEach((b, i) => { if (b.userData.x0 === undefined) b.userData.x0 = b.position.x; b.position.x = b.userData.x0 * (1 + (f - 1) * 0.9); b.children.forEach((m) => { if (m !== b.userData.mao) { m.scale.x = f; m.scale.z = f; } }); });
        pernas.forEach((pp) => { if (pp.userData.x0 === undefined) pp.userData.x0 = pp.position.x; pp.position.x = pp.userData.x0 * (1 + (f - 1) * 0.8); pp.scale.x = 1 + (f - 1) * 0.8; pp.scale.z = 1 + (f - 1) * 0.8; });
      }
      if (barbaG) { const kg = Math.min(1, Math.max(0, (u - 0.68) / 0.14)); /* bigode só na velhice (~60 anos) */ barbaG.visible = kg > 0.01; barbaG.scale.setScalar(0.955 + 0.045 * kg); MBarba.color.copy(cb0).lerp(cb1, kc); }
      const ko = Math.min(1, Math.max(0, (u - 0.55) / 0.3)); oculosG.visible = ko > 0.01; oculosG.scale.setScalar(0.6 + 0.4 * ko);
      const ang = (P.curva ?? 0) * Math.max(0, (u - 0.25) / 0.75) ** 1.2; // curvatura opcional ("curva": ex. 0.4 rad), a partir dos 40
      corpo.rotation.x = ang; corpo.position.set(0, BASE * (1 - Math.cos(ang)), -BASE * Math.sin(ang));
      cab.rotation.x -= ang * 0.7; // a cabeça compensa e continua olhando para a frente
    };
  }
  if (LISO) { const vistos = new Set(); g.traverse((o) => { if (o.isMesh && !o.material.flatShading && !vistos.has(o.geometry)) { vistos.add(o.geometry); suavizar(o.geometry); } }); }
  return { g, corpo, cab, bracos, pernas, quadril: QUADRIL, base: BASE, corcunda, olhos, bocas: { sorriso, aberta, triste, o, preocupado }, tipo, envelhecer, escalaBase: (P.escala || 1) * 0.62 }; // 0,62: mesma altura no mundo que os bonecos antigos
}
