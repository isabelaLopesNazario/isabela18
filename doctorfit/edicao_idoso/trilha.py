"""Trilha calma e acolhedora (gerada aqui, sem direitos de terceiros) + som original bem baixo, mixados no vídeo.
Uso: python3 trilha.py <video_sem_trilha.mp4> <saida.mp4>"""
import subprocess, sys, wave
import numpy as np
from scipy import signal

SR = 48000
ent, sai = sys.argv[1], sys.argv[2]
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", ent],
                           capture_output=True, text=True).stdout)
n = int(dur * SR); y = np.zeros((n, 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
rng = np.random.default_rng(5)

def piano(m, d, vel=1.0):
    k = int(d * SR); u = np.arange(k) / SR; f = hz(m)
    s = sum(a * np.sin(2 * np.pi * f * h * u + rng.uniform(0, 6)) * np.exp(-u * (1.6 + h * 0.9)) for h, a in [(1, 1), (2, .45), (3, .18), (4, .08)])
    return s * np.clip(u / 0.006, 0, 1) * vel
def pad(ms, d):
    k = int(d * SR); u = np.arange(k) / SR
    s = sum(np.sin(2 * np.pi * hz(m) * u) + 0.3 * np.sin(2 * np.pi * hz(m) * 2.003 * u) for m in ms)
    env = np.minimum(1, u / 1.2) * np.minimum(1, (d - u) / 1.2).clip(0, 1)
    return signal.sosfilt(signal.butter(2, 1800, "low", fs=SR, output="sos"), s * env)

BPM = 72; bat = 60 / BPM; comp = 4 * bat
prog = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]]   # Cmaj7 Am7 Fmaj7 G
for c in range(int(dur / comp) + 1):
    t0 = c * comp; ac = prog[c % 4]
    def put(s, t, pan=0.0, g=1.0):
        i = int(t * SR)
        if i >= n: return
        s = s[: n - i]
        y[i:i + len(s), 0] += s * g * (1 - pan) ; y[i:i + len(s), 1] += s * g * (1 + pan)
    put(pad([m - 12 for m in ac[:3]], comp + 1.2), t0, 0, 0.05)
    put(piano(ac[0] - 24, comp + 1, 0.9), t0, -0.1, 0.10)              # baixo
    padrao = [0, 2, 1, 3, 2, 1, 3, 2]                                       # arpejo suave em colcheias
    for k, idx in enumerate(padrao):
        put(piano(ac[idx] + 12, 2.2, 0.75 if k % 2 else 0.95), t0 + k * bat / 2, 0.15 * (1 if k % 2 else -1), 0.07)
# reverberação leve
ir_n = int(1.8 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.45)
ir = signal.sosfilt(signal.butter(2, 4000, "low", fs=SR, output="sos"), ir); ir /= np.sqrt((ir ** 2).sum())
for ch in range(2):
    y[:, ch] += 0.35 * signal.fftconvolve(y[:, ch], ir)[:n]
# entra e sai devagar
u = np.arange(n) / SR
y *= (np.minimum(1, u / 1.5) * np.minimum(1, (dur - u) / 2.5).clip(0, 1))[:, None]
y /= np.abs(y).max() + 1e-9
with wave.open("assets/trilha.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((y * 0.8 * 32767).astype(np.int16).tobytes())
# trilha na frente; som original da academia (voz do professor) bem baixinho por baixo
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ent, "-i", "assets/trilha.wav", "-i", "assets/ambiente.wav", "-filter_complex",
                "[1:a]loudnorm=I=-16:TP=-2[m];[2:a]loudnorm=I=-16,volume=0.28,apad[o];[m][o]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-t", f"{dur:.2f}", sai], check=True)
print("ok", sai)
