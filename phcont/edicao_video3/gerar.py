"""PHcont vídeo 3 (Reforma Tributária), estilo H: infográfico em cima + ela num cartão; tela cheia nos momentos de impacto.
Gera index.html (HyperFrames). Tempos na fala já sem pausas (assets/fala.mp4)."""
import json, re
from pathlib import Path

AQUI = Path(__file__).parent
W = json.load(open(AQUI / "assets/transcript.json"))
W = W["words"] if isinstance(W, dict) else W
CORRIGE = {"SMS,": "ICMS,"}
for w in W:
    w["text"] = CORRIGE.get(w["text"], w["text"])

FIM_FALA = 27.30
CORTES = [3.62, 5.89, 10.34, 13.10, 13.88, 23.01, 26.17]           # emendas da fala (troca de layout ou "soco" leve)
CARD_INI, CARD_FIM = 5.89, 24.20                                    # trecho com ela no cartão
LOGO_INI, LOGO_DUR = FIM_FALA - 0.3, 4.7
TOTAL = round(LOGO_INI + LOGO_DUR, 2)
DEST = {"icms", "iss", "pis", "cofins", "acabar", "empresa", "lugar", "ibs", "cbs", "preço", "margem", "crédito", "mais",
        "menos", "ano", "etapa", "plano", "concorrente", "entender", "estudando", "primeiro", "dia", "whatsapp"}
CENAS = [0, 3.62, 5.89, 11.20, 14.22, 18.90, 24.20, 26.17, FIM_FALA]

def t(palavra, n=1):
    """instante em que a n-ésima ocorrência da palavra começa"""
    k = 0
    for w in W:
        if re.sub(r"[^\wç]", "", w["text"].lower()) == palavra:
            k += 1
            if k == n:
                return round(w["start"], 2)
    raise KeyError(palavra)

def idx(palavra, n=1):
    k = 0
    for i, w in enumerate(W):
        if re.sub(r"[^\wç]", "", w["text"].lower()) == palavra:
            k += 1
            if k == n:
                return i
    raise KeyError(palavra)

PALAVRA_A_PALAVRA = []   # (id, instante) de cada palavra grande que entra junto com a fala
def letras(txt):
    return "".join(f'<span class="l">{c}</span>' if c != " " else " " for c in txt)
def frase(pid, linhas, primeira=None, n=1, ouro=(), riscar=()):
    """linhas: listas de palavras escritas na tela. Cada palavra entra (letra por letra) no instante em que é falada:
    seguidas a partir de `primeira`, ou indicadas uma a uma como (texto, palavra_falada, ocorrência)."""
    i0 = idx(primeira, n) if primeira else None; html = []; k = 0
    for linha in linhas:
        partes = []
        for item in linha:
            if isinstance(item, tuple):
                pal, fal, oc = item; quando = round(W[idx(fal, oc)]["start"], 2)
            else:
                pal = item; quando = round(W[i0 + k]["start"], 2)
            wid = f"{pid}w{k}"
            PALAVRA_A_PALAVRA.append((wid, quando))
            cls = "pw ouro" if pal in ouro else "pw"
            extra = '<i class="risco"></i>' if pal in riscar else ""
            partes.append(f'<span class="{cls}" id="{wid}">{letras(pal)}{extra}</span>'); k += 1
        html.append(" ".join(partes))
    return "<br>".join(html)

# ---------------------------------------------------------------- legenda (1–3 palavras, minúsculas como falado)
# grupos escolhidos à mão (até 3 palavras, quebrando onde a frase respira e nas trocas de cena)
FRASES = ["ICMS", "ISS", "PIS e COFINS", "vão acabar", "A sua empresa", "está pronta", "para o que", "vem no lugar?",
          "O IBS e", "o CBS", "mudam preço", "margem", "e crédito", "Tem gente", "que vai", "pagar mais", "e tem gente",
          "que vai", "pagar menos", "Essa mudança", "dura um ano", "com regras", "diferentes", "a cada etapa", "Imagina",
          "atravessar", "essa mudança", "com um plano", "na mão", "Enquanto", "o concorrente", "ainda está",
          "tentando entender", "Fale com quem", "está estudando", "a mudança", "desde o", "primeiro dia", "Chame a gente", "no WhatsApp"]
grupos, k = [], 0
for f in FRASES:
    n = len(f.split()); grupos.append(W[k:k + n]); k += n
assert k == len(W), (k, len(W))
legs = []
for gi, g in enumerate(grupos):
    ini = g[0]["start"]
    fim = grupos[gi + 1][0]["start"] if gi + 1 < len(grupos) else FIM_FALA
    def fmt(w):
        txt = re.sub(r"[,.;]$", "", w["text"])
        chave = re.sub(r"[^\wç]", "", txt.lower())
        return f"<b>{txt}</b>" if chave in DEST else txt
    html = " ".join(fmt(w) for w in g)
    html = html[0].upper() + html[1:] if gi == 0 else html
    cartao = CARD_INI <= ini < CARD_FIM - 0.8
    legs.append((round(ini, 2), round(min(fim, CENAS[[c for c in range(len(CENAS)) if CENAS[c] <= ini][-1] + 1]) - ini, 2), html, cartao))

# ---------------------------------------------------------------- HTML
L = []
CLIPS = []
def clip(id_, ini, dur, inner, cls="", track=3):
    CLIPS.append((id_, ini, ini + dur))
    L.append(f'<div id="{id_}" class="clip {cls}" data-start="{ini}" data-duration="{round(dur, 2)}" data-track-index="{track}">{inner}</div>')

# Cena 1 (tela cheia): só as siglas, cada uma quando é falada, riscadas em "acabar"
trib = ["ICMS", "ISS", "PIS", "COFINS"]
inner = '<div class="big b1">' + frase("f1", [[("ICMS", "icms", 1), ("ISS", "iss", 1)], [("PIS", "pis", 1), ("COFINS", "cofins", 1)]],
                                       ouro=set(trib), riscar=set(trib)) + '</div>'

clip("c1", 0, 4.25, inner, "topo")   # as siglas riscadas ficam na tela até "está" (mais tempo para ler)
# Cena 2: pergunta curta
clip("c2", 4.10, 5.89 - 4.10, '<div class="big b2">' + frase("f2", [[("ESTÁ", "está", 1), ("PRONTA?", "pronta", 1)]],
                                                             ouro={"EMPRESA", "PRONTA?"}) + '</div>', "topo")
# Cena 3 (cartão): IBS + CBS no alto; no círculo, "MUDAM"; setas apontando o que muda
inner = ('<div class="tit">' + frase("f3", [[("IBS", "ibs", 1), ("+", "e", 2), ("CBS", "cbs", 1)]], ouro={"IBS", "CBS"}) + '</div>'
         + '<svg class="ligas" viewBox="0 0 1080 700">'
         + '<path id="lg0" d="M440 410 L 318 410"/><path id="lg1" d="M540 510 L 540 560"/><path id="lg2" d="M640 410 L 762 410"/>'
         + '<polygon id="pt0" points="300,410 324,396 324,424"/><polygon id="pt1" points="540,578 526,554 554,554"/><polygon id="pt2" points="780,410 756,396 756,424"/></svg>'
         + '<div class="nucleo" id="nuc"><div class="raios"></div><span>' + frase("f3m", [[("MUDAM", "mudam", 1)]]) + '</span></div>'
         + '<div class="no" id="no0" style="left:50px;top:375px">' + frase("f3a", [[("PREÇO", "preço", 1)]]) + '</div>'
         + '<div class="no" id="no1" style="left:420px;top:582px">' + frase("f3b", [[("MARGEM", "margem", 1)]]) + '</div>'
         + '<div class="no" id="no2" style="left:790px;top:375px">' + frase("f3c", [[("CRÉDITO", "crédito", 1)]]) + '</div>')
clip("c3", 5.89, 11.20 - 5.89, inner, "info")
# Cena 4: paga mais (dourado) x paga menos (vermelho, negativo)
inner = ('<div class="linha pos" id="pm0"><b class="sinal">↑</b><strong>' + frase("f4a", [[("PAGA", "pagar", 1), ("MAIS", "mais", 1)]]) + '</strong></div>'
         + '<div class="linha neg" id="pm1"><b class="sinal">↓</b><strong>' + frase("f4b", [[("PAGA", "pagar", 2), ("MENOS", "menos", 1)]]) + '</strong></div>')
clip("c4", 11.20, 14.22 - 11.20, inner, "info")
# Cena 5: dura 1 ano + linha do tempo com as etapas entrando na fala
inner = ('<div class="tit">' + frase("f5", [[("DURA", "dura", 1), ("1", "um", 1), ("ANO", "ano", 1)]], ouro={"1", "ANO"}) + '</div>'
         + '<div class="grafico"><div class="base"></div>'
         + "".join(f'<div class="col" style="left:{i * 205}px"><div class="barra-g" id="bg{i}" style="height:{100 + i * 78}px"></div><span id="eg{i}">ETAPA {i + 1}</span></div>' for i in range(4)) + '</div>')
clip("c5", 14.22, 18.90 - 14.22, inner, "info")
# Cena 6: com um plano (dourado) x concorrente tentando entender (vermelho)
inner = ('<div class="linha pos" id="cp0"><b class="sinal">✓</b><strong>' + frase("f6a", [[("COM", "com", 2), ("UM", "um", 2), ("PLANO", "plano", 1)]]) + '</strong></div>'
         + '<div class="linha neg" id="cp1"><b class="sinal">−</b><strong>' + frase("f6b", [[("CONCORRENTE", "concorrente", 1)]]) + '</strong></div>')
clip("c6", 18.90, CARD_FIM - 18.90, inner, "info")
# Cena 7 (tela cheia): desde o 1º dia
clip("c7", CARD_FIM, 26.17 - CARD_FIM, '<div class="big b7">' + frase("f7", [[("DESDE", "desde", 1), ("O", "desde", 1), ("1º", "primeiro", 1), ("DIA", "dia", 1)]], ouro={"1º", "DIA"}) + '</div>', "topo")
# Cena 8: ela desfocada + chamada
# (final: sem desfoque e sem texto grande; só a legenda dourada com uma sombra leve atrás)

FINAL = 26.17
def leg_div(i, s, d, h, c):
    if s >= FINAL:   # chamada final: dourada, com sombra leve só atrás do texto
        if i == len(legs) - 1:
            d = round(LOGO_INI + 0.3 - s, 2)
        return f'<div id="lg{i}" class="clip leg leg-cheia leg-final" data-start="{s}" data-duration="{d}" data-track-index="8"><span class="fundo">{re.sub("</?b>", "", h)}</span></div>'
    return f'<div id="lg{i}" class="clip leg {"leg-card" if c else "leg-cheia"}" data-start="{s}" data-duration="{d}" data-track-index="8">{h}</div>'
leg_html = "\n".join(leg_div(i, *x) for i, x in enumerate(legs))

A = []  # animações (gsap)
def a(js): A.append("      " + js)
EN = "power2.out"
# cena 1: riscos
for i, n in enumerate(trib):
    wid = ["f1w0", "f1w1", "f1w2", "f1w3"][i]
    a(f'tl.fromTo("#{wid} .risco", {{scaleX:0}}, {{scaleX:1, duration:.32, ease:"power2.out"}}, {t("vão") + i * 0.07:.2f});')
    a(f'tl.to("#{wid}", {{color:"rgba(247,245,246,.45)", duration:.32}}, {t("vão") + i * 0.07:.2f});')
# cena 3: círculo surge com "mudam"; setas se desenham e apontam cada item na hora em que é falado
a(f'tl.fromTo("#nuc", {{opacity:0, scale:.8}}, {{opacity:1, scale:1, duration:.8, ease:"{EN}"}}, {t("mudam") - 0.25:.2f});')
a(f'tl.fromTo("#nuc .raios", {{rotation:0}}, {{rotation:40, duration:3.5, ease:"none"}}, {t("mudam") - 0.25:.2f});')
for i, pal in enumerate(["preço", "margem", "crédito"]):
    a(f'tl.fromTo("#lg{i}", {{strokeDashoffset:140}}, {{strokeDashoffset:0, duration:.45, ease:"sine.inOut"}}, {t(pal) - 0.45:.2f});')
    a(f'tl.fromTo("#pt{i}", {{opacity:0}}, {{opacity:1, duration:.15}}, {t(pal) - 0.05:.2f});')
    a(f'tl.fromTo("#no{i}", {{opacity:0, scale:.9}}, {{opacity:1, scale:1, duration:.8, ease:"{EN}"}}, {t(pal) - 0.08:.2f});')
    a(f'tl.to("#no{i}", {{borderColor:"#C9AD6E", boxShadow:"0 0 26px rgba(201,173,110,.35)", duration:.35}}, {t(pal):.2f});')
    if i:
        a(f'tl.to("#no{i - 1}", {{borderColor:"rgba(201,173,110,.35)", boxShadow:"0 0 0 rgba(0,0,0,0)", duration:.35}}, {t(pal):.2f});')
# cena 4: as caixas aparecem com a primeira palavra; mais = dourado, menos = vermelho
a(f'tl.fromTo("#pm0", {{opacity:0, y:14}}, {{opacity:1, y:0, duration:.8, ease:"{EN}"}}, {t("pagar") - 0.1:.2f});')
a(f'tl.to("#pm0", {{borderColor:"#C9AD6E", boxShadow:"0 0 26px rgba(201,173,110,.3)", duration:.35}}, {t("mais"):.2f});')
a(f'tl.fromTo("#pm1", {{opacity:0, y:14}}, {{opacity:1, y:0, duration:.8, ease:"{EN}"}}, {t("pagar", 2) - 0.1:.2f});')
a(f'tl.to("#pm1", {{borderColor:"#C2414F", boxShadow:"0 0 26px rgba(194,65,79,.3)", duration:.35}}, {t("menos"):.2f});')
a(f'tl.to("#pm0", {{boxShadow:"0 0 0 rgba(0,0,0,0)", duration:.35}}, {t("menos"):.2f});')
# cena 5: régua entra com "ano"; cada etapa surge numa palavra
a(f'tl.fromTo("#c5 .base", {{scaleX:0}}, {{scaleX:1, duration:.7, ease:"power2.inOut"}}, {t("ano") - 0.3:.2f});')
for i, quando in enumerate([t("ano"), t("regras"), t("cada"), t("etapa")]):
    # cada barra começa na palavra e continua subindo devagar até a tela sair (não para no meio)
    fim_c5 = 18.90 - 0.45 - 0.08
    a(f'tl.fromTo("#bg{i}", {{scaleY:0}}, {{scaleY:1, duration:{fim_c5 - quando + 0.05:.2f}, ease:"sine.out"}}, {quando - 0.05:.2f});')
    a(f'tl.fromTo("#eg{i}", {{opacity:0, y:8}}, {{opacity:1, y:0, duration:.5, ease:"{EN}"}}, {quando + 0.1:.2f});')
# cena 6
a(f'tl.fromTo("#cp0", {{opacity:0, y:14}}, {{opacity:1, y:0, duration:.8, ease:"{EN}"}}, {t("com", 2) - 0.1:.2f});')
a(f'tl.to("#cp0", {{borderColor:"#C9AD6E", boxShadow:"0 0 26px rgba(201,173,110,.3)", duration:.35}}, {t("plano"):.2f});')
a(f'tl.fromTo("#cp1", {{opacity:0, y:14}}, {{opacity:1, y:0, duration:.8, ease:"{EN}"}}, {t("concorrente") - 0.1:.2f});')
a(f'tl.to("#cp1", {{borderColor:"#C2414F", duration:.35}}, {t("concorrente"):.2f});')
# cena 7
# cena 8: ela desfoca e a chamada entra no meio

# entrada do cartão (no quadro do corte) e "socos" leves nas outras emendas
# troca de tela sincronizada: a tela cheia "encolhe" para dentro do cartão e, no fim, o cartão cresce de volta
# (posição por transform x/y; só largura/altura mudam de tamanho)
a(f'tl.fromTo("#cardbox", {{x:0, y:0, width:1080, height:1920, borderRadius:0}}, {{x:170, y:800, width:740, height:1040, borderRadius:40, duration:1.0, ease:"power3.inOut"}}, {CARD_INI});')
a(f'tl.fromTo("#cardpos", {{x:0, y:0}}, {{x:-170, y:-380, duration:1.0, ease:"power3.inOut"}}, {CARD_INI});')
a(f'tl.fromTo("#cardborda", {{opacity:0}}, {{opacity:1, duration:.3}}, {CARD_INI + 0.8:.2f});')
a(f'tl.to("#cardborda", {{opacity:0, duration:.2}}, {CARD_FIM - 0.8:.2f});')
a(f'tl.to("#cardbox", {{x:0, y:0, width:1080, height:1920, borderRadius:0, duration:.8, ease:"power3.inOut"}}, {CARD_FIM - 0.8:.2f});')
a(f'tl.to("#cardpos", {{x:0, y:0, duration:.8, ease:"power3.inOut"}}, {CARD_FIM - 0.8:.2f});')
# saída sincronizada dos textos: tudo da tela que está saindo sobe e some junto, enquanto a próxima entra
for cid, ini, fim in CLIPS:
    if cid == "c8":
        continue
    sai = 0.45
    a(f'tl.to("#{cid} > *", {{opacity:0, y:-18, duration:{sai}, stagger:.03, ease:"power2.in"}}, {fim - sai - (0.8 if fim == CARD_FIM else 0.08):.2f});')
# mini zoom bem leve, só nos pontos mais importantes: aproxima devagar e fica (sem ir e voltar); volta ao normal no próximo corte
IMPORTANTES = []  # a cliente não quer zoom nenhum
for p_, n_ in IMPORTANTES:
    q = t(p_, n_)
    alvo = "#cardzoom" if CARD_INI <= q < CARD_FIM else ("#cheia1zoom" if q < CARD_INI else "#cheia2zoom")
    prox = min([c for c in CORTES + [CARD_INI, CARD_FIM] if c > q] + [FIM_FALA])
    a(f'tl.fromTo("{alvo}", {{scale:1}}, {{scale:1.045, duration:{min(1.2, prox - q):.2f}, ease:"sine.out"}}, {q - 0.1:.2f});')
    a(f'tl.set("{alvo}", {{scale:1}}, {prox:.2f});')
# (sem zoom nos cortes: a cliente quer zoom só nos pontos importantes)
# palavras grandes: cada uma entra no instante em que é falada
for wid, quando in PALAVRA_A_PALAVRA:
    a(f'tl.fromTo("#{wid} .l", {{opacity:0, y:22, scale:.85}}, {{opacity:1, y:0, scale:1, duration:.5, stagger:.045, ease:"{EN}"}}, {max(0, quando - 0.08):.2f});')
# sombreado azul-marinho no alto: só aparece junto com as palavras
a(f'tl.fromTo("#sombra1", {{opacity:0}}, {{opacity:1, duration:.4, ease:"sine.out"}}, 0);')
a(f'tl.fromTo("#sombra2", {{opacity:0}}, {{opacity:1, duration:.4, ease:"sine.out"}}, {t("desde") - 0.04:.2f});')
a(f'tl.to("#sombra2", {{opacity:0, duration:.4, ease:"sine.out"}}, 26.17);')
# quem aparece (os vídeos ficam em camadas; troca exatamente no quadro do corte)
a('tl.set("#cardbox", {autoAlpha:0}, 0); tl.set("#cheia2", {autoAlpha:0}, 0);')
a(f'tl.set("#cheia1", {{autoAlpha:0}}, {CARD_INI}); tl.set("#cardbox", {{autoAlpha:1}}, {CARD_INI});')
a(f'tl.set("#cardbox", {{autoAlpha:0}}, {CARD_FIM}); tl.set("#cheia2", {{autoAlpha:1}}, {CARD_FIM});')
# legendas
for i, (s, d, h, c) in enumerate(legs):
    # enquanto o cartão encolhe/cresce, a legenda espera (para não passar por cima do rosto)
    ent = max(s, CARD_INI + 0.85) if CARD_INI <= s < CARD_INI + 0.85 else s
    a(f'tl.fromTo("#lg{i}", {{opacity:0, y:6}}, {{opacity:1, y:0, duration:.18, ease:"{EN}"}}, {ent:.2f});')
    if c and s + d > CARD_FIM - 0.8:
        a(f'tl.to("#lg{i}", {{opacity:0, duration:.2}}, {CARD_FIM - 0.8:.2f});')
# final: dissolve para a logo
a(f'tl.fromTo("#logo-final", {{opacity:0}}, {{opacity:1, duration:.6, ease:"sine.inOut"}}, {LOGO_INI});')

html = f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&family=Poppins:wght@500;600;700&display=swap" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:1080px; height:1920px; overflow:hidden; background:#070d1c; }}
#root {{ position:relative; width:1080px; height:1920px; overflow:hidden; font-family:Poppins, sans-serif; color:#F7F5F6; }}
/* fundo: marinho escuro com grade de pontinhos e brilho dourado atrás do infográfico */
#fundo {{ position:absolute; inset:0; background:
   radial-gradient(520px 360px at 540px 360px, rgba(201,173,110,.16), rgba(201,173,110,0) 70%),
   radial-gradient(circle, rgba(247,245,246,.13) 1.6px, transparent 1.8px) 0 0/34px 34px,
   linear-gradient(180deg, #0d1a36 0%, #070d1c 100%); }}
/* ela em tela cheia */
.cheia {{ position:absolute; inset:0; overflow:hidden; z-index:2; }}
.cheiain {{ position:absolute; inset:0; }}
.cheia video {{ position:absolute; left:0; top:0; width:1080px; height:1920px; object-fit:cover; }}
.sombra {{ position:absolute; left:0; right:0; top:0; height:760px; opacity:0;
   background:linear-gradient(180deg, rgba(7,13,28,.78) 0%, rgba(7,13,28,.45) 45%, rgba(7,13,28,0) 100%); }}
/* ela no cartão */
#cardborda {{ position:absolute; left:170px; top:800px; width:740px; height:1040px; border-radius:40px; z-index:3; opacity:0; pointer-events:none;
   border:2px solid rgba(201,173,110,.45); box-shadow:0 30px 80px rgba(0,0,0,.55); }}
#cardbox {{ position:absolute; left:0; top:0; width:1080px; height:1920px; overflow:hidden; z-index:2; }}
#cardin {{ position:absolute; inset:0; }}
.cam {{ position:absolute; inset:0; }} #cheia1mov, #cheia2mov, #cheia1zoom, #cheia2zoom {{ transform-origin:50% 30%; }} #cardmov, #cardzoom {{ transform-origin:50% 50%; }}
#cardpos {{ position:absolute; left:0; top:0; width:1080px; height:1920px; }}
#cardpos video {{ position:absolute; left:0; top:0; width:1080px; height:1920px; object-fit:cover; }}
/* textos */
.topo, .info, .meio {{ position:absolute; inset:0; z-index:5; }}
.rot {{ position:absolute; left:0; right:0; top:150px; text-align:center; font-weight:600; font-size:28px; letter-spacing:.34em; color:#C9AD6E; }}
.pw {{ display:inline-block; position:relative; }} .l {{ display:inline-block; }} .pw.ouro {{ color:#C9AD6E; }}
.big.b1 {{ top:105px; font-size:118px; line-height:1.08; }} .big.b1b {{ top:362px; font-size:92px; }} .big.b2 {{ top:110px; font-size:124px; line-height:1.1; }} .big.b7 {{ top:190px; font-size:132px; }}
.tribs {{ position:absolute; left:60px; right:60px; top:200px; display:flex; flex-wrap:wrap; justify-content:center; gap:4px 34px; }}
.trib {{ position:relative; font-family:Oswald, sans-serif; font-weight:700; font-size:120px; line-height:1.02; color:#C9AD6E; }}
.risco {{ position:absolute; left:-8px; right:-8px; top:52%; height:12px; background:#A33A46; transform-origin:left center; border-radius:3px; }}
.big {{ position:absolute; left:0; right:0; top:210px; text-align:center; font-family:Oswald, sans-serif; font-weight:700; font-size:150px; line-height:1.0; }}
.big em, .tit em, .centro em {{ font-style:normal; color:#C9AD6E; }}
.tit {{ position:absolute; left:40px; right:40px; top:165px; text-align:center; font-family:Oswald, sans-serif; font-weight:700; font-size:84px; line-height:1.05; }}
.centro {{ position:absolute; left:0; right:0; top:760px; text-align:center; font-family:Oswald, sans-serif; font-weight:700; font-size:132px; line-height:1.02; }}
/* mapa */
.ligas {{ position:absolute; left:0; top:0; width:1080px; height:700px; }}
.ligas path {{ fill:none; stroke:#C9AD6E; stroke-width:5; stroke-linecap:round; stroke-dasharray:140; }} .ligas polygon {{ fill:#C9AD6E; opacity:0; }}
.nucleo {{ position:absolute; left:440px; top:310px; width:200px; height:200px; border-radius:50%; border:3px solid #C9AD6E; display:grid; place-items:center;
   background:radial-gradient(circle, #1b2a4d 0%, #0d1730 70%); box-shadow:0 0 50px rgba(201,173,110,.35); }}
.nucleo span {{ position:relative; text-align:center; font-family:Oswald, sans-serif; font-weight:700; font-size:44px; line-height:.95; }}
.raios {{ position:absolute; inset:12px; border-radius:50%;
   background:repeating-conic-gradient(rgba(201,173,110,.32) 0 1.2deg, transparent 1.2deg 15deg);
   -webkit-mask:radial-gradient(circle, transparent 52%, #000 53%); mask:radial-gradient(circle, transparent 52%, #000 53%); }}
.no {{ position:absolute; width:240px; padding:14px 18px; border-radius:18px; border:2px solid rgba(201,173,110,.35); background:rgba(13,23,48,.92);
   font-family:Oswald, sans-serif; font-weight:700; font-size:46px; text-align:center; line-height:1; }}
.no small {{ display:block; font-family:Poppins; font-weight:600; font-size:16px; letter-spacing:.24em; color:#C9AD6E; margin-bottom:6px; }}
/* linhas (paga mais/menos, com/sem plano) */
.linha {{ position:absolute; left:110px; right:110px; height:160px; border-radius:22px; display:flex; align-items:center; gap:26px; padding:0 30px;
   background:rgba(13,23,48,.92); border:2px solid rgba(201,173,110,.3); }}
#pm0, #cp0 {{ top:250px; }} #pm1, #cp1 {{ top:450px; }}
.linha.neg {{ border-color:rgba(194,65,79,.45); }} .linha.neg strong {{ color:#E07A85; }}
.sinal {{ flex:none; width:84px; height:84px; border-radius:20px; display:grid; place-items:center; font-size:52px; font-weight:700; }}
.pos .sinal {{ background:#C9AD6E; color:#0B1426; }} .neg .sinal {{ background:#C2414F; color:#fff; }} .linha.pos strong {{ color:#C9AD6E; }}
.linha strong {{ display:block; font-family:Oswald, sans-serif; font-size:66px; font-weight:700; line-height:1; }}
.linha small {{ display:block; font-size:25px; color:rgba(247,245,246,.66); margin-top:2px; }}
.pilula {{ position:absolute; right:26px; top:-24px; background:#C2414F; color:#fff; font-weight:700; font-size:24px; padding:6px 18px; border-radius:30px; }}
/* linha do tempo */
.regua {{ position:absolute; left:100px; width:880px; top:390px; height:140px; }}
.trilho {{ position:absolute; left:0; right:0; top:40px; height:10px; border-radius:6px; background:rgba(247,245,246,.12); }}
.barra {{ position:absolute; left:0; top:40px; height:10px; width:0; border-radius:6px; background:linear-gradient(90deg, #BBA372, #E2C98C); box-shadow:0 0 18px rgba(201,173,110,.6); }}
.marco {{ position:absolute; top:22px; width:0; }}
.marco i {{ position:absolute; left:-23px; top:0; width:46px; height:46px; border-radius:50%; border:3px solid rgba(247,245,246,.3); background:#0d1730; }}
.marco span {{ position:absolute; left:-90px; width:180px; top:66px; text-align:center; font-weight:700; font-size:30px; letter-spacing:.14em; color:rgba(247,245,246,.45); }}
.marco.on i {{ border-color:#C9AD6E; background:#C9AD6E; box-shadow:0 0 18px rgba(201,173,110,.6); }}
.marco.on span {{ color:#C9AD6E; }}
.sub {{ position:absolute; left:0; right:0; top:575px; text-align:center; font-size:30px; color:rgba(247,245,246,.7); }}
/* legenda */
.leg {{ position:absolute; left:0; right:0; text-align:center; font-weight:700; font-size:54px; color:#fff; z-index:8;
   text-shadow:0 3px 14px rgba(0,0,0,.6); }}
.leg b {{ color:#C9AD6E; font-weight:700; }}
.leg-card {{ top:700px; }} .leg-cheia {{ top:1530px; }}
.leg-final {{ color:#C9AD6E; font-size:60px; }}
.leg-final .fundo {{ display:inline-block; padding:22px 60px; border-radius:60px;
   background:radial-gradient(ellipse at center, rgba(7,13,28,.62) 0%, rgba(7,13,28,.35) 55%, rgba(7,13,28,0) 75%); }}
.grafico {{ position:absolute; left:155px; width:770px; top:280px; height:340px; }}
.grafico .base {{ position:absolute; left:-20px; right:-20px; top:340px; height:3px; background:rgba(201,173,110,.5); transform-origin:left center; }}
.col {{ position:absolute; bottom:0; width:150px; height:340px; }}
.barra-g {{ position:absolute; left:0; right:0; bottom:0; border-radius:14px 14px 4px 4px; transform-origin:bottom center;
   background:linear-gradient(180deg, #E2C98C 0%, #BBA372 100%); box-shadow:0 0 24px rgba(201,173,110,.35); }}
.col span {{ position:absolute; left:-20px; right:-20px; top:352px; text-align:center; font-weight:700; font-size:26px; letter-spacing:.1em; color:#C9AD6E; }}
#logo-final {{ position:absolute; inset:0; width:1080px; height:1920px; object-fit:cover; z-index:20; opacity:0; }}
</style>
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920">
  <audio id="voz" class="clip" src="assets/fala.mp4" data-start="0" data-duration="{FIM_FALA}" data-track-index="5" data-volume="1"></audio>
  <div id="fundo"></div>
  <div id="cheia1" class="cheia"><div id="cheia1in" class="cheiain"><div id="cheia1zoom" class="cam"><div id="cheia1mov" class="cam">
    <video id="v1" class="clip" src="assets/fala.mp4" data-start="0" data-duration="{CARD_INI}" data-media-start="0" data-track-index="1" muted playsinline></video></div></div></div><div class="sombra" id="sombra1"></div></div>
  <div id="cardbox"><div id="cardin"><div id="cardzoom" class="cam"><div id="cardmov" class="cam"><div id="cardpos">
    <video id="v2" class="clip" src="assets/fala.mp4" data-start="{CARD_INI}" data-duration="{round(CARD_FIM - CARD_INI, 2)}" data-media-start="{CARD_INI}" data-track-index="1" muted playsinline></video></div></div></div></div></div>
  <div id="cardborda"></div>
  <div id="cheia2" class="cheia"><div id="cheia2in" class="cheiain"><div id="cheia2zoom" class="cam"><div id="cheia2mov" class="cam">
    <video id="v3" class="clip" src="assets/fala.mp4" data-start="{CARD_FIM}" data-duration="{round(LOGO_INI + 0.7 - CARD_FIM, 2)}" data-media-start="{CARD_FIM}" data-track-index="1" muted playsinline></video></div></div></div><div class="sombra" id="sombra2"></div></div>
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
</script>
</body>
</html>
"""
(AQUI / "index.html").write_text(html)
print("cenas ok; legendas:", len(legs), "| duração", TOTAL)
for s, d, h, c in legs:
    print(f"{s:6.2f} {d:4.2f} {'C' if c else 'T'} {re.sub('<[^>]+>', '', h)}")
