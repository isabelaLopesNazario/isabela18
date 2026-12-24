// Cenários e objetos exclusivos da conta Além de Mim (mente, hábitos e treino).
// Nada aqui vem dos cenários da DoctorFit ou da PHcont: cores intensas (magenta, coral, laranja, violeta, dourado),
// mundos estilizados e flutuantes. Nomes sempre com o prefixo "adm_".
import * as THREE from "./lib/three.module.js";
import { MAT } from "./elenco.js";
import { registrarObjetos, registrarCenarios, texturaTexto } from "./objetos.js";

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
function cerebro({ cor = ADM.rosa, brilho = 0.35 } = {}) { // cérebro estilizado: dois hemisférios de "gomos" + tronco
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: brilho, roughness: 0.45 });
  for (const lado of [-1, 1]) for (let i = 0; i < 26; i++) {
    const t = rnd(i * 3 + (lado > 0 ? 7 : 0)) * Math.PI, f = rnd(i * 5 + 1) * Math.PI * 2;
    const x = lado * (0.55 + Math.sin(t) * Math.abs(Math.cos(f)) * 0.75), y = 1.1 + Math.cos(t) * 0.75, z = Math.sin(t) * Math.sin(f) * 1.05;
    bola(g, 0.42 + rnd(i) * 0.12, m, x, Math.max(0.55, y), z);
  }
  cil(g, 0.22, 0.3, 0.8, m, 0, 0.3, -0.2, 16);
  g.userData.brilho = m; return sombra(g);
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
function placaNeon({ texto = "DESCONFORTO", cor = ADM.rosa, largura = 6 } = {}) {
  const g = new THREE.Group(), h = largura * 0.22;
  const t = texturaTexto([texto], { bg: "#1b0f24", fg: cor, w: 1024, h: Math.round(1024 * 0.22), fs: 150, raio: 40, borda: cor });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(largura, h), new THREE.MeshStandardMaterial({ map: t, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.9 }));
  p.position.y = h / 2; g.add(p); return g;
}
registrarObjetos({
  adm_cerebro: (p) => cerebro(p), adm_celular: (p) => celularBrilho(p), adm_sofa: (p) => sofa(p),
  adm_bolha: (p) => bolhaConforto(p), adm_livros: (p) => pilhaLivros(p), adm_barra: (p) => barra(p),
  adm_kettlebell: (p) => kettle(p), adm_caixa_salto: (p) => caixaSalto(p), adm_neon: (p) => placaNeon(p),
});

// ---------------------------------------------------------------- cenários
registrarCenarios({
  // dentro da mente: plataforma violeta flutuando num céu magenta, neurônios brilhando ligados por sinapses
  adm_mente: () => {
    const g = new THREE.Group();
    cil(g, 12, 11, 1.2, ADM.violetaEsc, 0, -0.6, 0, 64);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(11.9, 0.14, 10, 96), BRILHO(ADM.rosa, 1.5)); aro.rotation.x = Math.PI / 2; aro.position.y = 0.02; g.add(aro);
    for (let k = 0; k < 3; k++) { const a = new THREE.Mesh(new THREE.TorusGeometry(4 + k * 2.6, 0.05, 8, 80), BRILHO([ADM.dourado, ADM.coral, ADM.rosa][k], 1.2)); a.rotation.x = Math.PI / 2; a.position.y = 0.03; g.add(a); }
    const nos = [];
    for (let i = 0; i < 46; i++) { const p = [(rnd(i) - 0.5) * 90, 3 + rnd(i + 11) * 34, -16 - rnd(i + 23) * 60]; nos.push(p); bola(g, 0.5 + rnd(i + 5) * 0.9, BRILHO([ADM.rosa, ADM.dourado, ADM.coral, "#c77dff"][i % 4], 1.5), ...p); }
    const sin = BRILHO("#ff9ecb", 0.9);
    nos.forEach((p, i) => { const q = nos[(i * 7 + 3) % nos.length]; if (Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 34) liga(g, p, q, sin, 0.07); });
    estrelinhas(g, 70, ["#ffffff", ADM.rosaClaro, ADM.dourado], { r: 0.18 });
    g.userData.luzChao = "#f3c2b0"; // luz de baixo quente (sem ela a pele fica esverdeada)
    g.userData.ceu = ["#2a0f4a", "#c2187a"];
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
  // o desconforto: montanha em degraus sob um sol dourado enorme, céu de pôr do sol
  adm_montanha: () => {
    const g = new THREE.Group();
    chao(g, ADM.caramelo);
    const cores = ["#8c2f39", "#b23a48", ADM.magenta, ADM.coral, ADM.laranja, ADM.dourado];
    for (let i = 0; i < 6; i++) { const w = 46 - i * 7, h = 2.2; caixa(g, w, h, 22 - i * 3, cores[i], 0, h / 2 + i * h, -26 - i * 1.5, 0.9); }
    const sol = bola(g, 7, BRILHO("#ffd56b", 1.3), 0, 22, -70);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(9.5, 0.35, 10, 80), BRILHO("#ffe7a3", 1)); halo.position.copy(sol.position); g.add(halo);
    for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(new THREE.ConeGeometry(3 + rnd(i) * 3, 9 + rnd(i + 1) * 8, 4), MAT(i % 2 ? "#6b1f3a" : "#9b2c55", 0.9)); p.position.set(-60 + i * 17, 4, -55 - rnd(i + 3) * 10); g.add(p); }
    // trilha de pegadas até a montanha
    for (let i = 0; i < 7; i++) caixa(g, 0.6, 0.05, 0.9, "#ffe0b8", (i % 2 ? 0.5 : -0.5), 0.03, 3 - i * 2.6);
    g.userData.luzChao = "#f3c2b0"; // luz de baixo quente (sem ela a pele fica esverdeada)
    g.userData.ceu = ["#ff4e50", "#f9d423"];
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
  adm_quarto: () => {
    const g = new THREE.Group();
    const pisoM = MAT(ADM.caramelo, 0.8); caixa(g, 44, 0.2, 34, pisoM, 0, -0.1, -5);
    caixa(g, 44, 12, 0.4, ADM.rosa, 0, 6, -11); caixa(g, 0.4, 12, 34, "#ff7fb6", -21, 6, -5); caixa(g, 0.4, 12, 34, "#ff7fb6", 21, 6, -5);
    const tex = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 256; const x = c.getContext("2d"); const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#ff4e8a"); gr.addColorStop(0.55, "#ff9a3c"); gr.addColorStop(1, "#ffd56b"); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); x.fillStyle = "#fff4c2"; x.beginPath(); x.arc(128, 190, 46, 0, Math.PI * 2); x.fill(); return new THREE.CanvasTexture(c); })();
    const jan = new THREE.Mesh(new THREE.PlaneGeometry(7, 5.4), new THREE.MeshBasicMaterial({ map: tex })); jan.position.set(5.5, 6.2, -10.75); g.add(jan);
    for (const [w, h, x, y] of [[7.4, 0.3, 5.5, 9.05], [7.4, 0.3, 5.5, 3.35], [0.3, 5.6, 1.85, 6.2], [0.3, 5.6, 9.15, 6.2], [0.18, 5.4, 5.5, 6.2]]) caixa(g, w, h, 0.3, ADM.creme, x, y, -10.6);
    // cama
    caixa(g, 6.4, 0.9, 8, ADM.chocolate, -6, 0.45, -6.5); caixa(g, 6.2, 0.6, 7.8, ADM.violeta, -6, 1.15, -6.4, 0.95);
    caixa(g, 6.6, 3.2, 0.4, ADM.chocolate, -6, 1.6, -10.5); for (const x of [-7.6, -4.4]) caixa(g, 2.4, 0.5, 1.2, ADM.creme, x, 1.7, -9.6, 0.95);
    // criado-mudo com celular e livros
    caixa(g, 1.8, 1.6, 1.6, ADM.dourado, -1.6, 0.8, -9.4); const cel = celularBrilho(); cel.scale.setScalar(0.5); cel.rotation.x = -Math.PI / 2; cel.position.set(-1.6, 1.65, -9.1); g.add(cel);
    const lv = pilhaLivros({ n: 3 }); lv.scale.setScalar(0.6); lv.position.set(-1.6, 1.6, -9.7); g.add(lv);
    // tapete redondo
    cil(g, 3.6, 3.6, 0.05, ADM.coral, 2, 0.03, -2, 48);
    g.userData.luzChao = "#f3c2b0"; // luz de baixo quente (sem ela a pele fica esverdeada)
    g.userData.ceu = "#ffd1e3";
    return sombra(g);
  },
});
