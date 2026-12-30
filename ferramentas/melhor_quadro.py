"""Varre o vídeo INTEIRO (10 quadros por segundo) e acha os quadros mais nítidos para capa.
Nota de cada quadro: nitidez do rosto (variância do Laplaciano), sem tremido (pouca diferença para os vizinhos),
rosto detectado e grande, e SEM legenda queimada no meio da tela (texto branco/limão).
Uso: python3 melhor_quadro.py <video> [n=8] [inicio] [fim] -> imprime os melhores tempos e salva <scratch>/<nome>_melhores.png"""
import sys, os, subprocess, numpy as np, cv2
v = sys.argv[1]; N = int(sys.argv[2]) if len(sys.argv) > 2 else 8
INI = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0; FIM = float(sys.argv[4]) if len(sys.argv) > 4 else 1e9   # trecho opcional
W, H = 360, 640
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(INI), '-t', str(FIM - INI), '-i', v, '-vf', f'fps=10,scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
det = cv2.FaceDetectorYN.create(os.path.expanduser('~/.cache/vibeclipper/face_detection_yunet_2023mar.onnx'), '', (W, H), 0.7)
F, prev, res = [], None, []
i = 0
while True:
    b = p.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    f = np.frombuffer(b, np.uint8).reshape(H, W, 3); g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
    _, fc = det.detect(f); fc = [] if fc is None else fc
    nit_total = cv2.Laplacian(g, cv2.CV_64F).var()
    if len(fc):
        x, y, w, h = [int(max(0, a)) for a in max(fc, key=lambda r: r[2] * r[3])[:4]]
        roi = g[y:y + h, x:x + w]; nit_rosto = cv2.Laplacian(roi, cv2.CV_64F).var() if roi.size > 100 else 0
        area = w * h / (W * H); yc = (y + h / 2) / H
    else: nit_rosto, area, yc = 0, 0, 1
    mov = 0 if prev is None else float(np.abs(g.astype(int) - prev).mean())
    faixa = f[int(H * .45):int(H * .75), int(W * .1):int(W * .9)].astype(int)
    leg = int(((faixa.min(2) > 225) | ((faixa[..., 1] > 190) & (faixa[..., 2] > 110) & (faixa[..., 0] < 80))).sum())
    res.append(dict(t=INI + i / 10, nr=nit_rosto, nt=nit_total, area=area, yc=yc, mov=mov, leg=leg)); prev = g.astype(int); F.append(i); i += 1
p.wait()
mv = np.array([r['mov'] for r in res]); mv2 = np.maximum(mv, np.r_[mv[1:], mv[-1]])   # movimento para trás e para frente
nr = np.array([r['nr'] for r in res]); nt = np.array([r['nt'] for r in res])
for k, r in enumerate(res):
    tem_rosto = r['area'] > 0.004 and r['yc'] < 0.6          # rosto na metade de cima (título vai embaixo)
    r['nota'] = (nr[k] / (np.percentile(nr, 95) + 1e-6) if tem_rosto else 0.3 * nt[k] / (np.percentile(nt, 95) + 1e-6)) \
        - 0.08 * mv2[k] - 0.004 * r['leg'] + (0.4 if tem_rosto else 0) + 3 * min(r['area'], 0.05)
ok = sorted(res, key=lambda r: -r['nota']); esc = []
for r in ok:
    if all(abs(r['t'] - e['t']) > 1.5 for e in esc): esc.append(r)
    if len(esc) == N: break
for r in esc: print(f"t={r['t']:.1f}  nota={r['nota']:.2f}  nitidez_rosto={r['nr']:.0f}  mov={r['mov']:.1f}  legenda={r['leg']}")
S = '/tmp/claude-0/s/596131638489/scratchpad/melhores'; os.makedirs(S, exist_ok=True)
fol = np.zeros((320, 180 * len(esc), 3), np.uint8)
for j, r in enumerate(esc):
    q = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f"{r['t']:.2f}", '-i', v, '-frames:v', '1', '-vf', 'scale=180:320', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
    im = np.frombuffer(q, np.uint8).reshape(320, 180, 3).copy(); cv2.putText(im, f"{r['t']:.1f}", (4, 18), 0, .6, (0, 255, 255), 2); fol[:, j * 180:(j + 1) * 180] = im
out = f"{S}/{os.path.splitext(os.path.basename(v))[0]}_melhores.png"; cv2.imwrite(out, fol); print(out)
