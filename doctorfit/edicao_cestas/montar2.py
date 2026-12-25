# v2 do vídeo "Maior aprendizado de 2026" — com direção: gancho com fotos + pergunta, capítulos por tema
# (SUPERAÇÃO, DISCIPLINA, SAÚDE, SEM DESCULPAS, EQUIPE), dissolvência suave entre as pessoas (nada de corte seco)
# e piano calmo por baixo das vozes. Gera trechos2/base.mp4 + trabalho/sobreposicoes2.json.
import json, os, re, subprocess, wave
import numpy as np
from scipy import signal
from PIL import Image, ImageOps

B = 'bruto/20261223_{}.mp4'; T = 'trabalho/20261223_{}.json'
os.makedirs('trechos2', exist_ok=True)
D = 0.5          # duração de cada dissolvência
FIM = 4.0

# ('foto', arquivo, duração) ou ('video', id, início, fim, nome, papel, capítulo)
TRECHOS = [
    ('foto', 'fotos/20261223_102146.jpg', 2.0),
    ('foto', 'fotos/20261223_105146.jpg', 2.0),
    ('foto', 'fotos/20261223_102217.jpg', 2.0),
    ('video', '142434', 7.35, 14.95, 'PAMELA', 'ALUNA', ('01', 'SUPERAÇÃO')),
    ('video', '104858', 7.0, 13.25, 'LENINHA', 'ALUNA', ('02', 'DISCIPLINA')),
    ('video', '102248', 11.0, 16.6, 'LAURA', 'ALUNA', None),
    ('video', '104643', 5.45, 9.6, 'CÁTIA', 'ALUNA', ('03', 'SAÚDE')),
    ('video', '142104', 12.15, 14.3, 'ADRI', 'ALUNA', None),
    ('video', '100423', 5.85, 10.1, 'SILVANA', 'ALUNA', ('04', 'SEM DESCULPAS')),
    ('video', '142602', 0.3, 3.9, None, None, None),                      # passagem (prof. andando)
    ('video', '164534', 14.2, 21.95, 'PROF. RENAN', 'PRESENTE DA DIRETORIA', ('05', 'EQUIPE')),
    ('video', '164712', 15.65, 20.3, None, None, None),
    ('video', '164956', 1.6, 8.45, 'LUISA', 'EQUIPE DOCTORFIT', None),
    ('video', '164956', 78.8, 81.2, None, None, None),
    ('video', '165413', 91.45, 96.15, 'PROF. EDU', 'EQUIPE DOCTORFIT', None),
    ('video', '164956', 92.75, 95.0, None, None, None),
]
PASSAGEM = 9; GANCHO = 3          # 3 fotos do gancho

TROCA = {'Docto?': 'Doctor?', 'my': 'meu', 'aonde': 'onde'}
TIRAR = {('100423', 7.17)}

def palavras(n, a, b):
    out = []
    for s in json.load(open(T.format(n))):
        for w in s['w']:
            if w['e'] > a + 0.15 and w['s'] < b - 0.1 and (n, w['s']) not in TIRAR:
                t = TROCA.get(w['w'], w['w'])
                if re.match(r'Fit\b', t) and out and out[-1]['w'] in ('Dr.', 'Doctor'):
                    out[-1]['w'] = 'Doctor' + t; out[-1]['e'] = w['e'] - a; continue
                out.append(dict(w=t, s=max(w['s'] - a, 0), e=w['e'] - a))
    if out: out[0]['w'] = out[0]['w'][0].upper() + out[0]['w'][1:]
    return out

def grupos(ws):
    G, cur = [], []
    for i, w in enumerate(ws):
        cur.append(w); txt = ' '.join(x['w'] for x in cur)
        prox = ws[i + 1] if i + 1 < len(ws) else None
        fim = (re.search(r'[.,!?:]$', w['w']) and len(cur) >= 2) or len(txt) >= 27 or prox is None \
              or (prox and prox['s'] - w['e'] > 0.45)
        if prox and len(txt + ' ' + prox['w']) > 33: fim = True
        if fim: G.append([txt, cur[0]['s'], cur[-1]['e']]); cur = []
    return G

def run(a): subprocess.run(a, check=True)
def dur(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f],
                                        capture_output=True, text=True).stdout)
ENC = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-g', '30', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2']

# 1) cada trecho em 1080x1920, 30 fps
arqs, durs = [], []
for i, tr in enumerate(TRECHOS):
    out = f'trechos2/t{i:02d}.mp4'
    if tr[0] == 'foto':
        png = f'trechos2/foto{i}.png'
        ImageOps.exif_transpose(Image.open(tr[1])).convert('RGB').resize((2160, 3840), Image.LANCZOS).save(png)
        fr = int(tr[2] * 30)
        run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-framerate', '30', '-i', png, '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
             '-vf', f"zoompan=z='1+0.07*on/{fr}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d={fr}:s=1080x1920:fps=30,setsar=1",
             '-frames:v', str(fr), '-t', str(tr[2])] + ENC + [out])
    else:
        _, n, a, b = tr[:4]; vol = 0.3 if i == PASSAGEM else 1
        run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', str(round(b - a, 3)), '-i', B.format(n),
             '-vf', 'setpts=PTS-STARTPTS,fps=30:round=near,scale=1080:1920:flags=lanczos,setsar=1',
             '-af', f'aresample=48000,volume={vol}'] + ENC + [out])
    arqs.append(out); durs.append(dur(out))
run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-framerate', '30', '-t', str(FIM), '-i', 'assets/fim.png',
     '-f', 'lavfi', '-t', str(FIM), '-i', 'anullsrc=r=48000:cl=stereo', '-vf', 'setsar=1', '-shortest'] + ENC + ['trechos2/zfim.mp4'])
arqs.append('trechos2/zfim.mp4'); durs.append(FIM)

# 2) juntar com dissolvência (vídeo) e cruzamento de som
ini = [0.0]
for k in range(1, len(durs)): ini.append(ini[-1] + durs[k - 1] - D)
total = ini[-1] + durs[-1]
args = ['ffmpeg', '-v', 'error', '-y']
for f in arqs: args += ['-i', f]
fv, fa, pv, pa = '', '', '0:v', '0:a'
for k in range(1, len(arqs)):
    fv += f'[{pv}][{k}:v]xfade=transition=fade:duration={D}:offset={ini[k]:.3f}[v{k}];'; pv = f'v{k}'
    fa += f'[{pa}][{k}:a]acrossfade=d={D}:c1=tri:c2=tri[a{k}];'; pa = f'a{k}'
args += ['-filter_complex', (fv + fa).rstrip(';'), '-map', f'[{pv}]', '-map', f'[{pa}]'] + ENC + ['trechos2/voz.mp4']
run(args)

# 3) piano calmo (gerado aqui, sem direitos de terceiros), mais baixo enquanto alguém fala
SR = 48000; n = int(total * SR); y = np.zeros((n, 2)); rng = np.random.default_rng(5)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def piano(m, d, vel=1.0):
    k = int(d * SR); u = np.arange(k) / SR; f = hz(m)
    s = sum(a * np.sin(2 * np.pi * f * h * u + rng.uniform(0, 6)) * np.exp(-u * (1.6 + h * 0.9)) for h, a in [(1, 1), (2, .45), (3, .18), (4, .08)])
    return s * np.clip(u / 0.006, 0, 1) * vel
def pad(ms, d):
    k = int(d * SR); u = np.arange(k) / SR
    s = sum(np.sin(2 * np.pi * hz(m) * u) + 0.3 * np.sin(2 * np.pi * hz(m) * 2.003 * u) for m in ms)
    return signal.sosfilt(signal.butter(2, 1800, 'low', fs=SR, output='sos'), s * np.minimum(1, u / 1.2) * np.minimum(1, (d - u) / 1.2).clip(0, 1))
def put(s, t, pan=0.0, g=1.0):
    i = int(t * SR)
    if i >= n: return
    s = s[: n - i]; y[i:i + len(s), 0] += s * g * (1 - pan); y[i:i + len(s), 1] += s * g * (1 + pan)
bat = 60 / 72; comp = 4 * bat
prog = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 67]]
for c in range(int(total / comp) + 1):
    t0 = c * comp; ac = prog[c % 4]
    put(pad([m - 12 for m in ac[:3]], comp + 1.2), t0, 0, 0.05)
    put(piano(ac[0] - 24, comp + 1, 0.9), t0, -0.1, 0.10)
    for k, idx in enumerate([0, 2, 1, 3, 2, 1, 3, 2]):
        put(piano(ac[idx] + 12, 2.2, 0.75 if k % 2 else 0.95), t0 + k * bat / 2, 0.15 * (1 if k % 2 else -1), 0.07)
ir_n = int(1.8 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR / 0.45)
ir = signal.sosfilt(signal.butter(2, 4000, 'low', fs=SR, output='sos'), ir); ir /= np.sqrt((ir ** 2).sum())
for ch in range(2): y[:, ch] += 0.35 * signal.fftconvolve(y[:, ch], ir)[:n]
u = np.arange(n) / SR
y *= (np.minimum(1, u / 1.0) * np.minimum(1, (total - u) / 2.5).clip(0, 1))[:, None]; y /= np.abs(y).max() + 1e-9
with wave.open('trechos2/piano.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 0.8 * 32767).astype(np.int16).tobytes())
run(['ffmpeg', '-v', 'error', '-y', '-i', 'trechos2/voz.mp4', '-i', 'trechos2/piano.wav', '-filter_complex',
     '[0:a]loudnorm=I=-15:TP=-2:LRA=11,asplit[v][k];[1:a]volume=0.30[m];'
     '[m][k]sidechaincompress=threshold=0.015:ratio=10:attack=30:release=600:makeup=1[md];'
     '[v][md]amix=inputs=2:duration=first:normalize=0[a]',
     '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', 'trechos2/base.mp4'])

# 4) legenda, nomes, capítulos e títulos no tempo do vídeo final
legs, nomes, caps = [], [], []
for i, tr in enumerate(TRECHOS):
    if tr[0] != 'video': continue
    _, n, a, b, nome, papel, cap = tr; t0 = ini[i]
    if i != PASSAGEM:
        for g, s, e in grupos(palavras(n, a, b)):
            legs.append([g, round(t0 + s, 2), round(t0 + min(e + 0.25, durs[i] - 0.1), 2)])
    if nome: nomes.append([nome, papel, round(t0 + 0.5, 2), round(t0 + min(durs[i] - 0.3, 3.2), 2)])
    if cap: caps.append([cap[0], cap[1], round(t0 + 0.4, 2), round(t0 + 2.8, 2)])
for k in range(len(legs) - 1): legs[k][2] = min(legs[k][2], legs[k + 1][1])
titulos = [['gancho2', 0.25, ini[GANCHO] + 0.3], ['passagem', ini[PASSAGEM] + 0.2, ini[PASSAGEM] + durs[PASSAGEM] - 0.1]]
json.dump(dict(legendas=legs, nomes=nomes, capitulos=caps, titulos=titulos), open('trabalho/sobreposicoes2.json', 'w'), ensure_ascii=False, indent=0)
print('duração', round(total, 1))
