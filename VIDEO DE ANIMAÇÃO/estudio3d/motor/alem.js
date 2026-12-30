// Cenários e objetos exclusivos da conta Além de Mim (mente, hábitos e treino).
// Nada aqui vem dos cenários da DoctorFit ou da PHcont: cores intensas (magenta, coral, laranja, violeta, dourado),
// mundos estilizados e flutuantes. Nomes sempre com o prefixo "adm_".
import * as THREE from "./lib/three.module.js";
import { MAT } from "./elenco.js";
import { registrarObjetos, registrarCenarios, texturaTexto, traduzir } from "./objetos.js";

export const ADM = {
  magenta: "#e0337a", rosa: "#ff5fa2", rosaClaro: "#ffb3d1", coral: "#ff6b4a", laranja: "#ff9a1f",
  dourado: "#ffc233", violeta: "#7b2cbf", violetaEsc: "#3b1a5e", chocolate: "#5a2e1e", caramelo: "#c97b3d",
  creme: "#fff1e6",
};

const sombra = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const BRILHO = (cor, forca = 1.2) => new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: forca, roughness: 0.4 });
const VIDRO = (cor, op = 0.28) => new THREE.MeshStandardMaterial({ color: cor, transparent: true, opacity: op, roughness: 0.05, metalness: 0.1, depthWrite: false });

function caixa(g, w, h, d, cor, x, y, z, r = 0.7) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof cor === "string" ? MAT(cor, r) : cor); m.position.set(x, y, z); g.add(m); return m; }
function cil(g, rt, rb, h, cor, x, y, z, seg = 40) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof cor === "string" ? MAT(cor, 0.6) : cor); m.position.set(x, y, z); g.add(m); return m; }
function bola(g, r, cor, x, y, z) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), typeof cor === "string" ? MAT(cor, 0.5) : cor); m.position.set(x, y, z); g.add(m); return m; }
function liga(g, a, b, mat, esp = 0.06) { // tubo fino entre dois pontos (sinapse, corda)
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(esp, esp, d.length(), 8), mat);
  m.position.copy(va.clone().add(vb).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(m); return m;
}
function chao(g, cor, tam = 300) { const c = new THREE.Mesh(new THREE.BoxGeometry(tam, 0.2, tam), MAT(cor, 0.9)); c.position.y = -0.1; c.receiveShadow = true; g.add(c); }
function estrelinhas(g, n, cores, { x = 60, y0 = 6, y1 = 40, z0 = -30, z1 = -110, r = 0.25 } = {}) {
  for (let i = 0; i < n; i++) bola(g, r * (0.6 + rnd(i) * 0.9), BRILHO(cores[i % cores.length], 1.6), (rnd(i + 1) - 0.5) * 2 * x, y0 + rnd(i + 2) * (y1 - y0), z0 + rnd(i + 3) * (z1 - z0));
}

// ---------------------------------------------------------------- objetos
function cerebro({ cor = "#f7a8c4", brilho = 0.18, faiscas = true } = {}) { // cérebro elaborado: hemisférios com giros (dobras), fissura no meio, cerebelo listrado, tronco e faíscas de neurônio
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: brilho, roughness: 0.42 });
  const giros = (x, y, z) => { // ondas cruzadas dão sulcos sinuosos como os do córtex
    const s1 = Math.sin(x * 7.1 + Math.sin(y * 5.3) * 1.6 + z * 2.2), s2 = Math.sin(z * 6.4 + Math.sin(x * 4.7) * 1.4 - y * 3.1), s3 = Math.sin(y * 8.2 + Math.sin(z * 6.1) * 1.2);
    return Math.abs(s1 * 0.5 + s2 * 0.35 + s3 * 0.25);
  };
  for (const lado of [-1, 1]) {
    const geo = new THREE.SphereGeometry(1, 160, 120), pos = geo.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      let x = v.x * 0.74, y = v.y * 0.82, z = v.z * 1.18;
      if (y < -0.25) y = -0.25 + (y + 0.25) * 0.55; // base mais achatada
      if (lado * x < -0.55) x = lado * -0.55 + (x - lado * -0.55) * 0.35; // face de dentro reta (fissura entre os hemisférios)
      const n = new THREE.Vector3(x, y, z).normalize(), d = 0.085 * Math.pow(giros(x + lado * 0.3, y, z), 0.6);
      v.set(x + n.x * d, y + n.y * d, z + n.z * d); pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    const h = new THREE.Mesh(geo, mat); h.position.set(lado * 0.58, 1.35, 0); g.add(h);
  }
  // cerebelo: atrás e embaixo, com listras horizontais
  const cg = new THREE.SphereGeometry(0.62, 96, 64), cp = cg.attributes.position, w = new THREE.Vector3();
  for (let i = 0; i < cp.count; i++) { w.fromBufferAttribute(cp, i); const k = 1 + 0.05 * Math.abs(Math.sin(w.y * 38)); w.set(w.x * 1.6 * k, w.y * 0.75 * k, w.z * 0.95 * k); cp.setXYZ(i, w.x, w.y, w.z); }
  cg.computeVertexNormals();
  const cm = new THREE.MeshStandardMaterial({ color: "#ef8fb2", emissive: "#ef8fb2", emissiveIntensity: brilho, roughness: 0.45 });
  const cb = new THREE.Mesh(cg, cm); cb.position.set(0, 0.62, -0.95); g.add(cb);
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 1.0, 24), cm); tr.position.set(0, 0.35, -0.45); tr.rotation.x = 0.35; g.add(tr);
  if (faiscas) for (let i = 0; i < 14; i++) { // pontinhos de luz (sinapses) sobre o córtex
    const a = rnd(i) * Math.PI * 2, e = 0.2 + rnd(i + 5) * 1.1, s = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), BRILHO(i % 2 ? "#fff1a8" : "#ffffff", 2.2));
    s.position.set(Math.cos(a) * 1.25, 1.35 + Math.sin(e) * 0.95, Math.sin(a) * 1.25); g.add(s);
  }
  g.userData.brilho = mat; return sombra(g);
}
function celularBrilho({ tela = ADM.rosa } = {}) {
  const g = new THREE.Group();
  caixa(g, 0.9, 1.7, 0.1, "#1d1420", 0, 0.85, 0);
  const t = caixa(g, 0.78, 1.5, 0.02, BRILHO(tela, 1.4), 0, 0.85, 0.06);
  t.userData.semSombra = true;
  return sombra(g);
}
function sofa({ cor = ADM.magenta, almofada = ADM.dourado } = {}) {
  const g = new THREE.Group();
  caixa(g, 4.2, 0.8, 1.8, cor, 0, 0.55, 0, 0.9); caixa(g, 4.2, 1.5, 0.5, cor, 0, 1.2, -0.75, 0.9);
  for (const x of [-2.0, 2.0]) caixa(g, 0.45, 1.1, 1.8, cor, x, 0.95, 0, 0.9);
  for (const x of [-1.0, 1.0]) caixa(g, 1.7, 0.35, 1.3, "#ff7fb0", x, 1.1, 0.15, 0.95);
  const a = caixa(g, 0.8, 0.8, 0.25, almofada, 1.3, 1.5, -0.35, 0.95); a.rotation.z = 0.25;
  return sombra(g);
}
function bolhaConforto({ raio = 4.6, cor = ADM.rosaClaro } = {}) { // bolha translúcida (a zona de conforto)
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.SphereGeometry(raio, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.62), VIDRO(cor, 0.22)); b.position.y = 0; g.add(b);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(raio * 0.83, 0.08, 10, 64), BRILHO(ADM.rosa, 0.9)); aro.rotation.x = Math.PI / 2; aro.position.y = 0.06; g.add(aro);
  // reflexos
  const r1 = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.6 }));
  r1.scale.set(1, 1.8, 0.2); r1.position.set(-raio * 0.45, raio * 0.6, raio * 0.6); g.add(r1);
  return g;
}
function pilhaLivros({ n = 4 } = {}) {
  const g = new THREE.Group(), cores = [ADM.violeta, ADM.coral, ADM.dourado, ADM.magenta, ADM.laranja];
  for (let i = 0; i < n; i++) { const l = caixa(g, 1.6 - rnd(i) * 0.3, 0.32, 1.1, cores[i % cores.length], (rnd(i + 4) - 0.5) * 0.2, 0.16 + i * 0.33, 0); l.rotation.y = (rnd(i + 9) - 0.5) * 0.4; caixa(g, 1.5, 0.24, 0.02, ADM.creme, l.position.x, l.position.y, 0.56); }
  return sombra(g);
}
function barra({ anilha = ADM.dourado, larg = 3.4 } = {}) { // barra olímpica com anilhas (exclusiva: dourado + magenta)
  const g = new THREE.Group(), m = MAT("#d8d8e0", 0.25); m.metalness = 0.6;
  const b = cil(g, 0.06, 0.06, larg, m, 0, 0, 0, 12); b.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) for (const [k, r] of [[0, 0.62], [1, 0.5]]) { const a = cil(g, r, r, 0.16, k ? ADM.magenta : anilha, s * (larg / 2 - 0.35 - k * 0.18), 0, 0, 32); a.rotation.z = Math.PI / 2; }
  return sombra(g);
}
function kettle({ cor = ADM.violeta } = {}) {
  const g = new THREE.Group(); bola(g, 0.45, cor, 0, 0.45, 0);
  const al = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 10, 24, Math.PI), MAT(cor, 0.5)); al.position.y = 0.85; g.add(al);
  return sombra(g);
}
function caixaSalto({ cor = ADM.laranja, alt = 1.0 } = {}) { const g = new THREE.Group(); caixa(g, 1.6, alt, 1.3, cor, 0, alt / 2, 0); caixa(g, 1.62, 0.08, 1.32, "#ffffff", 0, alt - 0.04, 0); return sombra(g); }
// cartaz de parede com informação (título + linhas), levemente torto: parede viva, nada muito reto
function cartaz(g, { titulo = "", linhas = [], bg = "#ffffff", fg = "#2a1a20", destaque = "#ff4f9a", w = 3, h = 4, x = 0, y = 5, z = -10, rot = 0, fita = true } = {}) {
  const c = document.createElement("canvas"), W = 512, H = Math.round(512 * h / w); c.width = W; c.height = H; const k = c.getContext("2d");
  k.fillStyle = bg; k.fillRect(0, 0, W, H);
  k.fillStyle = destaque; k.fillRect(0, 0, W, Math.round(H * 0.06));
  k.fillStyle = fg; k.textAlign = "left"; k.textBaseline = "top";
  let fy = H * 0.12; k.font = `900 ${Math.round(W * 0.12)}px Poppins, sans-serif`;
  for (const l of [].concat(titulo).map(traduzir)) { k.fillText(l, W * 0.08, fy, W * 0.84); fy += W * 0.135; }
  fy += W * 0.04; k.font = `700 ${Math.round(W * 0.068)}px Poppins, sans-serif`;
  for (const l of linhas.map(traduzir)) { if (l.startsWith("*")) { k.fillStyle = destaque; k.fillRect(W * 0.08, fy + W * 0.025, W * 0.035, W * 0.035); k.fillStyle = fg; k.fillText(l.slice(1), W * 0.15, fy, W * 0.77); } else k.fillText(l, W * 0.08, fy, W * 0.84); fy += W * 0.095; }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85 })); m.position.set(x, y, z); m.rotation.z = rot; g.add(m);
  if (fita) { const f = caixa(g, w * 0.3, 0.22, 0.02, "#f6e7c8", x + Math.sin(rot) * -h / 2, y + h / 2 - 0.05, z + 0.02, 0.9); f.rotation.z = rot - 0.12; }
  return m;
}

function placaNeon({ texto = "DESCONFORTO", cor = ADM.rosa, largura = 6, fundo = "#1b0f24" } = {}) {
  const g = new THREE.Group(), h = largura * 0.22;
  const t = texturaTexto([texto], { bg: fundo, fg: cor, w: 1024, h: Math.round(1024 * 0.22), fs: 150, raio: 40, borda: cor });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(largura, h), new THREE.MeshStandardMaterial({ map: t, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.9 }));
  p.position.y = h / 2; g.add(p); return g;
}
// portal de luz (ir "além"): anel brilhante em degradê azul→verde, disco interno luminoso e faíscas em volta
function portal({ raio = 3.2 } = {}) {
  const g = new THREE.Group();
  const cores = ["#5fd3ff", "#4fb8ff", "#46e0a8", "#7cf0c8"];
  for (let i = 0; i < 4; i++) { const an = new THREE.Mesh(new THREE.TorusGeometry(raio + i * 0.12, 0.16 - i * 0.02, 20, 96), BRILHO(cores[i], 1.6 - i * 0.2)); an.position.y = raio + 0.3; g.add(an); }
  const tx = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); const gr = x.createRadialGradient(128, 128, 10, 128, 128, 128);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(170,235,255,.9)"); gr.addColorStop(0.75, "rgba(80,190,255,.55)"); gr.addColorStop(1, "rgba(70,224,168,.25)"); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
  const disco = new THREE.Mesh(new THREE.CircleGeometry(raio, 64), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); disco.position.set(0, raio + 0.3, -0.05); g.add(disco);
  for (let i = 0; i < 26; i++) { const a = rnd(i) * Math.PI * 2, r = raio + 0.5 + rnd(i + 4) * 1.6; bola(g, 0.06 + rnd(i + 8) * 0.1, BRILHO(["#ffffff", "#bff4ff", "#a8ffd9"][i % 3], 2), Math.cos(a) * r, raio + 0.3 + Math.sin(a) * r, rnd(i + 2) * 0.8 - 0.4); }
  return g;
}
// bandeira no pico: mastro, tecido levemente ondulado com o texto
function bandeira({ texto = "ALÉM", cor = "#ffffff", fg = "#1f5fd6" } = {}) {
  const g = new THREE.Group(); cil(g, 0.07, 0.07, 5, "#d9dde3", 0, 2.5, 0, 12); bola(g, 0.14, "#ffd21f", 0, 5.05, 0);
  const tx = texturaTexto([texto], { bg: cor, fg, w: 1024, h: 600, fs: 260, raio: 0, borda: cor });
  const geo = new THREE.PlaneGeometry(2.6, 1.5, 24, 6); const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); pos.setZ(i, Math.sin((x + 1.3) * 2.4) * 0.12 * (x + 1.3) / 2.6); }
  geo.computeVertexNormals();
  const f = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tx, side: THREE.DoubleSide, roughness: 0.7 })); f.position.set(1.33, 4.2, 0); g.add(f);
  return g;
}
// lulu da pomerânia creme, filhote (referência da usuária): corpo e cabeça lisos cobertos de milhares de fiozinhos
// finos (InstancedMesh de cones apontando para fora, em degradê creme), juba grande no peito, orelhas pontudas rosadas,
// cara pequena de raposinha com olhos grandes e rabo de pluma sobre as costas
function cachorroPeludo({ escala = 1 } = {}) {
  const g = new THREE.Group();
  const base = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1 });
  const fio = new THREE.ConeGeometry(0.05, 1, 8); fio.translate(0, 0.5, 0);
  const matFio = new THREE.MeshLambertMaterial({ color: "#ffffff" });
  const tons = ["#fff9f0", "#fcf1e3", "#f8ead8", "#fff5e8", "#f5e6d2"].map((c) => new THREE.Color(c));
  const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), m4 = new THREE.Matrix4(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
  let seed = 1; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // pelo macio por camadas ("shell fur"): o elipsoide é repetido em várias cascas um pouco maiores, cada uma com um mapa
  // de fios (pontinhos de ruído) que vai rareando para fora; de longe vira um pelo fofo e aveludado, sem pontas duras
  const ruido = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); const im = x.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) { const v = Math.floor(r() * 255); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
    x.putImageData(im, 0, 0); const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(6, 6); tx.magFilter = THREE.NearestFilter; return tx; })();
  const geoS = new THREE.SphereGeometry(1, 48, 32);
  const pelagem = (c, R, n, len, { dir = [0, -0.25, 0.1] } = {}) => {
    const N = 18;
    for (let i = 0; i <= N; i++) {
      const f = i / N, k = 1 + (len / Math.max(...R)) * f * 1.4;
      const cor = new THREE.Color("#f3e2cc").lerp(new THREE.Color("#fffaf2"), Math.min(1, 0.35 + f));
      const mat = i === 0 ? new THREE.MeshLambertMaterial({ color: "#f3e2cc" }) : new THREE.MeshLambertMaterial({ color: cor, alphaMap: ruido, alphaTest: 0.15 + f * 0.8, transparent: false });
      const s = new THREE.Mesh(geoS, mat); s.scale.set(R[0] * k, R[1] * k, R[2] * k);
      s.position.set(c[0] + dir[0] * len * f * f * 0.6, c[1] + dir[1] * len * f * f * 0.6, c[2] + dir[2] * len * f * f * 0.6); g.add(s);
    }
  };
  pelagem([0, 0.55, 0], [0.42, 0.42, 0.4], 4200, 0.17);                       // corpo
  pelagem([0, 0.85, 0.22], [0.42, 0.36, 0.3], 3200, 0.2, { dir: [0, -0.3, 0.3] }); // juba do peito
  for (const sx of [-0.17, 0.17]) pelagem([sx, 0.12, 0.3], [0.1, 0.12, 0.1], 160, 0.08); // patinhas
  const hy = 1.25;
  pelagem([0, hy, -0.02], [0.47, 0.45, 0.32], 4200, 0.17, { dir: [0, 0.1, -0.25], so: (x, y, z) => z < 0.5 }); // juba em volta da cara
  const cara = bola(g, 0.36, "#fff7ec", 0, hy - 0.02, 0.14); cara.scale.set(1, 0.95, 0.9); cara.material.roughness = 1;
  const foc = bola(g, 0.15, "#fffaf3", 0, hy - 0.13, 0.58); foc.scale.set(1.1, 0.8, 1.0); foc.material.roughness = 1;
  const nar = bola(g, 0.06, "#1b1b1f", 0, hy - 0.08, 0.73); nar.scale.set(1.3, 0.9, 0.8); nar.material.roughness = 0.2;
  const lin = bola(g, 0.045, "#ff7aa0", 0, hy - 0.24, 0.66); lin.scale.set(1, 1.3, 0.5);
  for (const sx of [-0.15, 0.15]) { const o = bola(g, 0.085, "#141416", sx, hy + 0.07, 0.6); o.material.roughness = 0.05; bola(g, 0.03, "#ffffff", sx + 0.025, hy + 0.11, 0.68); }
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 12), base("#fbefdf")); e.position.set(sx * 0.27, hy + 0.56, 0.06); e.rotation.z = -sx * 0.3; g.add(e);
    const ei = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 12), MAT("#ffc2d1", 0.8)); ei.position.set(sx * 0.265, hy + 0.54, 0.14); ei.rotation.z = -sx * 0.3; g.add(ei); }
  pelagem([0.12, 0.98, -0.42], [0.26, 0.3, 0.22], 2400, 0.2, { dir: [0.2, 0.7, -0.3] }); // rabo de pluma
  g.scale.setScalar(escala);
  return g;
}
registrarObjetos({
  adm_cachorro: (p) => cachorroPeludo(p),
  adm_portal: (p) => portal(p), adm_bandeira: (p) => bandeira(p),
  adm_cerebro: (p) => cerebro(p), adm_celular: (p) => celularBrilho(p), adm_sofa: (p) => sofa(p),
  adm_bolha: (p) => bolhaConforto(p), adm_livros: (p) => pilhaLivros(p), adm_barra: (p) => barra(p),
  adm_kettlebell: (p) => kettle(p), adm_caixa_salto: (p) => caixaSalto(p), adm_neon: (p) => placaNeon(p),
});

// ---------------------------------------------------------------- cenários
registrarCenarios({
  // sala clean (zona de conforto): parede branca, piso de madeira clara, sofá rosa, tapete, planta, luminária, estante e quadros;
  // a bolha da zona de conforto fica bem sutil em volta do sofá
  adm_sala: () => {
    const g = new THREE.Group();
    const madeira = (() => { const c = document.createElement("canvas"); c.width = 512; c.height = 512; const x = c.getContext("2d");
      for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? "#e9d6bf" : "#e3cdb2"; x.fillRect(0, i * 64, 512, 64); x.fillStyle = "rgba(160,120,80,.18)"; x.fillRect((i * 173) % 512, i * 64, 3, 64); x.fillRect(0, i * 64, 512, 2); }
      const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(5, 5); tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
    const piso = new THREE.Mesh(new THREE.BoxGeometry(44, 0.2, 34), new THREE.MeshStandardMaterial({ map: madeira, roughness: 0.6 })); piso.position.set(0, -0.1, -5); piso.receiveShadow = true; g.add(piso);
    caixa(g, 44, 12, 0.4, "#ffffff", 0, 6, -11, 0.95); caixa(g, 0.4, 12, 34, "#f6f2ee", -21, 6, -5, 0.95); caixa(g, 0.4, 12, 34, "#f6f2ee", 21, 6, -5, 0.95);
    caixa(g, 44, 0.35, 0.1, "#ffffff", 0, 0.18, -10.78); // rodapé
    // janela grande com céu claro
    const vista = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const x = c.getContext("2d"); const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#bfe3ff"); gr.addColorStop(1, "#ffe1ec"); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
    const jan = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.2), new THREE.MeshBasicMaterial({ map: vista })); jan.position.set(9.5, 6.2, -10.75); g.add(jan);
    for (const [w, h, x, y] of [[6.8, 0.22, 9.5, 9.35], [6.8, 0.22, 9.5, 3.05], [0.22, 6.4, 6.2, 6.2], [0.22, 6.4, 12.8, 6.2], [0.12, 6.2, 9.5, 6.2]]) caixa(g, w, h, 0.25, "#ffffff", x, y, -10.62);
    for (const x of [5.6, 13.4]) { const c = caixa(g, 1.0, 7.4, 0.15, "#fde3ec", x, 6.4, -10.5, 0.95); c.scale.z = 1; } // cortinas rosinha
    // sofá rosa com almofadas brancas e uma manta
    const s = sofa({ cor: "#f39ab9", almofada: "#ffffff" }); s.position.set(-4.5, 0, -8.6); g.add(s);
    const manta = caixa(g, 1.2, 0.06, 1.6, "#ffffff", -2.8, 1.33, -8.4); manta.rotation.y = 0.2;
    // tapete redondo, mesinha de centro com livros e vaso
    cil(g, 3.4, 3.4, 0.04, "#f7eee7", -3.2, 0.02, -4.4, 64);
    cil(g, 1.1, 1.1, 0.12, "#ffffff", -3.2, 0.9, -5.2, 40); cil(g, 0.1, 0.1, 0.85, "#d9c2a5", -3.2, 0.45, -5.2, 12);
    const lv = pilhaLivros({ n: 2 }); lv.scale.setScalar(0.4); lv.position.set(-3.5, 0.96, -5.2); g.add(lv);
    cil(g, 0.16, 0.12, 0.35, "#ffffff", -2.8, 1.13, -5.0, 16); bola(g, 0.16, "#f39ab9", -2.8, 1.4, -5.0);
    // planta grande num vaso branco
    cil(g, 0.75, 0.6, 1.4, "#ffffff", -11, 0.7, -8.8, 32);
    for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8), MAT(i % 2 ? "#5fae6b" : "#4c9a5b", 0.7)); f.scale.set(0.5, 1.4, 0.25); f.position.set(-11 + Math.cos(i * 0.7) * 0.6, 2.2 + rnd(i) * 1.2, -8.8 + Math.sin(i * 0.7) * 0.6); f.rotation.z = Math.cos(i * 0.7) * 0.6; f.rotation.x = Math.sin(i * 0.7) * 0.5; g.add(f); }
    // luminária de chão dourada
    cil(g, 0.4, 0.45, 0.08, "#d4af37", 1.6, 0.04, -9.2, 24); cil(g, 0.04, 0.04, 4.4, "#d4af37", 1.6, 2.2, -9.2, 8);
    const cup = cil(g, 0.5, 0.75, 0.8, "#ffffff", 1.6, 4.6, -9.2, 24); bola(g, 0.18, BRILHO("#fff3d1", 1.4), 1.6, 4.35, -9.2);
    // quadros minimalistas e prateleira com livros
    for (const [x, c] of [[-6.2, "#f39ab9"], [-3.0, "#e9d6bf"]]) { caixa(g, 2.2, 2.8, 0.1, "#ffffff", x, 6.6, -10.7); caixa(g, 1.8, 2.4, 0.04, c, x, 6.6, -10.62); }
    caixa(g, 4.4, 0.15, 0.9, "#ffffff", -16, 5.2, -10.4); const lv2 = pilhaLivros({ n: 4 }); lv2.rotation.z = Math.PI / 2; lv2.scale.setScalar(0.55); lv2.position.set(-16.6, 5.8, -10.4); g.add(lv2);
    // bolha sutil da zona de conforto em volta do sofá
    const b = bolhaConforto({ raio: 5.2, cor: "#ffd1e2" }); b.position.set(-4.5, 0, -7.4); b.children[0].material.opacity = 0.12; g.add(b);
    g.userData.luzChao = "#f6e6dc";
    g.userData.ceu = "#fbf6f2";
    return sombra(g);
  },
  // dentro da mente: plataforma violeta flutuando num céu magenta, neurônios brilhando ligados por sinapses
  adm_mente: () => {
    const g = new THREE.Group();
    cil(g, 12, 11, 1.2, "#14264d", 0, -0.6, 0, 64);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(11.9, 0.14, 10, 96), BRILHO("#8fd3ff", 1.4)); aro.rotation.x = Math.PI / 2; aro.position.y = 0.02; g.add(aro);
    for (let k = 0; k < 3; k++) { const a = new THREE.Mesh(new THREE.TorusGeometry(4 + k * 2.6, 0.05, 8, 80), BRILHO(["#ffffff", "#8fd3ff", "#5aa9ff"][k], 1.1)); a.rotation.x = Math.PI / 2; a.position.y = 0.03; g.add(a); }
    const nos = [];
    for (let i = 0; i < 46; i++) { const p = [(rnd(i) - 0.5) * 90, 3 + rnd(i + 11) * 34, -16 - rnd(i + 23) * 60]; nos.push(p); bola(g, 0.5 + rnd(i + 5) * 0.9, BRILHO(["#8fd3ff", "#ffffff", "#5aa9ff", "#b8f0e0"][i % 4], 1.4), ...p); }
    const sin = BRILHO("#bfe6ff", 0.8);
    nos.forEach((p, i) => { const q = nos[(i * 7 + 3) % nos.length]; if (Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 34) liga(g, p, q, sin, 0.07); });
    estrelinhas(g, 70, ["#ffffff", "#cfeaff"], { r: 0.18 });
    g.userData.luzChao = "#f3c2b0"; // luz de baixo quente (sem ela a pele fica esverdeada)
    g.userData.ceu = ["#0b1a3a", "#2f6fb8"];
    return sombra(g);
  },
  // zona de conforto: chão coral, a bolha com sofá e celular, e uma escada colorida que sobe para fora dela
  adm_conforto: () => {
    const g = new THREE.Group();
    chao(g, "#ff8a65");
    const disco = cil(g, 9, 9, 0.1, "#ffb199", -7, 0.02, -4, 64); disco.receiveShadow = true;
    const b = bolhaConforto({ raio: 6.5 }); b.position.set(-7, 0, -4); g.add(b);
    const s = sofa(); s.position.set(-7.5, 0, -5.4); g.add(s);
    const c = celularBrilho(); c.position.set(-5.2, 1.0, -4.0); c.rotation.set(-0.3, -0.4, 0); g.add(c);
    const cores = [ADM.dourado, ADM.laranja, ADM.coral, ADM.magenta, ADM.violeta, "#4a1d7a"];
    for (let i = 0; i < 6; i++) caixa(g, 3.2, 0.8 + i * 0.8, 2.2, cores[i], 6 + i * 1.6, (0.8 + i * 0.8) / 2, -6 - i * 1.4);
    const n = placaNeon({ texto: "CRESCIMENTO", cor: ADM.dourado, largura: 5 }); n.position.set(15.5, 5.6, -13.5); n.rotation.y = -0.3; g.add(n);
    for (let i = 0; i < 9; i++) { const a = bola(g, 1.2 + rnd(i) * 1.6, [ADM.magenta, ADM.violeta, ADM.coral][i % 3], -30 + i * 8, 0.6, -28 - rnd(i + 2) * 12); a.scale.y = 0.7; }
    g.userData.luzChao = "#f3c2b0"; // luz de baixo quente (sem ela a pele fica esverdeada)
    g.userData.ceu = ["#ff3d7f", "#ffc46b"];
    return sombra(g);
  },
  // o desconforto: montanha de pedra em tons de rosa-queimado (uma cor só, sem faixas), pico com neve, trilha subindo e sol dourado
  adm_montanha: () => {
    const g = new THREE.Group();
    chao(g, "#5f8fc9");
    const rocha = (r, h, x, z, cor, i) => { // montanha facetada: cone de poucos lados com vértices puxados
      const geo = new THREE.ConeGeometry(r, h, 9, 4), pos = geo.attributes.position, v = new THREE.Vector3();
      for (let k = 0; k < pos.count; k++) { v.fromBufferAttribute(pos, k); if (v.y < h / 2 - 0.01) { const j = 1 + (rnd(k + i * 31) - 0.5) * 0.22; v.x *= j; v.z *= j; v.y += (rnd(k * 3 + i) - 0.5) * 0.6; } pos.setXYZ(k, v.x, v.y, v.z); }
      geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: cor, roughness: 0.9, flatShading: true }));
      m.position.set(x, h / 2 - 0.3, z); g.add(m); return m;
    };
    const principal = rocha(22, 30, 0, -48, "#2f5ea8", 1);
    const neve = new THREE.Mesh(new THREE.ConeGeometry(5.2, 7.2, 9), new THREE.MeshStandardMaterial({ color: "#fff7f4", roughness: 0.8, flatShading: true })); neve.position.set(0, 30 - 0.3 - 3.4 + 0.2, -48); g.add(neve);
    rocha(14, 18, -24, -40, "#3f74c2", 2); rocha(15, 20, 25, -42, "#244f94", 3); rocha(9, 10, -14, -26, "#4d86d1", 4); rocha(10, 11, 15, -28, "#356bb8", 5);
    // trilha clara em zigue-zague subindo
    const pts = []; for (let k = 0; k <= 30; k++) { const u = k / 30; pts.push(new THREE.Vector3(Math.sin(u * 9) * (6 - u * 5), 0.06 + u * u * 20, -10 - u * 34)); }
    const trilha = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.16, 6), MAT("#ffe6d6", 0.9)); trilha.scale.y = 1;
    for (let i = 0; i < 7; i++) caixa(g, 0.6, 0.05, 0.9, "#ffffff", (i % 2 ? 0.5 : -0.5), 0.03, 3 - i * 2.6); // pegadas
    for (let i = 0; i < 10; i++) { const p = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4 + rnd(i) * 0.7), new THREE.MeshStandardMaterial({ color: "#2a568f", roughness: 0.95, flatShading: true })); p.position.set((rnd(i + 1) - 0.5) * 24, 0.2, -6 - rnd(i + 2) * 14); g.add(p); } // pedrinhas
    const sol = bola(g, 6, BRILHO("#ffe07a", 1.3), 14, 30, -80);
    g.userData.luzChao = "#f3c2b0";
    g.userData.ceu = ["#1f6fd6", "#8fd0ff"];
    return sombra(g);
  },
  // treino ao ar livre: ilha flutuante com piso rosa, equipamentos dourados, magenta e violeta, céu violeta-rosa
  adm_treino: () => {
    const g = new THREE.Group();
    cil(g, 13, 9, 3, ADM.chocolate, 0, -1.5, 0, 48);
    cil(g, 13, 13, 0.25, ADM.rosa, 0, 0.0, 0, 64);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(12.9, 0.12, 8, 96), BRILHO(ADM.dourado, 1.1)); aro.rotation.x = Math.PI / 2; aro.position.y = 0.14; g.add(aro);
    // arco de barra fixa
    const arco = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.22, 12, 48, Math.PI), MAT(ADM.magenta, 0.4)); arco.position.set(0, 0.1, -8); g.add(arco);
    // rack com barra
    for (const x of [-7.8, -5.2]) caixa(g, 0.3, 4.2, 0.3, ADM.violeta, x, 2.2, -6);
    const br = barra(); br.position.set(-6.5, 3.2, -5.8); g.add(br);
    for (const [x, c, a] of [[6.2, ADM.laranja, 1.2], [7.8, ADM.violeta, 0.8], [6.9, ADM.coral, 0.6]]) { const cx = caixaSalto({ cor: c, alt: a }); cx.position.set(x, 0.12, -5.5 + (a < 1 ? 1.6 : 0)); g.add(cx); }
    [[-3, -9.5, ADM.dourado], [-2, -9.6, ADM.violeta], [2.4, -9.4, ADM.coral], [3.4, -9.6, ADM.magenta]].forEach(([x, z, c]) => { const k = kettle({ cor: c }); k.position.set(x, 0.12, z); g.add(k); });
    // ilhas menores flutuando ao fundo
    for (let i = 0; i < 6; i++) { const r = 2 + rnd(i) * 3; const il = cil(g, r, r * 0.4, 2, ADM.chocolate, -40 + i * 16, 4 + rnd(i + 1) * 14, -40 - rnd(i + 2) * 25, 24); cil(g, r, r, 0.3, [ADM.rosa, ADM.dourado, ADM.coral][i % 3], il.position.x, il.position.y + 1.1, il.position.z, 24); }
    estrelinhas(g, 40, ["#ffffff", ADM.dourado], { r: 0.15 });
    g.userData.luzChao = "#f3c2b0"; // luz de baixo quente (sem ela a pele fica esverdeada)
    g.userData.ceu = ["#5a189a", "#ff7eb6"];
    return sombra(g);
  },
  // quarto ao amanhecer: parede rosa intensa, cama violeta, janela com o nascer do sol, celular brilhando
  // academia moderna (estilo das grandes redes, mas com a identidade da Além de Mim): piso de borracha grafite, parede de espelho,
  // gaiola de agachamento com barra, rack de halteres, banco, esteiras de frente pro vidro, luz de LED no teto e letreiro neon rosa
  adm_academia: () => {
    const g = new THREE.Group();
    const piso = (() => { const c = document.createElement("canvas"); c.width = 512; c.height = 512; const x = c.getContext("2d");
      x.fillStyle = "#b98a5e"; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * 0.06})`; x.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
      x.strokeStyle = "#a47a52"; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 128, 0); x.lineTo(i * 128, 512); x.stroke(); x.beginPath(); x.moveTo(0, i * 128); x.lineTo(512, i * 128); x.stroke(); }
      const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(10, 8); tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
    const ch = new THREE.Mesh(new THREE.BoxGeometry(50, 0.2, 40), new THREE.MeshStandardMaterial({ map: piso, roughness: 0.85 })); ch.position.set(0, -0.1, -6); ch.receiveShadow = true; g.add(ch);
    // paredes: fundo grafite com espelho, laterais claras
    caixa(g, 50, 13, 0.4, "#3f8f63", 0, 6.5, -14, 0.9);
    const esp = new THREE.Mesh(new THREE.BoxGeometry(22, 6.5, 0.1), new THREE.MeshStandardMaterial({ color: "#e4eef3", metalness: 0.3, roughness: 0.12 })); esp.position.set(-4, 3.6, -13.75); g.add(esp);
    for (let i = 0; i <= 4; i++) caixa(g, 0.08, 6.5, 0.14, "#2f6f4c", -15 + i * 5.5, 3.6, -13.7);
    caixa(g, 0.4, 13, 40, "#ffffff", -22, 6.5, -6, 0.95); caixa(g, 0.4, 13, 40, "#efeae6", 22, 6.5, -6, 0.95);
    caixa(g, 50, 0.6, 0.45, "#ffffff", 0, 7.4, -13.8, 0.5); // faixa rosa na parede
    const neon = placaNeon({ texto: "ALÉM DE MIM", cor: "#ffffff", largura: 9, fundo: "#2f6f4c" }); neon.position.set(-4, 9.6, -13.6); g.add(neon);
    // cartazes com informação na parede (tortinhos)
    cartaz(g, { titulo: ["TREINO", "DA SEMANA"], destaque: "#7fa88b", linhas: ["*SEG  pernas", "*QUA  costas + bíceps", "*SEX  peito + ombro", "*SÁB  cardio 30 min"], w: 3.4, h: 4.2, x: 11.5, y: 5.2, z: -13.75, rot: 0.04 });
    cartaz(g, { titulo: ["1% MELHOR", "TODO DIA"], linhas: ["constância > intensidade"], bg: "#7fa88b", fg: "#ffffff", destaque: "#ffffff", w: 3.2, h: 2.6, x: 15.6, y: 4.6, z: -13.75, rot: -0.06 });
    cartaz(g, { titulo: ["HIDRATE-SE"], linhas: ["*35 ml por kg", "*antes, durante", "  e depois"], bg: "#e8f4ff", destaque: "#3aa0ff", w: 2.6, h: 3.0, x: 18.6, y: 5.6, z: -13.75, rot: 0.08 });
    cartaz(g, { titulo: ["DESCANSO", "TAMBÉM", "É TREINO"], linhas: ["dormir 7 a 9 h"], bg: "#fff6d6", destaque: "#ffb300", w: 2.8, h: 3.4, x: -21.7, y: 5.5, z: -6, rot: 0.05 }).rotation.y = Math.PI / 2;
    // luz de LED em linhas no teto
    for (let i = 0; i < 4; i++) caixa(g, 0.35, 0.08, 30, BRILHO("#ffffff", 1.6), -12 + i * 8, 12.4, -6);
    // gaiola de agachamento com barra e anilhas
    const gx = 8, gz = -10; const aco = MAT("#1b1b1f", 0.4);
    for (const [x, z] of [[-1.7, -1.2], [1.7, -1.2], [-1.7, 1.2], [1.7, 1.2]]) caixa(g, 0.22, 7.6, 0.22, aco, gx + x, 3.8, gz + z);
    for (const z of [-1.2, 1.2]) caixa(g, 3.6, 0.22, 0.22, aco, gx, 7.5, gz + z);
    for (const x of [-1.7, 1.7]) caixa(g, 0.22, 0.22, 2.6, aco, gx + x, 7.5, gz);
    const br = barra({ anilha: "#7fa88b", larg: 5.2 }); br.position.set(gx, 4.4, gz - 1.0); g.add(br);
    caixa(g, 4.2, 0.1, 3.2, "#d8b98f", gx, 0.05, gz, 0.9); // tablado de madeira
    // rack de halteres (duas fileiras) encostado no espelho
    caixa(g, 9, 0.18, 1.3, aco, -4, 1.0, -12.6); caixa(g, 9, 0.18, 1.3, aco, -4, 1.9, -12.9);
    for (const x of [-8.2, 0.2]) caixa(g, 0.18, 2.0, 1.5, aco, x, 1.0, -12.7);
    for (let f = 0; f < 2; f++) for (let i = 0; i < 9; i++) { const r = 0.2 + i * 0.018, x = -7.6 + i * 0.95, y = f ? 2.15 : 1.25, z = f ? -12.9 : -12.6;
      const h = new THREE.Group(); h.position.set(x, y, z); h.rotation.y = Math.PI / 2; g.add(h);
      for (const s of [-0.32, 0.32]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.22, 6), MAT(i % 3 === 0 ? "#7fa88b" : "#2b2b30", 0.5)); c.rotation.z = Math.PI / 2; c.position.x = s; h.add(c); }
      const cabo = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8), MAT("#b8b8c0", 0.3)); cabo.rotation.z = Math.PI / 2; h.add(cabo); }
    // banco
    caixa(g, 1.0, 0.3, 3.2, "#d8b98f", 3.2, 0.95, -6.5, 0.5); caixa(g, 0.95, 0.1, 3.1, "#2f3a33", 3.2, 1.13, -6.5, 0.5);
    for (const z of [-7.7, -5.3]) caixa(g, 0.6, 0.8, 0.2, aco, 3.2, 0.4, z);
    // esteiras na lateral esquerda
    for (let i = 0; i < 3; i++) { const z = -10 + i * 3.6, x = -17;
      caixa(g, 2.0, 0.45, 4.2, "#1b1b1f", x, 0.25, z); caixa(g, 1.6, 0.05, 3.6, "#333338", x, 0.5, z);
      for (const s of [-0.9, 0.9]) { const p = caixa(g, 0.12, 2.8, 0.12, "#2a2a2e", x + s, 1.8, z - 1.7); p.rotation.x = -0.15; }
      caixa(g, 2.0, 0.9, 0.3, "#202024", x, 3.2, z - 1.9); caixa(g, 1.2, 0.6, 0.05, BRILHO("#7fd4ff", 0.9), x, 3.25, z - 1.74); }
    // anilhas encostadas e kettlebells no chão
    for (let i = 0; i < 4; i++) { const a = cil(g, 0.9 - i * 0.12, 0.9 - i * 0.12, 0.18, i % 2 ? "#7fa88b" : "#2b2b30", 13 + i * 0.25, 0.9 - i * 0.12, -12.8 + i * 0.25, 32); a.rotation.x = Math.PI / 2 - 0.15; }
    for (let i = 0; i < 4; i++) { const k = kettle({ cor: ["#7fa88b", "#2b2b30", "#3b82c4", "#2b2b30"][i] }); k.scale.setScalar(0.7); k.position.set(-2 + i * 1.1, 0, -11.2); g.add(k); }
    for (const [px, pz] of [[19.5, -12], [-19.5, -12.5]]) { cil(g, 0.8, 0.65, 1.5, "#ffffff", px, 0.75, pz, 32);
      for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 8), MAT(i % 2 ? "#6fae7d" : "#4f9563", 0.7)); f.scale.set(0.5, 1.5, 0.25); f.position.set(px + Math.cos(i * 0.7) * 0.6, 2.4 + rnd(i) * 1.3, pz + Math.sin(i * 0.7) * 0.6); f.rotation.z = Math.cos(i * 0.7) * 0.6; g.add(f); } }
    g.userData.luzChao = "#eee8e0";
    g.userData.ceu = "#dff3e6";
    return sombra(g);
  },
  adm_quarto: () => {
    const g = new THREE.Group();
    const pisoM = MAT("#c99a6a", 0.8); caixa(g, 44, 0.2, 34, pisoM, 0, -0.1, -5);
    caixa(g, 44, 12, 0.4, "#5fa8e8", 0, 6, -11); caixa(g, 0.4, 12, 34, "#7dbbf0", -21, 6, -5); caixa(g, 0.4, 12, 34, "#7dbbf0", 21, 6, -5);
    const tex = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const x = c.getContext("2d"); const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#7cc0ff"); gr.addColorStop(0.6, "#cfe8ff"); gr.addColorStop(1, "#fff4e0"); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); x.fillStyle = "#ffffff"; x.beginPath(); x.arc(128, 190, 46, 0, Math.PI * 2); x.fill(); return new THREE.CanvasTexture(c); })();
    const jan = new THREE.Mesh(new THREE.PlaneGeometry(7, 5.4), new THREE.MeshBasicMaterial({ map: tex })); jan.position.set(5.5, 6.2, -10.75); g.add(jan);
    for (const [w, h, x, y] of [[7.4, 0.3, 5.5, 9.05], [7.4, 0.3, 5.5, 3.35], [0.3, 5.6, 1.85, 6.2], [0.3, 5.6, 9.15, 6.2], [0.18, 5.4, 5.5, 6.2]]) caixa(g, w, h, 0.3, ADM.creme, x, y, -10.6);
    // cama
    caixa(g, 6.4, 0.9, 8, "#c9a27c", -6, 0.45, -6.5); caixa(g, 6.2, 0.6, 7.8, "#ffffff", -6, 1.15, -6.4, 0.95);
    caixa(g, 6.6, 3.2, 0.4, "#c9a27c", -6, 1.6, -10.5); for (const x of [-7.6, -4.4]) caixa(g, 2.4, 0.5, 1.2, ADM.creme, x, 1.7, -9.6, 0.95);
    // criado-mudo com celular e livros
    caixa(g, 1.8, 1.6, 1.6, "#ffffff", -1.6, 0.8, -9.4); const cel = celularBrilho(); cel.scale.setScalar(0.5); cel.rotation.x = -Math.PI / 2; cel.position.set(-1.6, 1.65, -9.1); g.add(cel);
    const lv = pilhaLivros({ n: 3 }); lv.scale.setScalar(0.6); lv.position.set(-1.6, 1.6, -9.7); g.add(lv);
    // tapete redondo
    cil(g, 3.6, 3.6, 0.05, "#ffffff", 2, 0.03, -2, 48);
    // quadro de cortiça com metas, post-its e uma frase (parede com informação)
    caixa(g, 6.2, 4.0, 0.15, "#c89a6a", 14.5, 6.4, -10.7, 0.95);
    cartaz(g, { titulo: ["METAS 2027"], linhas: ["*ler 12 livros", "*treinar 3x/semana", "*guardar 10%", "*dormir cedo"], w: 2.4, h: 3.0, x: 13.4, y: 6.4, z: -10.55, rot: -0.05, fita: false });
    cartaz(g, { titulo: ["HOJE"], linhas: ["1 desconforto", "escolhido"], bg: "#fff59a", destaque: "#ff4f9a", w: 1.5, h: 1.5, x: 15.8, y: 7.3, z: -10.55, rot: 0.1, fita: false });
    cartaz(g, { titulo: ["você"], linhas: ["é maior que", "a preguiça"], bg: "#ffc8de", destaque: "#ff4f9a", w: 1.5, h: 1.5, x: 16.1, y: 5.5, z: -10.55, rot: -0.12, fita: false });
    g.userData.luzChao = "#efe6de"; // luz de baixo quente (sem ela a pele fica esverdeada)
    g.userData.ceu = "#bfe2ff";
    return sombra(g);
  },
  // cozinha clean em verde e branco: bancada com frutas e salada, geladeira, prateleira com potes e cartazes de alimentação
  adm_cozinha: () => {
    const g = new THREE.Group();
    // piso de ladrilho branco e menta (xadrez)
    for (let i = -11; i < 11; i++) for (let k = -8; k < 6; k++) caixa(g, 2, 0.2, 2, (i + k) % 2 ? "#ffffff" : "#d4f3e2", i * 2 + 1, -0.1, k * 2 - 2, 0.85);
    caixa(g, 44, 12, 0.4, "#3fae78", 0, 6, -11); caixa(g, 0.4, 12, 34, "#6cc796", -21, 6, -5); caixa(g, 0.4, 12, 34, "#6cc796", 21, 6, -5);
    // azulejo branco atrás da bancada
    for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) caixa(g, 1.0, 0.6, 0.08, "#ffffff", -12 + i * 1.08 + (j % 2) * 0.54, 3.75 + j * 0.66, -10.74, 0.3);
    // bancada: armários verdes, tampo branco
    caixa(g, 16, 3.0, 2.6, "#2f9a66", -4.5, 1.5, -9.6); caixa(g, 16.4, 0.3, 2.9, "#ffffff", -4.5, 3.15, -9.55, 0.3);
    for (let i = 0; i < 5; i++) { caixa(g, 2.9, 2.5, 0.08, "#38b073", -10.6 + i * 3.05, 1.45, -8.28); caixa(g, 0.9, 0.12, 0.12, "#ffffff", -10.6 + i * 3.05, 2.4, -8.18, 0.2); }
    // fruteira com frutas
    cil(g, 1.0, 0.6, 0.45, "#ffffff", -9.5, 3.55, -9.4);
    [["#ff4b3e", -9.8, -9.3], ["#ffb02e", -9.2, -9.5], ["#7ed957", -9.5, -9.0], ["#ff4b3e", -9.1, -9.0], ["#ffd23f", -9.9, -9.7]].forEach(([c, x, z]) => bola(g, 0.32, c, x, 3.95, z));
    // tábua com legumes
    caixa(g, 2.6, 0.12, 1.4, "#e2b07a", -5.5, 3.36, -9.4); bola(g, 0.35, "#ff6b3e", -6.2, 3.7, -9.4);
    const cen = cil(g, 0.13, 0.04, 0.9, "#ff8a1f", -5.2, 3.5, -9.3); cen.rotation.z = Math.PI / 2;
    for (let k = 0; k < 4; k++) bola(g, 0.22, "#3f9b3a", -4.6 + (k % 2) * 0.25, 3.6, -9.6 + Math.floor(k / 2) * 0.3);
    // tigela de salada
    cil(g, 0.9, 0.55, 0.5, "#ffffff", -1.5, 3.55, -9.4); for (let k = 0; k < 7; k++) bola(g, 0.26, ["#5ccf5a", "#3f9b3a", "#ff5a4e"][k % 3], -1.5 + Math.cos(k) * 0.45, 3.9, -9.4 + Math.sin(k) * 0.35);
    // jarra de água com limão
    const jar = cil(g, 0.45, 0.45, 1.3, VIDRO("#bfe9ff", 0.45), 1.6, 3.95, -9.5); cil(g, 0.4, 0.4, 0.9, VIDRO("#9fdcff", 0.5), 1.6, 3.75, -9.5); bola(g, 0.18, "#ffe14d", 1.6, 4.0, -9.5);
    // geladeira branca
    caixa(g, 4, 8, 3, "#f7fbff", 7.5, 4, -9.4, 0.3); caixa(g, 4.02, 0.08, 3.02, "#d5dde6", 7.5, 5.4, -9.4);
    for (const y of [3.4, 6.6]) caixa(g, 0.15, 1.4, 0.2, "#c3ccd6", 5.85, y, -7.85, 0.2);
    // prateleira com potes
    caixa(g, 7, 0.2, 1.2, "#ffffff", -6, 8.2, -10.3); [["#ffb02e", -8.5], ["#7ed957", -7], ["#ff6b8a", -5.5], ["#f4e1c1", -4]].forEach(([c, x]) => { cil(g, 0.42, 0.42, 1.0, VIDRO("#ffffff", 0.5), x, 8.8, -10.3); cil(g, 0.38, 0.38, 0.6, c, x, 8.6, -10.3); cil(g, 0.45, 0.45, 0.15, "#2f9a66", x, 9.35, -10.3); });
    // cartazes de informação (inclinados)
    cartaz(g, { titulo: ["COMIDA DE", "VERDADE"], linhas: ["*mais verdura", "*mais fruta", "*água sempre", "*menos ultraprocessado"], bg: "#ffffff", destaque: "#2fb67a", w: 3.0, h: 3.8, x: 14, y: 6.4, z: -10.7, rot: -0.06 });
    cartaz(g, { titulo: ["METADE DO", "PRATO"], linhas: ["é salada"], bg: "#fff59a", destaque: "#2f9a66", w: 2.0, h: 1.8, x: 17.3, y: 7.2, z: -10.7, rot: 0.08 });
    // planta
    cil(g, 0.7, 0.5, 1.2, "#ffffff", 11.5, 0.6, -9.6); for (let k = 0; k < 7; k++) { const f = bola(g, 0.55, k % 2 ? "#3f9b3a" : "#5ccf5a", 11.5 + Math.cos(k * 0.9) * 0.6, 1.8 + (k % 3) * 0.4, -9.6 + Math.sin(k * 0.9) * 0.5); f.scale.set(1, 1.5, 0.6); }
    g.userData.luzChao = "#eef5ef";
    g.userData.ceu = "#d4f3e2";
    return sombra(g);
  },
  // parque de bairro ensolarado: pista de corrida de terra batida, grama com textura, árvores redondas, bancos, postes,
  // bebedouro, placa da pista e casinhas coloridas ao fundo (mundo de brinquedo detalhado, para câmera que gira em volta)
  adm_parque: () => {
    const g = new THREE.Group();
    // grama com manchas de dois verdes (textura pintada em canvas)
    const tg = (() => { const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d"); x.fillStyle = "#5fbf4a"; x.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 900; i++) { x.fillStyle = ["#6fd157", "#55ad42", "#7ad860", "#4f9f3d"][i % 4]; x.globalAlpha = 0.55; x.beginPath(); x.ellipse(rnd(i) * 512, rnd(i + 7) * 512, 3 + rnd(i + 3) * 9, 2 + rnd(i + 5) * 5, rnd(i + 9) * 3, 0, 7); x.fill(); }
      const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(14, 14); tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
    const gr = new THREE.Mesh(new THREE.BoxGeometry(160, 0.2, 160), new THREE.MeshStandardMaterial({ map: tg, roughness: 0.95 })); gr.position.set(0, -0.1, -20); gr.receiveShadow = true; g.add(gr);
    // pista: anel de terra batida laranja com faixa branca
    const tp = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#d9865a"; x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 700; i++) { x.fillStyle = ["#c97448", "#e6976b", "#b86640"][i % 3]; x.globalAlpha = 0.6; x.fillRect(rnd(i + 11) * 256, rnd(i + 13) * 256, 2, 2); } const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(30, 2); tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
    const pista = new THREE.Mesh(new THREE.RingGeometry(14, 19, 96), new THREE.MeshStandardMaterial({ map: tp, roughness: 0.9 })); pista.rotation.x = -Math.PI / 2; pista.position.set(0, 0.02, -14); pista.scale.set(1.6, 1, 1); pista.receiveShadow = true; g.add(pista);
    for (const r of [15.6, 17.4]) { const f = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.12, 96), MAT("#ffffff", 0.6)); f.rotation.x = -Math.PI / 2; f.position.set(0, 0.04, -14); f.scale.set(1.6, 1, 1); g.add(f); }
    // árvores redondas (copa em 3 bolas) espalhadas
    const arvore = (x, z, s = 1) => { cil(g, 0.35 * s, 0.45 * s, 3 * s, "#7a4a2a", x, 1.5 * s, z, 10); for (const [dx, dy, dz, r] of [[0, 4, 0, 1.9], [-1, 3.4, 0.4, 1.4], [1.1, 3.5, -0.3, 1.5]]) { const b = bola(g, r * s, rnd(x * 3 + z) > 0.5 ? "#3f9b3a" : "#4fb045", x + dx * s, dy * s, z + dz * s); b.scale.y = 0.9; } };
    [[-30, -6], [-34, -18], [-26, -30], [30, -8], [33, -22], [24, -34], [-10, -38], [8, -40], [-40, -32], [40, -36], [-18, 6], [20, 8]].forEach(([x, z], i) => arvore(x, z, 0.9 + rnd(i) * 0.5));
    // bancos de madeira à beira da pista
    const banco = (x, z, r) => { const b = new THREE.Group(); caixa(b, 3, 0.15, 0.9, "#c98a4b", 0, 1, 0); caixa(b, 3, 0.8, 0.12, "#c98a4b", 0, 1.6, -0.45); for (const sx of [-1.3, 1.3]) caixa(b, 0.12, 1, 0.8, "#3c3c3c", sx, 0.5, 0); b.position.set(x, 0, z); b.rotation.y = r; g.add(b); };
    banco(-9, -3.5, 0); banco(9, -3.5, 0); banco(-27, -14, 1.4);
    // postes de luz
    for (const [x, z] of [[-14, -2.5], [14, -2.5], [-30, -26], [30, -26]]) { cil(g, 0.12, 0.15, 6, "#2f3a46", x, 3, z, 10); bola(g, 0.45, "#fff6c8", x, 6.2, z); }
    // bebedouro e garrafinha
    cil(g, 0.5, 0.6, 2.2, "#3a8fd8", 4.5, 1.1, -3, 20); caixa(g, 1.2, 0.3, 1.0, "#e8eef4", 4.5, 2.3, -3, 0.3);
    // placa da pista (informação, inclinada)
    caixa(g, 0.25, 4, 0.25, "#6b4a2b", -4, 2, -3.2); cartaz(g, { titulo: ["PISTA 1 KM"], linhas: ["*5 voltas = 5 km", "*aqueça antes", "*beba água"], bg: "#ffffff", destaque: "#2f8f5b", w: 3.2, h: 2.6, x: -4, y: 4.6, z: -3.0, rot: 0.04, fita: false });
    // casinhas coloridas ao fundo, além das árvores
    [["#ff8a65", -22], ["#ffd54f", -10], ["#81d4fa", 2], ["#ce93d8", 14], ["#a5d6a7", 26]].forEach(([c, x], i) => { caixa(g, 7, 6, 6, c, x, 3, -54); const tel = new THREE.Mesh(new THREE.ConeGeometry(5.2, 3, 4), MAT("#c0563a", 0.7)); tel.position.set(x, 7.5, -54); tel.rotation.y = Math.PI / 4; g.add(tel); caixa(g, 1.4, 1.4, 0.1, "#ffffff", x - 1.5, 3.6, -50.95, 0.3); caixa(g, 1.4, 1.4, 0.1, "#ffffff", x + 1.5, 3.6, -50.95, 0.3); });
    // morros e nuvens
    for (const [x, s] of [[-50, 22], [0, 28], [55, 24]]) { const m = bola(g, s, "#7fc8a0", x, -s * 0.55, -95); m.scale.set(1.6, 1, 1); }
    for (let i = 0; i < 6; i++) { const nx = -60 + i * 24, ny = 26 + rnd(i) * 8; for (let k = 0; k < 3; k++) bola(g, 2.4 + k * 0.4, "#ffffff", nx + k * 2.6, ny + (k === 1 ? 1 : 0), -80); }
    g.userData.luzChao = "#e9f3e6";
    g.userData.ceu = "#8fd0ff";
    return sombra(g);
  },
});
