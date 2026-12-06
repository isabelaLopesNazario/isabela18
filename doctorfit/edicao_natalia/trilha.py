"""Trilha que muda com a história (gerada aqui, sem direitos de terceiros), baixinha por baixo da fala:
  A (abertura, quem ela é, a descoberta): piano delicado e leve;
  B (a notícia e o tratamento): piano acolhedor e esperançoso, sem ser triste;
  C (DoctorFit, superação, gratidão, "só venham!"): mais alegre, com batida leve.
Troca entre elas com cruzamento suave de 3 s. Uso: python3 trilha.py <render.mp4> <saida.mp4>"""
import json, subprocess, sys, wave
import numpy as np
from scipy import signal
SR = 48000
ent, sai = sys.argv[1], sys.argv[2]
T = json.load(open("assets/tempos.json")); INI, BASE = T["inicios"], T["total"]
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", ent], capture_output=True, text=True).stdout)
n = int(dur * SR); rng = np.random.default_rng(7)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
lp = lambda x, f: signal.sosfilt(signal.butter(2, f, "low", fs=SR, output="sos"), x)
hp = lambda x, f: signal.sosfilt(signal.butter(2, f, "high", fs=SR, output="sos"), x)
def piano(m, d, vel=1.0, dec=1.3):
    k = int(d * SR); u = np.arange(k) / SR; f = hz(m)
    s = sum(a * np.sin(2 * np.pi * f * h * u + rng.uniform(0, 6)) * np.exp(-u * (dec + h * 0.8)) for h, a in [(1, 1), (2, .42), (3, .16), (4, .06)])
    return s * np.clip(u / 0.006, 0, 1) * vel
def pad(ms, d, corte=1500):
    k = int(d * SR); u = np.arange(k) / SR
    s = sum(np.sin(2 * np.pi * hz(m) * u) + 0.25 * np.sin(2 * np.pi * hz(m) * 2.003 * u) for m in ms)
    return lp(s * np.minimum(1, u / 1.5) * np.minimum(1, (d - u) / 1.5).clip(0, 1), corte)
def bumbo(): u = np.arange(int(.35 * SR)) / SR; return np.sin(2 * np.pi * (48 + 70 * np.exp(-u * 30)) * u) * np.exp(-u * 11)
def palma(): u = np.arange(int(.25 * SR)) / SR; return hp(rng.standard_normal(len(u)), 900) * np.exp(-u * 26) * 0.5
def chocalho(): u = np.arange(int(.08 * SR)) / SR; return hp(rng.standard_normal(len(u)), 5000) * np.exp(-u * 60) * 0.25
def faixa(estilo):
    y = np.zeros((n, 2))
    def put(s, t, pan=0.0, g=1.0):
        i = int(t * SR)
        if i >= n or i < 0: return
        s = s[: n - i]; y[i:i + len(s), 0] += s * g * (1 - pan); y[i:i + len(s), 1] += s * g * (1 + pan)
    if estilo == "A":     # delicada e leve: C  G  Am  F, arpejo
        bpm, prog = 72, [[60, 64, 67, 72], [55, 59, 62, 67], [57, 60, 64, 69], [53, 57, 60, 65]]
    elif estilo == "B":   # acolhedora, esperançosa: F  G  Em  Am  (sem cair no triste)
        bpm, prog = 64, [[53, 57, 60, 64], [55, 59, 62, 67], [52, 55, 59, 64], [57, 60, 64, 67]]
    else:                 # alegre: D  A  Bm  G, batida leve
        bpm, prog = 100, [[62, 66, 69, 74], [57, 61, 64, 69], [59, 62, 66, 71], [55, 59, 62, 67]]
    bat = 60 / bpm; comp = 4 * bat
    for c in range(int(dur / comp) + 1):
        t0 = c * comp; ac = prog[c % 4]
        if estilo in "AB":
            put(pad(ac[:3], comp + 1.5), t0, 0, 0.045 if estilo == "A" else 0.06)
            put(piano(ac[0] - 12, comp + 1.2, 0.9), t0, -0.1, 0.10)
            ordem = [0, 1, 2, 3, 2, 1, 2, 3] if estilo == "A" else [0, 2, 1, 3]
            passo = bat / 2 if estilo == "A" else bat
            for k, idx in enumerate(ordem):
                put(piano(ac[idx] + 12, 2.6, 0.75 if k % 2 else 0.9), t0 + k * passo, 0.18 * (1 if k % 2 else -1), 0.06)
        else:
            put(piano(ac[0] - 24, comp, 0.9, 2.5), t0, 0, 0.12); put(piano(ac[0] - 24, bat * 2, 0.8, 2.5), t0 + 2.5 * bat, 0, 0.10)
            for k in range(4):   # acordes no contratempo
                for m in ac[1:]: put(piano(m + 12, bat * 1.4, 0.8, 3.0), t0 + k * bat + bat / 2, 0.1, 0.035)
            for k in (0, 2): put(bumbo(), t0 + k * bat, 0, 0.30)
            for k in (1, 3): put(palma(), t0 + k * bat, 0.05, 0.12)
            for k in range(8): put(chocalho(), t0 + k * bat / 2, -0.25, 0.10 if k % 2 else 0.06)
            put(pad(ac[:3], comp + 1.0, 2200), t0, 0, 0.04)
    ir_n = int(2.0 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / (0.6 if estilo in "AB" else 0.3))
    ir = lp(ir, 4000); ir /= np.sqrt((ir ** 2).sum())
    for ch in range(2): y[:, ch] += (0.4 if estilo in "AB" else 0.18) * signal.fftconvolve(y[:, ch], ir)[:n]
    return y / (np.sqrt((y ** 2).mean()) + 1e-9)
u = np.arange(n) / SR
def janela(t0, t1, x=3.0):   # 1 entre t0 e t1, com rampas de x segundos (cruzamento)
    return np.clip((u - (t0 - x / 2)) / x, 0, 1) * np.clip(((t1 + x / 2) - u) / x, 0, 1)
TROCA_B, TROCA_C = INI[3] + 1.0, INI[5] + 0.5
y = faixa("A") * janela(-10, TROCA_B)[:, None] + faixa("B") * janela(TROCA_B, TROCA_C)[:, None] + faixa("C") * janela(TROCA_C, 1e9)[:, None]
# volume: presente na abertura e no fim, baixinho por baixo da fala
def rampa(t, a, b, va, vb): return np.where(t < a, va, np.where(t > b, vb, va + (vb - va) * (t - a) / (b - a)))
vol = rampa(u, INI[1] - 0.8, INI[1] + 0.8, 1.0, 0.17)
vol = np.where(u > BASE - 1.5, rampa(u, BASE - 1.5, BASE + 0.6, 0.17, 0.9), vol)
vol *= np.minimum(1, u / 1.5) * np.minimum(1, (dur - u) / 2.2).clip(0, 1)
y = y * vol[:, None]; y /= np.abs(y).max() + 1e-9
with wave.open("assets/trilha.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 0.85 * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ent, "-i", "assets/trilha.wav", "-filter_complex",
                "[0:a]apad[v];[1:a]volume=0.55[m];[v][m]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-crf", "23", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                "-c:a", "aac", "-b:a", "192k", "-t", f"{dur:.3f}", sai], check=True)
print("ok", sai, "| trocas de música em", round(TROCA_B, 1), round(TROCA_C, 1))
