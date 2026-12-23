// Gera um PNG transparente 1080x1920 por frase da legenda (caixa limão, texto preto; <b> = destaque branco na caixa preta)
const { chromium } = require('playwright');
const L = require('./legendas.json');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (let i = 0; i < L.length; i++) {
    await p.setContent(`<html><head><link href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@1,800;0,800&display=swap" rel="stylesheet">
<style>html,body{margin:0;background:transparent}
.c{position:absolute;left:0;right:0;top:1060px;text-align:center}
.t{display:inline;font-family:Poppins;font-weight:800;font-size:62px;line-height:1.42;color:#0C0C0C;background:#CCF200;
padding:4px 22px 8px;border-radius:14px;-webkit-box-decoration-break:clone;box-decoration-break:clone;
box-shadow:0 6px 22px rgba(0,0,0,.35)}
b{color:#0C0C0C;font-style:italic}</style></head>
<body><div class="c"><span class="t">${L[i][0]}</span></div></body></html>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `assets/leg_${String(i).padStart(2,'0')}.png`, omitBackground: true });
  }
  await b.close();
})();
