"""Carrossel DoctorFit: treino na terceira idade (texto da cliente, em frases curtas).
Pedido da cliente: foto só nos slides 1, 8 e 9 (fotos de alunos que ELA enviou, com pouca sombra); slides 2 a 7 sem foto,
no fundo da marca, com as frases espalhadas pelos cantos em caixinhas (nada de "bloco de artigo"). Nenhuma foto da senhora.
Gera carrossel.html (um slide por ?s=N); render.cjs transforma em PNGs 1080x1350 em final/."""
import html
from pathlib import Path

AQUI = Path(__file__).parent
LOGO = "../../../.claude/skills/doctorfit/assets/logo_transparente.png"
EXT, ESTEIRA = "capa_aluno.jpg", "final_esteira.jpg"     # fotos enviadas pela cliente
CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#0c0c0c" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'

# título: linhas ("texto", estilo): "b" caixa preta, "l" caixa limão, "s" serifada itálica limão
SLIDES = [
    dict(foto=EXT, zoom=1.0, pos="50% 30%", rot="TERCEIRA IDADE", onde="baixo-esq", gira=-2,
         tit=[("TREINAR NA", "b"), ("TERCEIRA IDADE", "l"), ("não é só saúde.", "s"), ("É NECESSIDADE", "b"), ("PARA VIVER MELHOR!", "l")],
         adesivos=[("cima-dir", "Entenda como o exercício transforma o envelhecimento →", False)]),
    dict(marca="IDADE", rot="TREINO DOCTORFIT", onde="centro", gira=-2,
         tit=[("TREINO NA", "b"), ("melhor idade", "s")],
         cantos=[("cima-esq", "FORÇA"), ("cima-dir", "EQUILÍBRIO"), ("baixo-esq", "AUTONOMIA"), ("baixo-dir", "QUALIDADE DE VIDA")]),
    dict(marca="FORÇA", rot="PERDA MUSCULAR", onde="cima-esq", gira=-1.5,
         tit=[("VOCÊ SABIA?", "l"), ("COM OS ANOS", "b"), ("PERDEMOS", "b"), ("massa muscular.", "s")],
         adesivos=[("meio-dir", "Menos músculo = menos força para as atividades do dia a dia", False),
                   ("baixo-esq", "O treino de força combate essa perda e preserva a capacidade funcional", True)]),
    dict(marca="EQUILÍBRIO", rot="PREVENÇÃO DE QUEDAS", onde="cima-esq", gira=1.5,
         tit=[("MAIS EQUILÍBRIO,", "b"), ("MAIS SEGURANÇA!", "l")],
         chips=("meio-dir", ["Estabilidade corporal", "Coordenação motora", "Controle dos movimentos"]),
         adesivos=[("baixo-esq", "Menos risco de quedas e mais segurança ao caminhar e nas tarefas do dia", True)]),
    dict(marca="SAÚDE", rot="SAÚDE DO CORPO", onde="cima-esq", gira=-1.5,
         tit=[("OS BENEFÍCIOS VÃO", "b"), ("muito além", "s"), ("DOS MÚSCULOS!", "l")],
         chips=("baixo-dir", ["Saúde cardiovascular", "Controle da pressão arterial", "Saúde óssea", "Sensibilidade à insulina", "Capacidade respiratória"])),
    dict(marca="AUTONOMIA", rot="INDEPENDÊNCIA", onde="baixo-esq", gira=-2,
         tit=[("O OBJETIVO É", "b"), ("FAZER SOZINHO", "l"), ("o que faz parte da vida.", "s")],
         chips=("cima-dir", ["Levantar da cadeira", "Subir escadas", "Caminhar", "Carregar objetos", "Tarefas de casa"])),
    dict(marca="MENTE", rot="SAÚDE MENTAL", onde="cima-esq", gira=2,
         tit=[("CUIDAR DO CORPO", "b"), ("É CUIDAR DA", "b"), ("MENTE!", "l")],
         chips=("baixo-dir", ["Melhora do humor", "Menos ansiedade", "Bem-estar emocional", "Sono de qualidade", "Mais disposição"])),
    dict(foto=EXT, zoom=1.25, pos="40% 34%", rot="CONCLUSÃO", onde="baixo-esq", gira=-1.5,
         tit=[("ENVELHECER É NATURAL.", "b"), ("Perder a autonomia", "s"), ("NÃO PRECISA SER.", "l")],
         adesivos=[("cima-dir", "Treino planejado para cada pessoa preserva saúde, força e independência", True)]),
    dict(foto=ESTEIRA, zoom=1.0, pos="50% 38%", rot="DOCTORFIT", onde="baixo-centro", gira=0, final=True,
         tit=[("NUNCA É TARDE", "b"), ("para começar.", "s")],
         adesivos=[("cima-dir", "Movimento é qualidade de vida em todas as idades 💚", False)]),
]
N = len(SLIDES)
POS = {"cima-esq": "left:56px;top:150px", "cima-dir": "right:56px;top:150px;text-align:right",
       "meio-esq": "left:56px;top:620px", "meio-dir": "right:56px;top:560px;text-align:right",
       "baixo-esq": "left:56px;bottom:90px", "baixo-dir": "right:56px;bottom:90px;text-align:right",
       "baixo-centro": "left:0;right:0;bottom:200px;text-align:center", "centro": "left:0;right:0;top:430px;text-align:center"}
CANTO = {"cima-esq": "left:56px;top:150px", "cima-dir": "right:56px;top:150px", "baixo-esq": "left:56px;bottom:90px", "baixo-dir": "right:56px;bottom:90px"}

def linha(t, e):
    if e == "s":
        return f'<div class="ln"><span class="ser">{html.escape(t)}</span></div>'
    return f'<div class="ln"><span class="cx {"lima" if e == "l" else ""}">{html.escape(t)}</span></div>'

partes = []
for i, S in enumerate(SLIDES, 1):
    com_foto = "foto" in S
    if com_foto:
        z = S["zoom"]
        fundo = (f'<img class="foto" src="fotos/{S["foto"]}" style="object-position:{S["pos"]};width:{z * 100}%;height:{z * 100}%;'
                 f'left:{-(z - 1) * 50}%;top:{-(z - 1) * 40}%"><div class="luz"></div>')
    else:   # sem foto: fundo da marca, palavra gigante vazada e número grande
        fundo = (f'<div class="grafite"></div><div class="marca">{html.escape(S["marca"])}</div>'
                 f'<div class="numgrande">{i:02d}</div><div class="grao"></div>')
    curva = ('<svg class="curva" viewBox="0 0 1080 1350"><path d="M1100 1130 C 1030 1170, 960 1250, 925 1380" stroke="#ccf200" stroke-width="14" fill="none" stroke-linecap="round"/></svg>'
             if i % 2 else
             '<svg class="curva" viewBox="0 0 1080 1350"><path d="M-20 1130 C 50 1170, 120 1250, 155 1380" stroke="#ccf200" stroke-width="14" fill="none" stroke-linecap="round"/></svg>')
    topo = f'<div class="topo"><img src="{LOGO}"><div class="num">{i:02d}/{N:02d}</div></div>'
    titulo = (f'<div class="titulo {"grande" if S["onde"] == "centro" else ""}" style="{POS[S["onde"]]};transform:rotate({S["gira"]}deg)">'
              f'<div class="rot"><b>//</b> {S["rot"]}</div>' + "".join(linha(t, e) for t, e in S["tit"]) + '</div>')
    extra = ""
    for onde, txt, check in S.get("adesivos", []):
        extra += f'<div class="adesivo" style="{POS[onde]}">{f"<i>{CHECK}</i>" if check else ""}<span>{html.escape(txt)}</span></div>'
    if S.get("chips"):
        onde, itens = S["chips"]
        extra += f'<div class="chips" style="{POS[onde]}">' + "".join(f'<div class="chip"><i>{CHECK}</i>{html.escape(c)}</div>' for c in itens) + '</div>'
    for onde, palavra in S.get("cantos", []):
        extra += f'<div class="canto" style="{CANTO[onde]}">{palavra}</div>'
    if S.get("final"):
        extra += '<div class="botao">AGENDE SUA AULA EXPERIMENTAL!</div><div class="assina">DOCTORFIT — MOVIMENTO PARA A VIDA TODA</div>'
    if i == 1:
        extra += '<div class="arraste">arraste <b>→</b></div>'
    partes.append(f'<section class="s" id="s{i}">{fundo}{curva}{topo}{titulo}{extra}</section>')

GRAO = ("url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'>"
        "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/>"
        "<feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .09 0'/></filter>"
        "<rect width='100%' height='100%' filter='url(%23n)'/></svg>\")")
CSS = """
@import url('https://fonts.googleapis.com/css2?family=Anton&family=Oswald:wght@600;700&family=Playfair+Display:ital,wght@1,700&family=Poppins:wght@500;600;700;800&display=swap');
* { margin:0; padding:0; box-sizing:border-box; }
html, body { width:1080px; height:1350px; overflow:hidden; background:#0c0c0c; }
.s { position:absolute; inset:0; display:none; overflow:hidden; color:#f8f8f8; font-family:Poppins, sans-serif; }
.s.on { display:block; }
.foto { position:absolute; width:100%; height:100%; object-fit:cover; }
.luz { position:absolute; inset:0; background:linear-gradient(180deg, rgba(12,12,12,.45) 0%, rgba(12,12,12,0) 14%),
   radial-gradient(ellipse 120% 90% at 50% 45%, rgba(12,12,12,0) 60%, rgba(12,12,12,.35) 100%); }
.grafite { position:absolute; inset:0; background:radial-gradient(ellipse 90% 70% at 70% 35%, #262b20 0%, #141612 55%, #070807 100%); }
.marca { position:absolute; left:-30px; right:-30px; top:50%; margin-top:-170px; text-align:center; font-family:Anton, sans-serif; font-size:330px;
   line-height:1; color:transparent; -webkit-text-stroke:3px rgba(204,242,0,.16); transform:rotate(-8deg); white-space:nowrap; }
.numgrande { position:absolute; right:40px; bottom:180px; font-family:'Playfair Display', serif; font-style:italic; font-size:300px; line-height:1;
   color:rgba(248,248,248,.05); }
.grao { position:absolute; inset:0; background:""" + GRAO + """; pointer-events:none; }
.curva { position:absolute; inset:0; pointer-events:none; }
.topo { position:absolute; left:56px; right:56px; top:52px; display:flex; justify-content:space-between; align-items:center; }
.topo img { height:42px; filter:drop-shadow(0 2px 8px rgba(0,0,0,.5)); }
.topo .num { font-size:22px; font-weight:700; letter-spacing:.14em; color:#fff; text-shadow:0 2px 8px rgba(0,0,0,.6); }
.titulo { position:absolute; max-width:940px; }
.rot { display:inline-block; font-size:20px; font-weight:700; letter-spacing:.24em; background:#0c0c0c; color:#fff; padding:8px 14px; margin-bottom:10px;
   border-radius:6px; border:1px solid rgba(255,255,255,.15); }
.rot b { color:#ccf200; }
.grande .cx { font-size:110px; } .grande .ser { font-size:124px; } .grande .rot { font-size:26px; }
.ln { margin:4px 0; }
.cx { display:inline-block; font-family:Oswald, sans-serif; font-weight:700; text-transform:uppercase; font-size:64px; line-height:1.08;
   background:#0c0c0c; color:#fff; padding:4px 18px 8px; border-radius:6px; box-shadow:0 8px 24px rgba(0,0,0,.3); border:1px solid rgba(255,255,255,.08); }
.cx.lima { background:#ccf200; color:#0c0c0c; border:none; }
.ser { display:inline-block; font-family:'Playfair Display', serif; font-style:italic; font-weight:700; font-size:70px; line-height:1.05;
   color:#ccf200; text-shadow:0 3px 0 #0c0c0c, 0 6px 22px rgba(0,0,0,.75); padding:0 6px; }
.adesivo { position:absolute; max-width:520px; display:flex; align-items:flex-start; gap:14px; text-align:left;
   background:rgba(12,12,12,.9); border:2px solid rgba(204,242,0,.6); border-radius:18px; padding:18px 22px; font-size:28px; font-weight:600; line-height:1.3;
   box-shadow:0 10px 30px rgba(0,0,0,.35); }
.adesivo i, .chip i { flex:none; width:32px; height:32px; border-radius:50%; background:#ccf200; display:grid; place-items:center; margin-top:1px; }
.adesivo i svg, .chip i svg { width:20px; height:20px; }
.chips { position:absolute; display:flex; flex-direction:column; gap:12px; align-items:flex-start; }
.chips[style*="right"] { align-items:flex-end; }
.chip { display:inline-flex; align-items:center; gap:12px; background:rgba(12,12,12,.9); border:1px solid rgba(255,255,255,.12); border-radius:40px;
   padding:10px 22px 10px 12px; font-size:28px; font-weight:600; box-shadow:0 8px 22px rgba(0,0,0,.3); }
.canto { position:absolute; font-family:Oswald, sans-serif; font-weight:700; font-size:40px; letter-spacing:.04em; color:#0c0c0c; background:#ccf200;
   padding:6px 18px 8px; border-radius:6px; }
.canto:nth-of-type(even) { background:transparent; color:#ccf200; border:2px solid #ccf200; }
.botao { position:absolute; left:50%; bottom:60px; width:760px; margin-left:-380px; text-align:center; background:#ccf200; color:#0c0c0c;
   font-family:Oswald, sans-serif; font-weight:700; font-size:40px; padding:14px 0 16px; border-radius:14px; }
.assina { position:absolute; left:0; right:0; bottom:22px; text-align:center; font-size:18px; font-weight:700; letter-spacing:.22em; color:#fff; text-shadow:0 2px 8px rgba(0,0,0,.7); }
.arraste { position:absolute; right:56px; bottom:44px; font-size:22px; font-weight:700; letter-spacing:.2em; text-transform:uppercase;
   background:#0c0c0c; padding:8px 14px; border-radius:6px; }
.arraste b { color:#ccf200; }
"""
(AQUI / "carrossel.html").write_text(f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head><body>
{chr(10).join(partes)}
<script>document.getElementById("s" + (new URLSearchParams(location.search).get("s") || "1")).classList.add("on");</script>
</body></html>""")
print(N, "slides")
