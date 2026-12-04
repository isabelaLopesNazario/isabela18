"""PHcont vídeo 4 (Reforma: quem paga mais e quem paga menos). Mesma estrutura aprovada no vídeo 3 (ela em tela cheia no começo
e no fim, no cartão no meio com o infográfico em cima), com elementos novos: siglas que se juntam (5 viram 2), balança
(paga mais × paga menos), contador de anos até 2033 e barras ano a ano.
Preferências da cliente aplicadas: palavras entram quando ela fala (letra por letra), sem rótulos pequenos, sombra só junto
com as palavras, sem zoom, trocas de tela sincronizadas e calmas, legenda de 2 a 5 palavras, mais = dourado, menos = vermelho.
Gera index.html (HyperFrames)."""
import json, re
from pathlib import Path

AQUI = Path(__file__).parent
W = json.load(open(AQUI / "assets/transcript.json")); W = W["words"] if isinstance(W, dict) else W

FIM_FALA = 31.67
CARD_INI, CARD_FIM = 4.70, 30.77           # ela no cartão do 2º trecho até o "Fale com a PHcont"
CROP_Y = 270                                # quanto o vídeo sobe dentro do cartão (rosto no alto do cartão)
LOGO_INI, LOGO_DUR = FIM_FALA + 0.6, 4.7    # a chamada final fica um pouco na tela antes da logo
TOTAL = round(LOGO_INI + LOGO_DUR, 2)
CENAS = [0, CARD_INI, 8.10, 17.53, 23.23, 26.50, CARD_FIM, FIM_FALA]

def t(palavra, n=1):
    k = 0
    for w in W:
        if re.sub(r"[^\wç0-9]", "", w["text"].lower()) == palavra:
            k += 1
            if k == n:
                return round(w["start"], 2)
    raise KeyError(palavra)

def idx(palavra, n=1):
    k = 0
    for i, w in enumerate(W):
        if re.sub(r"[^\wç0-9]", "", w["text"].lower()) == palavra:
            k += 1
            if k == n:
                return i
    raise KeyError(palavra)

# ---------------------------------------------------------------- palavras grandes (entram letra por letra na fala)
PALAVRA_A_PALAVRA = []
def letras(txt):
    return "".join(f'<span class="l">{c}</span>' if c != " " else " " for c in txt)
def frase(pid, linhas, cores=None):
    """linhas: listas de (texto na tela, palavra falada, ocorrência). cores: {texto: 'ouro'|'verm'}"""
    cores = cores or {}; html = []; k = 0
    for linha in linhas:
        partes = []
        for pal, fal, oc in linha:
            wid = f"{pid}w{k}"; PALAVRA_A_PALAVRA.append((wid, round(W[idx(fal, oc)]["start"], 2)))
            partes.append(f'<span class="pw {cores.get(pal, "")}" id="{wid}">{letras(pal)}</span>'); k += 1
        html.append(" ".join(partes))
    return "<br>".join(html)

# ---------------------------------------------------------------- legenda calma (2 a 5 palavras)
FRASES = ["Todo mundo fala de reforma,", "mas quase ninguém sabe", "dizer se a empresa", "vai pagar mais ou menos.",
          "Cinco tributos viram dois", "e a conta não sai", "igual para todos.", "Quem presta serviço", "com folha alta",
          "e pouco crédito", "acaba pagando mais.", "Indústria e comércio", "com muita compra", "acabam gerando mais crédito,",
          "pagando um pouco menos.", "A transição já está", "em curso até 2033.", "Quem simula agora", "tem tempo para se preparar.",
          "Agora quem deixar para depois", "vai descobrir o verdadeiro", "impacto no caixa.", "A pergaconte simula",
          "o impacto da reforma", "na sua empresa,", "Ana Ana.", "Fale com a pergaconte."]
CORRIGE = {"pergaconte": "PHcont", "pergaconte.": "PHcont.", "Ana": "ano", "Ana.": "a ano."}
DEST = {"reforma", "mais", "menos", "cinco", "dois", "serviço", "crédito", "indústria", "comércio", "2033", "simula", "agora",
        "depois", "caixa", "phcont", "ano"}
grupos, k = [], 0
for f in FRASES:
    n = len(f.split()); grupos.append(W[k:k + n]); k += n
assert k == len(W), (k, len(W))
legs = []
for gi, g in enumerate(grupos):
    ini = g[0]["start"]
    prox = grupos[gi + 1][0]["start"] if gi + 1 < len(grupos) else FIM_FALA + 0.6
    cena_fim = min([c for c in CENAS if c > ini + 0.05] + [FIM_FALA + 0.6])
    def fmt(w):
        txt = CORRIGE.get(w["text"], w["text"]); txt = re.sub(r"[,;]$", "", txt)
        chave = re.sub(r"[^\wç0-9]", "", txt.lower())
        return f"<b>{txt}</b>" if chave in DEST else txt
    html = " ".join(fmt(w) for w in g)
    legs.append((round(ini, 2), round(min(prox, cena_fim) - ini, 2), html, CARD_INI <= ini < CARD_FIM - 0.8))

# a chamada final fica na tela até a logo entrar
s_, d_, h_, c_ = legs[-1]; legs[-1] = (s_, round(LOGO_INI + 0.6 - s_, 2), h_, c_)

# ---------------------------------------------------------------- cenas
L, CLIPS = [], []
def clip(id_, ini, fim, inner, cls="info", track=3):
    CLIPS.append((id_, ini, fim))
    L.append(f'<div id="{id_}" class="clip {cls}" data-start="{ini:.2f}" data-duration="{fim - ini:.2f}" data-track-index="{track}">{inner}</div>')

# 1 — tela cheia: REFORMA… MAIS OU MENOS?
clip("c1", 0, CARD_INI, '<div class="big b1">' + frase("f1", [[("REFORMA", "reforma", 1)], [("MAIS", "mais", 1), ("OU", "ou", 1), ("MENOS?", "menos", 1)]],
                                                       {"MAIS": "ouro", "MENOS?": "verm"}) + '</div>', "topo")
# 2 — cinco tributos viram dois
siglas = ["ICMS", "ISS", "PIS", "COFINS", "IPI"]
inner = ('<div class="tit">' + frase("f2", [[("5", "cinco", 1), ("TRIBUTOS", "tributos", 1), ("VIRAM", "viram", 1), ("2", "dois", 1)]], {"5": "ouro", "2": "ouro"}) + '</div>'
         + '<div class="siglas">' + "".join(f'<div class="sigla" id="sg{i}">{s}</div>' for i, s in enumerate(siglas)) + '</div>'
         + '<div class="novos"><div class="novo" id="nv0">IBS</div><div class="mais">+</div><div class="novo" id="nv1">CBS</div></div>'
         + '<div class="sub2">' + frase("f2b", [[("NÃO", "não", 1), ("SAI", "sai", 1), ("IGUAL", "igual", 1)]], {"IGUAL": "ouro"}) + '</div>')
clip("c2", CARD_INI, 8.10, inner)
# 3 — balança: serviços pagam mais (dourado), indústria e comércio pagam menos (vermelho)
inner = ('<div class="balanca"><div class="pe"></div><div class="eixo"></div>'
         '<div class="viga" id="viga"><div class="prato p-esq" id="pr0"><div class="pnome">SERVIÇOS</div>'
         '<div class="ptag" id="tg0">FOLHA ALTA</div><div class="ptag" id="tg1">POUCO CRÉDITO</div></div>'
         '<div class="prato p-dir" id="pr1"><div class="pnome">INDÚSTRIA<br>E COMÉRCIO</div><div class="ptag" id="tg2">MAIS CRÉDITO</div></div></div></div>'
         '<div class="selo ouro" id="se0">PAGA MAIS</div><div class="selo verm" id="se1">PAGA MENOS</div>')
clip("c3", 8.10, 17.53, inner)
# 4 — transição até 2033 (contador) + quem simula agora
inner = ('<div class="tit">' + frase("f4", [[("TRANSIÇÃO", "transição", 1), ("ATÉ", "até", 1)]]) + '</div>'
         '<div class="ano" id="ano">2026</div><div class="trilho2"><div class="barra2" id="barra2"></div></div>'
         '<div class="ok" id="ok0"><b>✓</b>' + frase("f4b", [[("SIMULA", "simula", 1), ("AGORA", "agora", 1)]], {"AGORA": "ouro"}) + '</div>')
clip("c4", 17.53, 23.23, inner)
# 5 — quem deixa para depois: impacto no caixa
inner = ('<div class="tit">' + frase("f5", [[("DEIXAR", "deixar", 1), ("PARA", "para", 3), ("DEPOIS", "depois", 1)]], {"DEPOIS": "verm"}) + '</div>'
         '<div class="caixa" id="cx"><div class="seta" id="seta">↓</div><div class="ctxt">' + frase("f5b", [[("IMPACTO", "impacto", 1)], [("NO", "no", 1), ("CAIXA", "caixa", 1)]], {"CAIXA": "verm"}) + '</div></div>')
clip("c5", 23.23, 26.50, inner)
# 6 — a PHcont simula ano a ano (barras)
anos = list(range(2026, 2034))
inner = ('<div class="tit">' + frase("f6", [[("PHCONT", "pergaconte", 1), ("SIMULA", "simula", 2)]], {"PHCONT": "ouro"}) + '</div>'
         '<div class="barras">' + "".join(f'<div class="bc" style="left:{i * 104}px"><div class="bb" id="bb{i}" style="height:{70 + i * 26}px"></div><span id="ba{i}">{a}</span></div>' for i, a in enumerate(anos)) + '</div>')
clip("c6", 26.50, CARD_FIM, inner)
# 7 — final: sem texto grande; a chamada é só a legenda dourada com sombra leve (preferência da cliente)

leg_html = "\n".join(f'<div id="lg{i}" class="clip leg {"leg-final" if i == len(legs) - 1 else ("leg-card" if c else "leg-cheia")}" data-start="{s}" data-duration="{d}" data-track-index="8">{h}</div>'
                     for i, (s, d, h, c) in enumerate(legs))

# ---------------------------------------------------------------- animações
A = []
def a(js): A.append("  " + js)
EN = "power2.out"
# 2: siglas entram no "cinco", juntam-se no centro no "viram" e viram IBS + CBS no "dois"
for i in range(5):
    a(f'tl.fromTo("#sg{i}", {{opacity:0, y:16}}, {{opacity:1, y:0, duration:.5, ease:"{EN}"}}, {t("cinco") - 0.05 + i * 0.08:.2f});')
    a(f'tl.to("#sg{i}", {{x:{(2 - i) * 190}, opacity:0, scale:.6, duration:.6, ease:"power2.in"}}, {t("viram"):.2f});')
a(f'tl.fromTo(".novos", {{opacity:0, scale:.8}}, {{opacity:1, scale:1, duration:.7, ease:"back.out(1.4)"}}, {t("dois") - 0.05:.2f});')
# 3: balança
a(f'tl.fromTo(".balanca", {{opacity:0, y:20}}, {{opacity:1, y:0, duration:.8, ease:"{EN}"}}, {8.15:.2f});')
a(f'tl.fromTo("#pr0", {{opacity:0}}, {{opacity:1, duration:.5}}, {t("serviço") - 0.05:.2f});')
a(f'tl.fromTo("#tg0", {{opacity:0, y:10}}, {{opacity:1, y:0, duration:.5, ease:"{EN}"}}, {t("folha"):.2f});')
a(f'tl.fromTo("#tg1", {{opacity:0, y:10}}, {{opacity:1, y:0, duration:.5, ease:"{EN}"}}, {t("crédito"):.2f});')
a(f'tl.fromTo("#viga", {{rotation:0}}, {{rotation:-9, duration:1.1, ease:"power2.inOut"}}, {t("mais", 2) - 0.2:.2f});')
a(f'tl.fromTo("#se0", {{opacity:0, scale:.85}}, {{opacity:1, scale:1, duration:.6, ease:"{EN}"}}, {t("mais", 2):.2f});')
a(f'tl.fromTo("#pr1", {{opacity:0}}, {{opacity:1, duration:.5}}, {t("indústria") - 0.05:.2f});')
a(f'tl.fromTo("#tg2", {{opacity:0, y:10}}, {{opacity:1, y:0, duration:.5, ease:"{EN}"}}, {t("crédito", 2):.2f});')
a(f'tl.fromTo("#se1", {{opacity:0, scale:.85}}, {{opacity:1, scale:1, duration:.6, ease:"{EN}"}}, {t("menos", 2):.2f});')
# 4: contador de anos e barra até 2033
q = t("até")
a(f'const ano = {{v:2026}}; tl.fromTo(ano, {{v:2026}}, {{v:2033, duration:1.6, ease:"power1.inOut", onUpdate:() => {{ document.getElementById("ano").textContent = Math.round(ano.v); }}}}, {q:.2f});')
a(f'tl.fromTo("#ano", {{opacity:0, scale:.9}}, {{opacity:1, scale:1, duration:.5, ease:"{EN}"}}, {t("transição"):.2f});')
a(f'tl.fromTo("#barra2", {{scaleX:0}}, {{scaleX:1, duration:1.6, ease:"power1.inOut"}}, {q:.2f});')
a(f'tl.fromTo("#ok0", {{opacity:0, y:14}}, {{opacity:1, y:0, duration:.6, ease:"{EN}"}}, {t("simula") - 0.1:.2f});')
# 5: caixa com seta para baixo
a(f'tl.fromTo("#cx", {{opacity:0, y:16}}, {{opacity:1, y:0, duration:.6, ease:"{EN}"}}, {t("impacto") - 0.2:.2f});')
a(f'tl.fromTo("#seta", {{y:-20}}, {{y:12, duration:.9, ease:"power2.in", repeat:1, yoyo:true}}, {t("caixa"):.2f});')
# 6: barras ano a ano, uma de cada vez, subindo até a tela sair
ini6, fim6 = t("simula", 2), CARD_FIM - 0.9
for i in range(8):
    q = ini6 + i * (fim6 - ini6 - 0.6) / 8
    a(f'tl.fromTo("#bb{i}", {{scaleY:0}}, {{scaleY:1, duration:{fim6 - q:.2f}, ease:"sine.out"}}, {q:.2f});')
    a(f'tl.fromTo("#ba{i}", {{opacity:0}}, {{opacity:1, duration:.4}}, {q + 0.1:.2f});')
# palavras grandes
for wid, quando in PALAVRA_A_PALAVRA:
    a(f'tl.fromTo("#{wid} .l", {{opacity:0, y:22, scale:.85}}, {{opacity:1, y:0, scale:1, duration:.5, stagger:.045, ease:"{EN}"}}, {max(0, quando - 0.08):.2f});')
# sombra azul-marinho só com as palavras (tela cheia)
a(f'tl.fromTo("#sombra1", {{opacity:0}}, {{opacity:1, duration:.4}}, {t("reforma") - 0.08:.2f});')
# cartão: a tela cheia encolhe para dentro do cartão e, no fim, cresce de volta
a(f'tl.fromTo("#cardbox", {{x:0, y:0, width:1080, height:1920, borderRadius:0}}, {{x:170, y:800, width:740, height:1040, borderRadius:40, duration:1.0, ease:"power3.inOut"}}, {CARD_INI});')
a(f'tl.fromTo("#cardpos", {{x:0, y:0}}, {{x:-170, y:-{CROP_Y}, duration:1.0, ease:"power3.inOut"}}, {CARD_INI});')
a(f'tl.fromTo("#cardborda", {{opacity:0}}, {{opacity:1, duration:.3}}, {CARD_INI + 0.8:.2f});')
a(f'tl.to("#cardborda", {{opacity:0, duration:.2}}, {CARD_FIM - 0.8:.2f});')
a(f'tl.to("#cardbox", {{x:0, y:0, width:1080, height:1920, borderRadius:0, duration:.8, ease:"power3.inOut"}}, {CARD_FIM - 0.8:.2f});')
a(f'tl.to("#cardpos", {{x:0, y:0, duration:.8, ease:"power3.inOut"}}, {CARD_FIM - 0.8:.2f});')
# saída sincronizada dos textos de cada tela
for cid, ini, fim in CLIPS:
    if cid == "c7":
        continue
    a(f'tl.to("#{cid} > *", {{opacity:0, y:-18, duration:.45, stagger:.03, ease:"power2.in"}}, {fim - 0.45 - (0.8 if fim == CARD_FIM else 0.08):.2f});')
# quem aparece
a('tl.set("#cardbox", {autoAlpha:0}, 0); tl.set("#cheia2", {autoAlpha:0}, 0);')
a(f'tl.set("#cheia1", {{autoAlpha:0}}, {CARD_INI}); tl.set("#cardbox", {{autoAlpha:1}}, {CARD_INI});')
a(f'tl.set("#cardbox", {{autoAlpha:0}}, {CARD_FIM}); tl.set("#cheia2", {{autoAlpha:1}}, {CARD_FIM});')
# legendas
for i, (s, d, h, c) in enumerate(legs):
    ent = max(s, CARD_INI + 0.85) if CARD_INI <= s < CARD_INI + 0.85 else s
    a(f'tl.fromTo("#lg{i}", {{opacity:0, y:6}}, {{opacity:1, y:0, duration:.3, ease:"{EN}"}}, {ent:.2f});')
    if c and s + d > CARD_FIM - 0.8:
        a(f'tl.to("#lg{i}", {{opacity:0, duration:.2}}, {CARD_FIM - 0.8:.2f});')
a(f'tl.fromTo("#logo-final", {{opacity:0}}, {{opacity:1, duration:.6, ease:"sine.inOut"}}, {LOGO_INI});')

CSS = f"""
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:1080px; height:1920px; overflow:hidden; background:#070d1c; }}
#root {{ position:relative; width:1080px; height:1920px; overflow:hidden; font-family:Poppins, sans-serif; color:#F7F5F6; }}
#fundo {{ position:absolute; inset:0; background:
   radial-gradient(520px 360px at 540px 360px, rgba(201,173,110,.16), rgba(201,173,110,0) 70%),
   radial-gradient(circle, rgba(247,245,246,.13) 1.6px, transparent 1.8px) 0 0/34px 34px,
   linear-gradient(180deg, #0d1a36 0%, #070d1c 100%); }}
.cheia {{ position:absolute; inset:0; overflow:hidden; z-index:2; }}
.cheia video {{ position:absolute; left:0; top:0; width:1080px; height:1920px; object-fit:cover; }}
.sombra {{ position:absolute; left:0; right:0; top:0; height:760px; opacity:0;
   background:linear-gradient(180deg, rgba(7,13,28,.78) 0%, rgba(7,13,28,.45) 45%, rgba(7,13,28,0) 100%); }}
#cardborda {{ position:absolute; left:170px; top:800px; width:740px; height:1040px; border-radius:40px; z-index:3; opacity:0; pointer-events:none;
   border:2px solid rgba(201,173,110,.45); box-shadow:0 30px 80px rgba(0,0,0,.55); }}
#cardbox {{ position:absolute; left:0; top:0; width:1080px; height:1920px; overflow:hidden; z-index:2; }}
#cardpos {{ position:absolute; left:0; top:0; width:1080px; height:1920px; }}
#cardpos video {{ position:absolute; left:0; top:0; width:1080px; height:1920px; object-fit:cover; }}
.topo, .info {{ position:absolute; inset:0; z-index:5; }}
.pw {{ display:inline-block; }} .l {{ display:inline-block; }} .pw.ouro {{ color:#C9AD6E; }} .pw.verm {{ color:#E0606E; }}
.big {{ position:absolute; left:0; right:0; text-align:center; font-family:Oswald, sans-serif; font-weight:700; line-height:1.06; }}
.big.b1 {{ top:150px; font-size:140px; }} .big.b7 {{ top:160px; font-size:130px; }}
.tit {{ position:absolute; left:40px; right:40px; top:150px; text-align:center; font-family:Oswald, sans-serif; font-weight:700; font-size:86px; line-height:1.05; }}
/* 5 viram 2 */
.siglas {{ position:absolute; left:40px; right:40px; top:310px; display:flex; justify-content:center; gap:16px; }}
.sigla {{ font-family:Oswald, sans-serif; font-weight:700; font-size:44px; padding:12px 20px; border-radius:14px; border:2px solid rgba(201,173,110,.45); background:rgba(13,23,48,.92); }}
.novos {{ position:absolute; left:0; right:0; top:300px; display:flex; justify-content:center; align-items:center; gap:26px; opacity:0; }}
.novo {{ font-family:Oswald, sans-serif; font-weight:700; font-size:92px; padding:8px 40px 14px; border-radius:20px; background:#C9AD6E; color:#0B1426;
   box-shadow:0 0 40px rgba(201,173,110,.4); }}
.novos .mais {{ font-family:Oswald, sans-serif; font-weight:700; font-size:80px; color:#C9AD6E; }}
.sub2 {{ position:absolute; left:0; right:0; top:500px; text-align:center; font-family:Oswald, sans-serif; font-weight:700; font-size:70px; }}
/* balança */
.balanca {{ position:absolute; left:0; right:0; top:120px; height:520px; }}
.pe {{ position:absolute; left:528px; top:150px; width:24px; height:330px; background:linear-gradient(180deg,#C9AD6E,#8f7a4a); border-radius:6px; }}
.eixo {{ position:absolute; left:510px; top:128px; width:60px; height:60px; border-radius:50%; background:#C9AD6E; box-shadow:0 0 30px rgba(201,173,110,.5); }}
.viga {{ position:absolute; left:110px; top:148px; width:860px; height:20px; background:#C9AD6E; border-radius:10px; transform-origin:50% 50%; }}
.prato {{ position:absolute; top:30px; width:330px; min-height:200px; padding:18px 18px 20px; border-radius:22px; text-align:center;
   background:rgba(13,23,48,.94); border:2px solid rgba(201,173,110,.5); }}
.p-esq {{ left:-20px; }} .p-dir {{ right:-20px; }}
.pnome {{ font-family:Oswald, sans-serif; font-weight:700; font-size:44px; line-height:1.02; }}
.ptag {{ display:inline-block; margin-top:10px; font-weight:700; font-size:24px; letter-spacing:.06em; padding:6px 14px; border-radius:30px; background:rgba(247,245,246,.1); }}
.selo {{ position:absolute; top:560px; width:330px; text-align:center; font-family:Oswald, sans-serif; font-weight:700; font-size:50px; padding:6px 0 10px; border-radius:14px; }}
#se0 {{ left:90px; }} #se1 {{ right:90px; }}
.selo.ouro {{ background:#C9AD6E; color:#0B1426; }} .selo.verm {{ background:#C2414F; color:#fff; }}
/* contador */
.ano {{ position:absolute; left:0; right:0; top:255px; text-align:center; font-family:Oswald, sans-serif; font-weight:700; font-size:200px; line-height:1; color:#C9AD6E;
   text-shadow:0 0 40px rgba(201,173,110,.35); }}
.trilho2 {{ position:absolute; left:160px; right:160px; top:485px; height:12px; border-radius:6px; background:rgba(247,245,246,.12); }}
.barra2 {{ position:absolute; inset:0; border-radius:6px; background:linear-gradient(90deg,#BBA372,#E2C98C); transform-origin:left center; }}
.ok {{ position:absolute; left:0; right:0; top:540px; text-align:center; font-family:Oswald, sans-serif; font-weight:700; font-size:66px; }}
.ok b {{ display:inline-grid; place-items:center; width:70px; height:70px; border-radius:18px; background:#C9AD6E; color:#0B1426; font-size:46px; margin-right:18px; vertical-align:6px; }}
/* impacto no caixa */
.caixa {{ position:absolute; left:150px; right:150px; top:300px; height:330px; border-radius:26px; border:2px solid rgba(194,65,79,.6);
   background:linear-gradient(160deg,rgba(194,65,79,.22),rgba(13,23,48,.9)); display:flex; align-items:center; justify-content:center; gap:30px; }}
.seta {{ font-family:Oswald, sans-serif; font-weight:700; font-size:150px; color:#E0606E; line-height:1; }}
.ctxt {{ font-family:Oswald, sans-serif; font-weight:700; font-size:84px; line-height:1.02; text-align:left; }}
/* barras ano a ano */
.barras {{ position:absolute; left:130px; width:830px; top:300px; height:300px; }}
.bc {{ position:absolute; bottom:0; width:82px; height:300px; }}
.bb {{ position:absolute; left:0; right:0; bottom:0; border-radius:12px 12px 4px 4px; transform-origin:bottom center;
   background:linear-gradient(180deg,#E2C98C,#BBA372); box-shadow:0 0 22px rgba(201,173,110,.3); }}
.bc span {{ position:absolute; left:-12px; right:-12px; top:312px; text-align:center; font-weight:700; font-size:27px; color:#C9AD6E; }}
/* legenda */
.leg {{ position:absolute; left:0; right:0; text-align:center; font-weight:700; font-size:54px; color:#fff; z-index:8; text-shadow:0 3px 14px rgba(0,0,0,.6); }}
.leg b {{ color:#C9AD6E; font-weight:700; }}
.leg-card {{ top:700px; }} .leg-cheia {{ top:1530px; }}
.leg-final {{ top:1500px; color:#C9AD6E; font-size:62px; }} .leg-final b {{ color:#C9AD6E; }}
.leg-final::before {{ content:""; position:absolute; left:50%; top:50%; width:820px; height:220px; transform:translate(-50%,-50%); z-index:-1;
   background:radial-gradient(closest-side, rgba(7,13,28,.55), rgba(7,13,28,0)); }}
#logo-final {{ position:absolute; inset:0; width:1080px; height:1920px; object-fit:cover; z-index:20; opacity:0; }}
"""
html = f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&family=Poppins:wght@500;600;700&display=swap" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>{CSS}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920">
  <audio id="voz" class="clip" src="assets/fala.mp4" data-start="0" data-duration="{FIM_FALA}" data-track-index="5" data-volume="1"></audio>
  <div id="fundo"></div>
  <div id="cheia1" class="cheia"><video id="v1" class="clip" src="assets/fala.mp4" data-start="0" data-duration="{CARD_INI}" data-media-start="0" data-track-index="1" muted playsinline></video><div class="sombra" id="sombra1"></div></div>
  <div id="cardbox"><div id="cardpos"><video id="v2" class="clip" src="assets/fala.mp4" data-start="{CARD_INI}" data-duration="{CARD_FIM - CARD_INI:.2f}" data-media-start="{CARD_INI}" data-track-index="1" muted playsinline></video></div></div>
  <div id="cardborda"></div>
  <div id="cheia2" class="cheia"><video id="v3" class="clip" src="assets/fala.mp4" data-start="{CARD_FIM}" data-duration="{FIM_FALA - CARD_FIM:.2f}" data-media-start="{CARD_FIM}" data-track-index="1" muted playsinline></video><div class="sombra" id="sombra2"></div></div>
  <video id="congela" class="clip" src="assets/ultimo_quadro.mp4" data-start="{FIM_FALA:.2f}" data-duration="{LOGO_INI + 0.6 - FIM_FALA:.2f}" data-track-index="4" muted playsinline style="position:absolute;inset:0;width:1080px;height:1920px;object-fit:cover;z-index:2"></video>
  {chr(10).join("  " + x for x in L)}
{leg_html}
  <video id="logo-final" class="clip" src="assets/logo_final_lento.mp4" data-start="{LOGO_INI}" data-duration="{LOGO_DUR}" data-track-index="6" muted playsinline></video>
</div>
<script>
  window.__timelines = window.__timelines || {{}};
  const tl = gsap.timeline({{ paused: true }});
{chr(10).join(A)}
  tl.set({{}}, {{}}, {TOTAL});
  window.__timelines["main"] = tl;
</script></body></html>"""
(AQUI / "index.html").write_text(html)
print("legendas:", len(legs), "| duração", TOTAL)
for s, d, h, c in legs:
    print(f"{s:6.2f} {d:4.2f} {'C' if c else 'T'} {re.sub('<[^>]+>', '', h)}")
