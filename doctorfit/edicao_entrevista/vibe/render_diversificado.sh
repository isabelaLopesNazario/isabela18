#!/bin/bash
# Versão diversificada sem legenda: Maria e Prof. Renan se alternando, zoom discreto (1,1x), sem efeito sonoro.
set -e
cd /home/user/isabela18/doctorfit/edicao_entrevista
python3 vibe/apresentacao.py > /dev/null
for N in 10 11 12 13 14 15; do mkdir -p vibe/corte-$N; done
python3 vibe/extrair_fonte.py 11 12 13
V=/home/user/isabela18/.claude/skills/vibeclipper/scripts; T=$PWD/vibe; O=$T/sem_legenda
for N in 10 5 11 12 13 14 8 15 9; do
  python3 $V/enquadrar.py $T/corte-$N/fonte.mp4 --cortes $T/cortes.json --n $N --zoom 1.1 --saida $T/corte-$N/plano.json | tail -1
  (cd .. && cd edicao_entrevista && python3 vibe/zoom_discreto.py $N)
  python3 $V/efeitos.py --plano $T/corte-$N/plano.json --saida $T/corte-$N/sfx_semleg.json --sem > /dev/null
  python3 $V/renderizar.py --fonte $T/corte-$N/fonte.mp4 --plano $T/corte-$N/plano.json --sfx $T/corte-$N/sfx_semleg.json --saida $O/parte-$N.mp4 | tail -1
done
python3 vibe/juntar.py --sem-legenda
F=../final/doctorfit_entrevista_maria_completa_sem_legenda.mp4
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $F
ffmpeg -i $F -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tail -2
