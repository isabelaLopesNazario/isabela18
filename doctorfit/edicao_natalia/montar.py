"""Depoimento da Natália (câncer de mama). v5: mais curto e sem nenhuma pausa.
Pedido da Isabela: tirar toda respiração e todo momento em que ela não fala, manter o principal do câncer de mama
(como descobriu, diagnóstico, tratamento) e dar mais espaço para a DoctorFit (como a academia acolheu e acompanhou).

Como funciona:
- cada bloco é um pedaço da fala (vídeo, início, fim);
- as pontas de cada bloco (faixas.py) vêm das palavras em assets/palavras_fonte.json e encaixam no silêncio medido;
- dentro do bloco, todo silêncio/respiração (abaixo de DB por mais de DMIN s) é cortado, sobrando só PRE/POS de folga;
- a cada corte o enquadramento alterna (aberto / um pouco mais perto), para o pulo parecer corte de câmera;
- entre blocos o corte é seco (dissolvência curta só na saída da abertura).
Saída: assets/trechos/t{i}.mkv, assets/base.mp4 (1080x1920, 30 q/s, com a voz) e assets/tempos.json."""
import json, re, subprocess
from pathlib import Path
P = Path("assets/proxy"); T = Path("assets/trechos"); T.mkdir(parents=True, exist_ok=True)
FPS, DB, DMIN, PRE, POS, X_AB = 30, -34, 0.15, 0.05, 0.08, 0.5
# (vídeo, início, fim, começa no enquadramento fechado?, momento)
BLOCOS = [(5495, 0.3, 10.3, False, "abertura: ela chegando na DoctorFit (sem fala, com a frase de abertura)"),
          (5497, None, None, False, "Me chama Natália... no meio do meu tratamento de câncer"),
          (5498, None, None, True, "descobri de uma forma até engraçada... senti um caroço"),
          (5499, None, None, False, "uai, isso aqui é novo"),
          (5499, None, None, True, "fiz todos os exames... era realmente um carcinoma"),
          (5499, None, None, False, "tratamento pesado, mas hoje existe muita alternativa... de olho no nosso corpo"),
          (5497, None, None, True, "busca de um lugar... encontrei aqui na DoctorFit... quimio, radio, duas cirurgias"),
          (5501, None, None, False, "professores Renan e Edu me acompanharam de perto... muito cuidadoso"),
          (5499, None, None, True, "eu sou forte, eu consigo... ajudou demais no tratamento"),
          (5497, None, None, False, "ter o time da DoctorFit junto comigo... sou muito grata"),
          (5501, None, None, True, "então eles são sensacionais, só venham!")]
from faixas import FAIXAS   # (início, fim) de cada bloco de fala, conferidos nas palavras
BLOCOS = [b if b[1] is not None else (b[0], *FAIXAS[k][:2], *b[3:]) for k, b in enumerate(BLOCOS)]
EXATO = {k for k, f in FAIXAS.items() if len(f) > 2}
COR = "eq=contrast=0.97:saturation=0.95:gamma=1.02,colorbalance=rs=0.025:gs=0.008:bs=-0.025:rm=0.015:bm=-0.015"
FECHADO = "crop=900:1600:90:110,scale=1080:1920:flags=lanczos"   # um pouco mais perto (fixo)
run = lambda *a: subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)

def silencios(n):
    r = subprocess.run(["ffmpeg", "-i", str(P / f"IMG_{n}.mp4"), "-af", f"silencedetect=n={DB}dB:d={DMIN}", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    return list(zip([float(x) for x in re.findall(r"silence_start: ([0-9.]+)", r)], [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", r)]))
SIL = {n: silencios(n) for n in {b[0] for b in BLOCOS if b[0] != 5495}}

def falas(n, a, b, exato=False):
    """Pedaços com fala dentro de [a, b]: as pontas encaixam no silêncio real e toda pausa no meio sai."""
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(P / f"IMG_{n}.mp4")],
                               capture_output=True, text=True).stdout)
    sil = SIL[n] + [(dur - 0.02, dur + 1)]
    c = [] if exato else [s1 for s0, s1 in sil if abs(s1 - a) <= 0.8]   # exato: não há silêncio antes (fala emendada)
    a = (min(c, key=lambda x: abs(x - a)) - PRE) if c else max(0.0, a - PRE)
    c = [s0 for s0, s1 in sil if abs(s0 - b) <= 0.8]
    b = min((min(c, key=lambda x: abs(x - b)) + POS) if c else b + POS, dur - 0.02)
    out, cur = [], a
    for s0, s1 in sil:
        if s0 > a + 0.05 and s1 < b - 0.05 and (s1 - PRE) - (s0 + POS) > 0.06:
            out.append([cur, s0 + POS]); cur = s1 - PRE
    out.append([cur, b])
    while len(out) > 1 and min(e - s for s, e in out) < 0.6:   # pedaço curtinho piscaria na troca de enquadramento: junta
        k = min(range(len(out)), key=lambda j: out[j][1] - out[j][0])
        j = k - 1 if k > 0 else 0
        out[j:j + 2] = [[out[j][0], out[j + 1][1]]]
    return out

info = []
for i, (n, a, b, fech, _) in enumerate(BLOCOS):
    partes = [[a, b]] if n == 5495 else falas(n, a, b, i in EXATO)
    fc, cat = [], ""
    for j, (s, e) in enumerate(partes):
        fa, fb = round(s * FPS), round(e * FPS); d = (fb - fa) / FPS
        vf = COR + ("," + FECHADO if (fech ^ (j % 2 == 1)) else "")
        fc.append(f"[0:v]trim=start_frame={fa}:end_frame={fb},setpts=PTS-STARTPTS,{vf},format=yuv420p[v{j}]")
        if n == 5495: fc.append(f"anullsrc=r=48000:cl=stereo,atrim=0:{d}[a{j}]")
        else: fc.append(f"[0:a]atrim={fa / FPS}:{fb / FPS},asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:d=0.02,"
                        f"afade=t=out:st={d - 0.03:.3f}:d=0.03[a{j}]")
        cat += f"[v{j}][a{j}]"
    fc.append(f"{cat}concat=n={len(partes)}:v=1:a=1[v][a]")
    run("-i", str(P / f"IMG_{n}.mp4"), "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]", "-r", str(FPS),
        "-c:v", "libx264", "-crf", "15", "-preset", "fast", "-c:a", "pcm_s16le", str(T / f"t{i}.mkv"))
    d = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(T / f"t{i}.mkv")],
                             capture_output=True, text=True).stdout)
    corte = sum((partes[k + 1][0] - partes[k][1]) for k in range(len(partes) - 1))
    info.append({"n": n, "a": a, "b": b, "dur": d, "partes": partes})
    print(i, n, f"{a:.2f}-{b:.2f}", f"{d:.2f}s em {len(partes)} partes (tirou {corte:.2f}s de pausa)")

ent = sum([["-i", str(T / f"t{i}.mkv")] for i in range(len(BLOCOS))], [])
X = X_AB; ini = [0.0, round(info[0]["dur"] - X, 3)]
fc = [f"[0:v][1:v]xfade=transition=fade:duration={X}:offset={info[0]['dur'] - X:.3f}[vx]",
      f"[0:a][1:a]acrossfade=d={X}:c1=tri:c2=tri[ax]"]
cat = "[vx][ax]"
t = ini[1] + info[1]["dur"]
for i in range(2, len(BLOCOS)):
    ini.append(round(t, 3)); t += info[i]["dur"]; cat += f"[{i}:v][{i}:a]"
fc.append(f"{cat}concat=n={len(BLOCOS) - 1}:v=1:a=1[v][a0]")
fc.append("[a0]loudnorm=I=-16:TP=-1.5:LRA=11[af]")
run(*ent, "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[af]", "-r", str(FPS), "-g", str(FPS),
    "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "assets/base.mp4")
for k, s in enumerate(ini): info[k]["ini"] = s
json.dump({"inicios": ini, "total": round(t, 3), "trechos": [[n, a, b, m] for n, a, b, _, m in BLOCOS], "info": info},
          open("assets/tempos.json", "w"), ensure_ascii=False, indent=1)
print("total", round(t, 2))
