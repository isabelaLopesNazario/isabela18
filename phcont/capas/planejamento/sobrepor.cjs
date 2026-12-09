// Gera SÓ o título (fundo transparente) e cola em cima da foto original, sem reamostrar a foto:
// cada pixel fora do título fica idêntico ao da foto enviada (pedido: "mexeu muito no rosto").
// uso: node sobrepor.cjs capa.html foto.png saida.png
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
(async () => {
  const [html, foto, saida] = process.argv.slice(2);
  const [w, h] = execFileSync('python3', ['-c', `from PIL import Image;im=Image.open('${foto}');print(*im.size)`]).toString().trim().split(' ').map(Number);
  const esc = w / 1080;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: Math.round(h / esc) }, deviceScaleFactor: esc });
  await p.goto('file://' + require('path').resolve(html), { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: '.f{display:none!important} html,body{background:transparent!important}' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: '/tmp/claude-0/-home-user-isabela18/d4509ba7-7c48-5dc0-8a53-94ac6470ee0d/scratchpad/titulo.png', omitBackground: true });
  await b.close();
  execFileSync('python3', ['-c', `
from PIL import Image
f=Image.open('${foto}').convert('RGBA');t=Image.open('/tmp/claude-0/-home-user-isabela18/d4509ba7-7c48-5dc0-8a53-94ac6470ee0d/scratchpad/titulo.png').convert('RGBA')
t=t.crop((0,0,f.size[0],f.size[1])) if t.size!=f.size else t
c=Image.new('RGBA',f.size);c.paste(t,(0,0));Image.alpha_composite(f,c).convert('RGB').save('${saida}')`]);
})();
