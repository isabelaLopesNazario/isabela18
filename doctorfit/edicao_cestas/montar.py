# Vídeo "Maior aprendizado de 2026" + entrega dos presentes de Natal da equipe DoctorFit.
# 1) corta os trechos escolhidos (1080x1920, 30 fps), 2) junta, 3) legenda/nomes/títulos por cima (PNG do legendas.cjs).
import json, os, subprocess, re

B = 'bruto/20261223_{}.mp4'
T = 'trabalho/20261223_{}.json'
os.makedirs('trechos', exist_ok=True)

# (vídeo, início, fim, nome, papel, volume)  nome=None: não mostra etiqueta
TRECHOS = [
    ('142434', 7.35, 9.95, 'PAMELA', 'ALUNA', 1),
    ('142434', 10.35, 14.95, None, None, 1),
    ('100423', 5.85, 9.95, 'SILVANA', 'ALUNA', 1),
    ('102248', 11.0, 16.6, 'LAURA', 'ALUNA', 1),
    ('104858', 7.0, 13.25, 'LENINHA', 'ALUNA', 1),
    ('104643', 5.45, 9.6, 'CÁTIA', 'ALUNA', 1),
    ('104633', 2.95, 5.4, None, None, 1),
    ('142104', 12.15, 14.15, 'ADRI', 'ALUNA', 1),
    ('142104', 19.0, 24.98, None, None, 1),
    ('142602', 0.3, 3.6, None, None, 0.35),          # passagem: prof. andando na academia (título por cima)
    ('164534', 11.2, 21.95, None, None, 1),
    ('164712', 15.65, 20.25, 'RENAN', 'PROFESSOR', 1),
    ('164956', 1.6, 8.45, 'LUISA', 'EQUIPE DOCTORFIT', 1),
    ('164956', 78.8, 81.15, None, None, 1),
    ('105041', 22.3, 24.5, None, None, 1),
    ('105041', 31.8, 37.95, None, None, 1),
    ('165413', 40.3, 42.0, 'EDU', 'PROFESSOR', 1),
    ('165413', 91.45, 96.1, None, None, 1),
    ('164956', 92.75, 94.9, None, None, 1),
]
PASSAGEM = 9          # índice do trecho com o título "e quem faz isso acontecer"
FIM = 3.6             # duração da tela final (logo)

TROCA = {'Docto?': 'Doctor?', 'my': 'meu', 'aonde': 'onde'}
TIRAR = {('100423', 7.17)}   # muletas que não entram na legenda ("eu seja mais forte" -> "seja mais forte")

def palavras(n, a, b):
    out = []
    for s in json.load(open(T.format(n))):
        for w in s['w']:
            if w['e'] > a + 0.15 and w['s'] < b - 0.1 and (n, w['s']) not in TIRAR:
                t = TROCA.get(w['w'], w['w'])
                # "Dr. Fit" / "Doctor Fit" -> "DoctorFit"
                if re.match(r'Fit\b', t) and out and out[-1]['w'] in ('Dr.', 'Doctor'):
                    out[-1]['w'] = 'Doctor' + t; out[-1]['e'] = w['e'] - a; continue
                out.append(dict(w=t, s=max(w['s'] - a, 0), e=w['e'] - a))
    if out: out[0]['w'] = out[0]['w'][0].upper() + out[0]['w'][1:]
    return out

def grupos(ws):
    G, cur = [], []
    for i, w in enumerate(ws):
        cur.append(w)
        txt = ' '.join(x['w'] for x in cur)
        prox = ws[i + 1] if i + 1 < len(ws) else None
        fim = (re.search(r'[.,!?:]$', w['w']) and len(cur) >= 2) or len(txt) >= 27 or prox is None \
              or (prox and prox['s'] - w['e'] > 0.45)
        if prox and len(txt + ' ' + prox['w']) > 33: fim = True
        if fim:
            G.append([txt, cur[0]['s'], cur[-1]['e']]); cur = []
    return G

def run(a): subprocess.run(a, check=True)

# 1) trechos
durs, legs, nomes = [], [], []
t = 0.0
for i, (n, a, b, nome, papel, vol) in enumerate(TRECHOS):
    d = round(b - a, 3); out = f'trechos/t{i:02d}.mp4'
    run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', str(d), '-i', B.format(n),
         '-vf', 'setpts=PTS-STARTPTS,fps=30:round=near,scale=1080:1920:flags=lanczos,setsar=1,format=yuv420p',
         '-af', f'aresample=48000,volume={vol},afade=t=in:d=0.06,afade=t=out:st={d - 0.08:.3f}:d=0.08',
         '-ac', '2', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-g', '30',
         '-c:a', 'aac', '-b:a', '192k', out])
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out],
                             capture_output=True, text=True).stdout)
    if i != PASSAGEM:
        for g, s, e in grupos(palavras(n, a, b)):
            legs.append([g, round(t + max(s, 0), 2), round(t + min(e + 0.25, d), 2)])
    if nome: nomes.append([nome, papel, round(t + 0.1, 2), round(t + min(d, 3.0), 2)])
    durs.append(d); t += d

# tela final
run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-framerate', '30', '-t', str(FIM), '-i', 'assets/fim.png',
     '-f', 'lavfi', '-t', str(FIM), '-i', 'anullsrc=r=48000:cl=stereo',
     '-vf', 'fade=in:st=0:d=0.8,format=yuv420p', '-c:v', 'libx264', '-crf', '15', '-g', '30',
     '-c:a', 'aac', '-b:a', '192k', '-shortest', 'trechos/zfim.mp4'])

# 2) juntar
with open('trechos/lista.txt', 'w') as f:
    for i in range(len(TRECHOS)): f.write(f"file 't{i:02d}.mp4'\n")
    f.write("file 'zfim.mp4'\n")
run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'trechos/lista.txt', '-c', 'copy', 'trechos/base.mp4'])

for k in range(len(legs) - 1):              # uma frase só some quando a próxima entra (sem sobrepor)
    legs[k][2] = min(legs[k][2], legs[k + 1][1])
ini_pass = sum(durs[:PASSAGEM])
json.dump(dict(legendas=legs, nomes=nomes,
               titulos=[['gancho', 0.0, durs[0] + durs[1] - 0.2], ['passagem', ini_pass, ini_pass + durs[PASSAGEM]]]),
          open('trabalho/sobreposicoes.json', 'w'), ensure_ascii=False, indent=0)
print('duração total', round(t + FIM, 1))
for l in legs: print(l)
