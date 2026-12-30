// Capa rápida DoctorFit para Reels (1080x1920, texto dentro do recorte 3:4 do perfil, nada no rosto).
// Uso: node capa_rapida.cjs <quadro.png> <saida.png> "<rótulo>" "<TEXTO ANTON>" "<destaque playfair>" "<frase menor>" [logo_y=290] [distância do texto até a base=320]
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const [quadro, saida, rot, an, ser, sub, logoY = "290", base = "320"] = process.argv.slice(2);
const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const b64 = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
const H = `<html><head><link href="https://fonts.googleapis.com/css2?family=Anton&family=Playfair+Display:ital,wght@1,700&family=Poppins:wght@500;600&display=swap" rel="stylesheet"><style>
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#0C0C0C}
#f{position:absolute;inset:0;background:url(${b64(quadro)}) center/cover}
.d1{position:absolute;left:0;right:0;top:0;height:520px;background:linear-gradient(180deg,rgba(12,12,12,.55),rgba(12,12,12,0))}
.d2{position:absolute;left:0;right:0;bottom:0;height:900px;background:linear-gradient(0deg,rgba(12,12,12,.82) 0%,rgba(12,12,12,.62) 38%,rgba(12,12,12,0))}
.logo{position:absolute;left:84px;top:${logoY}px;width:250px}
.t{position:absolute;left:84px;right:140px;bottom:${base}px}
.rot{font-family:Poppins;font-weight:600;font-size:30px;letter-spacing:.3em;color:#F8F8F8;margin-bottom:14px}.rot i{color:#CCF200;font-style:normal;letter-spacing:0;margin-right:10px}
.an{font-family:Anton;font-size:140px;line-height:1;color:#F8F8F8;transform:skewX(-9deg);display:inline-block;text-shadow:0 4px 20px rgba(0,0,0,.4)}
.ser{font-family:'Playfair Display';font-style:italic;font-weight:700;font-size:150px;line-height:1.05;color:#CCF200;display:inline-block;text-shadow:0 4px 20px rgba(0,0,0,.4)}
.tr{width:190px;height:10px;background:#CCF200;margin:22px 0 0 8px;transform:skewX(-20deg)}
.sub{font-family:Poppins;font-weight:500;font-size:34px;color:#F8F8F8;margin-top:22px}
</style></head><body><div id="f"></div><div class="d1"></div><div class="d2"></div><img class="logo" src="${b64(path.join(__dirname, 'logo_doctorfit.png'))}">
<div class="t"><div class="rot"><i>//</i>${esc(rot)}</div><div class="an">${esc(an)}</div><br><div class="ser">${esc(ser)}</div><div class="tr"></div>
${sub ? `<div class="sub">${esc(sub)}</div>` : ''}</div></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(H, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: saida }); await b.close(); console.log('capa', saida);
})();
