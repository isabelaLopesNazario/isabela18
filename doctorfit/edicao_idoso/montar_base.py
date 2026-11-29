"""Corta os melhores trechos de cada exercício e junta com dissolvências suaves -> assets/base.mp4 (60 quadros/s).
Para o movimento ficar fluido (a cliente sentiu o vídeo "travando"):
  1. tira os quadros repetidos que o celular gravou (partes com 30 quadros reais dentro de 60);
  2. estabiliza de leve cada trecho (vidstab, recorte fixo pequeno, sem zoom variável);
  3. entrega em 60 quadros/s (o celular gravou em 60; em 30 o movimento perdia metade da fluidez);
  4. a câmera lenta do abraço ganha quadros intermediários interpolados."""
import subprocess, json
from pathlib import Path
B = "../bruto/video_idoso.mov"
FPS = 60
# (início, fim, velocidade) no bruto
# começo mais curto (alongamento) e o agachamento trocado pelo vídeo novo, só com ela agachando de verdade
AG = "../bruto/agacha_a.mov"   # gravado em câmera lenta (240 quadros/s), câmera parada
TRECHOS = [(9.0, 13.0, 1), (0.0, 6.2, 1, AG), (38.0, 44.0, 1), (60.0, 66.0, 1), (73.0, 79.0, 1),
           (84.0, 90.0, 1), (91.5, 97.0, 1), (101.55, 103.25, 1 / 3)]
DEDUP = "mpdecimate=hi=256:lo=64:frac=0.5"
INTERPOLAR = {0}      # trechos que o celular gravou com metade dos quadros: cria os quadros que faltam
REFAZER = {0, 1}       # ex.: {0, 1} para refazer só esses trechos (os outros já prontos em assets/trechos)
X = 0.5   # dissolvência entre exercícios (s)
T = Path("assets/trechos"); T.mkdir(parents=True, exist_ok=True)
run = lambda *a: subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
durs = []
for i, (a, b, v, *src) in enumerate(TRECHOS):
    fonte = src[0] if src else B     # um trecho por vez (pouca memória)
    d = (b - a) / v; durs.append(d)
    if REFAZER is not None and i not in REFAZER and (T / f"t{i}.mp4").exists():
        continue
    if v < 0.5 or i in INTERPOLAR:
        vf = f"{DEDUP},scale=1080:1920:flags=lanczos,setpts=PTS/{v},minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1"
    else:
        vf = f"{DEDUP},setpts=PTS/{v},scale=1080:1920:flags=lanczos,fps={FPS}"
    run("-ss", str(a), "-t", str(b - a), "-i", fonte, "-vf", vf + ",format=yuv420p", "-an",
        "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-g", str(FPS), str(T / f"cru{i}.mp4"))
    # estabilização leve: mede a tremida e suaviza (recorte fixo de 4%, sem zoom que muda)
    run("-i", str(T / f"cru{i}.mp4"), "-vf", f"vidstabdetect=shakiness=4:accuracy=12:result={T}/t{i}.trf", "-f", "null", "-")
    run("-i", str(T / f"cru{i}.mp4"), "-vf", f"vidstabtransform=input={T}/t{i}.trf:smoothing=25:optzoom=0:zoom=4:interpol=bicubic,unsharp=5:5:0.4,format=yuv420p",
        "-an", "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-g", str(FPS), str(T / f"t{i}.mp4"))
ent, fc = [], []
for i in range(len(TRECHOS)):
    ent += ["-i", str(T / f"t{i}.mp4")]
ult, t = "0:v", durs[0]
for i in range(1, len(TRECHOS)):
    fc.append(f"[{ult}][{i}:v]xfade=transition=fade:duration={X}:offset={t - X:.3f}[x{i}]"); ult = f"x{i}"; t += durs[i] - X
run(*ent, "-filter_complex", ";".join(fc), "-map", f"[{ult}]", "-c:v", "libx264", "-crf", "17", "-preset", "medium",
    "-g", str(FPS), "-r", str(FPS), "-an", "assets/base.mp4")
ini = [0]
for d in durs[:-1]: ini.append(ini[-1] + d - X)
json.dump({"inicios": [round(x, 2) for x in ini], "duracoes": [round(d, 2) for d in durs], "total": round(t, 2), "fps": FPS},
          open("assets/tempos.json", "w"))
print("total", round(t, 2), "inícios", [round(x, 2) for x in ini])
