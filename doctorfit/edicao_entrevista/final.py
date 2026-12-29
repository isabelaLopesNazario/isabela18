# Passo 4: som (voz normalizada + piano gerado com sidechain + whoosh nas dissolvências + pop nos títulos, -14 LUFS)
# e sobreposições animadas (legenda com "pop" 1,15 -> 1,0 em 0,12 s) sobre trechos/base.mp4 -> doctorfit/final/.
import json, os, subprocess, wave, re
import numpy as np, cv2
from scipy import signal
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__)); os.chdir(AQUI)
L = json.load(open('trabalho/linha_tempo.json')); GR = L['grupos']; D = L['D']; total = L['total']
LISTA = json.load(open('sobre/lista.json'))
SONS = '/home/user/isabela18/.claude/skills/vibeclipper/sons'
SAIDA = '/home/user/isabela18/doctorfit/final/doctorfit_entrevista_maria_principal.mp4'
SR = 48000; FPS = 30
def run(a): subprocess.run(a, check=True)

# ---------- 1) piano calmo gerado aqui (sem direitos de terceiros), mesmo método de edicao_cestas/montar2.py ----------
n = int(total * SR); y = np.zeros((n, 2)); rng = np.random.default_rng(7)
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
bat = 60 / 76; comp = 4 * bat
prog = [[57, 60, 64, 67], [53, 57, 60, 64], [60, 64, 67, 71], [55, 59, 62, 67]]   # Am F C G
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
def grava(nome, x):
    with wave.open(nome, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
grava('trechos/piano.wav', y * 0.8)

# ---------- 2) efeitos: whoosh nas dissolvências de assunto, pop quando entra título ----------
def le(f):
    with wave.open(f) as w: a = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, w.getnchannels()) / 32768
    return a if a.shape[1] == 2 else np.repeat(a, 2, 1)
wh, pp = le(f'{SONS}/whoosh.wav'), le(f'{SONS}/pop.wav')
fx = np.zeros((n, 2)); ev = []
def poe(s, t, g):
    i = max(0, int(t * SR)); s = s[: n - i]; fx[i:i + len(s)] += s * g
for g in GR[1:]:                       # pico do whoosh no meio da dissolvência
    poe(wh, g['ini'] + D / 2 - 0.29, 0.30); ev.append(('whoosh', round(g['ini'], 2)))
for png, s, e, tipo in LISTA:
    if tipo.startswith('tit_') or tipo == 'cap':
        if tipo == 'cap': continue    # capítulo já entra junto com o whoosh
        poe(pp, s, 0.22); ev.append(('pop', round(s, 2)))
grava('trechos/efeitos.wav', fx)
print('efeitos', ev)

# ---------- 3) mistura: voz normalizada, piano com sidechain, efeitos; loudnorm em 2 passagens a -14 LUFS ----------
pre = ('[0:a]highpass=f=70,acompressor=threshold=0.1:ratio=2.5:attack=8:release=200:makeup=1.5,'
       'loudnorm=I=-16:TP=-2:LRA=9,aresample=48000,asplit[v][k];'
       '[1:a]volume=0.22[m];[m][k]sidechaincompress=threshold=0.02:ratio=8:attack=40:release=700:makeup=1[md];'
       '[2:a]volume=1.0[fx];[v][md][fx]amix=inputs=3:duration=first:normalize=0[mix]')
ins = ['-i', 'trechos/voz.wav', '-i', 'trechos/piano.wav', '-i', 'trechos/efeitos.wav']
r = subprocess.run(['ffmpeg', '-hide_banner', '-y'] + ins + ['-filter_complex', pre + ';[mix]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[o]',
                    '-map', '[o]', '-f', 'null', '-'], capture_output=True, text=True)
m = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', r.stderr).group(0))
ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
      f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
run(['ffmpeg', '-v', 'error', '-y'] + ins + ['-filter_complex', pre + f';[mix]{ln},aresample=48000,alimiter=limit=0.79:attack=3:release=60:level=disabled[o]', '-map', '[o]',
     '-c:a', 'pcm_s16le', 'trechos/mix.wav'])

# ---------- 4) sobreposições animadas ----------
ease_out = lambda x: 1 - (1 - min(max(x, 0), 1)) ** 3
class Ov:
    def __init__(s, png, t0, t1, tipo):
        a = np.array(Image.open(png).convert('RGBA'))
        ys, xs = np.where(a[..., 3] > 0)
        s.y0, s.y1, s.x0, s.x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        c = a[s.y0:s.y1, s.x0:s.x1].astype(np.float32) / 255
        s.rgb, s.al = c[..., :3] * c[..., 3:], c[..., 3:]          # pré-multiplicado
        s.t0, s.t1, s.tipo = t0, t1, tipo
    def estado(s, t):
        a = t - s.t0; b = s.t1 - t
        if s.tipo == 'leg':      # pop 1,15 -> 1,0 em 0,12 s; sai rápido
            return 1.15 - 0.15 * ease_out(a / 0.12), min(1, a / 0.05, b / 0.05 + 1e-9)
        if s.tipo == 'tit_numero':
            return 1.25 - 0.25 * ease_out(a / 0.2), min(1, a / 0.08, b / 0.25)
        if s.tipo == 'tit_cta':
            return 1.08 - 0.08 * ease_out(a / 0.35), min(1, a / 0.25, b / D)
        if s.tipo == 'tit_gancho':
            return 1.05 - 0.05 * ease_out(a / 0.45), min(1, a / 0.3, b / 0.35)
        return 1.0, min(1, a / 0.3, b / 0.3)                          # nome, capítulo
ovs = [Ov(*x) for x in LISTA]

def compor(fr, o, t):
    sc, op = o.estado(t)
    if op <= 0: return
    rgb, al = o.rgb, o.al
    h, w = al.shape[:2]
    cy, cx = (o.y0 + o.y1) / 2, (o.x0 + o.x1) / 2
    if abs(sc - 1) > 1e-3:
        w2, h2 = max(1, int(round(w * sc))), max(1, int(round(h * sc)))
        rgb = cv2.resize(rgb, (w2, h2), interpolation=cv2.INTER_LINEAR)
        al = cv2.resize(al, (w2, h2), interpolation=cv2.INTER_LINEAR)[..., None]; w, h = w2, h2
    x0 = int(round(cx - w / 2)); y0 = int(round(cy - h / 2))
    X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(1080, x0 + w), min(1920, y0 + h)
    r = rgb[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0] * op; a = al[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0] * op
    reg = fr[Y0:Y1, X0:X1].astype(np.float32) / 255
    fr[Y0:Y1, X0:X1] = ((r + reg * (1 - a)) * 255 + 0.5).clip(0, 255).astype(np.uint8)

os.makedirs(os.path.dirname(SAIDA), exist_ok=True)
nf = int(round(total * FPS))
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', 'trechos/base.mp4', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1080x1920', '-r', '30', '-i', '-',
                        '-i', 'trechos/mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20',
                        '-g', '60', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                        '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', SAIDA], stdin=subprocess.PIPE)
FB = 1080 * 1920 * 3; k = 0
while True:
    buf = dec.stdout.read(FB)
    if len(buf) < FB: break
    fr = np.frombuffer(buf, np.uint8).reshape(1920, 1080, 3).copy(); t = k / FPS
    for o in ovs:
        if o.t0 <= t < o.t1: compor(fr, o, t)
    enc.stdin.write(fr.tobytes()); k += 1
enc.stdin.close(); enc.wait(); dec.wait()
print('quadros', k, 'esperados', nf, '->', SAIDA)
