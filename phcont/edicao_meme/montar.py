"""Meme PH: aviãozinho de papel voando pelo escritório (ponto de vista). Corta os melhores trechos por número de quadro
(sem travada), junta com cortes secos e salva assets/base.mp4 (1080x1920, 30 q/s) + assets/tempos.json."""
import json, subprocess
B = "../bruto/meme/"
FPS = 30
# na ordem que a cliente mandou os links: 4340, 4341, 4344, 4343 (cada lugar uma vez só)
TRECHOS = [("IMG_4340", 0.00, 2.46),   # "um, dois, três e vai" + lançamento
           ("IMG_4341", 0.30, 8.30),   # entra no escritório e passa pelo quadro da PH
           ("IMG_4341", 11.00, 15.50), # equipe
           ("IMG_4344", 4.00, 7.00),   # sala da mesa redonda com a logo no vidro (antes da mão aparecer)
           ("IMG_4344", 10.50, 14.15), # parede verde e a logo do vidro de perto
           ("IMG_4343", 5.00, 8.60),   # moça passando e a copa
           ("IMG_4343", 25.00, 31.00)] # termina passando perto do pessoal (sem pouso, sem logo)
run = lambda *a: subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
for i, (n, a, b) in enumerate(TRECHOS):
    fa, fb = round(a * FPS), round(b * FPS)
    run("-i", B + n + ".MOV", "-filter_complex",
        f"[0:v]trim=start_frame={fa}:end_frame={fb},setpts=PTS-STARTPTS,scale=1080:1920:flags=lanczos,format=yuv420p[v];"
        f"[0:a]atrim={fa / FPS}:{fb / FPS},asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:d=0.02,afade=t=out:st={(fb - fa) / FPS - 0.03}:d=0.03[a]",
        "-map", "[v]", "-map", "[a]", "-r", str(FPS), "-c:v", "libx264", "-crf", "15", "-preset", "fast", "-c:a", "pcm_s16le", f"assets/t{i}.mkv")
ent = sum([["-i", f"assets/t{i}.mkv"] for i in range(len(TRECHOS))], [])
cc = "".join(f"[{i}:v][{i}:a]" for i in range(len(TRECHOS)))
run(*ent, "-filter_complex", f"{cc}concat=n={len(TRECHOS)}:v=1:a=1[v][a];[a]loudnorm=I=-16:TP=-1.5[an]", "-map", "[v]", "-map", "[an]",
    "-r", str(FPS), "-g", str(FPS), "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "assets/base.mp4")
ini, t = [], 0
for n, a, b in TRECHOS:
    ini.append(round(t, 3)); t += (round(b * FPS) - round(a * FPS)) / FPS
json.dump({"inicios": ini, "total": round(t, 3)}, open("assets/tempos.json", "w"))
print("total", round(t, 2), ini)
