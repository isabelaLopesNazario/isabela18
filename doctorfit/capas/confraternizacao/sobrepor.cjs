// Renderiza o título (fundo transparente) e cola por cima da foto: node sobrepor.cjs capa.html foto.png saida.png
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path');
(async () => {
  const [html, foto, saida] = process.argv.slice(2); const tmp = path.join(path.dirname(path.resolve(saida)), '.titulo_tmp.png');
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.resolve(html), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: tmp, omitBackground: true }); await b.close();
  execFileSync('python3', ['-c', `from PIL import Image;f=Image.open('${foto}').convert('RGBA');t=Image.open('${tmp}').convert('RGBA');Image.alpha_composite(f,t).convert('RGB').save('${saida}')`]);
  require('fs').unlinkSync(tmp);
})();
