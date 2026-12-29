# Aplica as correções do revisor nos cortes do VibeClipper: novos inícios/fins (sem ar morto no gancho),
# tempos das palavras do Whisper OFICIAL (mais precisos que o faster-whisper neste áudio) e grafias.
import json, re, subprocess
import numpy as np
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'bruto/entrevista.mp4', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'],
                     capture_output=True, check=True).stdout
A = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
RMS = np.sqrt(np.convolve(A ** 2, np.ones(320) / 320, 'same'))[::320]          # energia a cada 20 ms
LIM = 0.25 * np.median(RMS[RMS > np.percentile(RMS, 40)])
def inicio_real(s, e):
    # o Whisper às vezes começa a palavra por cima de um silêncio: se a palavra começa em silêncio,
    # anda para a frente até a voz aparecer (nunca passa do meio da palavra)
    k = int(s / 0.02); fim = int((s + (e - s) / 2) / 0.02)
    if RMS[k:k + 5].mean() >= LIM: return s
    while k < fim and RMS[k] < LIM: k += 1
    return round(k * 0.02, 2)

W = [w for s in json.load(open('trabalho/whisper_oficial/entrevista.json'))['segmentos'] for w in s['palavras']]
C = json.load(open('vibe/cortes.json'))
AJ = {1: dict(ini=164.98, fim=193.84, inicio_voz=165.08),
      2: dict(ini=44.30, fim=71.70, inicio_voz=44.34),
      3: dict(ini=131.60, fim=150.90, inicio_voz=131.68),
      4: dict(ini=283.80, fim=298.90, inicio_voz=283.90)}
TROCA = {'doutora': 'Doctor', 'doctor': 'Doctor', 'Dota,': 'Doctor,'}
for c in C['cortes']:
    a = AJ[c['n']]; ini, fim = a['ini'], a['fim']
    ws = [dict(w) for w in W if w['e'] > ini + 0.1 and w['e'] <= fim + 0.05]
    ws[0]['s'] = a['inicio_voz']
    for w in ws:
        w['w'] = TROCA.get(w['w'], w['w'])
        w['s'] = inicio_real(w['s'], w['e'])
    out = []
    for w in ws:                                                       # junta "50" + "-50," e "50" + "%"
        if out and (w['w'] == '%' or w['w'].startswith('-')) and re.fullmatch(r'\d+', out[-1]['p']):
            out[-1]['p'] += w['w']; out[-1]['fim'] = round(w['e'] - ini, 3); continue
        out.append(dict(p=w['w'], ini=round(max(w['s'] - ini, 0), 3), fim=round(w['e'] - ini, 3)))
    # inícios medidos no envelope de áudio pelo revisor (onde o Whisper esticou a palavra por cima da pausa)
    MED = {1: {'acompanhamento': 21.06}, 2: {'evolução': 3.94, 'três': 19.05}, 3: {'comprometimento': 9.94, 'de': 11.9},
           4: {'Mas': 4.9}}
    for x in out:
        if x['p'] in MED[c['n']]: x['ini'] = MED[c['n']][x['p']]
    for k in range(1, len(out)):
        out[k - 1]['fim'] = min(out[k - 1]['fim'], out[k]['ini'])
    for k in range(len(out)):                                        # fim de frase vira ponto (a legenda separa as frases)
        nx = out[k + 1]['p'] if k + 1 < len(out) else None
        if (nx is None or (nx[0].isupper() and nx not in ('Doctor', 'Doctor,', 'Catarina?'))) and not re.search(r'[.,!?]$', out[k]['p']):
            out[k]['p'] += '.'
        if nx is None: out[k]['p'] = re.sub(r',$', '.', out[k]['p'])
    c.update(ini=ini, fim=fim, dur=round(fim - ini, 3), palavras=out, correcoes=[])
    c['hook'] = ' '.join(x['p'] for x in out[:14]); c['conclusao'] = ' '.join(x['p'] for x in out[-12:])
    print(c['n'], c['dur'], '|', ' '.join(x['p'] for x in out))
json.dump(C, open('vibe/cortes.json', 'w'), ensure_ascii=False, indent=1)
