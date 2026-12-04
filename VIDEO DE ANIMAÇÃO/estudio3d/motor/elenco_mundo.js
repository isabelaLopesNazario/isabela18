// Personagens do estilo "mundo" (vídeos de curiosidade low-poly), feitos a partir das fichas de referência:
// cabeça grande e redonda, cabelo em cuia com franja, olhos grandes saltados com pupila preta, sobrancelhas grossas,
// tronco de bloco, braços de bloco com mão redonda, calça escura e sapato marrom. Mesma interface do elenco.js.
import * as THREE from "./lib/three.module.js";

const M = (c, r = 0.75) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
const B = (c) => new THREE.MeshBasicMaterial({ color: c });

const PELE = { clara: "#f2c6a0", media: "#d99c6e", morena: "#b87348", negra: "#7c4a2c" };

// função -> roupa (cores das fichas). Qualquer valor pode ser trocado em "cores" no roteiro.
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
  vovo:        { camisa: "#6f8f5a", calca: "#3a3f4c", sapato: "#4a3326", cabelo: "#e8e8e8", pele: PELE.clara, oculos: true },
  crianca:     { camisa: "#f2c230", calca: "#2f5fb0", sapato: "#c0392b", cabelo: "#4a2c1a", pele: PELE.media, escala: 0.72 },
  trabalhador: { camisa: "#2d7a3e", calca: "#2b3140", sapato: "#4a2e1a", cabelo: "#1d1410", pele: PELE.negra, chapeu: "bone" },
  // nomes antigos do estúdio também funcionam
  empresario:  { camisa: "#d8463c", calca: "#2b3140", sapato: "#4a3326", cabelo: "#2a1d14", pele: PELE.media },
  contador:    { camisa: "#f1ece0", casaco: "#1f2b42", gravata: "#c9ad6e", calca: "#1f2b42", sapato: "#3a2a20", cabelo: "#1d140e", pele: PELE.morena, oculos: true },
  consultora:  { camisa: "#1f2b42", calca: "#1f2b42", sapato: "#7a2a33", cabelo: "#5a3420", pele: PELE.media, longo: true },
  cliente:     { camisa: "#5b6bd6", calca: "#2b3140", sapato: "#3a2a20", cabelo: "#2a1d14", pele: PELE.morena, longo: true },
  atendente:   { camisa: "#3aa35a", calca: "#2b3140", sapato: "#3a2a20", cabelo: "#1d140e", pele: PELE.morena, cracha: true },
  concorrente: { camisa: "#e08a2e", calca: "#3a3f4c", sapato: "#4a3326", cabelo: "#6b4428", pele: PELE.clara },
};

function chapeu(tipo, cab) {
  const g = new THREE.Group(); cab.add(g);
  if (tipo === "cartola") {
    const aba = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.08, 32), M("#141416")); aba.position.y = 0.72; g.add(aba);
    const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.76, 1.15, 32), M("#141416")); copa.position.y = 1.3; g.add(copa);
    const fita = new THREE.Mesh(new THREE.CylinderGeometry(0.77, 0.77, 0.2, 32), M("#a3262e")); fita.position.y = 0.88; g.add(fita);
  } else if (tipo === "quepe" || tipo === "bone") {
    const cor = tipo === "quepe" ? "#1e2a52" : "#c0392b";
    const copa = new THREE.Mesh(new THREE.SphereGeometry(1.09, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), M(cor)); copa.position.y = 0.5; copa.scale.y = 0.62; g.add(copa);
    const pala = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 24, 1, false, -Math.PI / 2, Math.PI), M(tipo === "quepe" ? "#111" : cor));
    pala.position.set(0, 0.56, 0.86); pala.rotation.x = 0.12; pala.scale.z = 0.85; g.add(pala);
    if (tipo === "quepe") { const e = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), B("#e8c04a")); e.position.set(0, 0.85, 0.93); e.rotation.x = -0.5; g.add(e); }
  } else if (tipo === "explorador" || tipo === "palha") {
    const cor = tipo === "palha" ? "#d9b866" : "#a07a4e";
    const aba = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.5, 0.08, 28), M(cor)); aba.position.y = 0.5; g.add(aba);
    const copa = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.95, 0.65, 28), M(cor)); copa.position.y = 0.85; g.add(copa);
    const fita = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 0.14, 28), M("#5a3a20")); fita.position.y = 0.6; g.add(fita);
  }
  return g;
}

export function criarMundo(tipo = "laboratorio", sobrescrever = {}) {
  const P = { ...(ELENCO_MUNDO[tipo] || ELENCO_MUNDO.laboratorio), ...sobrescrever };
  if (P.pele && PELE[P.pele]) P.pele = PELE[P.pele];
  const g = new THREE.Group();
  const corpo = new THREE.Group(); g.add(corpo);
  // tronco (primeiro filho: a respiração mexe nele)
  const corTronco = P.casaco || (P.jaleco ? "#f7f7f5" : P.camisa);
  const tronco = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.45, 0.7), M(corTronco)); tronco.position.y = 1.95; corpo.add(tronco);
  if (P.jaleco) { const aba = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.55, 0.72), M("#f7f7f5")); aba.position.y = 1.05; corpo.add(aba); }
  if (P.casaco || P.jaleco) { // camisa aparecendo em V
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.001, 0.8, 3), M(P.camisa)); v.rotation.set(0, 0, Math.PI); v.scale.z = 0.04;
    v.position.set(0, 2.32, 0.355); corpo.add(v);
  }
  if (P.gola || P.gravata) {
    for (const sx of [-1, 1]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.05), M("#ffffff")); c.position.set(sx * 0.13, 2.62, 0.36); c.rotation.z = sx * -0.5; corpo.add(c); }
  }
  if (P.gravata) {
    const n = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.05), M(P.gravata, 0.5)); n.position.set(0, 2.55, 0.37); corpo.add(n);
    const gr = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.95, 0.04), M(P.gravata, 0.5)); gr.position.set(0, 2.0, 0.37); corpo.add(gr);
    const ponta = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.001, 0.16, 4), M(P.gravata, 0.5)); ponta.rotation.y = Math.PI / 4; ponta.scale.z = 0.3; ponta.position.set(0, 1.45, 0.37); corpo.add(ponta);
  }
  if (P.cracha) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, 0.02), B("#ffffff")); c.position.set(0.32, 2.3, 0.36); corpo.add(c); }
  const pescoco = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.3, 12), M(P.pele)); pescoco.position.y = 2.78; corpo.add(pescoco);

  const pernas = [];
  for (const sx of [-0.3, 0.3]) {
    const p = new THREE.Group(); p.position.set(sx, 1.22, 0);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.02, 0.5), M(P.calca)); m.position.y = -0.5; p.add(m);
    const pe = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.26, 0.74), M(P.sapato, 0.6)); pe.position.set(0, -1.08, 0.1); p.add(pe);
    g.add(p); pernas.push(p);
  }
  const bracos = [];
  for (const sx of [-0.77, 0.77]) {
    const b = new THREE.Group(); b.position.set(sx, 2.55, 0);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.12, 0.38), M(corTronco)); m.position.y = -0.5; b.add(m);
    const mao = new THREE.Group(); mao.position.y = -1.18; b.add(mao);
    mao.add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), M(P.pele)));
    b.userData.mao = mao;
    corpo.add(b); bracos.push(b);
  }

  // cabeça: grande e redonda
  const cab = new THREE.Group(); cab.position.y = 3.78; corpo.add(cab);
  cab.add(new THREE.Mesh(new THREE.SphereGeometry(1.0, 40, 30), M(P.pele, 0.65)));
  // cabelo em cuia: calota no alto (borda logo acima das sobrancelhas) + faixa na nuca e nas laterais
  const cuia = new THREE.Mesh(new THREE.SphereGeometry(1.065, 40, 16, 0, Math.PI * 2, 0, Math.PI * 0.34), M(P.cabelo, 0.8));
  cab.add(cuia);
  const nuca = new THREE.Mesh(new THREE.SphereGeometry(1.055, 40, 16, Math.PI - 0.35, Math.PI + 0.7, Math.PI * 0.3, Math.PI * 0.34), M(P.cabelo, 0.8));
  cab.add(nuca);
  const franja = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.11, 8, 24, Math.PI * 0.7), M(P.cabelo, 0.8)); // franja arredondada na testa
  franja.rotation.set(-0.55, 0, Math.PI * 0.15); franja.position.set(0, 0.42, 0.62); franja.scale.set(1.15, 0.8, 1);
  cab.add(franja);
  if (P.longo) {
    const tras = new THREE.Mesh(new THREE.CapsuleGeometry(0.85, 0.9, 8, 20), M(P.cabelo, 0.8)); tras.position.set(0, -0.55, -0.4); tras.scale.set(1.12, 1, 0.55); cab.add(tras);
    for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.9, 6, 12), M(P.cabelo, 0.8)); m.position.set(sx * 0.9, -0.45, 0.05); cab.add(m); }
  }
  // olhos saltados (brancos grandes, pupila preta olhando para a frente) e sobrancelhas grossas
  const olhos = [];
  for (const sx of [-0.33, 0.33]) {
    const br = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 18), B("#ffffff")); br.position.set(sx, 0.12, 0.84); cab.add(br);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), B("#121212")); pu.position.set(sx * 1.04, 0.1, 1.0); cab.add(pu);
    const sob = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.08), B(P.cabelo === "#e8e8e8" ? "#bdbdbd" : "#2a1a10"));
    sob.position.set(sx, 0.47, 0.9); sob.rotation.z = sx < 0 ? 0.12 : -0.12; cab.add(sob);
    olhos.push({ br, pu, sob, sx, sobY: 0.47 });
  }
  if (P.oculos) {
    for (const sx of [-0.33, 0.33]) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.04, 8, 28), B("#151515")); a.position.set(sx, 0.12, 1.0); cab.add(a); }
    const pt = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.035, 0.035), B("#151515")); pt.position.set(0, 0.16, 1.03); cab.add(pt);
  }
  if (P.bigode) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.38, 4, 8), B(P.cabelo)); b.rotation.z = Math.PI / 2; b.position.set(0, -0.22, 0.95); cab.add(b); }
  // bocas: sorriso largo, aberta (vermelho escuro com língua), triste
  const sorriso = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 20, Math.PI), B("#5a1a14")); sorriso.rotation.z = Math.PI; sorriso.position.set(0.04, -0.3, 0.92); cab.add(sorriso);
  const aberta = new THREE.Group(); aberta.position.set(0.04, -0.4, 0.93); cab.add(aberta);
  const fundo = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24, 0, Math.PI), B("#6b1a16")); fundo.rotation.z = Math.PI; aberta.add(fundo);
  const lingua = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16, 0, Math.PI), B("#e0605a")); lingua.position.set(0, -0.1, 0.005); aberta.add(lingua);
  aberta.lookAt(0, -0.4, 5);
  const triste = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 8, 20, Math.PI), B("#5a1a14")); triste.position.set(0.04, -0.5, 0.88); cab.add(triste);
  if (P.chapeu) chapeu(P.chapeu, cab);

  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = false; } });
  return { g, corpo, cab, bracos, pernas, olhos, bocas: { sorriso, aberta, triste }, tipo, escalaBase: P.escala || 1 };
}
