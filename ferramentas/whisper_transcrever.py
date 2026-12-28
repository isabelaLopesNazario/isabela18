#!/usr/bin/env python3
"""Transcrição com o OpenAI Whisper oficial (github.com/openai/whisper).
Uso: python3 ferramentas/whisper_transcrever.py VIDEO_OU_AUDIO [--modelo turbo] [--saida pasta]
Gera na pasta de saída: <nome>.json (segmentos + palavras com tempo e confiança),
<nome>.srt, <nome>.txt (texto com [mm:ss]) e <nome>_pausas.json (silêncios > 0,7 s entre palavras)."""
import argparse, json, os, subprocess, time
import numpy as np, whisper

ap = argparse.ArgumentParser()
ap.add_argument('arquivo'); ap.add_argument('--modelo', default='turbo'); ap.add_argument('--saida', default=None)
ap.add_argument('--prompt', default='Entrevista da DoctorFit, academia em Palhoça. DoctorFit, treino, musculação, aula experimental.')
a = ap.parse_args()
saida = a.saida or os.path.dirname(os.path.abspath(a.arquivo)); os.makedirs(saida, exist_ok=True)
nome = os.path.splitext(os.path.basename(a.arquivo))[0]

# áudio 16 kHz mono via ffmpeg (mesmo formato que o Whisper usa por dentro)
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.arquivo, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'],
                     capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768

t0 = time.time(); m = whisper.load_model(a.modelo, device='cpu')
r = m.transcribe(audio, language='pt', word_timestamps=True, fp16=False, initial_prompt=a.prompt,
                 condition_on_previous_text=False, temperature=(0.0, 0.2, 0.4))
seg = [dict(i=s['id'], ini=round(s['start'], 2), fim=round(s['end'], 2), texto=s['text'].strip(),
            sem_fala=round(s['no_speech_prob'], 3), conf=round(s['avg_logprob'], 3),
            palavras=[dict(w=w['word'].strip(), s=round(w['start'], 2), e=round(w['end'], 2), p=round(w['probability'], 3))
                      for w in s.get('words', [])]) for s in r['segments']]
json.dump(dict(arquivo=a.arquivo, modelo=a.modelo, ferramenta='openai-whisper ' + whisper.__version__,
               duracao=round(len(audio) / 16000, 2), segmentos=seg), open(f'{saida}/{nome}.json', 'w'), ensure_ascii=False, indent=1)
fmt = lambda t: f'{int(t//3600):02d}:{int(t%3600//60):02d}:{int(t%60):02d},{int(round(t%1*1000)):03d}'
with open(f'{saida}/{nome}.srt', 'w') as f:
    for k, s in enumerate(seg, 1): f.write(f"{k}\n{fmt(s['ini'])} --> {fmt(s['fim'])}\n{s['texto']}\n\n")
with open(f'{saida}/{nome}.txt', 'w') as f:
    for s in seg: f.write(f"[{int(s['ini']//60):02d}:{s['ini']%60:05.2f} – {int(s['fim']//60):02d}:{s['fim']%60:05.2f}] {s['texto']}\n")
ws = [w for s in seg for w in s['palavras']]
pausas = [dict(ini=ws[i]['e'], fim=ws[i+1]['s'], dur=round(ws[i+1]['s'] - ws[i]['e'], 2), antes=ws[i]['w'], depois=ws[i+1]['w'])
          for i in range(len(ws) - 1) if ws[i+1]['s'] - ws[i]['e'] > 0.7]
json.dump(pausas, open(f'{saida}/{nome}_pausas.json', 'w'), ensure_ascii=False, indent=1)
duvidas = [w for w in ws if w['p'] < 0.5]
print(f"ok: {len(seg)} segmentos, {len(ws)} palavras, {len(pausas)} pausas longas, {len(duvidas)} palavras com baixa confiança, {time.time()-t0:.0f}s")
