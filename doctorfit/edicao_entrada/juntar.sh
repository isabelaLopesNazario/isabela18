#!/bin/bash
# Abertura (entrada v3, sem o escurecido do fim) + montagem da cliente, com clarão branco na emenda
set -e
CORTE=6.6; D=0.35
ffmpeg -v error -y -i ../final/doctorfit_entrada_v3.mp4 -i bruto/parte2.mov -filter_complex \
"[0:v]trim=0:$CORTE,setpts=PTS-STARTPTS,fps=30,format=yuv420p,setsar=1[a];\
[1:v]fps=30,scale=1080:1920,format=yuv420p,setsar=1[b];\
[a][b]xfade=transition=fadewhite:duration=$D:offset=$(echo "$CORTE-$D" | bc)[v];\
[0:a]atrim=0:$CORTE,asetpts=PTS-STARTPTS,aresample=48000,loudnorm=I=-14:TP=-1.5[x];\
[1:a]aresample=48000,loudnorm=I=-14:TP=-1.5[y];[x][y]acrossfade=d=$D[au]" \
-map "[v]" -map "[au]" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -g 30 -c:a aac -b:a 192k -ar 48000 \
-movflags +faststart ../final/doctorfit_retrospectiva_24-12.mp4
