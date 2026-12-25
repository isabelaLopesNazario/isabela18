# Retrospectiva 24/12 com a música do vídeo da cliente do começo ao fim:
# abertura (zoom no ritmo da música) + vídeo da cliente, e a música continua sincronizada
# (a abertura dura 10 batidas = 6,5 s, então os cortes do vídeo dela seguem caindo na batida).
import subprocess, numpy as np, wave
L, D = 6.5, 0.35
def run(a): subprocess.run(a, check=True)
run(['ffmpeg', '-v', 'error', '-y', '-i', 'bruto/parte2.mov', '-vn', '-ac', '2', '-ar', '48000', '-f', 's16le', 'trabalho/musica.raw'])
m = np.fromfile('trabalho/musica.raw', np.int16).reshape(-1, 2).astype(np.float32)
SR = 48000; p2 = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'bruto/parte2.mov'], capture_output=True, text=True).stdout)
total = L + p2
# a música tem 14,8 s: depois da última batida (14,28 s) volta para a batida de 1,35 s, com emenda curta
a, b, x = int(14.28 * SR), int(1.35 * SR), int(0.06 * SR)
resto = int(total * SR) - a + x
parte = m[b - x:b - x + resto].copy()
f = np.linspace(0, 1, x)[:, None]
y = np.concatenate([m[:a - x], m[a - x:a] * (1 - f) + parte[:x] * f, parte[x:]])[:int(total * SR)]
u = np.arange(len(y)) / SR; y *= np.minimum(1, (total - u) / 1.5).clip(0, 1)[:, None]
with wave.open('trabalho/musica_longa.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(np.clip(y, -32768, 32767).astype(np.int16).tobytes())
run(['ffmpeg', '-v', 'error', '-y', '-i', 'trabalho/entrada_musica.mp4', '-i', 'bruto/parte2.mov', '-i', 'trabalho/musica_longa.wav',
     '-filter_complex', f'[0:v]trim=0:{L + D},setpts=PTS-STARTPTS,fps=30,format=yuv420p,setsar=1[a];'
     f'[1:v]fps=30,scale=1080:1920,format=yuv420p,setsar=1[b];[a][b]xfade=transition=fadewhite:duration={D}:offset={L}[v];'
     '[2:a]loudnorm=I=-14:TP=-1.5:LRA=11[au]',
     '-map', '[v]', '-map', '[au]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-g', '30',
     '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', '../final/doctorfit_retrospectiva_24-12_v2.mp4'])
print('ok', round(total, 2))
