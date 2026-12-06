"""Piano instrumental delicado e emocionante (gerado aqui, sem direitos de terceiros), baixinho por baixo da fala:
mais presente na abertura e na mensagem final. Uso: python3 trilha.py <render.mp4> <saida.mp4>"""
import json, subprocess, sys, wave
import numpy as np
from scipy import signal
SR = 48000
ent, sai = sys.argv[1], sys.argv[2]
T = json.load(open("assets/tempos.json")); INI, BASE = T["inicios"], T["total"]
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", ent], capture_output=True, text=True).stdout)
n = int(dur * SR); y = np.zeros((n, 2)); rng = np.random.default_rng(11)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def piano(m, d, vel=1.0):
    k = int(d * SR); u = np.arange(k) / SR; f = hz(m)
    s = sum(a * np.sin(2 * np.pi * f * h * u + rng.uniform(0, 6)) * np.exp(-u * (1.1 + h * 0.8)) for h, a in [(1, 1), (2, .4), (3, .15), (4, .06)])
    return s * np.clip(u / 0.008, 0, 1) * vel
def pad(ms, d):
    k = int(d * SR); u = np.arange(k) / SR
    s = sum(np.sin(2 * np.pi * hz(m) * u) + 0.25 * np.sin(2 * np.pi * hz(m) * 2.003 * u) for m in ms)
    env = np.minimum(1, u / 2.0) * np.minimum(1, (d - u) / 2.0).clip(0, 1)
    return signal.sosfilt(signal.butter(2, 1400, "low", fs=SR, output="sos"), s * env)
def put(s, t, pan=0.0, g=1.0):
    i = int(t * SR)
    if i >= n: return
    s = s[: n - i]; y[i:i + len(s), 0] += s * g * (1 - pan); y[i:i + len(s), 1] += s * g * (1 + pan)
BPM = 62; bat = 60 / BPM; comp = 4 * bat
prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]          # Am  F  C  G  (emotiva, esperançosa)
mel = [[76, None, 74, 72], [72, None, None, 69], [67, None, 69, 71], [71, None, None, None]]   # melodia simples, aparece de vez em quando
for c in range(int(dur / comp) + 1):
    t0 = c * comp; ac = prog[c % 4]
    put(pad([m for m in ac], comp + 2.0), t0, 0, 0.045)
    put(piano(ac[0] - 12, comp + 1.5, 0.9), t0, -0.1, 0.11)
    for k, idx in enumerate([0, 1, 2, 1, 2, 0, 1, 2]):                     # arpejo lento
        put(piano(ac[idx] + 12, 2.8, 0.7 if k % 2 else 0.85), t0 + k * bat / 2, 0.18 * (1 if k % 2 else -1), 0.055)
    if (c // 4) % 2 == 1:                                                   # melodia em metade das voltas
        for k, m in enumerate(mel[c % 4]):
            if m: put(piano(m + 12, 3.2, 0.8), t0 + k * bat, 0.05, 0.05)
ir_n = int(2.6 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.7)
ir = signal.sosfilt(signal.butter(2, 3500, "low", fs=SR, output="sos"), ir); ir /= np.sqrt((ir ** 2).sum())
for ch in range(2): y[:, ch] += 0.45 * signal.fftconvolve(y[:, ch], ir)[:n]
y /= np.abs(y).max() + 1e-9
# volume: presente na abertura e no fim, bem baixinho enquanto ela fala
u = np.arange(n) / SR
def rampa(t, a, b, va, vb): return np.where(t < a, va, np.where(t > b, vb, va + (vb - va) * (t - a) / (b - a)))
vol = rampa(u, INI[1] - 1.0, INI[1] + 0.8, 1.0, 0.16)
vol = np.where(u > BASE - 2.0, rampa(u, BASE - 2.0, BASE + 0.5, 0.16, 0.9), vol)
vol *= np.minimum(1, u / 2.0) * np.minimum(1, (dur - u) / 2.5).clip(0, 1)
y *= vol[:, None]
with wave.open("assets/trilha.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 0.85 * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ent, "-i", "assets/trilha.wav", "-filter_complex",
                "[0:a]apad[v];[1:a]volume=0.55[m];[v][m]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", f"{dur:.3f}", sai], check=True)
print("ok", sai)
