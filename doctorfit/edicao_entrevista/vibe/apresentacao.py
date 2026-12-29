# Acrescenta ao cortes.json as partes de apresentação pedidas pela cliente:
#  5 = Prof. Renan apresentando a Maria (0,00–15,50)
#  6 = Maria se apresentando + a evolução dela (15,96–71,70), contínuo no bruto (inclui o trecho do antigo corte 2)
import json
W = [w for s in json.load(open('trabalho/whisper_oficial/entrevista.json'))['segmentos'] for w in s['palavras']]
C = json.load(open('vibe/cortes.json'))
C['cortes'] = [c for c in C['cortes'] if c['n'] <= 4]
# 7, 8, 9 = cortes 1, 3 e 4 com folga de silêncio nas pontas (revisão: na escurecida as falas se embolavam)
base = next(c for c in C['cortes'] if c['n'] == 2)
for n, ini, fim, tit in [(5, 0.0, 15.50, 'Professor Renan apresenta a Maria'), (6, 15.96, 71.70, 'Quem é a Maria e a evolução dela'),
                         (7, 164.85, 194.05, 'Meta batida (sem legenda)'), (8, 131.40, 150.90, 'Saúde mental (sem legenda)'),
                         (9, 283.60, 298.90, 'Medo de começar (sem legenda)'),
                         # versão diversificada (Maria e Prof. Renan se alternando), cortes em silêncios medidos
                         (10, 164.85, 176.10, 'Gancho: meta batida'), (11, 15.96, 55.20, 'Maria se apresenta + 12 kg'),
                         (12, 197.60, 208.05, 'Prof.: prioriza a mobilidade'), (13, 55.20, 71.70, 'Maria: treino virou rotina'),
                         (14, 225.80, 253.95, 'Prof.: lombar, joelho, hipertrofia, disciplina'),
                         (15, 176.15, 194.05, 'Maria: 50% Doctor e 50% eu')]:
    ws = [w for w in W if w['e'] > ini + 0.05 and w['e'] <= fim + 0.05]
    pal = [dict(p=w['w'].replace('Dota,', 'Doctor,'), ini=round(max(w['s'] - ini, 0), 3), fim=round(w['e'] - ini, 3)) for w in ws]
    c = dict(base, n=n, titulo=tit, ini=ini, fim=fim, dur=round(fim - ini, 3), palavras=pal, enfase=[], correcoes=[],
             hook=' '.join(x['p'] for x in pal[:12]), conclusao=' '.join(x['p'] for x in pal[-10:]))
    C['cortes'].append(c); print(n, c['dur'], c['hook'], '...', c['conclusao'])
json.dump(C, open('vibe/cortes.json', 'w'), ensure_ascii=False, indent=1)
