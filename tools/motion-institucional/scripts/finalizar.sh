#!/bin/sh
# Passa o áudio de um render por um limitador (-1 dBTP) e normaliza para -14 LUFS, sem recodificar o vídeo.
# Uso: scripts/finalizar.sh entrada.mp4 saida.mp4
ffmpeg -v error -y -i "$1" -map 0:v -map 0:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.0:LRA=11,aresample=48000" -c:a aac -b:a 256k -movflags +faststart "$2"
