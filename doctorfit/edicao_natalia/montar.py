"""Depoimento da Natália (câncer de mama). Junta os trechos escolhidos com dissolvências lentas (vídeo e voz), deixando
respiro antes e depois de cada fala para as pausas e a emoção ficarem. Cor natural, levemente mais quente e suave.
Saída: assets/base.mp4 (1080x1920, 30 q/s, com a voz) + assets/tempos.json."""
import json, subprocess
from pathlib import Path
P = Path("assets/proxy"); T = Path("assets/trechos"); T.mkdir(parents=True, exist_ok=True)
FPS, X, RESPIRO = 30, 0.5, 0.5
TR = Path("../trabalho/natalia")
def palavras(n):
    d = json.load(open(TR / f"t{n}/transcript.json")); return d["words"] if isinstance(d, dict) else d
# (vídeo, 1ª palavra começa em, última palavra termina em, momento)  -- tempos do Whisper
TRECHOS = [(5495, 2.0, 10.0, "abertura (sem fala, só música)"),
           (5497, 0.00, 6.80, "Me chama Natália... tratamento de câncer"),
           (5499, 0.00, 16.57, "descobri de uma forma engraçada... identifiquei um caroço"),
           (5499, 25.64, 37.52, "quando eu senti aquele caroço... um profissional que possa olhar"),
           (5499, 43.56, 60.33, "fui super tranquila... era um carcinoma... a notícia... tristeza"),
           (5499, 66.31, 77.71, "fui entendendo... tratamento pesado, mas hoje existe muita alternativa"),
           (5497, 73.12, 81.47, "tem muitas etapas, quimioterapia, radioterapia, cirurgia... duas cirurgias"),
           (5501, 23.04, 29.24, "professor Renan e professor Edu me acompanharam de perto"),
           (5501, 42.72, 48.68, "um acompanhamento muito, muito próximo... algo muito cuidadoso"),
           (5499, 97.64, 113.87, "eu pensava que eu sou forte, que eu consigo... superar isso"),
           (5499, 77.73, 82.83, "o quanto é importante a gente estar sempre de olho no nosso corpo"),
           (5497, 81.47, 93.77, "ter o time da Dr. Fit junto comigo... sou muito grata"),
           (5501, 59.79, 62.84, "então eles são sensacionais, só venham!")]
COR = "eq=contrast=0.97:saturation=0.94:gamma=1.02,colorbalance=rs=0.025:gs=0.008:bs=-0.025:rm=0.015:bm=-0.015"
run = lambda *a: subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
durs = []
for i, (n, a, b, _) in enumerate(TRECHOS):
    if n == 5495:
        ini, fim = a, b
    else:   # a imagem sobra meio segundo de cada lado (para a dissolvência); a voz só toca da 1ª à última palavra
        dmax = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(P / f"IMG_{n}.mp4")],
                                    capture_output=True, text=True).stdout)
        ini, fim = max(0.0, a - X - RESPIRO / 2), min(dmax - 0.05, b + X + RESPIRO / 2)
    fa, fb = round(ini * FPS), round(fim * FPS); durs.append((fb - fa) / FPS)
    audio = (f"anullsrc=r=48000:cl=stereo,atrim=0:{(fb - fa) / FPS}[a]" if n == 5495 else
             f"[0:a]atrim={fa / FPS}:{fb / FPS},asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:st={max(0, a - 0.1 - fa / FPS):.3f}:d=0.06,"
             f"afade=t=out:st={b + 0.1 - fa / FPS:.3f}:d=0.12[a]")
    run("-i", str(P / f"IMG_{n}.mp4"), "-filter_complex",
        f"[0:v]trim=start_frame={fa}:end_frame={fb},setpts=PTS-STARTPTS,{COR},format=yuv420p[v];{audio}",
        "-map", "[v]", "-map", "[a]", "-r", str(FPS), "-c:v", "libx264", "-crf", "15", "-preset", "fast", "-c:a", "pcm_s16le", str(T / f"t{i}.mkv"))
    print(i, n, f"{ini:.2f}-{fim:.2f}", f"{durs[-1]:.2f}s")
ent = sum([["-i", str(T / f"t{i}.mkv")] for i in range(len(TRECHOS))], [])
fc, uv, ua, t, ini = [], "0:v", "0:a", durs[0], [0.0]
for i in range(1, len(TRECHOS)):
    ini.append(round(t - X, 3))
    fc.append(f"[{uv}][{i}:v]xfade=transition=fade:duration={X}:offset={t - X:.3f}[v{i}]")
    fc.append(f"[{ua}][{i}:a]acrossfade=d={X}:c1=tri:c2=tri[a{i}]"); uv, ua = f"v{i}", f"a{i}"; t += durs[i] - X
fc.append(f"[{ua}]loudnorm=I=-16:TP=-1.5:LRA=11[af]")
run(*ent, "-filter_complex", ";".join(fc), "-map", f"[{uv}]", "-map", "[af]", "-r", str(FPS), "-g", str(FPS),
    "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "assets/base.mp4")
json.dump({"inicios": ini, "duracoes": [round(d, 3) for d in durs], "total": round(t, 3),
           "trechos": [[n, a, b, m] for n, a, b, m in TRECHOS]}, open("assets/tempos.json", "w"), ensure_ascii=False, indent=1)
print("total", round(t, 2))
