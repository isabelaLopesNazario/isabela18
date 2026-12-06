"""Depoimento da Natália (câncer de mama). v2: trechos longos e contínuos, alternando câmeras (aberta de frente, de lado,
de frente mais perto) para não ter pulo no mesmo enquadramento; a dissolvência dura só o silêncio natural entre as falas
(sem boca mexendo sem som e sem palavra cortada). Cor natural, levemente mais quente.
Saída: assets/base.mp4 (1080x1920, 30 q/s, com a voz) + assets/tempos.json."""
import json, subprocess
from pathlib import Path
P = Path("assets/proxy"); T = Path("assets/trechos"); T.mkdir(parents=True, exist_ok=True)
FPS, XMAX, XMIN, FOLGA = 30, 0.6, 0.2, 0.6
TR = Path("../trabalho/natalia")
def palavras(n):
    d = json.load(open(TR / f"t{n}/transcript.json")); return d["words"] if isinstance(d, dict) else d
# (vídeo, 1ª palavra começa, última palavra termina, enquadramento fechado?, momento)
# tempos conferidos no áudio: o Whisper atrasa até 1,3 s no vídeo longo (5499), então 81.40 e 98.30 foram medidos à mão
TRECHOS = [(5495, 0.3, 11.6, False, "abertura: ela chegando na DoctorFit (sem fala)"),
           (5497, 0.00, 6.80, False, "Me chama Natália... tratamento de câncer"),
           (5498, 0.00, 18.88, False, "descobri de uma forma até engraçada... senti um caroço"),
           (5499, 25.64, 81.40, False, "uai, isso é novo... carcinoma... tratamento pesado, mas existe alternativa... de olho no corpo"),
           (5497, 70.34, 80.60, True, "tratamento que precisa de muitos cuidados... quimio, radio, cirurgias"),
           (5501, 23.04, 48.68, False, "professores Renan e Edu me acompanharam de perto... algo muito cuidadoso"),
           (5499, 98.30, 122.44, False, "eu sou forte, eu consigo... fez total diferença"),
           (5497, 81.47, 93.77, False, "o time da Doctor Fit junto comigo... sou muito grata"),
           (5501, 59.79, 62.84, True, "então eles são sensacionais, só venham!")]
COR = "eq=contrast=0.97:saturation=0.95:gamma=1.02,colorbalance=rs=0.025:gs=0.008:bs=-0.025:rm=0.015:bm=-0.015"
FECHADO = "crop=900:1600:90:110,scale=1080:1920:flags=lanczos"   # enquadramento um pouco mais perto (fixo, sem zoom animado)
import re
def silencios(n):
    r = subprocess.run(["ffmpeg", "-i", str(P / f"IMG_{n}.mp4"), "-af", "silencedetect=n=-38dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True).stderr
    ss = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", r)]; ee = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", r)]
    out = []
    for s0, s1 in zip(ss, ee):   # junta silêncios separados por menos de 0,08 s
        if out and s0 - out[-1][1] < 0.08: out[-1] = (out[-1][0], s1)
        else: out.append((s0, s1))
    return out
run = lambda *a: subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
info = []
for i, (n, a, b, fechado, _) in enumerate(TRECHOS):
    dmax = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(P / f"IMG_{n}.mp4")],
                                capture_output=True, text=True).stdout)
    if n == 5495:
        pre = post = XMAX; ini, fim = a, b
    else:   # corta no silêncio real (medido no áudio), não no tempo do Whisper, que às vezes erra meio segundo
        sil = silencios(n)
        cand = [(s0, s1) for s0, s1 in sil if a - 1.0 <= s1 <= a + 1.7]
        if cand:
            s0, s1 = min(cand, key=lambda s: abs(s[1] - a)); a_ = s1; pre = min(FOLGA, s1 - s0)
        else:
            a_, pre = a, 0.0
        cand = [(s0, s1) for s0, s1 in sil if b - 1.0 <= s0 <= b + 0.6]
        if cand:
            s0, s1 = min(cand, key=lambda s: abs(s[0] - b)); b_ = s0; post = min(FOLGA, s1 - s0, dmax - s0 - 0.05)
        else:
            b_, post = b, 0.0
        if n == 5501 and b > 62: b_, post = b, max(0.0, min(FOLGA, dmax - b - 0.05))   # "só venham!" vai até o fim do arquivo
        ini, fim = a_ - pre, b_ + post
    fa, fb = round(ini * FPS), round(fim * FPS); d = (fb - fa) / FPS
    audio = (f"anullsrc=r=48000:cl=stereo,atrim=0:{d}[a]" if n == 5495 else
             f"[0:a]atrim={fa / FPS}:{fb / FPS},asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:d=0.05,afade=t=out:st={d - 0.08:.3f}:d=0.08[a]")
    vf = COR + ("," + FECHADO if fechado else "")
    run("-i", str(P / f"IMG_{n}.mp4"), "-filter_complex", f"[0:v]trim=start_frame={fa}:end_frame={fb},setpts=PTS-STARTPTS,{vf},format=yuv420p[v];{audio}",
        "-map", "[v]", "-map", "[a]", "-r", str(FPS), "-c:v", "libx264", "-crf", "15", "-preset", "fast", "-c:a", "pcm_s16le", str(T / f"t{i}.mkv"))
    info.append({"n": n, "a": a, "b": b, "ini_src": ini, "fim_src": fim, "src0": fa / FPS, "dur": d, "pre": pre, "post": post})
    print(i, n, f"{ini:.2f}-{fim:.2f}", f"{d:.2f}s pre {pre:.2f} pos {post:.2f}")
ent = sum([["-i", str(T / f"t{i}.mkv")] for i in range(len(TRECHOS))], [])
fc, uv, ua, t, ini = [], "0:v", "0:a", info[0]["dur"], [0.0]
for i in range(1, len(TRECHOS)):
    X = round(max(XMIN, min(XMAX, info[i - 1]["post"] + info[i]["pre"])), 3); info[i]["x"] = X
    ini.append(round(t - X, 3))
    fc.append(f"[{uv}][{i}:v]xfade=transition=fade:duration={X}:offset={t - X:.3f}[v{i}]")
    fc.append(f"[{ua}][{i}:a]acrossfade=d={X}:c1=tri:c2=tri[a{i}]"); uv, ua = f"v{i}", f"a{i}"; t += info[i]["dur"] - X
fc.append(f"[{ua}]loudnorm=I=-16:TP=-1.5:LRA=11[af]")
run(*ent, "-filter_complex", ";".join(fc), "-map", f"[{uv}]", "-map", "[af]", "-r", str(FPS), "-g", str(FPS),
    "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "assets/base.mp4")
for k, s in enumerate(ini): info[k]["ini"] = s
json.dump({"inicios": ini, "total": round(t, 3), "trechos": [[n, a, b, m] for n, a, b, _, m in TRECHOS], "info": info},
          open("assets/tempos.json", "w"), ensure_ascii=False, indent=1)
print("total", round(t, 2), "| dissolvências", [x.get("x") for x in info[1:]])
