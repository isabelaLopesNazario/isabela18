#!/usr/bin/env python3
"""Estúdio 3D: roteiro.json -> vídeo MP4 vertical com bonequinhos, cenários, câmera, legenda, efeitos e música.

Uso:
  python3 "VIDEO DE ANIMAÇÃO/estudio3d/gerar.py" <pasta-do-roteiro>            # tudo: voz, sincronia, render, mixagem
  python3 "VIDEO DE ANIMAÇÃO/estudio3d/gerar.py" <pasta> --previa 2,8,15        # só imagens desses segundos (rápido, para conferir)
  python3 "VIDEO DE ANIMAÇÃO/estudio3d/gerar.py" <pasta> --sem-render           # só monta o projeto e os sons

Formato do roteiro: veja VIDEO DE ANIMAÇÃO/estudio3d/LEIAME.md.
"""
import json, math, os, re, shutil, subprocess, sys, unicodedata, wave
from difflib import SequenceMatcher
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent
MOTOR = RAIZ / "motor"
RENDER = ["node", str(MOTOR / "render.mjs")]
SR = 44100


def render_extra(R):
    """Argumentos opcionais do render.mjs vindos do roteiro (sem nenhuma dessas chaves, nada muda).
    "qualidade": "ultra"  -> página inteira desenhada em 2x e reduzida com lanczos no ffmpeg.
    "acabamento": true    -> leve correção de cor no ffmpeg (saturação +10%, contraste +4%, vinheta bem leve, nitidez leve).
    "acabamento": {"saturacao": 1.1, "contraste": 1.04, "vinheta": 0.25, "nitidez": 0.35} ajusta cada parte (0 desliga)."""
    ex = []
    if R.get("qualidade") == "ultra":
        ex += ["--escala", "2"]
    A = R.get("acabamento")
    if A:
        A = A if isinstance(A, dict) else {}
        sat, con = A.get("saturacao", 1.10), A.get("contraste", 1.04)
        vin, nit = A.get("vinheta", 0.25), A.get("nitidez", 0.35)
        f = [f"eq=saturation={sat}:contrast={con}"]
        if vin:
            f.append(f"vignette=angle={vin}")
        if nit:
            f.append(f"unsharp=5:5:{nit}:5:5:0")
        ex += ["--filtro", ",".join(f)]
    return ex
VOZ_PIPER = Path(os.environ.get("PIPER_DIR", Path.home() / ".cache" / "piper")) / "pt_BR-faber-medium.onnx"
VOZ_URL = "https://huggingface.co/rhasspy/piper-voices/resolve/main/pt/pt_BR/faber/medium/pt_BR-faber-medium.onnx"


def baixar_voz():
    """Baixa a voz grátis Piper (pt-BR) na primeira vez (uns 60 MB)."""
    if VOZ_PIPER.exists():
        return True
    VOZ_PIPER.parent.mkdir(parents=True, exist_ok=True)
    try:
        import urllib.request
        print("baixando a voz grátis Piper (só na primeira vez)…")
        for ext in ("", ".json"):
            urllib.request.urlretrieve(VOZ_URL + ext, str(VOZ_PIPER) + ext)
        return True
    except Exception as e:  # sem internet: cai na voz robótica do espeak
        print("  não consegui baixar a voz Piper:", e)
        return False


def sh(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode != 0:
        print(r.stdout[-2000:], r.stderr[-3000:])
        raise SystemExit(f"falhou: {' '.join(map(str, cmd[:6]))}")
    return r.stdout


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)


def dur(arq):
    return float(sh(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(arq)]).strip())


# ------------------------------------------------------------------ narração
def preparar_narracao(R, base, proj):
    N = R["narracao"]
    saida = proj / "assets" / "narracao.wav"
    if N.get("arquivo"):
        src = (base / N["arquivo"]).resolve()
        ini, fim = N.get("inicio", 0), N.get("fim")
        cmd = ["ffmpeg", "-v", "error", "-y", "-ss", str(ini)] + (["-to", str(fim)] if fim else []) + ["-i", str(src), "-vn"]
        filtro = "loudnorm=I=-14:TP=-1.5:LRA=11"
        if fim:
            filtro = f"afade=t=out:st={max(0, fim - ini - 0.2):.2f}:d=0.2," + filtro
        sh(cmd + ["-af", filtro, "-ar", str(SR), "-ac", "2", str(saida)])
    else:  # voz-guia do sistema (rascunho)
        texto = " ".join(re.sub(r"\*", "", c["fala"]) for c in R["cenas"])
        tmp = proj / "assets" / "guia.wav"
        modelo = VOZ_PIPER
        if baixar_voz():  # voz grátis neural (Piper), bem mais natural que o espeak
            r = subprocess.run([sys.executable, "-m", "piper", "-m", str(modelo), "-f", str(tmp),
                                "--length-scale", str(N.get("velocidade", 0.92)), "--sentence-silence", "0.18"],
                               input=texto, text=True, capture_output=True)
            if r.returncode != 0:
                raise SystemExit(r.stderr[-2000:])
        else:
            sh(["espeak-ng", "-v", "pt-br", "-s", "150", "-w", str(tmp), texto])
        sh(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", "loudnorm=I=-14", "-ar", str(SR), "-ac", "2", str(saida)])
    return saida


def transcrever(narr, proj, modelo="small"):
    """Tempo de cada palavra falada (faster-whisper, local e grátis). O texto certo vem do roteiro; daqui só os tempos."""
    cache = proj / "trabalho_transcricao.json"
    if cache.exists() and cache.stat().st_mtime > narr.stat().st_mtime:
        return json.loads(cache.read_text())
    from faster_whisper import WhisperModel
    print(f"transcrevendo a voz (whisper {modelo})…")
    m = WhisperModel(modelo, device="auto", compute_type="int8")
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(narr), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0
    segs, _ = m.transcribe(audio, language="pt", word_timestamps=True, vad_filter=False)
    palavras = [{"text": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)} for sg in segs for w in (sg.words or [])]
    cache.write_text(json.dumps(palavras, ensure_ascii=False))
    return palavras


# ------------------------------------------------------------------ sincronia roteiro x voz
def alinhar(R, palavras, D):
    """Dá a cada palavra do roteiro o tempo da palavra falada correspondente."""
    toks = []  # (cena, texto original, destaque?)
    for ci, c in enumerate(R["cenas"]):
        for w in c.get("fala", "").split():
            dest = w.startswith("*") or w.endswith("*")
            toks.append({"cena": ci, "txt": w.replace("*", ""), "dest": dest})
    a = [norm(t["txt"]) for t in toks]
    b = [norm(p["text"]) for p in palavras]
    sm = SequenceMatcher(None, a, b, autojunk=False)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            p = palavras[blk.b + k]
            toks[blk.a + k]["t0"], toks[blk.a + k]["t1"] = p["start"], p["end"]
    # aproximação para palavras não encontradas (parecidas ou interpoladas)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "replace" and (i2 - i1) == (j2 - j1):
            for k in range(i2 - i1):
                toks[i1 + k]["t0"], toks[i1 + k]["t1"] = palavras[j1 + k]["start"], palavras[j1 + k]["end"]
    conhecidos = [i for i, t in enumerate(toks) if "t0" in t]
    if not conhecidos:
        raise SystemExit("não consegui casar o roteiro com a voz: confira o texto das falas")
    for i, t in enumerate(toks):
        if "t0" in t:
            continue
        ant = max([j for j in conhecidos if j < i], default=None)
        dep = min([j for j in conhecidos if j > i], default=None)
        ta = toks[ant]["t1"] if ant is not None else 0
        tb = toks[dep]["t0"] if dep is not None else D
        na = i - (ant if ant is not None else -1)
        nb = (dep if dep is not None else len(toks)) - (ant if ant is not None else -1)
        t["t0"] = ta + (tb - ta) * (na - 1) / max(1, nb - 1) if nb > 1 else ta
        t["t1"] = t["t0"] + 0.25
    taxa = len(conhecidos) / len(toks)
    print(f"sincronia: {len(conhecidos)}/{len(toks)} palavras casadas ({taxa:.0%})")
    return toks


def respirar(R, toks, narr, proj):
    """Abre pausas na voz para a imagem respirar: depois de cada cena ("respiro", em segundos, no roteiro ou na cena)
    e depois de palavras escolhidas da cena ("pausas": {"palavra": segundos}). Desloca o tempo das palavras."""
    cortes = []  # (índice do token depois do qual entra a pausa, segundos)
    for i in range(len(toks) - 1):
        a, b = toks[i], toks[i + 1]
        c = R["cenas"][a["cena"]]
        g = 0.0
        if b["cena"] != a["cena"]:
            g = c.get("respiro", R.get("respiro", 0))
        else:
            for pal, seg in c.get("pausas", {}).items():
                if norm(a["txt"]) == norm(pal):
                    g = seg
        if g > 0:
            cortes.append((i, g))
    if not cortes:
        return narr, 0.0
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(narr), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    y = np.frombuffer(pcm, np.float32).reshape(-1, 2).copy()
    partes, ant, desl = [], 0, 0.0
    for i, g in cortes:
        a, b = toks[i], toks[i + 1]
        # ponto mais silencioso entre o fim de uma palavra e o começo da outra (não corta o fim da fala)
        w0, w1 = int(max(a["t0"] + 0.05, a["t1"] - 0.05) * SR), int(max(a["t1"] + 0.05, b["t0"] + 0.02) * SR)
        w1 = min(w1, len(y) - 1); jan = int(0.02 * SR)
        if w1 - w0 > jan * 2:
            en = [float(np.mean(y[j:j + jan] ** 2)) for j in range(w0, w1 - jan, jan // 2)]
            k = w0 + int(np.argmin(en)) * (jan // 2) + jan // 2
        else:
            k = int((a["t1"] + b["t0"]) / 2 * SR)
        f = int(0.04 * SR)  # 40 ms de fade em volta da pausa (sem clique)
        seg = y[ant:k].copy()
        if len(seg) > f: seg[-f:] *= np.linspace(1, 0, f)[:, None]
        partes += [seg, np.zeros((int(g * SR), 2), np.float32)]
        if k + f < len(y): y[k:k + f] *= np.linspace(0, 1, f)[:, None]
        t = k / SR
        ant = k
        desl += g
        for tk in toks[i + 1:]:
            tk["t0"] += g; tk["t1"] += g
    partes.append(y[ant:])
    z = np.concatenate(partes)
    saida = proj / "assets" / "narracao_respiro.wav"
    with wave.open(str(saida), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(z, -1, 1) * 32767).astype(np.int16).tobytes())
    print(f"respiros: {len(cortes)} pausas, +{desl:.1f} s")
    return saida, desl


def tempos_leitura(R):
    """Sem voz: cada cena dura o tempo de ler a fala (palavras por segundo) + uma folga; as palavras entram em ritmo fixo."""
    N = R["narracao"]
    ritmo, folga, minimo = N.get("ritmo", 2.4), N.get("folga", 1.0), N.get("minimo", 3.2)
    toks, t = [], 0.0
    for ci, c in enumerate(R["cenas"]):
        ws = c.get("fala", "").split()
        dc = max(c.get("dur_min", minimo), len(ws) / ritmo + folga)
        for k, w in enumerate(ws):
            t0 = t + 0.35 + k / ritmo
            toks.append({"cena": ci, "txt": w.replace("*", ""), "dest": w.startswith("*") or w.endswith("*"), "t0": round(t0, 3), "t1": round(t0 + 0.8 / ritmo, 3)})
        t += dc
    return toks, round(t - 0.3, 3)


def resolver(R, toks, D):
    """Converte 'em': 'palavra' / segundos relativos em tempos absolutos."""
    cenas = R["cenas"]
    inicio = []
    for ci in range(len(cenas)):
        ts = [t["t0"] for t in toks if t["cena"] == ci]
        if ci == 0:
            inicio.append(0.0)
        elif ts:
            inicio.append(min(ts) - 0.08)
        else:  # cena sem fala: entra depois da narração
            inicio.append(max(inicio[-1] + 0.5, D + 0.05))
    extra = cenas[-1].get("dur", 2.0) if not cenas[-1]["fala"].strip() else R.get("cauda", 0.6)
    fim_total = max(D, inicio[-1]) + extra
    for ci, c in enumerate(cenas):
        c["t0"] = round(inicio[ci], 3)
        c["t1"] = round(inicio[ci + 1] if ci + 1 < len(cenas) else fim_total, 3)
        ctoks = [t for t in toks if t["cena"] == ci]

        def quando(ref, padrao=None):
            if ref is None:
                return padrao if padrao is not None else c["t0"]
            if isinstance(ref, (int, float)):
                return c["t0"] + ref
            if isinstance(ref, dict):
                return quando(ref.get("em"), padrao) + ref.get("mais", 0)
            if ref == "inicio":
                return c["t0"]
            if ref == "fim":
                return c["t1"] - 0.4
            alvo = norm(ref.split()[0])
            for t in ctoks:
                if norm(t["txt"]) == alvo or (len(alvo) > 3 and norm(t["txt"]).startswith(alvo)):
                    return t["t0"]
            print(f"  aviso: palavra '{ref}' não está na fala da cena {ci + 1}; usei o início")
            return c["t0"]

        for a in c.get("atores", []):
            a["acoes"] = sorted([{"t": round(quando(x.get("em"), c["t0"]) + x.get("mais", 0), 3), "pose": x["pose"]} for x in a.get("acoes", [])], key=lambda x: x["t"])
            if not a["acoes"] or a["acoes"][0]["t"] > c["t0"]:
                a["acoes"].insert(0, {"t": c["t0"] - 1, "pose": a.get("pose", "parado")})
            novo = []
            for w in a.get("andar", []):
                t0 = quando(w.get("em"), c["t0"]) + w.get("mais", 0)
                novo.append({"t0": t0, "t1": t0 + w.get("dur", 1.5), "de": w.get("de", a.get("pos", [0, 0])), "para": w["para"], "rotFinal": w.get("rotFinal", a.get("rot", 0)), **({"y0": w["alt_de"]} if "alt_de" in w else {}), **({"y1": w["alt_para"]} if "alt_para" in w else {}), **({"lento": True} if w.get("lento") else {}), **({"degrau": True, "perna": w.get("perna", 0)} if w.get("degrau") else {})})
            a["andar"] = novo
            if isinstance(a.get("envelhece"), dict):  # envelhecimento gradual: {"em": palavra, "mais", "dur"}
                v = a["envelhece"]; v["t"] = round(quando(v.get("em"), c["t0"]) + v.get("mais", 0), 3)
                a.setdefault("cores", {})["envelhece"] = True
            for sg in ([a["segura"]] if isinstance(a.get("segura"), dict) else a.get("segura", []) or []):  # objeto na mão só a partir de / até um momento
                for ch in ("de", "ate"):
                    if isinstance(sg.get(ch), dict):
                        sg[ch] = round(quando(sg[ch].get("em"), c["t0"]) + sg[ch].get("mais", 0), 3)
            if isinstance(a.get("queda"), dict):  # queda: {"em": palavra, "mais", "dur"} → senta no chão
                v = a["queda"]; v["t"] = round(quando(v.get("em"), c["t0"]) + v.get("mais", 0), 3)
            for chave in ("surge", "some"):  # ator que aparece/some (ex.: troca de pessoa no atendimento)
                if chave in a:
                    v = a[chave] if isinstance(a[chave], dict) else {"em": a[chave]}
                    a[chave] = round(quando(v.get("em"), c["t0"]) + v.get("mais", 0), 3)
        for o in c.get("objetos", []):
            if "entra" in o:
                e = o["entra"] if isinstance(o["entra"], dict) else {"modo": o["entra"]}
                o["entra"] = {"modo": e.get("modo", "surge"), "t": round(quando(e.get("em"), c["t0"]) + e.get("mais", 0), 3), "dur": e.get("dur", 0.45)}
            if "sai" in o:
                s = o["sai"] if isinstance(o["sai"], dict) else {"modo": o["sai"]}
                o["sai"] = {"modo": s.get("modo", "some"), "t": round(quando(s.get("em"), c["t1"] - 0.4) + s.get("mais", 0), 3), "dur": s.get("dur", 0.35)}
            for an in o.get("anim", []):
                an["t"] = round(quando(an.get("em"), c["t0"]) + an.get("mais", 0), 3)
        tits = c.get("titulo")
        tits = [tits] if isinstance(tits, dict) else (tits or [])
        for tt in tits:
            tt["t0"] = round(quando(tt.get("em"), c["t0"]) + tt.get("mais", 0), 3)
            tt["t1"] = round(quando(tt["ate"]) if tt.get("ate") else c["t1"], 3)
        c["titulo"] = tits
        for mk in c.get("marcas", []):  # etiquetas em pílula, nomes técnicos e onomatopeias presos ao momento da fala
            mk["t0"] = round(quando(mk.get("em"), c["t0"]) + mk.get("mais", 0), 3)
            mk["t1"] = round(mk["t0"] + mk.get("dur", 1.6), 3)
        av = c.get("avanca")  # ▶▶ no canto: o tempo passando
        if av:
            av = av if isinstance(av, dict) else {}
            c["avanca"] = {"t0": round(quando(av.get("em"), c["t0"]), 3), "t1": round(quando(av["ate"]) if av.get("ate") else c["t1"], 3)}
        pb = c.get("pb")  # trecho em preto e branco (ex.: troca de funcionário)
        if pb:
            pb = pb if isinstance(pb, dict) else {"em": pb}
            c["pb"] = {"t0": round(quando(pb.get("em"), c["t0"]), 3), "t1": round(quando(pb["ate"]) if pb.get("ate") else c["t1"], 3)}
    return cenas


# ------------------------------------------------------------------ legenda
def legendas(toks, R):
    L = {**PADRAO_ESTILO.get(R.get("estilo"), {}), **R.get("legenda", {})}
    if L.get("desligada"):
        return []
    max_p = min(3, L.get("palavras", 2))  # regra: no máximo 3 palavras
    grupos, atual = [], []
    for i, t in enumerate(toks):
        atual.append(t)
        prox = toks[i + 1] if i + 1 < len(toks) else None
        pausa = prox and prox["t0"] - t["t1"] > 0.25
        # palavra curtinha e rápida junta com a seguinte (no máximo 2), para não piscar nem encavalar
        junta = prox and not pausa and prox["cena"] == t["cena"] and len(atual) < max_p + 1 and len(t["txt"]) <= 4 \
            and prox["t0"] - atual[0]["t0"] < 0.3 and not re.search(r"[.,?!;:]$", t["txt"]) and L.get("junta_curtas", True)
        if junta:
            continue
        if len(atual) >= max_p or not prox or pausa or prox["cena"] != t["cena"] or re.search(r"[.,?!;:]$", t["txt"]):
            grupos.append(atual); atual = []
    out = []
    for gi, g in enumerate(grupos):
        ini = g[0]["t0"]
        fim = grupos[gi + 1][0]["t0"] if gi + 1 < len(grupos) else g[-1]["t1"] + 0.4
        fim = min(fim, g[-1]["t1"] + 0.6)
        if L.get("clean"):  # legenda clean: letra branca sem contorno, destaque numa etiqueta arredondada
            html = " ".join((f'<span class="d">{w["txt"]}</span>' if w["dest"] else w["txt"]) for w in g)
            html = '<span class="cx">' + re.sub(r"[,.;:](</span>)?$", r"\1", html) + '</span>'
        elif L.get("brilho"):  # palavra em duas camadas: base com contorno e sombra + cobertura em degradê brilhante
            def cam(w):
                t = re.sub(r"[,.;:]$", "", w["txt"] if L.get("caixa") == "normal" else w["txt"].upper())
                return f'<span class="w{" d" if w["dest"] else ""}" data-t="{t}">{t}</span>'
            html = " ".join(cam(w) for w in g)
        else:
            html = " ".join((f"<b>{w['txt'].upper()}</b>" if w["dest"] else w["txt"].upper()) for w in g)
            html = re.sub(r"[,.;:](</b>)?$", r"\1", html)
        prox_ini = grupos[gi + 1][0]["t0"] if gi + 1 < len(grupos) else None
        dur = max(0.2, fim - ini)
        if prox_ini is not None:
            dur = min(dur, prox_ini - ini)  # some exatamente quando a próxima entra (sem letras encavaladas)
        out.append((round(ini, 3), round(max(0.05, dur), 3), html))
    return out


# ------------------------------------------------------------------ sons (gerados, sem direitos de terceiros)
def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(r, 1e-4))


def sfx(nome):
    rng = np.random.default_rng(7)
    if nome == "pop":
        n = int(0.12 * SR); t = np.arange(n) / SR
        f = 500 + 1400 * t / t[-1]
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.04) * 0.6
    if nome == "plim":
        n = int(0.8 * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 1318 * t) + 0.6 * np.sin(2 * np.pi * 1976 * t) + 0.3 * np.sin(2 * np.pi * 2637 * t)) * env(n, 0.002, 0.22) * 0.28
    if nome == "whoosh":
        n = int(0.45 * SR); t = np.arange(n) / SR
        r = rng.standard_normal(n)
        k = np.exp(-((t - 0.22) / 0.12) ** 2)
        y = np.convolve(r, np.ones(30) / 30, mode="same") * k
        return y / (np.abs(y).max() + 1e-9) * 0.35
    if nome == "baque":
        n = int(0.35 * SR); t = np.arange(n) / SR
        f = 120 * np.exp(-t * 6) + 45
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.09) * 0.8
    if nome == "puff":
        n = int(0.4 * SR)
        r = np.convolve(rng.standard_normal(n), np.ones(60) / 60, mode="same")
        y = r * env(n, 0.01, 0.12)
        return y / (np.abs(y).max() + 1e-9) * 0.4
    if nome == "rebobina":  # fita voltando: chiado com tom que cai rápido
        n = int(0.7 * SR); t = np.arange(n) / SR
        f = 2400 * np.exp(-t * 3) + 300
        tom = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.12
        r = np.convolve(rng.standard_normal(n), np.ones(6) / 6, mode="same") * 0.25
        return (tom + r) * np.minimum(1, t / 0.03) * np.minimum(1, (0.7 - t) / 0.15)
    if nome == "brilho":
        n = int(0.9 * SR); t = np.arange(n) / SR
        y = sum(np.sin(2 * np.pi * f * t) * np.exp(-((t - d) / 0.12) ** 2) for f, d in [(1568, 0.05), (2093, 0.15), (2637, 0.25), (3136, 0.35)])
        return y * 0.16
    if nome == "moeda":
        n = int(0.6 * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 2093 * t) + np.sin(2 * np.pi * 2637 * t) * (t > 0.08)) * env(n, 0.001, 0.15) * 0.25
    return np.zeros(10)


def eventos_sonoros(cenas):
    ev = []
    for ci, c in enumerate(cenas):
        if ci > 0:
            ev.append((c["t0"] - 0.45, "whoosh"))
        if c.get("transicao") == "volta":
            ev.append((c["t0"] - 0.3, "rebobina"))
        if c.get("transicao") == "clarao":
            ev.append((c["t0"] - 0.12, "brilho"))
        for o in c.get("objetos", []):
            for an in o.get("anim", []):
                if an.get("tipo") == "enche":
                    for k in range(8):
                        ev.append((an["t"] + k * an.get("dur", 2) / 8, "pop"))
        for o in c.get("objetos", []):
            e = o.get("entra")
            if e:
                if o.get("som"):
                    ev.append((e["t"], o["som"]))
                elif e["modo"] == "surge":
                    ev.append((e["t"], "moeda" if o["tipo"] == "moeda" else "pop"))
                elif e["modo"] == "cai":
                    ev.append((e["t"] + e.get("dur", 0.45) * 0.6, "baque"))
            s = o.get("sai")
            if s:
                ev.append((s["t"], "puff" if s["modo"] == "some" else "baque"))
        for a in c.get("atores", []):
            if isinstance(a.get("surge"), (int, float)):
                ev.append((a["surge"], "pop"))
            if isinstance(a.get("some"), (int, float)):
                ev.append((a["some"], "puff"))
            for x in a.get("acoes", [])[1:]:
                if x["pose"] in ("assustado",):
                    ev.append((x["t"], "baque"))
                if x["pose"] in ("comemora",):
                    ev.append((x["t"], "plim"))
    return ev


def musica(total, bpm=96):
    """Trilha leve gerada aqui (acordes suaves + arpejo), sem direitos de terceiros."""
    n = int(total * SR); t = np.arange(n) / SR
    y = np.zeros(n)
    bat = 60 / bpm
    prog = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]]  # Cmaj7 Am7 Fmaj7 G7
    comp = 4 * bat
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    for i in range(int(total / comp) + 1):
        ac = prog[i % 4]; ini = int(i * comp * SR); fim = min(n, int((i + 1) * comp * SR) + int(0.3 * SR))
        if ini >= n:
            break
        tt = np.arange(fim - ini) / SR
        e = np.minimum(1, tt / 0.6) * np.minimum(1, (comp + 0.3 - tt) / 0.5).clip(0, 1)
        for m in ac:
            y[ini:fim] += (np.sin(2 * np.pi * hz(m) * tt) + 0.25 * np.sin(2 * np.pi * hz(m) * 2 * tt)) * e * 0.06
        for k in range(8):  # arpejo em colcheias
            a0 = ini + int(k * bat / 2 * SR); a1 = min(n, a0 + int(0.5 * SR))
            if a0 >= n:
                break
            ta = np.arange(a1 - a0) / SR
            y[a0:a1] += np.sin(2 * np.pi * hz(ac[k % 4] + 12) * ta) * np.exp(-ta / 0.18) * 0.05
        b0 = ini; b1 = min(n, ini + int(comp * SR)); tb = np.arange(b1 - b0) / SR  # baixo
        y[b0:b1] += np.sin(2 * np.pi * hz(ac[0] - 24) * tb) * np.exp(-tb / 1.2) * 0.12
    return y


def musica_natal(total, bpm=124):
    """Trilha natalina de academia gerada aqui: batida de treino (bumbo, palmas, baixo) com sinos de trenó,
    celesta e melodia festiva própria, sem direitos de terceiros."""
    n = int(total * SR); y = np.zeros(n); rng = np.random.default_rng(12)
    bat = 60 / bpm; comp = 4 * bat
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    prog = [[62, 66, 69], [59, 62, 66], [55, 59, 62], [57, 61, 64]]  # D Bm G A
    mel = [74, 74, 76, 78, 76, 74, 71, 74, 76, 76, 78, 81, 78, 76, 74, None,
           79, 78, 76, 74, 76, 78, 74, 71, 73, 74, 76, 78, 76, 73, 69, None]
    def put(i0, s):
        i1 = min(n, i0 + len(s))
        if 0 <= i0 < n:
            y[i0:i1] += s[: i1 - i0]
    tk = np.arange(int(0.25 * SR)) / SR
    kick = np.sin(2 * np.pi * (48 + 95 * np.exp(-tk / 0.03)) * tk) * np.exp(-tk / 0.09) * 0.5
    ts = np.arange(int(0.2 * SR)) / SR
    clap = rng.standard_normal(len(ts)) * np.exp(-ts / 0.05) * 0.15
    tj = np.arange(int(0.12 * SR)) / SR  # sino de trenó: ruído agudo + parciais metálicas
    jing = (np.diff(rng.standard_normal(len(tj) + 1)) * 0.5 + sum(np.sin(2 * np.pi * f * tj) for f in (5200, 6900, 8300)) * 0.3) * np.exp(-tj / 0.035) * 0.06
    def sino(m, d=0.9, a=0.09):  # celesta/glockenspiel
        tt = np.arange(int(d * SR)) / SR; f = hz(m)
        return (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt / 0.08)) * np.exp(-tt / 0.35) * a
    for i in range(int(total / comp) + 1):
        ini = int(i * comp * SR); ac = prog[i % 4]
        if ini >= n:
            break
        intro = i < 2  # dois compassos só com sinos e celesta, depois entra a batida
        for b in range(4):
            if not intro:
                put(ini + int(b * bat * SR), kick)
                if b in (1, 3):
                    put(ini + int(b * bat * SR), clap)
        for k in range(16):  # sinos em semicolcheias, acento nos tempos
            put(ini + int(k * bat / 4 * SR), jing * (1.4 if k % 4 == 0 else 0.7 if k % 2 == 0 else 0.45))
        if not intro:
            for k in range(8):  # baixo em colcheias
                tb = np.arange(int(bat / 2 * 0.85 * SR)) / SR; f = hz(ac[0] - 24 + (12 if k % 2 else 0))
                put(ini + int(k * bat / 2 * SR), np.tanh(2 * np.sin(2 * np.pi * f * tb)) * np.exp(-tb / 0.15) * 0.08)
        for k in (0, 3, 6):  # acordes curtos tipo órgão festivo
            tc = np.arange(int(bat * 0.45 * SR)) / SR
            put(ini + int(k * bat / 2 * SR), sum(np.sin(2 * np.pi * hz(m) * tc) + 0.3 * np.sin(2 * np.pi * hz(m) * 2 * tc) for m in ac) * np.exp(-tc / 0.2) * 0.035)
        for k in range(8):  # melodia em colcheias na celesta
            m = mel[(i % 4) * 8 + k]
            if m is not None:
                put(ini + int(k * bat / 2 * SR), sino(m))
    return y


def musica_animada(total, bpm=118):
    """Trilha animada gerada aqui (bateria, baixo em colcheias, acordes curtos e melodia), sem direitos de terceiros."""
    n = int(total * SR); t = np.arange(n) / SR
    y = np.zeros(n); rng = np.random.default_rng(7)
    bat = 60 / bpm; comp = 4 * bat
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    prog = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]  # C G Am F
    mel = [76, 74, 72, 74, 76, 79, 76, 72, 74, 72, 71, 72, 74, 76, 74, 72]
    def put(i0, s):
        i1 = min(n, i0 + len(s))
        if 0 <= i0 < n:
            y[i0:i1] += s[: i1 - i0]
    tk = np.arange(int(0.25 * SR)) / SR
    kick = np.sin(2 * np.pi * (50 + 90 * np.exp(-tk / 0.03)) * tk) * np.exp(-tk / 0.09) * 0.45
    ts = np.arange(int(0.2 * SR)) / SR
    clap = rng.standard_normal(len(ts)) * np.exp(-ts / 0.05) * 0.16
    th = np.arange(int(0.05 * SR)) / SR
    hat = np.diff(rng.standard_normal(len(th) + 1)) * np.exp(-th / 0.012) * 0.05
    for i in range(int(total / comp) + 1):
        ini = int(i * comp * SR); ac = prog[i % 4]
        if ini >= n:
            break
        for b in range(4):
            put(ini + int(b * bat * SR), kick)
            if b in (1, 3):
                put(ini + int(b * bat * SR), clap)
        for k in range(8):
            put(ini + int((k + 0.5) * bat / 2 * SR) - int(bat / 4 * SR) + int(bat / 4 * SR), hat * (1.3 if k % 2 else 0.8))
            tb = np.arange(int(bat / 2 * 0.9 * SR)) / SR  # baixo em colcheias, oitava alternada
            f = hz(ac[0] - 24 + (12 if k % 2 else 0))
            put(ini + int(k * bat / 2 * SR), np.tanh(2 * np.sin(2 * np.pi * f * tb)) * np.exp(-tb / 0.15) * 0.09)
        for k in (0, 3, 6):  # acordes curtos sincopados
            ta = np.arange(int(0.22 * SR)) / SR
            put(ini + int(k * bat / 2 * SR), sum(np.sign(np.sin(2 * np.pi * hz(m) * ta)) for m in ac) * np.exp(-ta / 0.07) * 0.018)
        if i >= 2:  # melodia entra depois de 2 compassos
            for k in range(4):
                m = mel[(i * 4 + k) % len(mel)]
                tm = np.arange(int(bat * 0.8 * SR)) / SR
                put(ini + int(k * bat * SR), (np.sin(2 * np.pi * hz(m) * tm) + 0.3 * np.sin(4 * np.pi * hz(m) * tm)) * np.exp(-tm / 0.25) * 0.05)
    return y


def grava_wav(arq, y):
    y = np.clip(y, -1, 1)
    st = np.stack([y, y], axis=1)
    with wave.open(str(arq), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())


# ------------------------------------------------------------------ projeto (página que o render.mjs desenha)
PADRAO_ESTILO = {  # legenda por estilo; o roteiro pode trocar qualquer valor em "legenda"
    "mundo": {"palavras": 1, "topo": 1010, "tamanho": 96, "cor_destaque": "#ff8a1f"},
}


def escrever_projeto(R, cenas, legs, proj, D):
    if (proj / "motor").exists():
        shutil.rmtree(proj / "motor")
    shutil.copytree(MOTOR, proj / "motor", ignore=shutil.ignore_patterns("render.mjs"))
    (proj / ".gitignore").write_text("*.mp4\n*.wav\nmotor/\n")
    W, H = R.get("largura", 1080), R.get("altura", 1920)
    L = {**PADRAO_ESTILO.get(R.get("estilo"), {}), **R.get("legenda", {})}
    dados = {"largura": W, "altura": H, "duracao": D, "marca": R.get("marca", {}), "cenas": cenas, "traducoes": R.get("traducoes") or None,
             **{k: R[k] for k in ("estilo", "borda", "max_plano", "ceu", "contorno", "bonecos", "qualidade", "vivo", "voo", "grama", "camera_estavel", "sem_desfoque", "natal", "medio", "camera_fixa", "voo_lento", "cor_academia", "luz", "exposicao", "liso", "material", "sombra_suave", "desfoque", "giro") if k in R}}
    cls_leg = "leg cl" if L.get("clean") else "leg br" if L.get("brilho") else "leg"
    # degradê da palavra em destaque (legenda com brilho); "degrade_destaque" no roteiro troca as 5 cores (ex.: marca Além de Mim)
    _dg = L.get("degrade_destaque") or ["#fff1c7", "#ffd45c", "#ffad2e", L.get("cor_destaque", "#ff8a1f"), "#ffb54a"]
    divs = "\n".join(f'      <div id="lg{i}" class="{cls_leg} clip" data-start="{s}" data-duration="{d}">{h}</div>' for i, (s, d, h) in enumerate(legs))
    js = "\n".join(f'      tl.fromTo("#lg{i}", {{ scale: 0.8, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.12, ease: "back.out(2)" }}, {s});' for i, (s, d, h) in enumerate(legs))
    # títulos (cartela grande no alto, com linha de apoio menor), como nos vídeos de curiosidade
    k = 0
    for c in cenas:
        for tt in c.get("titulo", []):
            d = max(0.3, tt["t1"] - tt["t0"])
            sub = f'<div class="sub">{tt["sub"]}</div>' if tt.get("sub") else ""
            cor = tt.get("cor", L.get("cor_titulo", "#ff8a1f"))
            divs += f'\n      <div id="tt{k}" class="tit{' titcl' if L.get('clean') else ' tit3d' if R.get('legenda', {}).get('brilho') else ''} clip" data-start="{tt["t0"]}" data-duration="{d:.3f}" style="top:{tt.get("topo", 250)}px"><div class="tx" style="color:{cor}; --c:{cor}" data-t="{tt["texto"].upper()}">{tt["texto"]}</div>{sub}</div>'
            if not tt.get("fixo"):  # "fixo": true = já inteiro no quadro (gancho visível no quadro 0, sem entrada)
                js += f'\n      tl.fromTo("#tt{k}", {{ scale: 0.6, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.22, ease: "back.out(2.2)" }}, {tt["t0"]});'
            k += 1
    # marcas (estilo "como se faz"): pílula branca com borda e bolinha, nome técnico amarelo inclinado, onomatopeia, linhas de velocidade
    k = 0
    for c in cenas:
        for mk in c.get("marcas", []):
            tp = mk.get("tipo", "pilula"); d = max(0.3, mk["t1"] - mk["t0"]); cor = mk.get("cor", "#e53935")
            x, y, rot = mk.get("x", W / 2), mk.get("y", 520), mk.get("rot", {"tecnico": -6, "onoma": -10}.get(tp, 0))
            if tp == "velocidade":
                divs += f'\n      <div id="mk{k}" class="vel clip" data-start="{mk["t0"]}" data-duration="{d:.3f}"></div>'
                js += f'\n      tl.fromTo("#mk{k}", {{ opacity: 0, scale: 1.25 }}, {{ opacity: 0.9, scale: 1, duration: 0.15 }}, {mk["t0"]}); tl.to("#mk{k}", {{ rotation: 4, duration: {d:.3f}, ease: "none" }}, {mk["t0"]}); tl.to("#mk{k}", {{ opacity: 0, duration: 0.2 }}, {mk["t1"] - 0.2:.3f});'
            else:
                corpo = f'<span class="pt" style="background:{cor}"></span>{mk["texto"]}' if tp == "pilula" else mk["texto"]
                estilo = f"left:{x}px; top:{y}px; --r:{rot}deg;" + (f" border-color:{cor};" if tp == "pilula" else "")
                divs += f'\n      <div id="mk{k}" class="mk {tp} clip" data-start="{mk["t0"]}" data-duration="{d:.3f}" style="{estilo}"><div class="in">{corpo}</div></div>'
                ent = {"onoma": '{ scale: 0.2, opacity: 0, rotation: -25 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.18, ease: "back.out(3)" }',
                       "tecnico": '{ scale: 0.5, opacity: 0, y: 30 }, { scale: 1, opacity: 1, y: 0, duration: 0.2, ease: "back.out(2.4)" }'}.get(tp, '{ scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.16, ease: "back.out(2.6)" }')
                js += f'\n      tl.fromTo("#mk{k} .in", {ent}, {mk["t0"]}); tl.to("#mk{k} .in", {{ scale: 0.6, opacity: 0, duration: 0.14 }}, {mk["t1"] - 0.14:.3f});'
            k += 1
    # transições com sentido: ◀◀ (volta no tempo), clarão (algo muda de nome), ▶▶ (o tempo passa)
    for ci, c in enumerate(cenas):
        tr = c.get("transicao")
        if tr == "volta":
            a = round(c["t0"] - 0.3, 3)
            divs += f'\n      <div id="rw{ci}" class="rew clip" data-start="{a}" data-duration="0.85"><div class="ic">◀◀</div></div>'
            js += f'\n      tl.fromTo("#rw{ci}", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.12 }}, {a}); tl.to("#rw{ci}", {{ opacity: 0, duration: 0.25 }}, {a + 0.6});'
            js += f'\n      tl.fromTo("#rw{ci} ", {{ backgroundPositionY: "0px" }}, {{ backgroundPositionY: "-240px", duration: 0.85, ease: "none" }}, {a});'
        elif tr == "clarao":
            a = round(c["t0"] - 0.12, 3)
            divs += f'\n      <div id="fl{ci}" class="flash clip" data-start="{a}" data-duration="0.6"></div>'
            js += f'\n      tl.fromTo("#fl{ci}", {{ opacity: 0 }}, {{ opacity: 0.95, duration: 0.12 }}, {a}); tl.to("#fl{ci}", {{ opacity: 0, duration: 0.45 }}, {a + 0.13});'
        av = c.get("avanca")
        if av:
            d = max(0.3, av["t1"] - av["t0"])
            divs += f'\n      <div id="ff{ci}" class="ff clip" data-start="{av["t0"]}" data-duration="{d:.3f}">▶▶</div>'
            js += f'\n      tl.fromTo("#ff{ci}", {{ scale: 0.4, opacity: 0 }}, {{ scale: 1, opacity: 1, duration: 0.18, ease: "back.out(2)" }}, {av["t0"]});'
    html = f"""<!doctype html>
<html lang="{R.get('idioma', 'pt-BR')}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <script src="motor/lib/gsap.min.js"></script>
    <style>
      @font-face {{ font-family: "Poppins"; font-weight: 700; src: url("motor/lib/fontes/Poppins-Bold.ttf"); }}
      @font-face {{ font-family: "Poppins"; font-weight: 800; src: url("motor/lib/fontes/Poppins-ExtraBold.ttf"); }}
      @font-face {{ font-family: "Poppins"; font-weight: 900; src: url("motor/lib/fontes/Poppins-Black.ttf"); }}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: {W}px; height: {H}px; overflow: hidden; background: #cfe3f2; }}
      #root {{ position: relative; width: {W}px; height: {H}px; overflow: hidden; }}
      #cena {{ position: absolute; left: 0; top: 0; width: {W}px; height: {H}px; }}
      .clip {{ visibility: hidden; }}
      .leg {{ position: absolute; left: 0; width: {W}px; top: {L.get('topo', 1330)}px; text-align: center; font-family: "Poppins", sans-serif;
        font-weight: 800; font-size: {L.get('tamanho', 74)}px; color: #fff; letter-spacing: -.005em; word-spacing: .28em;
        -webkit-text-stroke: {L.get('contorno', 10)}px #10131a; paint-order: stroke fill; text-shadow: 0 6px 0 rgba(0,0,0,.3); }}
      .leg b {{ color: {L.get('cor_destaque', '#ffd23f')}; font-weight: 800; }}
      @font-face {{ font-family: "Fredoka"; font-weight: 600; src: url("motor/lib/fontes/Fredoka-SemiBold.woff2"); }}
      @font-face {{ font-family: "Fredoka"; font-weight: 700; src: url("motor/lib/fontes/Fredoka-Bold.woff2"); }}
      @font-face {{ font-family: "Nunito"; font-weight: 800; src: url("motor/lib/fontes/Nunito-ExtraBold.woff2"); }}
      @font-face {{ font-family: "Nunito"; font-weight: 900; src: url("motor/lib/fontes/Nunito-Black.woff2"); }}
      .leg.br {{ font-family: "{L.get('fonte', 'Fredoka')}", "Poppins", sans-serif; font-weight: {L.get('peso', 700)}; letter-spacing: .01em; word-spacing: .2em;
        -webkit-text-stroke: {L.get('contorno', 12)}px #10131a; color: #10131a;
        text-shadow: 0 7px 0 #10131a, 0 16px 22px rgba(0,0,0,.45); }}
      .leg.br .w {{ position: relative; display: inline-block; }}
      .leg.br .w::after {{ content: attr(data-t); position: absolute; left: 0; top: 0; -webkit-text-stroke: 0; text-shadow: none;
        background: linear-gradient(180deg, #ffffff 0%, #ffffff 40%, #f3f8ff 55%, #e2ecfa 70%, #ffffff 100%);
        -webkit-background-clip: text; background-clip: text; color: transparent; }}
      .leg.br .w.d::after {{ background: linear-gradient(180deg, {_dg[0]} 0%, {_dg[1]} 30%, {_dg[2]} 52%, {_dg[3]} 78%, {_dg[4]} 100%);
        -webkit-background-clip: text; background-clip: text; }}
      @font-face {{ font-family: "Montserrat"; font-weight: 800; src: url("motor/lib/fontes/Montserrat-ExtraBold.woff2"); }}
      @font-face {{ font-family: "Baloo 2"; font-weight: 800; src: url("motor/lib/fontes/Baloo2-ExtraBold.woff2"); }}
      .leg.cl {{ font-family: "{L.get('fonte', 'Montserrat')}", "Poppins", sans-serif; font-weight: 800; font-size: {L.get('tamanho', 66)}px; color: #fff;
        -webkit-text-stroke: 0; letter-spacing: -.01em; word-spacing: .12em; line-height: 1.35; padding: 0 70px;
        text-shadow: none; }}
      .leg.cl .cx {{ color: #fff; line-height: 1.5; -webkit-text-stroke: 7px {L.get('cor_contorno', '#17324d')}; paint-order: stroke fill;
        text-shadow: 0 5px 0 {L.get('cor_contorno', '#17324d')}, 0 10px 24px rgba(10,20,40,.35); }}
      .leg.cl .cx .d {{ -webkit-text-stroke: 0; text-shadow: 0 5px 0 {L.get('cor_contorno', '#17324d')}; }}
      .leg.cl .d {{ background: {L.get('cor_destaque', '#ff4f9a')}; color: {L.get('cor_texto_destaque', '#fff')}; padding: 0 .22em .04em; border-radius: .3em; text-shadow: none; -webkit-box-decoration-break: clone; box-decoration-break: clone; }}
      {('.leg.cl .d, .leg.cl .cx .d { background: none; padding: 0; color: ' + L.get('cor_destaque', '#ffd21f') + '; -webkit-text-stroke: 7px ' + L.get('cor_contorno', '#17324d') + '; paint-order: stroke fill; text-shadow: 0 5px 0 ' + L.get('cor_contorno', '#17324d') + '; }') if L.get('destaque_texto') else ''}
      .tit.titcl .tx {{ font-family: "Montserrat", "Poppins", sans-serif; font-weight: 800; font-size: 70px; text-transform: none; letter-spacing: -.02em;
        -webkit-text-stroke: 0; color: #fff !important; text-shadow: 0 2px 4px rgba(0,0,0,.3), 0 8px 28px rgba(0,0,0,.35); }}
      .tit.titcl .sub {{ font-family: "Montserrat", "Poppins", sans-serif; font-weight: 800; font-size: 38px; -webkit-text-stroke: 0; display: inline-block; margin-top: 16px;
        background: rgba(255,255,255,.92); color: #2a1a20; padding: 6px 22px 8px; border-radius: 40px; }}
      .tit {{ position: absolute; left: 40px; width: {W - 80}px; text-align: center; font-family: "Poppins", sans-serif; transform-origin: 50% 50%; }}
      .tit .tx {{ font-weight: 900; font-size: 84px; line-height: 1.02; letter-spacing: -.01em; text-transform: uppercase;
        -webkit-text-stroke: 9px #2a1608; paint-order: stroke fill; text-shadow: 0 6px 0 rgba(0,0,0,.25); }}
      .tit3d .tx {{ position: relative; text-shadow: 0 2px 0 #2a1608, 0 4px 0 #2a1608, 0 6px 0 #2a1608, 0 8px 0 #2a1608, 0 10px 0 #2a1608, 0 18px 22px rgba(0,0,0,.45); }}
      .tit3d .tx::after {{ content: attr(data-t); position: absolute; left: 0; top: 0; width: 100%; -webkit-text-stroke: 0; text-shadow: none;
        background: linear-gradient(180deg, color-mix(in srgb, var(--c) 35%, white) 0%, color-mix(in srgb, var(--c) 70%, white) 32%, color-mix(in srgb, var(--c) 88%, white) 55%, var(--c) 100%);
        filter: saturate(1.35) brightness(1.08);
        -webkit-background-clip: text; background-clip: text; color: transparent; }}
      .tit .sub {{ margin-top: 10px; font-weight: 800; font-size: 46px; color: #fff; -webkit-text-stroke: 7px #10131a; paint-order: stroke fill; }}
      .rew {{ position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgba(255,255,255,.0) 0 34px, rgba(255,255,255,.55) 34px 40px); }}
      .rew .ic {{ position: absolute; left: 0; width: {W}px; top: {H // 2 - 110}px; text-align: center; font-size: 150px; color: #fff; letter-spacing: -.12em;
        text-shadow: 0 0 18px rgba(0,0,0,.35); font-family: "DejaVu Sans", sans-serif; }}
      .flash {{ position: absolute; inset: 0; background: #fff; z-index: 2; }}
      .mk {{ position: absolute; transform: translate(-50%, -50%) rotate(var(--r)); z-index: 6; white-space: nowrap; }}
      .mk .in {{ transform-origin: 50% 50%; }}
      .mk.pilula .in {{ display: inline-flex; align-items: center; gap: 14px; background: #fff; border: 6px solid; border-color: inherit; border-radius: 60px; padding: 10px 30px 10px 22px;
        font-family: "Montserrat", "Poppins", sans-serif; font-weight: 800; font-size: 40px; color: #121212; text-transform: uppercase; box-shadow: 0 6px 18px rgba(0,0,0,.28); }}
      .mk.pilula {{ border: 0 solid; }}
      .mk.pilula .pt {{ width: 22px; height: 22px; border-radius: 50%; display: inline-block; }}
      .mk.tecnico .in {{ font-family: "Montserrat", "Poppins", sans-serif; font-weight: 800; font-style: italic; font-size: 62px; color: #ffd21f; text-transform: uppercase;
        -webkit-text-stroke: 9px #1d1405; paint-order: stroke fill; letter-spacing: .01em; }}
      .mk.onoma .in {{ font-family: "Baloo 2", "Poppins", sans-serif; font-weight: 800; font-size: 120px; color: #ffcf1f; text-transform: uppercase;
        -webkit-text-stroke: 12px #2a1300; paint-order: stroke fill; text-shadow: 0 10px 0 #ff7a00; }}
      .vel {{ position: absolute; inset: -20%; z-index: 4; pointer-events: none; transform-origin: 50% 50%;
        background: repeating-conic-gradient(from 0deg at 50% 50%, rgba(255,255,255,.95) 0deg 1.2deg, transparent 1.2deg 9deg);
        -webkit-mask: radial-gradient(circle at 50% 50%, transparent 0 34%, #000 58%); mask: radial-gradient(circle at 50% 50%, transparent 0 34%, #000 58%); }}
      .leg, .tit {{ z-index: 5; }} /* clarão nunca apaga título nem legenda */
      .ff {{ position: absolute; right: 70px; top: {int(H * 0.43)}px; font-size: 96px; color: #ffd21f; letter-spacing: -.14em; font-family: "DejaVu Sans", sans-serif;
        -webkit-text-stroke: 5px #2a1608; paint-order: stroke fill; transform-origin: 50% 50%; }}
    </style>
  </head>
  <body>
    <div id="root">
      <canvas id="cena" width="{W}" height="{H}"></canvas>
{divs}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      const tl = gsap.timeline({{ paused: true }});
{js}
      window.__timelines["main"] = tl;
      const clips = [...document.querySelectorAll(".clip")].map((e) => [e, +e.dataset.start, +e.dataset.start + +e.dataset.duration]);
      // avança tudo para o tempo t (o renderizador chama isto em cada quadro)
      window.__seek = (t) => {{
        for (const [e, a, b] of clips) e.style.visibility = t >= a && t < b ? "visible" : "hidden";
        tl.seek(t, false);
        window.dispatchEvent(new CustomEvent("hf-seek", {{ detail: {{ time: t }} }}));
      }};
    </script>
    <script>window.__ROTEIRO = {json.dumps(dados, ensure_ascii=False)};</script>
    <script type="module">
      try {{ await Promise.all([document.fonts.load('900 100px Poppins'), document.fonts.load('800 100px Poppins'), document.fonts.load('700 100px Poppins')]); }} catch (e) {{}}
      await import("./motor/runtime.js");
      window.__seek(0);
      // API determinística: tudo depende só do tempo t (segundos)
      window.DURATION = window.__ROTEIRO.duracao;
      window.renderFrame = (t) => window.__seek(Math.min(Math.max(+t || 0, 0), window.DURATION));
      window.__pronto = true;
      // ?assistir: toca no navegador com o som (sirva a pasta com: python3 -m http.server)
      if (new URLSearchParams(location.search).has("assistir")) {{
        const som = new Audio("./assets/som.m4a"); let t0 = null;
        document.body.addEventListener("click", () => {{ som.currentTime = 0; som.play().catch(() => {{}}); t0 = performance.now(); }}, {{ once: true }});
        (function laco() {{ if (t0 !== null) window.renderFrame(((performance.now() - t0) / 1000) % window.DURATION); requestAnimationFrame(laco); }})();
      }}
    </script>
  </body>
</html>
"""
    (proj / "index.html").write_text(html)


def final_marca(R, base, proj):
    F = R.get("final")
    if not F:
        return None
    card = proj / "assets" / "final.mp4"
    if F.get("imagem"):  # cartela fixa (logo + chamada) com aproximação lenta
        W, H, seg = R.get("largura", 1080), R.get("altura", 1920), F.get("segura", 2.6)
        n = int(seg * 30)
        sh(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-i", str((base / F["imagem"]).resolve()), "-vf",
            (f"scale={W * 2}:{H * 2},zoompan=z='1+0.04*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s={W}x{H}:fps=30,format=yuv420p" if F.get("zoom") else f"scale={W}:{H},fps=30,format=yuv420p"),  # parada por padrão: o zoompan treme
            "-frames:v", str(n), "-c:v", "libx264", "-crf", "17", str(card)])
        return card
    src = (base / F["video"]).resolve()
    filtro = (f"[0:v]trim={F.get('inicio', 0)}:{F.get('fim', 999)},setpts=PTS-STARTPTS,scale={R.get('largura', 1080)}:{R.get('altura', 1920)},fps=30[c];"
              f"[c]split[a][b];[a]trim=0:{F.get('lento', 0.6)},setpts=2*(PTS-STARTPTS)[a2];[b]trim=start={F.get('lento', 0.6)},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={F.get('segura', 1.4)}[b2];[a2][b2]concat=n=2:v=1:a=0[v]")
    sh(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-filter_complex", filtro, "-map", "[v]", "-an", "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", str(card)])
    return card


def main():
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    base = Path(sys.argv[1]).resolve()
    args = sys.argv[2:]
    R = json.loads((base / "roteiro.json").read_text())
    proj = base / "projeto"; (proj / "assets").mkdir(parents=True, exist_ok=True)
    saida = base / "saida"; saida.mkdir(exist_ok=True)

    if R["narracao"].get("sem_voz"):  # vídeo sem narração: o tempo vem do ritmo de leitura da legenda
        toks, D_voz = tempos_leitura(R)
        narr = proj / "assets" / "narracao.wav"
        grava_wav(narr, np.zeros(int((D_voz + 0.5) * SR)))
    else:
        narr = preparar_narracao(R, base, proj)
        D_voz = dur(narr)
        pj = R["narracao"].get("palavras")  # tempos já prontos (voz_edge.py): dispensa o Whisper
        palavras = json.loads((base / pj).read_text()) if pj else transcrever(narr, proj, R.get("whisper", "small"))
        toks = alinhar(R, palavras, D_voz)
        narr, extra = respirar(R, toks, narr, proj)
        D_voz += extra
    cenas = resolver(R, toks, D_voz)
    D = round(cenas[-1]["t1"], 3)
    legs = legendas(toks, R)
    escrever_projeto(R, cenas, legs, proj, D)
    (proj / "linha_do_tempo.json").write_text(json.dumps({"cenas": [{"n": i + 1, "t0": c["t0"], "t1": c["t1"], "fala": c["fala"]} for i, c in enumerate(cenas)]}, ensure_ascii=False, indent=1))
    for i, c in enumerate(cenas):
        print(f"  cena {i + 1:2d}  {c['t0']:6.2f}–{c['t1']:6.2f}  {c['fala'][:60]}")

    if "--previa" in args:
        ts = args[args.index("--previa") + 1]
        lp = ["--largura-previa", args[args.index("--largura-previa") + 1]] if "--largura-previa" in args else []
        print(sh(RENDER + [str(proj), "--previa", ts, "--saida", str(saida / "previa.jpg")] + render_extra(R) + lp).strip())
        return
    if "--sem-render" in args:
        return

    # som
    card = final_marca(R, base, proj)
    total = D + (dur(card) - 0.6 if card else 0)
    fx = np.zeros(int((total + 1) * SR))
    for t, nome in eventos_sonoros(cenas):
        s = sfx(nome); i0 = int(max(0, t) * SR); i1 = min(len(fx), i0 + len(s)); fx[i0:i1] += s[: i1 - i0]
    grava_wav(proj / "assets" / "efeitos.wav", fx * R.get("volume_efeitos", 0.8))
    if R.get("musica", True):
        mu = {"animada": musica_animada, "natal": musica_natal}.get(R.get("musica_estilo"), musica)(total + 1)
        fade = np.ones_like(mu); nf = int(2.0 * SR); fade[-nf:] = np.linspace(1, 0, nf)
        grava_wav(proj / "assets" / "musica.wav", mu * fade)

    # render da animação (sem áudio)
    print("renderizando a animação…")
    # --so-audio: reaproveita a animação já renderizada e só refaz o som (ex.: baixar o volume dos efeitos)
    if not ("--so-audio" in args and (proj / "anim.mp4").exists()):
        subprocess.run(RENDER + [str(proj), "--saida", str(proj / "anim.mp4"), "--fps", "30"] + render_extra(R), check=True)

    video = proj / "anim.mp4"
    if card:
        sh(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-i", str(card), "-filter_complex",
            f"[0:v]fps=30,format=yuv420p[a];[1:v]fps=30,format=yuv420p[b];[a][b]xfade=transition=fade:duration=0.6:offset={D - 0.6:.3f}[v]",
            "-map", "[v]", "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", str(proj / "anim_final.mp4")])
        video = proj / "anim_final.mp4"
    ent = ["-i", str(video), "-i", str(narr), "-i", str(proj / "assets" / "efeitos.wav")]
    mix = "[1:a]volume=1.0[v];[2:a]volume=1.0[f];"
    n = 2
    if R.get("musica", True):
        ent += ["-i", str(proj / "assets" / "musica.wav")]
        mix += f"[3:a]loudnorm=I={R.get('musica_lufs', -30)}:TP=-6,volume=1.0[m];"
        n = 3
    rot = "[v][f]" + ("[m]" if n == 3 else "")
    mix += f"{rot}amix=inputs={n}:normalize=0:duration=longest,alimiter=limit=0.84:level=false[a]"
    final = saida / R.get("nome_saida", "video.mp4")
    sh(["ffmpeg", "-v", "error", "-y"] + ent + ["-filter_complex", mix, "-map", "0:v", "-map", "[a]", "-t", f"{total:.3f}",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(final)])
    sh(["ffmpeg", "-v", "error", "-y", "-i", str(final), "-vn", "-c:a", "copy", str(proj / "assets" / "som.m4a")])  # som para assistir o HTML no navegador
    print("pronto:", final, f"({total:.1f} s)")


if __name__ == "__main__":
    main()
