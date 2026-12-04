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
function arvoreViva(s = 1, i = 0) {
  const g = new THREE.Group();
  const verdes = ["#3f9b3a", "#4fae3f", "#2f8a3a", "#5bb847"];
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
