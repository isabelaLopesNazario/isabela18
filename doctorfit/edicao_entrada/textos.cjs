// Gera os textos (PNG transparente, recortado no tamanho do texto) usados no efeito.py
const { chromium } = require('playwright');
const css = `body{margin:0;background:transparent}.b{display:inline-block;padding:30px 40px;text-align:center}
.an{font-family:Anton;transform:skewX(-9deg);line-height:1;letter-spacing:.01em;text-shadow:0 8px 30px rgba(0,0,0,.55)}
.w{color:#F8F8F8}.l{color:#CCF200}.rot{font-family:Poppins;font-weight:700;font-size:44px;letter-spacing:.3em;color:#F8F8F8;text-shadow:0 4px 18px rgba(0,0,0,.6)}
.rot i{color:#CCF200;font-style:normal;letter-spacing:0;margin-right:10px}
.cx{display:inline-block;background:#CCF200;color:#0C0C0C;font-family:Poppins;font-weight:800;font-size:50px;padding:12px 30px 10px;letter-spacing:.02em;box-shadow:0 8px 26px rgba(0,0,0,.4)}`;
const T = {
  pronto: `<div class="an w" style="font-size:240px">PRONTO</div>`,
  pra: `<div class="an l" style="font-size:300px">PRA</div>`,
  entrar: `<div class="an w" style="font-size:240px">ENTRAR?</div>`,
  bemvindo: `<div class="an w" style="font-size:150px">RETROSPECTIVA</div><div class="an l" style="font-size:170px;margin-top:4px">DOCTORFIT</div><div class="cx" style="margin-top:26px;font-size:56px">24/12</div>`,
  vem: `<div class="cx">VEM TREINAR COM A GENTE!</div>`,
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [k, h] of Object.entries(T)) {
    await p.setContent(`<html><head><link href="https://fonts.googleapis.com/css2?family=Anton&family=Poppins:wght@700;800&display=swap" rel="stylesheet"><style>${css}</style></head><body><div class="b" id="b">${h}</div></body></html>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await (await p.$('#b')).screenshot({ path: `assets/${k}.png`, omitBackground: true });
  }
  await b.close();
})();
