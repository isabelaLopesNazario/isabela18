// Títulos do "dia a dia" (PNG 1080x1920 transparentes, uma camada por elemento para animar separado)
// e a capa do Reels. Uso: node textos.cjs   (gera assets/tit_<id>_{rot,l1,tr}.png, assets/tit_<id>.json e assets/capa.png)
// Visual: rótulo "// 0X" Poppins limão, título Anton itálico branco + palavra destaque Playfair itálico limão, traço limão.
// Todos os títulos ficam na zona base (y ~1300-1510), alinhados à esquerda (x 80), com 140 px livres à direita.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const A = path.join(__dirname, 'assets');
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Anton&family=Playfair+Display:ital,wght@1,700&family=Poppins:wght@500;600;700&display=swap" rel="stylesheet">';
const CSS = `html,body{margin:0;width:1080px;height:1920px;background:transparent;overflow:hidden}
#b{position:absolute;left:80px;width:860px;bottom:${1920 - 1505}px}
.rot{font-family:Poppins;font-weight:600;font-size:28px;letter-spacing:.26em;color:#F8F8F8;margin-bottom:10px;text-shadow:0 2px 10px rgba(0,0,0,.55)}
.rot i{color:#CCF200;font-style:normal;letter-spacing:0;margin-right:10px}
.l{line-height:1.02;white-space:nowrap;text-shadow:0 3px 16px rgba(0,0,0,.45)}
.an{font-family:Anton;display:inline-block;transform:skewX(-9deg);color:#F8F8F8;letter-spacing:.01em}
.ser{font-family:'Playfair Display';font-style:italic;font-weight:700;color:#CCF200;display:inline-block}
.an+.ser{margin-left:.5em}
.tr{width:150px;height:8px;background:#CCF200;margin:16px 0 0 6px;transform:skewX(-20deg);box-shadow:0 2px 10px rgba(0,0,0,.35)}
.esc .rot,.esc .l,.esc .tr{visibility:hidden}
.so-rot .rot{visibility:visible}.so-l1 .l{visibility:visible}.so-tr .tr{visibility:visible}`;
// [id, rótulo, linhas]  linha = [anton, playfair, tamanho]
const TIT = [
  ['gancho', 'DOCTORFIT · BASTIDORES', [['O QUE ACONTECE ANTES DE', '', 70], ['', 'você chegar?', 100]]],
  ['c01', '01', [['ABRINDO A', 'casa', 104]]],
  ['c02', '02', [['SISTEMA E', 'equipe', 104]]],
  ['c03', '03', [['CUIDANDO DE CADA', '', 92], ['', 'detalhe', 104]]],
  ['c04', '04', [['HORA DA', 'aula', 104]]],
];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function html(rot, linhas, cls) {
  const r = /^\d+$/.test(rot) ? `<div class="rot"><i>//</i>${rot}</div>` : `<div class="rot"><i>//</i>${esc(rot)}</div>`;
  const ls = linhas.map(([an, se, t]) => `<div class="l">${an ? `<span class="an" style="font-size:${t}px">${esc(an)}</span>` : ''}${se ? `<span class="ser" style="font-size:${Math.round(t * 1.08)}px">${esc(se)}</span>` : ''}</div>`).join('');
  return `<html><head>${FONTS}<style>${CSS}</style></head><body class="${cls}"><div id="b">${r}${ls}<div class="tr"></div></div></body></html>`;
}
const CAPA = `<html><head>${FONTS}<style>
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#0C0C0C}
#f{position:absolute;inset:0;background:url(capa_quadro.png) center/cover}
.d1{position:absolute;left:0;right:0;top:0;height:520px;background:linear-gradient(180deg,rgba(12,12,12,.55),rgba(12,12,12,0))}
.d2{position:absolute;left:0;right:0;bottom:0;height:900px;background:linear-gradient(0deg,rgba(12,12,12,.80) 0%,rgba(12,12,12,.62) 38%,rgba(12,12,12,0))}
.logo{position:absolute;left:84px;top:290px;width:250px}
.t{position:absolute;left:84px;right:140px;bottom:${1920 - 1600}px}
.rot{font-family:Poppins;font-weight:600;font-size:30px;letter-spacing:.3em;color:#F8F8F8;margin-bottom:14px}.rot i{color:#CCF200;font-style:normal;letter-spacing:0;margin-right:10px}
.an{font-family:Anton;font-size:150px;line-height:1;color:#F8F8F8;transform:skewX(-9deg);display:inline-block;text-shadow:0 4px 20px rgba(0,0,0,.4)}
.ser{font-family:'Playfair Display';font-style:italic;font-weight:700;font-size:150px;line-height:1.05;color:#CCF200;display:inline-block;text-shadow:0 4px 20px rgba(0,0,0,.4)}
.tr{width:190px;height:10px;background:#CCF200;margin:22px 0 0 8px;transform:skewX(-20deg)}
.sub{font-family:Poppins;font-weight:500;font-size:34px;color:#F8F8F8;margin-top:22px}
</style></head><body><div id="f"></div><div class="d1"></div><div class="d2"></div><img class="logo" src="logo_doctorfit.png">
<div class="t"><div class="rot"><i>//</i>BASTIDORES</div><div class="an">UM DIA NA</div><br><div class="ser">DoctorFit</div><div class="tr"></div>
<div class="sub">o que acontece antes de você chegar</div></div></body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [id, rot, linhas] of TIT) {
    const info = {};
    for (const parte of ['rot', 'l1', 'tr']) {
      await p.setContent(html(rot, linhas, `esc so-${parte}`), { waitUntil: 'networkidle' });
      await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: path.join(A, `tit_${id}_${parte}.png`), omitBackground: true });
    }
    // caixa do bloco (para conferir zona segura) e do traço (para animar a largura)
    Object.assign(info, await p.evaluate(() => {
      const r = e => { const q = document.querySelector(e).getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom].map(Math.round); };
      const ls = [...document.querySelectorAll('.l')].map(e => { const q = [...e.children].map(c => c.getBoundingClientRect()); return Math.round(Math.max(...q.map(x => x.right))); });
      return { bloco: r('#b'), rot: r('.rot'), tr: r('.tr'), largura_linhas: ls, fontes: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family) };
    }));
    fs.writeFileSync(path.join(A, `tit_${id}.json`), JSON.stringify(info));
    console.log(id, JSON.stringify(info));
  }
  if (fs.existsSync(path.join(A, 'capa_quadro.png'))) {
    fs.writeFileSync(path.join(A, 'capa.html'), CAPA);
    await p.goto('file://' + path.join(A, 'capa.html'), { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(A, 'capa.png') });
    console.log('capa ok');
  }
  await b.close();
})();
