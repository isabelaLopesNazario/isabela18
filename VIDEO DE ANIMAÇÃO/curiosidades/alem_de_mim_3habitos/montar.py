"""Monta o Reels "3 hábitos" (motion design): render 2x, narração com voz feminina, música e efeitos do estúdio."""
import asyncio, os, subprocess, sys
from pathlib import Path
import numpy as np
BASE = Path(__file__).resolve().parent
EST = BASE.parent.parent / "estudio3d"
sys.path.insert(0, str(EST))
import gerar as G
import certifi
if Path("/root/.ccr/ca-bundle.crt").exists(): certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import edge_tts

D = 22.0
FALAS = [(0.15, "Três hábitos que mudaram o meu ano."),
         (3.2, "Um: acordar no mesmo horário. Todo dia."),
         (7.7, "Dois: treinar três vezes por semana."),
         (12.2, "Três: guardar dez por cento do que eu ganho."),
         (16.6, "Pequeno. Todo dia. Funciona."),
         (19.95, "Siga a Além de Mim.")]
WHOOSH = [2.35, 2.9, 6.95, 7.4, 11.45, 11.9, 15.95, 16.5, 19.1]
POP = [5.25, 8.8, 9.15, 9.5, 17.0, 17.18, 17.36, 20.6]
a = BASE / "audio"; a.mkdir(exist_ok=True)

async def voz(txt, arq):
    c = edge_tts.Communicate(txt, "pt-BR-FranciscaNeural", rate="+4%", proxy=os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy"))
    await c.save(str(arq))
if "--sem-voz" not in sys.argv:
    for i, (_, txt) in enumerate(FALAS):
        asyncio.run(voz(txt, a / f"f{i}.mp3"))
for i, (t, _) in enumerate(FALAS):
    print(f"fala {i}: começa {t:.2f}s, dura {G.dur(a / f'f{i}.mp3'):.2f}s")

SR = G.SR; n = int((D + 0.5) * SR)
fx = np.zeros(n)
for lista, nome, vol in ((WHOOSH, "whoosh", 0.55), (POP, "pop", 0.45)):
    s = G.sfx(nome)
    for t in lista:
        i0 = int(t * SR); i1 = min(n, i0 + len(s)); fx[i0:i1] += s[: i1 - i0] * vol
G.grava_wav(a / "efeitos.wav", fx)
mu = G.musica_animada(D + 0.5); f = np.ones_like(mu); nf = int(1.5 * SR); f[-nf:] = np.linspace(1, 0, nf)
G.grava_wav(a / "musica.wav", mu * f)

if "--previa" in sys.argv:
    sys.exit(0)
anim = BASE / "saida" / "anim.mp4"
subprocess.run(["node", str(EST / "motor" / "render.mjs"), str(BASE / "projeto"), "--saida", str(anim), "--escala", "2",
                "--filtro", "eq=saturation=1.06:contrast=1.03,unsharp=5:5:0.35"], check=True)
ent = ["-i", str(anim)]
for i in range(len(FALAS)): ent += ["-i", str(a / f"f{i}.mp3")]
ent += ["-i", str(a / "efeitos.wav"), "-i", str(a / "musica.wav")]
k = len(FALAS)
vozes = "".join(f"[{i+1}:a]adelay={int(t*1000)}|{int(t*1000)},volume=1.0[v{i}];" for i, (t, _) in enumerate(FALAS))
mix = vozes + "".join(f"[v{i}]" for i in range(k)) + f"amix=inputs={k}:normalize=0[voz];" \
      f"[{k+2}:a]volume=0.22[mu];[voz][mu]sidechaincompress=threshold=0.05:ratio=6:attack=20:release=300[mud];" \
      f"[voz][mud][{k+1}:a]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]"
saida = BASE / "saida" / "alem_de_mim_3habitos.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", *ent, "-filter_complex", mix.replace("[voz][mu]sidechain", "[mu][voz]sidechain"),
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", str(D), str(saida)], check=True)
print("pronto:", saida)
