"""Meme PH: aviãozinho de papel. Texto de meme no topo (entra letra por letra), voo com o som do escritório,
pouso na logo do vidro com a legenda dourada e a tela da logo no final."""
import json
from pathlib import Path
AQUI = Path(__file__).parent
T = json.load(open(AQUI / "assets/tempos.json")); BASE, INI = T["total"], T["inicios"]
LOGO_INI, LOGO_DUR = round(BASE - 0.4, 2), 4.0
TOTAL = round(LOGO_INI + LOGO_DUR, 2)
POUSO = round(INI[-1] + 1.4, 2)
letras = lambda s: "".join(f'<span class="l">{c}</span>' if c != " " else " " for c in s)
def linha(pid, partes):   # partes: (texto, classe)
    return " ".join(f'<span class="pw {c}" id="{pid}{k}">{letras(p)}</span>' for k, (p, c) in enumerate(partes))
html = f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@700&family=Poppins:wght@600;700&display=swap" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:1080px; height:1920px; overflow:hidden; background:#070d1c; }}
#root {{ position:relative; width:1080px; height:1920px; overflow:hidden; font-family:Poppins, sans-serif; color:#fff; }}
#base {{ position:absolute; inset:0; width:1080px; height:1920px; object-fit:cover; }}
.sombra {{ position:absolute; left:0; right:0; top:0; height:620px; opacity:0;
   background:linear-gradient(180deg, rgba(7,13,28,.72) 0%, rgba(7,13,28,.38) 50%, rgba(7,13,28,0) 100%); }}
.topo {{ position:absolute; left:50px; right:50px; top:170px; text-align:center; font-family:Oswald, sans-serif; font-weight:700;
   font-size:96px; line-height:1.06; text-shadow:0 4px 18px rgba(0,0,0,.45); }}
.pw {{ display:inline-block; }} .l {{ display:inline-block; }} .ouro {{ color:#C9AD6E; }}
.leg {{ position:absolute; left:0; right:0; top:1500px; text-align:center; font-weight:700; font-size:60px; color:#C9AD6E; opacity:0; }}
.leg::before {{ content:""; position:absolute; left:50%; top:50%; width:760px; height:200px; transform:translate(-50%,-50%); z-index:-1;
   background:radial-gradient(closest-side, rgba(7,13,28,.55), rgba(7,13,28,0)); }}
#logo {{ position:absolute; inset:0; width:1080px; height:1920px; object-fit:cover; z-index:20; opacity:0; }}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920">
  <video id="base" class="clip" src="assets/base.mp4" data-start="0" data-duration="{BASE}" data-track-index="1" muted playsinline></video>
  <audio id="som" class="clip" src="assets/base.mp4" data-start="0" data-duration="{BASE}" data-track-index="5" data-volume="1"></audio>
  <div id="pov" class="clip" data-start="0" data-duration="{INI[2]:.2f}" data-track-index="3">
    <div class="sombra" id="sb"></div>
    <div class="topo"><div>{linha("a", [("POV:", "ouro")])}</div><div>{linha("b", [("VOCÊ", ""), ("É", ""), ("O", "")])}</div>
    <div>{linha("c", [("AVIÃOZINHO", "")])}</div><div>{linha("d", [("DA", ""), ("PHCONT", "ouro")])}</div></div>
  </div>
  <div id="fim" class="clip" data-start="{POUSO}" data-duration="{LOGO_INI + 0.6 - POUSO:.2f}" data-track-index="3"><div class="leg" id="leg">Pousou no lugar certo.</div></div>
  <video id="logo" class="clip" src="assets/logo_final_lento.mp4" data-start="{LOGO_INI}" data-duration="{LOGO_DUR}" data-track-index="6" muted playsinline></video>
</div>
<script>
window.__timelines = window.__timelines || {{}};
const tl = gsap.timeline({{ paused: true }});
tl.fromTo("#sb", {{opacity:0}}, {{opacity:1, duration:.5}}, 0.1);
const linhas = [["#a0", 0.2], ["#b0, #b1, #b2", 0.7], ["#c0", 1.2], ["#d0, #d1", 1.8]];
linhas.forEach(([s, q]) => tl.fromTo(s.split(", ").map(x => x + " .l").join(", "), {{opacity:0, y:22, scale:.85}}, {{opacity:1, y:0, scale:1, duration:.5, stagger:.045, ease:"power2.out"}}, q));
tl.to("#pov .topo, #sb", {{opacity:0, y:-18, duration:.5, ease:"power2.in"}}, {INI[2] - 0.55:.2f});
tl.fromTo("#leg", {{opacity:0, y:8}}, {{opacity:1, y:0, duration:.5, ease:"power2.out"}}, {POUSO + 0.1:.2f});
tl.fromTo("#logo", {{opacity:0}}, {{opacity:1, duration:.6, ease:"sine.inOut"}}, {LOGO_INI});
tl.set({{}}, {{}}, {TOTAL});
window.__timelines["main"] = tl;
</script></body></html>"""
(AQUI / "index.html").write_text(html)
print("duração", TOTAL, "pouso", POUSO)
