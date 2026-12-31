# Legenda dinâmica e limpa (pedido da cliente): 2-3 palavras por vez, palavra falada em limão com leve "pulo",
# letra branca Poppins sem caixa, com sombra suave. Vídeo na qualidade original (720x1280, 60 fps), áudio copiado.
# Texto do Whisper oficial (turbo), com 4 correções conferidas re-transcrevendo os trechos isolados.
import json, subprocess
d = json.load(open('trabalho/whisper/video.json'))
seg = [[dict(w=x['w'].strip(), s=x['s'], e=x['e']) for x in s['palavras']] for s in d['segmentos']]
seg[0][-1]['w'] = 'DoctorFit?'
seg[2] = [w for w in seg[2]]; [w.update(w=w['w'].replace('melhor,', 'melhor')) for w in seg[2]]
seg[5][0:1] = [dict(w='O', s=32.22, e=32.38), dict(w='Doctor', s=32.38, e=32.58)]
seg[9][2]['w'] = 'mais'
seg[10][4:8] = [dict(w='tem', s=48.26, e=48.40), dict(w='que', s=48.40, e=48.55), dict(w='ter', s=48.55, e=48.75),
                dict(w='profissionais', s=48.75, e=49.32), dict(w='gabaritados,', s=49.32, e=50.0)]
seg[12][0]['w'] = 'Rapaz,'
json.dump(seg, open('trabalho/palavras_corrigidas.json', 'w'), ensure_ascii=False, indent=0)

# grupos de até 3 palavras / 16 letras, quebrando em pontuação e pausas
G = []
for s in seg:
    g = []
    for i, w in enumerate(s):
        if g and (len(g) == 3 or len(' '.join(x['w'] for x in g + [w])) > 16 or w['s'] - g[-1]['e'] > 0.35):
            G.append(g); g = []
        g.append(w)
        if w['w'][-1] in ',.?!': G.append(g); g = []
    if g: G.append(g)

def ts(t): h = int(t // 3600); m = int(t % 3600 // 60); return f'{h}:{m:02d}:{t % 60:05.2f}'
ev = []
for k, g in enumerate(G):
    fim_g = g[-1]['e'] + 0.25
    if k + 1 < len(G): fim_g = min(fim_g, G[k + 1][0]['s']) if G[k + 1][0]['s'] - g[-1]['e'] < 0.6 else fim_g
    for i, w in enumerate(g):
        a = w['s'] if i else max(w['s'] - 0.05, 0)
        b = g[i + 1]['s'] if i + 1 < len(g) else fim_g
        if b <= a: continue
        partes = []
        for j, x in enumerate(g):
            if j == i:
                partes.append(r'{\c&H00F2CC&\fscx100\fscy100\t(0,70,\fscx114\fscy114)\t(70,150,\fscx106\fscy106)}' + x['w'] + r'{\c&HF8F8F8&\fscx100\fscy100}')
            else:
                partes.append(x['w'])
        fad = r'{\fad(90,0)}' if i == 0 else ''
        if i == len(g) - 1 and (k + 1 == len(G) or G[k + 1][0]['s'] - b > 0.05): fad += r'{\fad(0,120)}' if not fad else ''
        ev.append(f'Dialogue: 0,{ts(a)},{ts(b)},L,,0,0,0,,{fad}' + ' '.join(partes))
cab = """[Script Info]
ScriptType: v4.00+
PlayResX: 720
PlayResY: 1280
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: L,Poppins ExtraBold,112,&H00F8F8F8,&H00F8F8F8,&H100C0C0C,&H500C0C0C,0,0,0,0,100,100,0,0,1,4,4,2,30,30,290,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
open('trabalho/legenda.ass', 'w').write(cab + '\n'.join(ev) + '\n')
print(len(G), 'grupos', len(ev), 'eventos')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'bruto/video.mp4', '-vf', 'ass=trabalho/legenda.ass:fontsdir=/home/user/isabela18/mana/edicao_video1/fonts',
                '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709',
                '-color_trc', 'bt709', '-g', '60', '-c:a', 'copy', '-movflags', '+faststart', '../final/doctorfit_aprendizado_2026_legenda.mp4'], check=True)
