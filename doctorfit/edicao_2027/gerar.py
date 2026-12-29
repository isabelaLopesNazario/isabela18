"""DoctorFit: "Comece 2027 cuidando mais de você". Modelo: vídeo de referência de outra academia (estrutura só).
Gancho em mosaico limão (pessoas com dor), 4 takes de alunos com frase em 2 linhas, logo no preto."""
import json, sys
from pathlib import Path
AQUI = Path(__file__).parent
GANCHO = 0 if "--sem-gancho" in sys.argv else 5.0   # duração do gancho (mosaico)
TAKES = [("take1.mp4", 4.2, "Seu corpo merece", "mais *atenção*"),
         ("take2.mp4", 4.2, "Fortaleça seus músculos", "e *articulações*"),
         ("take3.mp4", 4.2, "Treine com acompanhamento", "profissional *por perto*"),
         ("take4.mp4", 3.6, "Comece 2027 cuidando", "mais de *você*")]
LOGO = 3.1
dest = lambda s: __import__("re").sub(r"\*(.+?)\*", r"<em>\1</em>", s)
H, A = [], []
a = lambda js: A.append("  " + js)
t = GANCHO
if GANCHO:
    H.append(f'<video id="gancho" class="clip" src="assets/gancho.mp4" data-start="0" data-duration="{GANCHO}" data-track-index="1" muted playsinline></video>')
for i, (src, d, l1, l2) in enumerate(TAKES, 1):
    H.append(f'<video id="v{i}" class="clip vid" src="assets/{src}" data-start="{t:.2f}" data-duration="{d}" data-track-index="1" muted playsinline></video>')
    H.append(f'<div id="tx{i}" class="clip" data-start="{t:.2f}" data-duration="{d}" data-track-index="3"><div class="frase">'
             f'<div class="l1" id="a{i}">{l1}</div><div class="l2" id="b{i}">{dest(l2)}</div></div></div>')
    a(f'tl.fromTo("#v{i}", {{scale:1.06}}, {{scale:1, duration:.7, ease:"power2.out"}}, {t:.2f});')
    a(f'tl.fromTo("#a{i}", {{opacity:0, y:30, filter:"blur(8px)"}}, {{opacity:1, y:0, filter:"blur(0px)", duration:.8, ease:"power2.out"}}, {t + .25:.2f});')
    a(f'tl.fromTo("#b{i}", {{opacity:0, y:40, filter:"blur(10px)"}}, {{opacity:1, y:0, filter:"blur(0px)", duration:.9, ease:"power2.out"}}, {t + .55:.2f});')
    t += d
H.append(f'<video id="logo" class="clip" src="assets/logo_final.mp4" data-start="{t:.2f}" data-duration="{LOGO}" data-track-index="2" muted playsinline></video>')
a(f'tl.fromTo("#logo", {{opacity:0}}, {{opacity:1, duration:.6, ease:"sine.inOut"}}, {t:.2f});')
TOTAL = round(t + LOGO, 2)
html = f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Oswald:wght@500;700&display=swap" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:1080px; height:1920px; overflow:hidden; background:#0c0c0c; }}
#root {{ position:relative; width:1080px; height:1920px; overflow:hidden; color:#f8f8f8; }}
video {{ position:absolute; inset:0; width:1080px; height:1920px; object-fit:cover; }}
.sombra {{ position:absolute; left:0; right:0; bottom:0; height:900px; background:linear-gradient(180deg, rgba(8,9,8,0) 0%, rgba(8,9,8,.35) 40%, rgba(8,9,8,.7) 100%); }}
.frase {{ position:absolute; left:40px; right:40px; top:1130px; text-align:center; text-shadow:0 4px 22px rgba(0,0,0,.55); }}
.l1 {{ font-family:Oswald, sans-serif; font-weight:500; font-size:58px; line-height:1.1; }}
.l2 {{ font-family:Anton, sans-serif; font-size:96px; white-space:nowrap; line-height:1.05; text-transform:none; }}
.l2 em {{ font-style:normal; color:#ccf200; }}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920">
{chr(10).join(H)}
<div id="sb" class="clip" data-start="{GANCHO}" data-duration="{t - GANCHO:.2f}" data-track-index="2"><div class="sombra"></div></div>
</div>
<script>
  window.__timelines = window.__timelines || {{}};
  const tl = gsap.timeline({{ paused: true }});
{chr(10).join(A)}
  window.__timelines["main"] = tl;
</script></body></html>"""
(AQUI / "index.html").write_text(html)
print("total", TOTAL)
