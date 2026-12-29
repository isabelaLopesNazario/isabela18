# Junta os 4 cortes do VibeClipper num vídeo só (ordem da história) + cartão final, com escurecida rápida entre as partes.
import subprocess
E = '/home/user/isabela18/doctorfit/edicao_entrevista'; C = '/home/user/isabela18/doctorfit/final/entrevista_cortes'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-framerate', '30', '-t', '3.5', '-i', f'{E}/assets/fim.png', '-f', 'lavfi',
                '-t', '3.5', '-i', 'anullsrc=r=48000:cl=stereo', '-vf', 'setsar=1,fade=t=in:d=0.4', '-c:v', 'libx264', '-crf', '18',
                '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ar', '48000', '-shortest', f'{E}/vibe/fim.mp4'], check=True)
import sys
SEM = '--sem-legenda' in sys.argv
if SEM:   # versão pedida depois: sem legenda e com a apresentação (Renan apresenta, Maria se apresenta + evolução)
    fs = [f'{E}/vibe/sem_legenda/parte-{n}.mp4' for n in (10, 5, 11, 12, 13, 14, 8, 15, 9)] + [f'{E}/vibe/fim.mp4']
else:
    fs = [f'{C}/corte-{n}.mp4' for n in (1, 2, 3, 4)] + [f'{E}/vibe/fim.mp4']
SAIDA = '/home/user/isabela18/doctorfit/final/' + ('doctorfit_entrevista_maria_completa_sem_legenda.mp4' if SEM else 'doctorfit_entrevista_maria_impacto.mp4')
d = [float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout) for f in fs]
# som: cada parte é posicionada no tempo EXATO em que o vídeo dela começa (adelay) e somada (amix),
# com fade curto nas pontas — assim a boca nunca sai de sincronia, por menor que seja a diferença de duração do áudio.
D, off, fv, pv = 0.3, 0, '', '0:v'
ini = [0.0]
for k in range(1, len(fs)):
    off += d[k - 1] - D; ini.append(off)
    fv += f'[{pv}][{k}:v]xfade=transition=fadeblack:duration={D}:offset={off:.3f}[v{k}];'; pv = f'v{k}'
fa = ''
for k in range(len(fs)):
    ms = int(round(ini[k] * 1000))
    fa += (f'[{k}:a]aresample=48000,asetpts=PTS-STARTPTS,afade=t=in:d={D / 2},afade=t=out:st={d[k] - D / 2:.3f}:d={D / 2},'
           f'adelay={ms}|{ms}[p{k}];')
fa += ''.join(f'[p{k}]' for k in range(len(fs))) + f'amix=inputs={len(fs)}:normalize=0:duration=longest[mx];'
pa = 'mx'
a = ['ffmpeg', '-v', 'error', '-y']
for f in fs: a += ['-i', f]
a += ['-filter_complex', fv + fa + f'[{pa}]alimiter=limit=0.8:level=false[au]', '-map', f'[{pv}]', '-map', '[au]', '-c:v', 'libx264',
      '-crf', ('21' if SEM else '19'), '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
      '-movflags', '+faststart', SAIDA]
subprocess.run(a, check=True); print('duração', round(sum(d) - D * 4, 1))
