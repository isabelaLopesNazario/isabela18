# Transcreve cada vídeo de bruto/ (um de cada vez) e salva trabalho/<nome>.json com as palavras e o tempo
import glob, json, os, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('medium', device='cpu', compute_type='int8')
for f in sorted(glob.glob('bruto/*.mp4')):
    n = os.path.basename(f)[:-4]; out = f'trabalho/{n}.json'
    if os.path.exists(out): continue
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    a = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    seg, _ = m.transcribe(a, language='pt', word_timestamps=True, vad_filter=True)
    S = [dict(s=round(s.start, 2), e=round(s.end, 2), t=s.text.strip(),
              w=[dict(w=w.word.strip(), s=round(w.start, 2), e=round(w.end, 2)) for w in s.words]) for s in seg]
    json.dump(S, open(out, 'w'), ensure_ascii=False, indent=0)
    print(n, ' | '.join(f"[{x['s']}] {x['t']}" for x in S), flush=True)
