#!/bin/bash
# monta voo.mp4 e voo-volta.mp4 de uma hora: 288 quadros reais 1280x720 (48 por trecho), sem interpolação
set -e
H=$1; R=${REN:-/tmp/claude-0/s/896661208227/scratchpad/ren}/voo-$H; O="$(cd "$(dirname "$0")/.." && pwd)/m/voo/$H"
N=$(ls $R/*.png | wc -l); [ "$N" = 288 ] || { echo "faltam quadros: $N de 288"; exit 1; }; mkdir -p "$O"
X="-c:v libx264 -preset slow -crf 23 -g 12 -pix_fmt yuv420p -movflags +faststart -an"
ffmpeg -y -loglevel error -framerate 24 -i $R/%04d.png $X "$O/voo.mp4" &
ffmpeg -y -loglevel error -framerate 24 -i $R/%04d.png -vf reverse $X "$O/voo-volta.mp4" & wait
for f in voo voo-volta; do ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$O/$f.mp4"; done; ls -la "$O"
