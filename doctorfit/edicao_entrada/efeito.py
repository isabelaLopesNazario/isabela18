# Edição "maluca" de entrada na DoctorFit: fachada com batidas (zoom em degraus + tremida + RGB),
# mergulho com zoom gigante na porta, clarão limão e já dentro da academia, com título que "explode" na tela.
# Som gerado aqui (batidas, whoosh, subida e impacto), sem direitos de terceiros.
import subprocess, wave, json
import numpy as np, cv2

W, H, FPS = 1080, 1920, 30
FACHADA, DENTRO = 'bruto/entrada.mp4', '../edicao_cestas/bruto/20261223_142602.mp4'
import sys
SAIDA = sys.argv[1] if len(sys.argv) > 1 else '../final/doctorfit_entrada_v3.mp4'
if len(sys.argv) > 2:     # tempos no ritmo da música da cliente (92 bpm: batidas em 0,70 / 1,35 / 2,00 / 3,30)
    T_BATIDAS = [0.70, 1.35, 2.00]; T_MERGULHO, T_IMPACTO, T_FIM = 2.2, 3.30, 7.6
else:
    T_BATIDAS = [0.25, 0.85, 1.45]
    T_MERGULHO, T_IMPACTO, T_FIM = 2.0, 3.0, 8.6
FOCO_LOGO, FOCO_PORTA = (0.47, 0.33), (0.46, 0.53)
rng = np.random.default_rng(3)

def frames(src, ini, dur):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(ini), '-t', str(dur), '-i', src, '-vf',
                        f'fps={FPS},scale={W}:{H}:flags=lanczos', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'],
                       capture_output=True, check=True).stdout
    return np.frombuffer(p, np.uint8).reshape(-1, H, W, 3)

fach = frames(FACHADA, 0, 3.2)
dentro = frames(DENTRO, 0.3, T_FIM - T_IMPACTO + 0.2)
txt = {k: cv2.imread(f'assets/{k}.png', cv2.IMREAD_UNCHANGED) for k in ['pronto', 'pra', 'entrar', 'bemvindo', 'vem']}

def ease_out(x): x = np.clip(x, 0, 1); return 1 - (1 - x) ** 3
def warp(img, s, fx, fy, tx=0, ty=0):
    # amplia s vezes em volta do ponto (fx,fy) da imagem, levando esse ponto para o centro aos poucos
    px, py = fx * W, fy * H
    k = min(1, (s - 1) / 2)                      # quanto mais zoom, mais o foco vai para o meio
    cx, cy = px + (W / 2 - px) * k, py + (H / 2 - py) * k
    M = np.float32([[s, 0, cx - s * px + tx], [0, s, cy - s * py + ty]])
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
def zoom_blur(img, s, fx, fy, forca, tx=0, ty=0, n=7):
    if forca < 0.01: return warp(img, s, fx, fy, tx, ty)
    acc = np.zeros((H, W, 3), np.float32)
    for i in range(n): acc += warp(img, s * (1 - forca * i / n), fx, fy, tx, ty)
    return (acc / n).astype(np.uint8)
def rgb_split(img, d):
    d = int(d)
    if d == 0: return img
    out = img.copy(); out[:, :, 2] = np.roll(img[:, :, 2], d, 1); out[:, :, 0] = np.roll(img[:, :, 0], -d, 1); return out
def flash(img, a, cor=(0, 242, 204)):
    if a <= 0: return img
    return cv2.addWeighted(img, 1 - a, np.full_like(img, cor), a, 0)
def cola(img, png, esc=1.0, alpha=1.0, dy=0):
    if alpha <= 0: return img
    p = png if esc == 1 else cv2.resize(png, None, fx=esc, fy=esc, interpolation=cv2.INTER_LINEAR)
    ph, pw = p.shape[:2]; x0, y0 = (W - pw) // 2, (H - ph) // 2 + dy
    xa, ya, xb, yb = max(x0, 0), max(y0, 0), min(x0 + pw, W), min(y0 + ph, H)
    sub = p[ya - y0:yb - y0, xa - x0:xb - x0]; a = sub[:, :, 3:4].astype(np.float32) / 255 * alpha
    img[ya:yb, xa:xb] = (img[ya:yb, xa:xb] * (1 - a) + sub[:, :, :3] * a).astype(np.uint8); return img

out = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS),
                        '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-g', '30',
                        'trabalho/video_mudo.mp4'], stdin=subprocess.PIPE)
N = int(T_FIM * FPS)
for f in range(N):
    t = f / FPS
    if t < T_IMPACTO:
        img = fach[min(int(t * FPS), len(fach) - 1)]
        # degraus de zoom no logo a cada batida
        degrau = sum(ease_out((t - b) / 0.12) for b in T_BATIDAS)
        s = 1 + 0.12 * degrau
        ultimo = max([b for b in T_BATIDAS if b <= t], default=-9); u = t - ultimo
        treme = max(0, 1 - u / 0.25) if u >= 0 else 0
        tx, ty = rng.normal(0, 14 * treme), rng.normal(0, 14 * treme)
        fx, fy = FOCO_LOGO; blur = 0.06 * treme; rgb = 10 * treme
        if t >= T_MERGULHO:                      # mergulho na porta
            m = (t - T_MERGULHO) / (T_IMPACTO - T_MERGULHO)
            s = s * np.exp(np.log(9) * m ** 2.2)
            fx = FOCO_LOGO[0] + (FOCO_PORTA[0] - FOCO_LOGO[0]) * min(1, m * 2)
            fy = FOCO_LOGO[1] + (FOCO_PORTA[1] - FOCO_LOGO[1]) * min(1, m * 2)
            blur = 0.04 + 0.30 * m ** 1.5; rgb = 6 + 26 * m
            tx, ty = rng.normal(0, 6 + 18 * m), rng.normal(0, 6 + 18 * m)
        img = rgb_split(zoom_blur(img, s, fx, fy, blur, tx, ty), rgb)
        img = flash(img, 0.18 * treme if t < T_MERGULHO else 0)
        if t > T_IMPACTO - 0.12: img = flash(img, (t - (T_IMPACTO - 0.12)) / 0.12, (245, 255, 245))
        # (palavras das batidas tiradas a pedido da cliente: só o zoom)
        for k, (b, nome) in enumerate(zip([], [])):
            fim = T_BATIDAS[k + 1] if k + 1 < len(T_BATIDAS) else T_MERGULHO + 0.25
            if b <= t < fim:
                pop = 1 + 0.35 * (1 - ease_out((t - b) / 0.15))
                img = cola(img, txt[nome], pop, 1.0 if t < fim - 0.08 else (fim - t) / 0.08, -560)
    else:
        u = t - T_IMPACTO
        img = dentro[min(int(u * FPS), len(dentro) - 1)]
        s = 1 + 1.6 * (1 - ease_out(u / 0.7)); blur = 0.28 * (1 - ease_out(u / 0.5))
        treme = max(0, 1 - u / 0.6); tx, ty = rng.normal(0, 20 * treme), rng.normal(0, 20 * treme)
        img = rgb_split(zoom_blur(img, s, 0.5, 0.5, blur, tx, ty), 18 * treme)
        img = flash(img, max(0, 1 - u / 0.35), (245, 255, 245))
        # título explode e assenta
        if u > 0.25:
            v = u - 0.25; pop = 1 + 0.6 * (1 - ease_out(v / 0.25))
            img = cola(img, txt['bemvindo'], pop, min(1, v / 0.1), 0)
        if t > T_FIM - 0.6: img = flash(img, (t - (T_FIM - 0.6)) / 0.6, (12, 12, 12))
    out.stdin.write(np.ascontiguousarray(img).tobytes())
out.stdin.close(); out.wait()

# ---- som ----
SR = 48000; n = int(T_FIM * SR); a = np.zeros(n); tt = np.arange(n) / SR
def kick(t0, g=1.0, f0=150, f1=45, dur=0.35):
    i = int(t0 * SR); k = int(dur * SR); u = np.arange(k) / SR
    f = f1 + (f0 - f1) * np.exp(-u * 30); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u * 9)
    a[i:i + k] += (s * g)[: max(0, n - i)]
def ruido(t0, dur, g, lo, hi, sobe=False):
    i = int(t0 * SR); k = int(dur * SR); s = rng.standard_normal(k)
    from scipy import signal
    s = signal.sosfilt(signal.butter(2, [lo, hi], 'band', fs=SR, output='sos'), s)
    env = (np.arange(k) / k) ** 2 if sobe else np.exp(-np.arange(k) / SR * 12) * np.minimum(1, np.arange(k) / (0.02 * SR))
    a[i:i + k] += (s * env * g)[: max(0, n - i)]
for b in T_BATIDAS: kick(b, 1.0); ruido(b - 0.08, 0.35, 0.5, 800, 6000)
ruido(T_MERGULHO, T_IMPACTO - T_MERGULHO, 0.9, 300, 9000, sobe=True)               # subida
k = int((T_IMPACTO - T_MERGULHO) * SR); u = np.arange(k) / SR                         # tom subindo
a[int(T_MERGULHO * SR):int(T_MERGULHO * SR) + k] += 0.25 * np.sin(2 * np.pi * np.cumsum(200 + 900 * (u / u[-1]) ** 2) / SR) * (u / u[-1])
kick(T_IMPACTO, 1.6, 120, 35, 1.2); ruido(T_IMPACTO, 0.8, 0.9, 100, 8000)             # impacto
bpm = 124; bt = 60 / bpm; x = T_IMPACTO + 4 * bt / 2
while x < T_FIM - 0.4:                                                               # batida dentro da academia
    kick(x, 0.8); ruido(x + bt / 2, 0.08, 0.18, 6000, 12000); x += bt
for y in np.arange(T_IMPACTO + bt, T_FIM - 0.4, 2 * bt): ruido(y, 0.18, 0.35, 900, 5000)   # palmas
a *= np.minimum(1, (T_FIM - tt) / 0.6).clip(0, 1); a /= np.abs(a).max() + 1e-9
with wave.open('trabalho/som.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a * 0.9 * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'trabalho/video_mudo.mp4', '-i', 'trabalho/som.wav',
                '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-ac', '2', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
                '-shortest', '-movflags', '+faststart', SAIDA], check=True)
print('ok')
