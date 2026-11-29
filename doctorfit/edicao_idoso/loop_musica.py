"""Repete uma música curta até cobrir o vídeo sem parecer cortada.
Acha dois trechos que soam quase iguais (A e B) e, ao chegar em B, volta para A misturando os dois devagar
(2,5 s, potência igual). No fim, a música some devagar.
Uso: python3 loop_musica.py <musica.(wav|mov|mp4)> <saida.wav> <duração em segundos>"""
import subprocess, sys, wave, tempfile
import numpy as np
from scipy import signal

ent, sai, TOT = sys.argv[1], sys.argv[2], float(sys.argv[3])
tmp = tempfile.mktemp(suffix=".wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ent, "-vn", "-ac", "2", "-ar", "48000", tmp], check=True)
w = wave.open(tmp); sr = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(np.float32) / 32768
dur = len(x) / sr; XFs = 2.5; XF = int(XFs * sr)

# corta silêncio do começo (se houver)
nivel = np.sqrt(signal.convolve((x.mean(1)) ** 2, np.ones(2400) / 2400, mode="same"))
ini = int(np.argmax(nivel > 10 ** (-40 / 20))); x = x[ini:]; dur = len(x) / sr

mono = x.mean(1)
_, _, Z = signal.stft(mono, sr, nperseg=4096, noverlap=4096 - 1024)
S = np.log1p(np.abs(Z)[:400]); S -= S.mean(1, keepdims=True); S /= np.linalg.norm(S, axis=0, keepdims=True) + 1e-9
hop = 1024 / sr; W = int(2.0 / hop); n = S.shape[1]
melhor = (-9, 0, 0)
for L in range(int(dur * 0.55 / hop), int((dur - XFs - 0.5) / hop)):          # repete o maior trecho possível
    for a in range(int(0.5 / hop), n - L - W - int(XFs / hop), 2):
        c = (S[:, a:a + W] * S[:, a + L:a + L + W]).sum(0).mean()
        if c > melhor[0]:
            melhor = (c, a, L)
c, a, L = melhor
A = int((a + W) * hop * sr); B = int((a + W + L) * hop * sr)                  # emenda logo depois da janela parecida
t = np.linspace(0, np.pi / 2, XF)[:, None]; fo, fi = np.cos(t), np.sin(t)
partes = [x[:B]]; pos = B / sr; emendas = []
while pos < TOT:
    emendas.append(round(pos, 1))
    partes += [x[B:B + XF] * fo + x[A:A + XF] * fi, x[A + XF:B]]; pos += (B - A) / sr
out = np.concatenate(partes)[: int(TOT * sr)]
u = np.arange(len(out)) / sr
out *= np.minimum(1, (TOT - u) / 2.5).clip(0, 1)[:, None]
out /= np.abs(out).max() + 1e-9
with wave.open(sai, "wb") as o:
    o.setnchannels(2); o.setsampwidth(2); o.setframerate(sr)
    o.writeframes((out * 0.89 * 32767).astype(np.int16).tobytes())
print(f"música {dur:.1f}s | trecho repetido {A / sr:.2f}→{B / sr:.2f}s (semelhança {c:.2f}) | emendas no vídeo em {emendas} s")
