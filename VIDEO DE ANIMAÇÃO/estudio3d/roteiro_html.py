#!/usr/bin/env python3
"""Gera o roteiro em HTML (roteiro.html) a partir do roteiro.json de um vídeo da Além de Mim.

Uma página vertical com um cartão por cena: etiqueta (REGRA N), fala com os destaques,
o que a boneca faz, os objetos que aparecem e, se existir, o quadro da prévia daquela cena.
Serve para a usuária ler e aprovar as explicações antes do render.

Uso:  python3 estudio3d/roteiro_html.py curiosidades/<pasta> [--quadros]
      --quadros: tira um quadro do meio de cada cena (precisa do projeto já montado pelo gerar.py)
"""
import html, json, re, subprocess, sys
from pathlib import Path

NOMES = {  # nomes amigáveis dos objetos
    "adm_ilha": "bancada", "adm_rosquinha": "rosquinha", "adm_pao": "pão", "adm_lata": "lata de refrigerante",
    "adm_copo_limao": "água com limão", "adm_fatia_pizza": "fatia de pizza", "adm_caixa_pizza": "caixa de pizza",
    "adm_armario_miojo": "armário só com miojo + relógio 20h", "adm_marmitas": "panela + 5 potes (SEG a SEX)",
    "adm_prato_grande": "prato dividido (½ salada, ¼ proteína, ¼ arroz ou batata)", "adm_temperos": "frango + limão, páprica, alho",
    "adm_pratos_8020": "5 pratos: 4 certos + pizza liberada", "adm_x": "X vermelho", "adm_potinho": "potinho de tempero",
}
CENARIOS = {"adm_cozinha": "cozinha verde", "adm_sala": "sala com sofá rosa", "adm_parque": "parque", "adm_montanha": "topo da montanha",
            "adm_quarto": "quarto", "adm_academia": "academia", "adm_mente": "mente"}


def fala_html(f):
    return re.sub(r"\*([^*]+)\*", r"<b>\1</b>", html.escape(f))


def main():
    base = Path(sys.argv[1]).resolve()
    R = json.loads((base / "roteiro.json").read_text())
    linha = {}
    lt = base / "projeto" / "linha_do_tempo.json"
    if lt.exists():
        for c in json.loads(lt.read_text())["cenas"]:
            linha[c["n"]] = (c["t0"], c["t1"])
    if "--quadros" in sys.argv and linha:
        motor = Path(__file__).resolve().parent / "motor" / "render.mjs"
        for n, (t0, t1) in linha.items():
            subprocess.run(["node", str(motor), str(base / "projeto"), "--previa", f"{t0 + (t1 - t0) * 0.7:.2f}", "--largura-previa", "540",
                            "--saida", str(base / "saida" / f"cena{n:02d}.jpg")], check=True, capture_output=True)
    cartoes = []
    for i, c in enumerate(R["cenas"], 1):
        tags = [m["texto"] for m in c.get("marcas", []) if m.get("tipo") in ("pilula", "tecnico")]
        acoes = []
        for a in c.get("atores", []):
            for x in a.get("acoes", []):
                acoes.append(f'{x.get("pose")} <i>(em “{html.escape(str(x.get("em")))}”)</i>')
            for s in ([a["segura"]] if isinstance(a.get("segura"), dict) else a.get("segura", []) or []):
                acoes.append("segura " + NOMES.get(s["tipo"], s["tipo"]))
        objs = []
        for o in c.get("objetos", []):
            n = NOMES.get(o["tipo"], o["tipo"])
            if n not in objs:
                objs.append(n)
        tempo = linha.get(i)
        quadro = base / "saida" / f"cena{i:02d}.jpg"
        img = f'<img src="saida/{quadro.name}">' if quadro.exists() else ""
        cartoes.append(f"""
  <section class="cena">
    <div class="topo"><span class="n">{i}</span>{''.join(f'<span class="tag">{html.escape(t)}</span>' for t in tags)}
      <span class="t">{f'{tempo[0]:.1f}–{tempo[1]:.1f} s' if tempo else ''}</span></div>
    {img}
    <p class="fala">“{fala_html(c['fala'])}”</p>
    <p><b>Onde:</b> {CENARIOS.get(c.get('cenario'), c.get('cenario', ''))}</p>
    <p><b>A boneca:</b> {'; '.join(acoes) or '—'}</p>
    <p><b>Aparece na tela:</b> {', '.join(objs) or '—'}</p>
  </section>""")
    pagina = f"""<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Roteiro · {html.escape(R.get('titulo', ''))}</title>
<style>
 body{{margin:0;background:#eaf6ff;font-family:Montserrat,Arial,sans-serif;color:#17324d}}
 header{{background:#1f5fd6;color:#fff;padding:22px 18px}} header h1{{margin:0;font-size:22px}} header p{{margin:6px 0 0;opacity:.9}}
 main{{max-width:560px;margin:0 auto;padding:14px}}
 .cena{{background:#fff;border-radius:18px;padding:16px;margin:14px 0;box-shadow:0 4px 14px #1f5fd622}}
 .topo{{display:flex;gap:8px;align-items:center;flex-wrap:wrap}} .n{{background:#2ecc71;color:#fff;border-radius:50%;width:30px;height:30px;display:grid;place-items:center;font-weight:900}}
 .tag{{border:3px solid #17324d;border-radius:30px;padding:3px 12px;font-weight:800;font-size:13px}} .t{{margin-left:auto;font-size:13px;opacity:.7}}
 .fala{{font-size:19px;line-height:1.4}} .fala b{{background:#ffd21f;padding:0 4px;border-radius:4px}}
 img{{width:100%;border-radius:12px;margin-top:10px}} p{{margin:8px 0}}
</style></head><body>
<header><h1>{html.escape(R.get('titulo', 'Roteiro'))}</h1><p>{len(R['cenas'])} cenas · boneca Além de Mim</p></header>
<main>{''.join(cartoes)}</main></body></html>"""
    (base / "roteiro.html").write_text(pagina)
    print("roteiro:", base / "roteiro.html")


if __name__ == "__main__":
    main()
