# Cola legenda, nomes e títulos (sobre/*.png) por cima de trechos/base.mp4 e normaliza o som (-14 LUFS)
import json, subprocess
L = json.load(open('sobre/lista.json'))
args = ['ffmpeg', '-v', 'error', '-y', '-i', 'trechos/base.mp4']
f = ''
for i, (png, s, e) in enumerate(L):
    d = max(e - s, 0.3); fi = 0.45 if 'tit_' in png else 0.2; fo = 0.35 if 'tit_' in png else 0.15
    args += ['-loop', '1', '-framerate', '30', '-t', f'{d:.2f}', '-i', png]
    f += (f'[{i+1}:v]format=rgba,fade=in:st=0:d={fi}:alpha=1,fade=out:st={d-fo:.2f}:d={fo}:alpha=1,'
          f'setpts=PTS+{s}/TB[o{i}];')
prev = '0:v'
for i in range(len(L)):
    f += f'[{prev}][o{i}]overlay=0:0:eof_action=pass[v{i}];'; prev = f'v{i}'
open('trechos/filtro.txt', 'w').write(f.rstrip(';'))
args += ['-filter_complex_script', 'trechos/filtro.txt', '-map', f'[{prev}]', '-map', '0:a',
         '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000',
         '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-pix_fmt', 'yuv420p', '-g', '30',
         '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '../final/doctorfit_aprendizados_2026_v1.mp4']
subprocess.run(args, check=True)
