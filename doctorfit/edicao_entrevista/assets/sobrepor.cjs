// Gerador de sobreposições DoctorFit (PNGs 1080x1920 transparentes + lista.json)
// Uso: node assets/sobrepor.cjs entrada.json pasta_saida
// entrada.json:
// {
//   "legendas":  [[texto, t0, t1], ...],                 // uma frase/grupo por PNG (caixa limão, Poppins 500 44px)
//   "nomes":     [[nome, papel, t0, t1], ...],           // "// NOME papel"
//   "titulos":   [[tipo, t0, t1, linha1, destaque, linha2, {opções}], ...]
//                 tipo: "gancho" (Anton branco + destaque Playfair limão + linha pequena Poppins, com degradê no topo)
//                       "numero" (linha1 = número grande limão Anton, destaque = Playfair, linha2 = rótulo Poppins)
//                       "cta"    (botão limão linha1; telefone em destaque ou linha2)
//                 opções (opcional): {"top":300, "tam":104, "rot":"MARIA CATARINA", "deg":true}
//   "capitulos": [[num, texto, t0, t1], ...],            // "// 01" + TEXTO limão, topo ~200
//   "config":    {"legenda_top":1330, "nome_top":1238, "titulo_top":260, "capitulo_top":200, "numero_top":300, "cta_top":1500}
// }
// Saída: pasta/lista.json = [[png, t0, t1, tipo], ...]  (tipo: leg | nome | cap | tit_gancho | tit_numero | tit_cta)
// Na legenda, a animação "pop" (1,15 -> 1,0 em 0,12 s, ease-out) é aplicada pelo editor nos itens de tipo "leg".
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ENT = process.argv[2], DIR = process.argv[3] || 'sobre';
if (!ENT) { console.error('uso: node sobrepor.cjs entrada.json pasta_saida'); process.exit(1); }
const J = JSON.parse(fs.readFileSync(ENT, 'utf8'));
const C = Object.assign({ legenda_top: 1330, nome_top: 1238, titulo_top: 260, capitulo_top: 200, numero_top: 300, cta_top: 1500 }, J.config || {});
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const CSS = `
html,body{margin:0;width:1080px;height:1920px;background:transparent;overflow:hidden}
.leg{position:absolute;left:60px;right:60px;text-align:center}
.leg span{display:inline;font-family:Poppins;font-weight:500;font-size:44px;line-height:1.5;color:#0C0C0C;background:rgba(204,242,0,.75);padding:3px 16px 6px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.nome{position:absolute;left:0;right:0;text-align:center;font-family:Poppins;color:#F8F8F8;text-shadow:0 2px 12px rgba(0,0,0,.7)}
.nome b{font-weight:700;font-size:34px;letter-spacing:.06em}.nome i{font-style:normal;color:#CCF200;margin-right:8px;font-weight:700;font-size:34px}
.nome small{font-weight:500;font-size:22px;letter-spacing:.25em;opacity:.9;margin-left:12px}
.deg{position:absolute;left:0;right:0;top:0;height:640px;background:linear-gradient(180deg,rgba(12,12,12,.85),rgba(12,12,12,.55) 55%,rgba(12,12,12,0))}
.tit{position:absolute;left:40px;right:40px;text-align:center;color:#F8F8F8;text-shadow:0 3px 18px rgba(0,0,0,.5)}
.rot{font-family:Poppins;font-weight:600;font-size:26px;letter-spacing:.3em}.rot i{color:#CCF200;font-style:normal;letter-spacing:0;margin-right:8px}
.an{font-family:Anton;transform:skewX(-9deg);line-height:1.18;white-space:nowrap}.lim{color:#CCF200}
.tr{width:150px;height:7px;background:#CCF200;margin:18px auto 0;transform:skewX(-20deg)}
.ser{font-family:'Playfair Display';font-style:italic;font-weight:600;line-height:1.05;white-space:nowrap}
.sub{font-family:Poppins;font-weight:600;font-size:38px;margin-top:20px;letter-spacing:.02em}
.bt{display:inline-block;background:#CCF200;color:#0C0C0C;font-family:Anton;font-size:64px;padding:14px 40px 18px;transform:skewX(-9deg);text-shadow:none}
`;
const head = `<html><head><link href="https://fonts.googleapis.com/css2?family=Anton&family=Playfair+Display:ital,wght@1,600;1,700&family=Poppins:wght@500;600;700&display=swap" rel="stylesheet"><style>${CSS}</style></head><body>`;

function titulo(t) {
  const [tipo, , , l1, dest, l2, op = {}] = t;
  const top = op.top ?? (tipo === 'numero' ? C.numero_top : tipo === 'cta' ? C.cta_top : C.titulo_top);
  const tam = op.tam ?? 104;
  const rot = op.rot ? `<div class="rot" style="margin-bottom:14px"><i>//</i>${esc(op.rot)}</div>` : '';
  if (tipo === 'numero') return `<div class="tit" style="top:${top}px">${rot}
     <div class="an lim fit" style="font-size:${op.tam ?? 170}px">${esc(l1)}</div>
     ${dest ? `<div class="ser fit" style="font-size:60px;margin-top:6px">${esc(dest)}</div>` : ''}
     ${l2 ? `<div class="sub">${esc(l2)}</div>` : ''}</div>`;
  if (tipo === 'cta') return `<div class="tit" style="top:${top}px">${rot}<div class="bt fit">${esc(l1)}</div>
     ${(l2 || dest) ? `<div class="sub" style="font-size:44px">${esc(l2 || dest)}</div>` : ''}</div>`;
  // gancho
  return `${op.deg === false ? '' : `<div class="deg" style="height:${Math.max(640, top + 480)}px"></div>`}
    <div class="tit" style="top:${top}px">${rot}
    ${l1 ? `<div class="an fit" style="font-size:${tam}px">${esc(l1)}</div>` : ''}
    ${dest ? `<div class="ser lim fit" style="font-size:${Math.round(tam * 1.18)}px;margin-top:2px">${esc(dest)}</div>` : ''}
    <div class="tr"></div>
    ${l2 ? `<div class="sub">${esc(l2)}</div>` : ''}</div>`;
}

(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const L = []; const pad = i => String(i).padStart(3, '0');
  (J.legendas || []).forEach((l, i) => L.push([`leg_${pad(i)}.png`, `<div class="leg" style="top:${C.legenda_top}px"><span>${esc(l[0])}</span></div>`, l[1], l[2], 'leg']));
  (J.nomes || []).forEach((n, i) => L.push([`nome_${i}.png`, `<div class="nome" style="top:${C.nome_top}px"><i>//</i><b>${esc(n[0])}</b><small>${esc(n[1])}</small></div>`, n[2], n[3], 'nome']));
  (J.capitulos || []).forEach((c, i) => L.push([`cap_${i}.png`,
    `<div class="deg" style="height:560px"></div><div class="tit" style="top:${C.capitulo_top}px"><div class="rot"><i>//</i>${esc(String(c[0]).padStart(2, '0'))}</div>
     <div class="an lim fit" style="font-size:124px;margin-top:8px">${esc(c[1])}</div><div class="tr"></div></div>`, c[2], c[3], 'cap']));
  (J.titulos || []).forEach((t, i) => L.push([`tit_${i}_${t[0]}.png`, titulo(t), t[1], t[2], 'tit_' + t[0]]));
  for (const [out, html] of L) {
    await p.setContent(head + html + '</body></html>', { waitUntil: 'networkidle' });
    await p.evaluate(async () => {
      await document.fonts.ready;
      // encolhe linhas que passem de 1000px (sem quebrar a linha)
      for (const el of document.querySelectorAll('.fit')) {
        let fs = parseFloat(getComputedStyle(el).fontSize);
        el.style.display = 'inline-block';
        while (el.getBoundingClientRect().width > 990 && fs > 30) { fs -= 2; el.style.fontSize = fs + 'px'; }
        el.style.display = '';
      }
    });
    await p.screenshot({ path: path.join(DIR, out), omitBackground: true });
  }
  fs.writeFileSync(path.join(DIR, 'lista.json'), JSON.stringify(L.map(([o, , s, e, k]) => [path.join(DIR, o), s, e, k]), null, 1));
  await b.close();
  console.log(`${L.length} PNGs em ${DIR}`);
})();
