"""Trilha do "dia a dia" (gerada aqui por código, sem direitos de terceiros), baseada na trilha do MTB:
118 bpm, Am F C G, bumbo reto, palma no 2 e 4, chimbal no contratempo, baixo em colcheias, arpejo "pluck" e pad.
Começa só com pad + arpejo (1 compasso), entra a batida, e no fim (logo) a batida sai e o acorde final soa.
Uso: python3 trilha.py <duracao_s> <tempo_do_acorde_final_s> <saida.wav>
O acorde final cai num tempo forte (início de compasso); o volume desce nas últimas 4 batidas."""
import subprocess, sys, wave
import numpy as np
from scipy import signal
SR = 48000
dur, LOGO, sai = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3]
n = int(dur * SR); rng = np.random.default_rng(11)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
lp = lambda x, f: signal.sosfilt(signal.butter(2, f, "low", fs=SR, output="sos"), x)
hp = lambda x, f: signal.sosfilt(signal.butter(2, f, "high", fs=SR, output="sos"), x)
def pluck(m, d, dec=6.0):
    k = int(d * SR); u = np.arange(k) / SR; f = hz(m)
    s = sum(a * np.sin(2 * np.pi * f * h * u) * np.exp(-u * dec * h ** .5) for h, a in [(1, 1), (2, .5), (3, .25), (4, .12)])
    return s * np.clip(u / 0.003, 0, 1)
def baixo(m, d):
    k = int(d * SR); u = np.arange(k) / SR; f = hz(m)
    s = np.sign(np.sin(2 * np.pi * f * u)) * 0.5 + np.sin(2 * np.pi * f * u)
    return lp(s, 500) * np.exp(-u * 3) * np.clip(u / 0.004, 0, 1) * np.clip((d - u) / 0.02, 0, 1)
def pad(ms, d, corte=1800):
    k = int(d * SR); u = np.arange(k) / SR
    s = sum(np.sin(2 * np.pi * hz(m) * u) + 0.3 * np.sin(2 * np.pi * hz(m) * 1.005 * u) + 0.2 * np.sin(2 * np.pi * hz(m) * 2.01 * u) for m in ms)
    return lp(s * np.minimum(1, u / 0.6) * np.minimum(1, (d - u) / 0.8).clip(0, 1), corte)
def bumbo(): u = np.arange(int(.32 * SR)) / SR; return np.sin(2 * np.pi * (50 + 90 * np.exp(-u * 35)) * u) * np.exp(-u * 10)
def palma(): u = np.arange(int(.22 * SR)) / SR; return hp(rng.standard_normal(len(u)), 1000) * np.exp(-u * 24) * 0.6
def chimbal(): u = np.arange(int(.06 * SR)) / SR; return hp(rng.standard_normal(len(u)), 7000) * np.exp(-u * 70) * 0.35
y = np.zeros((n, 2))
def put(s, t, pan=0.0, g=1.0):
    i = int(t * SR)
    if i >= n or i < 0: return
    s = s[: n - i]; y[i:i + len(s), 0] += s * g * (1 - pan); y[i:i + len(s), 1] += s * g * (1 + pan)
bpm = 118; bat = 60 / bpm; comp = 4 * bat
prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]   # Am F C G
ARP = [0, 1, 2, 1, 2, 0, 1, 2]
for c in range(int(dur / comp) + 2):
    t0 = c * comp; ac = prog[c % 4]
    if t0 > dur: break
    final = t0 >= LOGO - 0.2
    if final:   # acorde final soando
        put(pad([57, 60, 64, 69], dur - t0 + 0.5), t0, 0, 0.10)
        put(pluck(45, dur - t0 + 0.5, 1.5), t0, 0, 0.25); put(bumbo(), t0, 0, 0.35)
        break
    put(pad([m + 12 for m in ac], comp + 0.6), t0, 0, 0.055)
    for k in range(16):   # arpejo em semicolcheias
        put(pluck(ac[ARP[k % 8]] + 24, 0.4), t0 + k * bat / 4, 0.3 * (1 if k % 2 else -1), 0.05 if k % 2 else 0.07)
    if c == 0: continue   # 1º compasso: só pad e arpejo
    for k in range(4): put(bumbo(), t0 + k * bat, 0, 0.42)
    for k in (1, 3): put(palma(), t0 + k * bat, 0.05, 0.16)
    for k in range(4): put(chimbal(), t0 + k * bat + bat / 2, -0.2, 0.22)
    for k in range(8): put(baixo(ac[0] - 24, bat / 2 * 0.9), t0 + k * bat / 2, 0, 0.20)
ir_n = int(1.6 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.35); ir = lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum())
for ch in range(2): y[:, ch] += 0.15 * signal.fftconvolve(y[:, ch], ir)[:n]
u = np.arange(n) / SR
FIM = 4 * bat   # desce nas últimas 4 batidas (curva suave, chega a zero no fim)
y *= (np.minimum(1, u / 0.4) * (0.5 + 0.5 * np.cos(np.pi * np.clip((u - (dur - FIM)) / FIM, 0, 1))))[:, None]
y /= np.abs(y).max() + 1e-9
with wave.open(sai, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 0.9 * 32767).astype(np.int16).tobytes())
print("ok", sai)
