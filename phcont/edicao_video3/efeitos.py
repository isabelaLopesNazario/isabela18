"""Efeitos sonoros do vídeo 3 (gerados aqui, sem direitos de terceiros) e mixagem com a voz.
Uso: python3 efeitos.py ../final/<entrada>.mp4 ../final/<saida>.mp4"""
import json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 48000
AQUI = Path(__file__).parent
W = json.load(open(AQUI / "assets/transcript.json")); W = W["words"] if isinstance(W, dict) else W
CORRIGE = {"SMS,": "ICMS,"}
for w in W:
    w["text"] = CORRIGE.get(w["text"], w["text"])

def t(p, n=1):
    k = 0
    for w in W:
        if re.sub(r"[^\wç]", "", w["text"].lower()) == p:
            k += 1
            if k == n:
                return w["start"]
    raise KeyError(p)

rng = np.random.default_rng(3)
def env(n, a=0.004, r=0.15):
    x = np.arange(n) / SR
    return np.minimum(1, x / a) * np.exp(-x / r)
def tom(f0, f1, dur, a=0.004, r=0.12, harm=0.25):
    n = int(dur * SR); x = np.arange(n) / SR
    f = f0 + (f1 - f0) * x / dur
    fase = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(fase) + harm * np.sin(2 * fase)) * env(n, a, r)
def ruido(dur, suave=40):
    n = int(dur * SR)
    return np.convolve(rng.standard_normal(n), np.ones(suave) / suave, mode="same")

SONS = {
    # letra/palavra entrando: "tic" curto e macio
    "tic": lambda: tom(1800, 1500, 0.06, 0.001, 0.018, 0.1) * 0.35,
    # caixa/nó aparecendo: pop suave
    "pop": lambda: tom(420, 900, 0.14, 0.002, 0.045) * 0.5,
    # risco nas siglas: "zip" de caneta
    "risco": lambda: (lambda y: y / np.abs(y).max() * 0.38)(ruido(0.28, 8) * np.exp(-((np.arange(int(.28 * SR)) / SR - .1) / .08) ** 2)),
    # troca de tela: whoosh
    "whoosh": lambda: (lambda y: y / np.abs(y).max() * 0.32)(ruido(0.55, 25) * np.exp(-((np.arange(int(.55 * SR)) / SR - .3) / .13) ** 2)),
    # positivo (dourado): plim
    "plim": lambda: (tom(1318, 1318, 0.7, 0.002, 0.2, 0) + 0.6 * tom(1976, 1976, 0.7, 0.002, 0.18, 0)) * 0.22,
    # negativo (vermelho): dois tons descendo
    "negativo": lambda: np.concatenate([tom(392, 380, 0.13, 0.003, 0.08), tom(311, 300, 0.25, 0.003, 0.12)]) * 0.33,
    # barra do gráfico subindo
    "sobe": lambda: tom(300, 780, 0.5, 0.01, 0.35, 0.15) * 0.18,
}

ev = []
# começo: cada sigla entra com um tic; o risco com o "zip"
for p in ["icms", "iss", "pis", "cofins"]:
    ev.append((t(p) - 0.03, "tic"))
ev.append((t("vão"), "risco"))
ev.append((t("está") - 0.05, "whoosh"))
ev += [(t("está") - 0.02, "tic"), (t("pronta") - 0.02, "tic")]
# tela cheia encolhe para o cartão
ev.append((5.89, "whoosh"))
ev += [(t("ibs") - 0.02, "tic"), (t("cbs") - 0.02, "tic"), (t("mudam") - 0.2, "pop")]
for p in ["preço", "margem", "crédito"]:
    ev.append((t(p) - 0.08, "pop"))
# paga mais (dourado) / paga menos (vermelho)
ev.append((11.2 - 0.25, "whoosh"))
ev += [(t("mais"), "plim"), (t("menos"), "negativo")]
# gráfico
ev.append((14.22 - 0.25, "whoosh"))
for p in ["ano", "regras", "cada", "etapa"]:
    ev.append((t(p) - 0.05, "sobe"))
# com um plano / concorrente
ev.append((18.9 - 0.25, "whoosh"))
ev += [(t("plano"), "plim"), (t("concorrente"), "negativo")]
# cartão volta para a tela cheia, 1º dia, logo
ev.append((24.2 - 0.8, "whoosh"))
ev += [(t("desde") - 0.02, "tic"), (t("primeiro") - 0.02, "tic"), (t("dia") - 0.02, "tic")]
ev.append((26.97, "whoosh"))

entrada, saida = sys.argv[1], sys.argv[2]
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", entrada],
                           capture_output=True, text=True).stdout)
y = np.zeros(int((dur + 1) * SR))
for quando, nome in ev:
    s = SONS[nome](); i = int(max(0, quando) * SR)
    y[i:i + len(s)] += s[: len(y) - i]
y = np.clip(y, -1, 1)
tmp = AQUI / "assets/efeitos.wav"
with wave.open(str(tmp), "wb") as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((np.stack([y, y], 1) * 32767).astype(np.int16).tobytes())
# voz em primeiro plano; efeitos ~13 dB abaixo; volume final padrão (-14 LUFS)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", entrada, "-i", str(tmp), "-filter_complex",
                "[1:a]volume=0.32[e];[0:a][e]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", saida], check=True)
print(len(ev), "efeitos ->", saida)
