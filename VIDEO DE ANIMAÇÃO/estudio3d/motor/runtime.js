// Monta as cenas descritas em window.__ROTEIRO (já com tempos absolutos) e desenha o quadro do tempo t.
// Determinístico: tudo é função de t (o renderizador busca quadro a quadro).
// Estilo: luz em 3 faixas (toon), borda clara na silhueta, fundo desfocado, planos de no máximo 2 s
// com a câmera sempre em movimento (geral / médio / rosto / objeto).
import * as THREE from "./lib/three.module.js";
import { criarBoneco, atualizarAtor } from "./elenco.js";
import { criarPalito } from "./elenco_palito.js";
import { criarPH, contornar, OPC } from "./elenco_ph.js";
import { criarBranco } from "./elenco_branco.js";
import { criarObjeto, criarCenario } from "./objetos.js";
import { criarMundo } from "./elenco_mundo.js";
import "./mundo.js";
import "./fluxo.js"; // mundo vivo, etiquetas em pílula, números que viram objetos // kit low-poly dos vídeos de curiosidade (registra objetos e cenários)
import "./dinheiro_adm.js"; // dinheiro do vídeo "reserva de emergência" (adm_*)
import "./comida_adm.js"; // comida do vídeo "comer bem sem sofrer" (adm_*)
import "./alem.js"; // cenários e objetos exclusivos da Além de Mim (adm_*)

const R = window.__ROTEIRO;
const W = R.largura || 1080, H = R.altura || 1920;
const ESTILO = R.estilo || "ph";          // ph (padrão da referência) | palito | bloco
OPC.contorno = R.contorno !== false;
const PALITO = ESTILO === "palito", PH = ESTILO === "ph", BRANCO = ESTILO === "branco", MUNDO = ESTILO === "mundo";
const SUAVE = !!R.camera_suave;
const VIVO = !!R.vivo, VOO = !!R.voo, VL = R.voo_lento || 1; // VL: transição mais lenta (multiplica a duração)
// // cores vivas com céu azul / câmera que "voa" de uma cena para a outra (sem corte seco)
const MAX_PLANO = Math.min(5, R.max_plano || 1.9);
const canvas = document.getElementById("cena");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
const ULTRA = R.qualidade === "ultra"; // "ultra": como "alta", e o fundo também em 2x com antisserrilhado (MSAA); a página é reduzida com lanczos no ffmpeg
const PR = R.qualidade === "alta" || ULTRA ? 2 : 1;
renderer.setPixelRatio(PR); renderer.setSize(W, H, false); // "alta": desenha em 2x e reduz (bordas lisas, texto nítido)
// "sombra_suave": true -> PCF com raio (o PCFSoft do three r160 ignora o raio) e mapa maior: sombra macia, sem serrilhado
const SOMBRA_SUAVE = !!R.sombra_suave;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = SOMBRA_SUAVE ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
// "luz": "estudio" no roteiro: acabamento profissional (tom de cinema ACES, reflexo de estúdio nos materiais, luz de preenchimento e de contorno)
const ESTUDIO = R.luz === "estudio";
let ENV_ESTUDIO = null;
if (ESTUDIO) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = R.exposicao || 0.9;
  const env = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer); // "sala de estúdio": caixa clara com painéis de luz (softbox)
  const sala = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: "#3a3734", side: THREE.BackSide })); env.add(sala);
  for (const [w, h, d, x, y, z, f] of [[10, 0.1, 10, 0, 5.9, 0, 1.6], [0.1, 6, 6, -9.9, 2, 2, 1.1], [0.1, 5, 6, 9.9, 2, -3, 0.8], [8, 4, 0.1, 0, 1, -9.9, 0.6]]) {
    const pn = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.97, 0.92).multiplyScalar(f) })); pn.position.set(x, y, z); env.add(pn); }
  ENV_ESTUDIO = pm.fromScene(env, 0.04).texture;
}
renderer.autoClear = false;

const ease = (x) => { x = Math.min(1, Math.max(0, x)); return 1 - Math.pow(1 - x, 3); };
const suave = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const back = (x) => { x = Math.min(1, Math.max(0, x)); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const quique = (x) => { x = Math.min(1, Math.max(0, x)); if (x < 0.6) return (x / 0.6) ** 2; const u = (x - 0.6) / 0.4; return 1 - Math.sin(Math.PI * u) * 0.12 * (1 - u); };
// pseudo-aleatório estável (mesmo vídeo sempre igual)
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ------------------------------------------------------------------ material: 3 faixas de luz + borda clara
const GRAD = (() => {
  const d = new Uint8Array([105, 185, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const RIM = R.borda || { cor: "#ffffff", forca: 0.8 };
const cacheMat = new Map();
function toon(mat, rim) {
  if (!mat || !mat.isMeshStandardMaterial || PH || BRANCO || MUNDO) return mat;
  const chave = mat.uuid + (rim ? "r" : "");
  if (cacheMat.has(chave)) return cacheMat.get(chave);
  const m = new THREE.MeshToonMaterial({ color: mat.color, gradientMap: GRAD, map: mat.map || null, transparent: mat.transparent, opacity: mat.opacity, side: mat.side });
  if (rim) {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.rimCor = { value: new THREE.Color(RIM.cor) };
      sh.uniforms.rimForca = { value: RIM.forca };
      sh.fragmentShader = "uniform vec3 rimCor; uniform float rimForca;\n" + sh.fragmentShader.replace("#include <opaque_fragment>", `
        {
          vec3 vd = normalize(vViewPosition);
          float r = 1.0 - max(dot(normal, vd), 0.0);
          float lado = clamp(0.55 + normal.x * 0.6 + normal.y * 0.35, 0.0, 1.0); // contraluz do alto à direita
          r = smoothstep(0.74, 0.8, r) * smoothstep(0.35, 0.75, lado);
          outgoingLight = mix(outgoingLight, rimCor, r * rimForca);
        }
        #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => "rim";
  }
  cacheMat.set(chave, m);
  return m;
}
function aplicarToon(obj, rim, lista) {
  obj.traverse((o) => {
    if (!o.isMesh) return;
    o.material = Array.isArray(o.material) ? o.material.map((m) => toon(m, rim)) : toon(o.material, rim);
    if (lista) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => lista.add(m));
  });
}

// ------------------------------------------------------------------ desfoque do fundo (2 passadas, 1/4 da resolução)
const FUNDO_DIV = R.sem_desfoque ? 1 : R.camera_estavel ? 2 : 4; // sem_desfoque: fundo nítido, na resolução cheia // fundo em meia resolução quando estável: linhas finas do chão não cintilam
const FPR = ULTRA ? PR : 1; // "ultra": o fundo acompanha os 2x da tela (antes ficava em 1x e sem antisserrilhado)
const BW = Math.round(W * FPR / FUNDO_DIV), BH = Math.round(H * FPR / FUNDO_DIV);
const rtA = new THREE.WebGLRenderTarget(BW, BH, ULTRA ? { samples: 4 } : undefined), rtB = new THREE.WebGLRenderTarget(BW, BH);
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const blurMat = new THREE.ShaderMaterial({
  uniforms: { tex: { value: null }, dir: { value: new THREE.Vector2() } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
  fragmentShader: `uniform sampler2D tex; uniform vec2 dir; varying vec2 vUv;
    void main(){
      vec4 c = texture2D(tex, vUv) * 0.2270;
      c += (texture2D(tex, vUv + dir * 1.3846) + texture2D(tex, vUv - dir * 1.3846)) * 0.3162;
      c += (texture2D(tex, vUv + dir * 3.2308) + texture2D(tex, vUv - dir * 3.2308)) * 0.0703;
      gl_FragColor = c;
    }`,
  depthTest: false, depthWrite: false,
});
const copiaMat = new THREE.ShaderMaterial({
  uniforms: { tex: { value: null } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
  fragmentShader: "uniform sampler2D tex; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tex, vUv);\n#include <colorspace_fragment>\n}",
  depthTest: false, depthWrite: false,
});
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blurMat);
const quadScene = new THREE.Scene(); quadScene.add(quad);
function passar(mat, destino) { quad.material = mat; renderer.setRenderTarget(destino); renderer.clear(); renderer.render(quadScene, quadCam); }

// sombra de contato ("sombra_suave"): disco com degradê radial sob os pés, sem gravar profundidade
let TEX_CONTATO = null;
function sombraContato() {
  if (!TEX_CONTATO) {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const x = c.getContext("2d"), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(0,0,0,0.42)"); gr.addColorStop(0.45, "rgba(0,0,0,0.22)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128); TEX_CONTATO = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.0), new THREE.MeshBasicMaterial({ map: TEX_CONTATO, transparent: true, depthWrite: false, fog: false }));
  Object.defineProperty(m.material, "depthWrite", { get: () => false, set() {} }); // os passes do runtime ligam depthWrite nos materiais da frente: este nunca grava profundidade
  m.rotation.x = -Math.PI / 2; m.position.set(0, 0.03, 0.1); m.renderOrder = -1; m.userData.contato = true; return m;
}

// céu em degradê (azul claro em cima, quase branco no horizonte), como na referência
const CEU_PH = (() => {
  const c = document.createElement("canvas"); c.width = 4; c.height = 256;
  const x = c.getContext("2d"), gr = x.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#9fc6e3"); gr.addColorStop(0.55, "#d3e3ee"); gr.addColorStop(1, "#eef2f4");
  x.fillStyle = gr; x.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();

// céu em degradê com as cores do cenário ([alto, horizonte])
const cacheCeu = new Map();
function ceuDegrade(alto, baixo) {
  const k = alto + baixo;
  if (cacheCeu.has(k)) return cacheCeu.get(k);
  const c = document.createElement("canvas"); c.width = 4; c.height = 256;
  const x = c.getContext("2d"), gr = x.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, alto); gr.addColorStop(0.62, baixo); gr.addColorStop(1, baixo);
  x.fillStyle = gr; x.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; cacheCeu.set(k, t); return t;
}

// ------------------------------------------------------------------ montagem
const caixaDe = (obj) => {
  obj.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(obj);
  // sprites (balões, cartazes) não têm volume: usa o tamanho na tela
  obj.traverse((o) => { if (o.isSprite) { const c = o.getWorldPosition(new THREE.Vector3()), e = o.getWorldScale(new THREE.Vector3()); b.expandByPoint(c.clone().add(new THREE.Vector3(e.x / 2, e.y / 2, 0))); b.expandByPoint(c.clone().sub(new THREE.Vector3(e.x / 2, e.y / 2, 0))); } });
  return b;
};

function montarCena(C, ci) {
  const scene = new THREE.Scene();
  const cen = criarCenario(C.cenario || "praca", R.marca || {});
  if (C.sem_mobilia) cen.traverse((o) => { if (o.userData.mobilia) o.visible = false; }); // tira banco, lixeira e vaso do cenário (a cena traz os seus)
  const ceuDef = C.ceu || R.ceu || cen.userData.ceu;
  const gradiente = Array.isArray(ceuDef);
  const horizonte = gradiente ? ceuDef[1] : ceuDef;
  const ceu = gradiente ? ceuDegrade(ceuDef[0], ceuDef[1]) : new THREE.Color(ceuDef);
  const CEU_FIXO = PH && !VIVO;
  scene.background = CEU_FIXO ? CEU_PH : ceu;
  if (!cen.userData.semNevoa) scene.fog = new THREE.Fog(CEU_FIXO ? "#e6eef4" : horizonte, MUNDO ? 160 : PH ? 110 : 45, MUNDO ? 520 : PH ? 320 : 100);
  aplicarToon(cen, false);
  scene.add(cen);
  const fundo = new THREE.Group(); fundo.add(cen); scene.add(fundo);
  scene.add(new THREE.HemisphereLight("#ffffff", cen.userData.luzChao || (VIVO ? "#b5d69a" : MUNDO ? "#a9b89a" : PH || BRANCO ? "#cfd6de" : "#b9c4d0"), MUNDO ? 1.55 : BRANCO ? 1.9 : PH ? 2.1 : 1.25));
  const sol = new THREE.DirectionalLight("#fff3df", VIVO ? 2.3 : MUNDO ? 2.5 : BRANCO ? 2.0 : PH ? 1.7 : 2.6); sol.position.set(MUNDO ? -9 : 7, 16, 12);
  sol.castShadow = true; sol.shadow.mapSize.set(VIVO ? 4096 : 2048, VIVO ? 4096 : 2048); sol.shadow.radius = 4; sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.05;
  if (VIVO) sol.position.set(-14, 30, 18); // sol mais de lado: sombras longas que dão volume aos prédios
  if (ESTUDIO) { // luz de três pontos, como em estúdio
    scene.environment = ENV_ESTUDIO;
    scene.traverse((o) => { if (o.isMesh && o.material && o.material.isMeshStandardMaterial && o.material.envMapIntensity === 1) o.material.envMapIntensity = 0.35; });
    scene.children.forEach((l) => { if (l.isHemisphereLight) l.intensity *= 0.55; });
    sol.intensity *= 0.8; sol.shadow.radius = 7; sol.shadow.mapSize.set(4096, 4096);
    const preench = new THREE.DirectionalLight("#dfe9ff", 0.45); preench.position.set(-14, 8, 10); scene.add(preench);
    const contorno = new THREE.DirectionalLight("#fff1e0", 0.8); contorno.position.set(4, 12, -16); scene.add(contorno);
  }
  if (SOMBRA_SUAVE) { sol.shadow.mapSize.set(4096, 4096); sol.shadow.radius = 3; sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.04; }
  Object.assign(sol.shadow.camera, VIVO ? { left: -70, right: 70, top: 70, bottom: -70, far: 200 } : { left: -22, right: 22, top: 22, bottom: -22, far: 80 }); scene.add(sol);

  const fgMats = new Set();
  const atores = (C.atores || []).map((a) => {
    // "bonecos": "nossos" no roteiro: os bonecos feitos no editor (corpo arredondado, roupa de escritório) em qualquer estilo
    const NOSSOS = MUNDO || R.bonecos === "nossos";
    const A = NOSSOS ? criarMundo(a.tipo, a.cores || {}) : BRANCO ? criarBranco(a.tipo, a.cores || {}) : PH ? criarPH(a.tipo, a.cores || {}) : PALITO ? criarPalito(a.tipo, a.cores || {}) : criarBoneco(a.tipo, a.cores || {});
    const esc = (a.escala || 1) * (A.escalaBase || 1) * (NOSSOS && !MUNDO ? 0.88 : 1); // na altura dos cenários do estilo ph
    A.g.scale.setScalar(esc); A.escFixa = esc;
    for (const sg of [].concat(a.segura || [])) { a.segura = sg; // "segura" pode ser uma lista (um objeto em cada mão)
      const o = criarObjeto(a.segura.tipo, a.segura.props || {});
      o.scale.setScalar(a.segura.escala || 0.5);
      if (a.segura.tipo === "vareta") { o.position.set(0, -0.8, 0); }
      else if (a.segura.tipo === "saco_noel") { o.position.set(0, -2.45 * (a.segura.escala || 0.5), 0.2); }
      else if (a.segura.tipo === "sacola") { o.position.set(0, -1.32 * (a.segura.escala || 0.5) - 0.05, 0.05); o.rotation.y = Math.PI / 2; }
      else if (a.segura.tipo === "lupa") { o.position.set(0, -0.2, 0.25); o.rotation.set(1.45, 0, -0.5); }
      else { o.position.set(0, -0.1, 0.35); o.rotation.x = Math.PI / 2; }
      if (a.segura.costas) { // saco nas costas, por cima do ombro (preso ao tronco: acompanha a curvatura)
        const cp = a.segura.pos, cr = a.segura.rot; // posição/rotação próprias (ex.: coluna "raio-x" nas costas)
        o.position.set(...(cp || [0.55, (A.base || 2.9) + 0.6, -1.55])); o.rotation.set(...(cr || [-0.25, 0, -0.2])); A.corpo.add(o); continue; }
      A.bracos[a.segura.mao === "E" ? 0 : 1].userData.mao.add(o);
      if (a.segura.de != null || a.segura.ate != null) (A._seg = A._seg || []).push({ o, de: a.segura.de, ate: a.segura.ate });
    }
    aplicarToon(A.g, true, fgMats);
    A.g.traverse((m) => { if (m.isMesh) m.receiveShadow = false; }); // sem manchas de sombra no rosto
    if (SOMBRA_SUAVE && !a.sem_sombra) { const sc = sombraContato(); A.g.add(sc); fgMats.add(sc.material); } // mancha escura e macia sob os pés: o boneco "pisa" no chão
    scene.add(A.g);
    const p = a.pos || [0, 0];
    A.g.position.set(p[0], a.alt || 0, p[1]); A.g.rotation.y = a.rot || 0;
    return { def: a, A, esc };
  });

  const objetos = (C.objetos || []).map((o) => {
    const grupo = new THREE.Group();
    const obj = criarObjeto(o.tipo, o.props || {});
    grupo.add(obj);
    const ehFundo = (o.fora && !o.nitido) || o.fundo; // "nitido": fora do enquadramento, mas desenhado nítido (não vai para o fundo desfocado)
    if (PH && !ehFundo && o.contorno !== false) contornar(obj, 0.03);
    aplicarToon(obj, !ehFundo, ehFundo ? null : fgMats);
    (ehFundo ? fundo : scene).add(grupo);
    const [x = 0, y = 0, z = 0] = o.pos || [];
    grupo.position.set(x, y, z);
    if (o.rot) grupo.rotation.set(...o.rot);
    grupo.scale.setScalar(o.escala || 1);
    const caixa = caixaDe(grupo);
    const poeira = new THREE.Group(); poeira.position.set(x, y + (o.alturaPoeira ?? 1.5), z); scene.add(poeira);
    for (let k = 0; k < 8; k++) {
      const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 0), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0 }));
      p.userData.a = (k / 8) * Math.PI * 2; poeira.add(p);
    }
    poeira.traverse((m) => m.isMesh && fgMats.add(m.material));
    return { def: o, grupo, obj, poeira, caixa, base: new THREE.Vector3(x, y, z) };
  });

  const cam = new THREE.PerspectiveCamera(36, W / H, 0.35, 300);
  // plano geral: cabe tudo (atores, inclusive no fim da caminhada, + objetos)
  const caixa = new THREE.Box3();
  for (const a of atores) {
    caixa.union(caixaDe(a.A.g));
    const fim = (a.def.andar || []).slice(-1)[0];
    if (fim) { const g = a.A.g, px = g.position.x, pz = g.position.z; g.position.set(fim.para[0], g.position.y, fim.para[1]); caixa.union(caixaDe(g)); g.position.set(px, g.position.y, pz); }
  }
  // no estilo mundo, prédios em tamanho real (mais altos que 9) são cenário: a câmera enquadra as pessoas e eles ficam atrás
  for (const o of objetos) o.cenario = !!o.def.fora || (MUNDO && o.caixa.max.y - o.caixa.min.y > 9);
  for (const o of objetos) if (!o.cenario) caixa.union(o.caixa);
  if (caixa.isEmpty()) caixa.set(new THREE.Vector3(-3, 0, -1), new THREE.Vector3(3, 5, 1));
  const geral = enquadrar(caixa, cam, C.camera?.margem ?? 1.06);
  if (C.camera?.desloca) { geral.alvo = geral.alvo.clone(); geral.alvo.x += C.camera.desloca[0] || 0; geral.alvo.z += C.camera.desloca[1] || 0; }
  if (C.camera?.sobe) { geral.alvo = geral.alvo.clone(); geral.alvo.y += C.camera.sobe; geral.alt += C.camera.sobe; } // sobe o quadro (ex.: mostrar a placa de uma fachada acima do ator) // ajuste fino do centro do quadro
  return { C, ci, scene, fundo, cam, atores, objetos, fgMats, geral, ceu: CEU_FIXO ? CEU_PH : ceu, planos: planejar(C, ci, atores, objetos) };
}

// distância para caber a caixa no quadro vertical (com espaço para a legenda embaixo)
function enquadrar(caixa, cam, margem = 1.06, fov = 36) {
  const centro = caixa.getCenter(new THREE.Vector3()), tam = caixa.getSize(new THREE.Vector3());
  const fovV = THREE.MathUtils.degToRad(fov) / 2, fovH = Math.atan(Math.tan(fovV) * cam.aspect);
  const meiaL = (tam.x / 2) * margem + 0.35, meiaA = (tam.y / 2) * margem + 0.5;
  const d = Math.max(meiaL / Math.tan(fovH), meiaA / Math.tan(fovV)) + tam.z / 2;
  // estilo maquete: câmera mais alta, olhando de cima (quase isométrica)
  return { alvo: new THREE.Vector3(centro.x, centro.y - tam.y * 0.08, centro.z), dist: d, alt: centro.y + d * (BRANCO ? 0.42 : MUNDO ? 0.3 : 0.18), fov };
}

// divide a cena em planos de no máximo MAX_PLANO segundos e escolhe o tipo de cada um
function planejar(C, ci, atores, objetos) {
  const dur = Math.max(0.1, C.t1 - C.t0);
  const n = Math.max(1, Math.ceil(dur / MAX_PLANO - 0.02), C.camera?.planos?.length || 0); // o roteiro pode pedir mais planos que o mínimo
  const planos = [];
  const quemFala = (t0, t1) => {
    let melhor = null, pts = -1;
    atores.forEach((a, i) => {
      const k = (a.def.acoes || []).filter((x) => x.t >= t0 - 0.3 && x.t < t1).length + (a.def.fala ? 2 : 0) + (i === 0 ? 0.5 : 0);
      if (k > pts) { pts = k; melhor = i; }
    });
    return melhor;
  };
  const tipos = C.camera?.planos; // o roteiro pode forçar: ["geral","rosto",...]
  let ultimo = null;
  for (let i = 0; i < n; i++) {
    const t0 = C.t0 + (dur * i) / n, t1 = C.t0 + (dur * (i + 1)) / n;
    let tipo, foco = null;
    const entra = objetos.findIndex((o) => !o.cenario && o.def.entra && o.def.entra.t >= t0 - 0.15 && o.def.entra.t < t1 - 0.3);
    if (tipos && tipos[i]) tipo = tipos[i];
    else if (MUNDO && ci === 0 && i === 0 && !C.camera?.semAbertura) tipo = "aereo"; // abre o vídeo com sobrevoo
    else if (!C.fala && objetos.length) tipo = i % 2 ? "objeto" : "geral"; // fecho sem fala: a mensagem sempre à vista
    else if (i === 0) tipo = ci === 0 || ci === R.cenas.length - 1 || atores.length === 0 || (entra >= 0 && n === 1) ? "geral" : (rnd(ci) < 0.5 ? "geral" : "medio");
    else if (entra >= 0 && ultimo !== "objeto") tipo = "objeto";
    else if (atores.length) tipo = ultimo === "rosto" ? (rnd(ci * 7 + i) < 0.5 ? "geral" : "medio") : "rosto";
    else tipo = "geral";
    if (tipo === "objeto") foco = C.camera?.focos?.[i] != null ? objetos.map((o, k) => k).filter((k) => !objetos[k].cenario)[C.camera.focos[i]] : (entra >= 0 ? entra : objetos.findIndex((o) => !o.cenario)); // o roteiro pode dizer qual objeto cada plano mostra
    if (tipo === "objeto" && foco < 0) { tipo = "geral"; foco = null; }
    else if (tipo !== "geral" && tipo !== "objeto") foco = quemFala(t0, t1);
    if (tipo !== "geral" && foco == null) tipo = "geral";
    const lado = (i + ci) % 2 ? 1 : -1;
    planos.push({ t0, t1, tipo, foco, lado, sorteio: rnd(ci * 13 + i * 3) });
    ultimo = tipo;
  }
  return planos;
}

const CENAS = R.cenas.map(montarCena);

// ------------------------------------------------------------------ animação de objetos
function atualizarObjeto(O, t) {
  const d = O.def, e = d.entra || { t: -1, modo: "nenhum" }, s = d.sai;
  const esc = d.escala || 1;
  let k = 1, dy = 0, rz = 0, rx = 0, dx = 0; O._dz = 0;
  const u = (t - e.t) / (e.dur || 0.45);
  if (t < e.t && e.modo !== "nenhum") k = 0.0001;
  else if (e.modo === "surge") k = Math.max(0.0001, back(u));
  else if (e.modo === "cai") { dy = (1 - quique(u)) * 7; }
  else if (e.modo === "sobe") { dy = -(1 - ease(u)) * 4; k = Math.max(0.0001, ease(u * 1.5)); }
  else if (e.modo === "desliza") { dx = -(1 - ease(u)) * 10; }
  let ky = 1;
  if (e.modo === "cresce") { ky = t < e.t ? 0.0001 : Math.max(0.0001, back(u)); k = t < e.t ? 0.0001 : Math.min(1, 0.4 + u * 2); }
  if (e.modo === "desce") { dy = (1 - ease(u)) * 9; }
  if (e.modo === "corte") k = t < e.t ? 0.0001 : 1; // aparece de uma vez (troca de objeto sem efeito)
  if (s && t >= s.t) {
    const v = (t - s.t) / (s.dur || 0.35);
    if (s.modo === "some" || s.modo === "encolhe") k = Math.max(0.0001, 1 - ease(v)); // "encolhe": some sem fumacinha
    else if (s.modo === "corte") k = 0.0001; // some de uma vez
    else if (s.modo === "tomba") { const kk = Math.min(1, v); rz = (kk * kk) * 1.52 * (d.lado || 1); } // tomba em volta da base e fica deitado (ex.: bengala)
    else if (s.modo === "cai") { rz = ease(v) * 1.4 * (d.lado || 1); dy = -ease(v) * 0.4; k = Math.max(0.0001, 1 - ease((v - 0.6) * 2.5)); }
    const w = (t - s.t) / 0.6;
    O.poeira.children.forEach((m) => {
      const on = s.modo === "some" && w > 0 && w < 1;
      m.material.opacity = on ? 0.9 * (1 - w) : 0;
      const r = 0.3 + ease(w) * 1.5;
      m.position.set(Math.cos(m.userData.a) * r, Math.sin(m.userData.a) * r * 0.6 + ease(w) * 0.5, 0);
      m.scale.setScalar(on ? 0.6 + w * 0.8 : 0.0001);
    });
  }
  let ry = 0, bob = 0, mx = 0, my = 0, mz = 0;
  for (const a of d.anim || []) {
    if (a.tipo === "gira") ry += (t - (a.t || 0)) * (a.vel || 1.5);
    if (a.tipo === "flutua") bob += Math.sin(t * (a.vel || 2.2)) * (a.amp || 0.15);
    if (a.tipo === "inclina" && O.obj.userData.prancha) {
      const lista = (d.anim || []).filter((b) => b.tipo === "inclina" && b.t <= t);
      const atual = lista.length ? lista[lista.length - 1] : null;
      const antes = lista.length > 1 ? lista[lista.length - 2].ang : 0;
      if (atual) O.obj.userData.prancha.rotation.z = antes + (atual.ang - antes) * back((t - atual.t) / 0.6);
    }
    if (a.tipo === "pulsa" && t >= a.t) { const p = 1 + Math.sin((t - a.t) * 8) * 0.06; k *= p; }
    if (a.tipo === "balanca") rz += Math.sin(t * (a.vel || 2)) * (a.amp || 0.06);
    if (a.tipo === "move" && t >= a.t) { // anda até "para" [x,y,z] em "dur" segundos; vários "move" seguidos fazem um trajeto
      const v = (a.linear ? (u) => u : ease)(Math.min(1, (t - a.t) / (a.dur || 2))), [px = 0, py = 0, pz = 0] = a.para || [];
      const cx = O.base.x + mx, cy = O.base.y + my, cz = O.base.z + mz;
      mx += (px - cx) * v; my += (py - cy) * v; mz += (pz - cz) * v;
    }
    if (a.tipo === "troca" && O.obj.userData.faces) { // placa que vira: um texto depois do outro
      const fs = O.obj.userData.faces, n = fs.length, v = Math.max(0, (t - a.t) / (a.dur || 2));
      const passo = (a.dur || 2) / Math.max(1, n - 2); // a primeira virada em a.t, a última em a.t + dur
      const idx = t < a.t ? 0 : Math.min(n - 1, Math.floor((t - a.t) / passo + 1e-6) + 1);
      fs.forEach((f, j) => { f.visible = j === idx; });
      const dentro = t < a.t ? 9 : (t - a.t) - (idx - 1) * passo;
      fs[idx].rotation.x = dentro < 0.3 ? -(1 - ease(dentro / 0.3)) * 1.4 : 0;
    }
    if (a.tipo === "corre" && t >= a.t) { // corre em linha reta até "para" (velocidade constante), com galope
      const u = Math.min(1, (t - a.t) / (a.dur || 2)), [px = 0, py = 0, pz = 0] = a.para || [];
      dx += (px - O.base.x) * u; dy += (py - O.base.y) * u; O._dz = (pz - O.base.z) * u;
      const ud = O.obj.userData;
      if (u < 1 && ud.pernas) { const f = t * 15; ud.pernas.forEach((pp, j) => { pp.rotation.x = Math.sin(f + (j < 2 ? 0 : 1.6) + (j % 2) * 0.5) * 0.85; });
        if (ud.corpo) ud.corpo.position.y = Math.abs(Math.sin(f)) * 0.18; if (ud.rabo) ud.rabo.rotation.x = 0.4 + Math.sin(f * 0.5) * 0.3; }
    }
    if (a.tipo === "enche" && O.obj.userData.itens) { // os itens aparecem um a um (ex.: 97 de 100)
      const it = O.obj.userData.itens, v = Math.max(0, (t - a.t) / (a.dur || 2));
      it.forEach((m, j) => { const u = v * it.length - j; m.scale.setScalar(u <= 0 ? 0.0001 : Math.max(0.0001, back(Math.min(1, u / 3)))); });
    }
    if (a.tipo === "acenam" && O.obj.userData.bracos) { // multidão acenando (cada um no seu ritmo)
      const on = Math.min(1, Math.max(0, (t - a.t) / 0.4));
      O.obj.userData.bracos.forEach((b, j) => { b.rotation.z = b.userData.lado * (2.4 + on * 0.35 * Math.sin(t * 9 + j * 1.7)) * on + b.userData.lado * 0.25 * (1 - on); });
    }
    if (a.tipo === "barras" && O.obj.userData.barras) { // barras crescem uma a uma, depois a linha de tendência
      const bs = O.obj.userData.barras, v = (t - a.t) / (a.dur || 1.6);
      bs.forEach((b, j) => { const u = v * (bs.length + 1) - j; b.scale.y = Math.max(0.0001, back(Math.min(1, Math.max(0, u)))); });
      const lu = v * (bs.length + 1) - bs.length; O.obj.userData.linha.scale.setScalar(Math.max(0.0001, back(Math.min(1, Math.max(0, lu)))));
    }
    if (a.tipo === "progresso" && O.obj.userData.progresso) O.obj.userData.progresso(Math.min(1, Math.max(0, (t - a.t) / (a.dur || 1.5))), a);
    if (a.tipo === "carimba" && t >= a.t) { const v = (t - a.t) / 0.5; dy += v < 1 ? (v < 0.5 ? -ease(v * 2) * 1.2 : -(1 - ease((v - 0.5) * 2)) * 1.2) : 0; }
  }
  dx += mx; dy += my; O._dz = (O._dz || 0) + mz;
  O.grupo.scale.set(esc * k, esc * k * ky, esc * k);
  O.grupo.position.set(O.base.x + dx, O.base.y + dy + bob, O.base.z + (O._dz || 0));
  O.grupo.rotation.z = (d.rot?.[2] || 0) + rz;
  O.grupo.rotation.x = (d.rot?.[0] || 0) + rx;
  O.grupo.rotation.y = (d.rot?.[1] || 0) + ry;
}

// ------------------------------------------------------------------ câmera (sempre em movimento)
const _v = new THREE.Vector3();
// pose de câmera de um plano no instante t (sem aplicar): posição, alvo e abertura
function poseDoPlano(S, P, t, comSoco = true) {
  const u = suave(Math.min(1.15, (t - P.t0) / Math.max(0.1, P.t1 - P.t0)));
  let alvo, dist, alt, fov, ang;
  if (P.tipo === "rosto" || P.tipo === "medio") {
    const a = S.atores[P.foco];
    a.A.cab.getWorldPosition(_v);
    const fovV = THREE.MathUtils.degToRad(fov = P.tipo === "rosto" ? 30 : 34) / 2;
    const altQuadro = (P.tipo === "rosto" ? 7.2 : (S.C.camera?.medio || R.medio || 11.5)) * a.esc; // "medio": altura do quadro no plano médio (maior = mais longe)          // altura de mundo que cabe no quadro
    dist = altQuadro / 2 / Math.tan(fovV);
    // o rosto fica no terço de cima (a legenda fica embaixo, nunca em cima do rosto)
    alvo = _v.clone(); alvo.y -= altQuadro * (P.tipo === "rosto" ? 0.17 : 0.24);
    alt = alvo.y + dist * 0.1;
    ang = a.A.g.rotation.y * 0.7 + P.lado * (0.28 + P.sorteio * 0.15);
  } else if (P.tipo === "segue") { // acompanha quem corre, de frente, com um desvio para caber quem vem atrás
    const a = S.atores[P.foco || 0], cc = S.C.camera || {};
    const [ox = 0, oz = 0] = cc.desvio || [];
    fov = 34; const altQuadro = (cc.altura || 10);
    dist = altQuadro / 2 / Math.tan(THREE.MathUtils.degToRad(fov) / 2);
    alvo = new THREE.Vector3(a.A.g.position.x + ox, cc.alvoY ?? 1.0, a.A.g.position.z + oz); // pessoas acima da legenda
    alt = alvo.y + dist * 0.12; ang = P.lado * 0.12;
  } else if (P.tipo === "objeto") {
    const O = S.objetos[P.foco];
    const cx = O.caixa.clone();
    // objeto pequeno aparece junto de quem o usa: inclui o ator mais próximo
    let perto = null, dmin = 6;
    for (const a of S.atores) { const dd = Math.hypot(a.A.g.position.x - O.base.x, a.A.g.position.z - O.base.z); if (dd < dmin) { dmin = dd; perto = a; } }
    if (perto) cx.union(caixaDe(perto.A.g));
    const e = enquadrar(cx, S.cam, 1.12, 32);
    ({ alvo, dist, alt, fov } = e);
    ang = P.lado * (0.18 + P.sorteio * 0.12);
  } else if (P.tipo === "aereo") { // sobrevoo: bem alto, olhando para baixo
    ({ alvo, dist, fov } = S.geral); dist *= 1.25; alt = alvo.y + dist * 0.85;
    ang = P.lado * 0.15 + (u - 0.5) * 0.5;
  } else if (P.tipo === "orbita") { // gira em volta do centro da cena
    ({ alvo, dist, alt, fov } = S.geral);
    ang = P.lado * 0.2 + P.lado * (u - 0.5) * 1.4;
  } else {
    ({ alvo, dist, alt, fov } = S.geral);
    ang = P.lado * (0.1 + P.sorteio * 0.12);
  }
  // movimento contínuo: aproxima, gira e sobe um pouco ao longo do plano + "soco" leve no corte
  let giro = -P.lado * (R.giro ?? 0.22) * (u - 0.5); // "giro" no roteiro: quanto a câmera dá a volta no plano (estilo câmera que nunca para: ~1.0)
  if (S.C.camera?.frontal) { ang = 0; giro *= 0.2; } // câmera de frente e centralizada (nada cortado nas bordas)
  // "camera_suave": movimento leve (a usuária sentiu tontura com giro 1.0 + troca a cada 2 s): giro pequeno, sem "soco", aproximação lenta
  if (SUAVE) giro *= 0.25;
  const EST = !!R.camera_estavel; // câmera estável: sem giro, sem "soco" no corte, sem subir; só uma aproximação bem lenta
  if (EST) giro = 0;
  const dolly = R.camera_fixa ? 1.0 : SUAVE ? 1.07 - 0.06 * u : EST ? 1.06 - 0.04 * u : VIVO ? 1.1 - 0.16 * u : 1.07 - 0.1 * u;
  const soco = comSoco && !EST && !SUAVE ? (1 - ease((t - P.t0) / 0.35)) * 0.05 : 0;
  const dd = dist * (dolly + soco);
  return { pos: new THREE.Vector3(alvo.x + Math.sin(ang + giro) * dd, alt + (EST || SUAVE ? 0 : (u - 0.5) * dist * 0.04), alvo.z + Math.cos(ang + giro) * dd), alvo: new THREE.Vector3(alvo.x, alvo.y, alvo.z), fov };
}
// troca de plano dentro da cena: com "voo", a câmera desliza do plano anterior para o novo (sem pulo seco)
const TROCA = 2.0;
function atualizarCamera(S, t) {
  const P = S.planos.find((p) => t < p.t1) || S.planos[S.planos.length - 1];
  const idx = S.planos.indexOf(P), ant = S.planos[idx - 1];
  // pose efetiva de um plano: mistura com a pose efetiva do anterior enquanto a troca não termina
  // (a troca parte de onde a câmera realmente está, mesmo se o plano anterior não chegou ao fim do deslize)
  const efetiva = (i, prof) => {
    const Q = S.planos[i], A = S.planos[i - 1];
    const dur = Math.min(TROCA, 0.85 * (Q.t1 - Q.t0));
    const kk = VOO && A && prof < 4 ? Math.min(1, Math.max(0, (t - Q.t0) / dur)) : 1;
    const pq = poseDoPlano(S, Q, t, !(VOO && A));
    if (kk >= 1) return { pose: pq, e: 1 };
    const e = kk * kk * (3 - 2 * kk), pa = efetiva(i - 1, prof + 1).pose;
    return { pose: { pos: pa.pos.lerp(pq.pos, e), alvo: pa.alvo.lerp(pq.alvo, e), fov: pa.fov + (pq.fov - pa.fov) * e }, e };
  };
  const ef = efetiva(idx, 0), pose = ef.pose;
  P.mistura = ef.e < 1 && ant ? { ant, e: ef.e } : null;
  S.cam.fov = pose.fov; S.cam.updateProjectionMatrix();
  S.cam.position.copy(pose.pos);
  S.cam.lookAt(pose.alvo);
  return P;
}

// ------------------------------------------------------------------ quadro
// prepara uma cena no instante t (atores, objetos, câmera e giro do "voo"); devolve o plano e a força do giro
function prepararCena(S, t) {
  for (const a of S.atores) {
    if (a.A._seg) for (const q of a.A._seg) q.o.visible = (q.de == null || t >= q.de) && (q.ate == null || t < q.ate);
    atualizarAtor(a.A, t, { acoes: a.def.acoes || [], andar: a.def.andar || [], olharPara: a.def.olhar || null, base: { x: a.def.pos?.[0] || 0, z: a.def.pos?.[1] || 0, rot: a.def.rot || 0, y: a.def.alt || 0 } });
    if (a.A.envelhecer && a.def.envelhece) { const e = a.def.envelhece; a.A.envelhecer(e.de0 !== undefined && t < e.t ? e.de0 : (e.ate ?? 1) * Math.min(1, Math.max(0, (t - e.t) / (e.dur || 3))) + (e.de0 || 0) * (1 - Math.min(1, Math.max(0, (t - e.t) / (e.dur || 3))))); }
      if (a.def.queda && t < a.def.queda.t) a.A.g.rotation.x = 0;
      if (a.def.queda && t >= a.def.queda.t) { // queda: as pernas vão para a frente e o corpo desce até sentar no chão (com um tranco para a frente no começo)
        const q = a.def.queda, v = Math.min(1, (t - q.t) / (q.dur || 0.7)), k = v * v * (3 - 2 * v), sc = a.A.g.scale.y;
        a.A.g.position.y -= k * ((a.A.quadril || 3.05) - 0.4) * sc;
        a.A.pernas.forEach((pp) => { pp.rotation.x = -1.5 * k; const j = pp.userData.joelho; if (j) j.rotation.x = 0.12 * k; });
        a.A.g.rotation.x = Math.sin(Math.PI * Math.min(1, v * 1.4)) * 0.35 - 0.12 * k; // tropeça para a frente e assenta um pouco para trás
      }
    const d = a.def; // aparece / some com um "pop" (troca de pessoa)
    let k = 1;
    if (d.surge != null) k = t < d.surge ? 0 : Math.min(1, back(Math.min(1, (t - d.surge) / 0.35)));
    if (d.some != null && t >= d.some) k = Math.min(k, Math.max(0, 1 - (t - d.some) / 0.2));
    a.A.g.scale.setScalar(a.A.escFixa * Math.max(0.0001, k));
    a.A.g.visible = k > 0.001;
    a.A.g.updateMatrixWorld(true);
  }
  for (const o of S.objetos) atualizarObjeto(o, t);
  const P = atualizarCamera(S, t);
  // câmera que voa: no fim da cena gira para o lado, a próxima chega girando do outro lado (sem corte seco)
  let chicote = 0;
  if (VOO) {
    const prox = CENAS[S.ci + 1], dirDe = (i) => (i % 2 ? 1 : -1); // direção do giro na passagem i -> i+1
    const sai = prox && !prox.C.corte ? Math.min(1, Math.max(0, (t - (prox.C.t0 - 0.5 * VL)) / (0.5 * VL))) : 0;
    const chega = S.ci > 0 && !S.C.corte ? Math.min(1, Math.max(0, 1 - (t - S.C.t0) / (0.6 * VL))) : 0;
    const giro = sai > 0 ? dirDe(S.ci) * sai * sai : chega > 0 ? -dirDe(S.ci - 1) * chega * chega : 0;
    // câmera suave: o giro rápido entre cenas só acontece onde o roteiro pede ("rapido": true na cena que chega); nas outras, só a mistura das cenas
    const rapido = sai > 0 ? !!prox.C.rapido : chega > 0 ? !!S.C.rapido : false;
    if (giro && (!SUAVE || rapido)) { S.cam.rotateY(giro * 0.18 / Math.sqrt(VL)); chicote = Math.abs(giro) * 0.12; }
  }
  return { P, chicote };
}
// quadro inteiro borrado na direção do movimento, em ra (usa rb de apoio)
function chicoteEm(S, chicote, ra, rb) {
  for (const m of S.fgMats) { m.colorWrite = true; m.depthWrite = true; }
  S.fundo.visible = true; S.scene.background = S.ceu;
  renderer.setRenderTarget(ra); renderer.clear(); renderer.render(S.scene, S.cam);
  const f = 1.0 + chicote * 7;
  for (let i = 0; i < 3; i++) {
    blurMat.uniforms.tex.value = ra.texture; blurMat.uniforms.dir.value.set(f / BW, 0); passar(blurMat, rb);
    blurMat.uniforms.tex.value = rb.texture; blurMat.uniforms.dir.value.set(f * 0.6 / BW, 0); passar(blurMat, ra);
  }
  return ra;
}
const rtC = new THREE.WebGLRenderTarget(BW, BH), rtD = new THREE.WebGLRenderTarget(BW, BH);
const misturaMat = new THREE.ShaderMaterial({
  uniforms: { a: { value: null }, b: { value: null }, k: { value: 0 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
  fragmentShader: "uniform sampler2D a; uniform sampler2D b; uniform float k; varying vec2 vUv; void main(){ gl_FragColor = mix(texture2D(a, vUv), texture2D(b, vUv), k);\n#include <colorspace_fragment>\n}",
  depthTest: false, depthWrite: false,
});
const JUNTA = 0.14 * (R.voo_lento || 1); // na troca de cena, as duas se misturam por ~8 quadros (sem salto)


// título nunca por cima dos personagens: se o topo de alguém sobe até o título, ele diminui (e, se precisar, sobe um pouco)
const _p = new THREE.Vector3();
function ajustarTitulos(S, t) {
  let topo = Infinity;
  for (const a of S.atores) {
    if (!a.A.g.visible) continue;
    const cx = caixaDe(a.A.g); if (cx.isEmpty()) continue;
    for (const x of [cx.min.x, (cx.min.x + cx.max.x) / 2, cx.max.x]) for (const z of [cx.min.z, cx.max.z]) {
      _p.set(x, cx.max.y, z).project(S.cam);
      if (_p.z > 1 || _p.x < -1.05 || _p.x > 1.05) continue;
      topo = Math.min(topo, (1 - _p.y) / 2 * H);
    }
  }
  for (const el of document.querySelectorAll(".tit")) {
    const t0 = +el.dataset.start, t1 = t0 + +el.dataset.duration;
    let s = 1, dy = 0;
    if (t >= t0 - 0.05 && t <= t1 + 0.05 && topo < Infinity) {
      const alto = el.offsetHeight, meio = el.offsetTop + alto / 2, limite = topo - 24;
      if (meio + alto / 2 > limite) {
        s = Math.max(0.55, Math.min(1, (limite - meio) / (alto / 2)));
        const fundo = meio + (alto / 2) * s;
        if (fundo > limite) dy = -Math.min(el.offsetTop - 30 + alto / 2 * (1 - s), fundo - limite);
      }
    }
    el.style.scale = s < 0.999 ? s.toFixed(3) : "";
    el.style.translate = dy < -0.5 ? `0 ${dy.toFixed(1)}px` : "";
  }
}

function renderAt(t) {
  let S = CENAS[0];
  for (const c of CENAS) if (t >= c.C.t0) S = c;
  { // preto e branco (só a cena 3D; títulos e legenda continuam coloridos)
    const pb = S.C.pb; let g = 0;
    if (pb && t >= pb.t0 - 0.15 && t < pb.t1) g = Math.min(1, (t - (pb.t0 - 0.15)) / 0.15, (pb.t1 - t) / 0.2);
    canvas.style.filter = g > 0.01 ? `grayscale(${g.toFixed(3)}) contrast(${(1 + 0.12 * g).toFixed(3)})` : "";
  }
  const { P, chicote } = prepararCena(S, t);
  ajustarTitulos(S, t);
  if (chicote > 0.06) {
    // vizinha para misturar: a próxima (pouco antes da troca) ou a anterior (logo depois)
    let N = null, w = 0;
    const prox = CENAS[S.ci + 1];
    if (VOO && prox && !prox.C.corte && t >= prox.C.t0 - JUNTA) { N = prox; w = 0.5 * (t - (prox.C.t0 - JUNTA)) / JUNTA; }
    else if (VOO && S.ci > 0 && !S.C.corte && t < S.C.t0 + JUNTA) { N = CENAS[S.ci - 1]; w = 0.5 - 0.5 * (t - S.C.t0) / JUNTA; }
    const ra = chicoteEm(S, chicote, rtA, rtB);
    if (N && w > 0.001) {
      const pn = prepararCena(N, t);
      const rn = chicoteEm(N, Math.max(0.07, pn.chicote), rtC, rtD);
      misturaMat.uniforms.a.value = ra.texture; misturaMat.uniforms.b.value = rn.texture; misturaMat.uniforms.k.value = Math.min(0.5, w);
      passar(misturaMat, null);
    } else { copiaMat.uniforms.tex.value = ra.texture; passar(copiaMat, null); }
    return;
  }

  // 1) fundo (cenário + sombras dos personagens) em baixa resolução, desfocado
  for (const m of S.fgMats) { m.colorWrite = false; m.depthWrite = false; }
  S.fundo.visible = true; S.scene.background = S.ceu;
  renderer.setRenderTarget(rtA); renderer.clear(); renderer.render(S.scene, S.cam);
  const forcaDe = (P) => MUNDO ? (P.tipo === "geral" || P.tipo === "aereo" || P.tipo === "orbita" ? 0.0 : 0.7) : BRANCO ? (P.tipo === "geral" ? 0.25 : 0.9) : VIVO ? (P.tipo === "geral" ? 0.25 : 0.8) : P.tipo === "geral" ? 0.8 : 1.6;
  const forca0 = P.mistura ? forcaDe(P.mistura.ant) + (forcaDe(P) - forcaDe(P.mistura.ant)) * P.mistura.e : forcaDe(P), forca = R.sem_desfoque ? 0 : forca0 * 4 * FPR / FUNDO_DIV * (R.desfoque ?? 1); // "desfoque": 0.5 = metade do desfoque padrão do fundo // maquete: a cidade aparece nítida no plano geral
  for (let i = 0; i < (forca > 0 ? 2 : 0); i++) {
    blurMat.uniforms.tex.value = rtA.texture; blurMat.uniforms.dir.value.set(forca / BW, 0); passar(blurMat, rtB);
    blurMat.uniforms.tex.value = rtB.texture; blurMat.uniforms.dir.value.set(0, forca / BH); passar(blurMat, rtA);
  }
  copiaMat.uniforms.tex.value = rtA.texture; passar(copiaMat, null);
  // 2) personagens e objetos nítidos por cima
  for (const m of S.fgMats) { m.colorWrite = true; m.depthWrite = true; }
  S.fundo.visible = false; S.scene.background = null;
  renderer.clearDepth();
  renderer.render(S.scene, S.cam);
  S.fundo.visible = true; S.scene.background = S.ceu;
}

window.__planos = CENAS.flatMap((S) => S.planos.map((p) => ({ cena: S.ci, tipo: p.tipo, t0: +p.t0.toFixed(2), t1: +p.t1.toFixed(2) })));
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
renderAt(0);
