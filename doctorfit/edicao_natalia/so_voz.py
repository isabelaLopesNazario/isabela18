"""Versão sem música (pedido da cliente): só a voz dela; na abertura (sem fala) fica o som ambiente do próprio vídeo,
baixinho, para não ficar mudo. Uso: python3 so_voz.py <render.mp4> <saida.mp4>"""
import json, subprocess, sys
ent, sai = sys.argv[1:3]
T = json.load(open("assets/tempos.json")); a0, b0 = T["trechos"][0][1], T["trechos"][0][2]; fim_ab = T["inicios"][1] + 0.6
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", ent], capture_output=True, text=True).stdout)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", ent, "-ss", str(a0), "-t", str(b0 - a0), "-i", "assets/proxy/IMG_5495.mp4", "-filter_complex",
                f"[1:a]aresample=48000,volume=0.35,afade=t=in:d=0.8,afade=t=out:st={fim_ab - 1.2:.2f}:d=1.2[amb];"
                "[0:a]apad[v];[v][amb]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-crf", "23", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                "-c:a", "aac", "-b:a", "192k", "-t", f"{dur:.3f}", sai], check=True)
print("ok", sai)
