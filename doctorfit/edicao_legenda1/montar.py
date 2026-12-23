# Queima a legenda (PNGs de legendas.cjs) no vídeo, com entrada/saída suave de 0,25 s
import json, subprocess
L = json.load(open('legendas.json'))
args = ['ffmpeg', '-v', 'error', '-y', '-i', 'bruto.mp4']
f = '[0:v]scale=1080:1920:flags=lanczos,setsar=1[v0];'
for i, (_, a, b) in enumerate(L):
    d = b - a
    args += ['-loop', '1', '-framerate', '60', '-t', f'{d:.2f}', '-i', f'assets/leg_{i:02d}.png']
    f += (f'[{i+1}:v]format=rgba,fade=in:st=0:d=0.25:alpha=1,fade=out:st={d-0.2:.2f}:d=0.2:alpha=1,'
          f'setpts=PTS+{a}/TB[l{i}];[v{i}][l{i}]overlay=0:0:eof_action=pass[v{i+1}];')
f = f.rstrip(';')
args += ['-filter_complex', f, '-map', f'[v{len(L)}]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'slow',
         '-crf', '18', '-pix_fmt', 'yuv420p', '-g', '60', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart',
         '../final/doctorfit_convite_confraternizacao_legenda_v1.mp4']
subprocess.run(args, check=True)
