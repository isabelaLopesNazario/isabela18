# Retrospectiva DoctorFit 2026 (antes 24/12) com a música do vídeo da cliente do começo ao fim:
# abertura (zoom no ritmo da música) + vídeo da cliente, e a música continua sincronizada
# (a abertura dura 10 batidas = 6,5 s, então os cortes do vídeo dela seguem caindo na batida).
import subprocess, numpy as np, wave
L, D = 6.5, 0.35
def run(a): subprocess.run(a, check=True)
run(['ffmpeg', '-v', 'error', '-y', '-i', 'bruto/parte2.mov', '-vn', '-ac', '2', '-ar', '48000', '-f', 's16le', 'trabalho/musica.raw'])
m = np.fromfile('trabalho/musica.raw', np.int16).reshape(-1, 2).astype(np.float32)
SR = 48000; p2 = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'bruto/parte2.mov'], capture_output=True, text=True).stdout)
total = L + p2
# Sem repetição perceptível: debaixo do vídeo dela a música toca INTEIRA e no lugar original (cortes na batida).
# Debaixo da abertura entra um pedaço do meio da música (3,93 s a 10,43 s = 10 batidas) que termina num ponto
# que soa igual ao começo (escolhido por comparação de timbre/acordes), emendado com cruzamento curto na batida.
s0, x = int(3.93 * SR), int(0.12 * SR)
A = m[s0:s0 + int(L * SR) + x].copy(); Bm = m.copy()
f = np.linspace(0, np.pi / 2, x)[:, None]
y = np.concatenate([A[:-x], A[-x:] * np.cos(f) + Bm[:x] * np.sin(f), Bm[x:]])
# whoosh suave junto com o clarão para disfarçar ainda mais a emenda
rng = np.random.default_rng(1); k = int(0.6 * SR); r = rng.standard_normal(k)
from scipy import signal
r = signal.sosfilt(signal.butter(2, [400, 7000], 'band', fs=SR, output='sos'), r) * np.hanning(k) * 2500
i = int((L - 0.35) * SR); y[i:i + k] += r[:, None]
total = len(y) / SR
u = np.arange(len(y)) / SR; y *= np.minimum(1, (total - u) / 1.5).clip(0, 1)[:, None]
with wave.open('trabalho/musica_longa.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.clip(y, -32768, 32767).astype(np.int16).tobytes())
run(['ffmpeg', '-v', 'error', '-y', '-i', 'trabalho/entrada_musica.mp4', '-i', 'bruto/parte2.mov', '-i', 'trabalho/musica_longa.wav',
     '-filter_complex', f'[0:v]trim=0:{L + D},setpts=PTS-STARTPTS,fps=30,format=yuv420p,setsar=1[a];'
     f'[1:v]fps=30,scale=1080:1920,format=yuv420p,setsar=1[b];[a][b]xfade=transition=fadewhite:duration={D}:offset={L}[v];'
     '[2:a]loudnorm=I=-14:TP=-1.5:LRA=11[au]',
     '-map', '[v]', '-map', '[au]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-g', '30',
     '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', '../final/doctorfit_retrospectiva_2026.mp4'])
print('ok', round(total, 2))
