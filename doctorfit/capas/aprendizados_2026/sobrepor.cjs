// Renderiza o título (fundo transparente) no tamanho da foto e cola por cima, sem reamostrar a foto
// (cada pixel fora do título fica igual ao original): node sobrepor.cjs capa.html foto.png saida.png
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const path = require('path');
(async () => {
  const [html, foto, saida] = process.argv.slice(2); const tmp = path.join(path.dirname(path.resolve(saida)), '.titulo_tmp.png');
  const [w, h] = execFileSync('python3', ['-c', `from PIL import Image;print(*Image.open('${foto}').size)`]).toString().trim().split(' ').map(Number);
  const esc = w / 1080;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: Math.round(h / esc) }, deviceScaleFactor: esc });
  await p.goto('file://' + path.resolve(html), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: tmp, omitBackground: true }); await b.close();
  execFileSync('python3', ['-c', `from PIL import Image;f=Image.open('${foto}').convert('RGBA');t=Image.open('${tmp}').convert('RGBA');c=Image.new('RGBA',f.size);c.paste(t.crop((0,0,*f.size)),(0,0));t=c;Image.alpha_composite(f,t).convert('RGB').save('${saida}')`]);
  require('fs').unlinkSync(tmp);
})();
