"""Enquadra a Ivone: zoom leve que acompanha ela pedalando (pedido da Isabela: "fique diretamente nela").
Roda depois do montar.py. Lê assets/proxy/t{i}.mp4, faz um recorte que segue a posição dela
(marcada à mão a cada 15 quadros, suavizada) e regrava assets/base.mp4. Trechos sem ela (selfie do marido) ficam iguais."""
import subprocess, json
from pathlib import Path
import numpy as np, cv2
AQUI = Path(__file__).parent; P = AQUI / "assets/proxy"
W, H = 1080, 1920
# trecho: (zoom inicial, zoom final, [(quadro, x, y) do centro dela])
MARCAS = {   # zoom leve (o forte ficou feio): 1,10–1,25
 0: (1.12, 1.15, [(0, 917, 930), (15, 883, 770), (30, 857, 700), (45, 743, 730), (60, 697, 700), (75, 567, 670), (91, 533, 630)]),
 1: (1.15, 1.12, [(0, 333, 900), (15, 387, 933), (30, 507, 1000), (45, 560, 1067), (60, 580, 1133)]),
 2: (1.12, 1.18, [(0, 990, 1000), (12, 940, 933), (27, 927, 900), (45, 830, 690)]),
 3: (1.15, 1.15, [(0, 583, 1200), (15, 587, 1267), (30, 657, 1233), (45, 743, 1267), (60, 747, 1267), (75, 667, 1200),
                  (90, 667, 1180), (105, 687, 1233), (121, 593, 1300)]),
 4: (1.10, 1.10, [(0, 650, 1080), (15, 700, 1080), (30, 780, 1080), (45, 870, 1080)]),
 5: (1.12, 1.15, [(0, 200, 1200), (3, 160, 1200), (17, 257, 1200), (30, 300, 1200)]),
 7: (1.12, 1.28, [(0, 957, 1100), (15, 827, 1100), (30, 630, 1067), (45, 483, 1033), (60, 400, 980), (75, 420, 967),
                  (90, 457, 933), (105, 403, 933), (121, 335, 933), (136, 320, 933)]),
}

def suave(v, s=6):
    k = np.exp(-0.5 * (np.arange(-3 * s, 3 * s + 1) / s) ** 2); k /= k.sum()
    return np.convolve(np.pad(v, 3 * s, mode="edge"), k, mode="valid")

def enquadra(i, z0, z1, mk):
    src = P / f"t{i}.mp4"; cap = cv2.VideoCapture(str(src)); n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    q = np.arange(n); f, xs, ys = zip(*mk)
    cx = suave(np.interp(q, f, xs)); cy = suave(np.interp(q, f, ys)); z = np.linspace(z0, z1, n)
    dst = P / f"t{i}_tmp.mp4"
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "30", "-i", "-",
                           "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-g", "30", "-pix_fmt", "yuv420p", str(dst)], stdin=subprocess.PIPE)
    for k in range(n):
        ok, fr = cap.read()
        if not ok: break
        cw, ch = W / z[k], H / z[k]
        x0 = min(max(cx[k] - cw / 2, 0), W - cw); y0 = min(max(cy[k] - ch / 2, 0), H - ch)
        M = np.float32([[z[k], 0, -x0 * z[k]], [0, z[k], -y0 * z[k]]])     # recorte com posição sub-pixel (sem tremido)
        ff.stdin.write(cv2.warpAffine(fr, M, (W, H), flags=cv2.INTER_LANCZOS4).tobytes())
    ff.stdin.close(); ff.wait(); dst.replace(src)

for i, (z0, z1, mk) in MARCAS.items():
    enquadra(i, z0, z1, mk); print("trecho", i, "ok")
T = json.load(open(AQUI / "assets/tempos.json"))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(P / "lista.txt"), "-c:v", "libx264", "-crf", "16",
                "-preset", "fast", "-g", "30", "-r", "30", str(AQUI / "assets/base.mp4")], check=True)
print("base pronta")
