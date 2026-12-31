#!/bin/bash
# Filtro verde-azulado SÓ no momento do título "RETROSPECTIVA DOCTORFIT 2026":
# entra no clarão do impacto (3,30 s) e sai no clarão branco da passagem para a montagem (6,85 s), então a troca não aparece.
ffmpeg -v error -y -i ../final/doctorfit_retrospectiva_2026.mp4 -filter_complex \
"[0:v]split[a][b];[b]colorbalance=rs=-.15:gs=.05:bs=.10:rm=-.09:gm=.06:bm=.07:rh=-.04:gh=.02:bh=.04,eq=contrast=1.07:saturation=1.05,vignette=PI/6[g];[a][g]overlay=enable='between(t,3.30,6.85)'[v]" \
-map "[v]" -map 0:a -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a copy -movflags +faststart \
../final/doctorfit_retrospectiva_2026_verde_azulado.mp4
