"""PHcont vídeo 4: junta os trechos escolhidos (sem pausas) em assets/fala.mp4, cortando por número de quadro (sem travadas)."""
import subprocess
B = "../bruto/video4/"
# (arquivo, início, fim) em segundos — tempos do silencedetect
SEG = [("IMG_4283", 1.55, 6.24),                       # gancho
       ("IMG_4286", 1.18, 8.63), ("IMG_4286", 8.92, 14.30),   # 5 viram 2 / paga mais / paga menos
       ("IMG_4289", 0.72, 6.42), ("IMG_4289", 6.64, 9.90),    # até 2033 / quem deixa para depois
       ("IMG_4292", 0.46, 4.72),                        # PHcont simula ano a ano
       ("IMG_4294", 2.97, 3.86)]                        # "Fale com a PHcont"
ent, fc, n = [], [], len(SEG)
for i, (f, a, b) in enumerate(SEG):
    ent += ["-i", B + f + ".MOV"]
    fa, fb = round(a * 30), round(b * 30)
    fc.append(f"[{i}:v]trim=start_frame={fa}:end_frame={fb},setpts=PTS-STARTPTS,scale=1080:1920:flags=lanczos,format=yuv420p[v{i}]")
    d = (fb - fa) / 30
    fc.append(f"[{i}:a]atrim={fa / 30}:{fb / 30},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st={d - 0.015:.3f}:d=0.015[a{i}]")
fc.append("".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[v][ac];[ac]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
subprocess.run(["ffmpeg", "-v", "error", "-y", *ent, "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]", "-r", "30",
                "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-g", "30", "-c:a", "aac", "-b:a", "192k", "assets/fala.mp4"], check=True)
t = 0
for f, a, b in SEG:
    print(f"{t:6.2f}  {f}"); t += (round(b * 30) - round(a * 30)) / 30
print("total", round(t, 2))
