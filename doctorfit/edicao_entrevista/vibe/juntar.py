# Junta os 4 cortes do VibeClipper num vídeo só (ordem da história) + cartão final, com escurecida rápida entre as partes.
import subprocess
E = '/home/user/isabela18/doctorfit/edicao_entrevista'; C = '/home/user/isabela18/doctorfit/final/entrevista_cortes'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-framerate', '30', '-t', '3.5', '-i', f'{E}/assets/fim.png', '-f', 'lavfi',
                '-t', '3.5', '-i', 'anullsrc=r=48000:cl=stereo', '-vf', 'setsar=1,fade=t=in:d=0.4', '-c:v', 'libx264', '-crf', '18',
                '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ar', '48000', '-shortest', f'{E}/vibe/fim.mp4'], check=True)
fs = [f'{C}/corte-{n}.mp4' for n in (1, 2, 3, 4)] + [f'{E}/vibe/fim.mp4']
d = [float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout) for f in fs]
D, off, fv, fa, pv, pa = 0.3, 0, '', '', '0:v', '0:a'
for k in range(1, len(fs)):
    off += d[k - 1] - D
    fv += f'[{pv}][{k}:v]xfade=transition=fadeblack:duration={D}:offset={off:.3f}[v{k}];'; pv = f'v{k}'
    fa += f'[{pa}][{k}:a]acrossfade=d={D}[a{k}];'; pa = f'a{k}'
a = ['ffmpeg', '-v', 'error', '-y']
for f in fs: a += ['-i', f]
a += ['-filter_complex', fv + fa + f'[{pa}]alimiter=limit=0.8:level=false[au]', '-map', f'[{pv}]', '-map', '[au]', '-c:v', 'libx264',
      '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
      '-movflags', '+faststart', '/home/user/isabela18/doctorfit/final/doctorfit_entrevista_maria_impacto.mp4']
subprocess.run(a, check=True); print('duração', round(sum(d) - D * 4, 1))
