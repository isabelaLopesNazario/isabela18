// Gera os PNGs transparentes (legenda, nomes, títulos) a partir de trabalho/sobreposicoes.json
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ENT = process.argv[2] || 'trabalho/sobreposicoes.json', DIR = process.argv[3] || 'sobre';
const J = JSON.parse(fs.readFileSync(ENT));
const head = `<html><head><link href="https://fonts.googleapis.com/css2?family=Anton&family=Playfair+Display:ital,wght@1,600&family=Poppins:wght@500;600;700&display=swap" rel="stylesheet"><style>${fs.readFileSync('assets/estilo.css', 'utf8')}</style></head><body>`;
const TIT = {
  gancho: `<div class="deg"></div><div class="tit" style="top:205px"><div class="rot"><i>//</i>DOCTORFIT 2026</div>
    <div class="an" style="font-size:104px;margin-top:14px">QUAL FOI O SEU</div><div class="an lim" style="font-size:104px">MAIOR APRENDIZADO?</div></div>`,
  gancho2: `<div style="position:absolute;left:0;right:0;top:1050px;height:870px;background:linear-gradient(180deg,rgba(12,12,12,0),rgba(12,12,12,.75) 35%,rgba(12,12,12,.9))"></div>
    <div class="tit" style="top:1230px"><div class="rot"><i>//</i>DOCTORFIT 2026</div>
    <div class="an" style="font-size:104px;margin-top:14px">QUAL FOI O SEU</div><div class="an lim" style="font-size:104px">MAIOR APRENDIZADO?</div></div>`,
  passagem: `<div style="position:absolute;inset:0;background:rgba(12,12,12,.55)"></div><div class="tit" style="top:760px">
    <div class="rot"><i>//</i>EQUIPE DOCTORFIT</div><div class="an" style="font-size:118px;margin-top:14px">E QUEM FAZ ISSO</div>
    <div class="an lim" style="font-size:118px">ACONTECER...</div><div class="tr"></div>
    <div class="ser" style="font-size:52px;margin-top:22px">ganhou um presente de Natal</div></div>`,
};
(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const lista = [];
  J.legendas.forEach((l, i) => lista.push([`${DIR}/leg_${String(i).padStart(2, '0')}.png`, `<div class="leg"><span>${l[0]}</span></div>`, l[1], l[2]]));
  J.nomes.forEach((n, i) => lista.push([`${DIR}/nome_${i}.png`, `<div class="nome"><i>//</i><b>${n[0]}</b><small>${n[1]}</small></div>`, n[2], n[3]]));
  (J.capitulos || []).forEach((c, i) => lista.push([`${DIR}/cap_${i}.png`,
    `<div class="deg" style="height:560px"></div><div class="tit" style="top:200px"><div class="rot"><i>//</i>${c[0]}</div>
     <div class="an lim" style="font-size:124px;margin-top:8px">${c[1]}</div><div class="tr"></div></div>`, c[2], c[3]]));
  J.titulos.forEach(t => lista.push([`${DIR}/tit_${t[0]}.png`, TIT[t[0]], t[1], t[2]]));
  for (const [out, html] of lista) {
    await p.setContent(head + html + '</body></html>', { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: out, omitBackground: true });
  }
  fs.writeFileSync(`${DIR}/lista.json`, JSON.stringify(lista.map(([o, , s, e]) => [o, s, e])));
  await b.close();
})();
