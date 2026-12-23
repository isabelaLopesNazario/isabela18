// Kit "fluxo": peças para vídeos no ritmo de câmera contínua (mundo vivo, etiquetas em pílula,
// números que viram objetos). Técnica inspirada em referências de vídeo explicativo; desenho próprio.
import * as THREE from "./lib/three.module.js";
import { MAT } from "./elenco.js";
import { registrarObjetos, registrarCenarios, texturaTexto, criarCenario } from "./objetos.js";
import { criarMundo } from "./elenco_mundo.js";

const sombra = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const rnd = (i) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };

// etiqueta em pílula (branca, ponto colorido, texto escuro) que sempre olha para a câmera
function etiqueta({ texto = "ETIQUETA", cor = "#2a9d4a", fundo = "#ffffff", tinta = "#1f2b42", largura = 4 } = {}) {
  const fs = 120, pad = 70, dot = 34;
  const med = document.createElement("canvas").getContext("2d");
  med.font = `900 ${fs}px Poppins, Arial, sans-serif`;
  const tw = med.measureText(texto).width;
  const w = Math.ceil(tw + pad * 2 + dot * 2 + 40), h = 220;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d");
  x.fillStyle = "rgba(0,0,0,0.18)"; x.beginPath(); x.roundRect(10, 22, w - 20, h - 30, (h - 30) / 2); x.fill();
  x.fillStyle = fundo; x.beginPath(); x.roundRect(6, 8, w - 12, h - 30, (h - 30) / 2); x.fill();
  x.lineWidth = 8; x.strokeStyle = cor; x.stroke();
  x.fillStyle = cor; x.beginPath(); x.arc(pad + dot / 2, 8 + (h - 30) / 2, dot / 2 + 4, 0, Math.PI * 2); x.fill();
  x.fillStyle = tinta; x.font = `900 ${fs}px Poppins, Arial, sans-serif`; x.textBaseline = "middle";
  x.fillText(texto, pad + dot + 34, 8 + (h - 30) / 2 + 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false }));
  const alto = largura * h / w * Math.max(1, w / 900);
  s.scale.set(alto * w / h, alto, 1); s.renderOrder = 20;
  // no close a etiqueta não cresce além de ~5% da altura da tela (não cobre título nem rosto)
  const base = s.scale.clone(), _p = new THREE.Vector3(), _e = new THREE.Vector3();
  s.onBeforeRender = (r, sc, cam) => {
    s.getWorldPosition(_p); s.parent.getWorldScale(_e);
    const tela = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) * _p.distanceTo(cam.position) * 0.05;
    const k = Math.min(1, tela / (base.y * _e.y));
    s.scale.set(base.x * k, base.y * k, 1); s.updateMatrixWorld(true);
  };
  const g = new THREE.Group(); g.add(s); return g;
}

// grade de 100 bonequinhos: os primeiros "destaque" coloridos, o resto cinza (vira o número na tela)
function gradePessoas({ n = 100, colunas = 10, destaque = 97, cor = "#1f2b42", cor2 = "#e0b23a", resto = "#b9bec6", passo = 0.62 } = {}) {
  const g = new THREE.Group(), itens = [];
  const linhas = Math.ceil(n / colunas);
  for (let i = 0; i < n; i++) {
    const col = i % colunas, lin = Math.floor(i / colunas);
    const p = new THREE.Group();
    const c = i < destaque ? (lin % 2 ? cor2 : cor) : resto;
    const corpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.22, 4, 10), MAT(c)); corpo.position.y = 0.26; p.add(corpo);
    const cab = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), MAT(i < destaque ? "#e8b48f" : "#d4d7dc")); cab.position.y = 0.62; p.add(cab);
    p.position.set((col - (colunas - 1) / 2) * passo, 0, (lin - (linhas - 1) / 2) * passo);
    g.add(p); itens.push(p);
  }
  const base = new THREE.Mesh(new THREE.BoxGeometry(colunas * passo + 0.5, 0.12, linhas * passo + 0.5), MAT("#ffffff")); base.position.y = -0.06; g.add(base);
  g.userData.itens = itens;
  return sombra(g);
}

// árvore low-poly (copa facetada), em tons de verde vivos
const OUTONO = ["#c8582a", "#d9722e", "#b8461f", "#e08a3a"]; // ruivo / cobre
function arvoreViva(s = 1, i = 0, verdes = ["#3f9b3a", "#4fae3f", "#2f8a3a", "#5bb847"]) {
  const g = new THREE.Group();
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * s, 0.22 * s, 1.3 * s, 6), MAT("#8a5a32")); tr.position.y = 0.65 * s; g.add(tr);
  const co = new THREE.Mesh(new THREE.IcosahedronGeometry(1.0 * s, 0), MAT(verdes[i % 4])); co.position.y = 1.9 * s; co.rotation.set(rnd(i) * 3, rnd(i + 1) * 3, 0); g.add(co);
  if (i % 3 === 0) { const c2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7 * s, 0), MAT(verdes[(i + 1) % 4])); c2.position.set(0.5 * s, 2.5 * s, 0.1 * s); g.add(c2); }
  return g;
}

function nuvem(s = 1, i = 0) {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false });
  const partes = [[0, 0, 1], [1.1, -0.2, 0.8], [-1.1, -0.25, 0.75], [0.5, 0.45, 0.7], [-0.45, 0.35, 0.65]];
  partes.forEach(([x, y, r], k) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), m); b.position.set(x * s, y * s, (rnd(i * 5 + k) - 0.5) * s); b.scale.y = 0.8; g.add(b); });
  return g;
}

registrarObjetos({
  etiqueta: (p) => etiqueta(p),
  grade_pessoas: (p) => gradePessoas(p),
  arvore_viva: (p) => sombra(arvoreViva(p.s || 1.4, p.i || 0)),
  nuvem: (p) => nuvem(p.s || 3, p.i || 0),
});

// "vale": gramado verde até o horizonte, rio atrás, mata low-poly e nuvens fofas (mundo único dos vídeos em fluxo)
registrarCenarios({
  vale: () => {
    const g = new THREE.Group();
    const chao = new THREE.Mesh(new THREE.BoxGeometry(400, 0.2, 400), MAT("#79c84a", 0.95)); chao.position.y = -0.1; chao.receiveShadow = true; g.add(chao);
    // praça clara onde ficam os personagens
    const praca = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 0.1, 40), MAT("#efe6d2")); praca.position.y = 0.02; praca.receiveShadow = true; g.add(praca);
    // caminho de terra até o rio
    const cam = new THREE.Mesh(new THREE.BoxGeometry(3, 0.08, 20), MAT("#e3cf9f")); cam.position.set(4, 0.03, -14); cam.rotation.y = 0.25; cam.receiveShadow = true; g.add(cam);
    // rio
    const rio = new THREE.Mesh(new THREE.BoxGeometry(400, 0.12, 22), MAT("#3d9ad6", 0.35)); rio.position.set(0, 0.0, -36); g.add(rio);
    const margem = new THREE.Mesh(new THREE.BoxGeometry(400, 0.14, 1.2), MAT("#d9c48f")); margem.position.set(0, 0.01, -24.6); g.add(margem);
    // mata: fileiras de árvores na outra margem e nas laterais
    let i = 0;
    for (let x = -120; x <= 120; x += 5.5) for (let r = 0; r < 3; r++) { const a = arvoreViva(1.5 + rnd(i) * 0.8, i); a.position.set(x + rnd(i + 3) * 3, 0, -52 - r * 6 - rnd(i + 7) * 3); g.add(a); i++; }
    for (const [x, z] of [[-13, -8], [-17, -2], [-15, 5], [14, -9], [18, -1], [16, 6], [-22, -14], [23, -15], [-11, -18], [12, -19], [-26, 2], [27, 3]]) { const a = arvoreViva(1.3 + rnd(i) * 0.6, i); a.position.set(x, 0, z); g.add(a); i++; }
    sombra(g);
    // nuvens no céu
    [[-40, 38, -120], [10, 44, -140], [55, 36, -110], [-80, 48, -160], [90, 50, -170], [-15, 52, -200]].forEach(([x, y, z], k) => { const n = nuvem(6 + rnd(k) * 3, k); n.position.set(x, y, z); g.add(n); });
    g.userData.ceu = ["#4d9fe0", "#d5ecf8"];
    return g;
  },
});


// ---------------------------------------------------------------- grama com toque de realismo
// textura com variação de tons, manchas e risquinhos de folha (repetida no chão) + tufos 3D na frente da câmera
let _texGrama = null;
// estilo da grama, escolhido no roteiro ("grama"): fofa (tufos redondos), lisa (gramado aparado com listras de corte)
// ou folhas (folhinhas curtas e grossas de ponta arredondada)
const estiloGrama = () => (window.__ROTEIRO && window.__ROTEIRO.grama) || "fofa";
function texGrama() {
  if (_texGrama) return _texGrama;
  if (estiloGrama() === "lisa") return (_texGrama = texGramaLisa());
  const N = 512, c = document.createElement("canvas"); c.width = c.height = N;
  const x = c.getContext("2d");
  x.fillStyle = "#7cc251"; x.fillRect(0, 0, N, N);
  for (let i = 0; i < 260; i++) { // manchas claras/escuras
    const r = 14 + rnd(i) * 46, cx = rnd(i + 1) * N, cy = rnd(i + 2) * N;
    const gr = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    const tom = rnd(i + 3) < 0.5 ? "rgba(70,140,40,0.22)" : "rgba(170,215,110,0.22)";
    gr.addColorStop(0, tom); gr.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = gr; for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { x.save(); x.translate(dx, dy); x.fillRect(cx - r, cy - r, r * 2, r * 2); x.restore(); }
  }
  const tons = ["#5aa33a", "#6fb846", "#8fd063", "#4c9233", "#a3d873", "#79bf4e"];
  for (let i = 0; i < 5000; i++) { // bolinhas macias (grama fofa, sem pontas)
    const px = rnd(i * 3 + 11) * N, py = rnd(i * 3 + 12) * N, r = 2 + rnd(i * 3 + 13) * 4;
    const gr = x.createRadialGradient(px - r * 0.3, py - r * 0.3, 0, px, py, r);
    gr.addColorStop(0, tons[(i + 4) % tons.length]); gr.addColorStop(1, "rgba(60,120,40,0)");
    x.fillStyle = gr; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16;
  _texGrama = t; return t;
}
function texGramaLisa() {
  const N = 512, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d");
  // duas faixas de corte por ladrilho (clara e escura) com borda suave, como gramado aparado
  const gr = x.createLinearGradient(0, 0, N, 0);
  gr.addColorStop(0, "#8ccf5c"); gr.addColorStop(0.44, "#8ccf5c"); gr.addColorStop(0.5, "#78bd4c"); gr.addColorStop(0.94, "#78bd4c"); gr.addColorStop(1, "#8ccf5c");
  x.fillStyle = gr; x.fillRect(0, 0, N, N);
  for (let i = 0; i < 180; i++) { const r = 20 + rnd(i) * 60, cx = rnd(i + 1) * N, cy = rnd(i + 2) * N; const g2 = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g2.addColorStop(0, rnd(i + 3) < 0.5 ? "rgba(60,130,40,0.10)" : "rgba(190,230,130,0.12)"); g2.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g2; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); }
  for (let i = 0; i < 14000; i++) { const px = rnd(i * 3 + 11) * N, py = rnd(i * 3 + 12) * N; x.fillStyle = i % 2 ? "rgba(70,140,45,0.25)" : "rgba(200,240,150,0.25)"; x.fillRect(px, py, 1.5, 1.5); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t;
}
function chaoGramado(tam = 500, rep = 90) {
  const t = texGrama().clone(); t.needsUpdate = true; t.repeat.set(rep, rep);
  const m = new THREE.Mesh(new THREE.BoxGeometry(tam, 0.2, tam), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }));
  m.position.y = -0.1; m.receiveShadow = true; return m;
}
// tufos: lâminas finas instanciadas, com tons variados; "evita" recebe retângulos [x0,x1,z0,z1] sem grama (ruas, praça)
// tufos fofos: bolinhas achatadas e arredondadas (sem pontas), agrupadas em moitinhas, com acabamento aveludado
// e tons variados; "evita" recebe retângulos [x0,x1,z0,z1] sem grama (ruas, praça)
function tufos(opts = {}) {
  const est = estiloGrama();
  if (est === "lisa") return new THREE.Group();
  if (est === "folhas") return folhinhas(opts);
  return tufosFofos(opts);
}
// folhinhas curtas, grossas e de ponta arredondada (cápsulas achatadas), levemente curvadas
function folhinhas({ x0 = -40, x1 = 40, z0 = 6, z1 = 30, densidade = 22, evita = [] } = {}) {
  const geo = new THREE.CapsuleGeometry(0.05, 0.16, 3, 6); geo.scale(1.5, 1, 0.45); geo.translate(0, 0.12, 0);
  const n = Math.floor((x1 - x0) * (z1 - z0) * densidade * 1.1);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshPhysicalMaterial({ roughness: 0.7, sheen: 0.6, sheenColor: new THREE.Color("#e4f8b8") }), n);
  const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), cor = new THREE.Color();
  const tons = ["#5aa83a", "#6cb845", "#7fc552", "#8fd063", "#4f9a33", "#9bd46c"];
  let k = 0;
  for (let i = 0; k < n && i < n * 2; i++) {
    const px = x0 + rnd(i * 2 + 5) * (x1 - x0), pz = z0 + rnd(i * 2 + 6) * (z1 - z0);
    if (evita.some(([a, b, c, d]) => px > a && px < b && pz > c && pz < d)) continue;
    e.set((rnd(i + 7) - 0.5) * 0.7, rnd(i + 8) * 6.28, (rnd(i + 9) - 0.5) * 0.7); q.setFromEuler(e);
    const h = 0.7 + rnd(i + 10) * 0.6; sc.set(1, h, 1); pos.set(px, 0, pz);
    mesh.setMatrixAt(k, M4.compose(pos, q, sc)); mesh.setColorAt(k, cor.set(tons[Math.floor(rnd(i + 11) * tons.length)])); k++;
  }
  mesh.count = k; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.receiveShadow = true; return mesh;
}
function tufosFofos({ x0 = -40, x1 = 40, z0 = 6, z1 = 30, densidade = 22, evita = [] } = {}) {
  const geo = new THREE.IcosahedronGeometry(0.2, 2); geo.translate(0, 0.06, 0);
  const n = Math.floor((x1 - x0) * (z1 - z0) * densidade * 0.38);
  const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.85, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color("#d8f5a8") });
  const mesh = new THREE.InstancedMesh(geo, mat, n);
  const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), cor = new THREE.Color();
  const tons = ["#5aa83a", "#6cb845", "#7fc552", "#8fd063", "#4f9a33", "#9bd46c"];
  let k = 0;
  for (let i = 0; k < n && i < n * 2; i++) {
    const px = x0 + rnd(i * 2 + 5) * (x1 - x0), pz = z0 + rnd(i * 2 + 6) * (z1 - z0);
    if (evita.some(([a, b, c, d]) => px > a && px < b && pz > c && pz < d)) continue;
    e.set(0, rnd(i + 8) * 6.28, 0); q.setFromEuler(e);
    const r = 0.7 + rnd(i + 10) * 0.9; sc.set(r * (1 + rnd(i + 12) * 0.4), r * (0.45 + rnd(i + 9) * 0.3), r); pos.set(px, 0, pz);
    mesh.setMatrixAt(k, M4.compose(pos, q, sc)); mesh.setColorAt(k, cor.set(tons[Math.floor(rnd(i + 11) * tons.length)])); k++;
  }
  mesh.count = k; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ---------------------------------------------------------------- cidade viva
// fachada com janelas (textura repetida por andar), em cores alegres
const cacheJanela = new Map();
function texJanelas(cor, vidro = "#9fd0f0", moldura = "#ffffff") {
  const k = cor + vidro + moldura; if (cacheJanela.has(k)) return cacheJanela.get(k);
  const c = document.createElement("canvas"); c.width = 128; c.height = 128;
  const x = c.getContext("2d");
  x.fillStyle = cor; x.fillRect(0, 0, 128, 128);
  x.fillStyle = moldura; x.fillRect(26, 30, 76, 66);
  x.fillStyle = vidro; x.fillRect(32, 36, 64, 54);
  x.fillStyle = "rgba(255,255,255,.45)"; x.beginPath(); x.moveTo(36, 86); x.lineTo(60, 40); x.lineTo(74, 40); x.lineTo(50, 86); x.fill();
  x.fillStyle = moldura; x.fillRect(62, 36, 4, 54);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16;
  cacheJanela.set(k, t); return t;
}
const ANDAR = 2.6, VAO = 2.4; // altura de um andar e largura de uma janela (bonecos têm ~2,6 de altura)
function edificio({ w = 8, d = 7, andares = 4, cor = "#f2b8a2", topo = "#e9e2d6", loja = null, toldo = "#e0503a" } = {}) {
  const g = new THREE.Group(), h = andares * ANDAR + 0.8;
  const t = texJanelas(cor).clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w / VAO)), andares);
  const tl = texJanelas(cor).clone(); tl.needsUpdate = true; tl.repeat.set(Math.max(1, Math.round(d / VAO)), andares);
  const liso = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.9 });
  const frente = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }), lado = new THREE.MeshStandardMaterial({ map: tl, roughness: 0.85 });
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.8, d), [lado, lado, liso, liso, frente, frente]);
  corpo.position.y = 0.8 + (h - 0.8) / 2; g.add(corpo);
  const terreo = new THREE.Mesh(new THREE.BoxGeometry(w, 0.8, d), MAT(escurece(cor))); terreo.position.y = 0.4; g.add(terreo);
  const beiral = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.45, d + 0.5), MAT(topo)); beiral.position.y = h + 0.2; g.add(beiral);
  if (andares >= 4) { const cx = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 1.8), MAT("#d9dde3")); cx.position.set(w * 0.25, h + 1.1, -d * 0.2); g.add(cx); }
  if (loja) { // térreo com vitrine e toldo listrado
    const vit = new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, 2.0, 0.12), MAT("#bfe3f7", 0.3)); vit.position.set(0, 1.4, d / 2 + 0.05); g.add(vit);
    const tc = document.createElement("canvas"); tc.width = 128; tc.height = 16; const tx = tc.getContext("2d");
    for (let i = 0; i < 8; i++) { tx.fillStyle = i % 2 ? "#ffffff" : toldo; tx.fillRect(i * 16, 0, 16, 16); }
    const tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.SRGBColorSpace;
    const tol = new THREE.Mesh(new THREE.BoxGeometry(w * 0.8, 0.18, 1.6), new THREE.MeshStandardMaterial({ map: tt })); tol.position.set(0, 2.75, d / 2 + 0.75); tol.rotation.x = 0.28; g.add(tol);
  }
  return g;
}
function escurece(hex, f = 0.78) { const c = new THREE.Color(hex); c.multiplyScalar(f); return "#" + c.getHexString(); }
function poste() {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 4.2, 8), MAT("#3a4150")); p.position.y = 2.1; g.add(p);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.12), MAT("#3a4150")); b.position.set(0.4, 4.2, 0); g.add(b);
  const l = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.18, 0.3), MAT("#fff4c2")); l.position.set(0.8, 4.1, 0); g.add(l);
  return g;
}
function carro(cor = "#e0503a") {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 1.7), MAT(cor)); base.position.y = 0.75; g.add(base);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.75, 1.5), MAT("#cfe7f5", 0.3)); cab.position.set(-0.2, 1.55, 0); g.add(cab);
  for (const [x, z] of [[-1.15, 0.86], [1.15, 0.86], [-1.15, -0.86], [1.15, -0.86]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 14), MAT("#22252b")); r.rotation.x = Math.PI / 2; r.position.set(x, 0.38, z); g.add(r); }
  return g;
}

registrarObjetos({ edificio: (p) => sombra(edificio(p)), carro: (p) => sombra(carro(p.cor)), poste: () => sombra(poste()) });

registrarCenarios({
  // cidade: praça no meio (onde ficam os bonecos), rua em volta, prédios coloridos atrás e dos lados, céu azul com nuvens
  cidade_viva: () => {
    const g = new THREE.Group();
    g.add(chaoGramado());
    const asfalto = MAT("#5b6270", 0.9), calcada = MAT("#e9e4da", 0.95);
    // praça
    const praca = new THREE.Mesh(new THREE.BoxGeometry(22, 0.16, 16), calcada); praca.position.set(0, 0.03, -1); g.add(praca);
    const pisoC = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 0.18, 40), MAT("#f4efe4")); pisoC.position.set(0, 0.05, 0); g.add(pisoC);
    // ruas: uma atrás da praça e duas dos lados, com faixas
    const ruas = [[0, -12.5, 140, 7], [-15, 2, 7, 60], [15, 2, 7, 60]];
    for (const [x, z, w, d] of ruas) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), asfalto); r.position.set(x, 0.0, z); g.add(r); }
    for (let x = -66; x <= 66; x += 5) { const f = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.3), MAT("#ffffff")); f.position.set(x, 0.03, -12.5); g.add(f); }
    for (let z = -28; z <= 30; z += 5) for (const x of [-15, 15]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 2.2), MAT("#ffffff")); f.position.set(x, 0.03, z); g.add(f); }
    // calçadas dos quarteirões
    for (const [x, z, w, d] of [[0, -24, 140, 16], [-30, -2, 22, 18], [30, -2, 22, 18]]) { const c = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), calcada); c.position.set(x, 0.02, z); g.add(c); }
    // prédios atrás da rua (frente virada para a praça)
    const cores = ["#f2b8a2", "#a8d5f2", "#f7d774", "#b9e3c6", "#f4a9c0", "#c9b8f0", "#f7c08a", "#9fd9d2"];
    let i = 0;
    for (let x = -60; x <= 60; x += 10) {
      const and = 2 + Math.floor(rnd(i) * 3) + (Math.abs(x) > 25 ? 1 : 0);
      const e = edificio({ w: 8.6, d: 8, andares: and, cor: cores[i % cores.length], loja: i % 2 === 0, toldo: ["#e0503a", "#2a9d4a", "#3f7fc4"][i % 3] });
      e.position.set(x, 0, -27); g.add(e); i++;
    }
    // laterais (frente virada para a praça)
    for (const [x, ry] of [[-26, Math.PI / 2], [26, -Math.PI / 2]]) for (const z of [-8, 1]) {
      const e = edificio({ w: 8, d: 8, andares: 2 + Math.floor(rnd(i) * 2), cor: cores[i % cores.length], loja: true, toldo: ["#e0503a", "#2a9d4a", "#3f7fc4"][i % 3] });
      e.position.set(x * 1.15, 0, z); e.rotation.y = ry; g.add(e); i++;
    }
    // segunda fileira mais alta ao fundo (silhueta da cidade)
    for (let x = -90; x <= 90; x += 13) { const e = edificio({ w: 10, d: 10, andares: 5 + Math.floor(rnd(i) * 6), cor: cores[(i + 3) % cores.length] }); e.position.set(x + rnd(i) * 4, 0, -60 - rnd(i + 1) * 12); g.add(e); i++; }
    // árvores, postes e carros
    // algumas árvores, a maioria de outono (ruivo)
    [[-9, -6.5], [9, -6.5], [-10, 5], [10, 5], [-21, -17.5], [21, -17.5], [-38, -17.5], [38, -17.5], [-6, -17.5], [6, -17.5], [-22, 9], [22, 9]].forEach(([x, z], k) => {
      const a = arvoreViva(1.15 + rnd(k) * 0.3, i++, k % 4 === 3 ? undefined : OUTONO); a.position.set(x, 0, z); g.add(a);
    });
    for (const [x, z] of [[-11, -9], [11, -9], [-11, 6], [11, 6]]) { const p = poste(); p.position.set(x, 0, z); if (x > 0) p.rotation.y = Math.PI; g.add(p); }
    [[-30, -11.2, "#e0503a", 0], [22, -13.8, "#3f7fc4", Math.PI], [-15.8, -26, "#f7d774", Math.PI / 2], [48, -11.2, "#2a9d4a", 0]].forEach(([x, z, c, r]) => { const k = carro(c); k.position.set(x, 0, z); k.rotation.y = r; g.add(k); });
    sombra(g);
    // tufos de grama na frente (onde a câmera chega perto), sem cobrir ruas e praça
    g.add(tufos({ x0: -45, x1: 45, z0: -6, z1: 34, densidade: 18, evita: [[-11.2, 11.2, -9.2, 7.2], [-18.6, -11.4, -40, 40], [11.4, 18.6, -40, 40], [-41, -19, -11.5, 7.5], [19, 41, -11.5, 7.5]] }));
    [[-40, 46, -150], [20, 52, -170], [70, 44, -140], [-90, 56, -190], [100, 58, -200]].forEach(([x, y, z], k) => { const n = nuvem(7 + rnd(k) * 3, k); n.position.set(x, y, z); g.add(n); });
    g.userData.ceu = ["#4d9fe0", "#d5ecf8"];
    return g;
  },
});

// ---------------------------------------------------------------- prédios detalhados (qualidade alta)
// janelas de verdade (moldura em relevo, vidro azulado, peitoril), faixas entre andares, pilares nos cantos,
// sacadas, loja no térreo e telhado com platibanda, caixa-d'água e ar-condicionado.
// As janelas de todos os prédios viram 3 malhas instanciadas (leve para renderizar).
function coletorJanelas() {
  const lista = { moldura: [], vidro: [], peitoril: [], grade: [] };
  return {
    lista,
    add(tipo, pos, rotY, esc) { lista[tipo].push({ pos: pos.clone(), rotY, esc: esc.clone() }); },
    malhas() {
      const defs = {
        moldura: [new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: "#f6f3ee", roughness: 0.6 })],
        vidro: [new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: "#5d8fbf", roughness: 0.12, metalness: 0.35 })],
        peitoril: [new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: "#e4ddd2", roughness: 0.7 })],
        grade: [new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: "#3a3f48", roughness: 0.5, metalness: 0.4 })],
      };
      const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), out = [];
      for (const [tipo, itens] of Object.entries(lista)) {
        if (!itens.length) continue;
        const [geo, mat] = defs[tipo], m = new THREE.InstancedMesh(geo, mat, itens.length);
        itens.forEach((it, i) => { q.setFromAxisAngle(up, it.rotY); m.setMatrixAt(i, M4.compose(it.pos, q, it.esc)); });
        m.instanceMatrix.needsUpdate = true; m.castShadow = tipo !== "vidro"; m.receiveShadow = true; out.push(m);
      }
      return out;
    },
  };
}

const PD = { ANDAR: 3.1, VAO: 2.3, JL: 1.25, JA: 1.7 };
function predioDetalhado(col, base, { w = 9, d = 8, andares = 4, cor = "#e7d3b8", faixa = "#f4efe6", loja = true, toldo = "#c8452f", sacada = false, telhado = true, lados = true } = {}) {
  const g = new THREE.Group(), h = andares * PD.ANDAR + 3.6; // térreo mais alto (3,6)
  const corpoM = MAT(cor, 0.92), faixaM = MAT(faixa, 0.8), baseM = MAT(escurece(cor, 0.72), 0.9);
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), corpoM); corpo.position.y = h / 2; g.add(corpo);
  // térreo (embasamento) e pilares nos cantos
  const emb = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 3.6, d + 0.16), baseM); emb.position.y = 1.8; g.add(emb);
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.55, h - 3.6, 0.55), faixaM); p.position.set(sx * (w / 2 - 0.1), 3.6 + (h - 3.6) / 2, d / 2 - 0.1); g.add(p); }
  // faixas entre andares e cornija
  for (let a = 1; a <= andares; a++) { const y = 3.6 + a * PD.ANDAR - 0.12; const f = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, 0.22, d + 0.22), faixaM); f.position.y = y; g.add(f); }
  const corn = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.5, d + 0.6), faixaM); corn.position.y = h + 0.1; g.add(corn);
  if (telhado) { // platibanda, caixa-d'água, ar-condicionado
    const plat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.6, 0.15, d - 0.6), MAT("#9aa0a8")); plat.position.y = h + 0.4; g.add(plat);
    const cx = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 2.2), MAT("#d6d9de")); cx.position.set(w * 0.22, h + 1.3, -d * 0.18); g.add(cx);
    const tq = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.3, 16), MAT("#4f86c6")); tq.position.set(w * 0.22, h + 2.85, -d * 0.18); g.add(tq);
    for (let k = 0; k < 2; k++) { const ac = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.7, 0.8), MAT("#eceef1")); ac.position.set(-w * 0.25 + k * 1.4, h + 0.7, d * 0.15); g.add(ac); }
  }
  // janelas: frente (+z) e laterais (±x)
  const faces = [{ larg: w, rot: 0, off: d / 2 }];
  if (lados) faces.push({ larg: d, rot: Math.PI / 2, off: w / 2 }, { larg: d, rot: -Math.PI / 2, off: w / 2 });
  const tmp = new THREE.Vector3(), mund = new THREE.Vector3();
  const ponto = (lx, ly, lz) => { tmp.set(lx, ly, lz); return mund.copy(tmp).applyAxisAngle(new THREE.Vector3(0, 1, 0), base.rot).add(base.pos); };
  for (const F of faces) {
    const cols = Math.max(1, Math.floor((F.larg - 1.2) / PD.VAO));
    const larguraUtil = cols * PD.VAO;
    for (let a = 0; a < andares; a++) {
      const y = 3.6 + a * PD.ANDAR + PD.ANDAR * 0.5;
      for (let c = 0; c < cols; c++) {
        const u = -larguraUtil / 2 + PD.VAO * (c + 0.5);
        // ponto local na face, girado pela face e pelo prédio
        const lv = new THREE.Vector3(u, y, F.off).applyAxisAngle(new THREE.Vector3(0, 1, 0), F.rot);
        const r = base.rot + F.rot;
        const P = (dz, dy = 0) => ponto(lv.x + Math.sin(F.rot + 0) * 0 + Math.sin(F.rot) * dz, lv.y + dy, lv.z + Math.cos(F.rot) * dz);
        col.add("moldura", P(0.06), r, new THREE.Vector3(PD.JL + 0.28, PD.JA + 0.28, 0.14));
        col.add("vidro", P(0.16), r, new THREE.Vector3(PD.JL, PD.JA, 0.04)); // vidro à frente da moldura (sem disputa de profundidade)
        col.add("moldura", P(0.21), r, new THREE.Vector3(0.08, PD.JA, 0.04)); // montante
        col.add("peitoril", P(0.2, -PD.JA / 2 - 0.2), r, new THREE.Vector3(PD.JL + 0.5, 0.14, 0.4));
        if (sacada && F.rot === 0 && a % 2 === 1) { // sacada com guarda-corpo
          col.add("peitoril", P(0.55, -PD.JA / 2 - 0.3), r, new THREE.Vector3(PD.JL + 0.9, 0.16, 1.1));
          col.add("grade", P(1.08, -PD.JA / 2 + 0.25), r, new THREE.Vector3(PD.JL + 0.9, 0.06, 0.06));
          col.add("grade", P(1.08, -PD.JA / 2 - 0.02), r, new THREE.Vector3(PD.JL + 0.9, 0.04, 0.04));
        }
      }
    }
  }
  if (loja) { // vitrine, porta, letreiro e toldo listrado
    const vit = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 2.3, 0.1), new THREE.MeshStandardMaterial({ color: "#7fb3dc", roughness: 0.1, metalness: 0.3 })); vit.position.set(-w * 0.06, 1.45, d / 2 + 0.1); g.add(vit);
    const mold = new THREE.Mesh(new THREE.BoxGeometry(w * 0.74, 0.12, 0.16), MAT("#2f3440")); mold.position.set(-w * 0.06, 2.62, d / 2 + 0.11); g.add(mold);
    const porta = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.4, 0.12), MAT("#5a3b26")); porta.position.set(w * 0.36, 1.2, d / 2 + 0.1); g.add(porta);
    const tc = document.createElement("canvas"); tc.width = 256; tc.height = 16; const tx = tc.getContext("2d");
    for (let i = 0; i < 16; i++) { tx.fillStyle = i % 2 ? "#fbf7f0" : toldo; tx.fillRect(i * 16, 0, 16, 16); }
    const tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.SRGBColorSpace;
    const tol = new THREE.Mesh(new THREE.BoxGeometry(w * 0.8, 0.1, 1.7), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.8 })); tol.position.set(-w * 0.04, 3.05, d / 2 + 0.85); tol.rotation.x = 0.3; g.add(tol);
    const aba = new THREE.Mesh(new THREE.BoxGeometry(w * 0.8, 0.35, 0.06), new THREE.MeshStandardMaterial({ map: tt })); aba.position.set(-w * 0.04, 2.66, d / 2 + 1.66); g.add(aba);
  }
  if (window.__ROTEIRO && window.__ROTEIRO.natal) { // decoração de Natal: cordões de luzinhas coloridas na fachada e guirlanda no alto
    const pts = [], cores = ["#ff3b3b", "#ffd23a", "#3ad06a", "#3a8cff", "#ffffff"];
    const linhas = [h + 0.1]; for (let a = 2; a <= andares; a += 2) linhas.push(3.6 + a * PD.ANDAR - 0.12);
    for (const y of linhas) for (let x = -w / 2 + 0.3; x <= w / 2 - 0.3; x += 0.55) { const u = (x + w / 2) / w; pts.push([x, y - 0.22 - Math.sin(u * Math.PI * 3) ** 2 * 0.35, d / 2 + 0.42]); }
    const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffffff" }), pts.length), m4 = new THREE.Matrix4(), cc = new THREE.Color();
    pts.forEach((q, k) => { m4.makeTranslation(q[0], q[1], q[2]); im.setMatrixAt(k, m4); im.setColorAt(k, cc.set(cores[k % cores.length])); });
    im.userData.semSombra = true; g.add(im);
    const gu = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.28, 10, 24), MAT("#2f8f4a", 0.8)); gu.position.set(0, h - 1.2, d / 2 + 0.35); g.add(gu);
    const laco = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), MAT("#d3242b", 0.6)); laco.scale.set(1.6, 0.8, 0.6); laco.position.set(0, h - 2.0, d / 2 + 0.55); g.add(laco);
  }
  g.position.copy(base.pos); g.rotation.y = base.rot;
  return sombra(g);
}

registrarCenarios({
  // cidade com prédios detalhados, grama realista e árvores de outono
  cidade_real: () => {
    const g = new THREE.Group(), col = coletorJanelas();
    g.add(chaoGramado());
    const asfalto = MAT("#575d68", 0.92), calcada = MAT("#e6e1d7", 0.95), meioFio = MAT("#cfc9bd");
    const praca = new THREE.Mesh(new THREE.BoxGeometry(22, 0.16, 16), calcada); praca.position.set(0, 0.03, -1); g.add(praca);
    const pisoC = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 0.18, 48), MAT("#f2ede2")); g.add(pisoC); pisoC.position.y = 0.05;
    const anel = new THREE.Mesh(new THREE.TorusGeometry(6.5, 0.12, 6, 48), meioFio); anel.rotation.x = Math.PI / 2; anel.position.y = 0.14; g.add(anel);
    for (const [x, z, w, d] of [[0, -12.5, 160, 7], [-15, 2, 7, 64], [15, 2, 7, 64]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), asfalto); r.position.set(x, 0, z); g.add(r); }
    for (let x = -76; x <= 76; x += 5) { const f = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.25), MAT("#f4f1e8")); f.position.set(x, 0.03, -12.5); g.add(f); }
    for (let z = -28; z <= 32; z += 5) for (const x of [-15, 15]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.12, 2.2), MAT("#f4f1e8")); f.position.set(x, 0.03, z); g.add(f); }
    for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 4.6), MAT("#f4f1e8")); f.position.set(-8.5 + k * 1.2 + 6.5, 0.03, -12.5); g.add(f); } // faixa de pedestre
    for (const [x, z, w, d] of [[0, -24, 160, 16], [-31, -2, 24, 18], [31, -2, 24, 18]]) { const c = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), calcada); c.position.set(x, 0.03, z); g.add(c); }
    // paleta de cidade de verdade: creme, terracota, tijolo, cinza quente, areia, branco, verde-acinzentado
    const cores = ["#e8d6bd", "#c97b5a", "#b5584a", "#d9d3c7", "#e2c28f", "#f1ede6", "#9fb3a6", "#d7a98c"];
    const toldos = ["#c8452f", "#2f7d4a", "#2f5f9a", "#d79a2b"];
    let i = 0;
    for (let x = -66; x <= 66; x += 11) {
      const and = 2 + Math.floor(rnd(i) * 3) + (Math.abs(x) > 25 ? 1 : 0);
      g.add(predioDetalhado(col, { pos: new THREE.Vector3(x, 0, -28), rot: 0 }, { w: 10, d: 8, andares: and, cor: cores[i % cores.length], loja: true, toldo: toldos[i % 4], sacada: i % 3 === 1 }));
      i++;
    }
    for (const [x, ry] of [[-31, Math.PI / 2], [31, -Math.PI / 2]]) for (const z of [-7, 3]) {
      g.add(predioDetalhado(col, { pos: new THREE.Vector3(x, 0, z), rot: ry }, { w: 9, d: 8, andares: 2 + Math.floor(rnd(i) * 2), cor: cores[(i + 2) % cores.length], loja: true, toldo: toldos[i % 4], sacada: i % 2 === 0 }));
      i++;
    }
    for (let x = -96; x <= 96; x += 14) {
      g.add(predioDetalhado(col, { pos: new THREE.Vector3(x + rnd(i) * 4, 0, -58 - rnd(i + 1) * 12), rot: 0 }, { w: 11, d: 10, andares: 6 + Math.floor(rnd(i) * 6), cor: cores[(i + 3) % cores.length], loja: false, sacada: i % 2 === 0, lados: false }));
      i++;
    }
    [[-9, -6.5], [9, -6.5], [-10, 5], [10, 5], [-21, -18.5], [21, -18.5], [-40, -18.5], [40, -18.5], [-5, -18.5], [5, -18.5], [-22, 9], [22, 9]].forEach(([x, z], k) => {
      const a = arvoreViva(1.15 + rnd(k) * 0.3, i++, k % 4 === 3 ? undefined : OUTONO); a.position.set(x, 0, z); g.add(a);
    });
    for (const [x, z] of [[-11.5, -9.3], [11.5, -9.3], [-11.5, 6.5], [11.5, 6.5]]) { const p = poste(); p.position.set(x, 0, z); if (x > 0) p.rotation.y = Math.PI; g.add(p); }
    [[-34, -11.2, "#c8452f", 0], [24, -13.8, "#2f5f9a", Math.PI], [-15.8, -26, "#e8e4dc", Math.PI / 2], [50, -11.2, "#3a4150", 0]].forEach(([x, z, c, r]) => { const k = carro(c); k.position.set(x, 0, z); k.rotation.y = r; g.add(k); });
    sombra(g);
    for (const m of col.malhas()) g.add(m);
    g.add(tufos({ x0: -45, x1: 45, z0: -6, z1: 34, densidade: 18, evita: [[-11.2, 11.2, -9.2, 7.2], [-18.6, -11.4, -40, 40], [11.4, 18.6, -40, 40], [-43, -19, -11.5, 7.5], [19, 43, -11.5, 7.5]] }));
    [[-40, 50, -160], [20, 56, -180], [70, 48, -150], [-90, 60, -200], [100, 62, -210]].forEach(([x, y, z], k) => { const n = nuvem(7 + rnd(k) * 3, k); n.position.set(x, y, z); g.add(n); });
    g.userData.ceu = ["#4d9fe0", "#d5ecf8"];
    return g;
  },
});

// ---------------------------------------------------------------- um cenário para cada assunto
// todos deixam livre o centro (raio ~7) onde ficam os bonecos e objetos do roteiro; a câmera olha de +z para -z
function texPiso(tipo) {
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
  if (tipo === "madeira") {
    for (let i = 0; i < 8; i++) { x.fillStyle = ["#c99a6b", "#bf8f60", "#d1a676", "#b88757"][i % 4]; x.fillRect(0, i * 32, 256, 32); x.fillStyle = "rgba(0,0,0,.12)"; x.fillRect(0, i * 32, 256, 2); x.fillRect(((i * 97) % 256), i * 32, 2, 32); }
    for (let k = 0; k < 140; k++) { x.strokeStyle = "rgba(90,55,25,.10)"; x.beginPath(); const y = rnd(k) * 256; x.moveTo(0, y); x.bezierCurveTo(80, y + 3, 170, y - 3, 256, y + 1); x.stroke(); }
  } else if (tipo === "porcelanato") {
    x.fillStyle = "#ece8e1"; x.fillRect(0, 0, 256, 256); for (let k = 0; k < 400; k++) { x.fillStyle = `rgba(150,140,125,${0.05 + rnd(k) * 0.06})`; x.fillRect(rnd(k + 1) * 256, rnd(k + 2) * 256, 3, 3); }
    x.fillStyle = "#cfc8bc"; x.fillRect(0, 0, 256, 3); x.fillRect(0, 0, 3, 256); x.fillRect(0, 127, 256, 3); x.fillRect(127, 0, 3, 256);
  } else if (tipo === "concreto") {
    x.fillStyle = "#b9b6b0"; x.fillRect(0, 0, 256, 256); for (let k = 0; k < 900; k++) { x.fillStyle = `rgba(${rnd(k) < 0.5 ? "80,80,80" : "240,240,240"},${0.04 + rnd(k + 5) * 0.06})`; x.fillRect(rnd(k + 1) * 256, rnd(k + 2) * 256, 4, 4); }
    x.fillStyle = "rgba(0,0,0,.15)"; x.fillRect(0, 0, 256, 2); x.fillRect(0, 0, 2, 256);
  } else if (tipo === "borracha") { // piso de academia: borracha cinza com pontinhos e juntas
    x.fillStyle = "#8a8f94"; x.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 520; k++) { x.fillStyle = rnd(k) < 0.15 ? "rgba(204,242,0,.28)" : `rgba(${rnd(k) < 0.5 ? "100,104,108" : "170,174,178"},${0.18 + rnd(k + 5) * 0.15})`; x.fillRect(rnd(k + 1) * 256, rnd(k + 2) * 256, 3, 3); } // pontinhos suaves (sem cintilar)
    x.fillStyle = "rgba(0,0,0,.22)"; x.fillRect(0, 0, 256, 3); x.fillRect(0, 0, 3, 256);
  } else if (tipo === "palco") {
    for (let i = 0; i < 8; i++) { x.fillStyle = ["#3b2a20", "#433024", "#36261d", "#47332a"][i % 4]; x.fillRect(0, i * 32, 256, 32); x.fillStyle = "rgba(0,0,0,.3)"; x.fillRect(0, i * 32, 256, 2); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t;
}
function piso(g, tipo, w = 44, d = 34, rep = 8) {
  const t = texPiso(tipo); t.repeat.set(rep, rep * d / w);
  const m = new THREE.Mesh(new THREE.BoxGeometry(w * 2, 0.2, d * 2), new THREE.MeshStandardMaterial({ map: t, roughness: tipo === "porcelanato" ? 0.35 : 0.8 }));
  t.repeat.set(rep * 2, rep * 2 * d / w);
  m.position.set(0, -0.1, -11 + d); m.receiveShadow = true; g.add(m);
}
function caixa(g, w, h, d, cor, x, y, z, r = 0.85) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), MAT(cor, r)); m.position.set(x, y, z); g.add(m); return m; }
function placaTexto(g, linhas, w, h, x, y, z, opts = {}) {
  const t = texturaTexto(linhas, { w: 1024, h: Math.round(1024 * h / w), ...opts });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); m.position.set(x, y, z); g.add(m); return m;
}
// parede do fundo com janelões (vidro) e, lá fora, prédios da cidade
function paredeComVista(g, { z = -10, w = 44, h = 11, cor = "#eef0f2", vista = true } = {}) {
  const vaos = 5, larg = w / vaos;
  caixa(g, w, 1.2, 0.4, cor, 0, 0.6, z); caixa(g, w, 2.2, 0.4, cor, 0, h - 1.1, z);
  for (let i = 0; i <= vaos; i++) caixa(g, 0.9, h, 0.45, cor, -w / 2 + i * larg, h / 2, z);
  const vidro = new THREE.Mesh(new THREE.BoxGeometry(w, h - 3.4, 0.08), new THREE.MeshStandardMaterial({ color: "#cfe6f5", transparent: true, opacity: 0.18, roughness: 0.05 })); vidro.position.set(0, 1.2 + (h - 3.4) / 2, z); g.add(vidro);
  for (let i = 0; i < vaos; i++) caixa(g, larg - 0.9, 0.12, 0.5, "#3a3f48", -w / 2 + (i + 0.5) * larg, 1.2 + (h - 3.4) * 0.55, z); // travessa
  if (vista) {
    const col = coletorJanelas();
    const cores = ["#e8d6bd", "#c97b5a", "#d9d3c7", "#e2c28f", "#9fb3a6"];
    for (let k = 0; k < 9; k++) g.add(predioDetalhado(col, { pos: new THREE.Vector3(-48 + k * 12 + rnd(k) * 3, 0, z - 26 - rnd(k + 3) * 10), rot: 0 }, { w: 10, d: 8, andares: 4 + Math.floor(rnd(k + 9) * 6), cor: cores[k % 5], loja: false, lados: false, telhado: false }));
    for (const m of col.malhas()) g.add(m);
    const chao = new THREE.Mesh(new THREE.BoxGeometry(300, 0.2, 200), MAT("#9fca7c")); chao.position.set(0, -0.3, z - 100); g.add(chao);
  }
}
function paredeLateral(g, x, cor, { d = 34, h = 11 } = {}) { caixa(g, 0.4, h, d, cor, x, h / 2, -5); }
function planta(g, x, z, s = 1) {
  caixa(g, 0.9 * s, 1.0 * s, 0.9 * s, "#f2efe9", x, 0.5 * s, z, 0.6);
  for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.28 * s, 1.6 * s, 5), MAT(["#3f8f4a", "#4fa358", "#2f7d3d"][k % 3])); f.position.set(x + Math.sin(k * 1.3) * 0.25 * s, 1.7 * s, z + Math.cos(k * 1.3) * 0.25 * s); f.rotation.set(Math.cos(k) * 0.4, 0, Math.sin(k) * 0.4); g.add(f); }
}
function mesa(g, x, z, w = 4, d = 2, cor = "#f4f1ea") {
  caixa(g, w, 0.14, d, cor, x, 1.45, z, 0.5);
  for (const sx of [-1, 1]) caixa(g, 0.12, 1.4, d - 0.2, "#3a3f48", x + sx * (w / 2 - 0.2), 0.72, z);
}
function cadeira(g, x, z, ry = 0, cor = "#2f3a4f") {
  const c = new THREE.Group(); caixa(c, 0.9, 0.14, 0.9, cor, 0, 0.9, 0); caixa(c, 0.9, 1.0, 0.12, cor, 0, 1.45, -0.42); caixa(c, 0.1, 0.9, 0.1, "#4a4f58", 0, 0.45, 0);
  c.position.set(x, 0, z); c.rotation.y = ry; g.add(c);
}
// estante elaborada: móvel de madeira com veio, laterais e prateleiras com borda frontal e contorno, rodapé e cornija;
// conteúdo variado por prateleira (livros de alturas e larguras diferentes com faixas na lombada, alguns inclinados,
// pastas com etiqueta, apoios de livro, vasinho de planta, porta-retrato e caixa organizadora)
let _texMadeiraEst = null;
function texMadeiraEstante() {
  if (_texMadeiraEst) return _texMadeiraEst;
  const c = document.createElement("canvas"); c.width = 256; c.height = 256; const x = c.getContext("2d");
  x.fillStyle = "#9a6a43"; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(${i % 2 ? "70,40,20" : "200,150,100"},${0.08 + (i % 5) * 0.03})`; x.lineWidth = 1 + (i % 3); x.beginPath(); const y0 = (i * 37) % 256; x.moveTo(0, y0); x.bezierCurveTo(80, y0 + 6 * Math.sin(i), 170, y0 - 6 * Math.cos(i), 256, y0 + 3); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return (_texMadeiraEst = t);
}
function estantePastas(g, x, z, { larg = 6, prat = 4, ry = 0 } = {}) {
  const e = new THREE.Group(), alt = prat * 1.5 + 0.35, prof = 1.0;
  let sem = Math.abs(Math.round(x * 13 + z * 7)) + 1; const rnd = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
  const mad = new THREE.MeshPhysicalMaterial({ map: texMadeiraEstante(), roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4 });
  const madEsc = MAT("#5a3a22", 0.7), linha = "#2a1a10";
  const peca = (w, h, d, px, py, pz, m = mad, cont = true) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); k.position.set(px, py, pz); e.add(k); if (cont) contornoDe(k, linha, 1.015); return k; };
  peca(larg - 0.1, alt, 0.06, 0, alt / 2, -prof / 2 + 0.03, madEsc, false); // fundo escuro
  for (const sx of [-1, 1]) peca(0.14, alt + 0.1, prof, sx * (larg / 2 - 0.07), (alt + 0.1) / 2, 0);
  peca(larg + 0.3, 0.16, prof + 0.16, 0, alt + 0.15, 0.03); // cornija
  peca(larg + 0.1, 0.06, prof + 0.06, 0, alt + 0.26, 0.03);
  peca(larg - 0.1, 0.22, 0.06, 0, 0.11, prof / 2 - 0.05, madEsc, false); // rodapé recuado
  const cores = ["#b33a3a", "#d98b2b", "#2f7d4a", "#2b4c7e", "#6b4c9a", "#c9a23a", "#1f6f78", "#8a2f4f", "#e8e2d4"];
  const matLivro = cores.map((c) => MAT(c, 0.6)), ouro = MAT("#e0b23a", 0.35), branco = MAT("#f6f3ec", 0.5);
  const geoLivro = new THREE.BoxGeometry(1, 1, 1);
  for (let p = 0; p < prat; p++) {
    const y0 = 0.25 + p * 1.5;
    peca(larg - 0.24, 0.1, prof - 0.08, 0, y0, 0); // prateleira
    peca(larg - 0.24, 0.12, 0.05, 0, y0 - 0.01, prof / 2 - 0.06); // borda frontal
    const tipo = p % 3; let cx = -larg / 2 + 0.25; const fim = larg / 2 - 0.25;
    const livro = (w, h, d, m, incl = 0) => {
      const k = new THREE.Mesh(geoLivro, m); k.scale.set(w, h, d);
      const px = cx + w / 2 + (incl ? Math.sin(Math.abs(incl)) * h / 2 : 0);
      k.position.set(px, y0 + 0.05 + h / 2 * Math.cos(incl), 0.05); k.rotation.z = -incl; e.add(k);
      if (rnd() < 0.7) for (const fy of [0.3, -0.3]) { const f = new THREE.Mesh(geoLivro, ouro); f.scale.set(w * 1.02, 0.04, 0.02); f.position.set(0, fy * h, d / 2 + 0.005); f.scale.divide(k.scale); f.position.divide(k.scale); k.add(f); }
      cx += w + (incl ? h * Math.sin(Math.abs(incl)) : 0) + 0.015;
    };
    // apoio de livro no começo
    peca(0.05, 0.55, 0.45, cx + 0.03, y0 + 0.33, 0.05, MAT("#2f3440", 0.4), false); peca(0.3, 0.04, 0.45, cx + 0.15, y0 + 0.07, 0.05, MAT("#2f3440", 0.4), false); cx += 0.1;
    let extra = 0;
    while (cx < fim - 0.5) {
      if (tipo === 1 && extra === 0 && cx > -larg / 2 + 1.6) { // pastas com etiqueta
        for (let k = 0; k < 4 && cx < fim - 0.5; k++) { const m = matLivro[(p + k) % 4 + 1]; const w = 0.26; const pa = new THREE.Mesh(geoLivro, m); pa.scale.set(w, 1.15, 0.82); pa.position.set(cx + w / 2, y0 + 0.05 + 0.575, 0.06); e.add(pa);
          const et = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.01), branco); et.position.set(cx + w / 2, y0 + 0.78, 0.475); e.add(et);
          const fu = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 12), MAT("#1b1f27")); fu.rotation.x = Math.PI / 2; fu.position.set(cx + w / 2, y0 + 0.35, 0.475); e.add(fu); cx += w + 0.02; }
        extra = 1; continue;
      }
      if (extra === 0 && tipo !== 1 && rnd() < 0.08 && cx < fim - 1.2) { // espaço com objeto decorativo
        if (tipo === 0) { // vasinho
          const v = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.32, 16), MAT("#f2efe9", 0.4)); v.position.set(cx + 0.3, y0 + 0.21, 0.05); e.add(v); contornoDe(v, linha, 1.05);
          for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), MAT(["#3f8f4a", "#4fa358", "#2f7d3d"][k % 3], 0.7)); f.scale.set(1, 1.6, 0.7); f.position.set(cx + 0.3 + Math.sin(k * 1.1) * 0.12, y0 + 0.48 + (k % 2) * 0.1, 0.05 + Math.cos(k * 1.1) * 0.08); f.rotation.z = Math.sin(k * 1.1) * 0.6; e.add(f); }
        } else { // porta-retrato
          const q = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.05), MAT("#2f3440", 0.4)); q.position.set(cx + 0.3, y0 + 0.37, 0.1); q.rotation.x = -0.12; e.add(q);
          const ft = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.52), MAT("#9fc6e8", 0.5)); ft.position.z = 0.03; q.add(ft);
          const so = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), MAT("#f7d774")); so.position.set(0.08, 0.12, 0.035); q.add(so);
        }
        cx += 0.62; extra = 1; continue;
      }
      const h = 0.75 + rnd() * 0.45, w = 0.13 + rnd() * 0.14, d = 0.6 + rnd() * 0.2;
      const incl = rnd() < 0.05 ? 0.28 : 0;
      livro(w, h, d, matLivro[Math.floor(rnd() * cores.length)], incl);
    }
  }
  e.traverse((m) => { if (m.isMesh && m.material.side !== THREE.BackSide) { m.castShadow = true; m.receiveShadow = true; } });
  e.position.set(x, 0, z); e.rotation.y = ry; g.add(e);
}
function pendente(g, x, z, y = 9) { caixa(g, 0.04, 11 - y, 0.04, "#333", x, y + (11 - y) / 2, z); const l = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.6, 16, 1, true), MAT("#2f3440")); l.position.set(x, y, z); g.add(l); const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshBasicMaterial({ color: "#fff3c4" })); b.position.set(x, y - 0.25, z); g.add(b); }
// forro das salas: placa virada para baixo (some quando a câmera olha de cima), com quadriculado e luminárias
const TETOS = { academia: { h: 12, cor: "#eef0ea", estilo: "placas" }, galpao: { h: 14, cor: "#d4d8dd", estilo: "metal" }, palco: { h: 13.4, cor: "#2a2230", estilo: "escuro" }, sala_noel: { h: 11, cor: "#d6a066", estilo: "madeira" } };
function texForro(estilo, cor) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 512; const x = c.getContext("2d");
  x.fillStyle = cor; x.fillRect(0, 0, 512, 512);
  if (estilo === "madeira") { // forro de tábuas de madeira com vigas (cabana)
    for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? "#d6a066" : "#cc965c"; x.fillRect(0, i * 64, 512, 64); x.fillStyle = "rgba(90,50,20,.3)"; x.fillRect(0, i * 64 + 60, 512, 4); }
    x.fillStyle = "#9a6538"; x.fillRect(0, 0, 40, 512);
  } else if (estilo === "metal") { // telhado de galpão: chapas com nervuras e vigas
    for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? "rgba(0,0,0,.06)" : "rgba(255,255,255,.18)"; x.fillRect(i * 32, 0, 16, 512); }
    x.fillStyle = "#8d949c"; for (let j = 0; j < 4; j++) x.fillRect(0, j * 128 + 56, 512, 14);
    x.fillStyle = "#fff8de"; for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) x.fillRect(i * 256 + 88, j * 128 + 20, 80, 24);
  } else if (estilo === "escuro") {
    x.strokeStyle = "rgba(255,255,255,.06)"; x.lineWidth = 4; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(512, i * 64); x.stroke(); }
  } else { // forro de escritório: placas com junta e luminárias
    x.strokeStyle = "rgba(90,100,115,.28)"; x.lineWidth = 4;
    for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(512, i * 64); x.stroke(); }
    for (const [i, j] of [[1, 1], [5, 1], [3, 3], [1, 5], [5, 5], [3, 7], [7, 3]]) {
      x.fillStyle = "#c9ced6"; x.fillRect(i * 64 + 2, j * 64 + 2, 124, 60);
      const gr = x.createLinearGradient(0, j * 64 + 8, 0, j * 64 + 58); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.5, "#fffbe6"); gr.addColorStop(1, "#ffffff");
      x.fillStyle = gr; x.fillRect(i * 64 + 10, j * 64 + 10, 108, 44);
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t;
}
function forro(g, nome) {
  const cfg = TETOS[nome] || { h: 11, cor: "#f3f1ec", estilo: "placas" };
  const W = 42.4, Z0 = -11, Z1 = 40, D = Z1 - Z0;
  const t = texForro(cfg.estilo, cfg.cor); t.repeat.set(W / 12, D / 12);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshBasicMaterial({ map: t, side: THREE.FrontSide }));
  m.rotation.x = Math.PI / 2; m.position.set(0, cfg.h, (Z0 + Z1) / 2); m.userData.semSombra = true; g.add(m); // normal para baixo
  if (cfg.estilo !== "escuro") { // sanca (moldura) no encontro do forro com as paredes
    const s = new THREE.Mesh(new THREE.BoxGeometry(W, 0.45, 0.6), MAT(escurece(cfg.cor, 0.93))); s.position.set(0, cfg.h - 0.22, Z0 + 0.5); g.add(s);
    for (const sx of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, D), MAT(escurece(cfg.cor, 0.93))); l.position.set(sx * (W / 2 - 0.5), cfg.h - 0.22, (Z0 + Z1) / 2); g.add(l); }
  }
}
function interior(nome, montar, ceu = "#e9edf1") { return () => { const g = new THREE.Group(); montar(g); sombra(g); forro(g, nome); g.userData.ceu = ceu; return g; }; }

// torres de vidro (centro financeiro)
function texVidroTorre(cor) {
  const c = document.createElement("canvas"); c.width = 64; c.height = 64; const x = c.getContext("2d");
  const gr = x.createLinearGradient(0, 0, 64, 64); gr.addColorStop(0, cor); gr.addColorStop(1, escurece(cor, 0.8)); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  x.fillStyle = "rgba(255,255,255,.35)"; x.fillRect(0, 0, 64, 3); x.fillRect(0, 0, 3, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function torre(g, x, z, w, h, cor) {
  const t = texVidroTorre(cor); t.repeat.set(Math.round(w / 1.6), Math.round(h / 2.2));
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), new THREE.MeshStandardMaterial({ map: t, roughness: 0.15, metalness: 0.4 })); m.position.set(x, h / 2, z); g.add(m);
  caixa(g, w + 0.4, 0.6, w + 0.4, "#d9dde3", x, h + 0.3, z); caixa(g, w * 0.4, 2.2, w * 0.4, "#c4c9d0", x, h + 1.7, z);
}

registrarCenarios({
  sala_reuniao: interior("sala_reuniao", (g) => {
    piso(g, "madeira"); paredeComVista(g, { z: -11 }); paredeLateral(g, -21, "#e7eaee"); paredeLateral(g, 21, "#e7eaee");
    caixa(g, 18, 0.05, 12, "#b8c3cf", 0, 0.01, 0, 0.95); // tapete
    for (const x of [-12, 12]) planta(g, x * 1.25, -8.5, 1.2);
    for (const x of [-8, 0, 8]) pendente(g, x, -2, 8.6);
    placaTexto(g, ["RELATÓRIO", { t: "ANUAL", fs: 150, cor: "#2a9d4a" }], 4.2, 2.4, -14, 6.5, -10.7, { bg: "#ffffff", raio: 30 });
  }, "#d9ecf8"),
  centro_financeiro: () => {
    const g = new THREE.Group(); g.add(chaoGramado());
    const calc = new THREE.Mesh(new THREE.BoxGeometry(70, 0.16, 26), MAT("#e3dfd6")); calc.position.set(0, 0.03, -3); g.add(calc);
    const rua = new THREE.Mesh(new THREE.BoxGeometry(200, 0.1, 8), MAT("#545a64")); rua.position.set(0, 0.0, -20); g.add(rua);
    for (let x = -96; x <= 96; x += 5) caixa(g, 2.2, 0.12, 0.25, "#f4f1e8", x, 0.03, -20);
    const cores = ["#5d8fbf", "#7aa6c9", "#4f7fae", "#8fb8d6", "#6c97bd", "#3f6f9e"];
    let k = 0; for (let x = -70; x <= 70; x += 12) { torre(g, x + rnd(k) * 3, -34 - rnd(k + 1) * 8, 9, 30 + rnd(k + 2) * 40, cores[k % 6]); k++; }
    for (let x = -100; x <= 100; x += 15) { torre(g, x, -70, 12, 40 + rnd(k) * 50, cores[(k + 2) % 6]); k++; }
    [[-16, 4], [16, 4], [-24, -10], [24, -10], [-8, -12], [8, -12]].forEach(([x, z], i) => { const a = arvoreViva(1.2, i, i % 3 === 2 ? undefined : OUTONO); a.position.set(x, 0, z); g.add(a); });
    sombra(g); g.add(tufos({ x0: -45, x1: 45, z0: 10, z1: 34, densidade: 18 }));
    [[-40, 70, -170], [30, 76, -190], [90, 66, -160]].forEach(([x, y, z], i) => { const n = nuvem(8, i); n.position.set(x, y, z); g.add(n); });
    g.userData.ceu = ["#4d9fe0", "#d5ecf8"]; return g;
  },
  galpao: interior("galpao", (g) => {
    piso(g, "concreto"); caixa(g, 44, 14, 0.4, "#c9cdd2", 0, 7, -11); paredeLateral(g, -21, "#bfc4ca", { h: 14 }); paredeLateral(g, 21, "#bfc4ca", { h: 14 });
    for (let i = 0; i < 6; i++) caixa(g, 4.4, 1.6, 0.2, "#d8ecf7", -15 + i * 6, 11.5, -10.75, 0.2); // janelas altas
    caixa(g, 8, 7, 0.25, "#8d949c", 13, 3.5, -10.7); for (let i = 0; i < 12; i++) caixa(g, 8, 0.06, 0.3, "#767d86", 13, 0.4 + i * 0.58, -10.55); // porta de enrolar
    const pal = ["#c9955a", "#b98448", "#d8a868"];
    for (const [x, z] of [[-14, -7], [-9.5, -7], [9, 5], [14, -2]]) { // estantes de estoque com caixas
      const e = new THREE.Group(); for (let n = 0; n < 3; n++) { caixa(e, 4, 0.12, 1.6, "#e07b2a", 0, 0.2 + n * 2.1, 0); for (let b = 0; b < 3; b++) caixa(e, 1.1, 1.1, 1.2, pal[(b + n) % 3], -1.3 + b * 1.3, 0.85 + n * 2.1, 0, 0.9); }
      for (const sx of [-2, 2]) for (const sz of [-0.75, 0.75]) caixa(e, 0.12, 6.4, 0.12, "#2f5f9a", sx, 3.2, sz);
      e.position.set(x, 0, z); g.add(e);
    }
    for (const [x, z] of [[-15, 4], [-12.5, 4.3]]) { caixa(g, 2, 0.3, 2, "#b0844f", x, 0.15, z); caixa(g, 1.6, 1.4, 1.6, pal[0], x, 1.0, z); }
  }, "#dfe3e7"),
  recepcao: interior("recepcao", (g) => {
    piso(g, "porcelanato"); caixa(g, 44, 11, 0.4, "#f1ede6", 0, 5.5, -11); paredeLateral(g, -21, "#ece6dc"); paredeLateral(g, 21, "#ece6dc");
    caixa(g, 44, 1.2, 0.45, "#2f5f9a", 0, 3.0, -10.8); // faixa azul na parede
    placaTexto(g, ["SENHA", { t: "042", fs: 260, cor: "#d9342b" }], 4, 2.6, -12, 7.2, -10.7, { bg: "#1f2b42", fg: "#ffffff", raio: 30 });
    const rel = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.15, 32), MAT("#ffffff")); rel.rotation.x = Math.PI / 2; rel.position.set(12, 7.4, -10.7); g.add(rel);
    caixa(g, 0.08, 0.75, 0.05, "#222", 12, 7.6, -10.55); caixa(g, 0.5, 0.08, 0.05, "#222", 12.2, 7.4, -10.55);
    for (let i = 0; i < 5; i++) cadeira(g, -14 + i * 1.3, 6.5, Math.PI, "#2f5f9a");
    for (let i = 0; i < 4; i++) cadeira(g, 10 + i * 1.3, 6.5, Math.PI, "#2f5f9a");
    planta(g, -18, -8.5, 1.2); planta(g, 18, -8.5, 1.2);
    caixa(g, 0.9, 2.4, 0.9, "#e9eef2", 16.5, 1.2, 0); const ag = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.1, 16), MAT("#9fd0f0", 0.2)); ag.position.set(16.5, 2.95, 0); g.add(ag);
  }, "#ece6dc"),
  arquivo: interior("arquivo", (g) => {
    piso(g, "madeira"); caixa(g, 44, 11, 0.4, "#eef1f4", 0, 5.5, -11); paredeLateral(g, -21, "#e6eaee"); paredeLateral(g, 21, "#e6eaee");
    for (const x of [-15, -8, 8, 15]) estantePastas(g, x, -10, { larg: 6, prat: 4 });
    estantePastas(g, -19.5, 0, { larg: 6, prat: 3, ry: Math.PI / 2 }); estantePastas(g, 19.5, 0, { larg: 6, prat: 3, ry: -Math.PI / 2 });
    for (const x of [-6, 6]) pendente(g, x, -1, 8.4);
    planta(g, -1.2, -9.5, 1.1);
  }, "#e6eaee"),
  escritorio_ph: interior("escritorio_ph", (g) => {
    piso(g, "porcelanato"); paredeComVista(g, { z: -11, cor: "#1f2b42" }); paredeLateral(g, -21, "#e9ecef"); paredeLateral(g, 21, "#e9ecef");
    placaTexto(g, ["PHCONT"], 6, 1.6, 0, 9.75, -10.7, { bg: "#e0b23a", fg: "#1f2b42", raio: 20 });
    for (const [x, z] of [[-14, -4], [14, -4]]) { mesa(g, x, z, 4.5, 2.2); cadeira(g, x, z + 1.7, Math.PI); caixa(g, 1.6, 1.0, 0.1, "#1f2b42", x, 2.1, z - 0.5); }
    planta(g, -18.5, 6, 1.2); planta(g, 18.5, 6, 1.2);
    for (const x of [-10, 0, 10]) pendente(g, x, -3, 8.6);
  }, "#d9ecf8"),
  palco: interior("palco", (g) => {
    piso(g, "palco"); caixa(g, 30, 1.0, 12, "#2a2f3a", 0, 0.5, -7, 0.6); caixa(g, 30.4, 0.15, 12.4, "#e0b23a", 0, 1.05, -7);
    const cort = MAT("#7a1f2b", 0.9); for (let i = 0; i < 22; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 13, 10), cort); c.position.set(-21 + i * 2, 6.5, -13); g.add(c); }
    caixa(g, 44, 1.6, 0.6, "#e0b23a", 0, 12.6, -12.3); // bambolina dourada
    for (const x of [-10, -3.5, 3.5, 10]) { // holofotes com cone de luz
      const cone = new THREE.Mesh(new THREE.ConeGeometry(3.2, 12, 24, 1, true), new THREE.MeshBasicMaterial({ color: "#fff2c0", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }));
      cone.position.set(x, 6.5, -3); g.add(cone); caixa(g, 0.8, 0.8, 0.8, "#222", x, 12.6, -3);
    }
    for (let i = 0; i < 40; i++) { // confete
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.04, 0.15), new THREE.MeshBasicMaterial({ color: ["#e0b23a", "#ffffff", "#2a9d4a", "#3f7fc4", "#d9342b"][i % 5] }));
      c.position.set((rnd(i) - 0.5) * 30, 1.2 + rnd(i + 1) * 9, -6 + rnd(i + 2) * 12); c.rotation.set(rnd(i + 3) * 6, rnd(i + 4) * 6, 0); g.add(c);
    }
  }, "#1b1f2a"),
});

// ---------------------------------------------------------------- casinhas e sede com estrutura de verdade
// mesma escala do "predio" antigo (o roteiro usa escala 1.6–2.2), mas com telhado de duas águas proporcional
// (inclinação ~30°, beiral, telhas, cumeeira e testeira), rodapé, cunhais, janelas com moldura/peitoril, porta com batente.
let _texTelha = null;
function texTelha() {
  if (_texTelha) return _texTelha;
  const c = document.createElement("canvas"); c.width = 128; c.height = 64; const x = c.getContext("2d");
  x.fillStyle = "#ffffff"; x.fillRect(0, 0, 128, 64);
  for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) {
    const cx = k * 32 + (r ? 16 : 0), cy = r * 32;
    const gr = x.createLinearGradient(0, cy, 0, cy + 32); gr.addColorStop(0, "rgba(0,0,0,.0)"); gr.addColorStop(1, "rgba(0,0,0,.28)");
    x.fillStyle = gr; x.beginPath(); x.ellipse(cx, cy + 16, 15, 17, 0, 0, Math.PI * 2); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; _texTelha = t; return t;
}
function janelaCasa(g, x, y, z, w = 0.85, h = 0.95, cor = "#ffffff") {
  const f = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.08), MAT(cor, 0.6)); f.position.set(x, y, z); g.add(f);
  const v = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), new THREE.MeshStandardMaterial({ color: "#6f9fcb", roughness: 0.12, metalness: 0.3 })); v.position.set(x, y, z + 0.03); g.add(v);
  const m1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, 0.05), MAT(cor)); m1.position.set(x, y, z + 0.07); g.add(m1);
  const m2 = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.05), MAT(cor)); m2.position.set(x, y + h * 0.12, z + 0.07); g.add(m2);
  const p = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.08, 0.2), MAT("#e8e2d6")); p.position.set(x, y - h / 2 - 0.1, z + 0.08); g.add(p);
}
function casa({ nome = "SUA EMPRESA", cor = "#e08a2e", telhado = "#b8601f", larg = 4.6, alt = 3.2, prof = 3.4, colunas = false, bandeira = null, chamine = false } = {}) {
  const g = new THREE.Group(), fz = prof / 2;
  const claro = "#f6f1e7";
  caixa(g, larg + 0.16, 0.32, prof + 0.16, escurece(cor, 0.6), 0, 0.16, 0); // rodapé
  caixa(g, larg, alt - 0.32, prof, cor, 0, 0.32 + (alt - 0.32) / 2, 0, 0.92);
  for (const sx of [-1, 1]) caixa(g, 0.2, alt - 0.32, 0.2, claro, sx * (larg / 2 - 0.02), 0.32 + (alt - 0.32) / 2, fz - 0.02); // cunhais
  caixa(g, larg + 0.24, 0.16, prof + 0.24, claro, 0, alt, 0); // cinta
  // telhado de duas águas (cumeeira ao longo da profundidade? não: ao longo da largura, empena dos lados)
  const beiral = 0.32, meia = prof / 2 + beiral, sobe = Math.tan(THREE.MathUtils.degToRad(28)) * meia;
  const comp = Math.hypot(meia, sobe), ang = Math.atan2(sobe, meia);
  const tt = texTelha().clone(); tt.needsUpdate = true; tt.repeat.set((larg + 0.7) / 0.5, comp / 0.42);
  const telhaM = new THREE.MeshStandardMaterial({ color: telhado, map: tt, roughness: 0.8 });
  for (const s of [-1, 1]) {
    const agua = new THREE.Mesh(new THREE.BoxGeometry(larg + 0.7, 0.14, comp), [MAT(escurece(telhado, 0.7)), MAT(escurece(telhado, 0.7)), telhaM, MAT(escurece(telhado, 0.6)), MAT(escurece(telhado, 0.7)), MAT(escurece(telhado, 0.7))]);
    agua.position.set(0, alt + 0.08 + sobe / 2, s * meia / 2); agua.rotation.x = s * ang; g.add(agua);
    const testeira = new THREE.Mesh(new THREE.BoxGeometry(larg + 0.72, 0.16, 0.06), MAT(claro)); testeira.position.set(0, alt + 0.02, s * (meia + 0.02)); g.add(testeira);
  }
  const cum = new THREE.Mesh(new THREE.BoxGeometry(larg + 0.75, 0.16, 0.3), MAT(escurece(telhado, 0.75))); cum.position.y = alt + 0.12 + sobe; g.add(cum);
  // empenas (triângulos nas laterais)
  const tri = new THREE.Shape(); tri.moveTo(-prof / 2, 0); tri.lineTo(prof / 2, 0); tri.lineTo(0, sobe * (prof / 2) / meia); tri.closePath();
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.1, bevelEnabled: false }), MAT(cor, 0.92)); e.rotation.y = Math.PI / 2; e.position.set(s * (larg / 2) - (s > 0 ? 0.1 : 0), alt + 0.08, 0); g.add(e); }
  if (chamine) caixa(g, 0.45, 1.2, 0.45, "#a86a4a", larg * 0.3, alt + sobe * 0.7 + 0.3, -prof * 0.15);
  // porta com batente, maçaneta e degrau
  caixa(g, 1.06, 1.62, 0.08, claro, 0, 0.32 + 0.8, fz + 0.03);
  caixa(g, 0.86, 1.5, 0.08, "#6b4430", 0, 0.32 + 0.75, fz + 0.07, 0.7);
  for (let k = 0; k < 2; k++) caixa(g, 0.62, 0.5, 0.03, "#7d5139", 0, 0.62 + k * 0.62, fz + 0.12, 0.7);
  const mac = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), MAT("#d9b85a", 0.3)); mac.position.set(0.3, 1.05, fz + 0.14); g.add(mac);
  caixa(g, 1.4, 0.14, 0.5, "#d9d3c7", 0, 0.07, fz + 0.3);
  // janelas dos lados da porta
  for (const sx of [-1, 1]) janelaCasa(g, sx * larg * 0.31, 1.45, fz + 0.03, larg * 0.2, 0.95);
  // letreiro
  if (nome) {
    const duas = Array.isArray(nome) && nome.length > 1, ph = duas ? 0.8 : 0.55, pw = larg * 0.78;
    // com pórtico, a placa vai na frente da viga de cima (entablamento), logo abaixo do frontão, sempre à vista
    const py = colunas ? alt - 0.16 : alt - 0.42, pzp = colunas ? fz + 1.72 : fz + 0.06;
    caixa(g, pw + 0.12, ph + 0.12, 0.1, "#2f3440", 0, py, pzp);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: texturaTexto(nome, { w: 1024, h: Math.round(1024 * ph / pw), fs: duas ? 110 : 130 }) }));
    p.position.set(0, py, pzp + 0.06); g.add(p);
  }
  if (colunas) { // pórtico com frontão, colunas com base e capitel, escadaria
    const pz = fz + 0.8;
    caixa(g, larg + 0.6, 0.18, 1.9, "#ece7dc", 0, 0.09, fz + 0.6); caixa(g, larg + 1.0, 0.18, 2.3, "#e2dccf", 0, -0.0, fz + 0.75);
    for (let i = 0; i < 4; i++) {
      const x = -larg * 0.39 + i * larg * 0.26;
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, alt - 0.6, 16), MAT("#f4f0e7")); c.position.set(x, 0.18 + (alt - 0.6) / 2, pz); g.add(c);
      caixa(g, 0.42, 0.14, 0.42, "#e9e3d6", x, 0.25, pz); caixa(g, 0.42, 0.14, 0.42, "#e9e3d6", x, alt - 0.35, pz);
    }
    caixa(g, larg + 0.4, 0.78, 1.9, claro, 0, alt - 0.16, fz + 0.75); // entablamento alto, com espaço para a placa
    const fr = new THREE.Shape(); fr.moveTo(-(larg + 0.4) / 2, 0); fr.lineTo((larg + 0.4) / 2, 0); fr.lineTo(0, 0.75); fr.closePath();
    const fron = new THREE.Mesh(new THREE.ExtrudeGeometry(fr, { depth: 0.3, bevelEnabled: false }), MAT(claro)); fron.position.set(0, alt + 0.23, fz + 1.4); g.add(fron);
  }
  if (bandeira) {
    const mastro = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), MAT("#8a8f96")); mastro.position.set(larg * 0.42, alt + sobe + 0.9, 0); g.add(mastro);
    const tex = bandeira === "brasil" ? (() => { const c = document.createElement("canvas"); c.width = 210; c.height = 140; const x = c.getContext("2d");
      x.fillStyle = "#1f9a48"; x.fillRect(0, 0, 210, 140); x.fillStyle = "#f6d02a"; x.beginPath(); x.moveTo(105, 14); x.lineTo(194, 70); x.lineTo(105, 126); x.lineTo(16, 70); x.fill();
      x.fillStyle = "#24408e"; x.beginPath(); x.arc(105, 70, 30, 0, 7); x.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() : null;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.52, 0.03), tex ? new THREE.MeshBasicMaterial({ map: tex }) : MAT(bandeira)); b.position.set(larg * 0.42 + 0.42, alt + sobe + 1.7, 0); g.add(b);
  }
  return sombra(g);
}
// sede de vidro: fachada-cortina com montantes, lajes aparentes, marquise na entrada e letreiro dourado
function sedeVidro({ nome = "PHCONT", cor = "#1f2b42", larg = 6, alt = 6.4, prof = 3.4, andares = 3, moldura = "#c9a13a", placa = "#e8c04a", tinta = "#1f2b42" } = {}) {
  const g = new THREE.Group(), fz = prof / 2;
  caixa(g, larg, alt, prof, cor, 0, alt / 2, 0, 0.6);
  const vidroM = new THREE.MeshStandardMaterial({ color: "#7fb2dc", roughness: 0.08, metalness: 0.45 });
  const terreo = 1.9, hA = (alt - terreo) / andares;
  for (let a = 0; a < andares; a++) {
    const y0 = terreo + a * hA;
    const v = new THREE.Mesh(new THREE.BoxGeometry(larg - 0.5, hA - 0.3, 0.06), vidroM); v.position.set(0, y0 + hA / 2, fz + 0.03); g.add(v);
    caixa(g, larg + 0.06, 0.18, prof + 0.06, "#e9ecf0", 0, y0, 0, 0.5); // laje
    for (let k = 0; k <= 5; k++) caixa(g, 0.07, hA - 0.3, 0.08, "#2b3a55", -(larg - 0.5) / 2 + k * (larg - 0.5) / 5, y0 + hA / 2, fz + 0.08, 0.4);
  }
  // lateral também envidraçada
  for (const s of [-1, 1]) { const v = new THREE.Mesh(new THREE.BoxGeometry(0.06, alt - terreo - 0.3, prof - 0.5), vidroM); v.position.set(s * (larg / 2 + 0.03), terreo + (alt - terreo) / 2, 0); g.add(v); }
  // térreo: portas de vidro e marquise
  const lob = new THREE.Mesh(new THREE.BoxGeometry(larg * 0.5, 1.6, 0.06), vidroM); lob.position.set(0, 0.8, fz + 0.03); g.add(lob);
  caixa(g, 0.06, 1.6, 0.08, "#c9ccd2", 0, 0.8, fz + 0.07);
  caixa(g, larg * 0.7, 0.12, 1.0, "#e9ecf0", 0, 1.85, fz + 0.5, 0.4);
  caixa(g, larg + 0.3, 0.3, prof + 0.3, "#e9ecf0", 0, alt + 0.15, 0, 0.4); // platibanda
  // letreiro dourado com fundo
  const pw = larg * 0.82, ph = 0.9;
  caixa(g, pw + 0.15, ph + 0.15, 0.18, moldura, 0, alt + 0.85, fz - 0.2, 0.35);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: texturaTexto(nome, { w: 1024, h: Math.round(1024 * ph / pw), fs: 150, bg: placa, fg: tinta }) }));
  p.position.set(0, alt + 0.85, fz - 0.1); g.add(p);
  return sombra(g);
}
registrarObjetos({ casa: (p) => casa(p), sede_vidro: (p) => sedeVidro(p) });

// ---------------------------------------------------------------- gráfico elaborado
// painel com base, eixos e grade; barras arredondadas com contorno escuro, degradê e sombra; valores em cima;
// linha de tendência com pontos e seta. Animação: as barras crescem uma a uma ("barras") e depois a linha aparece.
function contornoDe(mesh, cor = "#16213a", esp = 1.06) {
  const c = new THREE.Mesh(mesh.geometry, new THREE.MeshBasicMaterial({ color: cor, side: THREE.BackSide }));
  c.scale.setScalar(esp); mesh.add(c); return c;
}
function barraArred(w, h, d, r) {
  const sh = new THREE.Shape(); const x = -w / 2, y = 0;
  sh.moveTo(x, y); sh.lineTo(x + w, y); sh.lineTo(x + w, y + h - r); sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h); sh.lineTo(x + r, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - r); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3, curveSegments: 8 });
  geo.translate(0, 0, -d / 2); return geo;
}
function sombraSuave(w, d, op = 0.35) {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d");
  const gr = x.createRadialGradient(64, 64, 8, 64, 64, 64); gr.addColorStop(0, `rgba(0,0,0,${op})`); gr.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.02; return m;
}
function graficoPro({ valores = [0.35, 0.6, 0.85, 1.1], titulo = "FATURAMENTO", rotulos = null, cores = ["#2b4c7e", "#2f5f9a", "#3a74b8", "#e0b23a"], altura = 3.6 } = {}) {
  const g = new THREE.Group(), n = valores.length, passo = 1.15, larg = n * passo + 1.0;
  g.add(sombraSuave(larg + 2.4, 3.6, 0.38));
  // base (pedestal) com contorno
  const base = new THREE.Mesh(new THREE.BoxGeometry(larg, 0.28, 1.9), MAT("#f4f1ea", 0.5)); base.position.y = 0.14; g.add(base); contornoDe(base, "#16213a", 1.03);
  // painel de fundo com grade e eixos
  const painelH = altura + 1.1;
  const painel = new THREE.Mesh(new THREE.BoxGeometry(larg, painelH, 0.14), MAT("#ffffff", 0.45)); painel.position.set(0, 0.28 + painelH / 2, -0.75); g.add(painel); contornoDe(painel, "#16213a", 1.02);
  for (let k = 1; k <= 4; k++) { const l = new THREE.Mesh(new THREE.BoxGeometry(larg - 0.5, 0.025, 0.02), MAT("#d5dbe4")); l.position.set(0, 0.28 + 0.2 + (altura * k) / 4, -0.67); g.add(l); }
  const ex = new THREE.Mesh(new THREE.BoxGeometry(larg - 0.4, 0.07, 0.05), MAT("#16213a")); ex.position.set(0, 0.5, -0.66); g.add(ex);
  const ey = new THREE.Mesh(new THREE.BoxGeometry(0.07, altura + 0.3, 0.05), MAT("#16213a")); ey.position.set(-larg / 2 + 0.25, 0.5 + (altura + 0.3) / 2, -0.66); g.add(ey);
  if (titulo) { const t = new THREE.Mesh(new THREE.PlaneGeometry(larg * 0.8, 0.5), new THREE.MeshBasicMaterial({ map: texturaTexto(titulo, { w: 1024, h: 200, fs: 120, bg: null, fg: "#16213a" }), transparent: true })); t.position.set(0, 0.28 + painelH - 0.38, -0.67); g.add(t); }
  const barras = [], topos = [];
  valores.forEach((v, i) => {
    const h = Math.max(0.2, v * altura * 0.85), x = -((n - 1) * passo) / 2 + i * passo;
    const cor = cores[i % cores.length];
    const piv = new THREE.Group(); piv.position.set(x, 0.3, 0); g.add(piv);
    const b = new THREE.Mesh(barraArred(0.78, h, 0.78, 0.16), new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.35, clearcoat: 0.4, clearcoatRoughness: 0.3 }));
    piv.add(b); contornoDe(b, "#0f1830", 1.045);
    const brilho = new THREE.Mesh(new THREE.BoxGeometry(0.1, h * 0.8, 0.02), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.35 })); brilho.position.set(-0.22, h * 0.45, 0.43); piv.add(brilho);
    const rot = rotulos ? rotulos[i] : null;
    if (rot) { const tl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.3), new THREE.MeshBasicMaterial({ map: texturaTexto(rot, { w: 512, h: 170, fs: 110, bg: null, fg: "#16213a" }), transparent: true })); tl.position.set(x, 0.12, 0.97); tl.rotation.x = -0.6; g.add(tl); }
    barras.push(piv); topos.push(new THREE.Vector3(x, 0.3 + h + 0.35, 0.45));
  });
  // linha de tendência (tubo) com pontos e seta no fim
  const linha = new THREE.Group(); g.add(linha);
  const curva = new THREE.CatmullRomCurve3(topos.map((p) => p.clone()));
  const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 48, 0.06, 8, false), MAT("#d9342b", 0.4)); linha.add(tubo);
  for (const p of topos) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), MAT("#ffffff", 0.3)); d.position.copy(p); linha.add(d); contornoDe(d, "#d9342b", 1.35); }
  const ult = topos[topos.length - 1], pen = topos[topos.length - 2] || ult.clone().sub(new THREE.Vector3(1, 0.3, 0));
  const dir = ult.clone().sub(pen).normalize();
  const seta = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 16), MAT("#d9342b", 0.4)); seta.position.copy(ult).add(dir.clone().multiplyScalar(0.35));
  seta.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); linha.add(seta);
  g.userData.barras = barras; g.userData.linha = linha;
  g.traverse((m) => { if (m.isMesh && m.material.side !== THREE.BackSide && !m.material.transparent) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
registrarObjetos({ grafico_pro: (p) => graficoPro(p) });

// ---------------------------------------------------------------- quadro branco elaborado
// cavalete com rodinhas, moldura de alumínio contornada, bandeja com canetas e apagador; no quadro, título,
// lista com ✓ verdes, gráfico de pizza, post-its e ímãs (tudo desenhado em canvas, nítido)
function telaQuadro({ titulo = "TUDO ORGANIZADO", itens = ["Notas fiscais", "Impostos em dia", "Folha de pagamento", "Relatórios"], cor = "#2a9d4a" }) {
  const W = 1600, H = 1000, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  const fonte = (p, s) => `${p} ${s}px Poppins, "Arial Black", Arial, sans-serif`;
  const fundo = x.createLinearGradient(0, 0, W, H); fundo.addColorStop(0, "#ffffff"); fundo.addColorStop(1, "#eef2f6"); x.fillStyle = fundo; x.fillRect(0, 0, W, H);
  x.fillStyle = "rgba(255,255,255,0.7)"; x.beginPath(); x.moveTo(W * 0.55, 0); x.lineTo(W * 0.75, 0); x.lineTo(W * 0.45, H); x.lineTo(W * 0.25, H); x.fill(); // reflexo
  x.fillStyle = "#1f2b42"; x.textAlign = "left"; x.textBaseline = "middle"; x.font = fonte(900, 108); x.fillText(titulo, 70, 120);
  x.strokeStyle = cor; x.lineWidth = 12; x.lineCap = "round"; x.beginPath(); x.moveTo(72, 192); x.quadraticCurveTo(500, 178, 960, 196); x.stroke(); // sublinhado de caneta
  itens.forEach((t, i) => {
    const y = 300 + i * 150;
    x.lineWidth = 8; x.strokeStyle = "#1f2b42"; x.fillStyle = "#ffffff"; x.beginPath(); x.roundRect(80, y - 45, 90, 90, 16); x.fill(); x.stroke();
    x.strokeStyle = cor; x.lineWidth = 18; x.beginPath(); x.moveTo(98, y); x.lineTo(124, y + 28); x.lineTo(178, y - 44); x.stroke();
    x.fillStyle = "#1f2b42"; x.font = fonte(700, 66); x.fillText(t, 210, y + 4);
  });
  // pizza
  const cx = 1250, cy = 470, r = 190, fatias = [[0.45, "#2b4c7e"], [0.3, "#3a74b8"], [0.25, "#e0b23a"]]; let a = -Math.PI / 2;
  x.fillStyle = "rgba(0,0,0,0.12)"; x.beginPath(); x.arc(cx + 10, cy + 14, r, 0, 7); x.fill();
  for (const [p, cc] of fatias) { x.fillStyle = cc; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r, a, a + p * Math.PI * 2); x.closePath(); x.fill(); x.lineWidth = 8; x.strokeStyle = "#ffffff"; x.stroke(); a += p * Math.PI * 2; }
  x.lineWidth = 8; x.strokeStyle = "#1f2b42"; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke();
  // post-its com ímã
  const post = (px, py, rot, cc, txt) => { x.save(); x.translate(px, py); x.rotate(rot); x.fillStyle = "rgba(0,0,0,0.15)"; x.fillRect(-92, -82, 190, 180); x.fillStyle = cc; x.fillRect(-100, -92, 190, 180);
    x.fillStyle = "#1f2b42"; x.textAlign = "center"; x.font = fonte(800, 44); x.fillText(txt, -5, 0); x.fillStyle = "#d9342b"; x.beginPath(); x.arc(-5, -78, 18, 0, 7); x.fill(); x.restore(); };
  post(1120, 840, -0.06, "#ffe27a", "EM DIA"); post(1380, 830, 0.07, "#9fe3b0", "100%");
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function quadroPro(p = {}) {
  const g = new THREE.Group(), bw = 4.6, bh = 2.9, cy = 3.25;
  g.add(sombraSuave(5.6, 2.6, 0.35));
  const alu = new THREE.MeshPhysicalMaterial({ color: "#c9ced6", metalness: 0.7, roughness: 0.3, clearcoat: 0.3 });
  const escuro = MAT("#2a3242", 0.5);
  // moldura lisa de cantos arredondados (uma peça só, sem pontas), com contorno
  const rr = (sh, w, h, r) => { const x = -w / 2, y = -h / 2; sh.moveTo(x + r, y); sh.lineTo(x + w - r, y); sh.quadraticCurveTo(x + w, y, x + w, y + r); sh.lineTo(x + w, y + h - r); sh.quadraticCurveTo(x + w, y + h, x + w - r, y + h); sh.lineTo(x + r, y + h); sh.quadraticCurveTo(x, y + h, x, y + h - r); sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y); return sh; };
  const fora = rr(new THREE.Shape(), bw + 0.3, bh + 0.3, 0.16); fora.holes.push(rr(new THREE.Path(), bw - 0.02, bh - 0.02, 0.06));
  const molG = new THREE.ExtrudeGeometry(fora, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 10 });
  const mol = new THREE.Mesh(molG, alu); mol.position.set(0, cy, -0.02); g.add(mol);
  const molC = new THREE.Mesh(new THREE.ExtrudeGeometry(rr(new THREE.Shape(), bw + 0.42, bh + 0.42, 0.22), { depth: 0.05, bevelEnabled: false, curveSegments: 10 }), MAT("#16213a", 0.6)); molC.position.set(0, cy, -0.04); g.add(molC);
  const fundo = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.1, bh + 0.1, 0.08), MAT("#dfe3e8", 0.5)); fundo.position.set(0, cy, -0.03); g.add(fundo);
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), new THREE.MeshPhysicalMaterial({ map: telaQuadro(p), roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.15 }));
  tela.position.set(0, cy, 0.02); g.add(tela);
  // bandeja com canetas e apagador
  const band = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.7, 0.07, 0.3), alu); band.position.set(0, cy - bh / 2 - 0.18, 0.15); g.add(band); contornoDe(band, "#16213a", 1.04);
  const aba = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.7, 0.1, 0.04), alu); aba.position.set(0, cy - bh / 2 - 0.12, 0.3); g.add(aba);
  ["#2a9d4a", "#d9342b", "#2b4c7e"].forEach((cc, i) => {
    const cn = new THREE.Group(); cn.position.set(-1.1 + i * 0.32, cy - bh / 2 - 0.08, 0.15); cn.rotation.z = Math.PI / 2; g.add(cn);
    const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.42, 12), MAT("#f4f4f4", 0.4)); cn.add(corpo);
    const tampa = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.13, 12), MAT(cc, 0.4)); tampa.position.y = 0.24; cn.add(tampa);
  });
  const ap = new THREE.Group(); ap.position.set(0.9, cy - bh / 2 - 0.06, 0.15); g.add(ap);
  const apC = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.2), MAT("#2b4c7e", 0.5)); ap.add(apC); contornoDe(apC, "#16213a", 1.06);
  const feltro = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.2), MAT("#5b5f66", 0.9)); feltro.position.y = -0.08; ap.add(feltro);
  // cavalete: pés em A, travessa, rodinhas
  for (const sx of [-1, 1]) {
    const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, cy + 0.2, 12), alu); pe.position.set(sx * (bw / 2 - 0.35), 0.2 + (cy + 0.2) / 2, -0.12); g.add(pe); const peC = contornoDe(pe, "#16213a", 1); peC.scale.set(1.3, 1, 1.3);
    for (const sz of [-0.16, 0.16]) { const rd = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 20), MAT("#1b1f27", 0.6)); rd.rotation.z = Math.PI / 2; rd.position.set(sx * (bw / 2 - 0.35), 0.12, -0.12 + sz); g.add(rd); }
  }
  const trav = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, bw - 0.7, 12), alu); trav.rotation.z = Math.PI / 2; trav.position.set(0, 0.9, -0.12); g.add(trav);
  g.traverse((m) => { if (m.isMesh && m.material.side !== THREE.BackSide && !m.material.transparent) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
registrarObjetos({ quadro_pro: (p) => quadroPro(p) });

// ---------------------------------------------------------------- mesa de atendimento elaborada
// tampo de madeira com borda arredondada e contorno, painel frontal com faixa colorida e rodapé, pés metálicos,
// monitor com moldura fina e base, teclado, mouse, papéis, porta-canetas, plaquinha com nome e vasinho
function mesaAtendimento({ cor = "#3f7fc4", tela = "ATENDIMENTO", larg = 3.6, placa = "ATENDIMENTO" } = {}) {
  const g = new THREE.Group(), prof = 1.4, alt = 1.95, linha = "#1b2233";
  g.add(sombraSuave(larg + 1.6, prof + 1.4, 0.32));
  const mad = new THREE.MeshPhysicalMaterial({ map: texMadeiraEstante(), roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.25 });
  const branco = MAT("#f4f2ee", 0.5), metal = new THREE.MeshPhysicalMaterial({ color: "#b9bfc8", metalness: 0.8, roughness: 0.3 });
  const p = (geo, m, x, y, z, cont = true) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); g.add(k); if (cont) contornoDe(k, linha, 1.02); return k; };
  // tampo arredondado
  const sh = new THREE.Shape(); const w2 = larg / 2, d2 = prof / 2, r = 0.18;
  sh.moveTo(-w2 + r, -d2); sh.lineTo(w2 - r, -d2); sh.quadraticCurveTo(w2, -d2, w2, -d2 + r); sh.lineTo(w2, d2 - r); sh.quadraticCurveTo(w2, d2, w2 - r, d2); sh.lineTo(-w2 + r, d2); sh.quadraticCurveTo(-w2, d2, -w2, d2 - r); sh.lineTo(-w2, -d2 + r); sh.quadraticCurveTo(-w2, -d2, -w2 + r, -d2);
  const tg = new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 8 }); tg.rotateX(-Math.PI / 2);
  p(tg, mad, 0, alt, 0);
  // painel frontal (balcão) com faixa colorida e rodapé
  p(new THREE.BoxGeometry(larg - 0.2, alt - 0.25, 0.12), branco, 0, (alt - 0.25) / 2 + 0.12, prof / 2 - 0.16);
  p(new THREE.BoxGeometry(larg - 0.18, 0.22, 0.14), MAT(cor, 0.4), 0, alt - 0.45, prof / 2 - 0.15, false);
  p(new THREE.BoxGeometry(larg - 0.16, 0.14, 0.16), MAT("#2a2f3a", 0.6), 0, 0.07, prof / 2 - 0.15, false);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.36), new THREE.MeshStandardMaterial({ map: texturaTexto(placa, { w: 1024, h: 230, fs: 130, bg: null, fg: "#ffffff" }), transparent: true }));
  pl.position.set(0, alt - 0.45, prof / 2 - 0.075); g.add(pl);
  for (const sx of [-1, 1]) { p(new THREE.BoxGeometry(0.1, alt - 0.1, prof - 0.4), metal, sx * (w2 - 0.12), (alt - 0.1) / 2, -0.15); }
  // monitor
  const mon = new THREE.Group(); mon.position.set(-0.3, alt + 0.06, -0.25); mon.rotation.y = 0.35; g.add(mon);
  const bs = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.05, 24), MAT("#2a2f3a", 0.4)); mon.add(bs);
  const haste = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.06), MAT("#2a2f3a", 0.4)); haste.position.y = 0.27; mon.add(haste);
  const caixaM = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.82, 0.07), MAT("#1b1e26", 0.3)); caixaM.position.y = 0.82; mon.add(caixaM); contornoDe(caixaM, "#0d0f14", 1.03);
  const tl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.72), new THREE.MeshBasicMaterial({ map: texturaTexto([tela, { t: "▬▬▬▬▬", fs: 70, cor: "#9fb3d6" }, { t: "▬▬▬▬", fs: 70, cor: "#9fb3d6" }], { w: 1024, h: 614, bg: "#eef3fb", fg: "#2b5c93", fs: 110 }) }));
  tl.position.set(0, 0.82, 0.04); mon.add(tl);
  // teclado e mouse
  const tec = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.3), MAT("#e9ebef", 0.5)); tec.position.set(-0.2, alt + 0.08, 0.25); tec.rotation.y = 0.2; g.add(tec); contornoDe(tec, linha, 1.03);
  for (let i = 0; i < 3; i++) { const fl = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.02, 0.05), MAT("#c9cdd4")); fl.position.set(0, 0.03, -0.09 + i * 0.09); tec.add(fl); }
  const ms = new THREE.Mesh(new THREE.SphereGeometry(0.08, 14, 10), MAT("#e9ebef", 0.4)); ms.scale.set(0.8, 0.45, 1.2); ms.position.set(0.5, alt + 0.1, 0.3); g.add(ms);
  // papéis, porta-canetas, vasinho
  for (let i = 0; i < 3; i++) { const pp = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.012, 0.72), MAT(i % 2 ? "#ffffff" : "#f4f1e6", 0.7)); pp.position.set(w2 - 0.75, alt + 0.07 + i * 0.014, 0.05); pp.rotation.y = -0.15 + i * 0.12; g.add(pp); }
  const pc = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.26, 16), MAT(cor, 0.4)); pc.position.set(w2 - 0.3, alt + 0.19, -0.35); g.add(pc); contornoDe(pc, linha, 1.06);
  ["#d9342b", "#2b4c7e", "#2a9d4a"].forEach((c, i) => { const cn = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 8), MAT(c)); cn.position.set(w2 - 0.33 + i * 0.03, alt + 0.36, -0.35 + (i - 1) * 0.03); cn.rotation.z = (i - 1) * 0.15; g.add(cn); });
  const vs = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.22, 16), MAT("#f2efe9", 0.4)); vs.position.set(-w2 + 0.35, alt + 0.17, -0.3); g.add(vs); contornoDe(vs, linha, 1.06);
  for (let k = 0; k < 6; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), MAT(["#3f8f4a", "#4fa358", "#2f7d3d"][k % 3], 0.7)); f.scale.set(1, 1.6, 0.7); f.position.set(-w2 + 0.35 + Math.sin(k * 1.1) * 0.09, alt + 0.38 + (k % 2) * 0.08, -0.3 + Math.cos(k * 1.1) * 0.07); f.rotation.z = Math.sin(k * 1.1) * 0.6; g.add(f); }
  g.traverse((m) => { if (m.isMesh && m.material.side !== THREE.BackSide && !m.material.transparent) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}

// ---------------------------------------------------------------- multidão de clientes (acenando)
// bonequinhos com cabelo, olhos, sorriso e camisas variadas, em degraus (arquibancada); aparecem um a um ("enche")
// e acenam ("acenam")
function multidao({ n = 36, colunas = 9, passo = 0.95, degrau = 0.55, fora = 0 } = {}) { // fora: quantos ficam cinza (ex.: 3 de 100 que saíram)
  const g = new THREE.Group(), itens = [], bracos = [];
  const linhas = Math.ceil(n / colunas);
  const camisas = ["#2f63d8", "#e0457b", "#2a9d4a", "#f2a23a", "#8e6bbf", "#d9342b", "#1f6f78", "#e0b23a", "#5b6bd6"];
  const peles = ["#f1c9a5", "#e0ac7e", "#c68a5e", "#9b6a45", "#7a4f33"];
  const cabelos = ["#2a1a10", "#4a2c18", "#6b4226", "#1d1410", "#a8642a", "#d9b26a"];
  const preto = MAT("#141414", 0.4);
  for (let l = 0; l < linhas; l++) {
    const deg = new THREE.Mesh(new THREE.BoxGeometry(colunas * passo + 0.6, degrau * (l + 1), passo), MAT(l % 2 ? "#e9e4da" : "#f4f1ea", 0.6));
    deg.position.set(0, degrau * (l + 1) / 2, -l * passo); g.add(deg); contornoDe(deg, "#2a1a10", 1.01);
  }
  for (let i = 0; i < n; i++) {
    const col = i % colunas, lin = Math.floor(i / colunas);
    const p = new THREE.Group(); const sx = (col - (colunas - 1) / 2) * passo + (lin % 2 ? passo * 0.25 : 0);
    p.position.set(sx, degrau * (lin + 1), -lin * passo); p.rotation.y = -sx * 0.04;
    const saiu = fora > 0 && i % Math.floor(n / fora) === Math.floor(n / fora) - 1 && i < Math.floor(n / fora) * fora;
    const camisa = MAT(saiu ? "#a9adb3" : camisas[(i * 7 + lin) % camisas.length], 0.6), pele = MAT(peles[(i * 3) % peles.length], 0.6);
    const corpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.3, 4, 12), camisa); corpo.position.y = 0.42; p.add(corpo);
    const cab = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), pele); cab.position.y = 0.98; p.add(cab);
    const cabelo = new THREE.Mesh(new THREE.SphereGeometry(0.235, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), MAT(cabelos[(i * 5) % cabelos.length], 0.7)); cabelo.position.y = 1.0; cabelo.rotation.x = -0.25; p.add(cabelo);
    if (i % 3 === 1) { const longo = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.25, 4, 10), cabelo.material); longo.position.set(0, 0.86, -0.1); longo.scale.z = 0.6; p.add(longo); }
    for (const ex of [-0.08, 0.08]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), preto); o.position.set(ex, 1.0, 0.2); p.add(o); }
    const boca = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.014, 6, 12, Math.PI), preto); boca.rotation.z = saiu ? 0 : Math.PI; boca.position.set(0, 0.92, 0.205); p.add(boca);
    for (const lado of [-1, 1]) {
      const om = new THREE.Group(); om.position.set(lado * 0.22, 0.62, 0); p.add(om);
      const br = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.28, 4, 8), camisa); br.position.y = -0.18; om.add(br);
      const mao = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), pele); mao.position.y = -0.36; om.add(mao);
      om.rotation.z = lado * 0.25; om.userData.lado = lado;
      if (!saiu && lado === (i % 2 ? 1 : -1)) bracos.push(om); // um braço de cada um acena
    }
    if (saiu) p.traverse((m) => { if (m.isMesh && m.material !== preto) { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 0.55; m.material.color.lerp(new THREE.Color("#b8bcc2"), 0.6); } });
    g.add(p); itens.push(p);
  }
  g.userData.itens = itens; g.userData.bracos = bracos;
  g.traverse((m) => { if (m.isMesh && m.material.side !== THREE.BackSide) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}
registrarObjetos({ mesa_atendimento: (p) => mesaAtendimento(p), multidao: (p) => multidao(p) });

// ---------------------------------------------------------------- leão (símbolo do imposto de renda)
// leão de desenho em 3D: corpo arredondado, juba volumosa, focinho claro, boca aberta rugindo com dentes,
// olhos bravos, orelhas, quatro patas que galopam ("corre") e rabo com pompom. Olha para +z.
function leao({ cor = "#e5a443", juba = "#b9622a", claro = "#f6dca6" } = {}) {
  const g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo);
  const pele = new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.6, sheen: 0.5, sheenColor: new THREE.Color("#ffe2a8") });
  const jubaM = new THREE.MeshPhysicalMaterial({ color: juba, roughness: 0.75, sheen: 0.6, sheenColor: new THREE.Color("#e8935a") });
  const claroM = MAT(claro, 0.6), escuro = MAT("#2a1a10", 0.5), linha = "#3a2010";
  const m = (geo, mat, x, y, z, pai = corpo, cont = false) => { const k = new THREE.Mesh(geo, mat); k.position.set(x, y, z); pai.add(k); if (cont) contornoDe(k, linha, 1.04); return k; };
  const tronco = m(new THREE.CapsuleGeometry(0.55, 1.1, 8, 16), pele, 0, 1.15, 0, corpo, true); tronco.rotation.x = Math.PI / 2;
  const barriga = m(new THREE.CapsuleGeometry(0.42, 0.8, 6, 12), claroM, 0, 0.95, 0.05); barriga.rotation.x = Math.PI / 2;
  // cabeça com juba
  const cab = new THREE.Group(); cab.position.set(0, 1.75, 1.05); corpo.add(cab);
  m(new THREE.SphereGeometry(0.72, 20, 16), jubaM, 0, 0, -0.15, cab, true);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; m(new THREE.SphereGeometry(0.26, 12, 10), jubaM, Math.cos(a) * 0.68, Math.sin(a) * 0.68, -0.05, cab); }
  const rosto = m(new THREE.SphereGeometry(0.5, 20, 16), pele, 0, 0, 0.22, cab, true); rosto.scale.set(1, 0.95, 0.9);
  const foc = m(new THREE.SphereGeometry(0.27, 16, 12), claroM, 0, -0.15, 0.6, cab); foc.scale.set(1.25, 0.85, 0.8);
  m(new THREE.SphereGeometry(0.09, 12, 8), escuro, 0, -0.02, 0.8, cab).scale.set(1.3, 0.8, 0.8); // nariz
  const boca = m(new THREE.SphereGeometry(0.17, 14, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), MAT("#7a1f1f", 0.5), 0, -0.3, 0.62, cab); boca.scale.set(1.2, 1, 0.6);
  for (const sx of [-0.09, 0.09]) { const d = m(new THREE.ConeGeometry(0.035, 0.09, 6), MAT("#ffffff", 0.3), sx, -0.29, 0.7, cab); d.rotation.x = Math.PI; }
  for (const sx of [-0.2, 0.2]) {
    m(new THREE.SphereGeometry(0.1, 12, 10), MAT("#ffffff", 0.25), sx, 0.15, 0.6, cab);
    m(new THREE.SphereGeometry(0.055, 10, 8), escuro, sx * 1.05, 0.14, 0.69, cab);
    const sob = m(new THREE.CapsuleGeometry(0.03, 0.14, 4, 8), escuro, sx, 0.3, 0.62, cab); sob.rotation.z = Math.PI / 2 + (sx < 0 ? -0.45 : 0.45); // sobrancelha brava
    m(new THREE.SphereGeometry(0.14, 12, 10), pele, sx * 2.0, 0.5, 0.05, cab, true); // orelha
  }
  // patas (pivô no quadril/ombro)
  const pernas = [];
  for (const [px, pz] of [[-0.32, 0.6], [0.32, 0.6], [-0.32, -0.6], [0.32, -0.6]]) {
    const piv = new THREE.Group(); piv.position.set(px, 0.95, pz); corpo.add(piv);
    m(new THREE.CapsuleGeometry(0.16, 0.55, 6, 10), pele, 0, -0.42, 0, piv, true);
    m(new THREE.SphereGeometry(0.19, 12, 10), claroM, 0, -0.8, 0.06, piv).scale.set(1, 0.7, 1.2);
    pernas.push(piv);
  }
  // rabo com pompom
  const rabo = new THREE.Group(); rabo.position.set(0, 1.35, -1.05); rabo.rotation.x = 0.4; corpo.add(rabo);
  const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.25, -0.35), new THREE.Vector3(0, 0.6, -0.55)]);
  m(new THREE.TubeGeometry(curva, 16, 0.06, 8), pele, 0, 0, 0, rabo);
  m(new THREE.SphereGeometry(0.16, 12, 10), jubaM, 0, 0.62, -0.58, rabo);
  g.userData.pernas = pernas; g.userData.corpo = corpo; g.userData.rabo = rabo;
  g.traverse((k) => { if (k.isMesh && k.material.side !== THREE.BackSide) { k.castShadow = true; k.receiveShadow = true; } });
  return g;
}
registrarObjetos({ leao: (p) => leao(p) });

// ---------------------------------------------------------------- placa que vira (anos, meses): anim "troca"
function placaTroca({ topo = "ANO", textos = ["2019", "2026"], cor = "#d9342b", largura = 3 } = {}) {
  const g = new THREE.Group(), W = largura, H = largura * 0.9;
  const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.4, 10), MAT("#3a3f48")); poste.position.y = 1.2; g.add(poste);
  const corpo = new THREE.Group(); corpo.position.y = 2.4 + H / 2; g.add(corpo);
  const fundo = new THREE.Mesh(new THREE.BoxGeometry(W + 0.16, H + 0.16, 0.16), MAT("#1f2b42")); corpo.add(fundo);
  const cab = new THREE.Mesh(new THREE.PlaneGeometry(W, H * 0.3), new THREE.MeshBasicMaterial({ map: texturaTexto(topo, { bg: cor, fg: "#ffffff", w: 640, h: 190, fs: 120 }) }));
  cab.position.set(0, H * 0.35, 0.09); corpo.add(cab);
  const faces = textos.map((t) => {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(W, H * 0.7), new THREE.MeshBasicMaterial({ map: texturaTexto(t, { bg: "#ffffff", fg: "#1f2b42", w: 640, h: 448, fs: t.length > 4 ? 170 : 230 }) }));
    const piv = new THREE.Group(); piv.position.set(0, H * 0.2, 0.1); f.position.y = -H * 0.35; piv.add(f); piv.visible = false; corpo.add(piv); return piv;
  });
  faces[0].visible = true; g.userData.faces = faces;
  return sombra(g);
}
registrarObjetos({ placa_troca: (p) => placaTroca(p) });

// ---------------------------------------------------------------- pilha de caixas de papelão (estoque)
function caixasEstoque() {
  const g = new THREE.Group(), pal = ["#c9955a", "#b98448", "#d8a868"];
  caixa(g, 2.6, 0.25, 1.8, "#a87a46", 0, 0.12, 0); // palete
  [[-0.65, 0, 0], [0.65, 0, 0], [0, 1, 0], [-0.65, 0, -0.1]].forEach(([x, n], i) => {
    const y = 0.25 + 0.55 + n * 1.1;
    caixa(g, 1.2, 1.1, 1.2, pal[i % 3], x, y, 0, 0.9);
    caixa(g, 0.25, 1.12, 1.22, "#e9d9b0", x, y, 0, 0.9); // fita
  });
  return sombra(g);
}
registrarObjetos({ caixas: () => caixasEstoque() });

// ---------------------------------------------------------------- livro do balanço aberto: balança da justiça + ATIVOS/PASSIVOS
function paginaBalanca() {
  const c = document.createElement("canvas"); c.width = 512; c.height = 640; const x = c.getContext("2d");
  x.fillStyle = "#fbf7ee"; x.fillRect(0, 0, 512, 640);
  const az = "#1f3f7a", ou = "#e0a526";
  x.strokeStyle = az; x.fillStyle = az; x.lineCap = "round"; x.lineJoin = "round";
  x.lineWidth = 16; x.beginPath(); x.moveTo(256, 150); x.lineTo(256, 470); x.stroke();          // coluna
  x.beginPath(); x.moveTo(110, 190); x.lineTo(402, 190); x.stroke();                             // travessão
  x.beginPath(); x.arc(256, 140, 20, 0, Math.PI * 2); x.fill();                                  // topo
  x.fillRect(176, 468, 160, 26); x.fillRect(206, 448, 100, 24);                                  // base
  x.lineWidth = 6;
  for (const px of [130, 382]) {
    x.beginPath(); x.moveTo(px, 190); x.lineTo(px - 62, 330); x.moveTo(px, 190); x.lineTo(px + 62, 330); x.stroke(); // correntes
    x.fillStyle = ou; x.beginPath(); x.moveTo(px - 80, 330); x.quadraticCurveTo(px, 400, px + 80, 330); x.closePath(); x.fill();
    x.strokeStyle = az; x.lineWidth = 6; x.stroke(); x.fillStyle = az;
  }
  x.font = "900 64px Poppins, Arial"; x.textAlign = "center"; x.fillText("BALANÇO", 256, 580);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function paginaContas() {
  const c = document.createElement("canvas"); c.width = 512; c.height = 640; const x = c.getContext("2d");
  x.fillStyle = "#fbf7ee"; x.fillRect(0, 0, 512, 640);
  x.fillStyle = "#cfe0f5"; x.fillRect(30, 50, 452, 80);
  x.strokeStyle = "#1f3f7a"; x.lineWidth = 4; x.strokeRect(30, 50, 452, 540); x.beginPath(); x.moveTo(256, 50); x.lineTo(256, 590); x.moveTo(30, 130); x.lineTo(482, 130); x.stroke();
  x.fillStyle = "#1f3f7a"; x.font = "900 44px Poppins, Arial"; x.textAlign = "center"; x.fillText("ATIVOS", 143, 106); x.fillText("PASSIVOS", 369, 106);
  for (let i = 0; i < 4; i++) for (const cx of [143, 369]) {
    const y = 180 + i * 104;
    x.fillStyle = "#ffffff"; x.fillRect(cx - 80, y, 52, 52); x.strokeStyle = "#1f3f7a"; x.lineWidth = 5; x.strokeRect(cx - 80, y, 52, 52);
    x.strokeStyle = "#e8761a"; x.lineWidth = 10; x.beginPath(); x.moveTo(cx - 70, y + 26); x.lineTo(cx - 56, y + 42); x.lineTo(cx - 30, y + 8); x.stroke();
    x.fillStyle = "#b9c6d6"; x.fillRect(cx - 14, y + 18, 80, 14);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function livroBalanco() {
  const g = new THREE.Group(), W = 1.6, H = 2.0, ab = 0.32; // cada página; ab = quanto as páginas se abrem para a frente
  const capa = MAT("#1f3f7a", 0.6);
  for (const lado of [-1, 1]) {
    const p = new THREE.Group(); p.rotation.y = -lado * ab; g.add(p);
    const cp = new THREE.Mesh(new THREE.BoxGeometry(W + 0.08, H + 0.12, 0.08), capa); cp.position.set(lado * (W / 2 + 0.02), 0, -0.06); p.add(cp);
    const bl = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.1), MAT("#f3ecdc", 0.8)); bl.position.set(lado * W / 2, 0, 0.02); p.add(bl);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.06, H - 0.06), new THREE.MeshBasicMaterial({ map: lado < 0 ? paginaBalanca() : paginaContas() }));
    f.position.set(lado * W / 2, 0, 0.075); p.add(f);
  }
  const lombada = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, H + 0.12, 10), capa); lombada.position.z = -0.08; g.add(lombada);
  return sombra(g);
}
registrarObjetos({ livro_balanco: () => livroBalanco() });


// ================================================================ ACADEMIA (DoctorFit) e casa
const LIMAO = (window.__ROTEIRO && window.__ROTEIRO.cor_academia) || "#ccf200"; // cor de destaque da academia e dos halteres ("cor_academia" no roteiro troca a cor da marca)
function halter({ cor = LIMAO, larg = 1.0, raio = 0.3 } = {}) {
  const g = new THREE.Group();
  const cromo = new THREE.MeshStandardMaterial({ color: "#d4d8dc", metalness: 0.9, roughness: 0.25 });
  const pega = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, larg, 16), cromo); pega.rotation.z = Math.PI / 2; g.add(pega);
  for (const s of [-1, 1]) {
    const a = new THREE.Mesh(new THREE.CylinderGeometry(raio, raio, 0.16, 28), MAT(cor, 0.5)); a.rotation.z = Math.PI / 2; a.position.x = s * (larg / 2 - 0.12); g.add(a);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(raio * 0.8, raio * 0.8, 0.12, 28), MAT("#2c302b", 0.6)); b.rotation.z = Math.PI / 2; b.position.x = s * (larg / 2 + 0.02); g.add(b);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 16), cromo); c.rotation.z = Math.PI / 2; c.position.x = s * (larg / 2 + 0.12); g.add(c);
  }
  return sombra(g);
}
function sacolas() {
  const g = new THREE.Group();
  [[-0.55, "#d9b27c", 0.1], [0.55, "#e6c999", -0.15]].forEach(([x, cor, ry], i) => {
    const s = new THREE.Group(); s.position.x = x; s.rotation.y = ry; g.add(s);
    caixa(s, 0.95, 1.25, 0.6, cor, 0, 0.63, 0, 0.95);
    caixa(s, 0.97, 0.08, 0.62, escurece(cor, 0.85), 0, 1.24, 0);
    for (const sx of [-0.22, 0.22]) { const al = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 16, Math.PI), MAT(escurece(cor, 0.7))); al.position.set(sx, 1.26, 0); s.add(al); }
    // compras saindo da sacola
    const fr = [["#e2552b", 0.16], ["#7ab648", 0.14], ["#f2c230", 0.15]];
    fr.forEach(([c, r], k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), MAT(c, 0.5)); m.position.set(-0.22 + k * 0.22, 1.3 + (k % 2) * 0.08, 0.05); s.add(m); });
    if (i === 0) { const pao = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.6, 4, 10), MAT("#c98a3e", 0.7)); pao.position.set(0.2, 1.45, -0.1); pao.rotation.z = 0.5; s.add(pao); }
    else { const lt = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.55, 14), MAT("#ffffff", 0.4)); lt.position.set(0.25, 1.4, -0.08); s.add(lt); }
  });
  return sombra(g);
}
// mercado de bairro: fachada oca com porta de vidro de correr (abre com anim "progresso"), interior com prateleiras
function mercado({ nome = "MERCADO", cor = "#2f8f4e", larg = 10, alt = 5.4, prof = 5, porta = 3.4, altPorta = 3.9, placa = "#f2c230", tinta = "#1b1b1b" } = {}) {
  const g = new THREE.Group(), fz = prof / 2, e = 0.25, lados = (larg - porta) / 2;
  const vidroM = new THREE.MeshStandardMaterial({ color: "#9cc8e6", roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.45 });
  // casca: fundo, laterais, teto, piso de dentro
  caixa(g, larg, alt, e, "#f1ece2", 0, alt / 2, -fz + e / 2, 0.8);
  for (const sx of [-1, 1]) caixa(g, e, alt, prof - 2 * e, cor, sx * (larg / 2 - e / 2), alt / 2, -e / 2, 0.7);
  caixa(g, larg - 2 * e, e, prof - 2 * e, "#e9e4da", 0, alt - e / 2 - 0.01, -e / 2, 0.8); // recuados: nada coincide com a fachada (sem pisca)
  caixa(g, larg - 2 * e, 0.04, prof - e, "#e8e2d4", 0, 0.02, 0, 0.6);
  const luz = new THREE.Mesh(new THREE.PlaneGeometry(larg - 1, prof - 1), new THREE.MeshBasicMaterial({ color: "#fffbe8" })); luz.rotation.x = Math.PI / 2; luz.position.set(0, alt - e - 0.01, 0); g.add(luz);
  // prateleiras com produtos no fundo
  const cores = ["#e2552b", "#f2c230", "#7ab648", "#3a7bd5", "#d63a8a", "#ffffff"];
  for (let x = -Math.floor((larg - 2) / 6) * 3; x <= (larg - 2) / 2 - 1.3; x += 3) {
    caixa(g, 2.6, 2.6, 0.7, "#c9c2b4", x, 1.3, -fz + 0.6, 0.8);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) caixa(g, 0.38, 0.5, 0.3, cores[(k + r * 2 + x + 9) % 6], x - 1.0 + k * 0.5, 0.45 + r * 0.8, -fz + 0.98, 0.6);
  }
  // fachada: dois panos com vitrine + verga em cima da porta
  for (const sx of [-1, 1]) {
    const cx = sx * (porta / 2 + lados / 2);
    caixa(g, lados, alt, e, cor, cx, alt / 2, fz - e / 2, 0.7);
    const v = new THREE.Mesh(new THREE.BoxGeometry(lados - 1.0, 2.2, 0.06), new THREE.MeshStandardMaterial({ color: "#7fb2dc", roughness: 0.08, metalness: 0.45 })); v.position.set(cx, 2.0, fz + 0.01); g.add(v);
    caixa(g, lados - 0.8, 0.14, 0.2, "#ffffff", cx, 0.85, fz + 0.05);
  }
  caixa(g, porta, alt - altPorta, e, cor, 0, altPorta + (alt - altPorta) / 2, fz - e / 2, 0.7);
  caixa(g, porta + 0.3, 0.16, 0.3, "#ffffff", 0, altPorta + 0.05, fz + 0.05); // batente
  // portas de correr (abrem para os lados, por trás da fachada)
  const folhas = [-1, 1].map((sx) => {
    const f = new THREE.Group(), w = porta / 2;
    const v = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, altPorta - 0.1, 0.05), vidroM); v.position.y = (altPorta - 0.1) / 2; f.add(v);
    for (const [bw, bh, x, y] of [[w, 0.1, 0, 0.05], [w, 0.1, 0, altPorta - 0.1], [0.1, altPorta - 0.1, -w / 2 + 0.05, (altPorta - 0.1) / 2], [0.1, altPorta - 0.1, w / 2 - 0.05, (altPorta - 0.1) / 2]]) caixa(f, bw, bh, 0.08, "#d8dde3", x, y, 0, 0.4);
    caixa(f, 0.08, 0.8, 0.12, "#9aa1a9", -sx * (w / 2 - 0.25), 1.7, 0.06, 0.3); // puxador
    f.position.set(sx * w / 2, 0, fz - e - 0.08); f.userData.x0 = sx * w / 2; f.userData.sx = sx; g.add(f); return f;
  });
  g.userData.progresso = (u) => { const k = u * u * (3 - 2 * u); for (const f of folhas) f.position.x = f.userData.x0 + f.userData.sx * k * (porta / 2 - 0.05); };
  // toldo listrado e letreiro
  for (let i = 0; i < 10; i++) caixa(g, larg / 10, 0.12, 1.4, i % 2 ? "#ffffff" : cor, -larg / 2 + larg / 20 + i * larg / 10, altPorta + 0.55, fz + 0.65, 0.7);
  const pw = Math.min(larg * 0.6, 11), ph = pw / 7;
  caixa(g, pw + 0.2, ph + 0.2, 0.2, "#ffffff", 0, alt + ph / 2 + 0.15, fz - 0.1, 0.4);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: texturaTexto(nome, { w: 1024, h: Math.round(1024 * ph / pw), fs: 150, bg: placa, fg: tinta }) }));
  pl.position.set(0, alt + ph / 2 + 0.15, fz + 0.01); g.add(pl);
  return sombra(g);
}
function sacola({ cor = "#d9b27c", cheia = 0 } = {}) { // uma sacola só, com a alça em cima (origem na alça), para segurar na mão
  const s = new THREE.Group(), g = new THREE.Group(); g.position.y = 0; s.add(g);
  caixa(g, 0.95, 1.25, 0.6, cor, 0, 0.63, 0, 0.95);
  caixa(g, 0.97, 0.08, 0.62, escurece(cor, 0.85), 0, 1.24, 0);
  const al = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 6, 16, Math.PI), MAT(escurece(cor, 0.7))); al.position.set(0, 1.26, 0); g.add(al);
  [["#e2552b", 0.16], ["#7ab648", 0.14], ["#f2c230", 0.15]].forEach(([c, r], k) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), MAT(c, 0.5)); m.position.set(-0.22 + k * 0.22, 1.3 + (k % 2) * 0.08, 0.05); g.add(m); });
  const lt = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.55, 14), MAT(cheia ? "#ffffff" : "#c98a3e", 0.4)); lt.position.set(0.25, 1.4, -0.08); g.add(lt);
  return sombra(s);
}
function escada({ degraus = 4, larg = 2.6, alt = 0.45, prof = 0.75, cor = "#c9a27a", lado = 1, corrimao = true } = {}) {
  const g = new THREE.Group();
  for (let i = 0; i < degraus; i++) {
    caixa(g, larg, alt * (i + 1), prof, i % 2 ? cor : escurece(cor, 0.94), 0, alt * (i + 1) / 2, -i * prof, 0.8);
    caixa(g, larg + 0.04, 0.06, prof + 0.04, "#f4efe6", 0, alt * (i + 1) + 0.03, -i * prof, 0.6);
  }
  if (!corrimao) return sombra(g);
  // corrimão
  const top = alt * degraus, comp = Math.hypot(degraus * prof, top);
  for (let i = 0; i <= degraus; i += 2) caixa(g, 0.08, 1.6, 0.08, "#3a3f48", lado * (larg / 2 + 0.1), alt * Math.max(1, i) + 0.8, -i * prof + prof / 2 - 0.1);
  const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, comp + 0.6, 10), MAT("#3a3f48", 0.4));
  cr.position.set(lado * (larg / 2 + 0.1), top / 2 + 1.6, -(degraus - 1) * prof / 2); cr.rotation.x = Math.atan2(degraus * prof, top) - Math.PI; g.add(cr);
  return sombra(g);
}
function poltrona({ cor = "#5d7fa8" } = {}) {
  const g = new THREE.Group();
  caixa(g, 2.0, 0.6, 1.7, cor, 0, 0.6, 0, 0.9);
  caixa(g, 1.6, 0.25, 1.4, escurece(cor, 1.12), 0, 1.0, 0.1, 0.95);
  caixa(g, 2.0, 1.4, 0.4, cor, 0, 1.3, -0.65, 0.9);
  for (const s of [-1, 1]) caixa(g, 0.35, 0.65, 1.7, escurece(cor, 0.92), s * 0.85, 1.1, 0, 0.9);
  for (const sx of [-0.8, 0.8]) for (const sz of [-0.65, 0.65]) caixa(g, 0.14, 0.3, 0.14, "#5a3c26", sx, 0.15, sz);
  return sombra(g);
}
// músculo (bíceps) com fibras: barriga em fuso vermelha, tendões claros; "progresso" murcha ou cresce
function texFibras() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256; const x = c.getContext("2d");
  x.fillStyle = "#c8443a"; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 64; i++) { x.fillStyle = `rgba(${i % 2 ? "120,20,20" : "240,120,110"},${0.18 + rnd(i) * 0.25})`; x.fillRect(i * 4, 0, 2 + rnd(i + 3) * 2, 256); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1); return t;
}
function musculo({ fino = false } = {}) {
  const g = new THREE.Group(), barriga = new THREE.Group(); g.add(barriga);
  const perfil = []; for (let i = 0; i <= 24; i++) { const v = i / 24; perfil.push(new THREE.Vector2(0.05 + Math.pow(Math.sin(Math.PI * v), 1.2) * 0.75, (v - 0.5) * 3.2)); }
  const geo = new THREE.LatheGeometry(perfil, 48);
  const mat = new THREE.MeshPhysicalMaterial({ map: texFibras(), roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.35 });
  const m = new THREE.Mesh(geo, mat); m.rotation.z = Math.PI / 2; barriga.add(m);
  for (const s of [-1, 1]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.9, 14), MAT("#f1e6d8", 0.5)); t.rotation.z = Math.PI / 2; t.position.x = s * 2.0; g.add(t);
  }
  const k0 = fino ? 0.62 : 1;
  barriga.scale.set(1, k0, k0);
  g.userData.progresso = (u, a) => { const de = a.de ?? 1, para = a.para ?? 0.62; const k = de + (para - de) * (u * u * (3 - 2 * u)); barriga.scale.set(1, k, k); };
  return sombra(g);
}
function prato() {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.75, 0.12, 40), MAT("#ffffff", 0.3)); p.position.y = 0.06; g.add(p);
  const fil = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.18, 0.45), MAT("#f08a5d", 0.6)); fil.position.set(-0.3, 0.22, 0.1); fil.rotation.y = 0.3; g.add(fil);
  for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 0), MAT(["#3f9b3a", "#4fae3f"][k % 2])); b.position.set(0.35 + (k % 3) * 0.16, 0.24, -0.25 + Math.floor(k / 3) * 0.25); g.add(b); }
  const ovo = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), MAT("#fbf6ea", 0.4)); ovo.scale.set(1, 0.45, 1); ovo.position.set(0.05, 0.18, 0.45); g.add(ovo);
  const gema = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), MAT("#f2b630", 0.4)); gema.position.set(0.05, 0.24, 0.45); g.add(gema);
  const arroz = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), MAT("#f4f1e6", 0.8)); arroz.position.set(-0.15, 0.12, -0.4); g.add(arroz);
  return sombra(g);
}
function suporteHalteres() {
  const g = new THREE.Group();
  for (const sx of [-1.7, 1.7]) caixa(g, 0.15, 1.6, 0.9, "#2c302b", sx, 0.8, 0);
  for (let n = 0; n < 2; n++) {
    caixa(g, 3.6, 0.1, 0.9, "#2c302b", 0, 0.7 + n * 0.75, 0);
    for (let i = 0; i < 4; i++) { const h = halter({ cor: i % 2 ? LIMAO : "#2c302b", larg: 0.75, raio: 0.16 + n * 0.04 + i * 0.01 }); h.rotation.y = Math.PI / 2; h.position.set(-1.25 + i * 0.83, 0.92 + n * 0.75, 0); g.add(h); }
  }
  return sombra(g);
}
function banco(g, x, z, ry = 0) {
  const b = new THREE.Group(); caixa(b, 0.75, 0.22, 2.6, "#1d201c", 0, 0.95, 0, 0.6); caixa(b, 0.12, 0.85, 0.12, "#3a3f48", 0, 0.45, -0.9); caixa(b, 0.12, 0.85, 0.12, "#3a3f48", 0, 0.45, 0.9);
  caixa(b, 0.9, 0.08, 0.3, "#3a3f48", 0, 0.04, -0.9); caixa(b, 0.9, 0.08, 0.3, "#3a3f48", 0, 0.04, 0.9);
  b.position.set(x, 0, z); b.rotation.y = ry; g.add(b);
}
function kettlebell(g, x, z, cor = LIMAO) {
  const k = new THREE.Group(); const c = new THREE.Mesh(new THREE.SphereGeometry(0.35, 18, 14), MAT(cor, 0.45)); c.position.y = 0.35; k.add(c);
  const a = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 18, Math.PI), MAT("#2c302b")); a.position.y = 0.66; k.add(a); k.position.set(x, 0, z); g.add(k);
}
// ---- aparelhos de academia (preto/grafite com detalhes limão)
const FERRO = "#2a2e2a", ESTOFADO = "#1b1d1a";
function esteira(g, x, z, ry = 0) {
  const e = new THREE.Group();
  caixa(e, 1.5, 0.35, 3.6, FERRO, 0, 0.25, 0, 0.6);
  caixa(e, 1.1, 0.06, 3.0, "#3c403c", 0, 0.45, 0.1, 0.9); // lona
  caixa(e, 1.5, 0.05, 0.15, LIMAO, 0, 0.44, -1.75);
  for (const sx of [-0.7, 0.7]) caixa(e, 0.12, 2.6, 0.14, FERRO, sx, 1.5, -1.5, 0.5); // colunas
  for (const sx of [-0.7, 0.7]) caixa(e, 0.1, 0.1, 1.0, FERRO, sx, 2.2, -1.05);       // apoios das mãos
  caixa(e, 1.5, 0.75, 0.3, FERRO, 0, 2.8, -1.55, 0.5);
  caixa(e, 1.0, 0.45, 0.04, "#111", 0, 2.85, -1.39, 0.2); caixa(e, 0.8, 0.06, 0.05, LIMAO, 0, 2.66, -1.37);
  e.position.set(x, 0, z); e.rotation.y = ry; g.add(e);
}
function bicicleta(g, x, z, ry = 0) {
  const b = new THREE.Group();
  caixa(b, 0.5, 0.15, 2.2, FERRO, 0, 0.08, 0);
  const vol = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.25, 24), MAT(LIMAO, 0.5)); vol.rotation.z = Math.PI / 2; vol.position.set(0, 0.7, -0.6); b.add(vol);
  caixa(b, 0.18, 1.3, 0.18, FERRO, 0, 0.85, 0.5); caixa(b, 0.6, 0.16, 0.8, ESTOFADO, 0, 1.55, 0.55);
  caixa(b, 0.16, 1.5, 0.16, FERRO, 0, 1.05, -0.75); caixa(b, 0.9, 0.1, 0.1, FERRO, 0, 1.8, -0.75);
  b.position.set(x, 0, z); b.rotation.y = ry; g.add(b);
}
function legPress(g, x, z, ry = 0) {
  const l = new THREE.Group();
  caixa(l, 1.6, 0.2, 3.6, FERRO, 0, 0.1, 0);
  const trilho = new THREE.Group(); trilho.position.set(0, 0.3, -0.6); trilho.rotation.x = -0.75; l.add(trilho);
  for (const sx of [-0.6, 0.6]) caixa(trilho, 0.14, 3.2, 0.14, FERRO, sx, 1.6, 0);
  caixa(trilho, 1.4, 0.9, 0.12, "#3c403c", 0, 2.2, 0.15); // plataforma dos pés
  for (const sx of [-0.85, 0.85]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 24), MAT(sx < 0 ? LIMAO : "#3c403c", 0.5)); a.rotation.z = Math.PI / 2; a.position.set(sx, 2.6, 0.1); trilho.add(a); }
  caixa(l, 1.2, 0.25, 1.1, ESTOFADO, 0, 0.75, 1.1); caixa(l, 1.2, 1.2, 0.22, ESTOFADO, 0, 1.3, 1.65); // assento e encosto
  caixa(l, 0.2, 0.6, 0.2, FERRO, 0, 0.4, 1.2);
  l.position.set(x, 0, z); l.rotation.y = ry; g.add(l);
}
function polia(g, x, z, ry = 0) {
  const p = new THREE.Group();
  for (const sx of [-1.6, 1.6]) { caixa(p, 0.2, 4.6, 0.2, FERRO, sx, 2.3, 0); caixa(p, 0.6, 0.12, 0.9, FERRO, sx, 0.06, 0); }
  caixa(p, 3.4, 0.2, 0.2, FERRO, 0, 4.6, 0);
  for (const sx of [-1.6, 1.6]) { // torre de pesos
    for (let i = 0; i < 10; i++) caixa(p, 0.55, 0.13, 0.35, i < 3 ? LIMAO : "#3c403c", sx * 0.8, 0.3 + i * 0.15, -0.1, 0.5);
    caixa(p, 0.06, 2.6, 0.06, "#cfd3d6", sx * 0.8, 2.9, -0.1);
  }
  caixa(p, 1.0, 0.08, 0.08, "#cfd3d6", 0, 3.6, 0.3); // barra da puxada
  caixa(p, 0.02, 1.0, 0.02, "#111", 0, 4.1, 0.3);
  p.position.set(x, 0, z); p.rotation.y = ry; g.add(p);
}
function rackBarra(g, x, z, ry = 0) {
  const r = new THREE.Group();
  for (const sx of [-1.1, 1.1]) for (const sz of [-0.6, 0.6]) caixa(r, 0.16, 4.2, 0.16, FERRO, sx, 2.1, sz);
  for (const sz of [-0.6, 0.6]) caixa(r, 2.4, 0.14, 0.14, FERRO, 0, 4.2, sz);
  const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.4, 12), MAT("#cfd3d6", 0.3)); barra.rotation.z = Math.PI / 2; barra.position.set(0, 2.6, 0.6); r.add(barra);
  for (const sx of [-1, 1]) for (const k of [0, 1]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.5 - k * 0.12, 0.5 - k * 0.12, 0.12, 24), MAT(k ? LIMAO : "#3c403c", 0.5)); a.rotation.z = Math.PI / 2; a.position.set(sx * (1.35 + k * 0.14), 2.6, 0.6); r.add(a); }
  caixa(r, 2.6, 0.06, 2.0, "#5d6266", 0, 0.03, 0, 0.9); // plataforma
  r.position.set(x, 0, z); r.rotation.y = ry; g.add(r);
}
registrarObjetos({
  halter: (p) => halter(p), sacolas: () => sacolas(), sacola: (p) => sacola(p), mercado: (p) => mercado(p), escada: (p) => escada(p), poltrona: (p) => poltrona(p),
  musculo: (p) => musculo(p), prato: () => prato(), suporte_halteres: () => suporteHalteres(),
});
registrarCenarios({
  academia: interior("academia", (g) => {
    piso(g, "borracha"); caixa(g, 44, 12, 0.4, "#f4f5f1", 0, 6, -11);
    paredeLateral(g, -21, "#eef0ea", { h: 12 }); paredeLateral(g, 21, "#eef0ea", { h: 12 });
    caixa(g, 44, 0.5, 0.45, LIMAO, 0, 2.6, -10.8); caixa(g, 44, 0.12, 0.45, "#1d201c", 0, 2.25, -10.8); // faixa limão
    // (placa DOCTORFIT da parede tirada: ficava atrás dos títulos nos planos abertos)
    // placaTexto(g, [{ t: "DOCTORFIT", fs: 230, cor: "#f8f8f8" }], 9, 2.0, 0, 9.7, -10.7, { bg: "#141613", raio: 24 });
    // caixa(g, 8.4, 0.16, 0.12, LIMAO, 0, 8.55, -10.65);
    for (const x of [-12, 12]) { const e = new THREE.Mesh(new THREE.BoxGeometry(6.5, 5.2, 0.08), new THREE.MeshStandardMaterial({ color: "#dfe9f0", roughness: 0.05, metalness: 0.6 })); e.position.set(x, 5.4, -10.7); g.add(e); } // espelhos
    const s1 = suporteHalteres(); s1.position.set(-12, 0, -9.3); g.add(s1); const s2 = suporteHalteres(); s2.position.set(12, 0, -9.3); g.add(s2);
    banco(g, -16, -2, 0.4); banco(g, 16, -2, -0.4);
    // mais aparelhos: esteiras e bikes no fundo, polia, leg press e rack nas laterais
    for (const x of [-4.2, -1.4]) esteira(g, x, -8.4, 0);
    for (const x of [1.6, 3.4, 5.2]) bicicleta(g, x, -8.6, 0);
    polia(g, -17.5, -6.5, 0.5); polia(g, 17.5, -6.5, -0.5);
    legPress(g, -11, -3.5, 0.6); legPress(g, 11, -3.5, -0.6);
    rackBarra(g, -8.5, -7.6, 0.15); rackBarra(g, 8.5, -7.6, -0.15);
    banco(g, -7, 2.5, 0.9); banco(g, 7, 2.5, -0.9);
    for (const [x, z] of [[-6.5, -8.8], [-5.6, -8.6], [5.6, -8.6], [6.5, -8.8]]) kettlebell(g, x, z, x < 0 ? LIMAO : "#2c302b");
    planta(g, -19, -9, 1.2); planta(g, 19, -9, 1.2);
    for (const x of [-10, 10]) pendente(g, x, -3, 9.4);
  }, "#eef0ea"),
  sala_casa: interior("sala_casa", (g) => {
    piso(g, "madeira"); caixa(g, 44, 11, 0.4, "#f3e9da", 0, 5.5, -11); paredeLateral(g, -21, "#efe3d1"); paredeLateral(g, 21, "#efe3d1");
    caixa(g, 44, 0.3, 0.45, "#ffffff", 0, 0.15, -10.8); // rodapé
    { // tapete com textura: fundo bege com trama suave, faixa de borda e losangos no meio (contraste baixo: não cintila)
      const c = document.createElement("canvas"); c.width = 1024; c.height = 576; const x = c.getContext("2d");
      x.fillStyle = "#cdb99a"; x.fillRect(0, 0, 1024, 576);
      for (let k = 0; k < 2600; k++) { x.fillStyle = rnd(k) < 0.5 ? "rgba(255,255,255,.07)" : "rgba(120,90,60,.07)"; x.fillRect(rnd(k + 1) * 1024, rnd(k + 2) * 576, 6, 6); } // trama
      x.strokeStyle = "#a9805a"; x.lineWidth = 26; x.strokeRect(40, 40, 944, 496); // borda
      x.strokeStyle = "#e9dcc6"; x.lineWidth = 10; x.strokeRect(80, 80, 864, 416);
      x.fillStyle = "#b98f66"; for (let i = 0; i < 5; i++) { const cx = 232 + i * 140, cy = 288; x.beginPath(); x.moveTo(cx, cy - 70); x.lineTo(cx + 50, cy); x.lineTo(cx, cy + 70); x.lineTo(cx - 50, cy); x.closePath(); x.fill(); }
      x.fillStyle = "#efe3cf"; for (let i = 0; i < 5; i++) { const cx = 232 + i * 140, cy = 288; x.beginPath(); x.moveTo(cx, cy - 32); x.lineTo(cx + 23, cy); x.lineTo(cx, cy + 32); x.lineTo(cx - 23, cy); x.closePath(); x.fill(); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
      const tp = new THREE.Mesh(new THREE.BoxGeometry(16, 0.05, 9), [MAT("#c9b79c", 0.95), MAT("#c9b79c", 0.95), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }), MAT("#c9b79c", 0.95), MAT("#c9b79c", 0.95), MAT("#c9b79c", 0.95)]);
      tp.position.set(0, 0.03, 0); g.add(tp); }
    const jan = new THREE.Mesh(new THREE.BoxGeometry(7, 5, 0.1), new THREE.MeshStandardMaterial({ color: "#cfe6f5", roughness: 0.1 })); jan.position.set(-9, 5.6, -10.75); g.add(jan);
    caixa(g, 7.4, 0.25, 0.3, "#ffffff", -9, 3.0, -10.65); caixa(g, 0.2, 5, 0.2, "#ffffff", -9, 5.6, -10.65);
    for (const [x, c] of [[6, "#e0a526"], [10, "#5d7fa8"], [14, "#7ab648"]]) { const q = new THREE.Group(); q.userData.mobilia = true; g.add(q); caixa(q, 2.4, 1.8, 0.1, "#ffffff", x, 6.2, -10.75); caixa(q, 2.0, 1.4, 0.12, c, x, 6.2, -10.72); } // quadros (mobília: some com "sem_mobilia")
    const sofa = poltrona({ cor: "#8aa3b8" }); sofa.scale.set(2.2, 1, 1); sofa.position.set(9, 0, -8.6); g.add(sofa);
    planta(g, -18.5, -8.5, 1.3); planta(g, 18.5, -8.5, 1.3);
    pendente(g, 0, -2, 8.2);
  }, "#f3e9da"),
  // sala de Natal da casa do Noel: parede de madeira de cabana, faixa vermelha, guirlanda, janela com neve e tapete redondo vermelho com flocos
  sala_noel: interior("sala_noel", (g) => {
    piso(g, "madeira");
    { const c = document.createElement("canvas"); c.width = 512; c.height = 256; const x = c.getContext("2d"); // tábuas horizontais de cabana
      for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? "#d9a46a" : "#cf9a60"; x.fillRect(0, i * 32, 512, 32); x.fillStyle = "rgba(90,50,20,.35)"; x.fillRect(0, i * 32 + 29, 512, 3); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2.5);
      const w = new THREE.Mesh(new THREE.BoxGeometry(44, 11, 0.4), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })); w.position.set(0, 5.5, -11); g.add(w);
      for (const xx of [-21, 21]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.4, 11, 26), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })); l.position.set(xx, 5.5, 2); g.add(l); } }
    caixa(g, 44, 1.6, 0.5, "#c7332c", 0, 0.8, -10.75, 0.7); caixa(g, 44, 0.18, 0.55, "#ffffff", 0, 1.65, -10.72); // lambri vermelho com friso branco
    { // tapete redondo vermelho com borda branca e flocos de neve
      const c = document.createElement("canvas"); c.width = 1024; c.height = 1024; const x = c.getContext("2d");
      x.fillStyle = "#c7332c"; x.beginPath(); x.arc(512, 512, 512, 0, 7); x.fill();
      for (let k = 0; k < 3000; k++) { x.fillStyle = rnd(k) < 0.5 ? "rgba(255,255,255,.06)" : "rgba(80,0,0,.08)"; x.fillRect(rnd(k + 1) * 1024, rnd(k + 2) * 1024, 7, 7); }
      x.strokeStyle = "#ffffff"; x.lineWidth = 34; x.beginPath(); x.arc(512, 512, 470, 0, 7); x.stroke();
      x.strokeStyle = "#2f8f4a"; x.lineWidth = 18; x.beginPath(); x.arc(512, 512, 420, 0, 7); x.stroke();
      x.strokeStyle = "#ffffff"; x.lineWidth = 12; x.lineCap = "round";
      const floco = (cx, cy, r) => { for (let a = 0; a < 6; a++) { const an = a * Math.PI / 3, ex = cx + Math.cos(an) * r, ey = cy + Math.sin(an) * r; x.beginPath(); x.moveTo(cx, cy); x.lineTo(ex, ey); x.stroke();
        const mx = cx + Math.cos(an) * r * 0.6, my = cy + Math.sin(an) * r * 0.6; for (const d of [-0.6, 0.6]) { x.beginPath(); x.moveTo(mx, my); x.lineTo(mx + Math.cos(an + d) * r * 0.3, my + Math.sin(an + d) * r * 0.3); x.stroke(); } } };
      floco(512, 512, 110); for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; floco(512 + Math.cos(an) * 280, 512 + Math.sin(an) * 280, 52); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
      const tp = new THREE.Mesh(new THREE.CircleGeometry(5.2, 64), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, transparent: true }));
      tp.rotation.x = -Math.PI / 2; tp.position.set(0.8, 0.04, 0.6); g.add(tp); }
    { // janela com paisagem de neve
      caixa(g, 7.6, 5.6, 0.3, "#ffffff", -10, 5.6, -10.7);
      const tela = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement("canvas"); c.width = 512; c.height = 366; const x = c.getContext("2d");
        const gr = x.createLinearGradient(0, 0, 0, 366); gr.addColorStop(0, "#8fc8ef"); gr.addColorStop(1, "#e4f2fb"); x.fillStyle = gr; x.fillRect(0, 0, 512, 366);
        x.fillStyle = "#ffffff"; x.beginPath(); x.ellipse(140, 380, 300, 120, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(430, 390, 240, 110, 0, 0, 7); x.fill();
        for (const [px, py, h] of [[110, 250, 110], [330, 260, 90], [420, 240, 120]]) { x.fillStyle = "#2f7a4a"; x.beginPath(); x.moveTo(px, py - h); x.lineTo(px + h * 0.4, py); x.lineTo(px - h * 0.4, py); x.closePath(); x.fill(); }
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() }));
      tela.position.set(-10, 5.6, -10.5); g.add(tela);
      caixa(g, 0.2, 5, 0.12, "#ffffff", -10, 5.6, -10.42); caixa(g, 7, 0.2, 0.12, "#ffffff", -10, 5.6, -10.42); caixa(g, 8.2, 0.3, 0.7, "#ffffff", -10, 2.75, -10.4); }
    { // guirlanda de festão verde com laço vermelho no alto da parede
      for (let i = 0; i <= 40; i++) { const u = i / 40, xx = -18 + u * 36, yy = 9.6 - Math.sin(u * Math.PI * 4) ** 2 * 0.7;
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), MAT(i % 2 ? "#2f8f4a" : "#3aa055", 0.8)); b.position.set(xx, yy, -10.5); g.add(b);
        if (i % 4 === 2) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), new THREE.MeshStandardMaterial({ color: ["#ffd23a", "#e8333a", "#3a8cff"][i % 3], emissive: ["#ffd23a", "#e8333a", "#3a8cff"][i % 3], emissiveIntensity: 0.6 })); l.position.set(xx, yy - 0.35, -10.1); g.add(l); } } }
    for (const [x, c] of [[6, "#e8333a"], [10, "#2f8f4a"]]) { caixa(g, 2.4, 1.8, 0.1, "#ffffff", x, 6.0, -10.75); caixa(g, 2.0, 1.4, 0.12, c, x, 6.0, -10.72); }
    const sofa = poltrona({ cor: "#2f8f4a" }); sofa.scale.set(2.2, 1, 1); sofa.position.set(11, 0, -8.6); g.add(sofa);
    planta(g, -18.5, -8.5, 1.3);
    pendente(g, 0, -2, 8.2);
  }, "#e9c79a"),
  // escada da casa subindo para o 2º andar (mezanino à esquerda); a escada em si vem do roteiro (objeto "escada", topo em y 5.5, x -3.6)
  escada_casa: interior("escada_casa", (g) => {
    piso(g, "madeira"); caixa(g, 44, 11, 0.4, "#efe0cc", 0, 5.5, -11); paredeLateral(g, -21, "#eadbc6"); paredeLateral(g, 21, "#eadbc6");
    caixa(g, 44, 0.3, 0.45, "#ffffff", 0, 0.15, -10.8);
    // 2º andar: laje do mezanino, com borda clara e guarda-corpo de madeira
    caixa(g, 17.4, 0.5, 12.6, "#b98a5a", -12.3, 5.25, -4.7, 0.8);
    caixa(g, 17.4, 0.12, 0.3, "#ffffff", -12.3, 5.0, 1.45);
    caixa(g, 17.0, 0.14, 0.18, "#8a6038", -12.3, 7.0, 1.3);
    for (let x = -20.6; x <= -4.0; x += 1.1) caixa(g, 0.1, 1.5, 0.1, "#8a6038", x, 6.25, 1.3);
    caixa(g, 0.14, 1.6, 0.14, "#8a6038", -3.7, 6.3, 1.3);
    // porta do quarto lá em cima e quadro
    caixa(g, 2.6, 4.0, 0.12, "#ffffff", -12, 7.5, -10.72); caixa(g, 2.2, 3.7, 0.14, "#a8744a", -12, 7.4, -10.7);
    const mac = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), MAT("#e0b040", 0.3)); mac.position.set(-11.3, 7.2, -10.6); g.add(mac);
    for (const [x, y, c] of [[-1, 4.0, "#e0a526"], [1.6, 3.0, "#5d7fa8"]]) { caixa(g, 1.8, 1.4, 0.1, "#ffffff", x, y, -10.75); caixa(g, 1.5, 1.1, 0.12, c, x, y, -10.72); }
    // térreo: aparador com vaso, planta
    caixa(g, 3.2, 1.6, 1.0, "#a8744a", 10, 0.8, -9.8, 0.8); planta(g, 14, -8.5, 1.3);
    // TV em cima do aparador (tela clara: paisagem com céu, morro e sol)
    caixa(g, 0.9, 0.12, 0.5, "#2a2a2a", 10, 1.66, -9.9, 0.4); caixa(g, 0.18, 0.45, 0.14, "#2a2a2a", 10, 1.9, -10.0, 0.4);
    caixa(g, 3.6, 2.15, 0.14, "#1b1c1e", 10, 3.15, -10.05, 0.35);
    { const tela = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.95), new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement("canvas"); c.width = 512; c.height = 294; const x = c.getContext("2d");
        const gr = x.createLinearGradient(0, 0, 0, 294); gr.addColorStop(0, "#7cc4f0"); gr.addColorStop(1, "#d8eefa"); x.fillStyle = gr; x.fillRect(0, 0, 512, 294);
        x.fillStyle = "#ffd85a"; x.beginPath(); x.arc(400, 80, 34, 0, 7); x.fill();
        x.fillStyle = "#7cc36a"; x.beginPath(); x.ellipse(150, 300, 260, 110, 0, 0, 7); x.fill(); x.fillStyle = "#5aa84f"; x.beginPath(); x.ellipse(420, 310, 230, 90, 0, 0, 7); x.fill();
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() }));
      tela.position.set(10, 3.15, -9.97); g.add(tela); }
    pendente(g, 6, -2, 9.6);
  }, "#efe0cc"),
});
// fachada da DoctorFit (a partir da foto da usuária): cortina de vidro em cima, placa grafite com a logo,
// vão aberto com moldura bronze; dentro, grama verde com faixas brancas, parede preta com a frase em lima,
// parede lima no fundo, balcão de atendimento, tapete preto com bosu, kettlebell e halteres
function canvasTex(w, h, desenho) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); desenho(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}
function fachadaDoctorfit({ larg = 9.4, vao = 8.0, altVao = 5.2, faixa = 3.4, vidro = 3.0, prof = 9 } = {}) {
  const g = new THREE.Group(), fz = prof / 2, e = 0.25, LIMA = "#b8e000", GRAF = "#45484c";
  const F = (p, s, it = "") => `${it}${p} ${s}px Poppins, "Arial Black", Arial, sans-serif`;
  const yF = altVao + 0.35, alt = yF + faixa + vidro;
  // --- interior (caixa oca) ---
  caixa(g, larg - 0.2, 0.06, prof, "#2f9e3c", 0, 0.03, 0, 0.95); // grama sintética
  for (const lx of [-0.9, 1.3]) caixa(g, 0.12, 0.02, prof - 0.4, "#f4f4f0", lx, 0.07, 0, 0.6); // faixas brancas
  for (let k = 0; k < 8; k++) caixa(g, 0.75, 0.025, 0.06, "#f2c400", 0.2, 0.075, fz - 0.9 - k * 0.75, 0.5); // escada de agilidade
  for (const sx of [-0.38, 0.38]) caixa(g, 0.04, 0.025, 6, "#111111", 0.2 + sx, 0.073, fz - 3.5, 0.5);
  caixa(g, larg - 0.6, yF + faixa, e, "#d9f53a", 0, (yF + faixa) / 2, -fz, 0.8); // fundo lima
  // parede esquerda preta, com a frase e duas faixas lima
  const pe = caixa(g, e, altVao + 0.4, prof - 1, "#1d1e1d", -larg / 2 + 0.6, (altVao + 0.4) / 2, 0, 0.85);
  const frase = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.4), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.6, map: canvasTex(920, 480, (x) => {
    x.fillStyle = LIMA; x.textBaseline = "top"; x.textAlign = "left";
    [["SEJA MAIS ", "FORTE"], ["QUE ", "SUA MELHOR"], ["", "DESCULPA"]].forEach(([a, b], i) => { x.font = F(600, 118); x.fillText(a, 10, 10 + i * 152); const w = x.measureText(a).width; x.font = F(800, 118); x.fillText(b, 10 + w, 10 + i * 152); });
  }) }));
  frase.rotation.y = Math.PI / 2; frase.position.set(-larg / 2 + 0.6 + e / 2 + 0.01, 3.6, -0.6); g.add(frase);
  for (const yy of [1.55, 1.85]) { const s = caixa(g, 0.02, 0.14, prof - 0.4, LIMA, -larg / 2 + 0.6 + e / 2 + 0.01, yy, 0, 0.6); }
  caixa(g, e, altVao + 0.4, prof - 1, "#ecedee", larg / 2 - 0.6, (altVao + 0.4) / 2, 0, 0.85); // parede direita clara
  caixa(g, larg - 2.2, e, prof - 1, "#f4f5f6", 0, altVao + 0.4, -0.5, 0.8); // teto (recuado da fachada)
  const luz = new THREE.Mesh(new THREE.PlaneGeometry(larg - 2, prof - 1), new THREE.MeshBasicMaterial({ color: "#fdfdf8" })); luz.rotation.x = Math.PI / 2; luz.position.set(0, altVao + 0.27, 0); g.add(luz);
  caixa(g, 0.08, 0.08, prof - 1.5, "#1a1a1a", -2.2, altVao + 0.22, 0, 0.5); // trilho de spots
  for (let k = 0; k < 6; k++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.32, 12), MAT("#151515", 0.4)); s.position.set(-2.2, altVao + 0.02, fz - 1.2 - k * 1.3); s.rotation.x = 0.4; g.add(s); }
  // balcão de atendimento (cinza) com o nome
  const bx = -larg / 2 + 1.9, bz = fz - 1.6;
  caixa(g, 2.1, 2.1, 1.0, "#5c6066", bx, 1.05, bz, 0.7);
  const bt = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.62), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.6, map: canvasTex(640, 200, (x) => {
    x.textAlign = "center"; x.textBaseline = "middle"; x.font = F(800, 62, "italic "); x.fillStyle = "#ffffff"; x.fillText("ATENDIMENTO", 320, 55); x.fillStyle = LIMA; x.fillText("DOCTORFIT", 320, 140);
  }) })); bt.position.set(bx, 1.55, bz + 0.51); g.add(bt);
  caixa(g, 1.1, 0.9, 0.9, "#c8955a", bx + 0.6, 0.45, bz - 1.6, 0.8); // caixote de madeira
  // tapete preto com bosu, kettlebell e halteres; rack no fundo
  caixa(g, 2.6, 0.05, 4.2, "#222326", 2.6, 0.08, fz - 3.2, 0.9);
  const bosu = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), MAT("#2f7fe0", 0.4)); bosu.position.set(2.5, 0.1, fz - 4.0); g.add(bosu);
  caixa(g, 1.3, 0.08, 1.3, "#222", 2.5, 0.12, fz - 4.0, 0.6);
  const kb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), MAT("#1b1b1b", 0.5)); kb.position.set(2.7, 0.42, fz - 2.8); g.add(kb);
  const al = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 8, 16, Math.PI), MAT("#1b1b1b", 0.5)); al.position.set(2.7, 0.68, fz - 2.8); g.add(al);
  for (const dz of [0, 0.5]) { caixa(g, 0.5, 0.08, 0.08, "#333", 3.2, 0.3, fz - 1.7 - dz, 0.5); for (const sx of [-0.25, 0.25]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.14, 14), MAT("#1b1b1b", 0.5)); p.rotation.z = Math.PI / 2; p.position.set(3.2 + sx, 0.3, fz - 1.7 - dz); g.add(p); } }
  for (const sx of [-1, 1]) caixa(g, 0.14, 3.6, 0.14, "#2a2a2a", 2.4 + sx * 0.9, 1.8, -fz + 1.2, 0.5); // rack
  caixa(g, 2.0, 0.12, 0.12, "#2a2a2a", 2.4, 3.5, -fz + 1.2, 0.5);
  // halteres no suporte, junto à parede preta
  caixa(g, 0.5, 0.8, 1.6, "#2a2a2a", -larg / 2 + 1.1, 0.4, -1.0, 0.6);
  // --- frente ---
  const vidroM = new THREE.MeshStandardMaterial({ color: "#9cc3dd", roughness: 0.1, metalness: 0.3 });
  for (const sx of [-1, 1]) caixa(g, (larg - vao) / 2, yF, e, GRAF, sx * (vao / 2 + (larg - vao) / 4), yF / 2, fz - e / 2, 0.7); // pilares
  caixa(g, larg, 0.35, e, GRAF, 0, altVao + 0.175, fz - e / 2, 0.7);
  for (const [w, h, x, y] of [[vao + 0.3, 0.18, 0, altVao + 0.09], [0.18, altVao, -vao / 2 - 0.09, altVao / 2], [0.18, altVao, vao / 2 + 0.09, altVao / 2]]) caixa(g, w, h, 0.35, "#8a7656", x, y, fz, 0.35); // moldura bronze
  // placa grafite em dois painéis, com a logo e os textos
  caixa(g, larg + 0.2, faixa, 0.4, GRAF, 0, yF + faixa / 2, fz, 0.6);
  caixa(g, 0.05, faixa, 0.42, "#2c2e31", 0.6, yF + faixa / 2, fz, 0.6);
  const lw = larg * 0.66, lh = lw * 148 / 586, logo = new THREE.TextureLoader().load("motor/lib/logo_doctorfit.png"); logo.colorSpace = THREE.SRGBColorSpace; logo.anisotropy = 16;
  const ly = yF + faixa * 0.64;
  const sLogo = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), new THREE.MeshBasicMaterial({ map: logo, transparent: true, color: "#1f2022" })); sLogo.position.set(0.3 + 0.07, ly - 0.07, fz + 0.21); g.add(sLogo); // sombra da letra (relevo)
  const fLogo = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), new THREE.MeshBasicMaterial({ map: logo, transparent: true })); fLogo.position.set(0.3, ly, fz + 0.26); g.add(fLogo);
  const txt = new THREE.Mesh(new THREE.PlaneGeometry(larg, faixa * 0.42), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(1440, Math.round(1440 * faixa * 0.42 / larg), (x, w, h) => {
    x.textBaseline = "middle"; x.font = F(800, 62, "italic "); x.fillStyle = LIMA; x.textAlign = "left";
    x.fillText("TREINAMENTO", 70, h * 0.36); x.fillText("PERSONALIZADO", 70, h * 0.72);
    x.textAlign = "right"; x.fillStyle = "#ffffff"; x.fillText("AGENDE SUA AULA", w - 70, h * 0.3); x.fillStyle = LIMA; x.fillText("(48) 99169-6941", w - 70, h * 0.68);
  }) })); txt.position.set(0, yF + faixa * 0.23, fz + 0.21); g.add(txt);
  // cortina de vidro em cima, com montantes
  caixa(g, larg, vidro, 0.3, "#3b4f60", 0, yF + faixa + vidro / 2, fz - 0.1, 0.3).material = vidroM;
  for (let i = 0; i <= 4; i++) caixa(g, 0.1, vidro, 0.36, "#2a2c2f", -larg / 2 + i * larg / 4, yF + faixa + vidro / 2, fz - 0.05, 0.4);
  caixa(g, larg, 0.1, 0.36, "#2a2c2f", 0, yF + faixa + vidro * 0.55, fz - 0.05, 0.4);
  caixa(g, larg, 0.2, 0.4, "#2a2c2f", 0, alt, fz - 0.05, 0.4);
  for (const sx of [-1, 1]) caixa(g, e, alt, prof - 0.6, GRAF, sx * (larg / 2 - e / 2), alt / 2, -0.3, 0.7); // laterais (recuadas)
  // degrau / calçada de entrada
  caixa(g, larg + 1, 0.14, 1.2, "#c9c4ba", 0, 0.07, fz + 0.6, 0.9);
  return sombra(g);
}
registrarObjetos({ fachada_doctorfit: (p) => fachadaDoctorfit(p) });
// bengala de madeira (origem na ponta de baixo, no chão): haste, ponteira de borracha e cabo curvo
function bengala({ cor = "#8a5a32", alt = 1.95 } = {}) {
  const g = new THREE.Group();
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, alt, 12), MAT(cor, 0.5)); h.position.y = alt / 2; g.add(h);
  const pt = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.12, 12), MAT("#222", 0.8)); pt.position.y = 0.06; g.add(pt);
  const cabo = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.055, 10, 18, Math.PI), MAT(cor, 0.5)); cabo.position.set(0.2, alt, 0); g.add(cabo);
  return sombra(g);
}
// placar de idade elaborado: totem grafite com cabeçalho lima, dois cartões de virar (flip) que contam
// a idade de um em um, "ANOS", e uma linha do tempo 30→70 que enche em lima com um marcador.
// anim "progresso" (u 0→1) conta de "de" até "ate".
function placarIdade({ de = 30, ate = 70, larg = 3.0 } = {}) {
  const g = new THREE.Group(), LIMA = "#c6ee00", F = (p, s) => `${p} ${s}px Poppins, "Arial Black", Arial, sans-serif`;
  const H = larg * 1.18, y0 = 1.9 + H / 2;
  const tex = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); f(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
  // pé e poste
  const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.16, 28), MAT("#2c2f33", 0.5)); pe.position.y = 0.08; g.add(pe);
  caixa(g, 0.22, 1.9, 0.22, "#3a3d42", 0, 0.95, 0, 0.4);
  // painel com borda lima
  caixa(g, larg + 0.22, H + 0.22, 0.3, LIMA, 0, y0, -0.02, 0.5);
  caixa(g, larg, H, 0.34, "#26292c", 0, y0, 0, 0.6);
  const zf = 0.18;
  const cab = new THREE.Mesh(new THREE.PlaneGeometry(larg * 0.9, H * 0.17), new THREE.MeshBasicMaterial({ transparent: true, map: tex(640, 140, (x, w, h) => { x.fillStyle = LIMA; x.textAlign = "center"; x.textBaseline = "middle"; x.font = F(900, 96); x.fillText("IDADE", w / 2, h / 2 + 4); }) }));
  cab.position.set(0, y0 + H * 0.38, zf); g.add(cab);
  // dígitos: textura por algarismo, cartão escuro com vinco no meio
  const dig = []; for (let n = 0; n < 10; n++) dig.push(tex(256, 352, (x, w, h) => { x.fillStyle = "#111315"; x.beginPath(); x.roundRect(0, 0, w, h, 26); x.fill(); x.fillStyle = "#ffffff"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = F(800, 300); x.fillText(String(n), w / 2, h / 2 + 14); x.fillStyle = "rgba(0,0,0,.55)"; x.fillRect(0, h / 2 - 3, w, 6); }));
  const cw = larg * 0.33, ch = cw * 352 / 256, cy = y0 + H * 0.06;
  const cartoes = [-1, 1].map((sx) => {
    const base = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch), new THREE.MeshBasicMaterial({ map: dig[0] })); base.position.set(sx * cw * 0.56, cy, zf); g.add(base);
    // aba que vira (metade de cima caindo sobre o número novo)
    const piv = new THREE.Group(); piv.position.set(sx * cw * 0.56, cy, zf + 0.02); g.add(piv);
    const aba = new THREE.Mesh(new THREE.PlaneGeometry(cw, ch / 2), new THREE.MeshBasicMaterial({ map: dig[0].clone() })); aba.position.y = ch / 4; piv.add(aba);
    aba.material.map.repeat.set(1, 0.5); aba.material.map.offset.set(0, 0.5); aba.material.map.needsUpdate = true;
    return { base, piv, aba };
  });
  const anos = new THREE.Mesh(new THREE.PlaneGeometry(larg * 0.5, H * 0.1), new THREE.MeshBasicMaterial({ transparent: true, map: tex(400, 90, (x, w, h) => { x.fillStyle = "#ffffff"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = F(700, 62); x.fillText("ANOS", w / 2, h / 2 + 3); }) }));
  anos.position.set(0, y0 - H * 0.2, zf); g.add(anos);
  // linha do tempo
  const lw = larg * 0.82, ly = y0 - H * 0.33;
  caixa(g, lw, 0.12, 0.06, "#4a4e54", 0, ly, zf, 0.6);
  const ench = new THREE.Group(); ench.position.set(-lw / 2, ly, zf + 0.02); g.add(ench);
  const barra = caixa(ench, lw, 0.14, 0.06, LIMA, lw / 2, 0, 0, 0.4);
  const marca = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), MAT("#ffffff", 0.3)); marca.position.set(-lw / 2, ly, zf + 0.06); g.add(marca);
  const rot = new THREE.Mesh(new THREE.PlaneGeometry(lw * 1.12, H * 0.08), new THREE.MeshBasicMaterial({ transparent: true, map: tex(800, 70, (x, w, h) => { x.fillStyle = "#c8ccd2"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = F(700, 40); for (let k = 0; k <= 4; k++) x.fillText(String(de + k * (ate - de) / 4), w * (0.054 + k * 0.223), h / 2); }) }));
  rot.position.set(0, ly - 0.24, zf); g.add(rot);
  const mostra = (c, n, flip) => {
    c.base.material.map = dig[n]; // número novo embaixo
    const velho = flip > 0 ? (n + 9) % 10 : n; // a aba de cima ainda mostra o número velho caindo
    c.aba.material.map.image = dig[flip > 0 ? velho : n].image; c.aba.material.map.needsUpdate = true;
    c.piv.rotation.x = flip > 0 ? (1 - flip) * 1.5 : 0; // flip: 1 → aba reta (número velho), 0 → caiu para a frente
    c.piv.visible = flip > 0;
  };
  g.userData.progresso = (u) => {
    const a = de + (ate - de) * u, n = Math.min(ate, Math.floor(a + 1e-6));
    const fr = a - n, fl = u > 0 && u < 1 && fr < 0.45 && n > de ? 1 - fr / 0.45 : 0;
    const dez = Math.floor(n / 10), un = n % 10;
    const mudouDez = un === 0 && fl > 0;
    mostra(cartoes[0], dez % 10, mudouDez ? fl : 0);
    mostra(cartoes[1], un, fl);
    ench.scale.x = Math.max(0.0001, u); marca.position.x = -lw / 2 + lw * u;
  };
  g.userData.progresso(0);
  return sombra(g);
}
registrarObjetos({ bengala: (p) => bengala(p), placar_idade: (p) => placarIdade(p) });
// banco de praça: ripas de madeira no assento e no encosto, pés de ferro
function bancoPraca({ larg = 3.2, cor = "#b8743e" } = {}) {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) caixa(g, larg, 0.1, 0.22, i % 2 ? cor : escurece(cor, 0.9), 0, 1.0, -0.36 + i * 0.25, 0.7); // assento
  for (let i = 0; i < 3; i++) { const r = caixa(g, larg, 0.22, 0.08, i % 2 ? cor : escurece(cor, 0.9), 0, 1.35 + i * 0.3, -0.55 - i * 0.04, 0.7); r.rotation.x = -0.15; } // encosto
  for (const sx of [-1, 1]) { const x = sx * (larg / 2 - 0.25);
    caixa(g, 0.1, 1.0, 0.1, "#2e3136", x, 0.5, 0.35, 0.4); caixa(g, 0.1, 2.05, 0.1, "#2e3136", x, 1.02, -0.5, 0.4); caixa(g, 0.1, 0.1, 1.0, "#2e3136", x, 0.92, -0.05, 0.4);
    caixa(g, 0.1, 0.1, 0.9, "#2e3136", x, 1.25, -0.05, 0.4); } // pés e braços
  return sombra(g);
}
// vaso grande com planta (folhas em cone)
function vasoPlanta({ cor = "#d9cbb3", s = 1.3 } = {}) {
  const g = new THREE.Group();
  const v = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * s, 0.42 * s, 1.0 * s, 18), MAT(cor, 0.7)); v.position.y = 0.5 * s; g.add(v);
  const terra = new THREE.Mesh(new THREE.CylinderGeometry(0.5 * s, 0.5 * s, 0.05, 18), MAT("#5a3d26")); terra.position.y = 0.98 * s; g.add(terra);
  for (let k = 0; k < 7; k++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.22 * s, 1.5 * s, 6), MAT(["#3f8f4a", "#4fa358", "#2f7d3d"][k % 3], 0.7)); f.position.set(Math.sin(k * 0.9) * 0.22 * s, 1.65 * s, Math.cos(k * 0.9) * 0.22 * s); f.rotation.set(Math.cos(k * 0.9) * 0.35, 0, -Math.sin(k * 0.9) * 0.35); g.add(f); }
  return sombra(g);
}
registrarObjetos({ banco_praca: (p) => bancoPraca(p), vaso_planta: (p) => vasoPlanta(p) });
// linha do tempo das idades: as idades (30, 40, ... 70) deslizam numa faixa e param uma a uma no anel lima do centro;
// embaixo, uma linha com uma bolinha por idade enche de lima. anim "progresso" (u 0→1).
function linhaIdades({ idades = [30, 40, 50, 60, 70], larg = 3.6, parede = false, centro = 5.8 } = {}) { // parede: quadro pendurado (sem pé), centro = altura do meio
  const g = new THREE.Group(), LIMA = "#a9d400", F = (p, s) => `${p} ${s}px Poppins, "Arial Black", Arial, sans-serif`;
  const tex = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); f(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
  const H = larg * 0.78, y0 = parede ? centro : 1.8 + H / 2, zf = 0.19, n = idades.length;
  if (!parede) { const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.16, 28), MAT("#cfd3d6", 0.5)); pe.position.y = 0.08; g.add(pe);
  caixa(g, 0.22, 1.8, 0.22, "#b9bec2", 0, 0.9, 0, 0.4); }
  else caixa(g, larg + 0.5, H + 0.5, 0.22, "#4a4f55", 0, y0, -0.08, 0.5); // moldura do quadro
  caixa(g, larg + 0.14, H + 0.14, 0.3, LIMA, 0, y0, -0.02, 0.5);
  caixa(g, larg, H, 0.34, "#fbfbf8", 0, y0, 0, 0.6);
  const cab = new THREE.Mesh(new THREE.PlaneGeometry(larg * 0.6, H * 0.15), new THREE.MeshBasicMaterial({ transparent: true, map: tex(600, 120, (x, w, h) => { x.fillStyle = "#3a3f45"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = F(900, 84); x.fillText("IDADE", w / 2, h / 2 + 4); }) }));
  cab.position.set(0, y0 + H * 0.37, zf); g.add(cab);
  // anel fixo no centro
  const cy = y0 + H * 0.04, R0 = H * 0.25;
  const anel = new THREE.Mesh(new THREE.RingGeometry(R0 * 0.9, R0, 48), new THREE.MeshBasicMaterial({ color: LIMA })); anel.position.set(0, cy, zf + 0.01); g.add(anel);
  const disco = new THREE.Mesh(new THREE.CircleGeometry(R0 * 0.9, 48), new THREE.MeshBasicMaterial({ color: "#f1f9d2" })); disco.position.set(0, cy, zf); g.add(disco);
  // fichas das idades (deslizam)
  const sp = larg * 0.36;
  const fichas = idades.map((a) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(R0 * 1.6, R0 * 1.0), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(320, 200, (x, w, h) => { x.fillStyle = "#2c3136"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = F(800, 170); x.fillText(String(a), w / 2, h / 2 + 10); }) })); m.position.set(0, cy, zf + 0.03); g.add(m); return m; });
  const anos = new THREE.Mesh(new THREE.PlaneGeometry(larg * 0.4, H * 0.09), new THREE.MeshBasicMaterial({ transparent: true, map: tex(400, 90, (x, w, h) => { x.fillStyle = "#6a7178"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = F(700, 60); x.fillText("ANOS", w / 2, h / 2 + 3); }) }));
  anos.position.set(0, cy - R0 - H * 0.07, zf); g.add(anos);
  // linha de baixo com bolinhas
  const lw = larg * 0.8, ly = y0 - H * 0.36;
  caixa(g, lw, 0.08, 0.05, "#dfe2e5", 0, ly, zf, 0.6);
  const ench = new THREE.Group(); ench.position.set(-lw / 2, ly, zf + 0.01); g.add(ench); caixa(ench, lw, 0.1, 0.05, LIMA, lw / 2, 0, 0, 0.4);
  const bolas = idades.map((a, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), MAT("#d3d7db", 0.4)); b.position.set(-lw / 2 + lw * i / (n - 1), ly, zf + 0.05); g.add(b); return b; });
  const limaM = MAT(LIMA, 0.4), cinzaM = bolas[0].material;
  g.userData.progresso = (u) => {
    const seg = u * (n - 1), i = Math.min(n - 2, Math.floor(seg)), f = seg - i;
    const k = Math.min(1, Math.max(0, (f - 0.3) / 0.7)), p = u >= 1 ? n - 1 : i + k * k * (3 - 2 * k); // para em cada idade e desliza para a próxima
    fichas.forEach((m, j) => { const d = j - p, ad = Math.abs(d);
      m.position.x = d * sp; const s = Math.max(0.0001, 1 - Math.min(1, ad) * 0.45); m.scale.setScalar(s);
      m.material.opacity = Math.max(0, 1 - ad * 0.62); m.visible = ad < 1.65; });
    ench.scale.x = Math.max(0.0001, p / (n - 1));
    bolas.forEach((b, j) => { const on = j <= p + 0.02; b.material = on ? limaM : cinzaM; b.scale.setScalar(Math.abs(j - p) < 0.15 ? 1.5 : 1); });
  };
  g.userData.progresso(0);
  return sombra(g);
}
registrarObjetos({ linha_idades: (p) => linhaIdades(p) });
// ---- Natal: árvore enfeitada, presentes, saco do Papai Noel e cordão de luzes
function arvoreNatal({ alt = 5.2, cor = "#2f8f4a" } = {}) {
  const g = new THREE.Group();
  caixa(g, 0.5, 0.7, 0.5, "#7a4a26", 0, 0.35, 0, 0.8);
  const vaso = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.6, 0.8, 20), MAT("#c8202a", 0.5)); vaso.position.y = 0.4; g.add(vaso);
  const camadas = 4, cores = ["#e0302f", "#f2c230", "#ffffff", "#3a7bd5", "#c6ee00"];
  for (let i = 0; i < camadas; i++) {
    const r = 1.9 - i * 0.38, h = 1.7, y = 0.9 + i * (alt - 1.6) / camadas + h / 2;
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), MAT(i % 2 ? cor : escurece(cor, 0.88), 0.8)); c.position.y = y; g.add(c);
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + i, rr = r * 0.82; const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), MAT(cores[(k + i) % 5], 0.25)); b.position.set(Math.cos(a) * rr, y - h * 0.38, Math.sin(a) * rr); g.add(b); }
  }
  const est = new THREE.Mesh(new THREE.OctahedronGeometry(0.42), new THREE.MeshStandardMaterial({ color: "#ffd23f", emissive: "#ffb800", emissiveIntensity: 0.6, roughness: 0.3 })); est.position.y = alt + 0.75; est.scale.z = 0.45; g.add(est);
  return sombra(g);
}
function presente({ cor = "#d3242b", fita = "#f2c230", lado = 0.9, alt = 0.8 } = {}) {
  const g = new THREE.Group();
  caixa(g, lado, alt, lado, cor, 0, alt / 2, 0, 0.6);
  caixa(g, lado + 0.02, alt + 0.02, 0.16, fita, 0, alt / 2, 0, 0.4); caixa(g, 0.16, alt + 0.02, lado + 0.02, fita, 0, alt / 2, 0, 0.4);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 8, 16), MAT(fita, 0.4)); l.position.set(s * 0.13, alt + 0.12, 0); l.rotation.set(0, Math.PI / 2, s * 0.5); g.add(l); }
  return sombra(g);
}
function sacoNoel({ cor = "#a8323a" } = {}) { // saco grande de presentes, amarrado em cima (origem no fundo)
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), MAT(cor, 0.85)); corpo.scale.set(1.0, 1.15, 0.9); corpo.position.y = 1.1; g.add(corpo);
  const boca = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.6, 0.55, 18), MAT(cor, 0.85)); boca.position.y = 2.35; g.add(boca);
  const corda = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 8, 20), MAT("#e8c27a", 0.6)); corda.rotation.x = Math.PI / 2; corda.position.y = 2.2; g.add(corda);
  [["#2f8f4a", -0.2], ["#3a7bd5", 0.18]].forEach(([c, x], k) => { const p = presente({ cor: c, fita: k ? "#ffffff" : "#f2c230", lado: 0.42, alt: 0.4 }); p.position.set(x, 2.5, 0); p.rotation.set(0.2, k, x); g.add(p); });
  return sombra(g);
}
function luzesNatal({ comp = 8, curva = 0.5 } = {}) { // cordão com lâmpadas coloridas (origem no meio, pendurado em x de -comp/2 a comp/2)
  const g = new THREE.Group(), cores = ["#ff3b3b", "#ffd23f", "#4fd16a", "#4aa3ff", "#c6ee00"], n = Math.round(comp / 0.5);
  const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, x = -comp / 2 + comp * u; pts.push(new THREE.Vector3(x, -Math.sin(Math.PI * ((u * 2) % 1)) * curva, 0)); }
  const fio = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.03, 6), MAT("#1f3a22", 0.6)); g.add(fio);
  for (let i = 0; i <= n; i++) { const u = i / n, x = -comp / 2 + comp * u, y = -Math.sin(Math.PI * ((u * 2) % 1)) * curva;
    const c = cores[i % 5]; const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.55, roughness: 0.3 })); b.scale.y = 1.35; b.position.set(x, y - 0.14, 0.02); g.add(b); }
  return g;
}
function guirlanda({ r = 0.9 } = {}) {
  const g = new THREE.Group();
  const anel = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.3, 12, 30), MAT("#2f8f4a", 0.85)); g.add(anel);
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(r * 0.12, 10, 8), MAT(k % 2 ? "#e0302f" : "#f2c230", 0.3)); b.position.set(Math.cos(a) * r, Math.sin(a) * r, r * 0.25); g.add(b); }
  const laco = new THREE.Mesh(new THREE.TorusGeometry(r * 0.22, r * 0.08, 8, 16), MAT("#d3242b", 0.4)); laco.position.set(0, -r, r * 0.3); g.add(laco);
  return sombra(g);
}
registrarObjetos({ arvore_natal: (p) => arvoreNatal(p), presente: (p) => presente(p), saco_noel: (p) => sacoNoel(p), luzes_natal: (p) => luzesNatal(p), guirlanda: (p) => guirlanda(p) });

// ---- coluna vertebral 3D (modelo anatômico flutuando): cervical, torácica, lombar destacada, sacro
// props: estado "normal" | "dor" (lombar vermelha brilhando) | "ok" (lombar limão)
function colunaVertebral({ estado = "normal", curva = 0 } = {}) {
  // vértebras encadeadas: cada uma é filha da de baixo, então "curva" (rad no total) dobra a coluna inteira para a frente
  const g = new THREE.Group(), osso = MAT("#f1e6cf", 0.55), disco = MAT("#9fd0e8", 0.4);
  const corL = estado === "dor" ? "#e8453c" : estado === "ok" ? "#b8e000" : "#f1e6cf";
  const ossoL = new THREE.MeshStandardMaterial({ color: corL, roughness: 0.45, emissive: estado === "normal" ? "#000000" : corL, emissiveIntensity: estado === "dor" ? 0.45 : estado === "ok" ? 0.3 : 0 });
  const total = 24, tam = (i) => i < 7 ? 0.2 + i * 0.008 : i < 19 ? 0.27 + (i - 7) * 0.008 : 0.4 + (i - 19) * 0.015;
  // sacro e bacia na base
  const sacro = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.1, 3), osso); sacro.rotation.x = Math.PI; sacro.scale.z = 0.5; sacro.position.set(0, 0.95, -0.05); g.add(sacro);
  for (const s of [-1, 1]) { const il = new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 14), osso); il.scale.set(0.9, 0.85, 0.32); il.position.set(s * 0.9, 1.05, -0.05); il.rotation.z = s * 0.4; g.add(il); }
  let pai = new THREE.Group(); pai.position.y = 1.4; g.add(pai); let alt = 0;
  for (let n = 0; n < total; n++) {
    const i = total - 1 - n, r = tam(i), h = r * 0.62, lomb = i >= 19, m = lomb ? ossoL : osso;
    const v = new THREE.Group(); v.position.y = alt; v.rotation.x = curva / total + Math.cos((n / (total - 1)) * Math.PI * 2) * 0.035; pai.add(v);
    const corpoV = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, h, 20), m); corpoV.position.y = h / 2; v.add(corpoV);
    const esp = new THREE.Mesh(new THREE.BoxGeometry(r * 0.35, h * 0.7, r * 1.4), m); esp.position.set(0, h * 0.35, -r * 1.35); esp.rotation.x = -0.35; v.add(esp);
    for (const s of [-1, 1]) { const tr = new THREE.Mesh(new THREE.BoxGeometry(r * 1.1, h * 0.45, r * 0.35), m); tr.position.set(s * r * 1.15, h / 2, -r * 0.7); tr.rotation.z = s * 0.15; v.add(tr); }
    if (n < total - 1) { const d = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.92, h * 0.32, 18), disco); d.position.y = h + h * 0.16; v.add(d); }
    if (n === 2 && estado !== "normal") { const anel = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.05, 10, 40), new THREE.MeshBasicMaterial({ color: corL, transparent: true, opacity: 0.85 })); anel.rotation.x = Math.PI / 2; anel.position.y = h / 2; v.add(anel); }
    pai = v; alt = h * 1.32;
  }
  const cr = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 18), osso); cr.position.set(0, alt + 0.55, 0.1); cr.scale.set(0.9, 1, 1.05); pai.add(cr);
  return sombra(g);
}

// ---- trenó do Papai Noel
function treno() {
  const g = new THREE.Group(), vm = MAT("#c8202a", 0.45), ouro = MAT("#e6b93a", 0.3);
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 3.6), vm); corpo.position.set(0, 1.25, 0); g.add(corpo);
  const frente = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 2.4, 24, 1, false, 0, Math.PI), vm); frente.rotation.z = Math.PI / 2; frente.position.set(0, 1.6, 1.8); g.add(frente);
  const encosto = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.6, 0.35), vm); encosto.position.set(0, 2.1, -1.65); g.add(encosto);
  const assento = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.3, 1.4), MAT("#1f6b3a", 0.8)); assento.position.set(0, 1.85, -0.8); g.add(assento);
  caixa(g, 2.5, 0.12, 3.7, "#e6b93a", 0, 1.82, 0, 0.3); caixa(g, 2.5, 0.12, 0.42, "#e6b93a", 0, 2.92, -1.65, 0.3);
  for (const s of [-1, 1]) {
    const pat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 4.4), ouro); pat.position.set(s * 1.0, 0.1, 0); g.add(pat);
    const curva = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.07, 8, 20, Math.PI * 1.3), ouro); curva.rotation.set(0, Math.PI / 2, 0); curva.position.set(s * 1.0, 0.55, 2.2); g.add(curva);
    for (const z of [-1.2, 1.0]) caixa(g, 0.1, 0.65, 0.1, "#e6b93a", s * 1.0, 0.45, z, 0.3);
  }
  [["#2f8f4a", -0.5, -0.9], ["#3a7bd5", 0.45, -0.7], ["#f2c230", 0, -1.2]].forEach(([c, x, z], k) => { const p = presente({ cor: c, fita: k === 2 ? "#d3242b" : "#ffffff", lado: 0.7, alt: 0.6 }); p.position.set(x, 2.0, z); p.rotation.y = k; g.add(p); });
  return sombra(g);
}

// ---- lareira de tijolos com a chaminé subindo até o teto (o Papai Noel sai por ela dentro da academia)
function lareira() {
  const g = new THREE.Group(), tij = MAT("#b8623e", 0.85), pedra = MAT("#e9e3d6", 0.7);
  caixa(g, 1.0, 3.6, 2.2, "#b8623e", -1.9, 1.8, 0); caixa(g, 1.0, 3.6, 2.2, "#b8623e", 1.9, 1.8, 0);
  caixa(g, 4.8, 0.5, 2.5, "#e9e3d6", 0, 3.85, 0.05, 0.7); // consolo
  caixa(g, 4.2, 9, 1.9, "#b8623e", 0, 4.1 + 4.5, -0.1); // chaminé até o teto (esconde quem desce)
  caixa(g, 2.8, 3.6, 0.3, "#3a2a22", 0, 1.8, -1.0); // fundo escuro da boca
  caixa(g, 5.0, 0.25, 3.0, "#e9e3d6", 0, 0.12, 0.3, 0.7); // soleira
  // fogo apagado? não: brasas suaves e lenha
  for (const x of [-0.5, 0.4]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.2, 10), MAT("#6b4226")); l.rotation.z = Math.PI / 2; l.rotation.y = x; l.position.set(x * 0.4, 0.4, -0.4); g.add(l); }
  // meias de Natal penduradas no consolo
  ["#d3242b", "#2f8f4a", "#ccf200"].forEach((c, k) => { const x = -1.4 + k * 1.4; caixa(g, 0.45, 0.8, 0.12, c, x, 3.2, 1.2, 0.7); caixa(g, 0.55, 0.25, 0.14, "#fbfaf6", x, 3.55, 1.22, 0.9); caixa(g, 0.55, 0.3, 0.12, c, x + 0.15, 2.8, 1.2, 0.7); });
  const gl = guirlanda({ r: 0.55 }); gl.position.set(0, 6.0, 0.9); g.add(gl);
  return sombra(g);
}

// ---- chaminé no telhado da academia (aberta em cima; quem pula some lá dentro)
function chamineDoctorfit() {
  const g = new THREE.Group(), L = 2.3, H = 2.6, e = 0.28, tij = "#b8623e";
  caixa(g, L, H, e, tij, 0, H / 2, L / 2 - e / 2); caixa(g, L, H, e, tij, 0, H / 2, -L / 2 + e / 2);
  caixa(g, e, H, L, tij, L / 2 - e / 2, H / 2, 0); caixa(g, e, H, L, tij, -L / 2 + e / 2, H / 2, 0);
  const borda = MAT("#1d201c", 0.6);
  for (const [w, d, x, z] of [[L + 0.3, 0.4, 0, L / 2], [L + 0.3, 0.4, 0, -L / 2], [0.4, L + 0.3, L / 2, 0], [0.4, L + 0.3, -L / 2, 0]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.3, d), borda); b.position.set(x, H + 0.15, z); g.add(b); }
  caixa(g, L - 2 * e, 0.05, L - 2 * e, "#1a1210", 0, H - 0.9, 0, 0.9); // fundo escuro (parece fundo)
  for (let y = 0.45; y < H; y += 0.45) caixa(g, L + 0.02, 0.04, L + 0.02, "#9a4f31", 0, y, 0, 0.9); // juntas dos tijolos (sem escrita)
  return sombra(g);
}

function pinheiroNeve(s = 1, i = 0) {
  const g = new THREE.Group(); caixa(g, 0.35 * s, 1.0 * s, 0.35 * s, "#6b4226", 0, 0.5 * s, 0);
  for (let k = 0; k < 3; k++) { const r = (1.6 - k * 0.4) * s, h = 1.7 * s, y = (1.2 + k * 1.1) * s;
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), MAT(i % 2 ? "#2f7a46" : "#2a6e40", 0.85)); c.position.y = y + h / 2; g.add(c);
    const n = new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, h * 0.4, 8), MAT("#fbfdff", 0.9)); n.position.y = y + h * 0.82; g.add(n); }
  return sombra(g);
}

registrarObjetos({ coluna: (p) => colunaVertebral(p), treno: () => treno(), lareira: () => lareira(), chamine_doctorfit: () => chamineDoctorfit(), pinheiro_neve: (p) => pinheiroNeve(p.s || 1, p.i || 0) });

registrarCenarios({
  // Polo Norte de dia: chão de neve, pinheiros nevados, casinha de madeira (oficina) e morros brancos
  polo_norte: () => {
    const g = new THREE.Group();
    const neve = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), MAT("#f3f7fb", 0.95)); neve.rotation.x = -Math.PI / 2; g.add(neve);
    for (let k = 0; k < 14; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(14 + (k % 4) * 5, 24, 12), MAT("#eef4fa", 0.95)); m.scale.y = 0.35; m.position.set(-90 + k * 14, -2, -60 - (k % 3) * 18); g.add(m); }
    // oficina do Papai Noel: madeira vermelha, telhado branco de neve, porta verde, placa
    const of = new THREE.Group(); of.position.set(-6, 0, -12); g.add(of);
    caixa(of, 10, 5.5, 7, "#b5372f", 0, 2.75, 0, 0.8);
    for (let y = 0.6; y < 5.5; y += 0.7) caixa(of, 10.05, 0.06, 7.05, "#8e2a24", 0, y, 0, 0.8);
    for (const s of [-1, 1]) { const tl = new THREE.Mesh(new THREE.BoxGeometry(11, 0.5, 4.6), MAT("#fbfdff", 0.9)); tl.position.set(0, 6.6, s * 1.75); tl.rotation.x = s * 0.55; of.add(tl); }
    caixa(of, 1.8, 3.0, 0.15, "#2f6b3a", 1.8, 1.5, 3.55, 0.7); caixa(of, 0.2, 0.2, 0.2, "#e6b93a", 2.4, 1.5, 3.65, 0.3);
    for (const x of [-2.6]) { caixa(of, 2.0, 1.6, 0.12, "#ffe9a8", x, 3.0, 3.56, 0.3); caixa(of, 2.3, 0.2, 0.2, "#fbfdff", x, 2.15, 3.6, 0.9); }
    const t = texturaTexto(["OFICINA DO NOEL"], { bg: "#fbf6ea", fg: "#b5372f", w: 1024, h: 200, fs: 120 });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.17), new THREE.MeshStandardMaterial({ map: t })); pl.position.set(0, 4.7, 3.56); of.add(pl);
    caixa(of, 1.0, 2.0, 1.0, "#8e2a24", 3.2, 7.2, -1, 0.8); caixa(of, 1.2, 0.3, 1.2, "#fbfdff", 3.2, 8.3, -1, 0.9);
    // pinheiros
    const pos = [[-18, -8], [-15, -18], [10, -16], [14, -9], [18, -20], [-22, -24], [6, -26], [-11, -30], [24, -12], [-26, -12], [20, 2], [-21, 3]];
    pos.forEach(([x, z], i) => { const p = pinheiroNeve(1.2 + (i % 3) * 0.3, i); p.position.set(x, 0, z); g.add(p); });
    // pegadas e montinhos de neve
    for (let k = 0; k < 10; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.9 + (k % 3) * 0.4, 14, 8), MAT("#ffffff", 0.95)); m.scale.y = 0.4; m.position.set(-14 + k * 3.2, 0, -5 - (k % 2) * 2.5); g.add(m); }
    sombra(g); g.userData.ceu = ["#5aaee8", "#e3f2fb"]; return g;
  },
  // telhado da academia DoctorFit no centro da cidade (a cidade fica lá embaixo)
  telhado: () => {
    const g = new THREE.Group();
    const cidade = criarCenario("cidade_real"); cidade.position.y = -15; g.add(cidade);
    caixa(g, 60, 15, 40, "#2a2d2a", 0, -7.55, 12, 0.8); // prédio da academia (laje comprida para a frente: a câmera só vê telhado)
    caixa(g, 60.2, 0.1, 40.2, "#cfd2cc", 0, 0.0, 12, 0.95); // laje
    for (const [w, d, x, z] of [[60.4, 0.4, 0, -8.0], [0.4, 40.4, 30.0, 12], [0.4, 40.4, -30.0, 12]]) caixa(g, w, 0.7, d, "#ccf200", x, 0.35, z, 0.5); // mureta limão (sem a da frente: não corta o quadro)
    for (let k = 0; k < 4; k++) caixa(g, 1.6, 1.0, 1.2, "#e6e8e4", -6 + k * 0.1, 0.5, -6.5 + k * 1.6, 0.6); // ar-condicionado
    caixa(g, 2.5, 2.4, 2.5, "#e6e8e4", 6.5, 1.2, -6.0, 0.7); caixa(g, 2.7, 0.3, 2.7, "#c4c9d0", 6.5, 2.55, -6.0); // caixa-d'água
    const t = texturaTexto(["DOCTORFIT"], { bg: "#141613", fg: "#ccf200", w: 1024, h: 200, fs: 150 });
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.56), new THREE.MeshStandardMaterial({ map: t })); pl.position.set(0, -3.5, 6.02); g.add(pl);
    sombra(g); g.userData.ceu = ["#4d9fe0", "#d5ecf8"]; return g;
  },
});

// ---- rena (a da frente pode ter o nariz vermelho brilhante)
function rena({ nariz = false } = {}) {
  const g = new THREE.Group(), pelo = MAT("#8a5a34", 0.85), claro = MAT("#e9d6b8", 0.85), casco = MAT("#2a2018", 0.6), chif = MAT("#e2cfa6", 0.7);
  const corpo = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), pelo); corpo.scale.set(0.62, 0.62, 1.15); corpo.position.y = 1.75; g.add(corpo);
  const barriga = new THREE.Mesh(new THREE.SphereGeometry(0.9, 20, 14), claro); barriga.scale.set(0.5, 0.45, 0.95); barriga.position.set(0, 1.5, 0.05); g.add(barriga);
  for (const [x, z] of [[-0.32, 0.75], [0.32, 0.75], [-0.32, -0.75], [0.32, -0.75]]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 1.35, 10), pelo); p.position.set(x, 0.75, z); g.add(p);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.16, 10), casco); c.position.set(x, 0.08, z); g.add(c); }
  const pesc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 1.0, 12), pelo); pesc.position.set(0, 2.35, 0.95); pesc.rotation.x = 0.55; g.add(pesc);
  const cab = new THREE.Group(); cab.position.set(0, 2.85, 1.3); g.add(cab);
  const cr = new THREE.Mesh(new THREE.SphereGeometry(0.4, 20, 14), pelo); cr.scale.set(0.9, 0.9, 1.1); cab.add(cr);
  const foc = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), claro); foc.scale.set(0.95, 0.8, 1.2); foc.position.set(0, -0.1, 0.38); cab.add(foc);
  const nz = new THREE.Mesh(new THREE.SphereGeometry(nariz ? 0.14 : 0.09, 14, 10), nariz ? new THREE.MeshStandardMaterial({ color: "#ff2a2a", emissive: "#ff1a1a", emissiveIntensity: 0.8, roughness: 0.3 }) : casco); nz.position.set(0, -0.05, 0.68); cab.add(nz);
  for (const s of [-1, 1]) {
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: "#111" })); o.position.set(s * 0.2, 0.1, 0.3); cab.add(o);
    const or = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.32, 8), pelo); or.position.set(s * 0.38, 0.15, -0.05); or.rotation.z = -s * 1.2; cab.add(or);
    const ch = new THREE.Group(); ch.position.set(s * 0.18, 0.35, -0.05); ch.rotation.z = -s * 0.35; cab.add(ch);
    const h = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.8, 8), chif); h.position.y = 0.4; ch.add(h);
    for (const [y, a] of [[0.3, 0.9], [0.55, -0.8], [0.75, 0.7]]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.35, 6), chif); r.position.set(Math.sin(a) * 0.14 * s, y + 0.08, 0); r.rotation.z = -a * s; ch.add(r); }
  }
  const rabo = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), claro); rabo.position.set(0, 2.0, -1.15); g.add(rabo);
  // arreio vermelho com sininhos dourados
  const arr = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.07, 8, 24), MAT("#c8202a", 0.5)); arr.position.set(0, 1.78, 0.3); g.add(arr);
  for (let k = -2; k <= 2; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), MAT("#e6b93a", 0.25)); const a = Math.PI + k * 0.35; b.position.set(Math.sin(a) * 0.66 * 0.0 + k * 0.18, 1.12 + Math.abs(k) * 0.04, 0.42); g.add(b); }
  return sombra(g);
}

// ---- trenó com 4 renas (2 pares) na frente; "noel": o Papai Noel sentado segurando as rédeas
function trenoRenas({ noel = false, pares = 2, silhueta = false } = {}) {
  const g = new THREE.Group();
  const t = treno(); g.add(t);
  for (let k = 0; k < pares; k++) for (const s of [-1, 1]) {
    const r = rena({ nariz: k === pares - 1 && s === -1 }); r.position.set(s * 0.85, 0, 4.6 + k * 3.0); g.add(r); }
  if (pares) { const r = rena({ nariz: true }); r.position.set(0, 0, 4.6 + pares * 3.0); g.add(r); } // Rudolph na frente
  const corda = MAT("#c8202a", 0.5);
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.4 + pares * 3, 6), corda); c.rotation.x = Math.PI / 2; c.position.set(s * 0.85, 1.6, 2.3 + (3.4 + pares * 3) / 2 - 0.2); g.add(c); }
  if (noel) {
    const A = criarMundo("noel"); const s = 0.62; A.g.scale.setScalar(s); A.g.position.set(0, 1.85 - 2.9 * s, -0.7); g.add(A.g);
    A.bracos[0].rotation.x = -1.2; A.bracos[1].rotation.x = -1.2; // segura as rédeas
    A.pernas.forEach((p) => { p.rotation.x = -1.5; });
  }
  if (silhueta) { const sm = new THREE.MeshBasicMaterial({ color: "#0b1226" }); g.traverse((m) => { if (m.isMesh) { m.material = sm; m.castShadow = false; } }); return g; } // só a sombra recortada na lua
  return sombra(g);
}
// lua cheia grande com halo (para a noite estrelada)
function lua({ r = 6 } = {}) {
  const g = new THREE.Group();
  const d = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: "#fff4d2", fog: false })); g.add(d);
  for (const [x, y, rr] of [[-0.3, 0.25, 0.18], [0.35, -0.1, 0.12], [-0.1, -0.4, 0.1], [0.2, 0.42, 0.07]]) { const c = new THREE.Mesh(new THREE.CircleGeometry(r * rr, 32), new THREE.MeshBasicMaterial({ color: "#efe2bd", fog: false })); c.position.set(x * r, y * r, 0.01); g.add(c); }
  for (const [k, op] of [[1.15, 0.22], [1.35, 0.12], [1.7, 0.06]]) { const h = new THREE.Mesh(new THREE.CircleGeometry(r * k, 64), new THREE.MeshBasicMaterial({ color: "#fff1c4", transparent: true, opacity: op, fog: false, depthWrite: false })); h.position.z = -0.05 * k; g.add(h); }
  return g;
}
registrarObjetos({ rena: (p) => rena(p), treno_renas: (p) => trenoRenas(p), lua: (p) => lua(p) });
registrarCenarios({
  // noite estrelada azul (não preta): estrelas, morros de neve azulados e pinheiros recortados
  noite: () => {
    const g = new THREE.Group(), B = (c) => new THREE.MeshBasicMaterial({ color: c });
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), B("#3c5a92")); chao.rotation.x = -Math.PI / 2; g.add(chao);
    for (let k = 0; k < 12; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(16 + (k % 4) * 6, 24, 12), B(k % 2 ? "#33508a" : "#2c4880")); m.scale.y = 0.3; m.position.set(-110 + k * 20, -2, -70 - (k % 3) * 15); g.add(m); }
    for (let k = 0; k < 16; k++) { const x = -40 + k * 5.3 + Math.sin(k * 7) * 2, z = -22 - (k % 3) * 6, s = 1.3 + (k % 4) * 0.35;
      for (let j = 0; j < 3; j++) { const c = new THREE.Mesh(new THREE.ConeGeometry((1.6 - j * 0.4) * s, 1.8 * s, 8), B("#172a55")); c.position.set(x, (1.4 + j * 1.1) * s, z); g.add(c); } }
    const n = 900, pos = new Float32Array(n * 3); let r = 7;
    const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, el = 0.08 + rnd() * 1.3, R = 220; pos[i * 3] = Math.cos(a) * Math.cos(el) * R; pos[i * 3 + 1] = Math.sin(el) * R; pos[i * 3 + 2] = -Math.abs(Math.sin(a)) * Math.cos(el) * R - 20; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: "#ffffff", size: 1.1, sizeAttenuation: true, fog: false })));
    g.userData.ceu = ["#0c1d45", "#2c4f8c"]; g.userData.semNevoa = true; return g;
  },
});

// ---- curva desenhada nas costas da roupa indicando a coluna (vermelha e curvada = postura ruim; reta e limão = postura boa)
function curvaColuna({ alt = 2.3, bojo = 0.35, cor = "#ff2020" } = {}) {
  const g = new THREE.Group();
  const curva = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, alt / 2, -bojo * 2), new THREE.Vector3(0, alt, 0));
  const borda = new THREE.Mesh(new THREE.TubeGeometry(curva, 40, 0.15, 12), new THREE.MeshBasicMaterial({ color: "#ffffff" })); g.add(borda);
  const linha = new THREE.Mesh(new THREE.TubeGeometry(curva, 40, 0.1, 12), new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 0.6, roughness: 0.3 })); linha.position.z = -0.04; g.add(linha);
  for (const y of [0, alt]) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 0.6 })); p.position.set(0, y, -0.03); g.add(p); }
  return g;
}
registrarObjetos({ curva_coluna: (p) => curvaColuna(p) });

// ---- corcunda nas costas do Papai Noel (mesmo tecido e formato da barriga), para mostrar a coluna curvada
function corcunda({ cor = "#d3242b" } = {}) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 20), MAT(cor, 0.7)); m.scale.set(0.9, 1.05, 0.55); g.add(m);
  return sombra(g);
}
registrarObjetos({ corcunda: (p) => corcunda(p) });
