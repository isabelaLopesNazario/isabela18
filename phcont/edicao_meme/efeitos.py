"""Whoosh suave em cada corte do voo e na entrada da logo (só whoosh). Uso: python3 efeitos.py render.mp4 saida.mp4 (música de fundo em assets/musica.wav, som do escritório baixinho)"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
from scipy import signal
SR = 48000; AQUI = Path(__file__).parent; rng = np.random.default_rng(7)
T = json.load(open(AQUI / "assets/tempos.json")); INI, BASE = T["inicios"], T["total"]
def whoosh(dur=0.7, f0=300, f1=2400, forca=1.0):
    n = int(dur * SR); x = rng.standard_normal(n)
    f, tt, Z = signal.stft(x, SR, nperseg=1024)
    fc = f0 * (f1 / f0) ** np.clip(tt / dur, 0, 1)
    _, y = signal.istft(Z * np.exp(-0.5 * (np.log((f[:, None] + 1) / fc[None, :]) / 0.55) ** 2), SR, nperseg=1024); y = y[:n]
    u = np.arange(n) / n; y *= np.where(u < 0.65, (u / 0.65) ** 2, (1 - (u - 0.65) / 0.35) ** 1.5)
    return y / np.abs(y).max() * 0.5 * forca
ev = [(t - 0.4, whoosh(forca=0.6)) for t in INI[1:]] + [(BASE - 0.4 - 0.35, whoosh(0.8, 250, 1700, 0.6))]
ent, sai = sys.argv[1:3]
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", ent], capture_output=True, text=True).stdout)
y = np.zeros(int((dur + 1) * SR))
for q, s in ev:
    i = int(max(0, q) * SR); y[i:i + len(s)] += s[: len(y) - i]
with wave.open(str(AQUI / "assets/efeitos.wav"), "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.stack([y, y], 1).clip(-1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ent, "-i", str(AQUI / "assets/efeitos.wav"), "-i", str(AQUI / "assets/musica.wav"), "-filter_complex",
                f"[0:a]volume=0.35[o];[1:a]volume=0.4[e];[2:a]atrim=0:{dur:.2f},afade=t=out:st={dur - 1.8:.2f}:d=1.8,loudnorm=I=-16:TP=-2[m];"
                "[o][e][m]amix=inputs=3:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", sai], check=True)
print(len(ev), "whooshes ->", sai)
