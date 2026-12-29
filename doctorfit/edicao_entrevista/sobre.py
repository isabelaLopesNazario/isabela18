# Passo 3: monta trabalho/sobre.json (legenda palavra a palavra, nomes, capítulos, títulos, CTA) na linha do tempo
# FINAL (trabalho/linha_tempo.json, já com as dissolvências) e gera os PNGs em sobre/ com assets/sobrepor.cjs.
# Depois apaga, nos PNGs de topo, qualquer pixel abaixo de y=LIM (nada encosta na cabeça).
import json, os, re, subprocess
import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__)); os.chdir(AQUI)
L = json.load(open('trabalho/linha_tempo.json')); TR = L['trechos']; GR = L['grupos']; D = L['D']
T = json.load(open('trabalho/transcricao.json'))
W = [w for s in T['segmentos'] for w in s['palavras']]
norm = lambda s: re.sub(r'[^\wà-ú%]', '', s.lower())

def grafia(p):
    p = re.sub(r'^[Dd]octor', 'DoctorFit', p)
    return p

# palavras de cada trecho (só as que estão dentro do corte, conferidas com o texto do plano)
# o "com" de "um ano com essa minha meta batida" soa em ~170,46 (dentro do trecho 2 do gancho), fica na legenda
TEXTO = {'gancho_1': 'com essa minha meta batida,'}
pal = []
for t in TR:
    a, b = t['a'], t['b']
    ws = [w for w in W if min(w['fim'], b) - max(w['ini'], a) > 0.02 or a <= (w['ini'] + w['fim']) / 2 <= b]
    alvo = [norm(x) for x in TEXTO.get(t['id'], t['txt']).split() if norm(x)]
    while ws and norm(ws[0]['p']) != alvo[0]: ws.pop(0)
    while ws and norm(ws[-1]['p']) != alvo[-1]: ws.pop()
    assert [norm(w['p']) for w in ws] == alvo, (t['id'], [w['p'] for w in ws], alvo)
    for j, w in enumerate(ws):
        s_ = max(w['ini'], a) - a; e = min(w['fim'], b) - a
        pal.append(dict(p=w['p'], s=t['t0'] + s_, e=t['t0'] + e, g=t['assunto'], tr=t['id'], fal=t['falante'],
                        ultimo=j == len(ws) - 1))
# junta "50" + "%"
out = []
for w in pal:
    if w['p'].startswith('%') and out: out[-1]['p'] += w['p']; out[-1]['e'] = w['e']; out[-1]['ultimo'] = w['ultimo']; continue
    out.append(dict(w))
pal = out
for w in pal: w['p'] = grafia(w['p'])

CONT = {'trecho_12'}   # trecho que continua a frase do anterior ("Eu sei que | três vezes na semana")
# 1) frases: fim de frase, troca de assunto/falante, fim de trecho com pontuação, pausa > 0,45 s, vírgula com frase longa
frases, cur = [], []
for i, w in enumerate(pal):
    cur.append(w); prox = pal[i + 1] if i + 1 < len(pal) else None
    txt = ' '.join(x['p'] for x in cur)
    pont = re.search(r'[,.!?]$', w['p'])
    fim = prox is None or prox['g'] != w['g'] or prox['fal'] != w['fal'] or re.search(r'[.!?]$', w['p']) \
        or (w['ultimo'] and prox['tr'] not in CONT) or prox['s'] - w['e'] > 0.45 or (pont and len(txt) >= 14)
    if fim: frases.append(cur); cur = []
# 2) cada frase em grupos equilibrados de até 33 caracteres
def partes(ws):
    n = len(ws); L = lambda i, j: len(' '.join(x['p'] for x in ws[i:j]))
    tot = L(0, n); k = 1
    while True:
        alvo = tot / k; best = {0: (0, [])}
        for j in range(1, n + 1):
            op = [(best[i][0] + (L(i, j) - alvo) ** 2, best[i][1] + [(i, j)]) for i in range(j) if i in best and L(i, j) <= 33]
            if op: best[j] = min(op)
        if n in best and len(best[n][1]) <= k: return [ws[i:j] for i, j in best[n][1]]
        k += 1
legs = []; inicio = True
for fr in frases:
    for gs in partes(fr):
        ws = [w['p'] for w in gs]
        if inicio: ws[0] = ws[0][0].upper() + ws[0][1:]
        inicio = bool(re.search(r'[.!?]$', ws[-1])) or gs[-1] is fr[-1] and gs[-1]['ultimo'] and \
            (gs[-1] is pal[-1] or pal[pal.index(gs[-1]) + 1]['g'] != gs[-1]['g'])
        txt = re.sub(r'[,.]$', '', ' '.join(ws))
        assert len(txt) <= 33, txt
        legs.append([txt, round(gs[0]['s'] - 0.04, 3), round(gs[-1]['e'] + 0.25, 3), gs[0]['g']])
# não sobrepõe a seguinte; some antes da dissolvência do próximo assunto
fimg = {g['assunto']: g['ini'] + g['dur'] - D for g in GR}
for k, l in enumerate(legs):
    if k + 1 < len(legs): l[2] = min(l[2], legs[k + 1][1])
    l[2] = round(min(l[2], fimg[l[3]] + 0.1), 3)
legs = [l[:3] for l in legs]

def tr(id_): return next(t for t in TR if t['id'] == id_)
def tpal(trecho, palavra):  # tempo final do início da palavra
    return next(w['s'] for w in pal if w['tr'] == trecho and norm(w['p']).startswith(norm(palavra)))

nomes = [['PROF. RENAN', 'DoctorFit', round(tr('trecho_0')['t0'] + 0.15, 2), round(tr('trecho_1')['t0'] + 2.4, 2)],
         ['MARIA CATARINA', 'aluna', round(tr('trecho_2')['t0'] + 0.15, 2), round(tr('trecho_2')['t0'] + 3.0, 2)]]
caps = []
for k, g in enumerate([g for g in GR if g['assunto'] not in ('GANCHO', 'FIM')]):
    caps.append([k + 1, g['assunto'], round(g['ini'] + D, 2), round(g['ini'] + D + 1.9, 2)])  # entra depois da dissolvência
t12 = tpal('trecho_7', '12'); fim7 = tr('trecho_7')['t0'] + tr('trecho_7')['d']
tcta = tpal('trecho_29', 'marque'); fimv = GR[-1]['ini'] + D
titulos = [['gancho', 0.12, 3.4, 'ELA FECHOU O ANO COM A', 'meta batida', '−12 kg · 3x por semana', {'top': 110, 'tam': 84}],
           ['numero', round(t12 - 0.05, 2), round(fim7 - 0.05, 2), '−12 KG', '', 'perdidos', {'top': 120, 'tam': 150}],
           ['cta', round(tcta - 0.05, 2), round(fimv, 2), 'AGENDE SUA AULA EXPERIMENTAL!', '', '', {}]]
cfg = dict(legenda_top=1330, nome_top=1238, capitulo_top=150)
J = dict(legendas=legs, nomes=nomes, capitulos=caps, titulos=titulos, config=cfg)
json.dump(J, open('trabalho/sobre.json', 'w'), ensure_ascii=False, indent=0)
env = dict(os.environ, NODE_PATH=subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip())
subprocess.run(['node', 'assets/sobrepor.cjs', 'trabalho/sobre.json', 'sobre'], check=True, env=env)

# nada dos textos de topo abaixo de y=LIM (o rosto mais alto do vídeo começa em ~498 px)
LIM, FADE = 470, 70
lista = json.load(open('sobre/lista.json'))
for png, s, e, tipo in lista:
    if tipo in ('cap', 'tit_gancho', 'tit_numero'):
        im = np.array(Image.open(png).convert('RGBA')).astype(np.float32)
        y = np.arange(im.shape[0])[:, None]
        im[..., 3] *= np.clip((LIM - y) / FADE, 0, 1)
        Image.fromarray(im.astype(np.uint8)).save(png)
print(len(legs), 'legendas;', 'capítulos', caps)
for l in legs: print(f'{l[1]:7.2f} {l[2]:7.2f}  {l[0]}')
