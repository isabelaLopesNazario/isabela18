"""Junta o vídeo renderizado com a música (já repetida sem emenda) e efeitos sonoros suaves.
Uso: python3 mixar.py <video.mp4> <musica.wav> <saida.mp4>"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
from scipy import signal

SR = 48000
AQUI = Path(__file__).parent
T = json.load(open(AQUI / "assets/tempos.json"))
INI, BASE = T["inicios"], T["total"]
LOGO_INI = round(BASE - 0.5, 2)
rng = np.random.default_rng(21)

def reverb(x, mix=0.2, tempo=1.0):
    n = int(tempo * SR); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR / (tempo / 5))
    ir = signal.sosfilt(signal.butter(2, 5000, "low", fs=SR, output="sos"), ir); ir /= np.sqrt((ir ** 2).sum())
    m = signal.fftconvolve(x, ir)[: len(x) + n // 2]
    return np.pad(x, (0, len(m) - len(x))) + mix * m

def whoosh(dur=0.8, f0=280, f1=2200, forca=1.0):
    """ar passando, bem suave"""
    n = int(dur * SR); x = rng.standard_normal(n)
    f, tt, Z = signal.stft(x, SR, nperseg=1024)
    fc = f0 * (f1 / f0) ** np.clip(tt / dur, 0, 1)
    banda = np.exp(-0.5 * (np.log((f[:, None] + 1) / fc[None, :]) / 0.55) ** 2)
    _, y = signal.istft(Z * banda, SR, nperseg=1024); y = y[:n]
    u = np.arange(n) / n
    y *= np.where(u < 0.65, (u / 0.65) ** 2, (1 - (u - 0.65) / 0.35) ** 1.5)
    return reverb(y / np.abs(y).max() * 0.5 * forca, 0.25)

def sino(f=880.0, dur=2.2):
    """sininho delicado"""
    n = int(dur * SR); u = np.arange(n) / SR; y = np.zeros(n)
    for mult, amp, dec in [(1, 1, 1.1), (2.0, .3, .6), (3.0, .12, .35), (4.16, .06, .25)]:
        y += amp * np.sin(2 * np.pi * f * mult * u) * np.exp(-u / dec)
    y += 0.5 * np.sin(2 * np.pi * f * 1.5 * u) * np.exp(-u / 0.9) * (u > 0.12)
    y *= np.clip(u / 0.004, 0, 1)
    return reverb(y / np.abs(y).max() * 0.22, 0.35, 1.6)

ev = [(t - 0.45, whoosh(forca=0.55)) for t in INI[1:]]          # cada troca de exercício (bem baixinho)
ev.append((INI[-1] + 0.45, sino()))                               # "Nunca é tarde para começar."
ev.append((LOGO_INI - 0.4, whoosh(0.9, 250, 1700, 0.6)))          # entrada da logo

ent, musica, sai = sys.argv[1:4]
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", ent],
                           capture_output=True, text=True).stdout)
y = np.zeros(int((dur + 2) * SR))
for q, s in ev:
    i = int(max(0, q) * SR); y[i:i + len(s)] += s[: len(y) - i]
y = np.clip(y, -1, 1)
with wave.open(str(AQUI / "assets/efeitos.wav"), "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((np.stack([y, y], 1) * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ent, "-i", musica, "-i", str(AQUI / "assets/efeitos.wav"), "-filter_complex",
                "[1:a]loudnorm=I=-16:TP=-2[m];[2:a]volume=0.55[e];[m][e]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", f"{dur:.2f}", sai], check=True)
print(len(ev), "efeitos ->", sai)
