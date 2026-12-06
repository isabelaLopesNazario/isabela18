"""Depoimento da Natália (câncer de mama), DoctorFit. v2 a pedido da cliente: só a legenda normal (sem título na abertura,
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
CORRIGE = {"Dr.": "Doctor", "Dr": "Doctor", "Fit": "Fit", "Fit.": "Fit.", "hemografia": "mamografia", "Edo": "Edu", "Renã": "Renan", "Eaí,": "E aí,", "Eaí": "E aí", "Ea": "E a", "Fittin": "Fit", "Eeu": "E eu"}
for p in PAL: p["txt"] = CORRIGE.get(p["txt"], p["txt"])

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
