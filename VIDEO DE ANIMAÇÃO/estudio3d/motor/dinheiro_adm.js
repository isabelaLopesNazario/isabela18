// Objetos de dinheiro da Além de Mim (vídeo "da conta zerada à reserva de emergência").
// Mesmo padrão de comida_adm.js: feitos em unidades pequenas e aumentados por S; vários itens → userData.itens (anim "enche").
import * as THREE from "./lib/three.module.js";
import { MAT } from "./elenco.js";
import { registrarObjetos, texturaTexto } from "./objetos.js";

const S = 1.75;
const M = (c, r = 0.5) => MAT(c, r);
const VID = (c, op = 0.4) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: op, roughness: 0.05, depthWrite: false });
function add(p, geo, cor, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, typeof cor === "string" ? M(cor) : cor); m.position.set(x, y, z); p.add(m); return m; }
const cx = (p, w, h, d, c, x, y, z) => add(p, new THREE.BoxGeometry(w, h, d), c, x, y, z);
const ci = (p, rt, rb, h, c, x, y, z, seg = 32) => add(p, new THREE.CylinderGeometry(rt, rb, h, seg), c, x, y, z);
const es = (p, r, c, x, y, z) => add(p, new THREE.SphereGeometry(r, 28, 18), c, x, y, z);
function placa(p, linhas, larg, alt, o, x, y, z) {
  const t = texturaTexto(linhas, { w: 512, h: Math.round(512 * alt / larg), ...o });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
  m.position.set(x, y, z); p.add(m); return m;
}
const grande = (fn) => (props = {}) => { const w = new THREE.Group(), g = fn(props); g.scale.setScalar(S); w.add(g); if (g.userData.itens) w.userData.itens = g.userData.itens; return w; };
const item = (p, x, y, z) => { const fora = new THREE.Group(); fora.position.set(x, y, z); p.add(fora); const g = new THREE.Group(); fora.add(g); return [fora, g]; };

function moeda(p = new THREE.Group(), x = 0, y = 0, z = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  const c = ci(g, 0.16, 0.16, 0.04, "#ffc233", 0, 0, 0, 36); c.rotation.x = Math.PI / 2;
  placa(g, ["R$"], 0.2, 0.14, { bg: "rgba(0,0,0,0)", fg: "#a8740a", fs: 120 }, 0, 0, 0.025); return g;
}
function celularSaldo({ texto = "R$ 0,00", cor = "#e53935", titulo = "SALDO" } = {}) {
  const g = new THREE.Group();
  cx(g, 0.9, 1.7, 0.08, "#17324d", 0, 0.85, 0);
  placa(g, [titulo, texto], 0.78, 1.5, { bg: "#ffffff", fg: cor, fs: 120, raio: 30 }, 0, 0.85, 0.045);
  return g;
}
function cartao() { const g = new THREE.Group();
  cx(g, 0.86, 0.54, 0.03, "#1f5fd6", 0, 0, 0); cx(g, 0.16, 0.12, 0.01, "#ffd21f", -0.24, 0.06, 0.02);
  placa(g, ["CARTÃO"], 0.5, 0.12, { bg: "rgba(0,0,0,0)", fg: "#ffffff", fs: 90 }, 0.12, -0.16, 0.02); return g; }
function contas() { const g = new THREE.Group(); const itens = [];
  [["ALUGUEL", "R$ 1.200"], ["LUZ", "R$ 180"], ["MERCADO", "R$ 900"], ["CARTÃO", "R$ 650"]].forEach(([a, b], i) => {
    const [fora, q] = item(g, -0.9 + i * 0.6, (i % 2) * 0.15, i * 0.02); fora.rotation.z = (i - 1.5) * -0.08; itens.push(fora);
    cx(q, 0.6, 0.8, 0.02, "#17324d", 0, 0, -0.01); cx(q, 0.55, 0.75, 0.02, "#fff7d6", 0, 0, 0); cx(q, 0.55, 0.14, 0.025, "#5fb3ff", 0, 0.31, 0.003);
    placa(q, [a, b], 0.5, 0.42, { bg: "rgba(0,0,0,0)", fg: "#17324d", fs: 78 }, 0, 0.02, 0.016);
    cx(q, 0.4, 0.04, 0.01, "#e53935", 0, -0.22, 0.012);
  });
  g.userData.itens = itens; return g; }
function calendario({ dia = "DIA 5", nota = "GUARDA R$ 50" } = {}) { const g = new THREE.Group();
  cx(g, 1.3, 1.35, 0.05, "#ffffff", 0, 0, 0); cx(g, 1.3, 0.3, 0.06, "#2ecc71", 0, 0.52, 0.005);
  placa(g, ["SALÁRIO"], 1.1, 0.24, { bg: "rgba(0,0,0,0)", fg: "#ffffff", fs: 100 }, 0, 0.52, 0.04);
  placa(g, [dia], 1.2, 0.5, { bg: "rgba(0,0,0,0)", fg: "#17324d", fs: 170 }, 0, 0.08, 0.03);
  placa(g, [nota], 1.15, 0.28, { bg: "#ffd21f", fg: "#17324d", fs: 84, raio: 60 }, 0, -0.42, 0.04);
  for (const sx of [-0.4, 0.4]) ci(g, 0.04, 0.04, 0.2, "#9aa4b2", sx, 0.7, 0, 12);
  return g; }
function caixaConta(q, cor, nome, cadeado) {
  cx(q, 0.9, 0.9, 0.7, cor, 0, 0.45, 0); cx(q, 0.7, 0.7, 0.02, "#ffffff", 0, 0.45, 0.36);
  placa(q, [nome], 0.66, 0.24, { bg: "rgba(0,0,0,0)", fg: "#17324d", fs: 80 }, 0, 0.62, 0.38);
  if (cadeado) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 10, 20, Math.PI), M("#9aa4b2")); t.position.set(0, 0.38, 0.38); q.add(t); cx(q, 0.24, 0.18, 0.06, "#ffc233", 0, 0.28, 0.38); }
  else { const c = cartao(); c.scale.setScalar(0.5); c.position.set(0, 0.3, 0.38); q.add(c); }
}
function duasContas() { const g = new THREE.Group(); const itens = [];
  const [a, qa] = item(g, -0.6, 0, 0); caixaConta(qa, "#5fb3ff", "DIA A DIA", false); itens.push(a);
  const [b, qb] = item(g, 0.6, 0, 0); caixaConta(qb, "#2ecc71", "RESERVA", true); itens.push(b);
  g.userData.itens = itens; return g; }
function potesMeses() { const g = new THREE.Group(); const itens = [];
  for (let i = 0; i < 6; i++) { const [fora, q] = item(g, -1.25 + i * 0.5, 0, 0); itens.push(fora);
    ci(q, 0.2, 0.2, 0.55, VID("#e8f7ff", 0.45), 0, 0.275, 0); ci(q, 0.21, 0.21, 0.06, "#1f5fd6", 0, 0.58, 0);
    for (let k = 0; k < 4; k++) { const m = ci(q, 0.16, 0.16, 0.05, "#ffc233", 0, 0.05 + k * 0.06, 0, 24); m.rotation.z = (k % 2) * 0.1; }
    placa(q, [`MÊS ${i + 1}`], 0.46, 0.15, { bg: "#ffffff", fg: "#17324d", fs: 70, raio: 40, borda: "#17324d" }, 0, -0.14, 0.21); }
  g.userData.itens = itens; return g; }
function emergencias() { const g = new THREE.Group(); const itens = [];
  [["SAÚDE", true], ["EMPREGO", true], ["CONSERTO", true], ["PROMOÇÃO", false]].forEach(([t, ok], i) => {
    const [fora, q] = item(g, (i % 2) * 1.05 - 0.52, -Math.floor(i / 2) * 0.62, 0); itens.push(fora);
    placa(q, [t + (ok ? " ✓" : " ✗")], 0.98, 0.5, { bg: ok ? "#2ecc71" : "#e53935", fg: "#ffffff", fs: 76, raio: 50 }, 0, 0, 0);
  });
  g.userData.itens = itens; return g; }
function cofrinho() { const g = new THREE.Group(); const itens = [];
  const c = es(g, 0.45, "#3cc48a", 0, 0.5, 0); c.scale.set(1.25, 1, 1);
  es(g, 0.16, "#2fae78", 0.55, 0.5, 0).scale.set(0.6, 1, 1); for (const sx of [-0.3, 0.3]) for (const sz of [-0.2, 0.2]) ci(g, 0.07, 0.07, 0.18, "#2fae78", sx, 0.1, sz, 12);
  for (const sz of [-0.12, 0.12]) es(g, 0.04, "#17324d", 0.45, 0.62, sz);
  cx(g, 0.24, 0.03, 0.05, "#17324d", 0, 0.95, 0);
  for (let i = 0; i < 4; i++) { const [fora] = item(g, 0, 1.15 + i * 0.32, 0); moeda(fora); itens.push(fora); }
  g.userData.itens = itens; return g; }

registrarObjetos({
  adm_celular_saldo: grande(celularSaldo), adm_cartao: grande(cartao), adm_moeda: grande(() => moeda()), adm_contas: grande(contas),
  adm_calendario: grande(calendario), adm_duas_contas: grande(duasContas), adm_potes_meses: grande(potesMeses),
  adm_emergencias: grande(emergencias), adm_cofrinho: grande(cofrinho),
});
