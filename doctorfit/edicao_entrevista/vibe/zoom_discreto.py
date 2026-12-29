# Zoom discreto (pedido da cliente + revisão): no máximo 1 aproximação lenta por cena longa (2 s pra entrar, 2 s pra sair),
# e nenhum zoom no plano dos dois (senão o Renan fica cortado na borda).
import json, sys
for n in sys.argv[1:]:
    p = f'vibe/corte-{n}/plano.json'; d = json.load(open(p)); z = []
    for i, c in enumerate(d['cenas']):
        if c.get('rostos', 1) >= 2 and n == '11': continue
        if c['fim'] - c['ini'] < 9: continue
        z += [dict(t=round(c['ini'] + 2.0, 2), de=1.0, para=1.08, dur=2.0, cena=i),
              dict(t=round(c['fim'] - 3.0, 2), de=1.08, para=1.0, dur=2.0, cena=i)]
    d['zooms'] = z; json.dump(d, open(p, 'w'), ensure_ascii=False, indent=1); print(n, len(z) // 2, 'zoom(s)')
