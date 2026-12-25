// Objetos de comida da Além de Mim (vídeo "comer bem sem sofrer"): feitos em unidades pequenas e aumentados por S.
// Os que têm vários itens guardam userData.itens: no roteiro, anim {"tipo":"enche","t"/"em",...} faz aparecerem um a um.
import * as THREE from "./lib/three.module.js";
import { MAT } from "./elenco.js";
import { registrarObjetos, texturaTexto } from "./objetos.js";

const S = 1.75;
const M = (c, r = 0.55) => MAT(c, r);
const VID = (c, op = 0.45) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: op, roughness: 0.05, depthWrite: false });
function add(p, geo, cor, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, typeof cor === "string" ? M(cor) : cor); m.position.set(x, y, z); p.add(m); return m; }
const cx = (p, w, h, d, c, x, y, z) => add(p, new THREE.BoxGeometry(w, h, d), c, x, y, z);
const ci = (p, rt, rb, h, c, x, y, z, seg = 32) => add(p, new THREE.CylinderGeometry(rt, rb, h, seg), c, x, y, z);
const es = (p, r, c, x, y, z) => add(p, new THREE.SphereGeometry(r, 28, 18), c, x, y, z);
const ca = (p, r, l, c, x, y, z) => add(p, new THREE.CapsuleGeometry(r, l, 8, 18), c, x, y, z);
function placa(p, linhas, larg, alt, o, x, y, z) {
  const t = texturaTexto(linhas, { w: 512, h: Math.round(512 * alt / larg), ...o });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
  m.position.set(x, y, z); m.userData.semToon = true; p.add(m); return m;
}
const grande = (fn) => (props = {}) => { const w = new THREE.Group(), g = fn(props); g.scale.setScalar(S); w.add(g); if (g.userData.itens) w.userData.itens = g.userData.itens; return w; };

function rosquinha() { const g = new THREE.Group();
  add(g, new THREE.TorusGeometry(0.2, 0.1, 16, 32), "#d9a066").rotation.x = Math.PI / 2;
  const c = add(g, new THREE.TorusGeometry(0.2, 0.085, 16, 32), "#ff7eb6"); c.rotation.x = Math.PI / 2; c.position.y = 0.04; g.position.y = 0.1; const w = new THREE.Group(); w.add(g); return w; }
function pao() { const g = new THREE.Group(); ca(g, 0.16, 0.36, "#d9a35a", 0, 0.16, 0).rotation.z = Math.PI / 2;
  for (const dx of [-0.12, 0, 0.12]) cx(g, 0.03, 0.02, 0.2, "#b87a35", dx, 0.31, 0); return g; }
function lata() { const g = new THREE.Group();
  ci(g, 0.13, 0.13, 0.42, "#e8222b", 0, 0.21, 0); ci(g, 0.115, 0.13, 0.04, "#c9ced6", 0, 0.44, 0); ci(g, 0.132, 0.132, 0.08, "#ffffff", 0, 0.22, 0); return g; }
function copoLimao() { const g = new THREE.Group();
  ci(g, 0.15, 0.12, 0.45, VID("#e8f7ff", 0.45), 0, 0.225, 0); ci(g, 0.135, 0.11, 0.33, VID("#9fdcff", 0.75), 0, 0.18, 0);
  ci(g, 0.1, 0.1, 0.03, "#c6e93a", 0.12, 0.44, 0).rotation.z = 1.2; ci(g, 0.015, 0.015, 0.6, "#1f5fd6", -0.04, 0.45, 0).rotation.z = 0.2; return g; }
function fatiaPizza() { const g = new THREE.Group();
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(-0.22, 0.55); sh.quadraticCurveTo(0, 0.62, 0.22, 0.55); sh.lineTo(0, 0);
  add(g, new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 }), "#f6c445");
  ca(g, 0.045, 0.4, "#c98a3c", 0, 0.58, 0.03).rotation.z = Math.PI / 2;
  for (const [a, b] of [[-0.06, 0.38], [0.08, 0.45], [0, 0.22]]) ci(g, 0.045, 0.045, 0.02, "#d9342b", a, b, 0.07).rotation.x = Math.PI / 2; return g; }
function caixaPizza() { const g = new THREE.Group();
  cx(g, 1.8, 0.08, 1.0, "#ffffff", 0, 0.7, 0); for (const [a, b] of [[-0.8, -0.4], [0.8, -0.4], [-0.8, 0.4], [0.8, 0.4]]) ci(g, 0.04, 0.04, 0.66, "#c9ced6", a, 0.33, b);
  const c = new THREE.Group(); c.position.y = 0.74; g.add(c);
  cx(c, 1.2, 0.08, 1.2, "#f2f2f2", 0, 0.04, 0);
  const tampa = new THREE.Group(); tampa.position.set(0, 0.08, -0.6); c.add(tampa); cx(tampa, 1.2, 0.04, 1.2, "#f2f2f2", 0, 0, 0.6); tampa.rotation.x = -1.25;
  ci(c, 0.55, 0.55, 0.05, "#f6c445", 0, 0.11, 0, 40); ci(c, 0.57, 0.57, 0.04, "#c98a3c", 0, 0.09, 0, 40);
  [[0.2, 0.1], [-0.25, 0.15], [0.05, -0.3], [-0.1, -0.05], [0.3, -0.2], [-0.3, -0.25]].forEach(([a, b]) => ci(c, 0.06, 0.06, 0.02, "#d9342b", a, 0.145, b));
  add(c, new THREE.CylinderGeometry(0.58, 0.58, 0.08, 40, 1, false, 0, 0.9), "#f2f2f2", 0, 0.12, 0); return g; }
function ilha() { const g = new THREE.Group(); cx(g, 3.4, 1.35, 1.1, "#2f9a68", 0, 0.675, 0); cx(g, 3.5, 0.1, 1.2, "#ffffff", 0, 1.4, 0);
  for (let i = -1.5; i <= 1.5; i += 1.0) cx(g, 0.03, 1.1, 0.02, "#257f55", i, 0.7, 0.56); return g; }
function pacoteMiojo(p, x, y, z, r = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = r; p.add(g);
  cx(g, 0.62, 0.16, 0.42, "#ffd21f", 0, 0.08, 0); placa(g, ["MIOJO"], 0.56, 0.14, { bg: "#e8222b", fg: "#ffffff", fs: 86, raio: 18 }, 0, 0.08, 0.215); return g; }
function armarioMiojo() { const g = new THREE.Group(); // armário aberto em cima da ilha: só miojo dentro
  ilha().children.slice().forEach((m) => g.add(m));
  const a = new THREE.Group(); a.position.set(0, 1.45, -0.1); g.add(a);
  cx(a, 1.9, 1.5, 0.08, "#ffffff", 0, 0.75, -0.35); cx(a, 1.9, 0.08, 0.75, "#2f9a68", 0, 0, 0); cx(a, 1.9, 0.08, 0.75, "#2f9a68", 0, 1.5, 0);
  for (const sx of [-1, 1]) cx(a, 0.08, 1.5, 0.75, "#2f9a68", sx * 0.95, 0.75, 0);
  cx(a, 1.8, 0.05, 0.7, "#ffffff", 0, 0.75, 0);
  const porta = new THREE.Group(); porta.position.set(0.95, 0.75, 0.38); porta.rotation.y = -1.9; a.add(porta); cx(porta, 1.9, 1.5, 0.06, "#38b07a", -0.95, 0, 0);
  pacoteMiojo(a, -0.35, 0.05, 0.02, 0.1); pacoteMiojo(a, -0.32, 0.22, 0.02, -0.08); pacoteMiojo(a, 0.4, 0.05, 0.02, 0.05); pacoteMiojo(a, 0.36, 0.8, 0.02, -0.06);
  // relógio 20:00 em cima
  const r = new THREE.Group(); r.position.set(0.3, 3.55, -0.3); a.parent.add(r);
  ci(r, 0.42, 0.42, 0.08, "#ffffff", 0, 0, 0, 40).rotation.x = Math.PI / 2; ci(r, 0.44, 0.44, 0.06, "#17324d", 0, 0, -0.02, 40).rotation.x = Math.PI / 2;
  const h = new THREE.Group(); h.rotation.z = (8 / 12) * Math.PI * 2 * -1; r.add(h); cx(h, 0.05, 0.22, 0.03, "#17324d", 0, 0.1, 0.06);
  cx(r, 0.04, 0.32, 0.03, "#e53935", 0, 0.15, 0.07);
  placa(r, ["20:00"], 0.9, 0.32, { bg: "#ffd21f", fg: "#17324d", fs: 110, raio: 40 }, -1.0, 0, 0.05);
  return g; }
function pote(p, x, y, z, dia) { const fora = new THREE.Group(); fora.position.set(x, y, z); p.add(fora); const g = new THREE.Group(); g.scale.setScalar(1.55); fora.add(g);
  cx(g, 0.62, 0.22, 0.46, VID("#ffffff", 0.55), 0, 0.11, 0);
  cx(g, 0.29, 0.1, 0.42, "#3cb44b", -0.15, 0.17, 0); cx(g, 0.29, 0.1, 0.2, "#a0522d", 0.15, 0.17, -0.1); cx(g, 0.29, 0.1, 0.2, "#f7d35c", 0.15, 0.17, 0.11);
  cx(g, 0.64, 0.04, 0.48, "#1f5fd6", 0, 0.24, 0);
  placa(g, [dia], 0.46, 0.2, { bg: "#1f5fd6", fg: "#ffffff", fs: 60, raio: 50 }, 0, 0.5, 0.1); return fora; }
function marmitas() { const g = ilha(); const itens = [];
  const pan = new THREE.Group(); pan.position.set(-1.45, 1.45, 0.25); g.add(pan);
  ci(pan, 0.36, 0.33, 0.4, "#c9ced6", 0, 0.2, 0, 40); ci(pan, 0.34, 0.34, 0.04, "#3cb44b", 0, 0.38, 0, 40);
  for (let i = 0; i < 4; i++) { const v = es(pan, 0.1 + i * 0.03, VID("#ffffff", 0.55 - i * 0.1), Math.sin(i) * 0.1, 0.6 + i * 0.25, 0); v.userData.semToon = true; }
  ["SEG", "TER", "QUA", "QUI", "SEX"].forEach((d, i) => itens.push(pote(g, -0.55 + (i % 3) * 1.02 + (i >= 3 ? 0.5 : 0), 1.45, i < 3 ? -0.3 : 0.38, d)));
  g.userData.itens = itens; return g; }
function pratoGrande() { const g = new THREE.Group(); const itens = [];
  ci(g, 1.12, 1.12, 0.1, "#ffffff", 0, 0, -0.02, 64).rotation.x = Math.PI / 2;
  const fatia = (ini, comp, cor) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.95, 64, ini, comp), M(cor)); m.position.z = 0.05; return m; };
  const grupo = (f, l) => { const q = new THREE.Group(); q.add(f); q.add(l); g.add(q); itens.push(q); };
  grupo(fatia(Math.PI / 2, Math.PI, "#3cb44b"), placa(new THREE.Group(), ["½", "SALADA"], 0.9, 0.62, { bg: "rgba(0,0,0,0)", fg: "#ffffff", fs: 92 }, -0.45, 0, 0.07));
  grupo(fatia(0, Math.PI / 2, "#b5652f"), placa(new THREE.Group(), ["¼", "PROTEÍNA"], 0.8, 0.46, { bg: "rgba(0,0,0,0)", fg: "#ffffff", fs: 76 }, 0.47, 0.42, 0.07));
  grupo(fatia(-Math.PI / 2, Math.PI / 2, "#f7c843"), placa(new THREE.Group(), ["¼", "ARROZ OU", "BATATA"], 0.8, 0.6, { bg: "rgba(0,0,0,0)", fg: "#17324d", fs: 70 }, 0.47, -0.43, 0.07));
  itens.forEach((q) => q.children.forEach((m) => { if (m.isGroup) { const l = m.children[0]; q.add(l); q.remove(m); } }));
  g.userData.itens = itens; return g; }
function potinho(p, x, y, z, cor, nome, ly, k = 1) { const fora = new THREE.Group(); fora.position.set(x, y, z); p.add(fora); const g = new THREE.Group(); g.scale.setScalar(k); fora.add(g);
  ci(g, 0.13, 0.13, 0.36, VID("#ffffff", 0.5), 0, 0.18, 0); ci(g, 0.115, 0.115, 0.26, cor, 0, 0.14, 0); ci(g, 0.135, 0.135, 0.07, "#1f5fd6", 0, 0.39, 0);
  if (nome) placa(g, [nome], 0.8, 0.26, { bg: "#ffffff", fg: "#17324d", fs: 74, raio: 60, borda: "#17324d" }, 0, ly, 0.05); return fora; }
function temperos() { const g = ilha(); const itens = [];
  cx(g, 1.1, 0.06, 0.7, "#e9c48e", -1.0, 1.48, 0);
  const fr = new THREE.Group(); fr.position.set(-1.15, 1.5, 0); fr.scale.setScalar(1.6); g.add(fr); es(fr, 0.2, "#c9772f", 0, 0.14, 0).scale.set(1.3, 0.8, 1);
  ci(fr, 0.04, 0.05, 0.28, "#f6e7d0", 0.32, 0.12, 0).rotation.z = Math.PI / 2; es(fr, 0.06, "#f6e7d0", 0.47, 0.12, 0);
  itens.push(potinho(g, 0.05, 1.45, 0.15, "#f2e55c", "LIMÃO", 0.62, 2), potinho(g, 0.78, 1.45, 0.15, "#d6452b", "PÁPRICA", 0.9, 2), potinho(g, 1.5, 1.45, 0.15, "#f5f0e6", "ALHO", 0.62, 2));
  g.userData.itens = itens; return g; }
function pratos8020() { const g = new THREE.Group(); const itens = [];
  for (let i = 0; i < 5; i++) { const q = new THREE.Group(); q.position.set(-1.4 + i * 0.7, 0, 0); g.add(q); itens.push(q);
    ci(q, 0.32, 0.32, 0.06, "#ffffff", 0, 0, 0, 40).rotation.x = Math.PI / 2;
    if (i < 4) {
      const s = new THREE.Mesh(new THREE.CircleGeometry(0.26, 32, Math.PI / 2, Math.PI), M("#3cb44b")); s.position.z = 0.035; q.add(s);
      const pr = new THREE.Mesh(new THREE.CircleGeometry(0.26, 32, 0, Math.PI / 2), M("#a0522d")); pr.position.z = 0.036; q.add(pr);
      const cb = new THREE.Mesh(new THREE.CircleGeometry(0.26, 32, -Math.PI / 2, Math.PI / 2), M("#f7d35c")); cb.position.z = 0.036; q.add(cb);
      const a = cx(q, 0.16, 0.07, 0.04, "#2ecc71", -0.06, -0.48, 0.05); a.rotation.z = -0.8; const b = cx(q, 0.32, 0.07, 0.04, "#2ecc71", 0.08, -0.41, 0.05); b.rotation.z = 0.9;
    } else { const f = fatiaPizza(); f.scale.setScalar(0.75); f.position.set(0, -0.22, 0.04); q.add(f);
      placa(q, ["LIBERADA!"], 0.9, 0.28, { bg: "#2ecc71", fg: "#ffffff", fs: 80, raio: 70 }, 0, -0.55, 0.05); }
  }
  g.userData.itens = itens; return g; }
function xVermelho() { const g = new THREE.Group(); for (const r of [0.785, -0.785]) { const b = cx(g, 0.7, 0.13, 0.06, "#e53935", 0, 0, 0); b.rotation.z = r; } return g; }

registrarObjetos({
  adm_rosquinha: grande(rosquinha), adm_pao: grande(pao), adm_lata: grande(lata), adm_copo_limao: grande(copoLimao),
  adm_fatia_pizza: grande(fatiaPizza), adm_caixa_pizza: grande(caixaPizza), adm_ilha: grande(ilha), adm_armario_miojo: grande(armarioMiojo),
  adm_marmitas: grande(marmitas), adm_prato_grande: grande(pratoGrande), adm_temperos: grande(temperos), adm_pratos_8020: grande(pratos8020),
  adm_x: grande(xVermelho), adm_potinho: grande(() => { const g = new THREE.Group(); potinho(g, 0, 0, 0, "#d6452b", null, 0); return g; }),
});
