"""Transcreve cada trecho montado separado (o Whisper erra o tempo em arquivo longo) e salva as palavras no tempo
do vídeo final em assets/palavras.json, para a legenda entrar no tempo certo."""
import json, subprocess
from pathlib import Path
T = json.load(open("assets/tempos.json")); out = []
for i, inf in enumerate(T["info"]):
    if inf["n"] == 5495: continue
    d = Path(f"assets/trechos/w{i}"); d.mkdir(exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"assets/trechos/t{i}.mkv", "-vn", "-ac", "1", "-ar", "16000", str(d / "a.wav")], check=True)
    subprocess.run(["node", "/root/.claude/skills/hyperframes/scripts/plugin-cli.mjs", "transcribe", "a.wav", "--engine", "whisper",
                    "--model", "medium", "--language", "pt", "--json"], cwd=d, capture_output=True)
    w = json.load(open(d / "transcript.json")); w = w["words"] if isinstance(w, dict) else w
    for x in w:
        out.append({"t": round(T["inicios"][i] + x["start"], 2), "f": round(T["inicios"][i] + x["end"], 2), "txt": x["text"], "seg": i})
    print(i, " ".join(x["text"] for x in w))
json.dump(out, open("assets/palavras.json", "w"), ensure_ascii=False, indent=0)
