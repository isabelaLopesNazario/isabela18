"""Narração com voz neural grátis (Microsoft Edge, pt-BR) a partir do roteiro, já com o tempo de cada palavra.

    python3 voz_edge.py <pasta-com-roteiro.json> [--voz pt-BR-FranciscaNeural] [--ritmo -5%] [--tom +6Hz]

Gera <pasta>/narracao.mp3 e <pasta>/palavras.json e aponta o roteiro para eles ("narracao": {"arquivo", "palavras"}),
então o gerar.py não precisa do Whisper. Precisa de internet (speech.platform.bing.com).
"""
import asyncio, json, os, re, sys, argparse
from pathlib import Path
import certifi
if Path("/root/.ccr/ca-bundle.crt").exists():  # ambiente com proxy: usa o certificado dele
    certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import edge_tts

ap = argparse.ArgumentParser(); ap.add_argument("pasta"); ap.add_argument("--voz", default="pt-BR-FranciscaNeural"); ap.add_argument("--ritmo", default="-5%"); ap.add_argument("--tom", default="+0Hz")
a = ap.parse_args()
base = Path(a.pasta); R = json.loads((base / "roteiro.json").read_text())
texto = " ".join(re.sub(r"\*", "", c["fala"]).strip() for c in R["cenas"] if c.get("fala"))

async def main():
    com = edge_tts.Communicate(texto, a.voz, rate=a.ritmo, pitch=a.tom, boundary="WordBoundary", proxy=os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy"))
    pal = []
    with open(base / "narracao.mp3", "wb") as f:
        async for ch in com.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                s = ch["offset"] / 1e7; pal.append({"text": ch["text"], "start": round(s, 3), "end": round(s + ch["duration"] / 1e7, 3)})
    (base / "palavras.json").write_text(json.dumps(pal, ensure_ascii=False))
    print(f"{len(pal)} palavras, voz {a.voz}")
asyncio.run(main())
N = R.setdefault("narracao", {}); N.pop("sem_voz", None); N.update(arquivo="narracao.mp3", palavras="palavras.json")
for k in ("inicio", "fim"): N.pop(k, None)
(base / "roteiro.json").write_text(json.dumps(R, ensure_ascii=False, indent=1))
