// Kit "fluxo": peças para vídeos no ritmo de câmera contínua (mundo vivo, etiquetas em pílula,
// números que viram objetos). Técnica inspirada em referências de vídeo explicativo; desenho próprio.
import * as THREE from "./lib/three.module.js";
import { MAT } from "./elenco.js";
import { registrarObjetos, registrarCenarios } from "./objetos.js";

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
function texGrama() {
  if (_texGrama) return _texGrama;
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
  for (let i = 0; i < 9000; i++) { // folhinhas
    const px = rnd(i * 3 + 11) * N, py = rnd(i * 3 + 12) * N, h = 3 + rnd(i * 3 + 13) * 7, a = (rnd(i + 99) - 0.5) * 0.8;
    x.strokeStyle = tons[i % tons.length]; x.lineWidth = 1.2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.sin(a) * h, py - Math.cos(a) * h); x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  _texGrama = t; return t;
}
function chaoGramado(tam = 500, rep = 90) {
  const t = texGrama().clone(); t.needsUpdate = true; t.repeat.set(rep, rep);
  const m = new THREE.Mesh(new THREE.BoxGeometry(tam, 0.2, tam), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }));
  m.position.y = -0.1; m.receiveShadow = true; return m;
}
// tufos: lâminas finas instanciadas, com tons variados; "evita" recebe retângulos [x0,x1,z0,z1] sem grama (ruas, praça)
function tufos({ x0 = -40, x1 = 40, z0 = 6, z1 = 30, densidade = 22, evita = [] } = {}) {
  const geo = new THREE.ConeGeometry(0.035, 0.34, 3, 1); geo.translate(0, 0.17, 0);
  const n = Math.floor((x1 - x0) * (z1 - z0) * densidade);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.9 }), n);
  const M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), cor = new THREE.Color();
  const tons = ["#4f9a33", "#63b03f", "#7cc251", "#8fd063", "#3f8a2c", "#9bd46c"];
  let k = 0;
  for (let i = 0; k < n && i < n * 2; i++) {
    const px = x0 + rnd(i * 2 + 5) * (x1 - x0), pz = z0 + rnd(i * 2 + 6) * (z1 - z0);
    if (evita.some(([a, b, c, d]) => px > a && px < b && pz > c && pz < d)) continue;
    e.set((rnd(i + 7) - 0.5) * 0.5, rnd(i + 8) * 6.28, (rnd(i + 9) - 0.5) * 0.5); q.setFromEuler(e);
    const h = 0.6 + rnd(i + 10) * 0.9; sc.set(1, h, 1); pos.set(px, 0, pz);
    mesh.setMatrixAt(k, M4.compose(pos, q, sc)); mesh.setColorAt(k, cor.set(tons[Math.floor(rnd(i + 11) * tons.length)])); k++;
  }
  mesh.count = k; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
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
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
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
