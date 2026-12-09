// Capa em camadas sem tocar na foto: foto original + #atras (texto que fica ATRÁS dela) + ela recortada (recorte.png,
// pixels originais) + #frente (título). uso: node camadas.cjs capa.html foto.png recorte.png saida.png
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const path = require('path');
(async () => {
  const [html, foto, recorte, saida] = process.argv.slice(2);
  const [w, h] = execFileSync('python3', ['-c', `from PIL import Image;print(*Image.open('${foto}').size)`]).toString().trim().split(' ').map(Number);
  const esc = w / 1080, tmp = path.join(path.dirname(path.resolve(saida)), '.camada_');
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: Math.round(h / esc) }, deviceScaleFactor: esc });
  await p.goto('file://' + path.resolve(html), { waitUntil: 'networkidle' });
  await p.addStyleTag({ content: 'html,body{background:transparent!important}' });
  await p.evaluate(() => document.fonts.ready);
  for (const [mostra, esconde] of [['atras', 'frente'], ['frente', 'atras']]) {
    await p.evaluate(([m, e]) => { for (const id of [m, e]) { const el = document.getElementById(id); if (el) el.style.visibility = id === m ? 'visible' : 'hidden'; } }, [mostra, esconde]);
    await p.screenshot({ path: tmp + mostra + '.png', omitBackground: true });
  }
  await b.close();
  execFileSync('python3', ['-c', `
from PIL import Image
f=Image.open('${foto}').convert('RGBA');W,H=f.size
def cam(n):
    t=Image.open('${tmp}'+n+'.png').convert('RGBA');c=Image.new('RGBA',(W,H));c.paste(t.crop((0,0,W,H)),(0,0));return c
f=Image.alpha_composite(f,cam('atras'))
r=Image.open('${recorte}').convert('RGBA');al=r.getchannel('A').point(lambda v:255 if v>=200 else v);r.putalpha(al)
f=Image.alpha_composite(f,r)
f=Image.alpha_composite(f,cam('frente'))
f.convert('RGB').save('${saida}')
import os;os.remove('${tmp}atras.png');os.remove('${tmp}frente.png')`]);
})();
