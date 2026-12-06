"""Carrossel DoctorFit: por que treinar com peso livre (a academia TEM máquinas: nunca dizer que não usa). Base: carrossel aprovado da terceira idade
(mesma família visual), variando a composição: comparação MÁQUINA x PESO LIVRE, cartões 2x2, número gigante "45".
Fotos da cliente: capa (aluna no agachamento) e final (halteres, recortado sem as máquinas).
---
Antigo: Carrossel DoctorFit: treino na terceira idade, no mesmo estilo editorial do carrossel aprovado da PH
(moldura fina, numeral grande em itálico + fio + rótulo, título elegante, lista com ícones e linhas finas,
rodapé com logo e "2 / 8"), nas cores da DoctorFit (preto, verde-limão, branco).
Fotos só na capa e nos dois últimos slides (fotos dos alunos enviadas pela cliente; nenhuma foto da senhora).
Gera carrossel.html (um slide por ?s=N); render.cjs transforma em PNGs 1080x1350 em final/."""
import html
from pathlib import Path

AQUI = Path(__file__).parent
LOGO = "../../../.claude/skills/doctorfit/assets/logo_transparente.png"
CAPA, FINAL = "fotos/capa_agachamento.jpg", "fotos/final_halteres.jpg"
N = 7

IC = {  # ícones de traço (SVG 24x24)
    "check": '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    "peso": '<path d="M6 9v6M18 9v6M3 10.5v3M21 10.5v3M6 12h12"/>',
    "musculo": '<path d="M7 18c-2-3-2-7 1-10l3-3 2 2-2 3c3-1 6 1 6 5 0 3-3 4-6 3"/>',
    "alvo": '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>',
    "equilibrio": '<path d="M12 4v16M5 20h14M6 8h12M6 8l-3 6h6zM18 8l-3 6h6z"/>',
    "mao": '<path d="M8 13V6a1.5 1.5 0 013 0v5M11 11V4.5a1.5 1.5 0 013 0V11M14 11V6a1.5 1.5 0 013 0v7c0 4-2.5 7-6 7-2.5 0-4-1.5-5.5-4L4 13.5a1.5 1.5 0 012.5-1.5L8 14"/>',
    "movimento": '<path d="M4 17c3-6 6-6 8 0s5 6 8 0"/>',
    "coracao": '<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z"/>',
    "pressao": '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
    "osso": '<path d="M8 8l8 8M6.5 9.5a2 2 0 11-2-3 2 2 0 113-3 2 2 0 01-1 6zM17.5 14.5a2 2 0 112 3 2 2 0 11-3 3 2 2 0 011-6z"/>',
    "gota": '<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>',
    "pulmao": '<path d="M12 4v8M12 12c-2-1-4 0-5 3s-2 6 1 6 4-2 4-5zM12 12c2-1 4 0 5 3s2 6-1 6-4-2-4-5z"/>',
    "sorriso": '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14a4.5 4.5 0 007 0M9 9.5h.01M15 9.5h.01"/>',
    "calma": '<path d="M4 14c2-2 4-2 6 0s4 2 6 0 3-2 4-1M4 9c2-2 4-2 6 0s4 2 6 0 3-2 4-1"/>',
    "lua": '<path d="M20 14A8 8 0 1110 4a6.5 6.5 0 0010 10z"/>',
    "sol": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
    "cadeira": '<path d="M7 4v9h10M7 13v7M17 13v7M7 9h9"/>',
    "escada": '<path d="M4 20h4v-4h4v-4h4V8h4"/>',
    "caminhar": '<circle cx="13" cy="4.5" r="1.8"/><path d="M11 21l2-6-3-3 1-4 4 3h3M10 12l-3 3"/>',
    "sacola": '<path d="M6 8h12l-1 12H7zM9 8V6a3 3 0 016 0v2"/>',
    "raio": '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
    "core": '<rect x="7" y="4" width="10" height="16" rx="4"/><path d="M7 10h10M7 14h10M12 4v16"/>',
    "casa": '<path d="M4 11l8-7 8 7M6 10v10h12V10"/>',
}
def icone(n):
    return f'<svg viewBox="0 0 24 24">{IC[n]}</svg>'
SETA = '<svg viewBox="0 0 46 14"><path d="M0 7h43M37 1l6 6-6 6" stroke="#CCF200" stroke-width="2" fill="none"/></svg>'

def topo(n, rot):
    return f'<div class="moldura"></div><div class="topo"><div class="num">{n:02d}</div><div class="fio"></div><div class="rot">{rot}</div></div>'
def rodape(n, logo=LOGO):
    return f'<div class="rodape"><img src="{logo}"><div class="pag">{n} / {N} {SETA}</div></div>'
def lista(itens, top, pad=24):
    return (f'<div class="lista" style="top:{top}px">' +
            "".join(f'<div class="item" style="padding:{pad}px 0"><div class="ic">{icone(i)}</div><div class="txt">{t}</div></div>' for i, t in itens) +
            '</div>')

S = {}
S[1] = f'''<img class="foto" src="fotos/capa_agachamento2.jpg" style="object-position:50% 80%;transform:scale(1.15);transform-origin:58% 52%">
<div class="baixo" style="background:linear-gradient(180deg,rgba(8,9,8,.55) 0%,rgba(8,9,8,0) 16%),linear-gradient(180deg,rgba(8,9,8,0) 56%,rgba(8,9,8,.6) 68%,rgba(8,9,8,.88) 80%,rgba(8,9,8,.93) 100%)"></div>
<img class="logo-capa" src="{LOGO}">
<div class="bloco-foto" style="top:1000px"><div class="rot">// TREINO FUNCIONAL</div>
<div class="tfoto" style="font-size:88px">Por que treinar com <em>peso livre?</em></div><div class="traco"></div></div>'''
S[2] = topo(2, "ALÉM DAS MÁQUINAS") + '''<div class="tit" style="font-size:84px">Nem todo treino precisa de <em>máquina</em><div class="traco"></div></div>
<div class="nota" style="top:560px;font-size:38px">Na DoctorFit, além das máquinas, a gente usa muito o <b>peso livre</b> e o <b>treinamento funcional</b>.</div>
<div class="destaque" style="top:880px"><div class="dpre">E isso não é por acaso:</div><div class="dtit">tem um motivo <em>científico.</em></div></div>''' + rodape(2)
S[3] = topo(3, "A DIFERENÇA") + '''<div class="tit">Máquina <span class="x">x</span> <em>peso livre</em><div class="traco"></div></div>
<div class="vs">
 <div class="lado neg"><div class="selo">MÁQUINA</div><div class="ltit">Guia o <b>movimento.</b></div><div class="ltx">O aparelho dá a estabilidade e você foca no músculo.</div></div>
 <div class="lado pos"><div class="selo">PESO LIVRE</div><div class="ltit">O seu corpo <b>trabalha.</b></div><div class="ltx">Ele estabiliza, controla e se move de verdade.</div></div>
</div>
<div class="nota" style="top:1010px;font-size:30px">Os dois se <b>completam</b>: o peso livre soma o que a máquina não trabalha.</div>''' + rodape(3)
S[4] = topo(4, "TREINO FUNCIONAL") + '''<div class="tit">Seu corpo aprende a se mover de forma <em>inteligente</em><div class="traco"></div></div>
<div class="aspas">“</div><div class="nota citacao">No nosso <b>treinamento funcional</b> e com <b>peso livre</b>, o corpo trabalha <b>como um todo</b>, do jeito que você se move no dia a dia.</div>''' + rodape(4)
cards = [("peso", "Força"), ("equilibrio", "Equilíbrio"), ("core", "Core"), ("mao", "Coordenação motora")]
S[5] = topo(5, "TUDO JUNTO") + '''<div class="tit">Tudo ao <em>mesmo tempo</em><div class="traco"></div></div>
<div class="nota" style="top:420px">Em cada exercício você trabalha:</div>
<div class="grade" style="top:520px">''' + "".join(f'<div class="card alto"><div class="cn">0{k + 1}</div>{icone(i)}<span>{t}</span></div>' for k, (i, t) in enumerate(cards)) + '</div>' + rodape(5)
S[6] = topo(6, "EFICIÊNCIA") + '''<div class="tit">Muito mais <em>eficiente</em><div class="traco"></div></div>
<div class="numero"><span class="n45">45</span><span class="min">MIN</span></div>
<div class="nota" style="top:900px">Um treino que <b>queima mais calorias</b> em 45 minutos e prepara o seu corpo para a <b>vida real</b>.</div>''' + rodape(6)
S[7] = f'''<img class="foto" src="fotos/final_maquina.jpg" style="object-position:50% 45%">
<div class="baixo" style="background:linear-gradient(180deg,rgba(8,9,8,.4) 0%,rgba(8,9,8,0) 14%),linear-gradient(180deg,rgba(8,9,8,0) 46%,rgba(8,9,8,.6) 60%,rgba(8,9,8,.9) 76%,rgba(8,9,8,.95) 100%)"></div>
<img class="logo-capa" src="{LOGO}">
<div class="bloco-foto" style="top:800px"><div class="tfoto">Quer entender <em>na prática?</em></div><div class="traco"></div>
<div class="sfoto" style="margin-top:22px">Comenta <span class="livre">LIVRE</span> que a gente te convida para uma aula experimental.</div></div>
<div class="botao">AGENDE SUA AULA EXPERIMENTAL! ›</div>'''

CLASSE = {1: "foto-s", 2: "claro", 3: "claro", 4: "claro", 5: "claro", 6: "claro", 7: "foto-s"}  # v2: fundo claro e mais limpo (pedido da cliente)
GRAO = ("url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence "
        "type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")")
CSS = """
@import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Playfair+Display:ital,wght@1,500;1,700&family=Poppins:wght@400;500;600;700&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;overflow:hidden;background:#0c0c0c}
:root{--lima:#CCF200;--preto:#0c0c0c;--branco:#F8F8F8}
.s{position:absolute;inset:0;display:none;overflow:hidden;font-family:Poppins,sans-serif;color:var(--branco)}
.s.on{display:block}
.escuro{background:radial-gradient(120% 80% at 85% 0%,#262c1c 0%,#151713 40%,#070807 100%)}
.claro{background:linear-gradient(180deg,#f6f6f1,#ecece4);color:var(--preto)}
.escuro::after,.claro::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:.10;mix-blend-mode:overlay;background-image:""" + GRAO + """}
.moldura{position:absolute;inset:44px;border:1.5px solid rgba(204,242,0,.35);pointer-events:none}
.claro .moldura{border-color:rgba(12,12,12,.16)}
.topo{position:absolute;left:96px;right:96px;top:104px;display:flex;align-items:center;gap:26px}
.num{font-family:'Playfair Display',serif;font-style:italic;font-weight:700;font-size:78px;line-height:1;color:var(--lima)}
.claro .num{color:var(--preto)}
.fio{flex:1;height:1.5px;background:linear-gradient(90deg,var(--lima),rgba(204,242,0,0))}
.claro .fio{background:linear-gradient(90deg,var(--preto),rgba(12,12,12,0))}
.rot{font-weight:600;font-size:21px;letter-spacing:.28em;color:var(--lima)}
.claro .rot{color:#4f6000}
.tit{position:absolute;left:96px;right:96px;top:228px;font-family:Oswald,sans-serif;font-weight:700;text-transform:uppercase;font-size:70px;line-height:1.06}
.tit em,.tfoto em,.dtit em{font-family:'Playfair Display',serif;font-style:italic;font-weight:700;text-transform:none;color:var(--lima)}
.claro .tit em{color:var(--preto);background:linear-gradient(180deg,transparent 62%,var(--lima) 62%);padding:0 4px}
.traco{width:90px;height:6px;background:var(--lima);margin-top:28px;border-radius:3px}
.claro .traco{background:var(--preto)}
.nota{position:absolute;left:96px;right:96px;font-size:33px;line-height:1.38;color:rgba(248,248,248,.86)}
.nota b{color:var(--lima);font-weight:600}
.lista{position:absolute;left:96px;right:96px;display:flex;flex-direction:column}
.item{display:flex;align-items:center;gap:30px;border-bottom:1px solid rgba(204,242,0,.2)}
.item:last-child{border-bottom:none}
.claro .item{border-bottom-color:rgba(12,12,12,.12)}
.ic{flex:none;width:66px;height:66px;border-radius:50%;display:grid;place-items:center;border:1.5px solid var(--lima)}
.ic svg{width:32px;height:32px;stroke:var(--lima);fill:none;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}
.claro .ic{background:var(--preto);border-color:var(--preto)}
.txt{font-size:38px;font-weight:500;line-height:1.2}
.destaque{position:absolute;left:96px;right:96px;border-left:4px solid var(--lima);padding:6px 0 6px 32px}
.dpre{font-size:28px;color:rgba(248,248,248,.7)}
.dtit{font-family:Oswald,sans-serif;font-weight:700;text-transform:uppercase;font-size:56px;line-height:1.1;margin-top:6px}
.grade{position:absolute;left:96px;right:96px;top:560px;display:grid;grid-template-columns:1fr 1fr;gap:22px}
.card{height:168px;border:1.5px solid rgba(204,242,0,.5);background:linear-gradient(160deg,rgba(204,242,0,.12),rgba(204,242,0,.03));border-radius:20px;
  padding:26px 28px;display:flex;flex-direction:column;justify-content:space-between}
.card svg{width:44px;height:44px;stroke:var(--lima);fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.card span{font-size:31px;font-weight:600;line-height:1.15}
.card.largo{position:absolute;left:96px;right:96px;height:120px;flex-direction:row;align-items:center;justify-content:flex-start;gap:26px}
.rodape{position:absolute;left:96px;right:96px;bottom:92px;display:flex;align-items:center;justify-content:space-between}
.rodape img{height:46px}
.claro .rodape img{filter:brightness(0)}
.pag{font-weight:500;font-size:20px;letter-spacing:.2em;color:rgba(248,248,248,.55);display:flex;align-items:center;gap:16px}
.claro .pag{color:rgba(12,12,12,.55)}
.claro .pag path{stroke:#0c0c0c}
.pag svg{width:46px;height:14px}
.foto{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.vinheta{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,9,8,.35) 0%,rgba(8,9,8,0) 14%),
  linear-gradient(90deg,rgba(8,9,8,.3) 0%,rgba(8,9,8,0) 16%,rgba(8,9,8,0) 84%,rgba(8,9,8,.3) 100%)}
.baixo{position:absolute;inset:0}
.veu-lado{position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,9,8,.7) 0%,rgba(8,9,8,.45) 50%,rgba(8,9,8,0) 80%)}
.veu{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,9,8,.72) 0%,rgba(8,9,8,.45) 40%,rgba(8,9,8,.55) 70%,rgba(8,9,8,.85) 100%)}
.logo-capa{position:absolute;left:84px;top:80px;height:52px}
.bloco-foto{position:absolute;left:84px;right:84px}
.bloco-foto .rot{margin-bottom:18px}
.tfoto{font-family:Oswald,sans-serif;font-weight:700;text-transform:uppercase;font-size:78px;line-height:1.04}
.tfoto em{font-size:1.04em}
.sfoto{font-size:31px;line-height:1.35;color:rgba(248,248,248,.9);margin-top:4px}
.botao{position:absolute;left:84px;right:84px;bottom:84px;text-align:center;background:var(--lima);color:var(--preto);font-family:Oswald,sans-serif;font-weight:700;
  font-size:44px;padding:18px 0 20px;border-radius:14px}

.topo-escuro{position:absolute;left:0;right:0;top:0;height:260px;background:linear-gradient(180deg,rgba(8,9,8,.6),rgba(8,9,8,0))}
.rodape-capa{display:flex;align-items:center;gap:22px;margin-top:34px;font-weight:600;font-size:22px;letter-spacing:.26em;color:rgba(248,248,248,.85)}
.rodape-capa i{flex:1;height:1px;background:rgba(204,242,0,.55)}
.tit .x{font-family:'Playfair Display',serif;font-style:italic;font-weight:500;text-transform:none;color:rgba(248,248,248,.5);font-size:.8em}
.vs{position:absolute;left:96px;right:96px;top:470px;display:grid;grid-template-columns:1fr 1fr;gap:24px}
.lado{border-radius:22px;padding:38px 32px;height:470px;display:flex;flex-direction:column;gap:26px}
.lado.neg{border:1.5px solid rgba(248,248,248,.3);background:linear-gradient(160deg,rgba(248,248,248,.08),rgba(248,248,248,.02))}
.lado.pos{border:1.5px solid var(--lima);background:linear-gradient(160deg,rgba(204,242,0,.18),rgba(204,242,0,.04))}
.selo{align-self:flex-start;font-family:Oswald,sans-serif;font-weight:700;font-size:28px;letter-spacing:.12em;padding:8px 18px 9px;border-radius:8px}
.neg .selo{background:#F8F8F8;color:var(--preto)}.pos .selo{background:var(--lima);color:var(--preto)}
.ltit{font-family:Oswald,sans-serif;font-weight:700;text-transform:uppercase;font-size:54px;line-height:1.05}
.neg .ltit b{color:#F8F8F8}.pos .ltit b{color:var(--lima)}
.ltx{font-size:30px;line-height:1.36;color:rgba(248,248,248,.8);margin-top:auto}
.claro .nota{color:#1a1a1a}.claro .nota b{color:var(--preto);background:linear-gradient(180deg,transparent 60%,var(--lima) 60%)}
.aspas{position:absolute;left:84px;top:560px;font-family:'Playfair Display',serif;font-style:italic;font-weight:700;font-size:260px;line-height:1;color:var(--lima);-webkit-text-stroke:2px var(--preto)}
.citacao{top:740px;font-size:44px;line-height:1.36;font-weight:500;padding-left:6px}
.card.alto{height:250px;position:relative}
.card .cn{position:absolute;right:26px;top:22px;font-family:'Playfair Display',serif;font-style:italic;font-weight:700;font-size:34px;color:rgba(204,242,0,.6)}
.card.alto svg{width:56px;height:56px}.card.alto span{font-size:38px}
.numero{position:absolute;left:96px;top:420px;display:flex;align-items:flex-end;gap:20px}
.n45{font-family:Oswald,sans-serif;font-weight:700;font-size:420px;line-height:.82;color:var(--lima)}
.min{font-family:'Playfair Display',serif;font-style:italic;font-weight:700;font-size:90px;line-height:1;margin-bottom:12px}
.livre{display:inline-block;background:var(--lima);color:var(--preto);font-family:Oswald,sans-serif;font-weight:700;padding:0 14px 2px;border-radius:8px;letter-spacing:.06em}

/* versão clara e limpa: sem moldura, sem fio, sem granulado; destaques em marca-texto limão */
.claro{background:#f7f7f2}
.claro::after{display:none}
.claro .fio{display:none}
.claro .moldura{display:block;inset:40px;border:2.5px solid var(--preto)}  /* linhas pretas em volta (pedido da cliente: estava muito branco) */
.claro .topo{justify-content:space-between}
.claro .nota{color:#2a2a2a}
.claro .dpre{color:#6a6a6a}
.claro .dtit{color:var(--preto)}
.claro .destaque{border-left-color:var(--lima)}
.claro .dtit em,.claro .tit em{color:var(--preto);background:linear-gradient(180deg,transparent 60%,var(--lima) 60%);padding:0 6px}
.claro .lado{background:#fff;border:1.5px solid rgba(12,12,12,.1)}
.claro .lado.pos{border:2px solid var(--lima);box-shadow:0 10px 30px rgba(140,170,0,.18)}
.claro .neg .selo{background:#e6e6e0;color:var(--preto)}
.claro .ltit{color:var(--preto)}
.claro .neg .ltit b{color:#8a8a8a}
.claro .pos .ltit b{color:var(--preto);background:linear-gradient(180deg,transparent 60%,var(--lima) 60%)}
.claro .ltx{color:#555}
.claro .tit .x{color:#9a9a9a}
.claro .card{background:#fff;border:1.5px solid rgba(12,12,12,.1)}
.claro .card svg{stroke:var(--preto)}
.claro .card span{color:var(--preto)}
.claro .card .cn{color:#7d9400}
.claro .n45{color:var(--preto);background:linear-gradient(180deg,transparent 70%,var(--lima) 70%);padding:0 10px}
.claro .min{color:var(--preto)}
.claro .aspas{-webkit-text-stroke:0;color:var(--lima)}
.palavra{position:absolute;left:96px;top:740px;display:flex;align-items:center;gap:30px;background:var(--lima);color:var(--preto);
  font-family:Oswald,sans-serif;font-weight:700;font-size:150px;line-height:1;padding:26px 54px 34px 44px;border-radius:24px;letter-spacing:.04em}
.palavra svg{width:96px;height:96px;fill:none;stroke:var(--preto);stroke-width:2.2;stroke-linejoin:round}
.botao.escuro-btn{left:96px;right:96px;bottom:auto;top:1040px;background:var(--preto);color:var(--lima)}
"""
secoes = "\n".join(f'<section class="s {CLASSE.get(i, "escuro")}" id="s{i}">{S[i]}</section>' for i in range(1, N + 1))
(AQUI / "carrossel.html").write_text(f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head><body>
{secoes}
<script>document.getElementById("s" + (new URLSearchParams(location.search).get("s") || "1")).classList.add("on");</script>
</body></html>""")
print(N, "slides")
