"""Troca os cortes secos do base.mp4 por dissolvências curtas (a cliente achou os cortes muito secos).
Lê assets/base.mp4 + tempos.json e salva assets/base_suave.mp4 + assets/tempos_suave.json."""
import json, subprocess
FPS, X = 30, 0.4
T = json.load(open("assets/tempos.json")); INI, TOT = T["inicios"], T["total"]
q = [round(s * FPS) for s in INI] + [round(TOT * FPS)]
durs = [(q[i + 1] - q[i]) / FPS for i in range(len(INI))]
fc = [f"[0:v]trim=start_frame={q[i]}:end_frame={q[i + 1]},setpts=PTS-STARTPTS[s{i}]" for i in range(len(INI))]
ult, t, ini = "s0", durs[0], [0.0]
for i in range(1, len(INI)):
    ini.append(round(t - X, 3))
    fc.append(f"[{ult}][s{i}]xfade=transition=fade:duration={X}:offset={t - X:.3f}[x{i}]"); ult = f"x{i}"; t += durs[i] - X
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "assets/base.mp4", "-filter_complex", ";".join(fc), "-map", f"[{ult}]", "-r", str(FPS), "-g", str(FPS),
                "-c:v", "libx264", "-crf", "16", "-preset", "medium", "assets/base_suave.mp4"], check=True)
json.dump({"inicios": ini, "total": round(t, 3)}, open("assets/tempos_suave.json", "w"))
print("total", round(t, 2), ini)
