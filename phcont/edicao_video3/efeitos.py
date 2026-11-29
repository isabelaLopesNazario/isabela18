"""Efeitos sonoros do vídeo 3 (gerados aqui, sem direitos de terceiros) e mixagem com a voz.
Poucos sons, só nos momentos-chave, com timbre mais natural (filtros + reverberação leve), nada de bipe.
Uso: python3 efeitos.py ../final/<entrada>.mp4 ../final/<saida>.mp4"""
import json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np
from scipy import signal

SR = 48000
AQUI = Path(__file__).parent
W = json.load(open(AQUI / "assets/transcript.json")); W = W["words"] if isinstance(W, dict) else W

def t(p, n=1):
    k = 0
    for w in W:
        if re.sub(r"[^\wç]", "", w["text"].lower()) == p:
            k += 1
            if k == n:
                return w["start"]
    raise KeyError(p)

rng = np.random.default_rng(11)
_ir = None
def reverb(x, mix=0.18, tempo=0.9):
    """sala pequena: resposta de impulso de ruído decaindo, filtrada"""
    global _ir
    if _ir is None:
        n = int(tempo * SR); e = np.exp(-np.arange(n) / SR / (tempo / 5))
        ir = rng.standard_normal(n) * e
        _ir = signal.sosfilt(signal.butter(2, 5000, "low", fs=SR, output="sos"), ir)
        _ir /= np.sqrt((_ir ** 2).sum())
    mol = signal.fftconvolve(x, _ir)[: len(x) + len(_ir) // 2]
    seco = np.pad(x, (0, len(mol) - len(x)))
    return seco + mix * mol

def whoosh(dur=0.75, f0=300, f1=2600, forca=1.0):
    """ar passando: ruído com o filtro varrendo de grave para agudo, sobe devagar e corta suave"""
    n = int(dur * SR)
    x = rng.standard_normal(n)
    f, tt, Z = signal.stft(x, SR, nperseg=1024)
    fc = f0 * (f1 / f0) ** np.clip(tt / dur, 0, 1)                     # centro do filtro ao longo do tempo
    banda = np.exp(-0.5 * (np.log((f[:, None] + 1) / fc[None, :]) / 0.55) ** 2)
    _, y = signal.istft(Z * banda, SR, nperseg=1024)
    y = y[:n]
    u = np.arange(n) / n
    env = np.where(u < 0.7, (u / 0.7) ** 2, (1 - (u - 0.7) / 0.3) ** 1.5)
    y = y * env
    return reverb(y / np.abs(y).max() * 0.55 * forca, 0.22)

def risco():
    """marcador passando no papel: ruído agudo curto com leve aspereza"""
    n = int(0.42 * SR)
    x = rng.standard_normal(n)
    x = signal.sosfilt(signal.butter(2, [1800, 7000], "band", fs=SR, output="sos"), x)
    u = np.arange(n) / SR
    env = np.clip(u / 0.03, 0, 1) * np.exp(-np.clip(u - 0.25, 0, None) / 0.05)
    aspero = 1 + 0.35 * np.sin(2 * np.pi * 38 * u)                       # textura do traço
    y = x * env * aspero
    return reverb(y / np.abs(y).max() * 0.33, 0.15)

def sino(f=1046.5, dur=1.6):
    """sininho suave (positivo): parciais de sino com decaimento natural"""
    n = int(dur * SR); u = np.arange(n) / SR
    y = np.zeros(n)
    for mult, amp, dec in [(1, 1, 0.9), (2.0, 0.35, 0.5), (3.0, 0.18, 0.3), (4.16, 0.1, 0.2)]:
        y += amp * np.sin(2 * np.pi * f * mult * u) * np.exp(-u / dec)
    y += 0.6 * np.sin(2 * np.pi * f * 1.5 * u) * np.exp(-u / 0.7) * (u > 0.09)   # segunda nota (quinta), leve
    y *= np.clip(u / 0.004, 0, 1)
    return reverb(y / np.abs(y).max() * 0.22, 0.25)

def negativo():
    """batida abafada e grave (negativo), sem bipe"""
    n = int(0.5 * SR); u = np.arange(n) / SR
    corpo = np.sin(2 * np.pi * np.cumsum(140 * np.exp(-u * 5) + 70) / SR) * np.exp(-u / 0.12)
    clique = signal.sosfilt(signal.butter(2, 900, "low", fs=SR, output="sos"), rng.standard_normal(n)) * np.exp(-u / 0.015)
    y = corpo + 0.5 * clique / np.abs(clique).max()
    return reverb(y / np.abs(y).max() * 0.42, 0.12)

# poucos sons, só nos momentos que importam
ev = [
    (t("vão") - 0.02, risco()),                 # siglas sendo riscadas
    (5.89 - 0.45, whoosh()),                    # a tela cheia encolhe para o cartão
    (t("plano") - 0.02, sino()),                # "com um plano" (positivo, dourado)
    (t("concorrente") - 0.02, negativo()),      # "concorrente" (negativo, vermelho)
    (24.2 - 0.8 - 0.35, whoosh(0.7, 2400, 350, 0.8)),   # o cartão cresce de volta (varre de agudo para grave)
    (27.0 - 0.4, whoosh(0.9, 250, 1800, 0.7)),          # entrada da logo
]

entrada, saida = sys.argv[1], sys.argv[2]
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", entrada],
                           capture_output=True, text=True).stdout)
y = np.zeros(int((dur + 2) * SR))
for quando, s in ev:
    i = int(max(0, quando) * SR)
    y[i:i + len(s)] += s[: len(y) - i]
y = np.clip(y, -1, 1)
tmp = AQUI / "assets/efeitos.wav"
with wave.open(str(tmp), "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((np.stack([y, y], 1) * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", entrada, "-i", str(tmp), "-filter_complex",
                "[1:a]volume=0.5[e];[0:a][e]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", saida], check=True)
print(len(ev), "efeitos ->", saida)
