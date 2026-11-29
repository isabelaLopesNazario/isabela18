"""DoctorFit: treino na melhor idade. Vídeo calmo: trechos dos exercícios com dissolvência, título suave no começo,
um cartão discreto por exercício (nome + benefício), frase final no abraço e a tela da logo do bruto com a chamada."""
import json
from pathlib import Path

AQUI = Path(__file__).parent
T = json.load(open(AQUI / "assets/tempos.json"))
INI, DUR, BASE = T["inicios"], T["duracoes"], T["total"]
LOGO_INI, LOGO_DUR = round(BASE - 0.5, 2), 3.1
TOTAL = round(LOGO_INI + LOGO_DUR, 2)

# (nome, benefício com *palavra* em destaque) por trecho; o 1º trecho leva o título de abertura, o último o abraço
CARTOES = {1: ("AGACHAMENTO NA CAIXA", "sentar e levantar com *segurança*"),
           2: ("FORÇA NOS BRAÇOS", "postura e *firmeza*"),
           3: ("OMBROS E EQUILÍBRIO", "movimento com *controle*"),
           4: ("ESTABILIDADE DE COLUNA E RESPIRAÇÃO", ""),
           5: ("EQUILÍBRIO", "passos mais *firmes*"),
           6: ("HIDRATAÇÃO", "cuidado em cada *pausa*")}
dest = lambda s: __import__("re").sub(r"\*(.+?)\*", r"<em>\1</em>", s)

H, A = [], []
def a(js): A.append("  " + js)
# abertura
H.append(f'<div id="abre" class="clip" data-start="0" data-duration="{INI[1] + 0.3}" data-track-index="3">'
         '<div class="sombra-topo" id="abre-s"></div><div class="abre"><div class="tag" id="abre-tag"><b>//</b> DOCTORFIT</div>'
         '<div class="abre-t" id="abre-t1">TREINO NA</div><div class="abre-t ser" id="abre-t2">melhor idade</div>'
         '<div class="traco" id="abre-tr"></div><div class="abre-sub" id="abre-sub">força, equilíbrio e autonomia</div></div></div>')
a('tl.fromTo("#abre-s", {opacity:0}, {opacity:1, duration:1.0, ease:"sine.out"}, 0.2);')
for k, (sel, q) in enumerate([("#abre-tag", 0.4), ("#abre-t1", 0.7), ("#abre-t2", 1.1), ("#abre-sub", 1.7)]):
    a(f'tl.fromTo("{sel}", {{opacity:0, y:16}}, {{opacity:1, y:0, duration:1.0, ease:"power2.out"}}, {q});')
a('tl.fromTo("#abre-tr", {scaleX:0}, {scaleX:1, duration:1.0, ease:"power2.inOut"}, 1.5);')
a(f'tl.to("#abre .abre, #abre-s", {{opacity:0, y:-10, duration:.7, ease:"power2.in"}}, {INI[1] - 0.4:.2f});')
# cartões dos exercícios
for i, (nome, ben) in CARTOES.items():
    ini, fim = INI[i] + 0.5, INI[i] + DUR[i] - 0.5
    H.append(f'<div id="ex{i}" class="clip" data-start="{ini:.2f}" data-duration="{fim - ini:.2f}" data-track-index="3">'
             f'<div class="faixa"><div class="cartao" id="cx{i}"><div class="num">{i:02d}</div><div><div class="nome">{nome}</div>' + (f'<div class="ben">{dest(ben)}</div>' if ben else '') + '</div></div></div></div>')
    a(f'tl.fromTo("#cx{i}", {{opacity:0, y:16}}, {{opacity:1, y:0, duration:.9, ease:"power2.out"}}, {ini + 0.1:.2f});')
    a(f'tl.to("#cx{i}", {{opacity:0, y:10, duration:.6, ease:"power2.in"}}, {fim - 0.62:.2f});')
# abraço
ih = INI[-1]
H.append(f'<div id="fim" class="clip" data-start="{ih:.2f}" data-duration="{BASE - ih:.2f}" data-track-index="3">'
         '<div class="sombra-baixo" id="fim-s"></div><div class="fim-t" id="fim-t">Nunca é tarde<br>para <em>começar.</em></div></div>')
a(f'tl.fromTo("#fim-s", {{opacity:0}}, {{opacity:1, duration:1.0}}, {ih + 0.3:.2f});')
a(f'tl.fromTo("#fim-t", {{opacity:0, y:16}}, {{opacity:1, y:0, duration:1.1, ease:"power2.out"}}, {ih + 0.5:.2f});')
# logo + chamada
H.append(f'<video id="logo" class="clip" src="assets/logo_final.mp4" data-start="{LOGO_INI}" data-duration="{LOGO_DUR}" data-track-index="6" muted playsinline></video>')
H.append(f'<div id="cta" class="clip" data-start="{LOGO_INI}" data-duration="{LOGO_DUR}" data-track-index="7"><div class="cta" id="cta-b">AGENDE SUA AULA EXPERIMENTAL!</div></div>')
a(f'tl.fromTo("#logo", {{opacity:0}}, {{opacity:1, duration:.8, ease:"sine.inOut"}}, {LOGO_INI});')
a(f'tl.fromTo("#cta-b", {{opacity:0, y:12}}, {{opacity:1, y:0, duration:.9, ease:"power2.out"}}, {LOGO_INI + 0.9:.2f});')

html = f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@600;700&family=Playfair+Display:ital,wght@1,600&family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:1080px; height:1920px; overflow:hidden; background:#0c0c0c; }}
#root {{ position:relative; width:1080px; height:1920px; overflow:hidden; font-family:Poppins, sans-serif; color:#f8f8f8; }}
#base {{ position:absolute; inset:0; width:1080px; height:1920px; object-fit:cover; }}
.sombra-topo {{ position:absolute; left:0; right:0; top:0; height:1050px; background:linear-gradient(180deg, rgba(12,12,12,.9) 0%, rgba(12,12,12,.82) 50%, rgba(12,12,12,.4) 80%, rgba(12,12,12,0) 100%); }}
.sombra-baixo {{ position:absolute; left:0; right:0; bottom:0; height:900px; background:linear-gradient(0deg, rgba(12,12,12,.8) 0%, rgba(12,12,12,.45) 50%, rgba(12,12,12,0) 100%); }}
.abre {{ position:absolute; left:0; right:0; top:300px; text-align:center; }}
.tag {{ font-weight:600; font-size:26px; letter-spacing:.3em; color:#f8f8f8; }} .tag b {{ color:#CCF200; }}
.abre-t {{ font-family:Oswald, sans-serif; font-weight:700; font-size:110px; line-height:1; margin-top:22px; letter-spacing:.01em; }}
.abre-t.ser {{ font-family:'Playfair Display', serif; font-style:italic; font-weight:600; font-size:118px; color:#CCF200; margin-top:4px; }}
.traco {{ width:120px; height:6px; background:#CCF200; margin:26px auto 0; border-radius:3px; }}
.abre-sub {{ font-size:36px; font-weight:500; margin-top:22px; color:rgba(248,248,248,.92); }}
.faixa {{ position:absolute; left:0; right:0; top:1230px; text-align:center; }}
.cartao {{ display:inline-flex; text-align:left; align-items:center; gap:26px; padding:24px 34px 24px 26px; border-radius:24px;
   background:rgba(12,12,12,.86); border:1.5px solid rgba(204,242,0,.55); box-shadow:0 12px 40px rgba(0,0,0,.35); }}
.num {{ font-family:Oswald, sans-serif; font-weight:700; font-size:58px; color:#CCF200; line-height:1; }}
.nome {{ font-family:Oswald, sans-serif; font-weight:700; font-size:48px; letter-spacing:.02em; line-height:1.05; }}
.ben {{ font-size:34px; font-weight:500; color:rgba(248,248,248,.9); margin-top:4px; }}
.ben em, .fim-t em {{ font-family:'Playfair Display', serif; font-style:italic; font-weight:600; color:#CCF200; }}
.fim-t {{ position:absolute; left:0; right:0; top:1300px; text-align:center; font-family:Oswald, sans-serif; font-weight:700; font-size:92px; line-height:1.08; }}
.fim-t em {{ font-size:100px; }}
#logo {{ position:absolute; inset:0; width:1080px; height:1920px; object-fit:cover; z-index:20; opacity:0; }}
#cta {{ position:absolute; inset:0; z-index:21; }}
.cta {{ position:absolute; left:50%; top:1120px; width:820px; margin-left:-410px; text-align:center; background:#CCF200; color:#0c0c0c; font-family:Oswald, sans-serif;
   font-weight:700; font-size:50px; letter-spacing:.02em; padding:20px 0 22px; border-radius:14px; }}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920">
  <video id="base" class="clip" src="assets/base.mp4" data-start="0" data-duration="{BASE}" data-track-index="1" muted playsinline></video>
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
print("duração", TOTAL)
