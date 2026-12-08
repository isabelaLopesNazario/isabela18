"""Depoimento da Natália (câncer de mama), DoctorFit. v3: sem música, frase de abertura em branco e rosa, legenda normal (
sem frases em destaque e sem mensagem final) e a tela da logo no fim. Gera index.html."""
import json, re
from pathlib import Path
AQUI = Path(__file__).parent
T = json.load(open(AQUI / "assets/tempos.json")); INI, BASE, TRECHOS, INFO = T["inicios"], T["total"], T["trechos"], T["info"]
X = 0.5
LOGO_INI = round(BASE - 0.5, 2); LOGO_DUR = 3.1
TOTAL = round(LOGO_INI + LOGO_DUR, 2)

def palavras(n):
    d = json.load(open(AQUI / f"../trabalho/natalia/t{n}/transcript.json")); return d["words"] if isinstance(d, dict) else d
# palavras no tempo do vídeo montado (cada trecho transcrito separado: palavras.py)
PAL = json.load(open(AQUI / "assets/palavras.json"))
CORRIGE = {"Dr.": "Doctor", "Dr": "Doctor", "Fit": "Fit", "Fit.": "Fit.", "hemografia": "mamografia", "Edo": "Edu", "Renã": "Renan", "Eaí,": "E aí,", "Eaí": "E aí", "Ea": "E a", "Fittin": "Fit", "Eeu": "E eu", "Eeles": "e eles", "Eter": "E ter", "Dr.Fit.": "Doctor Fit.", "FIT.": "Fit.", "venham.": "venham!",
            "importante?": "importante", "Se": "se", "Estava": "Eu estava"}
for k, p in enumerate(PAL):
    if p["txt"] == "A" and k and PAL[k - 1]["txt"] == "importante?": p["txt"] = "a"   # "o quanto é importante a gente estar..."
    p["txt"] = CORRIGE.get(p["txt"], p["txt"])

DESTAQUES = []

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
# legenda curta demais (menos de 1 s falada) junta com a anterior, se couber
k = 1
while k < len(grupos):
    g0, g1 = grupos[k - 1], grupos[k]
    if g1[-1]["f"] - g1[0]["t"] < 1.0 and g1[0]["seg"] == g0[-1]["seg"] and len(g0) + len(g1) <= 7:
        grupos[k - 1] = g0 + g1; del grupos[k]
    else:
        k += 1
legs = []
for k, g in enumerate(grupos):
    ini = g[0]["t"]; fim = max(g[-1]["f"] + 0.35, ini + 1.1)
    if k + 1 < len(grupos): fim = min(fim, grupos[k + 1][0]["t"] - 0.02)
    if any(d0 - 0.2 < ini < d0 + dd for _, d0, dd in DESTAQUES): continue
    txt = " ".join(p["txt"] for p in g).rstrip(",")
    legs.append((round(ini, 2), round(fim - ini, 2), txt))

H, A = [], []
def a(js): A.append("  " + js)
# cenas dela treinando (vídeos enviados depois) por cima da fala, a voz continua; entram e saem com dissolvência curta
COB = [("agacha", 56.0, 4.4, "super dinâmico, com movimentos... toda essa força"),
       ("cadeira", 88.4, 3.9, "quais os movimentos eu já podia executar"),
       ("afundo", 103.6, 4.4, "eu sou forte, eu consigo"),
       ("parede", 108.3, 4.4, "me movimentar, superar isso")]
for k, (nome, t0, d, _) in enumerate(COB):
    H.append(f'<video id="cb{k}" class="clip cob" src="assets/treino/{nome}.mp4" data-start="{t0}" data-duration="{d}" data-track-index="{10 + k}" muted playsinline></video>')
    a(f'tl.fromTo("#cb{k}", {{opacity:0}}, {{opacity:1, duration:0.35, ease:"sine.inOut"}}, {t0});')
    a(f'tl.to("#cb{k}", {{opacity:0, duration:0.35, ease:"sine.inOut"}}, {t0 + d - 0.35:.2f});')
# frase de abertura (pedido da cliente), sobre ela chegando na academia: branco + rosa claro, Playfair, entra e sai suave
F1 = 0.6; F2 = round(INI[1] / 2 + 0.45, 2); FIM_AB = round(INI[1] - 0.2, 2)
H.append('<div id="ab-s" class="clip sombra-baixo" data-start="0" data-duration="%s" data-track-index="3"></div>' % (FIM_AB + 0.6))
H.append('<div id="ab1" class="clip frase" data-start="0" data-duration="%s" data-track-index="4"><div class="laco"></div>'
         'Algumas histórias nos ensinam que a vida é feita de <em>batalhas, recomeços e conquistas.</em></div>' % F2)
H.append('<div id="ab2" class="clip frase" data-start="%s" data-duration="%s" data-track-index="4"><div class="laco"></div>'
         'Hoje, queremos apresentar uma mulher que tem uma história <em>muito especial</em> para compartilhar.</div>' % (F2 - 0.6, round(FIM_AB + 0.6 - F2 + 0.6, 2)))
a('tl.fromTo("#ab-s", {opacity:0}, {opacity:1, duration:1.4, ease:"sine.inOut"}, 0.2);')
for k, t0, t1 in ((1, F1, F2 - 0.9), (2, F2 - 0.3, FIM_AB - 0.9)):
    a(f'tl.fromTo("#ab{k}", {{opacity:0, y:16}}, {{opacity:1, y:0, duration:1.2, ease:"pouso"}}, {t0});')
    a(f'tl.fromTo("#ab{k} .laco", {{scaleX:0}}, {{scaleX:1, duration:1.2, ease:"ee80"}}, {t0 + 0.2:.2f});')
    a(f'tl.to("#ab{k}", {{opacity:0, y:-10, duration:0.9, ease:"arranque"}}, {t1:.2f});')
a(f'tl.to("#ab-s", {{opacity:0, duration:1.0, ease:"sine.inOut"}}, {FIM_AB - 0.4:.2f});')
# legenda
for k, (s, d, txt) in enumerate(legs):
    H.append(f'<div id="lg{k}" class="clip leg" data-start="{s}" data-duration="{d}" data-track-index="5">{txt}</div>')
    a(f'tl.fromTo("#lg{k}", {{opacity:0}}, {{opacity:1, duration:.35, ease:"sine.out"}}, {s});')
# logo
H.append(f'<video id="logo" class="clip" src="assets/logo_final.mp4" data-start="{LOGO_INI}" data-duration="{LOGO_DUR}" data-track-index="7" muted playsinline></video>')
a(f'tl.fromTo("#logo", {{opacity:0}}, {{opacity:1, duration:.9, ease:"sine.inOut"}}, {LOGO_INI});')

html = f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;1,500&family=Poppins:wght@300;400;500&display=swap" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/CustomEase.min.js"></script>
<style>
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:1080px; height:1920px; overflow:hidden; background:#140f10; }}
#root {{ position:relative; width:1080px; height:1920px; overflow:hidden; font-family:Poppins, sans-serif; color:#fdf8f6; }}
#base {{ position:absolute; inset:0; width:1080px; height:1920px; object-fit:cover; }}
.cob {{ position:absolute; inset:0; width:1080px; height:1920px; object-fit:cover; opacity:0; }}
.sombra-baixo {{ position:absolute; left:0; right:0; bottom:0; height:820px; opacity:0;
   background:linear-gradient(0deg, rgba(26,16,18,.82) 0%, rgba(26,16,18,.6) 50%, rgba(26,16,18,0) 100%); }}
.laco {{ width:90px; height:3px; border-radius:2px; background:#F2B8C6; margin:0 auto 26px; transform-origin:center; }}
.abre {{ position:absolute; left:0; right:0; top:1360px; text-align:center; }}
.nome {{ font-family:'Playfair Display', serif; font-style:italic; font-weight:500; font-size:128px; line-height:1; }}
.sub {{ font-weight:300; font-size:40px; letter-spacing:.08em; margin-top:18px; color:#f6e3e8; }}
.dest {{ position:absolute; left:60px; right:60px; top:1330px; text-align:center; font-family:'Playfair Display', serif; font-weight:500;
   font-size:68px; line-height:1.18; text-shadow:0 3px 18px rgba(0,0,0,.35); }}
.dest em, .msg em {{ font-style:italic; color:#F7C9D4; }}
.frase {{ position:absolute; left:80px; right:80px; top:1180px; text-align:center; font-family:'Playfair Display', serif; font-weight:500;
   font-size:64px; line-height:1.24; color:#fffaf8; opacity:0; text-shadow:0 2px 14px rgba(0,0,0,.7), 0 0 3px rgba(0,0,0,.5); }}
.frase em {{ font-style:italic; color:#F7C9D4; }}
.leg {{ position:absolute; left:90px; right:90px; top:1470px; text-align:center; font-weight:400; font-size:44px; line-height:1.3;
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
gsap.registerPlugin(CustomEase);
const curva = (n, o, i) => CustomEase.create(n, `M0,0 C${{o}},0 ${{1 - i}},1 1,1`);
curva("ee80", .8, .8); curva("pouso", .33, .85); curva("arranque", .85, .33);
const tl = gsap.timeline({{ paused: true }});
{chr(10).join(A)}
tl.set({{}}, {{}}, {TOTAL});
window.__timelines["main"] = tl;
</script></body></html>"""
(AQUI / "index.html").write_text(html)
print("duração", TOTAL, "| legendas", len(legs))
for s, d, t in legs: print(f"{s:6.2f} {d:4.2f} {t}")
