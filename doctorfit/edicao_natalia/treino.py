"""Trechos da Natália treinando (enviados depois): viram cenas de cobertura por cima da fala dela (a voz continua).
Converte cada trecho escolhido em 1080x1920, 30 q/s, sem áudio, com a mesma cor levemente quente do depoimento."""
import subprocess
from pathlib import Path
B = Path("../bruto/natalia_treino"); O = Path("assets/treino")
COR = "eq=contrast=0.97:saturation=0.95:gamma=1.02,colorbalance=rs=0.025:gs=0.008:bs=-0.025:rm=0.015:bm=-0.015"
# arquivo, início, duração
CENAS = {"cadeira": ("IMG_2684", 0.3, 3.9), "afundo": ("IMG_2685", 0.8, 4.4), "agacha": ("IMG_2686", 0.8, 4.4), "parede": ("IMG_2683", 0.8, 4.4)}
for nome, (f, a, d) in CENAS.items():
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(a), "-t", str(d), "-i", str(B / f"{f}.mov"), "-vf",
                    f"fps=30,scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,{COR},format=yuv420p",
                    "-an", "-c:v", "libx264", "-crf", "17", "-preset", "fast", "-g", "30", str(O / f"{nome}.mp4")], check=True)
    print("ok", nome)
