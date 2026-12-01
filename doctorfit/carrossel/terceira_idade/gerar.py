"""Carrossel DoctorFit: treino na terceira idade, no mesmo estilo editorial do carrossel aprovado da PH
(moldura fina, numeral grande em itálico + fio + rótulo, título elegante, lista com ícones e linhas finas,
rodapé com logo e "2 / 8"), nas cores da DoctorFit (preto, verde-limão, branco).
Fotos só na capa e nos dois últimos slides (fotos dos alunos enviadas pela cliente; nenhuma foto da senhora).
Gera carrossel.html (um slide por ?s=N); render.cjs transforma em PNGs 1080x1350 em final/."""
import html
from pathlib import Path

AQUI = Path(__file__).parent
LOGO = "../../../.claude/skills/doctorfit/assets/logo_transparente.png"
EXT, ESTEIRA = "fotos/capa_aluno.jpg", "fotos/final_esteira.jpg"
N = 8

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
# 1 — capa (foto do aluno, sombra só onde está o texto)
S[1] = f'''<img class="foto" src="{EXT}" style="object-position:50% 34%">
<div class="vinheta"></div><div class="baixo" style="background:linear-gradient(180deg,rgba(8,9,8,0) 52%,rgba(8,9,8,.6) 66%,rgba(8,9,8,.88) 82%,rgba(8,9,8,.92) 100%)"></div>
<img class="logo-capa" src="{LOGO}">
<div class="bloco-foto" style="top:880px"><div class="rot">TERCEIRA IDADE</div>
<div class="tfoto">Treinar na terceira idade é <em>viver melhor.</em></div><div class="traco"></div>
<div class="sfoto">Entenda como o exercício transforma o envelhecimento.</div></div>'''
# 2 — perda muscular
S[2] = topo(2, "PERDA MUSCULAR") + '''<div class="tit">Com os anos, perdemos <em>massa muscular</em><div class="traco"></div></div>
<div class="nota" style="top:500px">Isso reduz a força para as tarefas do dia a dia. O <b>treino de força</b>:</div>''' + \
    lista([("musculo", "Combate essa perda"), ("peso", "Preserva os músculos e a força"), ("alvo", "Mantém a capacidade funcional")], 650, 44) + rodape(2)
# 3 — equilíbrio
S[3] = '<img class="foto" src="fotos/conclusao_senhora.jpg" style="object-position:30% 34%;width:118%;height:118%;left:0;top:-6%"><div class="veu"></div><div class="veu-lado"></div>' + topo(3, "EQUILÍBRIO") + '''<div class="tit">Mais equilíbrio, <em>mais segurança</em><div class="traco"></div></div>
<div class="nota" style="top:450px">O treino trabalha:</div>''' + \
    lista([("equilibrio", "Estabilidade corporal"), ("mao", "Coordenação motora"), ("movimento", "Controle dos movimentos")], 520, 30) + \
    '<div class="destaque" style="top:1000px"><div class="dpre">Resultado:</div><div class="dtit">menos risco de <em>quedas.</em></div></div>' + rodape(3)
# 4 — benefícios (cartões)
cards = [("coracao", "Saúde do coração"), ("pressao", "Pressão controlada"), ("osso", "Ossos mais fortes"), ("gota", "Sensibilidade à insulina")]
S[4] = topo(4, "SAÚDE DO CORPO") + '''<div class="tit">Os benefícios vão muito além dos <em>músculos</em><div class="traco"></div></div>
<div class="grade">''' + "".join(f'<div class="card">{icone(i)}<span>{t}</span></div>' for i, t in cards) + \
    f'</div><div class="card largo" style="top:{560 + 2 * 190 + 22}px">{icone("pulmao")}<span>Capacidade respiratória</span></div>' + rodape(4)
# 5 — autonomia (slide claro)
linhas5 = [("cadeira", "Levantar da cadeira"), ("escada", "Subir escadas"), ("caminhar", "Caminhar"), ("sacola", "Carregar objetos"), ("casa", "Tarefas de casa")]
S[5] = topo(5, "AUTONOMIA") + '''<div class="tit">Fazer <em>sozinho</em> o que faz parte da vida<div class="traco"></div></div>''' + \
    lista(linhas5, 480, 22) + rodape(5, LOGO)
# 6 — saúde mental
S[6] = topo(6, "SAÚDE MENTAL") + '''<div class="tit">Cuidar do corpo é cuidar da <em>mente</em><div class="traco"></div></div>''' + \
    lista([("sorriso", "Melhora do humor"), ("calma", "Menos ansiedade"), ("coracao", "Bem-estar emocional"), ("lua", "Sono de qualidade"), ("sol", "Mais disposição")], 480, 22) + rodape(6)
# 7 — conclusão (foto)
S[7] = topo(7, "CONCLUSÃO") + '''<div class="tit" style="font-size:76px">Envelhecer é natural. Perder a autonomia <em>não precisa ser.</em><div class="traco"></div></div>
<div class="nota" style="top:640px">O treino físico, planejado de acordo com as necessidades e capacidades de cada pessoa, é fundamental para preservar a <b>saúde</b>, a <b>força</b> e a <b>independência</b>.</div>
<div class="destaque" style="top:960px"><div class="dpre">Na DoctorFit, acreditamos que</div><div class="dtit">movimento é <em>qualidade de vida</em> em todas as idades.</div></div>''' + rodape(7)
# 8 — final (foto)
S[8] = f'''<img class="foto" src="{ESTEIRA}" style="object-position:50% 36%">
<div class="vinheta"></div><div class="baixo" style="background:linear-gradient(180deg,rgba(8,9,8,0) 50%,rgba(8,9,8,.6) 64%,rgba(8,9,8,.9) 80%,rgba(8,9,8,.93) 100%)"></div>
<div class="bloco-foto" style="top:900px"><div class="tfoto">Nunca é tarde <em>para começar.</em></div><div class="traco"></div>
<div class="rot" style="margin:6px 0 0">DOCTORFIT · MOVIMENTO PARA A VIDA TODA</div></div>
<div class="botao">AGENDE SUA AULA EXPERIMENTAL!</div>'''

CLASSE = {1: "foto-s", 8: "foto-s", 5: "claro"}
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
#s3 .moldura,#s3 .fio{visibility:hidden}  /* slide da senhora: sem as linhas finas (pedido da cliente) */
#s3 .item{border-bottom:none}
.veu{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,9,8,.72) 0%,rgba(8,9,8,.45) 40%,rgba(8,9,8,.55) 70%,rgba(8,9,8,.85) 100%)}
.logo-capa{position:absolute;left:84px;top:80px;height:52px}
.bloco-foto{position:absolute;left:84px;right:84px}
.bloco-foto .rot{margin-bottom:18px}
.tfoto{font-family:Oswald,sans-serif;font-weight:700;text-transform:uppercase;font-size:78px;line-height:1.04}
.tfoto em{font-size:1.04em}
.sfoto{font-size:31px;line-height:1.35;color:rgba(248,248,248,.9);margin-top:4px}
.botao{position:absolute;left:84px;right:84px;bottom:84px;text-align:center;background:var(--lima);color:var(--preto);font-family:Oswald,sans-serif;font-weight:700;
  font-size:44px;padding:18px 0 20px;border-radius:14px}
"""
secoes = "\n".join(f'<section class="s {CLASSE.get(i, "escuro")}" id="s{i}">{S[i]}</section>' for i in range(1, N + 1))
(AQUI / "carrossel.html").write_text(f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head><body>
{secoes}
<script>document.getElementById("s" + (new URLSearchParams(location.search).get("s") || "1")).classList.add("on");</script>
</body></html>""")
print(N, "slides")
