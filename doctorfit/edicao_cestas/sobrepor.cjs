// Gera os PNGs transparentes (legenda, nomes, títulos) a partir de trabalho/sobreposicoes.json
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const J = JSON.parse(fs.readFileSync('trabalho/sobreposicoes.json'));
const head = `<html><head><link href="https://fonts.googleapis.com/css2?family=Anton&family=Playfair+Display:ital,wght@1,600&family=Poppins:wght@500;600;700&display=swap" rel="stylesheet"><style>${fs.readFileSync('assets/estilo.css', 'utf8')}</style></head><body>`;
const TIT = {
  gancho: `<div class="deg"></div><div class="tit" style="top:205px"><div class="rot"><i>//</i>DOCTORFIT 2026</div>
    <div class="an" style="font-size:104px;margin-top:14px">QUAL FOI O SEU</div><div class="an lim" style="font-size:104px">MAIOR APRENDIZADO?</div></div>`,
  passagem: `<div style="position:absolute;inset:0;background:rgba(12,12,12,.55)"></div><div class="tit" style="top:760px">
    <div class="rot"><i>//</i>EQUIPE DOCTORFIT</div><div class="an" style="font-size:118px;margin-top:14px">E QUEM FAZ ISSO</div>
    <div class="an lim" style="font-size:118px">ACONTECER...</div><div class="tr"></div>
    <div class="ser" style="font-size:52px;margin-top:22px">ganhou um presente de Natal</div></div>`,
};
(async () => {
  fs.mkdirSync('sobre', { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const lista = [];
  J.legendas.forEach((l, i) => lista.push([`sobre/leg_${String(i).padStart(2, '0')}.png`, `<div class="leg"><span>${l[0]}</span></div>`, l[1], l[2]]));
  J.nomes.forEach((n, i) => lista.push([`sobre/nome_${i}.png`, `<div class="nome"><i>//</i><b>${n[0]}</b><small>${n[1]}</small></div>`, n[2], n[3]]));
  J.titulos.forEach(t => lista.push([`sobre/tit_${t[0]}.png`, TIT[t[0]], t[1], t[2]]));
  for (const [out, html] of lista) {
    await p.setContent(head + html + '</body></html>', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: out, omitBackground: true });
  }
  fs.writeFileSync('sobre/lista.json', JSON.stringify(lista.map(([o, , s, e]) => [o, s, e])));
  await b.close();
})();
