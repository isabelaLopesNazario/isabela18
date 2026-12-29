"""DoctorFit: "Em 2027, comece por você". Estrutura inspirada num vídeo de referência (só a estrutura; textos próprios).
Gancho: tela limão com 4 quadros de pessoas com dor (3D) se abrindo em mosaico + pergunta + logo no meio;
4 takes de alunos (~6 s) com título centralizado (faixa preta + palavra em caixa limão + traço);
final: a logo da DoctorFit se revela sobre o último take escurecendo e fica no preto."""
import re
from pathlib import Path
AQUI = Path(__file__).parent
GANCHO = 5.0
TAKES = [("take1.mp4", 6.0, "Seu corpo pede", "mais *cuidado*"),
         ("take2.mp4", 6.0, "Músculos e articulações", "mais *fortes*"),
         ("take3.mp4", 6.0, "Professor do seu lado", "em cada *treino*"),
         ("take4.mp4", 5.4, "Em 2027, comece", "por *você*")]
FIM = 3.0   # logo no preto
def caixa(s, i):
    return re.sub(r"\*(.+?)\*", lambda m: f'<span class="box"><i id="k{i}"></i><b>{m.group(1)}</b></span>', s)
H, A = [], []
a = lambda js: A.append("  " + js)

# ---------------- gancho: mosaico
H.append(f'<div id="limao" class="clip" data-start="0" data-duration="{GANCHO}" data-track-index="0"><div class="limao"></div></div>')
QUAD = [(0, 0, "dor1.mp4", 0.15, "0% 0%"), (540, 960, "dor2.mp4", 0.35, "100% 100%"),
        (540, 0, "dor3.mp4", 0.75, "100% 0%"), (0, 960, "dor4.mp4", 1.05, "0% 100%")]
for j, (x, y, src, t0, orig) in enumerate(QUAD, 1):
    H.append(f'<video id="q{j}" class="clip quad" src="assets/{src}" data-start="0" data-duration="{GANCHO}" data-track-index="{j}" muted playsinline style="left:{x}px; top:{y}px; transform-origin:{orig};"></video>')
    a(f'tl.fromTo("#q{j}", {{clipPath:"inset(0% 100% 100% 0%)"}}, {{clipPath:"inset(0% 0% 0% 0%)", duration:.9, ease:"power3.inOut"}}, {t0});'
      if orig.startswith("0% 0%") or orig.startswith("0% 100%") else
      f'tl.fromTo("#q{j}", {{clipPath:"inset(100% 0% 0% 100%)"}}, {{clipPath:"inset(0% 0% 0% 0%)", duration:.9, ease:"power3.inOut"}}, {t0});')
H.append(f'<div id="gt" class="clip" data-start="0" data-duration="{GANCHO}" data-track-index="8"><div class="sombra-meio" id="gs"></div><div class="frase meio">'
         f'<div class="l1" id="ga"><span>As dores marcaram</span></div><div class="l2" id="gb">seu {caixa("*2026?*", "g")}</div></div>'
         f'<img id="glogo" class="glogo" src="assets/logo.png"></div>')
a('tl.fromTo("#gs", {opacity:0}, {opacity:1, duration:.8}, 0.9);')
a('tl.fromTo("#ga", {opacity:0, y:-20}, {opacity:1, y:0, duration:.7, ease:"power3.out"}, 1.1);')
a('tl.fromTo("#gb", {opacity:0, y:50, scale:.92, filter:"blur(12px)"}, {opacity:1, y:0, scale:1, filter:"blur(0px)", duration:.8, ease:"power3.out"}, 1.4);')
a('tl.fromTo("#kg", {scaleX:0}, {scaleX:1, duration:.6, ease:"power3.inOut"}, 1.75);')
a('tl.fromTo("#glogo", {opacity:0, y:14, clipPath:"inset(0% 100% 0% 0%)"}, {opacity:1, y:0, clipPath:"inset(0% 0% 0% 0%)", duration:.9, ease:"power2.out"}, 2.4);')

# ---------------- takes dos alunos
t = GANCHO
H.append(f'<div id="sb" class="clip" data-start="{GANCHO}" data-duration="{sum(d for _, d, _, _ in TAKES):.2f}" data-track-index="2"><div class="sombra"></div></div>')
for i, (src, d, l1, l2) in enumerate(TAKES, 1):
    H.append(f'<video id="v{i}" class="clip vid" src="assets/{src}" data-start="{t:.2f}" data-duration="{d}" data-track-index="1" muted playsinline></video>')
    H.append(f'<div id="tx{i}" class="clip" data-start="{t:.2f}" data-duration="{d}" data-track-index="3"><div class="frase">'
             f'<div class="l1" id="a{i}"><span>{l1}</span></div><div class="l2" id="b{i}">{caixa(l2, i)}</div><div class="traco" id="c{i}"></div></div></div>')
    a(f'tl.fromTo("#v{i}", {{scale:1.06}}, {{scale:1, duration:.8, ease:"power2.out"}}, {t:.2f});')
    a(f'tl.fromTo("#a{i}", {{opacity:0, y:-20}}, {{opacity:1, y:0, duration:.8, ease:"power3.out"}}, {t + .3:.2f});')
    a(f'tl.fromTo("#b{i}", {{opacity:0, y:50, scale:.92, filter:"blur(12px)"}}, {{opacity:1, y:0, scale:1, filter:"blur(0px)", duration:.9, ease:"power3.out"}}, {t + .6:.2f});')
    a(f'tl.fromTo("#k{i}", {{scaleX:0}}, {{scaleX:1, duration:.7, ease:"power3.inOut"}}, {t + .95:.2f});')
    a(f'tl.fromTo("#c{i}", {{scaleX:0}}, {{scaleX:1, duration:.8, ease:"power2.inOut"}}, {t + 1.3:.2f});')
    t += d
ult = t - TAKES[-1][1]

# ---------------- final: escurece o último take e a logo se revela; depois fica no preto
FIM_INI = t - 1.6
H.append(f'<div id="preto" class="clip" data-start="{FIM_INI:.2f}" data-duration="{t + FIM - FIM_INI:.2f}" data-track-index="6"><div class="preto" id="pr"></div></div>')
H.append(f'<div id="flogo" class="clip" data-start="{FIM_INI:.2f}" data-duration="{t + FIM - FIM_INI:.2f}" data-track-index="7"><div class="fim">'
         f'<img id="fl" src="assets/logo.png"><div class="fsub" id="fs">AGENDE SUA AULA EXPERIMENTAL</div></div></div>')
a(f'tl.to("#tx4", {{opacity:0, duration:.6}}, {FIM_INI:.2f});')
a(f'tl.fromTo("#pr", {{opacity:0}}, {{opacity:1, duration:1.6, ease:"sine.inOut"}}, {FIM_INI:.2f});')
a(f'tl.fromTo("#fl", {{opacity:0, scale:.9, clipPath:"inset(0% 100% 0% 0%)"}}, {{opacity:1, scale:1, clipPath:"inset(0% 0% 0% 0%)", duration:1.1, ease:"power2.out"}}, {FIM_INI + .5:.2f});')
a(f'tl.fromTo("#fs", {{opacity:0, y:10}}, {{opacity:1, y:0, duration:.8, ease:"power2.out"}}, {FIM_INI + 1.3:.2f});')
H.append(f'<div id="canto" class="clip" data-start="{GANCHO}" data-duration="{FIM_INI + .6 - GANCHO:.2f}" data-track-index="9"><img id="cl" class="canto" src="assets/logo.png"></div>')
a(f'tl.fromTo("#cl", {{opacity:0}}, {{opacity:.95, duration:.8, ease:"sine.out"}}, {GANCHO + .3});')
a(f'tl.to("#cl", {{opacity:0, duration:.5}}, {FIM_INI:.2f});')
TOTAL = round(t + FIM, 2)
html = f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;800&family=Oswald:wght@500;700&display=swap" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:1080px; height:1920px; overflow:hidden; background:#0c0c0c; }}
#root {{ position:relative; width:1080px; height:1920px; overflow:hidden; color:#f8f8f8; }}
.vid {{ z-index:1; position:absolute; inset:0; width:1080px; height:1920px; object-fit:cover; }}
.quad {{ position:absolute; width:540px; height:960px; object-fit:cover; }}
.limao {{ position:absolute; inset:0; background:#ccf200; }}
.sombra {{ z-index:0; position:absolute; left:0; right:0; bottom:0; height:760px; background:linear-gradient(180deg, rgba(8,9,8,0) 0%, rgba(8,9,8,.45) 45%, rgba(8,9,8,.75) 100%); }}
.sombra-meio {{ position:absolute; left:0; right:0; top:700px; height:560px; background:linear-gradient(180deg, rgba(8,9,8,0), rgba(8,9,8,.55) 35%, rgba(8,9,8,.55) 65%, rgba(8,9,8,0)); }}
.frase {{ z-index:5; position:absolute; left:20px; right:20px; top:1400px; text-align:center; }}
.frase.meio {{ top:780px; }}
.l1 {{ margin-bottom:4px; }}
.l1 span {{ font-family:'Barlow Condensed', sans-serif; font-weight:700; font-size:78px; line-height:1.05; color:#ffffff; text-shadow:0 0 22px rgba(0,0,0,.85), 0 2px 6px rgba(0,0,0,.7); }}
.l2 {{ font-family:'Barlow Condensed', sans-serif; font-weight:800; font-size:128px; line-height:1.0; white-space:nowrap; transform-origin:center; color:#ffffff; text-shadow:0 0 26px rgba(0,0,0,.85), 0 3px 8px rgba(0,0,0,.7); }}
.box {{ position:relative; display:inline-block; }}
.box i {{ position:absolute; left:4px; right:4px; bottom:-8px; height:6px; border-radius:3px; background:#0c0c0c; transform-origin:left center; display:block; }}
.box b {{ position:relative; font-weight:800; color:#ccf200; }}
.traco {{ display:none; }}
.glogo {{ position:absolute; left:50%; top:1090px; width:300px; margin-left:-150px; filter:drop-shadow(0 4px 14px rgba(0,0,0,.6)); }}
.preto {{ position:absolute; inset:0; background:#0a0b0a; }}
.fim {{ position:absolute; left:0; right:0; top:860px; text-align:center; }}
.fim img {{ width:560px; }}
.fsub {{ margin-top:34px; font-family:Oswald, sans-serif; font-weight:500; font-size:34px; letter-spacing:.22em; color:#ccf200; }}
#sb {{ position:absolute; inset:0; z-index:2; }}
[id^=tx] {{ position:absolute; inset:0; z-index:5; }}
#canto {{ position:absolute; inset:0; z-index:6; }}
.canto {{ position:absolute; right:56px; top:150px; width:210px; filter:drop-shadow(0 2px 10px rgba(0,0,0,.65)); }}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920">
{chr(10).join(H)}
</div>
<script>
  window.__timelines = window.__timelines || {{}};
  const tl = gsap.timeline({{ paused: true }});
{chr(10).join(A)}
  window.__timelines["main"] = tl;
</script></body></html>"""
(AQUI / "index.html").write_text(html)
print("total", TOTAL)
