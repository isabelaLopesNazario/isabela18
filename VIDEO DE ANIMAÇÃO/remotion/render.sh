#!/usr/bin/env bash
# Renderiza uma composição em N processos separados (um navegador cada) e junta.
# Uso: ./render.sh <Composicao> <saida.mp4> [partes]
# Motivo: sem placa de vídeo, vários quadros 3D no mesmo navegador se corrompem.
set -euo pipefail
comp=$1; saida=$2; n=${3:-4}
tmp=$(mktemp -d)
total=$(npx remotion compositions 2>/dev/null | awk -v c="$comp" '$1==c {print $4}' | head -1)
[ -n "$total" ] || { echo "composição $comp não encontrada"; exit 1; }
passo=$(( (total + n - 1) / n ))
for ((i=0;i<n;i++)); do
  a=$(( i*passo )); b=$(( a+passo-1 )); [ $b -ge $total ] && b=$(( total-1 ))
  [ $a -gt $b ] && continue
  npx remotion render "$comp" "$tmp/p$i.mp4" --frames=$a-$b --concurrency=1 --muted --log=error &
done
wait
for f in $(ls "$tmp"/p*.mp4 | sort -V); do echo "file '$f'"; done > "$tmp/lista.txt"
npx remotion render "$comp" "$tmp/audio.wav" --codec=wav --concurrency=1 --log=error 2>/dev/null || true
if [ -s "$tmp/audio.wav" ]; then
  ffmpeg -v error -y -f concat -safe 0 -i "$tmp/lista.txt" -i "$tmp/audio.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$saida"
else
  ffmpeg -v error -y -f concat -safe 0 -i "$tmp/lista.txt" -c copy -movflags +faststart "$saida"
fi
rm -rf "$tmp"; echo "pronto: $saida"
