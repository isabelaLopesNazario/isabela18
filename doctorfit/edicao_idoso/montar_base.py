"""Corta os melhores trechos de cada exercício e junta com dissolvências suaves -> assets/base.mp4 (vídeo) e assets/ambiente.wav (som original)."""
import subprocess, json
from pathlib import Path
B = "../bruto/video_idoso.mov"
# (início, fim, velocidade) no bruto
TRECHOS = [(7.5, 13.5, 1), (23.5, 30.5, 1), (38.0, 44.0, 1), (60.0, 66.0, 1), (73.0, 79.0, 1),
           (84.0, 90.0, 1), (91.5, 97.0, 1), (101.55, 103.25, 1 / 3)]
SEGURA_FIM = 0     # o abraço final fica parado mais um pouco no fim (a cliente gostou desse final)
# o celular gravou partes com quadros repetidos (30 reais em 60): tira as cópias antes de converter, senão o movimento "engasga"
DEDUP = "mpdecimate=hi=256:lo=64:frac=0.5"
X = 0.5   # dissolvência entre exercícios (s)
fc, durs = [], []
Path("assets/trechos").mkdir(parents=True, exist_ok=True)
for i, (a, b, v) in enumerate(TRECHOS):     # um trecho por vez (pouca memória)
    d = (b - a) / v
    extra = SEGURA_FIM if i == len(TRECHOS) - 1 else 0
    d += extra; durs.append(d)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(a), "-t", str(b - a), "-i", B,
                    "-vf", (DEDUP + f",scale=1080:1920:flags=lanczos,setpts=PTS/{v},minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,format=yuv420p"
                           if v < 0.5 else DEDUP + f",setpts=PTS/{v},scale=1080:1920:flags=lanczos,fps=30,format=yuv420p")   # câmera lenta sem "engasgar": quadros intermediários interpolados
                          + (f",tpad=stop_mode=clone:stop_duration={extra}" if extra else ""),
                    "-af", ((f"atempo=0.5,atempo={v / 0.5}," if v < 0.5 else f"atempo={v},") if v != 1 else "") + (f"apad=pad_dur={extra}," if extra else "") + f"afade=t=in:d=0.25,afade=t=out:st={d - 0.3:.2f}:d=0.3",
                    "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-g", "30", "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2",
                    f"assets/trechos/t{i}.mov"], check=True)
ent = []
for i in range(len(TRECHOS)):
    ent += ["-i", f"assets/trechos/t{i}.mov"]
    fc.append(f"[{i}:v]null[v{i}]"); fc.append(f"[{i}:a]anull[a{i}]")
ult, t = "v0", durs[0]
for i in range(1, len(TRECHOS)):
    fc.append(f"[{ult}][v{i}]xfade=transition=fade:duration={X}:offset={t - X:.3f}[x{i}]"); ult = f"x{i}"; t += durs[i] - X
aud, ta = "a0", durs[0]
for i in range(1, len(TRECHOS)):
    fc.append(f"[{aud}][a{i}]acrossfade=d={X}[c{i}]"); aud = f"c{i}"
subprocess.run(["ffmpeg", "-v", "error", "-y", *ent, "-filter_complex", ";".join(fc), "-map", f"[{ult}]", "-c:v", "libx264", "-crf", "18",
                "-preset", "medium", "-g", "30", "-an", "assets/base.mp4", "-map", f"[{aud}]", "-ar", "48000", "-ac", "2", "assets/ambiente.wav"], check=True)
ini = [0]
for d in durs[:-1]: ini.append(ini[-1] + d - X)
json.dump({"inicios": [round(x, 2) for x in ini], "duracoes": [round(d, 2) for d in durs], "total": round(t, 2)}, open("assets/tempos.json", "w"))
print("total", round(t, 2), "inícios", [round(x, 2) for x in ini])
