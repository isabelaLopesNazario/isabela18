// Renderizador próprio: abre o index.html do projeto no Chromium (Playwright), avança o tempo quadro a quadro
// e entrega os quadros ao ffmpeg. Sem editor de vídeo e sem serviço externo.
//
//   node render.mjs <pasta-projeto> --saida anim.mp4 [--fps 30] [--partes 4]
//   node render.mjs <pasta-projeto> --previa 2,6,12 --saida previa.jpg
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright")); }
catch { ({ chromium } = await import("playwright")); }

const args = process.argv.slice(2);
const proj = resolve(args[0] || ".");
const opt = (n, d) => { const i = args.indexOf("--" + n); return i >= 0 ? args[i + 1] : d; };
const FPS = +opt("fps", 30);
const saida = resolve(proj, opt("saida", "anim.mp4"));
const previa = opt("previa", null);
const PARTES = Math.max(1, +opt("partes", 4));
// --escala 2: o navegador desenha a página inteira (3D, legenda e títulos) em 2x e o ffmpeg reduz com lanczos ("qualidade": "ultra")
const ESCALA = Math.max(1, +opt("escala", 1));
// --filtro: acabamento de cor aplicado a cada quadro no ffmpeg (ex.: "acabamento": true no roteiro); vazio = sem mudança
const FILTRO = opt("filtro", "");
const LARG_PREVIA = +opt("largura-previa", 360);
const vf = (extra) => [ESCALA > 1 ? "scale=iw/" + ESCALA + ":ih/" + ESCALA + ":flags=lanczos" : "", FILTRO, extra].filter(Boolean).join(",");

const LAUNCH = {
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist",
         "--allow-file-access-from-files", "--disable-web-security", "--autoplay-policy=no-user-gesture-required"],
};
if (process.env.CHROMIUM_PATH) LAUNCH.executablePath = process.env.CHROMIUM_PATH;

async function abrir(browser) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: ESCALA });
  const erros = [];
  page.on("pageerror", (e) => erros.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") erros.push(m.text()); });
  await page.goto("file://" + join(proj, "index.html"));
  try { await page.waitForFunction(() => window.__pronto === true, null, { timeout: 120000 }); }
  catch { throw new Error("a cena não ficou pronta:\n" + erros.join("\n")); }
  const info = await page.evaluate(() => ({ w: window.__ROTEIRO.largura || 1080, h: window.__ROTEIRO.altura || 1920, d: window.__ROTEIRO.duracao }));
  await page.setViewportSize({ width: info.w, height: info.h });
  return { page, info, erros };
}

async function quadro(page, t, tipo = "jpeg") {
  await page.evaluate((t) => window.__seek(t), t);
  return page.screenshot({ type: tipo, quality: tipo === "jpeg" ? 92 : undefined, animations: "disabled", caret: "hide" });
}

async function renderParte(browser, i0, i1, arq) {
  const { page, info } = await abrir(browser);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    ...(vf("") ? ["-vf", vf("")] : []), "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-r", String(FPS), arq], { stdio: ["pipe", "inherit", "inherit"] });
  const fim = new Promise((ok, erro) => ff.on("close", (c) => (c === 0 ? ok() : erro(new Error("ffmpeg falhou")))));
  for (let i = i0; i < i1; i++) {
    const img = await quadro(page, i / FPS);
    if (!ff.stdin.write(img)) await new Promise((r) => ff.stdin.once("drain", r));
    if ((i - i0) % 60 === 0) process.stdout.write(`  parte ${arq.slice(-6, -4)}: ${i - i0}/${i1 - i0}\n`);
  }
  ff.stdin.end();
  await fim; await page.close();
  return info;
}

const browser = await chromium.launch(LAUNCH);
try {
  if (previa) {
    const { page, erros } = await abrir(browser);
    const tmp = mkdtempSync(join(tmpdir(), "previa-"));
    const tempos = previa.split(",").map(Number);
    for (const [k, t] of tempos.entries()) writeFileSync(join(tmp, `q${String(k).padStart(3, "0")}.jpg`), await quadro(page, t));
    const cols = Math.min(tempos.length, 4);
    execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", "1", "-i", join(tmp, "q%03d.jpg"),
      "-vf", vf(`scale=${LARG_PREVIA}:-1`) + `,tile=${cols}x${Math.ceil(tempos.length / cols)}:padding=8:color=white`, "-frames:v", "1", "-q:v", "3", saida]);
    rmSync(tmp, { recursive: true, force: true });
    if (erros.length) console.log("avisos da página:\n" + erros.slice(0, 5).join("\n"));
    console.log("prévia:", saida);
  } else {
    const { page, info } = await abrir(browser);
    await page.close();
    const total = Math.round(info.d * FPS);
    const n = Math.min(PARTES, Math.max(1, Math.floor(total / 30)));
    const tmp = mkdtempSync(join(tmpdir(), "render-"));
    const partes = [...Array(n).keys()].map((k) => ({ i0: Math.floor((total * k) / n), i1: Math.floor((total * (k + 1)) / n), arq: join(tmp, `p${String(k).padStart(2, "0")}.mp4`) }));
    console.log(`renderizando ${total} quadros (${info.d.toFixed(1)} s) em ${n} partes…`);
    await Promise.all(partes.map((p) => renderParte(browser, p.i0, p.i1, p.arq)));
    writeFileSync(join(tmp, "lista.txt"), partes.map((p) => `file '${p.arq}'`).join("\n"));
    execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", join(tmp, "lista.txt"), "-c", "copy", saida]);
    rmSync(tmp, { recursive: true, force: true });
    console.log("animação:", saida, existsSync(saida) ? "ok" : "FALTOU");
  }
} finally {
  await browser.close();
}
