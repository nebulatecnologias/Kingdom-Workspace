#!/bin/sh
# Junta o áudio do vídeo de referência ao vídeo mudo do render.cjs: saída nos últimos 0,6 s,
# -14 LUFS e -1 dBTP. O vídeo não é recodificado.
# Uso: scripts/finalizar.sh video-mudo.mp4 saida.mp4
DUR=50
ffmpeg -v error -y -i "$1" -i "$(dirname "$0")/../audio/trilha-referencia.m4a" -map 0:v -map 1:a -c:v copy \
  -af "afade=t=out:st=$(echo "$DUR - 0.6" | bc):d=0.6,loudnorm=I=-14:TP=-1.0:LRA=11,aresample=48000" \
  -c:a aac -b:a 256k -t $DUR -movflags +faststart "$2"
