"""Meme PH: aviãozinho de papel voando pelo escritório (ponto de vista). Corta os melhores trechos por número de quadro
(sem travada), junta com cortes secos e salva assets/base.mp4 (1080x1920, 30 q/s) + assets/tempos.json."""
import json, subprocess
B = "../bruto/meme/"
FPS = 30
# na ordem que a cliente mandou os links: 4340, 4341, 4344, 4343 (cada lugar uma vez só)
TRECHOS = [("IMG_4340", 0.00, 2.46),   # "um, dois, três e vai" + lançamento
           ("IMG_4341", 1.80, 8.30),   # já entra voando (sem a parada na porta de vidro) e passa pelo quadro da PH
           ("IMG_4341", 11.00, 15.50), # equipe
           ("IMG_4344", 4.00, 6.00),   # sala da mesa redonda com a logo no vidro
           ("IMG_4344", 10.50, 13.10), # parede verde e a logo do vidro (sem parar na frente dela)
           ("IMG_4343", 5.00, 7.00),   # moça passando e a copa
           ("IMG_4343", 9.50, 13.00),  # o outro pessoal do escritório
           ("IMG_4343", 25.00, 32.00)] # termina passando perto do pessoal
VEL = 1.2   # leve aceleração com quadros intermediários (minterpolate) + estabilização leve (vidstab)
run = lambda *a: subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
for i, (n, a, b) in enumerate(TRECHOS):   # um trecho por vez (pouca memória)
    fa, fb = round(a * FPS), round(b * FPS)
    # 1) corta por quadro, acelera e cria os quadros intermediários de verdade (sem imagem dupla)
    run("-i", B + n + ".MOV", "-filter_complex",
        f"[0:v]trim=start_frame={fa}:end_frame={fb},setpts=(PTS-STARTPTS)/{VEL},scale=1080:1920:flags=lanczos,"
        f"minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none,format=yuv420p[v];"
        f"[0:a]atrim={fa / FPS}:{fb / FPS},asetpts=PTS-STARTPTS,atempo={VEL},aresample=48000,afade=t=in:d=0.02,afade=t=out:st={(fb - fa) / FPS / VEL - 0.03}:d=0.03[a]",
        "-map", "[v]", "-map", "[a]", "-r", str(FPS), "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-c:a", "pcm_s16le", f"assets/c{i}.mkv")
    # 2) estabilização leve: tira a tremida miúda e mantém o movimento do voo (recorte fixo de 4%, sem zoom que muda)
    run("-i", f"assets/c{i}.mkv", "-vf", f"vidstabdetect=shakiness=6:accuracy=12:result=assets/c{i}.trf", "-f", "null", "-")
    run("-i", f"assets/c{i}.mkv", "-vf", f"vidstabtransform=input=assets/c{i}.trf:smoothing=12:optzoom=0:zoom=4:interpol=bicubic,unsharp=5:5:0.3,format=yuv420p",
        "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-c:a", "copy", f"assets/t{i}.mkv")
ent = sum([["-i", f"assets/t{i}.mkv"] for i in range(len(TRECHOS))], [])
cc = "".join(f"[{i}:v][{i}:a]" for i in range(len(TRECHOS)))
run(*ent, "-filter_complex", f"{cc}concat=n={len(TRECHOS)}:v=1:a=1[v][a];[a]loudnorm=I=-16:TP=-1.5[an]", "-map", "[v]", "-map", "[an]",
    "-r", str(FPS), "-g", str(FPS), "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "assets/base.mp4")
ini, t = [], 0
for n, a, b in TRECHOS:
    ini.append(round(t, 3)); t += (round(b * FPS) - round(a * FPS)) / FPS / VEL
json.dump({"inicios": ini, "total": round(t, 3)}, open("assets/tempos.json", "w"))
print("total", round(t, 2), ini)

# 3) tira os quadros idênticos que o interpolador repete no começo/fim de cada trecho (davam um soquinho em cada corte)
import numpy as np
w, h = 108, 192
r = subprocess.run(["ffmpeg", "-v", "error", "-i", "assets/base.mp4", "-vf", f"scale={w}:{h},format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
fr = np.frombuffer(r, np.uint8).reshape(-1, h, w).astype(float)
dif = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
fora = [i + 1 for i, x in enumerate(dif) if x < 0.3]
if fora:
    expr = "+".join(f"eq(n,{k})" for k in fora)
    run("-i", "assets/base.mp4", "-vf", f"select='not({expr})',setpts=N/{FPS}/TB", "-an", "-r", str(FPS), "-g", str(FPS),
        "-c:v", "libx264", "-crf", "16", "-preset", "medium", "assets/base_ok.mp4")
    import os; os.replace("assets/base_ok.mp4", "assets/base.mp4")
    ini = [round(s - sum(1 for k in fora if k <= round(s * FPS)) / FPS, 3) for s in ini]
    t = len(fr) - len(fora); t = t / FPS
    json.dump({"inicios": ini, "total": round(t, 3)}, open("assets/tempos.json", "w"))
print("quadros repetidos tirados:", len(fora), "| total", round(t, 2))
