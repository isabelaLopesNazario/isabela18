"""Carrossel DoctorFit: treino na terceira idade (texto da cliente). Gera carrossel.html (um slide por ?s=N);
render.cjs transforma em PNGs 1080x1350 em final/."""
import html, re
from pathlib import Path

AQUI = Path(__file__).parent
LOGO = "../../../.claude/skills/doctorfit/assets/logo_transparente.png"

def tit(t):   # *palavra* = serifada itálica limão
    return re.sub(r"\*(.+?)\*", r'<span class="serif">\1</span>', html.escape(t))
def txt(t):   # **palavra** = negrito limão
    return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", html.escape(t))

SLIDES = [
    dict(tipo="capa", foto="capa_aluno.jpg", pos="50% 56%", rot="TERCEIRA IDADE",
         t1="Treinar na terceira idade não é apenas uma questão de saúde.", t2="É uma necessidade para viver melhor!",
         sub="Entenda como o exercício físico transforma o envelhecimento e contribui para a qualidade de vida."),
    dict(tipo="frase", foto="abertura.jpg", pos="50% 70%", l1="Treino na", l2="melhor idade", sub="força, equilíbrio e autonomia"),
    dict(foto="perda.jpg", pos="50% 42%", alt=700, zoom=1.0, rot="PREVENÇÃO DA PERDA MUSCULAR",
         t="Você sabia que perdemos *massa muscular* com o envelhecimento?",
         p=["Com o passar dos anos, ocorre uma redução natural da massa e da força muscular, processo que pode comprometer a capacidade de realizar atividades cotidianas.",
            "O **treinamento de força** ajuda a combater essa perda, preservando os músculos e a capacidade funcional."]),
    dict(foto="equilibrio.jpg", pos="50% 30%", alt=700, zoom=1.0, rot="EQUILÍBRIO E PREVENÇÃO DE QUEDAS",
         t="Mais equilíbrio significa mais *segurança!*",
         p=["O treinamento trabalha a **estabilidade corporal**, a **coordenação motora** e o **controle dos movimentos**.",
            "Essas capacidades são fundamentais para reduzir o risco de quedas e proporcionar mais segurança ao caminhar e realizar tarefas diárias."]),
    dict(foto="beneficios.jpg", pos="48% 32%", alt=560, zoom=1.0, rot="SAÚDE E FUNCIONAMENTO DO CORPO",
         t="Os benefícios vão muito além dos *músculos!*",
         p=["A prática regular de exercícios também contribui para:"],
         lista=["Saúde cardiovascular", "Controle da pressão arterial", "Saúde óssea", "Sensibilidade à insulina", "Manutenção da capacidade respiratória"],
         fim="O exercício é um aliado importante para um envelhecimento mais saudável."),
    dict(foto="autonomia.jpg", pos="30% 62%", alt=660, zoom=1.35, rot="AUTONOMIA E INDEPENDÊNCIA",
         t="O objetivo é conseguir fazer *sozinho* aquilo que faz parte da vida!",
         p=["Levantar de uma cadeira, subir escadas, caminhar, carregar objetos e realizar tarefas domésticas.",
            "O treinamento melhora a **capacidade funcional** e ajuda o idoso a preservar sua **independência** no dia a dia."]),
    dict(foto="mente.jpg", pos="35% 62%", alt=560, zoom=1.7, rot="SAÚDE MENTAL E QUALIDADE DE VIDA",
         t="Cuidar do corpo também é cuidar da *mente!*",
         p=["A atividade física pode contribuir para:"],
         lista=["Melhora do humor", "Redução dos sintomas de ansiedade", "Bem-estar emocional", "Melhora da qualidade do sono", "Maior disposição para as atividades diárias"],
         fim="Movimentar o corpo também faz bem para a mente!"),
    dict(tipo="fim", foto="conclusao.jpg", pos="62% 36%", alt=560, zoom=1.0, rot="CONCLUSÃO",
         t="Envelhecer é natural. Perder a autonomia *não precisa* ser uma consequência inevitável.",
         p=["O treinamento físico, quando planejado de acordo com as necessidades e capacidades de cada pessoa, é uma ferramenta fundamental para preservar a **saúde**, a **força** e a **independência**.",
            "Na DoctorFit, acreditamos que movimento é qualidade de vida em todas as idades!"],
         assinatura="DOCTORFIT — MOVIMENTO PARA A VIDA TODA. 💚"),
    dict(tipo="frase", foto="final_esteira.jpg", pos="50% 40%", l1="Nunca é tarde", l2="para começar.", sub="DOCTORFIT · AGENDE SUA AULA EXPERIMENTAL"),
]
N = len(SLIDES)
CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#0c0c0c" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
CURVAS = ['<path d="M860 -20 C 960 60, 1040 140, 1100 260" stroke="#ccf200" stroke-width="16" fill="none" stroke-linecap="round"/>',
          '<path d="M-20 1170 C 70 1210, 150 1290, 190 1380" stroke="#ccf200" stroke-width="16" fill="none" stroke-linecap="round"/>']

partes = []
for i, S in enumerate(SLIDES, 1):
    topo = f'<div class="topo"><img src="{LOGO}"><div class="num">{i:02d}/{N:02d}</div></div>'
    curva = '<svg class="curva" viewBox="0 0 1080 1350"><path d="M1100 1150 C 1020 1200, 950 1280, 915 1380" stroke="#ccf200" stroke-width="16" fill="none" stroke-linecap="round"/></svg>'
    if S.get("tipo") == "capa":
        corpo = (f'<img class="foto" src="fotos/{S["foto"]}" style="object-position:{S["pos"]}"><div class="esc-capa"></div>{topo}'
                 f'<div class="bloco-capa"><div class="rot">{S["rot"]}</div><div class="t1">{html.escape(S["t1"])}</div>'
                 f'<div class="t2">{html.escape(S["t2"])}</div><div class="traco"></div><div class="sub">{html.escape(S["sub"])}</div></div>'
                 f'<div class="arraste">arraste <span>→</span></div>')
    elif S.get("tipo") == "frase":   # cena do vídeo, foto inteira e uma frase grande embaixo
        corpo = (f'<img class="foto" src="fotos/{S["foto"]}" style="object-position:{S["pos"]}"><div class="esc-frase"></div><div class="sombra-topo"></div>{topo}'
                 f'<div class="bloco-frase"><div class="f1">{html.escape(S["l1"])}</div><div class="f2">{html.escape(S["l2"])}</div>'
                 f'<div class="traco"></div><div class="fsub">{html.escape(S["sub"])}</div></div>')
    else:
        alt = S["alt"]
        conteudo = "".join(f'<p class="par">{txt(x)}</p>' for x in S["p"])
        if S.get("lista"):
            conteudo += '<ul class="lista">' + "".join(f'<li><i>{CHECK}</i>{html.escape(x)}</li>' for x in S["lista"]) + "</ul>"
        if S.get("fim"):
            conteudo += f'<p class="par fim">{html.escape(S["fim"])}</p>'
        if S.get("assinatura"):
            conteudo += f'<div class="assina">{html.escape(S["assinatura"])}</div>'
        corpo = (f'<div class="fotobox" style="height:{alt + 120}px"><img class="foto" src="fotos/{S["foto"]}" style="object-position:{S["pos"]};width:{S.get("zoom",1)*100}%;height:{S.get("zoom",1)*100}%;left:{-(S.get("zoom",1)-1)*50}%;top:{-(S.get("zoom",1)-1)*30}%"></div>'
                 f'<div class="esc" style="top:{alt - 260}px"></div><div class="sombra-topo"></div>{curva}{topo}'
                 f'<div class="bloco" style="top:{alt - 40}px"><div class="rot">{S["rot"]}</div><div class="t">{tit(S["t"])}</div>'
                 f'<div class="traco"></div>{conteudo}</div>')
    partes.append(f'<section class="s" id="s{i}">{corpo}<div class="grao"></div></section>')

GRAO = ("url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'>"
        "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/>"
        "<feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .08 0'/></filter>"
        "<rect width='100%' height='100%' filter='url(%23n)'/></svg>\")")
CSS = f"""
@import url('https://fonts.googleapis.com/css2?family=Oswald:wght@600;700&family=Playfair+Display:ital,wght@1,700&family=Poppins:wght@400;500;600;700;800&display=swap');
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:1080px; height:1350px; overflow:hidden; background:#0c0c0c; }}
.s {{ position:absolute; inset:0; display:none; overflow:hidden; color:#f8f8f8; font-family:Poppins, sans-serif; background:#0c0c0c; }}
.s.on {{ display:block; }}
.foto {{ position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }}
.fotobox {{ position:absolute; left:0; right:0; top:0; overflow:hidden; }}
.esc {{ position:absolute; left:0; right:0; bottom:0; background:linear-gradient(180deg, rgba(12,12,12,0) 0px, rgba(12,12,12,.85) 200px, #0c0c0c 380px); }}
.esc-capa {{ position:absolute; inset:0; background:linear-gradient(180deg, rgba(12,12,12,.55) 0%, rgba(12,12,12,0) 18%, rgba(12,12,12,0) 38%, rgba(12,12,12,.85) 58%, #0c0c0c 78%); }}
.sombra-topo {{ position:absolute; left:0; right:0; top:0; height:200px; background:linear-gradient(180deg, rgba(12,12,12,.6), rgba(12,12,12,0)); }}
.esc-frase {{ position:absolute; inset:0; background:linear-gradient(180deg, rgba(12,12,12,0) 45%, rgba(12,12,12,.75) 72%, rgba(12,12,12,.92) 100%); }}
.bloco-frase {{ position:absolute; left:0; right:0; bottom:110px; text-align:center; }}
.bloco-frase .traco {{ margin:24px auto 20px; }}
.f1 {{ font-family:Oswald, sans-serif; font-weight:700; text-transform:uppercase; font-size:96px; line-height:1; }}
.f2 {{ font-family:'Playfair Display', serif; font-style:italic; font-weight:700; font-size:104px; line-height:1.05; color:#ccf200; }}
.fsub {{ font-size:27px; font-weight:600; letter-spacing:.2em; text-transform:uppercase; color:rgba(248,248,248,.85); }}
.grao {{ position:absolute; inset:0; background:{GRAO}; pointer-events:none; }}
.curva {{ position:absolute; inset:0; pointer-events:none; }}
.topo {{ position:absolute; left:64px; right:64px; top:56px; display:flex; justify-content:space-between; align-items:center; }}
.topo img {{ height:44px; }}
.topo .num {{ font-size:22px; font-weight:600; letter-spacing:.14em; color:rgba(248,248,248,.85); }}
.rot {{ font-size:21px; font-weight:600; letter-spacing:.26em; color:rgba(248,248,248,.8); margin-bottom:18px; }}
.rot::before {{ content:'// '; color:#ccf200; }}
.bloco-capa {{ position:absolute; left:64px; right:64px; bottom:120px; }}
.t1 {{ font-family:Oswald, sans-serif; font-weight:700; text-transform:uppercase; font-size:70px; line-height:1.02; }}
.t2 {{ font-family:'Playfair Display', serif; font-style:italic; font-weight:700; font-size:70px; line-height:1.05; color:#ccf200; margin-top:10px; }}
.sub {{ font-size:31px; line-height:1.38; color:rgba(248,248,248,.9); max-width:900px; }}
.traco {{ width:96px; height:6px; background:#ccf200; margin:26px 0 24px; border-radius:3px; }}
.arraste {{ position:absolute; right:64px; bottom:52px; font-size:22px; font-weight:600; letter-spacing:.2em; text-transform:uppercase; color:rgba(248,248,248,.7); }}
.arraste span {{ color:#ccf200; }}
.bloco {{ position:absolute; left:64px; right:64px; }}
.t {{ font-family:Oswald, sans-serif; font-weight:700; text-transform:uppercase; font-size:62px; line-height:1.05; }}
.t .serif {{ font-family:'Playfair Display', serif; font-style:italic; text-transform:none; color:#ccf200; font-size:1.08em; }}
.par {{ font-size:32px; line-height:1.42; color:rgba(248,248,248,.9); margin-bottom:16px; }}
.par b {{ color:#ccf200; font-weight:700; }}
.par.fim {{ margin-top:18px; font-weight:600; color:#f8f8f8; }}
.lista {{ list-style:none; display:grid; gap:10px; }}
.lista li {{ display:flex; align-items:center; gap:18px; font-size:32px; font-weight:500; }}
.lista i {{ flex:none; width:38px; height:38px; border-radius:50%; background:#ccf200; display:grid; place-items:center; }}
.lista i svg {{ width:22px; height:22px; }}
.assina {{ display:inline-block; margin-top:20px; background:#ccf200; color:#0c0c0c; font-family:Oswald, sans-serif; font-weight:700; font-size:34px; letter-spacing:.02em; padding:12px 24px 14px; border-radius:10px; }}
"""
(AQUI / "carrossel.html").write_text(f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>{CSS}</style></head><body>
{chr(10).join(partes)}
<script>document.getElementById("s" + (new URLSearchParams(location.search).get("s") || "1")).classList.add("on");</script>
</body></html>""")
print(N, "slides")
