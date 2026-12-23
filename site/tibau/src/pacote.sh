#!/bin/bash
# otimiza os GLB e copia para o site: pacote.sh <origem.glb> <nome>
cd "$(dirname "$0")"; G=node_modules/.bin/gltf-transform; [ -x $G ] || G="node node_modules/@gltf-transform/cli/bin/cli.js"
$G dedup "$1" /tmp/_a.glb --materials false > /dev/null && $G quantize /tmp/_a.glb "/home/user/bless/site/tibau/modelos/$2" --quantize-position 16 --quantize-normal 10 --quantize-texcoord 14 > /dev/null && ls -la "/home/user/bless/site/tibau/modelos/$2"
