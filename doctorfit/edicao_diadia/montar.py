"""DoctorFit · "dia a dia" (Reels 1080x1920, 30 fps). Montagem reproduzível:
    node textos.cjs            # títulos (PNG transparentes) + capa
    python3 montar.py          # vídeo + trilha + mixagem -> ../final/doctorfit_dia_a_dia.mp4
Regras: cortes no tempo forte (118 bpm, todo trecho = número inteiro de batidas, corte no quadro exato);
trecho com -ss + setpts=PTS-STARTPTS,fps=30:round=near; zoom discreto (push lento <= 1,02, total <= 1,05);
transição "dando zoom" curta (0,25 s) só nas trocas de capítulo, sem som; nenhum efeito sonoro;
títulos na zona base (y ~1250-1505, x 80-940), nunca sobre rosto; HDR HLG do iPhone -> SDR bt709 (hable);
720p -> 1080 com lanczos; trilha original (trilha.py) + som ambiente ~20% só na aula; -14 LUFS, pico < -1 dBTP."""
import json, subprocess, sys, math
from pathlib import Path
import numpy as np, cv2
AQUI = Path(__file__).resolve().parent; BR = AQUI / "bruto"; AS = AQUI / "assets"; FINAL = AQUI.parent / "final"
W, H, FPS, BPM = 1080, 1920, 30, 118; B = 60 / BPM
# (arquivo, início na fonte, batidas, capítulo, âncora do zoom (x,y 0-1 que fica parada), zoom final do push, motivo)
TRECHOS = [
    ("IMG_6801.mp4", 6.547, 3, "gancho", (0.0, 0.25), 1.02, "cumprimento da equipe e a porta de vidro se abrindo (começa 5 quadros depois de 6,38: 1o quadro mole; termina 8,07, antes do desfoque de 8,1 s)"),
    ("IMG_6801.mp4", 9.70, 3, "gancho", (0.3, 0.0), 1.02, "entrando no salão vazio com a parede 'Seja mais forte' (continua o movimento da porta)"),
    ("IMG_6664.mov", 0.00, 4, "01", (0.5, 0.45), 1.02, "chegando por fora (corta antes de sair do quadro, 2,2 s)"),
    ("IMG_6665.mov", 1.00, 3, "01", (0.6, 0.0), 1.02, "subindo a escada, rosto aparece (corta antes de a cabeça sair pelo topo)"),
    ("IMG_6801.mp4", 0.00, 4, "01", (0.0, 0.2), 1.02, "caminhando até a porta (corta antes do braço entrar)"),
    ("IMG_6771.mp4", 0.90, 6, "01", (0.5, 0.0), 1.02, "ligando a tomada (0,9-4,0)"),
    ("IMG_6782.mov", 0.30, 7, "02", (1.0, 0.42), 1.02, "conferindo o sistema no tablet, por cima do ombro"),
    ("IMG_6722.mp4", 3.10, 5, "02", (0.5, 0.0), 1.02, "close com a logo no peito; colega chega ao fundo e ele vira para falar"),
    ("IMG_6778.mov", 0.10, 3, "02", (0.5, 0.55), 1.02, "passando pela cabine de vidro (leva para a manutenção)"),
    ("IMG_6790.mp4", 2.80, 7, "03", (1.0, 0.35), 1.02, "limpando o banco (2,8-6,4: rosto inteiro)"),
    ("IMG_6773.mov", 0.00, 4, "03", (0.5, 0.6), 1.04, "close do WD-40 sendo preparado (antes do tremido de 2,45 s)"),
    ("IMG_6774.mp4", 0.00, 2, "03", (0.5, 0.5), 1.02, "spray na guia da máquina (só o 1o segundo)"),
    ("IMG_6784.mp4", 1.37, 3, "03", (0.5, 0.0), 1.02, "guardando os halteres, abaixado (1,37-2,90: corta antes de ele levantar e a cabeça sair pelo topo)"),
    ("IMG_6788.mov", 0.33, 4, "03", (0.45, 0.45), 1.04, "pausa para a água (depois do tranco inicial)"),
    ("IMG_6727.mp4", 0.20, 8, "04", (0.5, 0.25), 1.02, "professor vindo pela academia com a aluna ao fundo (até 4,3 s)"),
    ("IMG_6732.mp4", 0.50, 9, "04", (0.55, 0.45), 1.04, "aula em grupo, professor trazendo o banco (0,5-5,08; depois do tranco de 0-0,45)"),
    ("IMG_6754.mov", 1.90, 9, "04", (1.0, 0.45), 1.015, "supino em 1o plano e a aula cheia ao fundo (depois do solavanco 1,45-1,8)"),
]
FIM_BAT, FIM_DISS = 8, 2          # cartão final: 8 batidas, das quais 2 em dissolvência sobre o fim do 6754
TRANS = 0.25; TRANS_Z = 1.03      # transição de capítulo: 0,25 s de cada lado, até 1,03 (x push 1,02 = 1,05)
AMBIENTE = {"IMG_6727.mp4", "IMG_6732.mp4", "IMG_6754.mov"}; AMB_GANHO = 0.2
# títulos: id -> (batida de entrada, batida em que termina o fade de saída)
TITULOS = {"gancho": (1, 5.6), "c01": (7, 11.5), "c02": (24, 28.5), "c03": (39, 43.5), "c04": (59, 63.5)}

beats = [0]
for t in TRECHOS: beats.append(beats[-1] + t[2])
FIM_INI = beats[-1] - FIM_DISS; TOTAL_BAT = FIM_INI + FIM_BAT
cf = [round(k * B * FPS) for k in beats]                      # quadro exato de cada corte
NTOT = round(TOTAL_BAT * B * FPS); F_FIM = round(FIM_INI * B * FPS); F_FIM_CHEIO = cf[-1]
cap_corte = {cf[i] for i in range(1, len(TRECHOS)) if TRECHOS[i][3] != TRECHOS[i - 1][3]}   # quadros das trocas de capítulo

def hdr(src):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=color_transfer", "-of", "csv=p=0", str(src)], capture_output=True, text=True)
    return "arib-std-b67" in r.stdout or "smpte2084" in r.stdout
RGB = "scale=1080:1920:flags=lanczos+accurate_rnd+full_chroma_int:in_color_matrix=bt709:in_range=tv,format=rgb24"
def vf(src):
    base = "setpts=PTS-STARTPTS,fps=30:round=near"
    if hdr(src):   # HLG -> SDR: reduz para 1080x1920 em lanczos e mapeia o tom (hable, sem estourar pele)
        return (f"{base},zscale=w=1080:h=1920:f=lanczos,zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,"
                "tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,eq=gamma=1.05:saturation=1.06," + RGB)
    return f"{base},{RGB}"
def quadros(src, a, n):
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{a:.3f}", "-t", f"{n / FPS + 0.4:.3f}", "-i", str(src), "-vf", vf(src), "-an",
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    ult = None
    for k in range(n):
        buf = p.stdout.read(W * H * 3)
        if len(buf) < W * H * 3:
            raise SystemExit(f"{src.name}: faltou quadro {k}/{n}")
        ult = np.frombuffer(buf, np.uint8).reshape(H, W, 3); yield ult
    p.kill(); p.stdout.close(); p.wait()   # o -t tem folga de 0,4 s: encerra o decodificador ao pegar os n quadros

ease = lambda u: 0.5 - 0.5 * math.cos(math.pi * min(1, max(0, u)))          # Easy Ease (sine.inOut)
def bez(o, i):   # curva do editor: cubic-bezier(o,0,1-i,1) -> função u->y
    def f(u):
        u = min(1, max(0, u)); lo, hi = 0.0, 1.0
        for _ in range(30):
            s = (lo + hi) / 2; x = 3 * (1 - s) ** 2 * s * o + 3 * (1 - s) * s * s * (1 - i) + s ** 3
            lo, hi = (s, hi) if x < u else (lo, s)
        s = (lo + hi) / 2; return 3 * (1 - s) * s * s + s ** 3
    return f
pouso, arranque, ee80 = bez(.33, .85), bez(.85, .33), bez(.8, .8)

def zoom(img, z, ax, ay):
    if abs(z - 1) < 1e-4: return img
    M = np.float32([[z, 0, ax * (1 - z)], [0, z, ay * (1 - z)]])
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)

# ---------- títulos: camadas premultiplicadas recortadas ----------
def camada(png):
    im = cv2.imread(str(png), cv2.IMREAD_UNCHANGED); a = im[..., 3]
    ys, xs = np.nonzero(a > 0); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    c = im[y0:y1, x0:x1].astype(np.float32) / 255; rgb = c[..., 2::-1] * c[..., 3:4]
    return dict(x=x0, y=y0, rgb=rgb, a=c[..., 3:4])
TIT = {}
for tid in TITULOS:
    info = json.load(open(AS / f"tit_{tid}.json"))
    L = {p: camada(AS / f"tit_{tid}_{p}.png") for p in ("rot", "l1", "tr")}
    bx0, by0, bx1, by1 = info["bloco"]; cx, cy = 360, (by0 + by1) / 2
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    ry = np.where(yy < cy, 95.0, 260.0)                              # sobe pouco (rosto), desce mais (piso)
    g = 0.34 * np.exp(-((xx - cx) / 640) ** 2 - ((yy - cy) / ry) ** 2)
    g[yy < by0 - 120] = 0
    r0 = int(by0 - 120); TIT[tid] = dict(L=L, info=info, g=g[r0:].copy()[..., None], g0=r0)

def cola(fr, L, dy, op, ate_x=None):
    x, y = L["x"], L["y"] + int(round(dy)); h, w = L["a"].shape[:2]
    rgb, a = L["rgb"], L["a"]
    if ate_x is not None:
        k = int(max(0, min(w, ate_x - x)))
        if k == 0: return
        rgb, a, w = rgb[:, :k], a[:, :k], k
    reg = fr[y:y + h, x:x + w]; reg[:] = reg * (1 - a * op) + rgb * op
def titulos(fr, t):
    for tid, (bi, bo) in TITULOS.items():
        t0, t1 = bi * B, bo * B
        if not (t0 <= t <= t1): continue
        T = TIT[tid]; u = t - t0; sai = min(1, max(0, (t - (t1 - 0.3)) / 0.3)); fo = 1 - arranque(sai); dyo = -10 * arranque(sai)
        # degradê suave (máx. 0,34) só atrás do bloco
        gop = min(1, u / 0.45) * fo
        reg = fr[T["g0"]:]; reg *= (1 - T["g"] * gop)
        k = pouso(u / 0.45); cola(fr, T["L"]["rot"], 10 * (1 - k) + dyo, k * fo)
        k = pouso((u - 0.08) / 0.55); cola(fr, T["L"]["l1"], 22 * (1 - k) + dyo, k * fo)
        k = ee80((u - 0.30) / 0.55); trx0, _, trx1, _ = T["info"]["tr"]
        if k > 0: cola(fr, T["L"]["tr"], dyo, fo, ate_x=trx0 - 6 + (trx1 - trx0 + 14) * k)

fim = cv2.imread(str(Path("/home/user/isabela18/doctorfit/edicao_entrevista/assets/fim.png")))[..., ::-1].astype(np.float32) / 255

def video(saida):
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                            "-vf", "scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd,format=yuv420p",
                            "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-profile:v", "high", "-g", "60", "-bf", "2",
                            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
                            "-movflags", "+faststart", str(saida)], stdin=subprocess.PIPE)
    nT = round(TRANS * FPS); f = 0
    def sai(fr):
        nonlocal f
        t = f / FPS
        fr = fr.astype(np.float32) / 255
        if f >= F_FIM:   # cartão final por cima (dissolvência 2 batidas), zoom 1,00 -> 1,02 bem lento
            zf = 1 + 0.02 * ease((f - F_FIM) / (NTOT - F_FIM)); c = zoom(fim, zf, W / 2, H / 2)
            al = ee80((f - F_FIM) / (F_FIM_CHEIO - F_FIM)) if F_FIM_CHEIO > F_FIM else 1
            fr = fr * (1 - al) + c * al
        titulos(fr, t)
        enc.stdin.write((np.clip(fr, 0, 1) * 255 + 0.5).astype(np.uint8).tobytes()); f += 1
    for i, (arq, a, nb, cap, (ax, ay), zmax, _) in enumerate(TRECHOS):
        n = cf[i + 1] - cf[i]; ini_cap, fim_cap = cf[i] in cap_corte, cf[i + 1] in cap_corte
        for k, fr in enumerate(quadros(BR / arq, a, n)):
            zp = 1 + (zmax - 1) * ease((k + 0.5) / n)                                   # push lento e contínuo
            zt, bl = 1.0, 0.0
            if fim_cap and k >= n - nT:   # sai "dando zoom" (acelera até o corte)
                u = (k - (n - nT) + 1) / nT; zt = 1 + (TRANS_Z - 1) * u * u; bl = u * u
            if ini_cap and k < nT:        # entra já ampliado e se acomoda (freia)
                u = 1 - k / nT; zt = 1 + (TRANS_Z - 1) * u * u; bl = u * u
            # um único zoom: push na âncora, transição no centro
            z = zp * zt; tx = zt * (ax * W) * (1 - zp) + (W / 2) * (1 - zt); ty = zt * (ay * H) * (1 - zp) + (H / 2) * (1 - zt)
            M = np.float32([[z, 0, tx], [0, z, ty]])
            out = cv2.warpAffine(fr, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT) if abs(z - 1) > 1e-4 else fr
            if bl > 0.05:   # leve rastro radial do zoom (2 cópias a +0,6% e +1,2%), só nos quadros colados no corte
                acc = out.astype(np.float32)
                for s in (1.006, 1.012):
                    M2 = np.float32([[z * s, 0, tx * s + (W / 2) * (1 - s)], [0, z * s, ty * s + (H / 2) * (1 - s)]])
                    acc += cv2.warpAffine(fr, M2, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
                w = 0.55 * bl; out = (out * (1 - w) + (acc / 3) * w).astype(np.uint8)
            sai(out)
        print(f"{i + 1:2d} {arq} {a:.2f}+{nb}bat -> quadros {cf[i]}-{cf[i + 1]} ({cap})", flush=True)
    while f < NTOT: sai((fim * 255).astype(np.uint8))
    enc.stdin.close(); enc.wait()

def audio(dur, saida):
    trilha = AS / "trilha.wav"
    subprocess.run([sys.executable, str(AQUI / "trilha.py"), f"{dur:.4f}", f"{cf[-1] / FPS:.4f}", str(trilha)], check=True)
    ins, fil, k = ["-i", str(trilha)], ["[0:a]aresample=48000,loudnorm=I=-16:TP=-2:LRA=11:linear=true[mus]"], 1
    amb = []
    for i, (arq, a, nb, cap, *_r) in enumerate(TRECHOS):
        if arq not in AMBIENTE: continue
        d = (cf[i + 1] - cf[i]) / FPS; t0 = cf[i] / FPS
        fi = 0.4 if (i == 0 or TRECHOS[i - 1][0] not in AMBIENTE) else 0.015
        fo = (F_FIM_CHEIO - F_FIM) / FPS if i == len(TRECHOS) - 1 else 0.015
        ins += ["-ss", f"{a:.3f}", "-t", f"{d:.3f}", "-i", str(BR / arq)]
        fil.append(f"[{k}:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-2:LRA=11,asetpts=PTS-STARTPTS,"
                   f"afade=t=in:d={fi},afade=t=out:st={d - fo:.3f}:d={fo:.3f},volume={AMB_GANHO},adelay={int(t0 * 1000)}:all=1[a{k}]")
        amb.append(f"[a{k}]"); k += 1
    fil.append(f"[mus]{''.join(amb)}amix=inputs={1 + len(amb)}:normalize=0:duration=first,atrim=0:{dur:.4f}[mix]")
    mix = AS / "mix.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(fil), "-map", "[mix]", "-c:a", "pcm_s24le", str(mix)], check=True)
    # loudnorm em 2 passadas (linear): -14 LUFS, pico verdadeiro -2 dBTP (AAC sobe ~0,4)
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(mix), "-af", "loudnorm=I=-14:TP=-2:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = json.loads(r[r.rindex("{"):r.rindex("}") + 1])
    ln = (f"loudnorm=I=-14:TP=-2:LRA=11:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
          f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mix), "-af", f"{ln},aresample=48000", "-c:a", "pcm_s24le", str(saida)], check=True)

CAPA_QUADRO = ("IMG_6788.mov", 1.733)   # fonte 4K: de frente, olhos abertos, boca fechada (logo depois de beber água)
def textos_e_capa():
    arq, t = CAPA_QUADRO
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", str(BR / arq), "-vf", vf(BR / arq).replace("setpts=PTS-STARTPTS,fps=30:round=near,", "").replace("format=rgb24", "format=yuv420p"), "-frames:v", "1",
                    str(AS / "capa_quadro.png")], check=True)
    subprocess.run(["node", str(AQUI / "textos.cjs")], check=True, cwd=AQUI)
    subprocess.run(["cp", str(AS / "capa.png"), str(FINAL / "doctorfit_dia_a_dia_capa.png")], check=True)

if __name__ == "__main__":
    FINAL.mkdir(exist_ok=True)
    if "--sem-textos" not in sys.argv: textos_e_capa()
    dur = NTOT / FPS
    print(f"total {TOTAL_BAT} batidas = {dur:.3f} s ({NTOT} quadros); trocas de capítulo nos quadros {sorted(cap_corte)}")
    v = AS / "video.mp4"
    if "--so-audio" not in sys.argv: video(v)
    a = AS / "audio.wav"; audio(dur, a)
    out = FINAL / "doctorfit_dia_a_dia.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(v), "-i", str(a), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", f"{dur:.3f}", "-movflags", "+faststart", str(out)], check=True)
    json.dump({"batida": B, "cortes_quadro": cf, "fim_ini_quadro": F_FIM, "total_quadros": NTOT, "titulos": TITULOS,
               "trechos": [list(t[:3]) + [t[3], t[6]] for t in TRECHOS]}, open(AS / "tempos.json", "w"), indent=1, ensure_ascii=False)
    print("ok", out, f"{out.stat().st_size / 1e6:.1f} MB")
