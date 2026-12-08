"""Vídeo DoctorFit: Katiara no 1º Desafio MTB Vila Mundéus. Visual editorial DoctorFit (Oswald + Playfair itálico limão,
rótulo "//", traço limão, cartão de vidro), contadores dos números da prova, fotos no final com dissolvência,
logo do bruto + botão. Gera index.html."""
import json
from pathlib import Path
AQUI = Path(__file__).parent
T = json.load(open(AQUI / "assets/tempos.json")); INI, BASE = T["inicios"], T["total"]
BAT = T["bat"]; X = 0.3       # fotos trocam NA BATIDA (8 batidas cada), dissolvência curta centrada no tempo forte
F = ["medalhas", "podio", "prof1", "prof2"]
FOTOS = [(nome, round(BASE + k * 8 * BAT - X / 2, 3), round(8 * BAT + X, 3)) for k, nome in enumerate(F)]
# sem piscada preta: a 1ª foto fica inteira ANTES do vídeo acabar; a última fica embaixo até a logo cobrir tudo
FOTOS[0] = (F[0], round(BASE - X - 0.05, 3), round(8 * BAT + X / 2 + X + 0.05, 3))
FOTOS[-1] = (F[-1], FOTOS[-1][1], round(FOTOS[-1][2] + 1.0, 3))
LOGO_INI = round(BASE + 32 * BAT - X / 2, 3); LOGO_DUR = 3.1; TOTAL = round(LOGO_INI + LOGO_DUR + 0.5, 2)
H, A = [], []
def a(js): A.append("  " + js)
def entra(sel, t0, y=18, d=0.9): a(f'tl.fromTo("{sel}", {{opacity:0, y:{y}}}, {{opacity:1, y:0, duration:{d}, ease:"pouso"}}, {t0:.2f});')
def sai(sel, t0, d=0.5): a(f'tl.to("{sel}", {{opacity:0, y:-10, duration:{d}, ease:"arranque"}}, {t0:.2f});')

# vídeo base
H.append(f'<video id="base" class="clip" src="assets/base.mp4" data-start="0" data-duration="{BASE}" data-track-index="1" muted playsinline></video>')
# 1) abertura
H.append(f'<div id="som-topo" class="clip sombra-baixo" data-start="0" data-duration="{INI[1] + 0.6}" data-track-index="3"></div>')
H.append(f'<div id="ab" class="clip bloco" style="top:1230px" data-start="0" data-duration="{INI[1] + 0.3}" data-track-index="4">'
         '<div class="rot">// DOCTORFIT NA TRILHA</div><div class="t1 m">Katiara encarou o</div><div class="t2 m">1º Desafio MTB</div>'
         '<div class="traco"></div><div class="sub">VILA MUNDÉUS · ANGELINA/SC</div></div>')
a('tl.fromTo("#som-topo", {opacity:0}, {opacity:1, duration:0.8, ease:"sine.inOut"}, 0);')
entra("#ab .rot", 0.3); entra("#ab .t1", 0.5, 24, 1.0); entra("#ab .t2", 0.8, 24, 1.0)
a('tl.fromTo("#ab .traco", {scaleX:0}, {scaleX:1, duration:0.9, ease:"ee80"}, 1.2);'); entra("#ab .sub", 1.4)
sai("#ab", INI[1] - 0.3); a(f'tl.to("#som-topo", {{opacity:0, duration:0.8, ease:"sine.inOut"}}, {INI[1]:.2f});')
# 2-4) números da prova (contadores)
NUM = [(1, 29, "KM", "de trilha", "km"), (3, 480, "M", "de subida", "m"), (4, 143, "", "de pura garra", "tempo")]
for k, (seg, val, uni, txt, tipo) in enumerate(NUM):
    t0 = INI[seg] + 0.25; t1 = {1: INI[3], 3: INI[4], 4: INI[6]}[seg] - 0.1   # cada número fica mais tempo (29 km atravessa 2 trechos; 2h23 os 2 antes do marido)
    dc = max(1.8, min(2.6, t1 - t0 - 1.0))   # contagem mais devagar (antes 1,6 s e passava rápido demais)
    H.append(f'<div id="sb{k}" class="clip sombra-baixo" data-start="{INI[seg]}" data-duration="{round(t1 - INI[seg] + 0.6, 2)}" data-track-index="3"></div>')
    H.append(f'<div id="n{k}" class="clip cartao" data-start="{round(t0 - 0.1, 2)}" data-duration="{round(t1 - t0 + 0.6, 2)}" data-track-index="4">'
             f'<div class="rot">// A PROVA</div><div class="num"><span class="v" id="v{k}">0</span><span class="u">{uni}</span></div>'
             f'<div class="txt">{txt}</div></div>')
    a(f'tl.fromTo("#sb{k}", {{opacity:0}}, {{opacity:1, duration:0.7, ease:"sine.inOut"}}, {INI[seg]:.2f});')
    entra(f"#n{k}", t0, 22, 0.9)
    fmt = "Math.floor(o.v/60) + 'h' + String(Math.round(o.v%60)).padStart(2,'0')" if tipo == "tempo" else "Math.round(o.v)"
    a(f'(() => {{ const o = {{v:0}}; tl.to(o, {{v:{val}, duration:{dc:.2f}, ease:"power2.out", onUpdate:() => {{ document.getElementById("v{k}").textContent = {fmt}; }}}}, {t0 + 0.2:.2f}); }})();')
    sai(f"#n{k}", t1 - 0.4); a(f'tl.to("#sb{k}", {{opacity:0, duration:0.6, ease:"sine.inOut"}}, {t1 - 0.2:.2f});')
# selfie do marido (trecho 7)
t0 = INI[6] + 0.3
H.append(f'<div id="mar" class="clip bloco" style="top:1520px" data-start="{t0:.2f}" data-duration="{INI[7] - t0 + 0.2:.2f}" data-track-index="5">'
         '<div class="rot">// PARCEIRO DE PROVA</div><div class="t1 m">Com quem mais apoia</div><div class="t2 m">sempre ao lado.</div></div>')
entra("#mar .rot", t0); entra("#mar .t1", t0 + 0.2, 22, 0.9); entra("#mar .t2", t0 + 0.45, 22, 0.9); sai("#mar", INI[7] - 0.35)
H.append(f'<div id="sbm" class="clip sombra-baixo" data-start="{INI[6]}" data-duration="{INI[7] - INI[6] + 0.4:.2f}" data-track-index="3"></div>')
a(f'tl.fromTo("#sbm", {{opacity:0}}, {{opacity:1, duration:0.6, ease:"sine.inOut"}}, {INI[6]:.2f}); tl.to("#sbm", {{opacity:0, duration:0.5}}, {INI[7] - 0.1:.2f});')
# fotos
TXT = {
 "medalhas": '<div class="rot">// NOSSA ALUNA</div><div class="t1">Katiara</div><div class="selo">5º LUGAR</div><div class="t2 m" style="margin-top:14px">na dupla mista amador</div>',
 "podio": '<div class="t1 m">O treino</div><div class="t2 m">virou pódio!</div>',
 "prof1": '<div class="rot">// DE VOLTA À DOCTORFIT</div><div class="t1 m">Da DoctorFit</div><div class="t2 m">para o pódio.</div>',
 "prof2": '<div class="t1 m">Parabéns,</div><div class="t2">Katiara!</div><div class="sub">VOCÊ É INSPIRAÇÃO PARA TODOS NÓS</div>'}
for k, (nome, t0, d) in enumerate(FOTOS):
    z = 10 + k
    if nome == "podio":   # foto inteira (horizontal 3:4) sobre fundo desfocado da mesma foto, aluna marcada
        H.append(f'<div id="f{k}" class="clip foto-box" style="z-index:{z}" data-start="{t0}" data-duration="{round(d, 2)}" data-track-index="{5 + k}">'
                 '<img class="podio" src="assets/podio.jpg">'
                                  f'<div class="bloco centro" style="top:1440px">{TXT[nome]}</div></div>')
    else:
        pos = {"medalhas": "50% 40%", "prof1": "50% 35%", "prof2": "52% 40%"}[nome]
        H.append(f'<div id="f{k}" class="clip foto-box" style="z-index:{z}" data-start="{t0}" data-duration="{round(d, 2)}" data-track-index="{5 + k}">'
                 f'<img class="foto" src="assets/{nome}.jpg" style="object-position:{pos}"><div class="sombra-foto"></div>'
                 f'<div class="bloco{" centro" if nome.startswith("prof") else ""}" style="top:{1300 if nome != "medalhas" else 1270}px">{TXT[nome]}</div></div>')
    a(f'tl.fromTo("#f{k}", {{opacity:0}}, {{opacity:1, duration:{X}, ease:"sine.inOut"}}, {t0:.2f});')
    a(f'tl.fromTo("#f{k} img:not(.fundo-desf)", {{scale:1.0}}, {{scale:1.04, duration:{d}, ease:"none"}}, {t0:.2f});')
    filhos = ["rot", "t1", "selo", "t2", "sub"]
    for j, c in enumerate(filhos):
        entra(f"#f{k} .bloco .{c}", t0 + 0.45 + j * 0.22, 20, 0.8)
# logo + botão
H.append(f'<video id="logo" class="clip" src="assets/logo_final.mp4" data-start="{LOGO_INI}" data-duration="{LOGO_DUR + 0.4}" data-track-index="20" muted playsinline></video>')
H.append(f'<div id="btn" class="clip botao" data-start="{LOGO_INI}" data-duration="{LOGO_DUR + 0.4}" data-track-index="21">AGENDE SUA AULA EXPERIMENTAL!</div>')
a(f'tl.fromTo("#logo", {{opacity:0}}, {{opacity:1, duration:0.8, ease:"sine.inOut"}}, {LOGO_INI:.2f});')
entra("#btn", LOGO_INI + 0.9, 16, 0.8)

css = """
* { margin:0; padding:0; box-sizing:border-box; }
html, body { width:1080px; height:1920px; overflow:hidden; background:#0c0c0c; }
#root { position:relative; width:1080px; height:1920px; overflow:hidden; font-family:Poppins, sans-serif; color:#F8F8F8; }
#base { position:absolute; inset:0; width:1080px; height:1920px; object-fit:cover; }
.sombra-topo { position:absolute; left:0; right:0; top:0; height:900px; opacity:0;
  background:linear-gradient(180deg, rgba(8,9,8,.78) 0%, rgba(8,9,8,.5) 45%, rgba(8,9,8,0) 100%); }
.sombra-baixo { position:absolute; left:0; right:0; bottom:0; height:620px; opacity:0;
  background:linear-gradient(0deg, rgba(8,9,8,.38) 0%, rgba(8,9,8,.18) 50%, rgba(8,9,8,0) 100%); }   /* sombra leve (a forte ficou feia) */
.bloco { position:absolute; left:110px; right:110px; }
.rot { font-weight:600; font-size:26px; letter-spacing:.28em; color:#CCF200; margin-bottom:18px; opacity:0; }
.t1 { font-family:Oswald, sans-serif; font-weight:700; text-transform:uppercase; font-size:118px; line-height:1.0; opacity:0;
  text-shadow:0 2px 8px rgba(0,0,0,.6), 0 4px 28px rgba(0,0,0,.45); }
.t2 { font-family:'Playfair Display', serif; font-style:italic; font-weight:700; font-size:118px; line-height:1.05; color:#CCF200; opacity:0;
  text-shadow:0 2px 8px rgba(0,0,0,.6), 0 4px 28px rgba(0,0,0,.45); }
.t1.m { font-size:88px; } .t2.m { font-size:86px; }
.bloco.centro { text-align:center; }
.traco { width:110px; height:7px; border-radius:4px; background:#CCF200; margin:26px 0 22px; transform-origin:left center; }
.sub { font-weight:500; font-size:30px; letter-spacing:.18em; color:rgba(248,248,248,.9); opacity:0; margin-top:14px; }
.cartao { position:absolute; left:110px; bottom:420px; padding:24px 34px 28px; border-radius:22px; opacity:0;
  background:rgba(12,12,12,.5); border:1.5px solid rgba(204,242,0,.55); }   /* sem desfoque: o blur virava um retângulo borrado na troca de cena */
.cartao .rot { opacity:1; margin-bottom:6px; }
.num { display:flex; align-items:flex-end; gap:14px; }
.num .v { font-family:Oswald, sans-serif; font-weight:700; font-size:140px; line-height:.95; color:#CCF200; }
.num .u { font-family:Oswald, sans-serif; font-weight:700; font-size:52px; line-height:1; margin-bottom:15px; }
.cartao .txt { font-family:'Playfair Display', serif; font-style:italic; font-weight:500; font-size:40px; margin-top:2px; }
.foto-box { position:absolute; inset:0; opacity:0; overflow:hidden; background:#0c0c0c; }
.foto { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; transform-origin:50% 40%; }
.sombra-foto { position:absolute; inset:0; background:linear-gradient(180deg, rgba(8,9,8,0) 62%, rgba(8,9,8,.22) 80%, rgba(8,9,8,.38) 100%); }
.selo { display:inline-block; background:#CCF200; color:#0c0c0c; font-family:Oswald, sans-serif; font-weight:700; font-size:64px; padding:6px 26px 10px;
  border-radius:12px; margin-top:16px; opacity:0; }
.fundo-desf { position:absolute; inset:-40px; width:1160px; height:2000px; object-fit:cover; filter:blur(36px) brightness(.75); }
.podio { position:absolute; left:0; top:130px; width:1080px; height:1440px; object-fit:cover; transform-origin:75% 50%; }
.anel { position:absolute; left:723px; top:896px; width:160px; height:160px; border-radius:50%; border:6px solid #CCF200; opacity:0;
  box-shadow:0 0 0 4px rgba(12,12,12,.35); }
.linha { position:absolute; left:801px; top:1056px; width:4px; height:300px; background:#CCF200; transform-origin:top center; }
.marca { position:absolute; left:700px; top:1356px; width:206px; text-align:center; background:#CCF200; color:#0c0c0c; font-family:Oswald, sans-serif;
  font-weight:700; font-size:44px; letter-spacing:.08em; padding:4px 0 8px; border-radius:10px; opacity:0; }
#logo { position:absolute; inset:0; width:1080px; height:1920px; object-fit:cover; z-index:30; opacity:0; }
.botao { position:absolute; left:110px; right:110px; top:1480px; z-index:31; text-align:center; background:#CCF200; color:#0c0c0c; font-family:Oswald, sans-serif;
  font-weight:700; font-size:50px; padding:20px 0 24px; border-radius:16px; opacity:0; }
"""
html = f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="UTF-8" /><meta name="viewport" content="width=1080, height=1920" />
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&family=Playfair+Display:ital,wght@1,500;1,700&family=Poppins:wght@400;500;600&display=swap" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/CustomEase.min.js"></script>
<style>{css}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920">
{chr(10).join("  " + x for x in H)}
</div>
<script>
gsap.registerPlugin(CustomEase);
const curva = (n, o, i) => CustomEase.create(n, `M0,0 C${{o}},0 ${{1 - i}},1 1,1`);
curva("ee80", .8, .8); curva("pouso", .33, .85); curva("arranque", .85, .33);
window.__timelines = window.__timelines || {{}};
const tl = gsap.timeline({{ paused: true }});
{chr(10).join(A)}
tl.set({{}}, {{}}, {TOTAL});
window.__timelines["main"] = tl;
</script></body></html>"""
(AQUI / "index.html").write_text(html)
print("duração", TOTAL, "| fotos", FOTOS, "| logo", LOGO_INI)
