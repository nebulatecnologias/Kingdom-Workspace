#!/bin/sh
# Junta a trilha ao vídeo mudo do render.cjs: entrada de 50 ms, saída nos últimos 0,8 s, -14 LUFS e -1 dBTP.
# O vídeo não é recodificado.
# Uso: scripts/finalizar.sh video-mudo.mp4 saida.mp4
DUR=84.2
ffmpeg -v error -y -i "$1" -i "$(dirname "$0")/../audio/percussion-trailer.mp3" -map 0:v -map 1:a -c:v copy \
  -af "afade=t=in:d=0.05,afade=t=out:st=$(echo "$DUR - 0.8" | bc):d=0.8,loudnorm=I=-14:TP=-1.0:LRA=11,aresample=48000" \
  -c:a aac -b:a 256k -t $DUR -movflags +faststart "$2"
