"""Depoimento da Natália (câncer de mama), DoctorFit. Edição delicada: título suave na abertura, legenda discreta,
4 frases em destaque (serifada itálica, detalhe rosa-claro), mensagem final e a tela da logo. Gera index.html."""
import json, re
from pathlib import Path
AQUI = Path(__file__).parent
T = json.load(open(AQUI / "assets/tempos.json")); INI, DUR, BASE, TRECHOS = T["inicios"], T["duracoes"], T["total"], T["trechos"]
X = 0.5
MSG_INI = round(BASE - 0.6, 2); MSG_DUR = 7.0
LOGO_INI = round(MSG_INI + MSG_DUR - 0.6, 2); LOGO_DUR = 3.1
TOTAL = round(LOGO_INI + LOGO_DUR, 2)

def palavras(n):
    d = json.load(open(AQUI / f"../trabalho/natalia/t{n}/transcript.json")); return d["words"] if isinstance(d, dict) else d
# palavras no tempo do vídeo montado
PAL = []
for i, (n, a, b, _) in enumerate(TRECHOS):
    if n == 5495: continue
    src0 = max(0.0, a - X - 0.25)            # mesmo cálculo do montar.py
    for w in palavras(n):
        if a - 0.01 <= w["start"] < b - 0.02 and w["end"] <= b + 0.05:
            PAL.append({"t": round(INI[i] + w["start"] - src0, 2), "f": round(INI[i] + w["end"] - src0, 2), "txt": w["text"], "seg": i})
CORRIGE = {"Dr.": "Doctor", "Fit": "Fit", "Fit.": "Fit.", "hemografia": "mamografia"}
for p in PAL: p["txt"] = CORRIGE.get(p["txt"], p["txt"])

# frases em destaque: (texto, 1ª palavra falada, nº da ocorrência, segundos na tela)
def quando(palavra, n=1):
    k = 0
    for p in PAL:
        if re.sub(r"[^\wà-ú]", "", p["txt"].lower()) == palavra:
            k += 1
            if k == n: return p["t"]
    raise KeyError(palavra)
DESTAQUES = [("Na dúvida, eu vou buscar<br><em>um profissional.</em>", quando("dúvida") - 0.3, 5.0),
             ("Um acompanhamento<br><em>muito cuidadoso.</em>", quando("acompanhamento") - 0.2, 4.6),
             ("Eu sou <em>forte.</em><br>Eu <em>consigo.</em>", quando("sou") - 0.2, 5.6),
             ("Sempre de olho<br>no <em>nosso corpo.</em>", quando("olho") - 0.9, 3.2)]

# legenda discreta: grupos curtos (até 5 palavras, quebra na pontuação), some durante as frases em destaque
LIGA = {"e", "a", "o", "de", "que", "com", "uma", "um", "da", "do", "no", "na", "os", "as", "por", "em"}
grupos, g = [], []
for p in PAL:
    if g and (p["seg"] != g[-1]["seg"] or len(g) >= 5 or p["t"] - g[-1]["f"] > 0.7):
        grupos.append(g); g = []
    g.append(p)
    if re.search(r"[.!?]$", p["txt"]) or (re.search(r",$", p["txt"]) and len(g) >= 3):
        grupos.append(g); g = []
if g: grupos.append(g)
for k in range(len(grupos) - 1):   # não termina legenda em "e", "de", "que"...: passa para a próxima
    while len(grupos[k]) > 2 and grupos[k][-1]["txt"].lower() in LIGA and grupos[k + 1][0]["seg"] == grupos[k][-1]["seg"]:
        grupos[k + 1].insert(0, grupos[k].pop())
legs = []
for k, g in enumerate(grupos):
    ini = g[0]["t"]; fim = max(g[-1]["f"] + 0.35, ini + 1.1)
    if k + 1 < len(grupos): fim = min(fim, grupos[k + 1][0]["t"] - 0.02)
    if any(d0 - 0.2 < ini < d0 + dd for _, d0, dd in DESTAQUES): continue
    txt = " ".join(p["txt"] for p in g).rstrip(",")
    legs.append((round(ini, 2), round(fim - ini, 2), txt))

H, A = [], []
def a(js): A.append("  " + js)
# abertura
H.append(f'<div id="abre" class="clip" data-start="0" data-duration="{INI[1] + X:.2f}" data-track-index="3">'
         '<div class="sombra-baixo" id="abre-s"></div><div class="abre"><div class="laco" id="abre-l"></div>'
         '<div class="nome" id="abre-n">Natália</div><div class="sub" id="abre-sub">uma história de força</div></div></div>')
a('tl.fromTo("#abre-s", {opacity:0}, {opacity:1, duration:1.6, ease:"sine.inOut"}, 0.6);')
a('tl.fromTo("#abre-l", {scaleX:0}, {scaleX:1, duration:1.4, ease:"power2.inOut"}, 1.4);')
a('tl.fromTo("#abre-n", {opacity:0, y:14}, {opacity:1, y:0, duration:1.6, ease:"power2.out"}, 1.8);')
a('tl.fromTo("#abre-sub", {opacity:0, y:10}, {opacity:1, y:0, duration:1.4, ease:"power2.out"}, 2.7);')
a(f'tl.to("#abre .abre, #abre-s", {{opacity:0, duration:1.0, ease:"sine.inOut"}}, {INI[1] - 0.6:.2f});')
# frases em destaque
for k, (txt, q, d) in enumerate(DESTAQUES):
    H.append(f'<div id="dq{k}" class="clip" data-start="{q:.2f}" data-duration="{d:.2f}" data-track-index="4">'
             f'<div class="sombra-baixo" id="dqs{k}"></div><div class="dest" id="dqt{k}"><div class="laco"></div>{txt}</div></div>')
    a(f'tl.fromTo("#dqs{k}", {{opacity:0}}, {{opacity:1, duration:.9, ease:"sine.inOut"}}, {q:.2f});')
    a(f'tl.fromTo("#dqt{k}", {{opacity:0, y:12}}, {{opacity:1, y:0, duration:1.1, ease:"power2.out"}}, {q + 0.15:.2f});')
    a(f'tl.to("#dqt{k}, #dqs{k}", {{opacity:0, duration:.8, ease:"sine.inOut"}}, {q + d - 0.85:.2f});')
# legenda
for k, (s, d, txt) in enumerate(legs):
    H.append(f'<div id="lg{k}" class="clip leg" data-start="{s}" data-duration="{d}" data-track-index="5">{txt}</div>')
    a(f'tl.fromTo("#lg{k}", {{opacity:0}}, {{opacity:1, duration:.35, ease:"sine.out"}}, {s});')
# mensagem final + logo
H.append(f'<div id="msg" class="clip" data-start="{MSG_INI}" data-duration="{MSG_DUR}" data-track-index="6"><div class="fundo-msg" id="msg-f"></div>'
         '<div class="msg" id="msg-t"><div class="laco"></div><div class="m1">Por trás de cada história,</div>'
         '<div class="m2">existe uma <em>mulher,</em></div><div class="m2">uma <em>trajetória</em></div><div class="m2">e muita <em>força.</em></div></div></div>')
a(f'tl.fromTo("#msg-f", {{opacity:0}}, {{opacity:1, duration:1.4, ease:"sine.inOut"}}, {MSG_INI});')
a(f'tl.fromTo("#msg-t .laco", {{scaleX:0}}, {{scaleX:1, duration:1.2, ease:"power2.inOut"}}, {MSG_INI + 1.0:.2f});')
for k, q in enumerate([1.3, 2.3, 3.1, 3.9]):
    a(f'tl.fromTo("#msg-t > div:nth-child({k + 2})", {{opacity:0, y:12}}, {{opacity:1, y:0, duration:1.2, ease:"power2.out"}}, {MSG_INI + q:.2f});')
H.append(f'<video id="logo" class="clip" src="assets/logo_final.mp4" data-start="{LOGO_INI}" data-duration="{LOGO_DUR}" data-track-index="7" muted playsinline></video>')
a(f'tl.fromTo("#logo", {{opacity:0}}, {{opacity:1, duration:.9, ease:"sine.inOut"}}, {LOGO_INI});')

html = f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;1,500&family=Poppins:wght@300;400;500&display=swap" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:1080px; height:1920px; overflow:hidden; background:#140f10; }}
#root {{ position:relative; width:1080px; height:1920px; overflow:hidden; font-family:Poppins, sans-serif; color:#fdf8f6; }}
#base {{ position:absolute; inset:0; width:1080px; height:1920px; object-fit:cover; }}
.sombra-baixo {{ position:absolute; left:0; right:0; bottom:0; height:820px; opacity:0;
   background:linear-gradient(0deg, rgba(26,16,18,.72) 0%, rgba(26,16,18,.42) 45%, rgba(26,16,18,0) 100%); }}
.laco {{ width:90px; height:3px; border-radius:2px; background:#F2B8C6; margin:0 auto 26px; transform-origin:center; }}
.abre {{ position:absolute; left:0; right:0; top:1360px; text-align:center; }}
.nome {{ font-family:'Playfair Display', serif; font-style:italic; font-weight:500; font-size:128px; line-height:1; }}
.sub {{ font-weight:300; font-size:40px; letter-spacing:.08em; margin-top:18px; color:#f6e3e8; }}
.dest {{ position:absolute; left:60px; right:60px; top:1330px; text-align:center; font-family:'Playfair Display', serif; font-weight:500;
   font-size:68px; line-height:1.18; text-shadow:0 3px 18px rgba(0,0,0,.35); }}
.dest em, .msg em {{ font-style:italic; color:#F7C9D4; }}
.leg {{ position:absolute; left:90px; right:90px; top:1620px; text-align:center; font-weight:400; font-size:44px; line-height:1.3;
   color:#fffaf8; text-shadow:0 2px 10px rgba(0,0,0,.75), 0 0 2px rgba(0,0,0,.6); }}
.fundo-msg {{ position:absolute; inset:0; background:radial-gradient(900px 700px at 50% 45%, #2a1d20 0%, #140f10 70%); }}
.msg {{ position:absolute; left:0; right:0; top:700px; text-align:center; font-family:'Playfair Display', serif; font-weight:500; }}
.msg .m1 {{ font-size:58px; color:#f6e3e8; margin-bottom:18px; font-style:italic; }}
.msg .m2 {{ font-size:76px; line-height:1.22; }}
#logo {{ position:absolute; inset:0; width:1080px; height:1920px; object-fit:cover; z-index:20; opacity:0; }}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920">
  <video id="base" class="clip" src="assets/base.mp4" data-start="0" data-duration="{BASE}" data-track-index="1" muted playsinline></video>
  <audio id="voz" class="clip" src="assets/base.mp4" data-start="0" data-duration="{BASE}" data-track-index="2" data-volume="1"></audio>
  {chr(10).join("  " + x for x in H)}
</div>
<script>
window.__timelines = window.__timelines || {{}};
const tl = gsap.timeline({{ paused: true }});
{chr(10).join(A)}
tl.set({{}}, {{}}, {TOTAL});
window.__timelines["main"] = tl;
</script></body></html>"""
(AQUI / "index.html").write_text(html)
print("duração", TOTAL, "| legendas", len(legs))
for s, d, t in legs: print(f"{s:6.2f} {d:4.2f} {t}")
for t, q, d in DESTAQUES: print("DESTAQUE", round(q, 2), re.sub("<[^>]+>", " ", t))
