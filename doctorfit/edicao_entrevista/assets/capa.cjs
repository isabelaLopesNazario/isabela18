// Capas 1080x1920: o título é colado por cima da foto (quadro do bruto escalado com lanczos).
// Uso: node assets/capa.cjs capas.json   (capas.json = [{foto, saida, l1, destaque, sub, rot, bottom}])
// O bloco do título fica ancorado por baixo (bottom = distância da borda de baixo, padrão 330 -> termina em y≈1590,
// dentro do recorte 3:4 do perfil, y 240–1680).
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const L = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'logo.png')).toString('base64');
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
const page = c => `<html><head><link href="https://fonts.googleapis.com/css2?family=Anton&family=Playfair+Display:ital,wght@1,600;1,700&family=Poppins:wght@500;600;700&display=swap" rel="stylesheet"><style>
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#0C0C0C}
.foto{position:absolute;inset:0;width:1080px;height:1920px}
.deg{position:absolute;left:0;right:0;bottom:0;height:${c.deg ?? 980}px;background:linear-gradient(180deg,rgba(12,12,12,0),rgba(12,12,12,.55) 28%,rgba(12,12,12,.88) 55%,rgba(12,12,12,.95))}
.tit{position:absolute;left:50px;right:50px;bottom:${c.bottom ?? 330}px;text-align:center;color:#F8F8F8;text-shadow:0 3px 18px rgba(0,0,0,.45)}
.rot{font-family:Poppins;font-weight:600;font-size:26px;letter-spacing:.3em;margin-bottom:18px}.rot i{color:#CCF200;font-style:normal;letter-spacing:0;margin-right:8px}
.an{font-family:Anton;transform:skewX(-9deg);line-height:1.12;white-space:nowrap}
.ser{font-family:'Playfair Display';font-style:italic;font-weight:700;color:#CCF200;line-height:1.05;white-space:nowrap}
.tr{width:150px;height:7px;background:#CCF200;margin:22px auto 0;transform:skewX(-20deg)}
.sub{font-family:Poppins;font-weight:600;font-size:40px;margin-top:22px}
.logo{width:230px;margin-top:34px}
</style></head><body><img class="foto" src="data:image/png;base64,${fs.readFileSync(c.foto).toString('base64')}"><div class="deg"></div>
<div class="tit">${c.rot ? `<div class="rot"><i>//</i>${esc(c.rot)}</div>` : ''}
<div class="an fit" style="font-size:${c.tam ?? 116}px">${esc(c.l1)}</div>
<div class="ser fit" style="font-size:${Math.round((c.tam ?? 116) * 1.2)}px">${esc(c.destaque)}</div><div class="tr"></div>
${c.sub ? `<div class="sub">${esc(c.sub)}</div>` : ''}<img class="logo" src="${logo}"></div></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const c of L) {
    await p.setContent(page(c), { waitUntil: 'networkidle' });
    const r = await p.evaluate(async () => {
      await document.fonts.ready;
      for (const el of document.querySelectorAll('.fit')) {
        let fs = parseFloat(getComputedStyle(el).fontSize); el.style.display = 'inline-block';
        while (el.getBoundingClientRect().width > 960 && fs > 40) { fs -= 2; el.style.fontSize = fs + 'px'; }
        el.style.display = '';
      }
      const t = document.querySelector('.tit').getBoundingClientRect(); return [Math.round(t.top), Math.round(t.bottom)];
    });
    fs.mkdirSync(path.dirname(c.saida), { recursive: true });
    await p.screenshot({ path: c.saida }); console.log(c.saida, 'título y', r[0], '–', r[1]);
  }
  await b.close();
})();
