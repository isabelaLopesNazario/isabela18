// node render.cjs entrada.html saida.png  -> PNG 1080x1920 (fundo transparente quando o HTML não pinta o fundo)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const [html, out] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.resolve(html), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: out, omitBackground: true }); await b.close();
})();
