# Acrescenta ao cortes.json as partes de apresentação pedidas pela cliente:
#  5 = Prof. Renan apresentando a Maria (0,00–15,50)
#  6 = Maria se apresentando + a evolução dela (15,96–71,70), contínuo no bruto (inclui o trecho do antigo corte 2)
import json
W = [w for s in json.load(open('trabalho/whisper_oficial/entrevista.json'))['segmentos'] for w in s['palavras']]
C = json.load(open('vibe/cortes.json'))
C['cortes'] = [c for c in C['cortes'] if c['n'] <= 4]
base = next(c for c in C['cortes'] if c['n'] == 2)
for n, ini, fim, tit in [(5, 0.0, 15.50, 'Professor Renan apresenta a Maria'), (6, 15.96, 71.70, 'Quem é a Maria e a evolução dela')]:
    ws = [w for w in W if w['e'] > ini + 0.05 and w['e'] <= fim + 0.05]
    pal = [dict(p=w['w'].replace('Dota,', 'Doctor,'), ini=round(max(w['s'] - ini, 0), 3), fim=round(w['e'] - ini, 3)) for w in ws]
    c = dict(base, n=n, titulo=tit, ini=ini, fim=fim, dur=round(fim - ini, 3), palavras=pal, enfase=[], correcoes=[],
             hook=' '.join(x['p'] for x in pal[:12]), conclusao=' '.join(x['p'] for x in pal[-10:]))
    C['cortes'].append(c); print(n, c['dur'], c['hook'], '...', c['conclusao'])
json.dump(C, open('vibe/cortes.json', 'w'), ensure_ascii=False, indent=1)
