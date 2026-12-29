# Vídeo principal da entrevista (Prof. Renan + aluna Maria Catarina).
# Passo 1: corta cada trecho do bruto (-ss/-t, setpts=PTS-STARTPTS; 60 -> 30 fps escolhendo quadros únicos, ver cortar()),
#          aplica o enquadramento
#          (trabalho/enquadramento.json "principal", interpolado quadro a quadro) e grava trechos/tNN.mp4 + .wav.
# Passo 2: junta por assunto (corte direto dentro do assunto, dissolve 0,35 s + acrossfade entre assuntos e no cartão
#          final) -> trechos/base.mp4 (só vídeo) e trechos/voz.wav. Grava trabalho/linha_tempo.json.
# Uso: python3 montar.py        (a partir desta pasta)
import json, os, subprocess, sys
import numpy as np, cv2

AQUI = os.path.dirname(os.path.abspath(__file__)); os.chdir(AQUI)
BRUTO = 'bruto/entrevista.mp4'; FPS = 30; D = 0.35; FIM = 3.0; ZMAX = 1.35; PUNCH = 1.08
os.makedirs('trechos', exist_ok=True)

P = json.load(open('trabalho/plano_cortes.json'))
E = {t['id']: t for t in json.load(open('trabalho/enquadramento.json'))['principal']}

# ajustes do criativo para o gancho
g = [list(x) for x in P['gancho']]; g[0][0] = 166.80; g[1][1] = 172.22
TR = [dict(id=f'gancho_{i}', a=x[0], b=x[1], txt=x[2], assunto='GANCHO') for i, x in enumerate(g)]
TR += [dict(id=f'trecho_{i}', a=x[0], b=x[1], txt=x[2], assunto=x[4]) for i, x in enumerate(P['trechos'])]
for t in TR:
    e = E[t['id']]; t.update(falante=e['falante'], camera=e['camera'], q=[list(x) for x in e['quadros']],
                              seg=e['seguranca'], zoom=e['quadros'][0][1])
    t['n'] = int(round((t['b'] - t['a']) * FPS)); t['d'] = t['n'] / FPS

# punch-in: dentro do mesmo assunto e da mesma câmera, se o zoom quase não muda, alterna 1,0 <-> 1,08
for p, t in zip(TR, TR[1:]):
    if p['assunto'] != t['assunto'] or p['camera'] != t['camera']: continue
    r = max(p['zoom'], t['zoom']) / min(p['zoom'], t['zoom'])
    if r >= 1.055: continue
    op = [z for z in (p['zoom'] * PUNCH, p['zoom'] / PUNCH) if 1.0 <= z <= ZMAX + 1e-6]
    z = min(op, key=lambda z: abs(z - t['zoom']))
    print(f"punch-in {t['id']}: zoom {t['zoom']:.3f} -> {z:.3f} (anterior {p['zoom']:.3f})")
    for x in t['q']: x[1] = z
    t['zoom'] = z

def quadro(t, tb):
    q = t['q']; ts = [x[0] for x in q]
    z, cx, cy = (np.interp(tb, ts, [x[i] for x in q]) for i in (1, 2, 3))
    hw, hh = 0.5 / z, 0.5 / z
    cx = min(max(cx, hw), 1 - hw); cy = min(max(cy, hh), 1 - hh)
    return z, cx, cy

def cortar(i, t):
    out = f'trechos/t{i:02d}.mp4'; wav = f'trechos/t{i:02d}.wav'
    if not (os.path.exists(out) and os.path.exists(wav) and '--refazer' not in sys.argv):
        W, H = 540, 960
        # o bruto (celular, "60 fps") tem quadros quase repetidos em cadência irregular: com fps=30:round=near alguns
        # trechos saíam com 1 de cada 3 quadros repetido (travadinha). Lê a 60 fps, descarta os quase repetidos
        # (diferença < 45% da mediana local) e escolhe para cada quadro de 30 fps o quadro único mais próximo.
        dec = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f"{t['a']:.3f}", '-t', f"{t['d'] + 0.1:.3f}", '-i', BRUTO,
                              '-vf', 'setpts=PTS-STARTPTS', '-an', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'],
                             capture_output=True, check=True).stdout
        F = np.frombuffer(dec, np.uint8).reshape(-1, H, W, 3)
        g = F[:, ::2, ::2].mean(3)
        dif = np.r_[np.inf, np.abs(np.diff(g, axis=0)).mean((1, 2))]
        ref = np.array([np.median(dif[max(1, j - 15):j + 16]) for j in range(len(dif))])
        uni = [j for j in range(len(F)) if dif[j] >= 0.45 * ref[j]]
        esc, prev = [], -1
        for k in range(t['n']):
            cand = [u for u in uni if u > prev] or [prev]
            u = min(cand, key=lambda u: abs(u - 2 * k)); esc.append(u); prev = u
        t['quadros_fonte'] = esc
        enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '1080x1920', '-r', '30',
                                '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-crf', '11', '-g', '30', '-pix_fmt', 'yuv420p', out],
                               stdin=subprocess.PIPE)
        for k in range(t['n']):
            z, cx, cy = quadro(t, t['a'] + esc[k] / 60)
            s = 2 * z  # 1080 / (540 / z)
            M = np.float32([[s, 0, 540 - s * cx * W], [0, s, 960 - s * cy * H]])
            enc.stdin.write(cv2.warpAffine(F[esc[k]], M, (1080, 1920), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE).tobytes())
        enc.stdin.close(); enc.wait(); del F
        f = 0.015
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f"{t['a']:.3f}", '-i', BRUTO, '-vn', '-t', f"{t['d']:.4f}",
                        '-af', f"aresample=48000,apad,atrim=0:{t['d']:.4f},afade=t=in:d={f},afade=t=out:st={t['d'] - f:.4f}:d={f}",
                        '-ac', '2', '-c:a', 'pcm_s16le', wav], check=True)
    return out, wav

arq = [cortar(i, t) for i, t in enumerate(TR)]
print('trechos ok')

# cartão final
if not os.path.exists('trechos/fim.mp4') or '--refazer' in sys.argv:
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-framerate', '30', '-i', 'assets/fim.png', '-t', str(FIM),
                    '-vf', 'scale=1080:1920,setsar=1,format=yuv420p', '-c:v', 'libx264', '-crf', '11', '-g', '30', 'trechos/fim.mp4'], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', str(FIM),
                    '-c:a', 'pcm_s16le', 'trechos/fim.wav'], check=True)

# grupos por assunto
grupos = []
for i, t in enumerate(TR):
    if not grupos or grupos[-1]['assunto'] != t['assunto']: grupos.append(dict(assunto=t['assunto'], idx=[]))
    grupos[-1]['idx'].append(i)
grupos.append(dict(assunto='FIM', idx=['fim']))
ini = 0.0
for k, g_ in enumerate(grupos):
    g_['dur'] = FIM if g_['assunto'] == 'FIM' else sum(TR[i]['d'] for i in g_['idx'])
    g_['ini'] = ini; ini += g_['dur'] - D
    off = g_['ini']
    if g_['assunto'] != 'FIM':
        for i in g_['idx']: TR[i]['t0'] = off; off += TR[i]['d']
total = grupos[-1]['ini'] + grupos[-1]['dur']

def juntar(tipo):
    ins, fc, rot = [], '', []
    for k, g_ in enumerate(grupos):
        fs = ['trechos/fim.' + ('mp4' if tipo == 'v' else 'wav')] if g_['assunto'] == 'FIM' else \
             [arq[i][0 if tipo == 'v' else 1] for i in g_['idx']]
        base = len(ins); ins += fs
        lab = ''.join(f'[{base + j}:{tipo[0] if tipo == "v" else "a"}]' for j in range(len(fs)))
        fc += f"{lab}concat=n={len(fs)}:v={1 if tipo == 'v' else 0}:a={0 if tipo == 'v' else 1}[g{k}];"
    prev = 'g0'
    for k in range(1, len(grupos)):
        if tipo == 'v':
            fc += f"[{prev}][g{k}]xfade=transition=fade:duration={D}:offset={grupos[k]['ini']:.4f}[x{k}];"
        else:
            fc += f"[{prev}][g{k}]acrossfade=d={D}:c1=tri:c2=tri[x{k}];"
        prev = f'x{k}'
    args = ['ffmpeg', '-v', 'error', '-y']
    for f in ins: args += ['-i', f]
    args += ['-filter_complex', fc.rstrip(';'), '-map', f'[{prev}]']
    if tipo == 'v': args += ['-c:v', 'libx264', '-preset', 'fast', '-crf', '11', '-g', '30', '-pix_fmt', 'yuv420p', '-r', '30', 'trechos/base.mp4']
    else: args += ['-c:a', 'pcm_s16le', '-ar', '48000', 'trechos/voz.wav']
    subprocess.run(args, check=True)

juntar('v'); juntar('a')
json.dump(dict(total=total, D=D, FIM=FIM,
               grupos=[{k: v for k, v in g_.items()} for g_ in grupos],
               trechos=[{k: v for k, v in t.items() if k != 'q'} for t in TR]),
          open('trabalho/linha_tempo.json', 'w'), ensure_ascii=False, indent=1)
print('duração total', round(total, 2), [(g_['assunto'], round(g_['ini'], 2)) for g_ in grupos])
