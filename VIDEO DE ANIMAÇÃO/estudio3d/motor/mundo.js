// Kit do "mundo" low-poly dos vídeos de curiosidade: terreno, rio, ruas, mobiliário, construções, natureza,
// veículos, animais e objetos de explicação. Tudo em geometria simples com sombreamento chapado (facetado).
// Registra os objetos e cenários no catálogo do objetos.js (use pelo nome no roteiro).
import * as THREE from "./lib/three.module.js";
import { registrarObjetos, registrarCenarios, texturaTexto } from "./objetos.js";

// paleta do universo (ficha de referência)
export const COR = {
  floresta: "#2f8a3a", verde: "#6cc04a", gramado: "#7cc456", rio: "#3fa9e0", azulEscuro: "#1f3b73", creme: "#f1e4c6",
  rosa: "#e87aa0", laranja: "#f08a24", amarelo: "#f2c230", madeira: "#7a4a2a", terra: "#9a6a3e", cinza: "#9aa0a6", branco: "#f7f5ef",
  telhado: "#c8442e", tijolo: "#b5532f", asfalto: "#4a4e55", calcada: "#d8d4cc",
};
const cacheMat = new Map();
// material facetado (low-poly): mesma cor = mesmo material
export const LP = (c, r = 0.85, extra = {}) => {
  const k = c + r + JSON.stringify(extra);
  if (!cacheMat.has(k)) cacheMat.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0, flatShading: true, ...extra }));
  return cacheMat.get(k);
};
const BAS = (c) => new THREE.MeshBasicMaterial({ color: c });
const sombra = (o, recebe = true) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = recebe; } }); return o; };
const caixa = (w, h, d, cor, x = 0, y = 0, z = 0, r = 0.85) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), LP(cor, r)); m.position.set(x, y, z); return m; };
const cil = (rt, rb, h, cor, seg = 8, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), LP(cor)); m.position.set(x, y, z); return m; };
let SEMENTE = 11;
const rnd = () => { SEMENTE = (SEMENTE * 9301 + 49297) % 233280; return SEMENTE / 233280; };

// texturas desenhadas no canvas
function texCanvas(w, h, desenho, rep = [1, 1]) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  desenho(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep[0] !== 1 || rep[1] !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return t;
}
const TEX = {};
const tijolos = () => TEX.tijolo ||= texCanvas(256, 256, (x, w, h) => {
  x.fillStyle = "#e9dccb"; x.fillRect(0, 0, w, h);
  for (let r = 0; r < 8; r++) for (let k = -1; k < 5; k++) {
    x.fillStyle = ["#b5532f", "#a84a2a", "#c25e36"][(r + k + 3) % 3];
    x.fillRect(k * 64 + (r % 2) * 32 + 3, r * 32 + 3, 58, 26);
  }
});
const lajotas = (cor = "#e8cf98") => TEX["laj" + cor] ||= texCanvas(256, 256, (x, w, h) => {
  x.fillStyle = "#d9bd83"; x.fillRect(0, 0, w, h);
  for (let r = 0; r < 4; r++) for (let k = -1; k < 3; k++) { x.fillStyle = cor; x.fillRect(k * 128 + (r % 2) * 64 + 4, r * 64 + 4, 120, 56); }
}, [6, 6]);
const tabuas = () => TEX.tabua ||= texCanvas(128, 128, (x, w, h) => {
  x.fillStyle = "#8a5a34"; x.fillRect(0, 0, w, h);
  for (let r = 0; r < 4; r++) { x.fillStyle = r % 2 ? "#946238" : "#7e5230"; x.fillRect(0, r * 32 + 2, w, 28); }
}, [3, 3]);

// ------------------------------------------------------------------ natureza
function arvoreLP({ tipo = "redonda", escala = 1, cor = null } = {}) {
  const g = new THREE.Group(), s = escala;
  if (tipo === "pinheiro") {
    g.add(cil(0.14 * s, 0.18 * s, 0.8 * s, COR.madeira, 6, 0, 0.4 * s));
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry((1.1 - i * 0.25) * s, 1.3 * s, 7), LP(cor || "#3f9a3a")); c.position.y = (1.2 + i * 0.7) * s; g.add(c); }
  } else if (tipo === "palmeira") {
    const tronco = cil(0.11 * s, 0.17 * s, 3.4 * s, "#8a6a48", 6, 0, 1.7 * s); g.add(tronco);
    for (let i = 0; i < 7; i++) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.22 * s, 2.0 * s, 3), LP(cor || "#3fa03a"));
      const a = (i / 7) * Math.PI * 2; f.position.set(Math.cos(a) * 0.8 * s, 3.3 * s, Math.sin(a) * 0.8 * s);
      f.rotation.z = Math.cos(a) * -1.9; f.rotation.x = Math.sin(a) * 1.9; f.scale.z = 0.25; g.add(f);
    }
  } else if (tipo === "seringueira") { // tronco alto e copa larga achatada
    g.add(cil(0.3 * s, 0.38 * s, 4.2 * s, "#6e5a48", 7, 0, 2.1 * s));
    const co = new THREE.Mesh(new THREE.IcosahedronGeometry(1.8 * s, 0), LP(cor || "#2f8a3a")); co.scale.y = 0.45; co.position.y = 4.4 * s; g.add(co);
  } else if (tipo === "guarda-chuva") { // copa achatada da savana / Amazônia
    g.add(cil(0.12 * s, 0.18 * s, 3.2 * s, "#8a6a48", 6, 0, 1.6 * s));
    const co = new THREE.Mesh(new THREE.CylinderGeometry(1.5 * s, 1.1 * s, 0.6 * s, 9), LP(cor || "#3f9a3a")); co.position.y = 3.3 * s; g.add(co);
  } else {
    g.add(cil(0.16 * s, 0.22 * s, 1.1 * s, COR.madeira, 6, 0, 0.55 * s));
    const co = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95 * s, 0), LP(cor || ["#3f9a3a", "#4caf3f", "#2f8a3a"][Math.floor(rnd() * 3)]));
    co.position.y = 1.65 * s; co.rotation.set(rnd(), rnd(), 0); g.add(co);
  }
  return sombra(g);
}
function pedra({ escala = 1 } = {}) {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.DodecahedronGeometry((0.5 - i * 0.12) * escala, 0), LP(["#9aa0a6", "#868c93", "#adb2b8"][i])); p.position.set(i * 0.5 * escala, 0.25 * escala, (i % 2) * 0.3 * escala); p.scale.y = 0.75; g.add(p); }
  return sombra(g);
}
function nuvem({ escala = 1 } = {}) {
  const g = new THREE.Group();
  for (const [x, y, r] of [[0, 0, 0.9], [0.9, -0.15, 0.7], [-0.9, -0.2, 0.65], [0.35, 0.35, 0.6]]) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * escala, 1), LP("#ffffff", 1)); b.position.set(x * escala, y * escala, 0); g.add(b); }
  return g;
}
function broto({ escala = 1 } = {}) {
  const g = new THREE.Group();
  g.add(cil(0.03, 0.04, 0.5 * escala, "#3f8a2a", 5, 0, 0.25 * escala));
  for (const sx of [-1, 1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.16 * escala, 0.42 * escala, 4), LP("#5cc23a")); f.position.set(sx * 0.15 * escala, 0.5 * escala, 0); f.rotation.z = sx * -1.0; f.scale.z = 0.4; g.add(f); }
  return sombra(g);
}
function semente({ cor = "#8a5a2a" } = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), LP(cor, 0.5)); m.scale.set(1, 0.75, 0.8);
  const g = new THREE.Group(); g.add(m);
  for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.3, 0.02), LP("#5a3a1a")); l.position.set(-0.25 + i * 0.12, 0.05, 0.4); l.rotation.z = 0.4; g.add(l); }
  return sombra(g);
}

// ------------------------------------------------------------------ chão e terreno
function bloco({ larg = 4, prof = 4, tipo = "gramado" } = {}) { // peças da ficha: gramado, elevado, margem, agua
  const g = new THREE.Group();
  if (tipo === "agua") { g.add(caixa(larg, 0.5, prof, COR.rio, 0, -0.25)); return sombra(g); }
  const alt = tipo === "elevado" ? 1.6 : 0.9;
  g.add(caixa(larg, alt, prof, "#a8643a", 0, -alt / 2 - 0.15));
  g.add(caixa(larg, 0.3, prof, COR.gramado, 0, -0.15));
  if (tipo === "margem") { g.add(caixa(larg, 0.4, prof * 0.4, "#e8d29a", 0, -0.5, prof * 0.3)); g.add(caixa(larg, 0.3, prof * 0.25, COR.rio, 0, -0.7, prof * 0.42)); }
  return sombra(g);
}
function piso({ tipo = "praca", larg = 10, prof = 10 } = {}) { // rua, calcada, faixa, praca, caminho
  const g = new THREE.Group();
  if (tipo === "rua") {
    g.add(caixa(larg, 0.1, prof, COR.asfalto, 0, 0.05));
    for (let z = -prof / 2 + 0.8; z < prof / 2; z += 1.8) g.add(caixa(0.18, 0.02, 0.9, "#ffffff", 0, 0.11, z));
  } else if (tipo === "faixa") {
    g.add(caixa(larg, 0.1, prof, COR.asfalto, 0, 0.05));
    for (let x = -larg / 2 + 0.4; x < larg / 2; x += 0.8) g.add(caixa(0.45, 0.02, prof * 0.8, "#ffffff", x, 0.11));
  } else if (tipo === "calcada") {
    const m = new THREE.Mesh(new THREE.BoxGeometry(larg, 0.18, prof), new THREE.MeshStandardMaterial({ map: lajotas("#e1ddd5"), roughness: 0.9 })); m.position.y = 0.09; g.add(m);
  } else if (tipo === "caminho") {
    g.add(caixa(larg, 0.06, prof, "#c9a46a", 0, 0.03));
  } else {
    const t = lajotas(); const m = new THREE.Mesh(new THREE.BoxGeometry(larg, 0.12, prof), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); m.position.y = 0.06; g.add(m);
  }
  return sombra(g);
}

// ------------------------------------------------------------------ mobiliário urbano
function banco() {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) g.add(caixa(1.8, 0.1, 0.22, "#c8742e", 0, 0.55, -0.25 + i * 0.25));
  for (let i = 0; i < 2; i++) { const e = caixa(1.8, 0.18, 0.08, "#c8742e", 0, 0.85 + i * 0.25, -0.4); g.add(e); }
  for (const sx of [-0.75, 0.75]) g.add(caixa(0.08, 0.55, 0.6, "#5a6068", sx, 0.28, -0.1));
  return sombra(g);
}
function lixeira() { const g = new THREE.Group(); g.add(caixa(0.6, 0.9, 0.6, "#f08a24", 0, 0.45)); g.add(caixa(0.66, 0.08, 0.66, "#d0701a", 0, 0.94)); return sombra(g); }
function vaso({ grande = false, flores = true } = {}) {
  const g = new THREE.Group(), s = grande ? 1.4 : 1;
  g.add(cil(0.4 * s, 0.3 * s, 0.6 * s, "#c8642e", 10, 0, 0.3 * s));
  for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.12 * s, 0.6 * s, 4), LP("#3f9a3a")); const a = i * 1.26; f.position.set(Math.cos(a) * 0.15 * s, 0.85 * s, Math.sin(a) * 0.15 * s); f.rotation.z = Math.cos(a) * 0.5; f.rotation.x = Math.sin(a) * 0.5; g.add(f); }
  if (flores) for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1 * s, 0), LP("#e05a9a")); const a = i * 1.57 + 0.4; f.position.set(Math.cos(a) * 0.2 * s, 1.1 * s, Math.sin(a) * 0.2 * s); g.add(f); }
  return sombra(g);
}
function posteLuz() { const g = new THREE.Group(); g.add(cil(0.06, 0.09, 3, "#5a6068", 8, 0, 1.5)); g.add(cil(0.16, 0.24, 0.3, "#3a3f45", 6, 0, 3.1)); const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), BAS("#ffe9a8")); l.position.y = 2.9; g.add(l); return sombra(g); }
function placaDirecional({ texto = "", cor = "#2f8a3a" } = {}) {
  const g = new THREE.Group(); g.add(cil(0.05, 0.05, 2.4, "#8a8f96", 6, 0, 1.2));
  const t = caixa(1.6, 0.6, 0.06, cor, 0, 2.2);
  g.add(t);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.5), new THREE.MeshBasicMaterial({ map: texturaTexto(texto || "←", { bg: cor, fg: "#ffffff", w: 512, h: 170, fs: 110 }) })); f.position.set(0, 2.2, 0.035); g.add(f);
  return sombra(g);
}
function cerca({ comp = 4 } = {}) {
  const g = new THREE.Group();
  for (let x = -comp / 2; x <= comp / 2 + 0.01; x += 0.5) g.add(caixa(0.12, 1.0, 0.12, "#f3eee4", x, 0.5));
  for (const y of [0.35, 0.75]) g.add(caixa(comp, 0.1, 0.06, "#f3eee4", 0, y, 0.06));
  return sombra(g);
}
function mesa({ larg = 2.2 } = {}) {
  const g = new THREE.Group();
  const tampo = new THREE.Mesh(new THREE.BoxGeometry(larg, 0.12, 1.1), new THREE.MeshStandardMaterial({ map: tabuas(), roughness: 0.8 })); tampo.position.y = 1.2; g.add(tampo);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.add(caixa(0.1, 1.15, 0.1, "#6a4024", x * (larg / 2 - 0.12), 0.58, z * 0.42));
  return sombra(g);
}

// ------------------------------------------------------------------ construções
function placaFachada(texto, larg, { bg = "#ffffff", fg = "#1b2238", fs = 120, h = 0.9 } = {}) {
  const g = new THREE.Group();
  g.add(caixa(larg, h, 0.1, bg));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(larg * 0.96, h * 0.86), new THREE.MeshBasicMaterial({ map: texturaTexto(texto, { bg, fg, w: 1024, h: Math.round(1024 * h / larg), fs }) }));
  f.position.z = 0.055; g.add(f);
  return g;
}
function telhadoDuasAguas(larg, prof, alt, cor) {
  const s = new THREE.Shape(); s.moveTo(-larg / 2 - 0.25, 0); s.lineTo(0, alt); s.lineTo(larg / 2 + 0.25, 0); s.lineTo(-larg / 2 - 0.25, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: prof + 0.5, bevelEnabled: false }); geo.translate(0, 0, -(prof + 0.5) / 2);
  return new THREE.Mesh(geo, LP(cor));
}
// Construções com desenho próprio (não copiado das referências): cantos arredondados como os bonecos, laje reta
// com beiral colorido, caixa-d'água no telhado, janelas grandes com moldura branca, porta com marquise e rodapé.
// Escala real: M unidades = 1 metro (o boneco tem ~1,9 m; porta 2,2 m; um andar 3 m).
export const M = 2.4;
function rb(w, h, d, r = 0.4, seg = 3) { // caixa de cantos arredondados (facetada, combina com o low-poly)
  r = Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01);
  const geo = new THREE.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2), pos = geo.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    c.set(Math.max(-hx, Math.min(hx, v.x)), Math.max(-hy, Math.min(hy, v.y)), Math.max(-hz, Math.min(hz, v.z)));
    v.sub(c); if (v.lengthSq() > 0) v.setLength(r); v.add(c); pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals(); return geo;
}
const peca = (w, h, d, cor, x = 0, y = 0, z = 0, r = 0.4) => { const m = new THREE.Mesh(rb(w, h, d, r), LP(cor)); m.position.set(x, y, z); return m; };
// janela com moldura branca e vidro (em metros, já escalada)
function janela(g, x, y, z, w = 1.4, h = 1.3, vidro = "#9fd3ea") {
  g.add(peca(w * M + 0.5, h * M + 0.5, 0.3, "#ffffff", x, y, z, 0.2));
  g.add(caixa(w * M, h * M, 0.12, vidro, x, y, z + 0.12, 0.25));
  g.add(caixa(0.16, h * M, 0.14, "#ffffff", x, y, z + 0.16));
  g.add(peca(w * M + 0.9, 0.3, 0.7, "#ffffff", x, y - h * M / 2 - 0.25, z + 0.2, 0.12)); // peitoril
}
function porta(g, x, z, cor = "#8a5a34", larg = 1.1, alt = 2.2, marquise = "#1f2b42") {
  g.add(peca(larg * M + 0.5, alt * M + 0.3, 0.3, "#ffffff", x, (alt * M) / 2 + 0.15, z, 0.15));
  g.add(caixa(larg * M, alt * M, 0.14, cor, x, (alt * M) / 2, z + 0.12));
  g.add(cil(0.14, 0.14, 0.12, "#f2c230", 10, x + larg * M * 0.32, alt * M * 0.48, z + 0.25)).rotation.x = Math.PI / 2;
  g.add(peca(larg * M + 1.6, 0.35, 2.0, marquise, x, alt * M + 0.7, z + 0.9, 0.15));
}
function caixaDagua(g, x, y, z, cor = "#6fb6d9") {
  g.add(cil(1.3, 1.3, 1.6, cor, 14, x, y + 0.8, z)); g.add(cil(1.4, 1.4, 0.3, "#ffffff", 14, x, y + 1.7, z));
}
function laje(g, w, d, y, cor) { g.add(peca(w + 1.2, 0.9, d + 1.2, cor, 0, y + 0.45, 0, 0.35)); }
function rodape(g, w, d, cor) { g.add(peca(w + 0.3, 1.0, d + 0.3, cor, 0, 0.5, 0, 0.3)); }

function casa({ nome = "", cor = COR.creme, telhado = "#d9643a", larg = 8, prof = 7, alt = 3.2 } = {}) { // medidas em metros
  const g = new THREE.Group(), W = larg * M, D = prof * M, H = alt * M;
  g.add(peca(W, H, D, cor, 0, H / 2, 0, 0.8)); rodape(g, W, D, escurecerCor(cor, 0.8)); laje(g, W, D, H, telhado);
  const f = D / 2 + 0.05;
  porta(g, W * 0.18, f, "#8a5a34", 1.0, 2.2, telhado);
  janela(g, -W * 0.22, 1.6 * M, f, 1.6, 1.2);
  caixaDagua(g, -W * 0.25, H + 0.9, -D * 0.15);
  g.add(peca(1.8 * M, 0.7 * M, 0.5 * M, "#7a4a2a", -W * 0.22, 0.35 * M, f + 0.8, 0.2)); // floreira
  for (const dx of [-0.5, 0, 0.5]) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 0), LP("#4fa34a")); b.position.set(-W * 0.22 + dx * M, 0.8 * M, f + 0.8); g.add(b); }
  if (nome) { const p = placaFachada(nome, W * 0.6, { h: 0.9 * M, fs: 120 }); p.position.set(0, H + 0.9 + 0.5 * M, D / 2 + 0.6); g.add(p); }
  return sombra(g);
}
function templo({ nome = "PREFEITURA", cor = "#f4efe4", telhado = "#1e3a73", larg = 16, prof = 9, alt = 7, colunas = 0 } = {}) { // prefeitura moderna
  const g = new THREE.Group(), W = larg * M, D = prof * M, H = alt * M, f = D / 2 + 0.05;
  g.add(peca(W, H, D, cor, 0, H / 2, 0, 0.8)); rodape(g, W, D, "#c9c0b0"); laje(g, W, D, H, telhado);
  // bloco da entrada, mais alto, avançado e colorido
  const we = 5 * M, he = H + 1.2 * M;
  g.add(peca(we, he, 2.4 * M, telhado, 0, he / 2, f + 0.6 * M, 0.6));
  g.add(caixa(we * 0.62, 3.0 * M, 0.2, "#9fd3ea", 0, 1.5 * M, f + 1.82 * M, 0.25)); // porta de vidro alta
  g.add(caixa(0.2, 3.0 * M, 0.24, "#ffffff", 0, 1.5 * M, f + 1.84 * M));
  for (let i = 0; i < 3; i++) g.add(peca(we + 1.2 * M - i * 0.5 * M, 0.18 * M, 1.4 * M - i * 0.35 * M, "#d8d0c2", 0, 0.09 * M + i * 0.18 * M, f + 2.6 * M - i * 0.2 * M, 0.1)); // degraus
  // janelas em duas fileiras dos dois lados da entrada
  for (const lado of [-1, 1]) for (let k = 0; k < 2; k++) for (const andar of [1.7, 4.9]) janela(g, lado * (we / 2 + 1.6 * M + k * 2.6 * M), andar * M, f, 1.5, 1.6);
  // mastro com a bandeira do Brasil (cores) no alto
  g.add(cil(0.12, 0.12, 4 * M, "#dcdcdc", 8, W * 0.36, H + 2 * M, D * 0.1));
  const band = new THREE.Mesh(new THREE.PlaneGeometry(1.6 * M, 1.1 * M), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: texCanvas(160, 110, (x, w, h) => { x.fillStyle = "#1f9a48"; x.fillRect(0, 0, w, h); x.fillStyle = "#f6d02a"; x.beginPath(); x.moveTo(w / 2, 10); x.lineTo(w - 12, h / 2); x.lineTo(w / 2, h - 10); x.lineTo(12, h / 2); x.fill(); x.fillStyle = "#24408e"; x.beginPath(); x.arc(w / 2, h / 2, 24, 0, 7); x.fill(); }) }));
  band.position.set(W * 0.36 + 0.8 * M + 0.1, H + 3.4 * M, D * 0.1); g.add(band);
  if (nome) { const p = placaFachada(nome, we * 0.92, { bg: "#ffffff", fg: telhado, h: 1.0 * M, fs: 120 }); p.position.set(0, 3.0 * M + 1.0 * M, f + 1.84 * M); g.add(p); }
  return sombra(g);
}
function loja({ nome = "SUA MARCA", cor = "#f08a24", larg = 10, alt = 4.2, prof = 8 } = {}) { // escritório/loja com frente de vidro
  const g = new THREE.Group(), W = larg * M, D = prof * M, H = alt * M, f = D / 2 + 0.05;
  g.add(peca(W, H, D, "#f4efe4", 0, H / 2, 0, 0.8)); rodape(g, W, D, "#2a3550"); laje(g, W, D, H, cor);
  const vw = W - 2 * M, vh = H - 1.8 * M;
  g.add(peca(vw + 0.6, vh + 0.6, 0.3, "#2a3550", 0, 1.0 * M + vh / 2, f, 0.15));
  g.add(caixa(vw, vh, 0.16, "#a8d8ee", 0, 1.0 * M + vh / 2, f + 0.12, 0.2));
  for (let k = 1; k < 4; k++) g.add(caixa(0.18, vh, 0.2, "#2a3550", -vw / 2 + (k * vw) / 4, 1.0 * M + vh / 2, f + 0.16));
  g.add(caixa(vw / 4 - 0.4, 2.2 * M, 0.2, "#7fc0de", -vw / 2 + vw / 8 + vw / 4, 1.1 * M, f + 0.2, 0.2)); // porta de vidro
  g.add(peca(W + 0.6, 0.4, 2.2 * M, cor, 0, 1.0 * M + vh + 0.4, f + 1.1 * M, 0.15)); // toldo
  const p = placaFachada(nome, W * 0.7, { bg: cor, fg: "#ffffff", h: 1.3 * M, fs: 150 }); p.position.set(0, H + 0.9 + 0.65 * M, D / 2 + 0.7); g.add(p);
  for (const sx of [-1, 1]) { g.add(cil(0.5 * M, 0.42 * M, 0.9 * M, "#f4efe4", 10, sx * (W / 2 - 0.6 * M), 0.45 * M, f + 1.5 * M)); const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75 * M, 0), LP("#4fa34a")); b.position.set(sx * (W / 2 - 0.6 * M), 1.4 * M, f + 1.5 * M); g.add(b); }
  return sombra(g);
}
function predioLP({ cor = "#e8c9a0", andares = 5, larg = 10, prof = 9, janela: vidro = "#9fd3ea" } = {}) { // prédio de apartamentos
  const g = new THREE.Group(), W = larg * M, D = prof * M, H = andares * 3 * M, f = D / 2 + 0.05;
  g.add(peca(W, H, D, cor, 0, H / 2, 0, 0.8)); rodape(g, W, D, escurecerCor(cor, 0.8)); laje(g, W, D, H, "#f4efe4");
  const n = Math.max(2, Math.floor(larg / 3));
  for (let a = 0; a < andares; a++) {
    if (a > 0) g.add(peca(W + 0.4, 0.3, 1.0, "#ffffff", 0, a * 3 * M + 0.15, f + 0.4, 0.12)); // faixa da sacada
    for (let j = 0; j < n; j++) janela(g, -W / 2 + (W / n) * (j + 0.5), a * 3 * M + 1.7 * M, f, 1.4, 1.4, vidro);
  }
  caixaDagua(g, W * 0.2, H + 0.9, 0);
  return sombra(g);
}
const escurecerCor = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return "#" + c.getHexString(); };
function cupula({ nome = "", cor = "#e89ab0" } = {}) { // teatro com cúpula colorida (ex.: Teatro Amazonas)
  const g = templo({ nome, cor: "#f6f0e6", telhado: cor });
  g.traverse((m) => { if (m.isMesh && m.material === LP("#e0c9a0")) m.material = LP(cor); });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.9, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({
    map: texCanvas(256, 128, (x, w, h) => { const cs = ["#1f3b73", "#f2c230", "#2f8a3a", "#c8442e"]; for (let r = 0; r < 8; r++) for (let k = 0; k < 16; k++) { x.fillStyle = cs[(r + k) % 4]; x.fillRect(k * 16, r * 16, 16, 16); } }), roughness: 0.5, flatShading: true }));
  dome.scale.setScalar(2.6); dome.position.set(0, 7 * M + 0.9, 0); g.add(dome);
  return sombra(g);
}

// ------------------------------------------------------------------ veículos e animais
function navio({ cor = "#a3262e", comp = 7 } = {}) {
  const g = new THREE.Group();
  const s = new THREE.Shape(); s.moveTo(-comp / 2, 0.8); s.lineTo(comp / 2 + 0.6, 0.8); s.lineTo(comp / 2, -0.4); s.lineTo(-comp / 2 + 0.2, -0.4); s.lineTo(-comp / 2, 0.8);
  const casco = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 2.2, bevelEnabled: false }), LP("#1b1b1f")); casco.position.z = -1.1; g.add(casco);
  g.add(caixa(comp + 0.4, 0.3, 2.25, cor, 0.3, 0.2));
  g.add(caixa(comp * 0.55, 1.1, 1.8, COR.branco, -0.4, 1.35));
  for (let i = 0; i < 5; i++) g.add(caixa(0.4, 0.35, 0.05, "#1b2238", -comp * 0.22 + i * 0.6, 1.4, 0.92));
  for (const x of [0.2, 1.4]) { g.add(cil(0.32, 0.36, 2.2, "#141416", 12, x, 2.9)); g.add(cil(0.37, 0.37, 0.3, "#a3262e", 12, x, 3.6)); }
  return sombra(g);
}
function canoa({ cor = "#7a4a2a" } = {}) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 3.2, 10, 1, true, 0, Math.PI), LP(cor)); m.rotation.set(0, 0, Math.PI / 2); m.rotation.x = Math.PI; m.position.y = 0.45; g.add(m);
  return sombra(g);
}
function carroLP({ cor = "#c8442e" } = {}) {
  const g = new THREE.Group();
  g.add(caixa(2.2, 0.6, 1.1, cor, 0, 0.55, 0, 0.5));
  g.add(caixa(1.2, 0.5, 1.0, "#dfeef6", -0.1, 1.1, 0, 0.3));
  for (const [x, z] of [[-0.7, 0.56], [0.7, 0.56], [-0.7, -0.56], [0.7, -0.56]]) { const w = cil(0.28, 0.28, 0.18, "#222", 10, x, 0.28, z); w.rotation.x = Math.PI / 2; g.add(w); }
  return sombra(g);
}
function quadrupede({ corpo = "#f3f1ea", manchas = null, cabecaCor = null, chifres = false, tromba = false, cupim = false, escala = 1 } = {}) {
  const g = new THREE.Group(), s = escala, c = cabecaCor || corpo;
  const tr = caixa(2.6 * s, 1.2 * s, 1.1 * s, corpo, 0, 1.7 * s); g.add(tr);
  if (cupim) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.42 * s, 10, 8), LP(corpo)); h.position.set(0.85 * s, 2.35 * s, 0); h.scale.set(1, 0.8, 1); g.add(h);
    const pb = caixa(0.6 * s, 0.6 * s, 0.25 * s, corpo, 1.25 * s, 1.15 * s, 0); g.add(pb); }
  if (manchas) for (let i = 0; i < 3; i++) g.add(caixa(0.5 * s, 0.4 * s, 0.02, manchas, (-0.8 + i * 0.7) * s, (1.8 + (i % 2) * 0.2) * s, 0.56 * s));
  for (const [x, z] of [[-1, -0.38], [-1, 0.38], [1, -0.38], [1, 0.38]]) { g.add(caixa(0.3 * s, 1.2 * s, 0.3 * s, corpo, x * s, 0.6 * s, z * s)); g.add(caixa(0.32 * s, 0.18 * s, 0.32 * s, "#2a2420", x * s, 0.09 * s, z * s)); }
  const cab = new THREE.Group(); cab.position.set(1.55 * s, 2.1 * s, 0); g.add(cab);
  cab.add(caixa(0.9 * s, 0.75 * s, 0.75 * s, c));
  cab.add(caixa(0.4 * s, 0.45 * s, 0.6 * s, tromba ? c : "#e8b8b0", 0.55 * s, -0.12 * s, 0));
  for (const z of [-0.25, 0.25]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.07 * s, 8, 6), BAS("#111")); o.position.set(0.3 * s, 0.15 * s, z * 1.55 * s); cab.add(o); }
  for (const z of [-1, 1]) cab.add(caixa(0.15 * s, (tromba ? 0.8 : 0.2) * s, (tromba ? 0.6 : 0.35) * s, c, -0.1 * s, 0.15 * s, z * (tromba ? 0.6 : 0.5) * s));
  if (chifres) for (const z of [-1, 1]) cab.add(caixa(0.08 * s, 0.3 * s, 0.08 * s, "#e8dcc0", 0, 0.5 * s, z * 0.25 * s));
  if (tromba) { const t = cil(0.12 * s, 0.18 * s, 1.1 * s, c, 8, 0.85 * s, -0.45 * s, 0); t.rotation.z = 0.25; cab.add(t); }
  g.add(caixa(0.1 * s, 0.8 * s, 0.1 * s, corpo, -1.35 * s, 1.5 * s, 0));
  return sombra(g);
}
function passaro({ cor = "#d8302a" } = {}) {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 0), LP(cor)); c.scale.set(1.4, 0.9, 0.9); g.add(c);
  for (const z of [-1, 1]) { const a = caixa(0.5, 0.05, 0.6, cor, 0, 0.1, z * 0.4); a.rotation.x = z * 0.4; g.add(a); }
  const b = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 4), LP("#f2c230")); b.rotation.z = -Math.PI / 2; b.position.x = 0.6; g.add(b);
  return sombra(g);
}

// ------------------------------------------------------------------ explicação e dados
function globo({ raio = 3, brasil = false } = {}) {
  const g = new THREE.Group();
  const t = texCanvas(1024, 512, (x, w, h) => {
    x.fillStyle = "#2a6fc4"; x.fillRect(0, 0, w, h);
    x.fillStyle = "#4caf3f";
    const terras = [[300, 290, 70, 120], [330, 200, 60, 50], [240, 150, 90, 60], [520, 170, 60, 50], [540, 280, 70, 90], [700, 160, 140, 70], [820, 330, 60, 40], [180, 110, 60, 30]];
    for (const [cx, cy, rx, ry] of terras) { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0.3, 0, Math.PI * 2); x.fill(); }
    if (brasil) { x.fillStyle = "#3f9a3a"; x.strokeStyle = "#f2c230"; x.lineWidth = 8; x.beginPath(); x.ellipse(330, 290, 45, 50, 0.2, 0, Math.PI * 2); x.fill(); x.stroke(); }
    x.fillStyle = "rgba(255,255,255,.85)";
    for (let i = 0; i < 30; i++) { x.beginPath(); x.ellipse(rnd() * w, 60 + rnd() * (h - 120), 30 + rnd() * 40, 10 + rnd() * 8, 0, 0, Math.PI * 2); x.fill(); }
  });
  const esf = new THREE.Mesh(new THREE.SphereGeometry(raio, 48, 32), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }));
  esf.rotation.y = -1.9; g.add(esf);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(raio * 1.04, 48, 32), new THREE.MeshBasicMaterial({ color: "#7cc4ff", transparent: true, opacity: 0.15, side: THREE.BackSide })); g.add(halo);
  return g;
}
function plataforma({ raio = 3, cor = "#16264f", anel = "#f2c230" } = {}) { // disco com anel dourado (cena "palco")
  const g = new THREE.Group();
  g.add(cil(raio, raio * 0.96, 0.4, cor, 48, 0, -0.2));
  const a = new THREE.Mesh(new THREE.TorusGeometry(raio * 1.02, 0.07, 8, 64), LP(anel, 0.4)); a.rotation.x = Math.PI / 2; g.add(a);
  const b = new THREE.Mesh(new THREE.TorusGeometry(raio * 1.1, 0.05, 8, 64), LP(anel, 0.4)); b.rotation.x = Math.PI / 2; b.position.y = -0.15; g.add(b);
  return sombra(g);
}
function ilha({ raio = 3, arvores = 8, nome = "" } = {}) { // disco flutuante de terra com grama e árvores
  const g = new THREE.Group();
  g.add(cil(raio, raio * 0.92, 0.5, "#8a5a34", 24, 0, -0.25));
  g.add(cil(raio * 0.98, raio * 0.98, 0.12, COR.gramado, 24, 0, 0.06));
  const ouro = new THREE.Mesh(new THREE.TorusGeometry(raio, 0.08, 6, 40), LP("#e8b33a", 0.4)); ouro.rotation.x = Math.PI / 2; ouro.position.y = -0.05; g.add(ouro);
  for (let i = 0; i < arvores; i++) { const a = arvoreLP({ escala: 0.45 + rnd() * 0.2 }); const r = rnd() * raio * 0.8, an = rnd() * Math.PI * 2; a.position.set(Math.cos(an) * r, 0.1, Math.sin(an) * r); g.add(a); }
  if (nome) { const e = etiqueta({ texto: nome }); e.position.y = 3; g.add(e); }
  return sombra(g);
}
function dinheiro({ pilhas = 3, altura = 8, cor = "#e8833a" } = {}) { // pilhas de notas
  const g = new THREE.Group();
  for (let p = 0; p < pilhas; p++) for (let i = 0; i < altura; i++) {
    const n = caixa(1.6, 0.16, 0.8, i % 2 ? cor : "#d67230", (p - (pilhas - 1) / 2) * 1.75, 0.08 + i * 0.17, (rnd() - 0.5) * 0.06, 0.7);
    n.rotation.y = (rnd() - 0.5) * 0.08; g.add(n);
  }
  return sombra(g);
}
function livro({ aberto = true, cor = "#7a1f2c" } = {}) {
  const g = new THREE.Group();
  if (aberto) {
    for (const s of [-1, 1]) { const c = caixa(1.1, 0.06, 1.5, cor, s * 0.56, 0.03); g.add(c); const p = caixa(1.0, 0.1, 1.4, "#fbf7ee", s * 0.52, 0.1); p.rotation.z = s * -0.06; g.add(p); }
  } else { g.add(caixa(1.1, 0.25, 1.5, cor, 0, 0.13)); g.add(caixa(1.0, 0.2, 1.45, "#fbf7ee", 0.06, 0.13)); }
  return sombra(g);
}
function bequer({ liquido = "#f08a24", nivel = 0.55, tipo = "copo" } = {}) {
  const g = new THREE.Group();
  const vidro = new THREE.MeshStandardMaterial({ color: "#dff4ff", transparent: true, opacity: 0.35, roughness: 0.1 });
  if (tipo === "frasco") {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.2, 1.8, 24, 1, true), vidro); f.position.y = 0.9; g.add(f);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.35 + 0.85 * (1 - nivel), 1.15, 1.8 * nivel, 24), LP(liquido, 0.4)); l.position.y = 0.9 * nivel; g.add(l);
    const gar = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.9, 20, 1, true), vidro); gar.position.y = 2.2; g.add(gar);
  } else {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2.2, 24, 1, true), vidro); c.position.y = 1.1; g.add(c);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 2.2 * nivel, 24), LP(liquido, 0.4)); l.position.y = 1.1 * nivel; g.add(l);
  }
  const borda = new THREE.Mesh(new THREE.TorusGeometry(tipo === "frasco" ? 0.34 : 0.7, 0.04, 6, 24), LP("#ffffff", 0.2)); borda.rotation.x = Math.PI / 2; borda.position.y = tipo === "frasco" ? 2.65 : 2.2; g.add(borda);
  return g;
}
function dna({ voltas = 3, cores = ["#f08a24", "#f2c230"] } = {}) {
  const g = new THREE.Group(), n = voltas * 10;
  for (let i = 0; i < n; i++) {
    const a = (i / 10) * Math.PI * 2, y = i * 0.32;
    for (const k of [0, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), LP(cores[k], 0.4)); b.position.set(Math.cos(a + k * Math.PI) * 0.8, y, Math.sin(a + k * Math.PI) * 0.8); g.add(b); }
    const l = cil(0.05, 0.05, 1.6, "#f6f0e0", 6, 0, y, 0); l.rotation.z = Math.PI / 2; l.rotation.y = -a; g.add(l);
  }
  return g;
}
function carimbo({ texto = "PATENTE", cor = "#c0392b" } = {}) {
  const g = new THREE.Group();
  g.add(caixa(2.2, 0.5, 1.0, cor, 0, 0.25));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.45), new THREE.MeshBasicMaterial({ map: texturaTexto(texto, { bg: cor, fg: "#ffffff", w: 1024, h: 220, fs: 150 }) })); f.position.set(0, 0.25, 0.51); g.add(f);
  g.add(cil(0.3, 0.3, 0.5, "#7a4a2a", 12, 0, 0.75)); const p = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), LP("#8a5a34")); p.position.y = 1.25; g.add(p);
  return sombra(g);
}
function bandeira({ pais = "brasil", cores = null, altura = 4 } = {}) {
  const g = new THREE.Group();
  g.add(cil(0.05, 0.06, altura, "#c9ccd1", 8, 0, altura / 2));
  const t = texCanvas(300, 210, (x, w, h) => {
    if (pais === "brasil") {
      x.fillStyle = "#1e9a3e"; x.fillRect(0, 0, w, h); x.fillStyle = "#f2d21a"; x.beginPath(); x.moveTo(w / 2, 18); x.lineTo(w - 22, h / 2); x.lineTo(w / 2, h - 18); x.lineTo(22, h / 2); x.fill();
      x.fillStyle = "#1e3a8a"; x.beginPath(); x.arc(w / 2, h / 2, 52, 0, Math.PI * 2); x.fill();
    } else { const cs = cores || ["#c0392b", "#ffffff", "#1e3a8a"]; cs.forEach((c, i) => { x.fillStyle = c; x.fillRect(0, (i * h) / cs.length, w, h / cs.length + 1); }); }
  });
  const pano = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1, 8, 1), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9 }));
  const pos = pano.geometry.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin((pos.getX(i) + 0.8) * 2.4) * 0.12 * (pos.getX(i) + 0.8));
  pano.geometry.computeVertexNormals(); pano.position.set(0.82, altura - 0.6, 0); g.add(pano);
  return sombra(g);
}
function plantacao({ larg = 8, prof = 6, linhas = 8, brotos = 0 } = {}) { // canteiro com sulcos; "brotos": quantos já nasceram
  const g = new THREE.Group();
  g.add(caixa(larg, 0.2, prof, "#6a4024", 0, 0.1));
  for (let i = 0; i < linhas; i++) g.add(caixa(larg * 0.94, 0.14, 0.32, "#7e4e2c", 0, 0.24, -prof / 2 + 0.45 + (i * (prof - 0.9)) / (linhas - 1)));
  for (let i = 0; i < brotos; i++) { const b = broto({ escala: 0.6 + rnd() * 0.5 }); b.position.set((rnd() - 0.5) * larg * 0.9, 0.3, -prof / 2 + 0.45 + Math.floor(rnd() * linhas) * ((prof - 0.9) / (linhas - 1))); g.add(b); }
  return sombra(g);
}
function sol({ cor = "#ffd35a" } = {}) { const m = new THREE.Mesh(new THREE.CircleGeometry(1.4, 40), BAS(cor)); const g = new THREE.Group(); g.add(m); return g; }

// cartazes que olham para a câmera
function sprite(tex, largura, h, w) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false })); s.scale.set(largura, (largura * h) / w, 1); s.renderOrder = 20; return s; }
function etiqueta({ texto = "AMAZÔNIA", ponto = "#2f9a4a", largura = 3.2 } = {}) { // pílula branca com bolinha colorida
  const w = 1024, h = 220;
  const t = texCanvas(w, h, (x) => {
    x.font = "900 112px Poppins, Arial";
    const tw = Math.min(w - 220, x.measureText(texto).width), larg = tw + 210, x0 = (w - larg) / 2;
    x.fillStyle = "#ffffff"; x.strokeStyle = ponto; x.lineWidth = 12; x.beginPath(); x.roundRect(x0, 16, larg, h - 32, 94); x.fill(); x.stroke();
    x.fillStyle = ponto; x.beginPath(); x.arc(x0 + 80, h / 2, 22, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#1b2238"; x.textBaseline = "middle"; x.fillText(texto, x0 + 130, h / 2 + 6, w - 240);
  });
  return sprite(t, largura, h, w);
}
function proibido({ largura = 3 } = {}) {
  const t = texCanvas(512, 512, (x) => { x.strokeStyle = "#e0302a"; x.lineWidth = 56; x.beginPath(); x.arc(256, 256, 210, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.moveTo(108, 108); x.lineTo(404, 404); x.stroke(); });
  return sprite(t, largura, 512, 512);
}
function cartela({ linhas = ["LEI", "15.021"], fundo = "#e8b33a", cor = "#3a2a10" } = {}) { // placa/documento em pé
  const g = new THREE.Group();
  g.add(caixa(2, 2.6, 0.1, fundo, 0, 1.3));
  const f = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.4), new THREE.MeshBasicMaterial({ map: texturaTexto(linhas, { bg: fundo, fg: cor, w: 600, h: 800, fs: 150, borda: cor, raio: 8 }) }));
  f.position.set(0, 1.3, 0.06); g.add(f);
  return sombra(g);
}
function seta3d({ cor = "#f2c230", comp = 4 } = {}) {
  const g = new THREE.Group();
  const c = cil(0.18, 0.18, comp, cor, 10, 0, comp / 2); g.add(c);
  const p = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1, 12), LP(cor, 0.4)); p.position.y = comp + 0.4; g.add(p);
  return sombra(g);
}
function fumaca({ escala = 1 } = {}) {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry((0.35 + i * 0.15) * escala, 0), LP("#6a6e75", 1)); b.position.set(i * 0.25 * escala, i * 0.6 * escala, 0); g.add(b); }
  return g;
}

registrarObjetos({
  arvore_lp: arvoreLP, pinheiro: (p) => arvoreLP({ ...p, tipo: "pinheiro" }), palmeira: (p) => arvoreLP({ ...p, tipo: "palmeira" }),
  seringueira: (p) => arvoreLP({ ...p, tipo: "seringueira" }), arvore_alta: (p) => arvoreLP({ ...p, tipo: "guarda-chuva" }),
  pedra, nuvem, broto, semente, bloco, piso, banco, lixeira, vaso, poste_luz: posteLuz, placa_direcional: placaDirecional, cerca, mesa,
  casa, templo, loja, predio_lp: predioLP, teatro: cupula, navio, canoa, carro_lp: carroLP,
  vaca: (p) => quadrupede({ corpo: "#f3f1ea", chifres: true, cupim: true, ...p }), boi: (p) => quadrupede({ corpo: "#f3f1ea", chifres: true, cupim: true, ...p }),
  vaca_malhada: (p) => quadrupede({ corpo: "#f7f5ef", manchas: "#1b1b1f", chifres: true, ...p }),
  cavalo: (p) => quadrupede({ corpo: "#8a5a34", ...p }), elefante: (p) => quadrupede({ corpo: "#8a8f96", tromba: true, escala: 1.3, ...p }),
  cachorro: (p) => quadrupede({ corpo: "#c8915a", escala: 0.45, ...p }), passaro, arara: (p) => passaro({ cor: "#d8302a", ...p }),
  globo, plataforma, ilha, dinheiro, livro, bequer, dna, carimbo, bandeira, plantacao, sol, etiqueta, proibido, cartela, seta3d, fumaca,
});

// ------------------------------------------------------------------ cenários
// cada cenário devolve um grupo; userData.ceu = [cor do alto, cor do horizonte]
function montes(g, cor = "#5fb04a", n = 6, raio = 38) {
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI - Math.PI; const m = new THREE.Mesh(new THREE.SphereGeometry((10 + rnd() * 6) * raio / 38, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), LP(cor)); m.position.set(Math.cos(a) * raio, -2, Math.sin(a) * raio); m.scale.y = 0.5; g.add(m); }
}
function chaoVerde(g, tam = 90, cor = COR.gramado) { const c = caixa(tam, 0.4, tam, cor, 0, -0.2); c.receiveShadow = true; g.add(c); }
function espalharArvores(g, n, area, livre = 7, escala = [0.8, 1.3], tipo = "redonda") {
  for (let i = 0; i < n; i++) {
    const x = (rnd() - 0.5) * area, z = -rnd() * area * 0.55 - 2;
    if (Math.abs(x) < livre && z > -livre) continue;
    const a = arvoreLP({ escala: escala[0] + rnd() * (escala[1] - escala[0]), tipo }); a.position.set(x, 0, z); g.add(a);
  }
}

registrarCenarios({
  vila: () => { // praça de lajotas com casas, morros e árvores (estilo dos vídeos do INPI)
    SEMENTE = 3; const g = new THREE.Group(); chaoVerde(g, 260);
    const p = piso({ tipo: "praca", larg: 70, prof: 40 }); p.position.z = -6; g.add(p);
    const cores = ["#f1e4c6", "#f6c9a8", "#cfe0e6", "#f3e0a8", "#d9ecd2"], tetos = ["#d9643a", "#1f6f8b", "#e0a526", "#3f8f5a", "#b8465a"];
    for (let i = 0; i < 6; i++) { const c = casa({ cor: cores[i % 5], telhado: tetos[(i + 1) % 5], larg: 7 + rnd() * 2, alt: 3 + rnd() * 0.6 }); c.position.set(-55 + i * 22, 0, -42 - rnd() * 6); g.add(c); }
    for (let i = 0; i < 4; i++) { const b = predioLP({ cor: cores[(i + 2) % 5], andares: 4 + Math.floor(rnd() * 3) }); b.position.set(-48 + i * 32, 0, -80); g.add(b); }
    for (const [x, z] of [[-30, -16], [30, -18], [-38, -4], [38, -6], [-20, -30], [20, -30]]) { const a = arvoreLP({ escala: 2.2 + rnd() * 0.6 }); a.position.set(x, 0, z); g.add(a); }
    montes(g, "#5fb04a", 7, 120); g.userData.ceu = ["#8fc8ef", "#dff0fa"]; return sombra(g);
  },
  cidade_lp: () => { // rua, calçadas, faixa de pedestre, prédios e mobiliário
    SEMENTE = 5; const g = new THREE.Group(); chaoVerde(g, 260, "#8bc860");
    const r = piso({ tipo: "rua", larg: 6, prof: 200 }); r.rotation.y = Math.PI / 2; r.position.set(0, 0, 4); g.add(r);
    const f = piso({ tipo: "faixa", larg: 4, prof: 6 }); f.position.set(5, 0.01, 4); g.add(f);
    for (const z of [-0.6, 8.6]) { const c = piso({ tipo: "calcada", larg: 200, prof: 3.2 }); c.position.z = z; g.add(c); }
    const cores = ["#e8c9a0", "#cfe0e6", "#f1e4c6", "#e7b98b", "#d6dfe8"];
    for (let i = 0; i < 6; i++) { const b = predioLP({ cor: cores[i % 5], andares: 3 + Math.floor(rnd() * 4), larg: 10 }); b.position.set(-70 + i * 28, 0, -14); g.add(b); }
    for (const [o, x] of [[posteLuz(), -6], [banco(), -2.5], [lixeira(), 1.2], [vaso({ grande: true }), 3.5], [posteLuz(), 8]]) { o.position.set(x, 0.18, -1.2); o.userData.mobilia = true; g.add(o); }
    const car = carroLP({ cor: "#2f63d8" }); car.position.set(-9, 0.1, 2.6); g.add(car);
    montes(g, "#5fb04a", 7, 120); g.userData.ceu = ["#8fc8ef", "#dff0fa"]; return sombra(g);
  },
  floresta: () => { // gramado com muitas árvores low-poly e um rio ao fundo
    SEMENTE = 9; const g = new THREE.Group(); chaoVerde(g, 120, "#6cc04a");
    const rio = caixa(140, 0.3, 12, COR.rio, 0, -0.05, -26); g.add(rio);
    espalharArvores(g, 110, 70, 6, [0.9, 1.6]);
    for (let i = 0; i < 40; i++) { const a = arvoreLP({ escala: 1.1 + rnd() * 0.6 }); a.position.set((rnd() - 0.5) * 120, 0, -36 - rnd() * 20); g.add(a); }
    g.userData.ceu = ["#8fc8ef", "#e4f3fb"]; return sombra(g);
  },
  rio: () => { // margem gramada na frente, água no meio, mata do outro lado
    SEMENTE = 13; const g = new THREE.Group();
    g.add(caixa(120, 0.3, 120, COR.rio, 0, -0.35, -40));
    const margem = caixa(120, 0.6, 14, COR.gramado, 0, -0.1, 6); g.add(margem);
    g.add(caixa(120, 0.2, 2, "#e8d29a", 0, -0.25, -1.4));
    for (let i = 0; i < 70; i++) { const a = arvoreLP({ escala: 1 + rnd() * 0.7 }); a.position.set((rnd() - 0.5) * 120, 0, -32 - rnd() * 16); g.add(a); }
    for (let i = 0; i < 5; i++) { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.06, 14), LP("#4caf3f")); v.position.set(-10 + rnd() * 20, -0.18, -6 - rnd() * 10); g.add(v); }
    g.userData.ceu = ["#8fc8ef", "#e4f3fb"]; return sombra(g);
  },
  campo: () => { // plantação com cerca e árvores
    SEMENTE = 17; const g = new THREE.Group(); chaoVerde(g, 100, "#7cc456");
    const p = plantacao({ larg: 16, prof: 10, linhas: 10 }); p.position.set(0, 0, -8); g.add(p);
    const c = cerca({ comp: 16 }); c.position.set(0, 0, -2.4); g.add(c);
    espalharArvores(g, 40, 80, 12, [1, 1.5]);
    montes(g, "#5fb04a"); g.userData.ceu = ["#8fc8ef", "#e4f3fb"]; return sombra(g);
  },
  porto: () => { // cais de madeira na beira do rio
    SEMENTE = 21; const g = new THREE.Group();
    g.add(caixa(120, 0.3, 120, COR.rio, 0, -0.35, -30));
    const cais = new THREE.Mesh(new THREE.BoxGeometry(14, 0.3, 6), new THREE.MeshStandardMaterial({ map: tabuas(), roughness: 0.9 })); cais.position.set(0, 0.1, 4); g.add(cais);
    for (let i = 0; i < 6; i++) g.add(cil(0.18, 0.18, 2, "#5a3a22", 6, -6.5 + i * 2.6, -0.6, 1.2));
    g.add(caixa(120, 0.6, 10, COR.gramado, 0, -0.1, 12));
    for (let i = 0; i < 50; i++) { const a = arvoreLP({ escala: 1 + rnd() * 0.6 }); a.position.set((rnd() - 0.5) * 120, 0, -40 - rnd() * 14); g.add(a); }
    g.userData.ceu = ["#8fc8ef", "#e4f3fb"]; return sombra(g);
  },
  palco_azul: () => { // fundo azul-marinho liso com plataforma de anel dourado (cenas de "dados", vaca, leis)
    const g = new THREE.Group();
    const p = plataforma({ raio: 9 }); g.add(p);
    g.userData.ceu = ["#162a5c", "#22407e"]; g.userData.semNevoa = true; return g;
  },
  por_do_sol: () => { // céu laranja e sol baixo sobre a água (abertura dramática)
    SEMENTE = 25; const g = new THREE.Group();
    g.add(caixa(160, 0.3, 160, "#4a8fc0", 0, -0.35, -40));
    const s = sol(); s.position.set(0, 9, -70); s.scale.setScalar(2); g.add(s);
    g.userData.ceu = ["#e69a5a", "#f6d8a0"]; return g;
  },
  espaco: () => { // céu estrelado para o globo
    const g = new THREE.Group();
    const pts = new Float32Array(1500); for (let i = 0; i < 1500; i += 3) { const a = rnd() * Math.PI * 2, b = (rnd() - 0.3) * 1.4, r = 80; pts[i] = Math.cos(a) * Math.cos(b) * r; pts[i + 1] = Math.sin(b) * r; pts[i + 2] = Math.sin(a) * Math.cos(b) * r; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    g.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: "#ffffff", size: 0.35 })));
    g.userData.ceu = ["#0b1430", "#1a2b5c"]; g.userData.semNevoa = true; return g;
  },
});
