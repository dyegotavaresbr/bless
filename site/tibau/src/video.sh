#!/bin/bash
# monta voo.mp4 e voo-volta.mp4 de uma hora: quadros 1280x720 (Q=24 por trecho) interpolados para 48 por trecho
set -e
H=$1; R=/tmp/claude-0/s/896661208227/scratchpad/bl3d/site_r/voo-$H; O=/home/user/bless/site/tibau/m/voo/$H
N=$(ls $R/*.png | wc -l); mkdir -p $O; T=/tmp/claude-0/s/896661208227/scratchpad/vt_$H; rm -rf $T; mkdir -p $T
cp $R/*.png $T/; cp $R/0000.png $T/$(printf %04d $N).png
ffmpeg -y -loglevel error -framerate 24 -i $T/%04d.png -vf "minterpolate=fps=48:mi_mode=mci:mc_mode=aobmc:vsbmc=1,setpts=2*PTS" -r 24 -frames:v $((N*2)) -c:v libx264 -preset slow -crf 22 -g 12 -pix_fmt yuv420p -movflags +faststart -an $O/voo.mp4
ffmpeg -y -loglevel error -i $O/voo.mp4 -vf reverse -c:v libx264 -preset slow -crf 22 -g 12 -pix_fmt yuv420p -movflags +faststart -an $O/voo-volta.mp4
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 $O/voo.mp4; ls -la $O
