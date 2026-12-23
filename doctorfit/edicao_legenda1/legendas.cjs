// Gera um PNG transparente 1080x1920 por frase da legenda (caixa limão meio transparente, letra limpa e menor (pedido da cliente))
const { chromium } = require('playwright');
const L = require('./legendas.json');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (let i = 0; i < L.length; i++) {
    await p.setContent(`<html><head><link href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;700&display=swap" rel="stylesheet">
<style>html,body{margin:0;background:transparent}
.c{position:absolute;left:0;right:0;top:1330px;text-align:center}
.t{display:inline;font-family:Poppins;font-weight:500;font-size:44px;line-height:1.5;color:#0C0C0C;background:rgba(204,242,0,.6);
padding:3px 16px 6px;border-radius:10px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
b{font-weight:700}</style></head>
<body><div class="c"><span class="t">${L[i][0]}</span></div></body></html>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `assets/leg_${String(i).padStart(2,'0')}.png`, omitBackground: true });
  }
  await b.close();
})();
