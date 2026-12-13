#!/bin/sh
# Folha de pré-visualização: extrai fotogramas de um vídeo e junta-os numa grelha.
# Uso: scripts/folha.sh video.mp4 saida.png "0.5 1.2 3.0 ..." [colunas] [inicio_absoluto]
VIDEO=$1; SAIDA=$2; TEMPOS=$3; COLS=${4:-4}; BASE=${5:-0}
TMP=$(mktemp -d)
i=0
for s in $TEMPOS; do
  r=$(python3 -c "print(max(0,$s-$BASE))")
  ffmpeg -v error -y -ss $r -i "$VIDEO" -frames:v 1 -vf "scale=640:-1,drawtext=text='$s':x=10:y=10:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.5" "$TMP/$(printf %03d $i).png"
  i=$((i+1))
done
ffmpeg -v error -y -pattern_type glob -i "$TMP/*.png" -vf "tile=${COLS}x$(( (i+COLS-1)/COLS ))" -frames:v 1 "$SAIDA"
rm -rf "$TMP"
