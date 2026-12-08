"""(v1 dos cortes: a cliente preferiu estes, com dissolvência, aos cortes secos na batida da v2)
Vídeo DoctorFit: a aluna Ivone no 1º Desafio MTB Vila Mundéus (Angelina/SC, 06/12/2026), 5º lugar Amador dupla mista.
Montagem sem fala: trechos dela e do marido, que pedalou junto e deu a maior força (a cliente pediu para ele aparecer), estabilizados, 1080x1920 30 fps,
dissolvência suave entre os trechos. Gera assets/base.mp4 (sem áudio) e assets/tempos.json."""
import json, subprocess
from pathlib import Path
AQUI = Path(__file__).parent; B = AQUI / "../bruto/mtb_angelina"; P = AQUI / "assets/proxy"; P.mkdir(parents=True, exist_ok=True)
FPS, X = 30, 0.5
TRECHOS = [("WA0031", 5.5, 9.7, "abertura: ela na trilha entre os morros"),
           ("WA0042", 1.5, 7.5, "ela vindo na estrada de terra"),
           ("WA0043", 3.5, 8.7, "ela subindo a estrada"),
           ("WA0043", 21.6, 25.1, "o marido sorrindo (selfie): deu a maior força"),
           ("WA0028", 8.8, 11.6, "ela subindo a trilha"),
           ("WA0031", 26.0, 31.6, "ela ao longe na trilha")]
COR = "eq=contrast=1.06:saturation=1.12:gamma=0.98"
run = lambda *a: subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
dur = []
for i, (n, a, b, _) in enumerate(TRECHOS):
    src = str(B / f"VID-20261206-{n}.mp4"); trf = str(P / f"t{i}.trf"); d = b - a
    run("-ss", str(a), "-t", str(d), "-i", src, "-vf", f"vidstabdetect=shakiness=8:accuracy=15:result={trf}", "-f", "null", "-")
    run("-ss", str(a), "-t", str(d), "-i", src, "-vf",
        f"vidstabtransform=input={trf}:smoothing=20:zoom=4:optzoom=0,fps={FPS},scale=1080:1920:flags=lanczos,{COR},trim=start_frame=1,setpts=PTS-STARTPTS,format=yuv420p",   # 1º quadro saía repetido
       
        "-an", "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-g", "30", str(P / f"t{i}.mp4"))
    dur.append(float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(P / f"t{i}.mp4")],
                                    capture_output=True, text=True).stdout))
ent = sum([["-i", str(P / f"t{i}.mp4")] for i in range(len(TRECHOS))], [])
fc, uv, t, ini = [], "0:v", dur[0], [0.0]
for i in range(1, len(TRECHOS)):
    ini.append(round(t - X, 3)); fc.append(f"[{uv}][{i}:v]xfade=transition=fade:duration={X}:offset={t - X:.3f}[v{i}]"); uv = f"v{i}"; t += dur[i] - X
run(*ent, "-filter_complex", ";".join(fc), "-map", f"[{uv}]", "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-g", "30", "-r", str(FPS),
    str(AQUI / "assets/base.mp4"))
json.dump({"inicios": ini, "durs": dur, "total": round(t, 3), "trechos": TRECHOS}, open(AQUI / "assets/tempos.json", "w"), indent=1, ensure_ascii=False)
print("total", round(t, 2), "inicios", ini)
