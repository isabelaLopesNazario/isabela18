"""Converte os brutos do iPhone (HDR HLG, 4K, 59.94) em cópias de trabalho SDR 1080x1920 30 q/s, um por vez (pouca memória).
O tom é mapeado com cuidado (hable, sem estourar pele) para a imagem ficar natural e suave."""
import subprocess, sys
from pathlib import Path
B = Path("../bruto/depoimento_natalia")
VF = ("zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,"
      "zscale=t=bt709:m=bt709:r=tv,format=yuv420p,scale=1080:1920:flags=lanczos,fps=30")
for f in sorted(B.glob("*.mov")):
    out = Path("assets/proxy") / (f.stem + ".mp4")
    if out.exists() and "--refazer" not in sys.argv:
        continue
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(f), "-vf", VF, "-c:v", "libx264", "-crf", "16", "-preset", "fast",
                    "-g", "30", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", str(out)], check=True)
    print("ok", out)
