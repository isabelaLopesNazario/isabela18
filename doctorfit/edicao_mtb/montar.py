"""v2 aprovada pela cliente (cortes na batida); ajuste: cortar os finais em que a câmera desce.
Vídeo DoctorFit: a aluna Ivone no 1º Desafio MTB Vila Mundéus (Angelina/SC, 06/12/2026), 5º lugar Amador dupla mista.
v2: só os MELHORES trechos dela (perto, sem céu/paisagem vazia) e o marido sorrindo (ele deu a maior força),
CORTES SECOS NA BATIDA da trilha (118 bpm): cada trecho dura um número inteiro de batidas e o corte cai no quadro exato.
Gera assets/base.mp4 (sem áudio) e assets/tempos.json."""
import json, subprocess
from pathlib import Path
AQUI = Path(__file__).parent; B = AQUI / "../bruto/mtb_angelina"; P = AQUI / "assets/proxy"; P.mkdir(parents=True, exist_ok=True)
FPS, BPM = 30, 118; BAT = 60 / BPM
TRECHOS = [("WA0031", 5.5, 6, "abertura: ela vindo na trilha dupla (corta antes da câmera virar para o mato)"),
           ("WA0042", 1.6, 8, "ela chegando perto na estrada de terra"),
           ("WA0028", 8.6, 4, "ela subindo a trilha (corta antes da câmera descer para o chão)"),
           ("WA0043", 4.0, 8, "ela subindo a estrada ao lado do marido"),
           ("WA0042", 5.7, 4, "ela passando de perto"),
           ("WA0028", 5.2, 2, "ela na trilha com o morro"),
           ("WA0031", 13.12, 2, "ela de perto na trilha (o arquivo tem uma emenda em 13,07 s)"),
           ("WA0043", 22.8, 4, "o marido sorrindo (selfie), sem o começo com a câmera subindo"),
           ("WA0042", 7.6, 10, "ela seguindo na estrada (fim)")]
PRE = "fps=30"
COR = "eq=contrast=1.06:saturation=1.12:gamma=0.98"
run = lambda *a: subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
beats = [0]
for _, _, b, _ in TRECHOS: beats.append(beats[-1] + b)
cortes = [round(k * BAT * FPS) for k in beats]            # quadro exato de cada corte
for i, (n, a, b, _) in enumerate(TRECHOS):
    nq = cortes[i + 1] - cortes[i]; d = nq / FPS + 0.3
    src = str(B / f"VID-20261206-{n}.mp4"); trf = str(P / f"t{i}.trf")
    run("-ss", str(a), "-t", str(d), "-i", src, "-vf", f"{PRE},vidstabdetect=shakiness=8:accuracy=15:result={trf}", "-f", "null", "-")
    run("-ss", str(a), "-t", str(d), "-i", src, "-vf",
        f"{PRE},vidstabtransform=input={trf}:smoothing=20:zoom=4:optzoom=0,scale=1080:1920:flags=lanczos,{COR},trim=start_frame=1,setpts=PTS-STARTPTS,format=yuv420p",   # o 1º quadro saía repetido (travadinha no corte)
       
        "-frames:v", str(nq), "-an", "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-g", "30", str(P / f"t{i}.mp4"))
lst = P / "lista.txt"; lst.write_text("".join(f"file 't{i}.mp4'\n" for i in range(len(TRECHOS))))
run("-f", "concat", "-safe", "0", "-i", str(lst), "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-g", "30", "-r", str(FPS), str(AQUI / "assets/base.mp4"))
ini = [round(c / FPS, 3) for c in cortes]
json.dump({"inicios": ini[:-1], "total": ini[-1], "bat": BAT, "beats": beats, "trechos": TRECHOS}, open(AQUI / "assets/tempos.json", "w"), indent=1, ensure_ascii=False)
q = int(subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", str(AQUI / "assets/base.mp4")], capture_output=True, text=True).stdout)
print("total", ini[-1], "quadros", q, "esperado", cortes[-1], "inicios", ini)
