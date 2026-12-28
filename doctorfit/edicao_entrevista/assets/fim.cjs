// Cartão final 1080x1920 (3 s): node assets/fim.cjs  -> assets/fim.png
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'logo.png')).toString('base64');
const html = `<html><head><link href="https://fonts.googleapis.com/css2?family=Anton&family=Playfair+Display:ital,wght@1,600&family=Poppins:wght@500;600;700&display=swap" rel="stylesheet"><style>
html,body{margin:0;width:1080px;height:1920px;background:#0C0C0C;overflow:hidden;color:#F8F8F8}
.c1{position:absolute;width:620px;height:620px;border:10px solid #CCF200;border-radius:50%;right:-450px;top:20px;clip-path:inset(0 50% 0 0);opacity:.9}
.c2{position:absolute;width:520px;height:520px;border:8px solid #CCF200;border-radius:50%;left:-360px;top:1250px;clip-path:inset(0 0 0 50%);opacity:.55}
.c3{position:absolute;width:300px;height:300px;border:6px solid #CCF200;border-radius:50%;right:-210px;top:1480px;clip-path:inset(0 50% 0 0);opacity:.35}
.tit{position:absolute;left:40px;right:40px;top:560px;text-align:center}
.rot{font-family:Poppins;font-weight:600;font-size:28px;letter-spacing:.3em}.rot i{color:#CCF200;font-style:normal;letter-spacing:0;margin-right:8px}
.an{font-family:Anton;transform:skewX(-9deg);line-height:1.12;font-size:128px}.lim{color:#CCF200}
.ser{font-family:'Playfair Display';font-style:italic;font-weight:600;font-size:96px;color:#CCF200;line-height:1.1}
.tr{width:150px;height:7px;background:#CCF200;margin:30px auto 0;transform:skewX(-20deg)}
.tel{display:inline-block;margin-top:46px;background:#CCF200;color:#0C0C0C;font-family:Poppins;font-weight:700;font-size:58px;padding:14px 44px 16px;transform:skewX(-9deg)}
.tel span{display:inline-block;transform:skewX(9deg)}
.wa{font-family:Poppins;font-weight:500;font-size:28px;letter-spacing:.2em;margin-top:22px;opacity:.85}
img{width:440px;margin-top:110px}
</style></head><body><div class="c1"></div><div class="c2"></div><div class="c3"></div>
<div class="tit"><div class="rot"><i>//</i>VEM TREINAR COM A GENTE</div>
<div class="an" style="margin-top:26px">MARQUE SUA AULA</div><div class="ser">experimental</div><div class="tr"></div>
<div class="tel"><span>(48) 99169-6941</span></div><div class="wa">WHATSAPP · DOCTORFIT PALHOÇA</div>
<img src="${logo}"></div></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(__dirname, 'fim.png') }); await b.close();
})();
