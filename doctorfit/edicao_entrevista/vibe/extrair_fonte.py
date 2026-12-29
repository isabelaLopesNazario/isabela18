# Gera vibe/corte-N/fonte.mp4 (540x960, 30 fps) sem a "travadinha" do bruto do celular: lê a 60 fps, descarta quadros
# quase repetidos e escolhe para cada quadro de 30 fps o quadro único mais próximo (mesma técnica do montar.py).
import json, subprocess, sys
import numpy as np
BRUTO, W, H = 'bruto/entrevista.mp4', 540, 960
C = json.load(open('vibe/cortes.json'))
for c in C['cortes']:
    if len(sys.argv) > 1 and str(c['n']) not in sys.argv[1:]: continue
    ini, dur = c['ini'], c['dur']; n = int(round(dur * 30))
    F = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{ini:.3f}', '-t', f'{dur + 0.1:.3f}', '-i', BRUTO, '-vf',
                      'setpts=PTS-STARTPTS', '-an', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True, check=True).stdout,
                      np.uint8).reshape(-1, H, W, 3)
    g = F[:, ::2, ::2].mean(3); dif = np.r_[np.inf, np.abs(np.diff(g, axis=0)).mean((1, 2))]
    ref = np.array([np.median(dif[max(1, j - 15):j + 16]) for j in range(len(dif))])
    uni = [j for j in range(len(F)) if dif[j] >= 0.45 * ref[j]]
    esc, prev = [], -1
    for k in range(n):
        cand = [u for u in uni if u > prev] or [prev]
        u = min(cand, key=lambda u: abs(u - 2 * k)); esc.append(u); prev = u
    if c['n'] == 2:        # os primeiros ~0,24 s são de outro plano (troca de câmera do bruto): segura o 1º quadro do close
        j0 = next(u for u in uni if u >= int(0.24 * 60)); esc = [max(e, j0) for e in esc]
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-',
                          '-ss', f'{ini:.3f}', '-t', f'{dur:.3f}', '-i', 'vibe/audio.m4a', '-map', '0:v', '-map', '1:a',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '12', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k',
                          '-ar', '48000', '-shortest', '-movflags', '+faststart', f"vibe/corte-{c['n']}/fonte.mp4"], stdin=subprocess.PIPE)
    for e in esc: p.stdin.write(F[min(e, len(F) - 1)].tobytes())
    p.stdin.close(); p.wait()
    rep = sum(1 for a, b in zip(esc, esc[1:]) if a == b)
    print(f"corte {c['n']}: {n} quadros, {rep} repetidos")
